# LAW-SPEC — `hk-freelance-tax` (`Hong Kong SAR` `2026/27` & `2025/26`)

## 1. Metadata & Effective Window
- **App Slug**: `hk-freelance-tax`
- **Primary Model / Region**: `A+D+E` (L1) · `HK` (`Hong Kong SAR`, `timeZone`: `Asia/Hong_Kong`)
- **Statute / Scheme**: Inland Revenue Ordinance (Cap. 112), as amended by Inland Revenue (Amendment) (Tax Concessions and Two-tiered Standard Rates / Budget Measures) Ordinance No. 2 of 2026 (passed 2026-05-13, gazetted 2026-05-22) — Unincorporated Two-Tiered Profits Tax (7.5% / 15%) vs Personal Assessment (PA)
- **Active Law Window**: `2026-04-01` to `2027-03-31` (`reviewDue`: `2027-04-01`; historical selectable assessment year `2025/26`: `2025-04-01` to `2026-03-31`)
- **Currency & Rounding**: HKD (`HK$`, `moneyDigits: 0`); tax amounts computed with exact integer/rational arithmetic and rounded `HALF_UP` to nearest integer HKD (non-official proxy; BIR60 / IRD assessments exclude cents).
- **R0 Status**: `R0-VERIFIED` (Checked At: `2026-12-31`)
- **Rule Pin**:
  - `hk-freelance-tax-2026-27` (`2026-04-01` – `2027-03-31`, default active year): Unincorporated Two-Tiered Profits Tax `7.5%` on first `HK$2,000,000` / `15.0%` remainder (flat `15.0%` for non-nominated connected entities); Personal Assessment allowances under Ordinance No. 2 of 2026 — Basic `HK$145,000`, Married `HK$290,000`, Child `HK$140,000`; Progressive rates `2%/6%/10%/14%/17%` on `HK$50,000` bands; Two-Tiered Standard Rate `15%` up to `HK$5,000,000` / `16%` remainder; MPF SEP & Employee `5%` (exempt `< HK$85,200/yr`, cap `HK$18,000/yr`); no enacted 2026/27 one-off tax reduction (`cap = 0`).
  - `hk-freelance-tax-2025-26` (`2025-04-01` – `2026-03-31`, historical comparison ruleSet): Basic `HK$132,000`, Married `HK$264,000`, Child `HK$130,000`, one-off 100% final tax reduction capped at `HK$3,000` per case (Ordinance No. 2 of 2026; final assessment only).

