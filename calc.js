'use strict';

// Hong Kong 2025/26 Year of Assessment tax constants (IRD / Budget 2026-27)
const HK_CONSTANTS = Object.freeze({
  profitsTier1Cap: 2000000,
  profitsTier1Rate: 0.075,
  profitsTier2Rate: 0.15,
  basicAllowance: 132000,
  marriedAllowance: 264000,
  childAllowance: 120000,
  mpfMinAnnual: 85200, // HK$7,100/month x 12
  mpfMaxAnnual: 18000, // HK$1,500/month x 12 (5% of HK$360,000)
  mpfRate: 0.05,
  stdRateTier1Cap: 5000000,
  stdRateTier1: 0.15,
  stdRateTier2: 0.16,
  progressiveBands: Object.freeze([
    { width: 50000, rate: 0.02 },
    { width: 50000, rate: 0.06 },
    { width: 50000, rate: 0.10 },
    { width: 50000, rate: 0.14 }
  ]),
  progressiveTopRate: 0.17
});

const DEFAULT_CONFIG = Object.freeze({
  schemaVersion: 1,
  profit: 480000,
  salary: 0,
  status: 'single',       // 'single' | 'married'
  children: 0,            // 0..6
  extraAllowance: 0,      // dependent parent, additional allowances / deductions
  autoMpf: true,          // deduct 5% mandatory MPF (cap $18,000) when >= $85,200
  profitsTierMode: 'twoTier', // 'twoTier' (7.5%/15%) | 'connected15' (flat 15%)
  waiverCap: 3000,        // 2025/26: 3000, 2024/25: 1500, none: 0
  inspectProfit: 480000
});

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function normalizeConfig(raw = {}) {
  const profit = clampNumber(raw.profit, 0, 20000000, DEFAULT_CONFIG.profit);
  const salary = clampNumber(raw.salary, 0, 20000000, DEFAULT_CONFIG.salary);
  const status = raw.status === 'married' ? 'married' : 'single';
  const children = clampNumber(raw.children, 0, 6, DEFAULT_CONFIG.children);
  const extraAllowance = clampNumber(raw.extraAllowance, 0, 2000000, DEFAULT_CONFIG.extraAllowance);
  const autoMpf = typeof raw.autoMpf === 'boolean' ? raw.autoMpf : DEFAULT_CONFIG.autoMpf;
  const profitsTierMode = raw.profitsTierMode === 'connected15' ? 'connected15' : 'twoTier';
  const waiverCap = [0, 1500, 3000].includes(Number(raw.waiverCap))
    ? Number(raw.waiverCap)
    : DEFAULT_CONFIG.waiverCap;
  const chartMax = Math.max(2500000, Math.ceil(Math.max(profit, 2000000) / 500000) * 500000);
  const inspectProfit = clampNumber(raw.inspectProfit, 0, chartMax, profit);

  return {
    schemaVersion: 1,
    profit,
    salary,
    status,
    children,
    extraAllowance,
    autoMpf,
    profitsTierMode,
    waiverCap,
    inspectProfit
  };
}

function computeMandatoryMpf(income, enabled) {
  if (!enabled || income < HK_CONSTANTS.mpfMinAnnual) return 0;
  return Math.min(HK_CONSTANTS.mpfMaxAnnual, Math.round(income * HK_CONSTANTS.mpfRate));
}

function computeProfitsTaxRaw(assessableProfit, profitsTierMode) {
  if (assessableProfit <= 0) return 0;
  if (profitsTierMode === 'connected15') {
    return assessableProfit * HK_CONSTANTS.profitsTier2Rate;
  }
  const tier1 = Math.min(assessableProfit, HK_CONSTANTS.profitsTier1Cap);
  const tier2 = Math.max(0, assessableProfit - HK_CONSTANTS.profitsTier1Cap);
  return tier1 * HK_CONSTANTS.profitsTier1Rate + tier2 * HK_CONSTANTS.profitsTier2Rate;
}

function computeProgressiveTax(netChargeableIncome) {
  if (netChargeableIncome <= 0) return 0;
  let rem = netChargeableIncome;
  let tax = 0;
  for (const band of HK_CONSTANTS.progressiveBands) {
    const slice = Math.min(rem, band.width);
    tax += slice * band.rate;
    rem -= slice;
    if (rem <= 0) return tax;
  }
  return tax + rem * HK_CONSTANTS.progressiveTopRate;
}

function computeTwoTierStandardTax(netIncome) {
  if (netIncome <= 0) return 0;
  const tier1 = Math.min(netIncome, HK_CONSTANTS.stdRateTier1Cap);
  const tier2 = Math.max(0, netIncome - HK_CONSTANTS.stdRateTier1Cap);
  return tier1 * HK_CONSTANTS.stdRateTier1 + tier2 * HK_CONSTANTS.stdRateTier2;
}

function computeSalariesOrPa(netIncome, totalAllowances, waiverCap) {
  if (netIncome <= 0) {
    return {
      netIncome: 0,
      netChargeableIncome: 0,
      progressiveTax: 0,
      standardTax: 0,
      rawTax: 0,
      usedStandardRate: false,
      waiver: 0,
      finalTax: 0
    };
  }
  const netChargeableIncome = Math.max(0, netIncome - totalAllowances);
  const progressiveTax = computeProgressiveTax(netChargeableIncome);
  const standardTax = computeTwoTierStandardTax(netIncome);
  const usedStandardRate = standardTax < progressiveTax;
  const rawTax = Math.min(progressiveTax, standardTax);
  const waiver = Math.min(waiverCap, rawTax);
  const finalTax = Math.max(0, rawTax - waiver);
  return {
    netIncome,
    netChargeableIncome,
    progressiveTax,
    standardTax,
    rawTax,
    usedStandardRate,
    waiver,
    finalTax
  };
}

