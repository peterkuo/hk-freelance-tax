import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v004');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="zh-HK"[^>]*\bdata-region="HK"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msRecVal"/);
  assert.match(html, /id="msSepVal"/);
  assert.match(html, /id="msPaVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual zh-HK + zh-TW + en dictionary completeness (including update & recovery keys)', () => {
  const hkKeys = Object.keys(messages['zh-HK']).sort();
  const twKeys = Object.keys(messages['zh-TW']).sort();
  const enKeys = Object.keys(messages.en).sort();
  assert.deepStrictEqual(twKeys, hkKeys);
  assert.deepStrictEqual(enKeys, hkKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages['zh-HK'][field], `Missing zh-HK.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
    assert.ok(messages.en[field], `Missing en.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages['zh-HK'][k] && messages['zh-TW'][k] && messages.en[k], `missing key ${k}`);
  }
});

test('T1-URGENT statutory regression guards: 2026/27 default allowances ($145k/$290k/$140k), zero 2026/27 waiver, and 7.5%/15% two-tier', () => {
  assert.equal(calc.LAW_META.ruleSetId, 'hk-freelance-tax-2026-27');
  assert.equal(calc.LAW_META.taxYear, '2026/27');
  assert.equal(calc.LAW_META.effectiveFrom, '2026-04-01');
  assert.equal(calc.LAW_META.reviewDue, '2027-04-01');

  const d26 = calc.computeHkFreelanceTax({ ...BASE_DEFAULTS, mpfMode: 'exempt', filingStatus: 'married', childrenCount: '2' });
  assert.equal(d26.ok, true);
  assert.equal(d26.ruleSetId, 'hk-freelance-tax-2026-27');
  assert.equal(d26.totalAllowancesHkd, 570000, '2026/27 Married $290k + 2 * Child $140k = $570k');
  assert.equal(d26.profitsWaiverHkd, 0, '2026/27 has no enacted one-off tax reduction');
  assert.equal(d26.profitsTaxFinalHkd, 37500);
  assert.equal(d26.paTotalTaxHkd, 0);

  const d25 = calc.computeHkFreelanceTax({ ...BASE_DEFAULTS, mpfMode: 'exempt', filingStatus: 'married', childrenCount: '2' }, { evaluationDate: '2025-06-01' });
  assert.equal(d25.ok, true);
  assert.equal(d25.ruleSetId, 'hk-freelance-tax-2025-26');
  assert.equal(d25.totalAllowancesHkd, 524000, '2025/26 Married $264k + 2 * Child $130k = $524k');
  assert.equal(d25.profitsWaiverHkd, 3000, '2025/26 final tax reduction cap HK$3,000');
  assert.equal(d25.profitsTaxFinalHkd, 34500);
});

test('All 34 independent-hand-calculation Oracles match BOTH computeHkFreelanceTax AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeHkFreelanceTax(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k}`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed/out-of-window dates, grouped/decimal HKD, negatives, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, businessProfitHkd: '-1' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, businessProfitHkd: '20000001' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, businessProfitHkd: '500,000' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, businessProfitHkd: '500000.5' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, otherSalaryHkd: '-10' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, extraAllowanceHkd: '2000001' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, childrenCount: '10' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, filingStatus: 'joint' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, mpfMode: 'manual' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, profitsTierMode: 'corp' }, '2026-06-01'],
    [BASE_DEFAULTS, '2025-03-31'],
    [BASE_DEFAULTS, '2027-04-01'],
    [BASE_DEFAULTS, '2026-02-30'],
    [BASE_DEFAULTS, 'not-a-date']
  ];

  for (const [inp, d] of badCases) {
    assert.equal(calc.computeHkFreelanceTax(inp, { evaluationDate: d }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${d}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: d }).actionsAllowed, false, `engine.mjs should reject ${JSON.stringify(inp)} @ ${d}`);
  }
  assert.equal(calc.evaluateRuntimeWithDrafts(calc.createDefaultRuntimeState(), { businessProfitHkd: 'abc' }).ok, false);
});

test('Locked calc-shell.js guards: pre-write isValidV2 blocks invalid state & clearAllAppStorage detects removal failure', () => {
  const mem = new Map();
  let failRemove = false;
  globalThis.localStorage = {
    getItem: k => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => { mem.set(k, String(v)); },
    removeItem: k => { if (failRemove) throw new Error('blocked'); mem.delete(k); }
  };
  const stateSchema = {
    isValidV2: calc.isValidStateV2,
    runtimeToV2: r => ({ ...r }),
    v2ToRuntime: v => ({ ...v })
  };
  const adapter = shell.createStorageAdapter(calc.STORAGE_KEYS, stateSchema);
  adapter.bootFromStorage();
  const base = calc.createDefaultRuntimeState();
  assert.equal(adapter.writeStateV2(base, true), true);
  const savedBefore = mem.get(calc.STORAGE_KEYS.stateV2);
  assert.equal(adapter.writeStateV2({ ...base, filingStatus: 'invalid' }, false), false);
  assert.equal(mem.get(calc.STORAGE_KEYS.stateV2), savedBefore);
  failRemove = true;
  assert.equal(adapter.clearAllAppStorage(), false);
  assert.equal(adapter.getState().clearFailedError, true);
  assert.equal(adapter.getState().storageOptIn, true);
  failRemove = false;
  assert.equal(adapter.clearAllAppStorage(), true);
  assert.equal(adapter.getState().clearFailedError, false);
  assert.equal(adapter.getState().storageOptIn, false);
  assert.equal(mem.size, 0);
  delete globalThis.localStorage;
});

test('Privacy-clean share URL excludes all personal inputs & SW hardening invariants', () => {
  const httpsUrl = shell.getCleanShareUrl('hk-freelance-tax', { protocol: 'https:', origin: 'https://peterkuo.github.io', pathname: '/hk-freelance-tax/' });
  assert.equal(httpsUrl, 'https://peterkuo.github.io/hk-freelance-tax/');
  assert.ok(!httpsUrl.includes('#') && !httpsUrl.includes('?'));
  const fileUrl = shell.getCleanShareUrl('hk-freelance-tax', { protocol: 'file:', origin: 'null', pathname: '/C:/offline.html' });
  assert.equal(fileUrl, 'https://peterkuo.github.io/hk-freelance-tax/');
  const sw = read('sw.js');
  assert.match(sw, /CACHE_PREFIX\s*=\s*'hk-freelance-tax-'/);
  assert.match(sw, /'get-release'/);
});