## 2. Official Primary Sources
| ID | Authority | Document / Page | Effective Window | Status | Official URL |
|---|---|---|---|---|---|
| S1 | Inland Revenue Department (IRD Hong Kong) | Profits Tax — Two-Tiered Profits Tax Rates Regime (7.5% first HK$2M / 15% remainder for unincorporated businesses) | `2018-04-01` – | `in-force` | https://www.ird.gov.hk/eng/tax/bus_pft.htm |
| S2 | GovHK | Tax Rates of Profits Tax (2026/27 Year of Assessment) | `2026-04-01` – `2027-03-31` | `in-force` | https://www.gov.hk/en/residents/taxes/taxfiling/taxrates/profitsrates.htm |
| S3 | IRD Hong Kong | PAM 61(e): Allowances, Deductions and Tax Rate Table (August 2026) & FAQ on 2026–27 Budget Tax Measures (Ordinance No. 2 of 2026) | `2025-04-01` – `2027-03-31` | `in-force` | https://www.ird.gov.hk/eng/pdf/pam61e.pdf |
| S4 | IRD Hong Kong | FAQ on 2026–27 Budget – Tax Measures (Basic $145k, Married $290k, Child $140k from 2026/27; 2025/26 final tax reduction cap $3,000) | `2025-04-01` – `2027-03-31` | `in-force` | https://www.ird.gov.hk/eng/faq/budget2026_27.htm |
| S5 | GovHK | Tax Rates of Salaries Tax & Personal Assessment (2%/6%/10%/14%/17% progressive & 15%/16% two-tiered standard rate) | `2024-04-01` – | `in-force` | https://www.gov.hk/en/residents/taxes/taxfiling/taxrates/salariesrates.htm |
| S6 | Mandatory Provident Fund Schemes Authority (MPFA) | Mandatory Contributions — Self-Employed Persons (SEP: 5%, min HK$7,100/mo = HK$85,200/yr, cap HK$1,500/mo = HK$18,000/yr) | Current statutory table | `in-force` | https://www.mpfa.org.hk/mpf-system/mandatory-contributions/self-employed-persons |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `businessProfitHkd` | money (`moneyDigits: 0`) | `0` .. `20000000` | `500000` | Annual net business profit before SEP MPF deduction; ungrouped integer HKD. Negative/non-numeric/grouped inputs rejected and retract outputs. |
| `otherSalaryHkd` | money (`moneyDigits: 0`) | `0` .. `20000000` | `0` | Optional other annual salary income; ungrouped integer HKD. |
| `extraAllowanceHkd` | money (`moneyDigits: 0`) | `0` .. `2000000` | `0` | Optional additional allowances/deductions (e.g. dependent parent HK$55k/110k, VHIS, home loan interest, QDAP/TVC); ungrouped integer HKD. |
| `filingStatus` | enum | `single` \| `married` | `single` | Selects Basic Allowance (`HK$145,000` in 2026/27) vs Married Person's Allowance (`HK$290,000` in 2026/27). |
| `childrenCount` | integer | `0` .. `9` | `0` | Number of qualifying children (`HK$140,000` each in 2026/27; 1st–9th child). |
| `mpfMode` | enum | `auto` \| `exempt` | `auto` | `auto` deducts statutory 5% MPF (exempt `< HK$85,200/yr`, cap `HK$18,000/yr`) from business profit and salary separately; `exempt` deducts HK$0 (for exempt persons or profit already net of MPF). |
| `profitsTierMode` | enum | `two_tier` \| `connected_flat15` | `two_tier` | `two_tier` applies 7.5% on first HK$2,000,000 + 15% excess; `connected_flat15` applies flat 15% for non-nominated connected entities. |

### 3.2 Core Statutory Constants (`2026/27` Default vs `2025/26` Historical)
1. **Unincorporated Profits Tax** (S1, S2):
   - First **`HK$2,000,000`**: **`7.5%`** (`75/1000`).
   - Remainder above `HK$2,000,000`: **`15.0%`** (`150/1000`).
   - Connected-entity restriction: Only one nominated entity per connected group may claim the 7.5% tier; others pay flat **`15.0%`**.
2. **Personal Assessment & Salaries Tax Rates** (S3, S5):
   - Progressive bands on Net Chargeable Income (`NCI`): `50k @ 2%`, `50k @ 6%`, `50k @ 10%`, `50k @ 14%`, excess `> 200k @ 17%`.
   - Two-Tiered Standard Rate on Net Income: first `HK$5,000,000 @ 15%`, excess `> HK$5,000,000 @ 16%`.
   - Final tax before reduction = `min(progressiveTax, standardTax)`.
3. **Personal Allowances** (S3, S4):
   - `2026/27` (default): Basic **`HK$145,000`**, Married **`HK$290,000`**, Child **`HK$140,000`**.
   - `2025/26` (historical): Basic `HK$132,000`, Married `HK$264,000`, Child `HK$130,000`.
4. **MPF Mandatory Contributions (SEP & Employee)** (S6):
   - `5%` of relevant income when annual income `>= HK$85,200`, capped at **`HK$18,000/yr`** (annualized proxy for HK$7,100/mo min and HK$1,500/mo cap).
5. **One-Off Tax Reduction** (S4):
   - `2026/27`: **`HK$0`** (no one-off reduction enacted for 2026/27).
   - `2025/26`: `100%` capped at **`HK$3,000`** per tax case (final assessment only).

