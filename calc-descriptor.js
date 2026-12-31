'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "hk-freelance-tax",
  "revision": "2.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "HK",
    "jurisdiction": "HK-SAR",
    "taxYear": "2026/27",
    "effectiveFrom": "2026-04-01",
    "effectiveTo": "2027-03-31",
    "reviewDue": "2027-04-01",
    "authority": "Inland Revenue Department (Hong Kong SAR) — Cap. 112 / Ordinance No. 2 of 2026",
    "officialUrl": "https://www.ird.gov.hk/eng/tax/bus_pft.htm",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Hong_Kong",
    "sources": [
      "IRD Hong Kong — Two-Tiered Profits Tax Rates Regime (Unincorporated 7.5% first HK$2M / 15% excess): https://www.ird.gov.hk/eng/tax/bus_pft.htm",
      "GovHK — Tax Rates of Profits Tax (2026/27): https://www.gov.hk/en/residents/taxes/taxfiling/taxrates/profitsrates.htm",
      "IRD Hong Kong — PAM 61(e) Allowances, Deductions and Tax Rate Table (Aug 2026) & 2026-27 Budget FAQ: https://www.ird.gov.hk/eng/faq/budget2026_27.htm",
      "GovHK — Tax Rates of Salaries Tax & Personal Assessment (2%-17% progressive / 15%-16% standard): https://www.gov.hk/en/residents/taxes/taxfiling/taxrates/salariesrates.htm",
      "MPFA — Mandatory Contributions for Self-Employed Persons (5%, min HK$85,200/yr, cap HK$18,000/yr): https://www.mpfa.org.hk/mpf-system/mandatory-contributions/self-employed-persons"
    ],
    "exclusions": [
      "Incorporated companies (8.25%/16.5% corporate Profits Tax) and partnership profit-sharing allocations",
      "Property Tax rental income aggregation, spouse joint Personal Assessment income, and provisional tax schedules",
      "Business loss carry-forward and un-enacted 2026 Policy Address proposals"
    ],
    "assumptions": [
      "2026/27 is the default active assessment year (Basic HK$145,000, Married HK$290,000, Child HK$140,000, no enacted one-off tax reduction)",
      "Auto MPF deducts 5% separately on business profit and salary when annual income >= HK$85,200, capped at HK$18,000/yr each",
      "Final tax amounts are rounded HALF_UP to nearest integer HKD (non-official proxy; IRD returns exclude cents)"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "hk-freelance-tax-2026-27",
      "from": "2026-04-01",
      "toExclusive": "2027-04-01",
      "paramsRef": "hk2026_27"
    },
    {
      "id": "hk-freelance-tax-2025-26",
      "from": "2025-04-01",
      "toExclusive": "2026-04-01",
      "paramsRef": "hk2025_26"
    }
  ],
  "format": {
    "currency": "HKD",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "businessProfitHkd",
      "type": "money",
      "min": "0",
      "max": "20000000",
      "default": "500000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "otherSalaryHkd",
      "type": "money",
      "min": "0",
      "max": "20000000",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "extraAllowanceHkd",
      "type": "money",
      "min": "0",
      "max": "2000000",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "filingStatus",
      "type": "enum",
      "options": [
        "single",
        "married"
      ],
      "default": "single",
      "privacy": "public",
      "required": true
    },
    {
      "id": "childrenCount",
      "type": "integer",
      "min": "0",
      "max": "9",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "mpfMode",
      "type": "enum",
      "options": [
        "auto",
        "exempt"
      ],
      "default": "auto",
      "privacy": "public",
      "required": true
    },
    {
      "id": "profitsTierMode",
      "type": "enum",
      "options": [
        "two_tier",
        "connected_flat15"
      ],
      "default": "two_tier",
      "privacy": "public",
      "required": true
    }
  ],
  "params": {
    "hk2026_27": {
      "maxIncomeHkd": "20000000",
      "maxExtraAllowanceHkd": "2000000",
      "maxChildren": "9",
      "profitsTier1Cap": "2000000",
      "profitsTier1RateMilli": "75",
      "profitsTier2RateMilli": "150",
      "basicAllowance": "145000",
      "marriedAllowance": "290000",
      "childAllowance": "140000",
      "mpfMinAnnual": "85200",
      "mpfMaxAnnual": "18000",
      "mpfRatePct": "5",
      "taxReductionCap": "0",
      "progressiveTiers": [
        {
          "upTo": "50000",
          "rateNum": "2"
        },
        {
          "upTo": "100000",
          "rateNum": "6"
        },
        {
          "upTo": "150000",
          "rateNum": "10"
        },
        {
          "upTo": "200000",
          "rateNum": "14"
        },
        {
          "upTo": null,
          "rateNum": "17"
        }
      ],
      "standardTiers": [
        {
          "upTo": "5000000",
          "rateNum": "15"
        },
        {
          "upTo": null,
          "rateNum": "16"
        }
      ]
    },
    "hk2025_26": {
      "maxIncomeHkd": "20000000",
      "maxExtraAllowanceHkd": "2000000",
      "maxChildren": "9",
      "profitsTier1Cap": "2000000",
      "profitsTier1RateMilli": "75",
      "profitsTier2RateMilli": "150",
      "basicAllowance": "132000",
      "marriedAllowance": "264000",
      "childAllowance": "130000",
      "mpfMinAnnual": "85200",
      "mpfMaxAnnual": "18000",
      "mpfRatePct": "5",
      "taxReductionCap": "3000",
      "progressiveTiers": [
        {
          "upTo": "50000",
          "rateNum": "2"
        },
        {
          "upTo": "100000",
          "rateNum": "6"
        },
        {
          "upTo": "150000",
          "rateNum": "10"
        },
        {
          "upTo": "200000",
          "rateNum": "14"
        },
        {
          "upTo": null,
          "rateNum": "17"
        }
      ],
      "standardTiers": [
        {
          "upTo": "5000000",
          "rateNum": "15"
        },
        {
          "upTo": null,
          "rateNum": "16"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "checkedProfit",
      "op": "round.clamp",
      "args": [
        "$in.businessProfitHkd"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxIncomeHkd",
      "errorField": "businessProfitHkd"
    },
    {
      "id": "checkedSalary",
      "op": "round.clamp",
      "args": [
        "$in.otherSalaryHkd"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxIncomeHkd",
      "errorField": "otherSalaryHkd"
    },
    {
      "id": "checkedExtraAllowance",
      "op": "round.clamp",
      "args": [
        "$in.extraAllowanceHkd"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxExtraAllowanceHkd",
      "errorField": "extraAllowanceHkd"
    },
    {
      "id": "checkedChildren",
      "op": "round.clamp",
      "args": [
        "$in.childrenCount"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxChildren",
      "errorField": "childrenCount"
    },
    {
      "id": "isMpfAuto",
      "op": "logic.eq",
      "args": [
        "$in.mpfMode",
        {
          "literal": "auto"
        }
      ]
    },
    {
      "id": "profitEligibleMpf",
      "op": "logic.gte",
      "args": [
        "$n.checkedProfit",
        "$p.mpfMinAnnual"
      ]
    },
    {
      "id": "applySepMpf",
      "op": "logic.and",
      "args": [
        "$n.isMpfAuto",
        "$n.profitEligibleMpf"
      ]
    },
    {
      "id": "sepMpfRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedProfit",
        "$p.mpfRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "sepMpfCapped",
      "op": "math.min",
      "args": [
        "$p.mpfMaxAnnual",
        "$n.sepMpfRaw"
      ]
    },
    {
      "id": "sepMpfHkd",
      "op": "logic.if",
      "args": [
        "$n.applySepMpf",
        "$n.sepMpfCapped",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "salaryEligibleMpf",
      "op": "logic.gte",
      "args": [
        "$n.checkedSalary",
        "$p.mpfMinAnnual"
      ]
    },
    {
      "id": "applyEmpMpf",
      "op": "logic.and",
      "args": [
        "$n.isMpfAuto",
        "$n.salaryEligibleMpf"
      ]
    },
    {
      "id": "empMpfRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedSalary",
        "$p.mpfRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "empMpfCapped",
      "op": "math.min",
      "args": [
        "$p.mpfMaxAnnual",
        "$n.empMpfRaw"
      ]
    },
    {
      "id": "empMpfHkd",
      "op": "logic.if",
      "args": [
        "$n.applyEmpMpf",
        "$n.empMpfCapped",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "assessableProfitRaw",
      "op": "math.sub",
      "args": [
        "$n.checkedProfit",
        "$n.sepMpfHkd"
      ]
    },
    {
      "id": "assessableProfitHkd",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.assessableProfitRaw"
      ]
    },
    {
      "id": "netSalaryRaw",
      "op": "math.sub",
      "args": [
        "$n.checkedSalary",
        "$n.empMpfHkd"
      ]
    },
    {
      "id": "netSalaryHkd",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.netSalaryRaw"
      ]
    },
    {
      "id": "isMarried",
      "op": "logic.eq",
      "args": [
        "$in.filingStatus",
        {
          "literal": "married"
        }
      ]
    },
    {
      "id": "filingAllowanceHkd",
      "op": "logic.if",
      "args": [
        "$n.isMarried",
        "$p.marriedAllowance",
        "$p.basicAllowance"
      ]
    },
    {
      "id": "childAllowanceHkd",
      "op": "math.mul",
      "args": [
        "$n.checkedChildren",
        "$p.childAllowance"
      ]
    },
    {
      "id": "filingPlusChild",
      "op": "math.add",
      "args": [
        "$n.filingAllowanceHkd",
        "$n.childAllowanceHkd"
      ]
    },
    {
      "id": "totalAllowancesHkd",
      "op": "math.add",
      "args": [
        "$n.filingPlusChild",
        "$n.checkedExtraAllowance"
      ]
    },
    {
      "id": "isConnectedFlat",
      "op": "logic.eq",
      "args": [
        "$in.profitsTierMode",
        {
          "literal": "connected_flat15"
        }
      ]
    },
    {
      "id": "tier1BaseHkd",
      "op": "math.min",
      "args": [
        "$n.assessableProfitHkd",
        "$p.profitsTier1Cap"
      ]
    },
    {
      "id": "tier2ExcessRaw",
      "op": "math.sub",
      "args": [
        "$n.assessableProfitHkd",
        "$p.profitsTier1Cap"
      ]
    },
    {
      "id": "tier2BaseTwoTier",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.tier2ExcessRaw"
      ]
    },
    {
      "id": "profitsTier1Calc",
      "op": "math.mulDivRound",
      "args": [
        "$n.tier1BaseHkd",
        "$p.profitsTier1RateMilli",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "profitsTier1TaxHkd",
      "op": "logic.if",
      "args": [
        "$n.isConnectedFlat",
        {
          "int": "0"
        },
        "$n.profitsTier1Calc"
      ]
    },
    {
      "id": "profitsTier2Base",
      "op": "logic.if",
      "args": [
        "$n.isConnectedFlat",
        "$n.assessableProfitHkd",
        "$n.tier2BaseTwoTier"
      ]
    },
    {
      "id": "profitsTier2TaxHkd",
      "op": "math.mulDivRound",
      "args": [
        "$n.profitsTier2Base",
        "$p.profitsTier2RateMilli",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "profitsTaxRawHkd",
      "op": "math.add",
      "args": [
        "$n.profitsTier1TaxHkd",
        "$n.profitsTier2TaxHkd"
      ]
    },
    {
      "id": "profitsWaiverHkd",
      "op": "math.min",
      "args": [
        "$p.taxReductionCap",
        "$n.profitsTaxRawHkd"
      ]
    },
    {
      "id": "profitsTaxFinalRaw",
      "op": "math.sub",
      "args": [
        "$n.profitsTaxRawHkd",
        "$n.profitsWaiverHkd"
      ]
    },
    {
      "id": "profitsTaxFinalHkd",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.profitsTaxFinalRaw"
      ]
    },
    {
      "id": "salNciRaw",
      "op": "math.sub",
      "args": [
        "$n.netSalaryHkd",
        "$n.totalAllowancesHkd"
      ]
    },
    {
      "id": "salNciHkd",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.salNciRaw"
      ]
    },
    {
      "id": "salProgTaxHkd",
      "op": "tier.progressive",
      "args": [
        "$n.salNciHkd",
        "$p.progressiveTiers"
      ],
      "rateDenominator": 100,
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "salStdTaxHkd",
      "op": "tier.progressive",
      "args": [
        "$n.netSalaryHkd",
        "$p.standardTiers"
      ],
      "rateDenominator": 100,
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "salRawTaxHkd",
      "op": "math.min",
      "args": [
        "$n.salProgTaxHkd",
        "$n.salStdTaxHkd"
      ]
    },
    {
      "id": "salWaiverHkd",
      "op": "math.min",
      "args": [
        "$p.taxReductionCap",
        "$n.salRawTaxHkd"
      ]
    },
    {
      "id": "salFinalRaw",
      "op": "math.sub",
      "args": [
        "$n.salRawTaxHkd",
        "$n.salWaiverHkd"
      ]
    },
    {
      "id": "salariesTaxFinalHkd",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.salFinalRaw"
      ]
    },
    {
      "id": "separateTotalTaxHkd",
      "op": "math.add",
      "args": [
        "$n.profitsTaxFinalHkd",
        "$n.salariesTaxFinalHkd"
      ]
    },
    {
      "id": "paCombinedNetIncomeHkd",
      "op": "math.add",
      "args": [
        "$n.assessableProfitHkd",
        "$n.netSalaryHkd"
      ]
    },
    {
      "id": "paNciRaw",
      "op": "math.sub",
      "args": [
        "$n.paCombinedNetIncomeHkd",
        "$n.totalAllowancesHkd"
      ]
    },
    {
      "id": "paNetChargeableIncomeHkd",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.paNciRaw"
      ]
    },
    {
      "id": "paProgressiveTaxHkd",
      "op": "tier.progressive",
      "args": [
        "$n.paNetChargeableIncomeHkd",
        "$p.progressiveTiers"
      ],
      "rateDenominator": 100,
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "paStandardTaxHkd",
      "op": "tier.progressive",
      "args": [
        "$n.paCombinedNetIncomeHkd",
        "$p.standardTiers"
      ],
      "rateDenominator": 100,
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "paUsedStandardRate",
      "op": "logic.lt",
      "args": [
        "$n.paStandardTaxHkd",
        "$n.paProgressiveTaxHkd"
      ]
    },
    {
      "id": "paTaxRawHkd",
      "op": "math.min",
      "args": [
        "$n.paProgressiveTaxHkd",
        "$n.paStandardTaxHkd"
      ]
    },
    {
      "id": "paWaiverHkd",
      "op": "math.min",
      "args": [
        "$p.taxReductionCap",
        "$n.paTaxRawHkd"
      ]
    },
    {
      "id": "paTotalTaxRaw",
      "op": "math.sub",
      "args": [
        "$n.paTaxRawHkd",
        "$n.paWaiverHkd"
      ]
    },
    {
      "id": "paTotalTaxHkd",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.paTotalTaxRaw"
      ]
    },
    {
      "id": "recommendedTaxHkd",
      "op": "math.min",
      "args": [
        "$n.separateTotalTaxHkd",
        "$n.paTotalTaxHkd"
      ]
    },
    {
      "id": "higherTaxHkd",
      "op": "math.max",
      "args": [
        "$n.separateTotalTaxHkd",
        "$n.paTotalTaxHkd"
      ]
    },
    {
      "id": "taxSavingsHkd",
      "op": "math.sub",
      "args": [
        "$n.higherTaxHkd",
        "$n.recommendedTaxHkd"
      ]
    },
    {
      "id": "separateWins",
      "op": "logic.lt",
      "args": [
        "$n.separateTotalTaxHkd",
        "$n.paTotalTaxHkd"
      ]
    },
    {
      "id": "paWins",
      "op": "logic.lt",
      "args": [
        "$n.paTotalTaxHkd",
        "$n.separateTotalTaxHkd"
      ]
    },
    {
      "id": "paOrTie",
      "op": "logic.if",
      "args": [
        "$n.paWins",
        {
          "literal": "pa"
        },
        {
          "literal": "tie"
        }
      ]
    },
    {
      "id": "recommendedPath",
      "op": "logic.if",
      "args": [
        "$n.separateWins",
        {
          "literal": "separate"
        },
        "$n.paOrTie"
      ]
    },
    {
      "id": "grossTotalHkd",
      "op": "math.add",
      "args": [
        "$n.checkedProfit",
        "$n.checkedSalary"
      ]
    },
    {
      "id": "hasGross",
      "op": "logic.gt",
      "args": [
        "$n.grossTotalHkd",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeGrossDenom",
      "op": "logic.if",
      "args": [
        "$n.hasGross",
        "$n.grossTotalHkd",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "sepEffRateCalc",
      "op": "math.mulDivRound",
      "args": [
        "$n.separateTotalTaxHkd",
        {
          "int": "10000"
        },
        "$n.safeGrossDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "separateEffRateBps",
      "op": "logic.if",
      "args": [
        "$n.hasGross",
        "$n.sepEffRateCalc",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "paEffRateCalc",
      "op": "math.mulDivRound",
      "args": [
        "$n.paTotalTaxHkd",
        {
          "int": "10000"
        },
        "$n.safeGrossDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "paEffRateBps",
      "op": "logic.if",
      "args": [
        "$n.hasGross",
        "$n.paEffRateCalc",
        {
          "int": "0"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "sepMpfHkd",
      "ref": "$n.sepMpfHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "empMpfHkd",
      "ref": "$n.empMpfHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "assessableProfitHkd",
      "ref": "$n.assessableProfitHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "netSalaryHkd",
      "ref": "$n.netSalaryHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalAllowancesHkd",
      "ref": "$n.totalAllowancesHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "profitsTier1TaxHkd",
      "ref": "$n.profitsTier1TaxHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "profitsTier2TaxHkd",
      "ref": "$n.profitsTier2TaxHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "profitsTaxRawHkd",
      "ref": "$n.profitsTaxRawHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "profitsWaiverHkd",
      "ref": "$n.profitsWaiverHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "profitsTaxFinalHkd",
      "ref": "$n.profitsTaxFinalHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "salariesTaxFinalHkd",
      "ref": "$n.salariesTaxFinalHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "separateTotalTaxHkd",
      "ref": "$n.separateTotalTaxHkd",
      "type": "money",
      "primary": true
    },
    {
      "id": "paCombinedNetIncomeHkd",
      "ref": "$n.paCombinedNetIncomeHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "paNetChargeableIncomeHkd",
      "ref": "$n.paNetChargeableIncomeHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "paProgressiveTaxHkd",
      "ref": "$n.paProgressiveTaxHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "paStandardTaxHkd",
      "ref": "$n.paStandardTaxHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "paUsedStandardRate",
      "ref": "$n.paUsedStandardRate",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "paTaxRawHkd",
      "ref": "$n.paTaxRawHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "paWaiverHkd",
      "ref": "$n.paWaiverHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "paTotalTaxHkd",
      "ref": "$n.paTotalTaxHkd",
      "type": "money",
      "primary": true
    },
    {
      "id": "recommendedTaxHkd",
      "ref": "$n.recommendedTaxHkd",
      "type": "money",
      "primary": true
    },
    {
      "id": "taxSavingsHkd",
      "ref": "$n.taxSavingsHkd",
      "type": "money",
      "primary": true
    },
    {
      "id": "recommendedPath",
      "ref": "$n.recommendedPath",
      "type": "string",
      "primary": false
    },
    {
      "id": "separateEffRateBps",
      "ref": "$n.separateEffRateBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "paEffRateBps",
      "ref": "$n.paEffRateBps",
      "type": "integer",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
