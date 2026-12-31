# LAW-SPEC: Hong Kong Sole Proprietor / Freelancer Profits Tax (`hk-freelance-tax`)

## 1. Metadata & Effective Window
- **App Slug**: `hk-freelance-tax`
- **Jurisdiction**: Hong Kong SAR (HK)
- **Statute / Scheme**: Inland Revenue Ordinance (Cap. 112) — Two-Tiered Profits Tax Rates Regime for Unincorporated Businesses (2026/27 Year of Assessment)
- **Active Law Window**: `2026-04-01` to `2027-03-31`
- **Review Due (`reviewDue`)**: `2027-04-01`
- **Currency & Rounding**: HKD (HK$); tax amounts rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Inland Revenue Department (IRD Hong Kong) | Profits Tax — Two-Tiered Profits Tax Rates Regime (7.5% first HK$2M / 15% remainder for unincorporated businesses) | https://www.ird.gov.hk/eng/tax/bus_pft.htm |
| S2 | GovHK | Tax Rates of Profits Tax (2026/27 Year of Assessment) | https://www.gov.hk/en/residents/taxes/taxfiling/taxrates/profitsrates.htm |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `assessableProfitHkd` | number | `>= 0` | `500000` | Net assessable profits after allowable business expenses and MPF self-employed mandatory contributions (max HK$18,000/yr). |
| `twoTieredEligible` | boolean | `true` \| `false` | `true` | `true` if nominated unincorporated business (no other connected entity claiming two-tiered rates); `false` applies flat 15%. |

### 3.2 Core Statutory Constants (2026/27)
1. **Unincorporated Two-Tiered Profits Tax** (S1, S2):
   - First **`HK$2,000,000`**: **`7.5%`**.
   - Remainder above `HK$2,000,000`: **`15.0%`**.
   - Connected-entity restriction: Only one nominated entity per connected group may use the 7.5% tier; others pay flat **`15.0%`**.
   - *(Note: Corporations pay 8.25% / 16.5%; individuals may alternatively elect Personal Assessment if advantageous.)*

### 3.3 Exact Calculation Algorithm
```text
if assessableProfitHkd <= 0:
  tier1Tax = 0; tier2Tax = 0; totalTax = 0
elif not twoTieredEligible:
  tier1Tax = 0; tier2Tax = round2(assessableProfitHkd * 0.15); totalTax = tier2Tax
else:
  tier1Tax = round2(min(assessableProfitHkd, 2000000) * 0.075)
  tier2Tax = round2(max(0, assessableProfitHkd - 2000000) * 0.15)
  totalTax = round2(tier1Tax + tier2Tax)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (HK$500,000 two-tiered -> 7.5% = HK$37,500)**: `assessableProfitHkd=500000, twoTieredEligible=true, tier1Tax=37500, tier2Tax=0, totalTax=37500` (S1).
2. **Case 2 (HK$2,000,000 exact boundary -> HK$150,000)**: `assessableProfitHkd=2000000, twoTieredEligible=true, tier1Tax=150000, tier2Tax=0, totalTax=150000` (S1).
3. **Case 3 (HK$3,000,000 -> HK$150k + HK$150k = HK$300,000)**: `assessableProfitHkd=3000000, twoTieredEligible=true, tier1Tax=150000, tier2Tax=150000, totalTax=300000` (S1).
4. **Case 4 (Connected entity flat 15% on HK$1,000,000 -> HK$150,000)**: `assessableProfitHkd=1000000, twoTieredEligible=false, tier1Tax=0, tier2Tax=150000, totalTax=150000` (S1).
5. **Case 5 (Zero profit -> HK$0)**: `assessableProfitHkd=0, twoTieredEligible=true, tier1Tax=0, tier2Tax=0, totalTax=0` (S2).

## 5. Uncertainties & Open Questions
- **Runtime Audit Finding (`OUTDATED_YEAR`)**: Core unincorporated Profits Tax rates (`7.5%` / `15%`) in `calc.js:5-7,71-79` match 2026/27, but runtime defaults to **2025/26** (`calc.js:3,34`, `index.html`, `locales.js`), applies a 2025/26 `waiverCap: 3000` (`calc.js:34,142-145`), and uses an outdated `childAllowance: 120000` (`calc.js:10`, vs `140,000` in 2026/27). Requires separate 2026/27 update.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified 2026/27 HK IRD two-tiered unincorporated Profits Tax (7.5% first HK$2M / 15% excess) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-auditor-p2t1b1 | `implementation-bug` | Read-only audit vs `calc.js`: 7.5%/15% brackets match, but runtime defaults to 2025/26 (`waiverCap: 3000`) and uses stale `childAllowance: 120000` (`OUTDATED_YEAR`). | S1, S2 |