### 3.3 Exact Calculation Algorithm
```text
sepMpfHkd = (mpfMode == 'auto' && businessProfitHkd >= 85200) ? min(18000, roundHalfUp(businessProfitHkd * 5 / 100)) : 0
empMpfHkd = (mpfMode == 'auto' && otherSalaryHkd >= 85200) ? min(18000, roundHalfUp(otherSalaryHkd * 5 / 100)) : 0
assessableProfitHkd = max(0, businessProfitHkd - sepMpfHkd)
netSalaryHkd = max(0, otherSalaryHkd - empMpfHkd)

filingAllowance = (filingStatus == 'married') ? A.married : A.basic
totalAllowancesHkd = filingAllowance + childrenCount * A.child + extraAllowanceHkd

# Path A: Separate Assessment (Profits Tax + Salaries Tax)
if profitsTierMode == 'connected_flat15':
  profitsTier1TaxHkd = 0
  profitsTier2TaxHkd = roundHalfUp(assessableProfitHkd * 150 / 1000)
else:
  profitsTier1TaxHkd = roundHalfUp(min(assessableProfitHkd, 2000000) * 75 / 1000)
  profitsTier2TaxHkd = roundHalfUp(max(0, assessableProfitHkd - 2000000) * 150 / 1000)
profitsTaxRawHkd = profitsTier1TaxHkd + profitsTier2TaxHkd
profitsWaiverHkd = min(A.taxReductionCap, profitsTaxRawHkd)
profitsTaxFinalHkd = max(0, profitsTaxRawHkd - profitsWaiverHkd)

salNci = max(0, netSalaryHkd - totalAllowancesHkd)
salProg = progressiveTiers(salNci, [50k@2%, 50k@6%, 50k@10%, 50k@14%, rest@17%], HALF_UP)
salStd = progressiveTiers(netSalaryHkd, [5M@15%, rest@16%], HALF_UP)
salRaw = min(salProg, salStd)
salariesTaxFinalHkd = max(0, salRaw - min(A.taxReductionCap, salRaw))
separateTotalTaxHkd = profitsTaxFinalHkd + salariesTaxFinalHkd

# Path B: Personal Assessment (PA)
paCombinedNetIncomeHkd = assessableProfitHkd + netSalaryHkd
paNetChargeableIncomeHkd = max(0, paCombinedNetIncomeHkd - totalAllowancesHkd)
paProgressiveTaxHkd = progressiveTiers(paNetChargeableIncomeHkd, [50k@2%, 50k@6%, 50k@10%, 50k@14%, rest@17%], HALF_UP)
paStandardTaxHkd = progressiveTiers(paCombinedNetIncomeHkd, [5M@15%, rest@16%], HALF_UP)
paUsedStandardRate = (paStandardTaxHkd < paProgressiveTaxHkd)
paTaxRawHkd = min(paProgressiveTaxHkd, paStandardTaxHkd)
paWaiverHkd = min(A.taxReductionCap, paTaxRawHkd)
paTotalTaxHkd = max(0, paTaxRawHkd - paWaiverHkd)

# Recommendation
recommendedTaxHkd = min(separateTotalTaxHkd, paTotalTaxHkd)
taxSavingsHkd = abs(paTotalTaxHkd - separateTotalTaxHkd)
recommendedPath = (separateTotalTaxHkd < paTotalTaxHkd) ? 'separate' : ((paTotalTaxHkd < separateTotalTaxHkd) ? 'pa' : 'tie')
```

### 3.4 Scope Exclusions
- Excludes incorporated companies (8.25% / 16.5% corporate Profits Tax), partnership profit-sharing allocations, property tax rental income under PA, spouse separate income aggregation under joint PA, provisional tax payment schedules, business loss carry-forward, and un-enacted 2026 Policy Address proposals.