function compareAtProfit(profitAmount, rawConfig = {}) {
  const cfg = normalizeConfig({ ...rawConfig, profit: profitAmount });
  const sepMpf = computeMandatoryMpf(cfg.profit, cfg.autoMpf);
  const empMpf = computeMandatoryMpf(cfg.salary, cfg.autoMpf);
  const assessableProfit = Math.max(0, cfg.profit - sepMpf);
  const netSalary = Math.max(0, cfg.salary - empMpf);

  const baseAllowance = cfg.status === 'married'
    ? HK_CONSTANTS.marriedAllowance
    : HK_CONSTANTS.basicAllowance;
  const childAllowance = cfg.children * HK_CONSTANTS.childAllowance;
  const totalAllowances = baseAllowance + childAllowance + cfg.extraAllowance;

  // Path A: Separate taxation (Profits Tax + Salaries Tax, each eligible for waiver cap)
  const profitsTaxRaw = computeProfitsTaxRaw(assessableProfit, cfg.profitsTierMode);
  const profitsWaiver = Math.min(cfg.waiverCap, profitsTaxRaw);
  const profitsTax = Math.max(0, profitsTaxRaw - profitsWaiver);
  const salariesRes = computeSalariesOrPa(netSalary, totalAllowances, cfg.waiverCap);
  const separateTotalTax = profitsTax + salariesRes.finalTax;

  // Path B: Personal Assessment (combined net income, single waiver cap)
  const combinedNetIncome = assessableProfit + netSalary;
  const paRes = computeSalariesOrPa(combinedNetIncome, totalAllowances, cfg.waiverCap);
  const paTotalTax = paRes.finalTax;

  const grossTotal = cfg.profit + cfg.salary;
  const diff = paTotalTax - separateTotalTax; // > 0 means Separate (Profits Tax) is cheaper
  let winner = 'tie';
  if (diff >= 1) winner = 'separate';
  else if (diff <= -1) winner = 'pa';

  const savings = Math.abs(diff);
  const loserTax = Math.max(separateTotalTax, paTotalTax);
  const savingsPct = loserTax > 0 ? (savings / loserTax) * 100 : 0;

  return {
    config: cfg,
    sepMpf,
    empMpf,
    assessableProfit,
    netSalary,
    totalAllowances,
    separate: {
      profitsTaxRaw,
      profitsWaiver,
      profitsTax,
      salariesTax: salariesRes.finalTax,
      salariesRes,
      totalTax: separateTotalTax,
      effectiveRate: grossTotal > 0 ? (separateTotalTax / grossTotal) * 100 : 0
    },
    pa: {
      ...paRes,
      totalTax: paTotalTax,
      effectiveRate: grossTotal > 0 ? (paTotalTax / grossTotal) * 100 : 0
    },
    winner,
    diff,
    savings,
    savingsPct
  };
}

function findCrossoverProfit(rawConfig = {}) {
  const cfg = normalizeConfig(rawConfig);
  const maxScan = 5000000;
  const step = 10000;

  const diffAt = p => {
    const r = compareAtProfit(p, cfg);
    return r.pa.totalTax - r.separate.totalTax; // > 0 means Separate wins
  };

  // Scan for where PA stops beating Separate (diff goes from < 0 to >= 0)
  let sawPaAdvantage = false;
  for (let p = 0; p <= maxScan; p += step) {
    const d = diffAt(p);
    if (d < -1) {
      sawPaAdvantage = true;
    } else if (sawPaAdvantage && d >= 0) {
      // Refine within [p - step, p] to nearest HK$100
      let lo = Math.max(0, p - step);
      let hi = p;
      while (hi - lo > 100) {
        const mid = Math.round((lo + hi) / 2);
        if (diffAt(mid) < 0) lo = mid;
        else hi = mid;
      }
      return { type: 'crossover', profit: hi };
    }
  }

  if (sawPaAdvantage) return { type: 'paAlways', profit: null };
  return { type: 'separateAlways', profit: null };
}

function computeComparison(rawConfig = {}) {
  const cfg = normalizeConfig(rawConfig);
  const current = compareAtProfit(cfg.profit, cfg);
  const crossover = findCrossoverProfit(cfg);

  const chartMax = Math.max(2500000, Math.ceil(Math.max(cfg.profit, 2000000) / 500000) * 500000);
  const points = [];
  const count = 100;
  let maxTax = 100000;
  for (let i = 0; i <= count; i++) {
    const p = Math.round((chartMax * i) / count);
    const r = compareAtProfit(p, cfg);
    maxTax = Math.max(maxTax, r.separate.totalTax, r.pa.totalTax);
    points.push({
      profit: p,
      sepTax: r.separate.totalTax,
      paTax: r.pa.totalTax
    });
  }

  return {
    ...current,
    crossover,
    curve: {
      chartMin: 0,
      chartMax,
      maxTax: Math.ceil(maxTax / 50000) * 50000,
      points
    }
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    HK_CONSTANTS,
    DEFAULT_CONFIG,
    normalizeConfig,
    computeMandatoryMpf,
    computeProfitsTaxRaw,
    computeProgressiveTax,
    computeTwoTierStandardTax,
    compareAtProfit,
    findCrossoverProfit,
    computeComparison
  };
}