## 4. Independent Ground-Truth Spot Checks (6 Cases)
1. **Case 1 (2026/27 HK$500,000 exempt MPF, two-tiered -> Profits Tax HK$37,500 vs PA HK$42,350)**: `businessProfitHkd=500000, mpfMode=exempt, profitsTierMode=two_tier, filingStatus=single` → `assessableProfitHkd=500000, profitsTier1TaxHkd=37500, profitsTier2TaxHkd=0, profitsTaxFinalHkd=37500, paNetChargeableIncomeHkd=355000, paProgressiveTaxHkd=42350, paTotalTaxHkd=42350, recommendedPath=separate, taxSavingsHkd=4850` (S1, S3, S5).
2. **Case 2 (2026/27 HK$2,000,000 exact boundary exempt MPF -> Profits Tax HK$150,000 vs PA HK$297,350)**: `businessProfitHkd=2000000, mpfMode=exempt, profitsTierMode=two_tier, filingStatus=single` → `profitsTier1TaxHkd=150000, profitsTier2TaxHkd=0, profitsTaxFinalHkd=150000, paTotalTaxHkd=297350, recommendedPath=separate, taxSavingsHkd=147350` (S1, S3).
3. **Case 3 (2026/27 HK$3,000,000 exempt MPF -> Profits Tax HK$300,000 vs PA Standard Rate HK$450,000)**: `businessProfitHkd=3000000, mpfMode=exempt, profitsTierMode=two_tier, filingStatus=single` → `profitsTier1TaxHkd=150000, profitsTier2TaxHkd=150000, profitsTaxFinalHkd=300000, paStandardTaxHkd=450000, paUsedStandardRate=true, paTotalTaxHkd=450000, recommendedPath=separate, taxSavingsHkd=150000` (S1, S5).
4. **Case 4 (2026/27 Connected entity flat 15% on HK$1,000,000 exempt MPF -> Profits Tax HK$150,000 vs PA HK$127,350)**: `businessProfitHkd=1000000, mpfMode=exempt, profitsTierMode=connected_flat15, filingStatus=single` → `profitsTier1TaxHkd=0, profitsTier2TaxHkd=150000, profitsTaxFinalHkd=150000, paTotalTaxHkd=127350, recommendedPath=pa, taxSavingsHkd=22650` (S1, S3).
5. **Case 5 (2026/27 Zero profit -> HK$0)**: `businessProfitHkd=0, mpfMode=auto, profitsTierMode=two_tier, filingStatus=single` → `profitsTier1TaxHkd=0, profitsTier2TaxHkd=0, separateTotalTaxHkd=0, paTotalTaxHkd=0, recommendedPath=tie, taxSavingsHkd=0` (S2).
6. **Case 6 (2026/27 Married + 2 children, HK$500,000 profit w/ auto MPF -> PA HK$0 vs Profits Tax HK$36,150)**: `businessProfitHkd=500000, mpfMode=auto, filingStatus=married, childrenCount=2` → `sepMpfHkd=18000, assessableProfitHkd=482000, totalAllowancesHkd=290000+280000=570000, profitsTaxFinalHkd=36150, paNetChargeableIncomeHkd=0, paTotalTaxHkd=0, recommendedPath=pa, taxSavingsHkd=36150` (S3, S4, S6).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified 2026/27 HK IRD two-tiered unincorporated Profits Tax (7.5% first HK$2M / 15% excess) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-auditor-p2t1b1 | `implementation-bug` | Read-only audit vs legacy `calc.js`: 7.5%/15% brackets match, but runtime defaulted to 2025/26 (`waiverCap: 3000`) and used stale `childAllowance: 120000` (`OUTDATED_YEAR`). | S1, S2 |
| 2026-12-31 | t1-upgrade-v12 | `verified-enacted-in-force` | Updated LAW-SPEC & migrated runtime to `calculator-kit v1.2` defaulting to 2026/27 (`Basic $145k`, `Married $290k`, `Child $140k`, `taxReductionCap = 0`, two-tiered Profits Tax `7.5%/15%`, SEP MPF 5% cap `$18k`, historical 2025/26 ruleSet retained). | S1, S2, S3, S4, S5, S6 |
