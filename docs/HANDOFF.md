# HANDOFF — hk-freelance-tax

- **Status**: `PUBLISHED_UPGRADED_V004` (T1-URGENT #60 — 2026/27 IRD statutory upgrade + `calculator-kit v1.2` / locked `v1.1.0-shell`)
- **Updated**: `2026-12-31`
- **Version**: `v004` (`version.js`)
- **Shell**: `calculator-kit v1.1.0` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: [docs/LAW-SPEC.md](./LAW-SPEC.md) — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **Test Profile**: [tools/test-profile.json](../tools/test-profile.json) (`R219 confirmed v004`)
- **Hard Gates**: All 8/8 gates verified via `run-all-gates.mjs hk-freelance-tax`
- **Independent Jury 2.2 Audit**: `96/100 PASS` (R1 · 0 P0 / 0 P1 / 3 P2; audited by independent read-only `research` subagent across LAW-SPEC, descriptor, 34 oracles, runtime, and Desktop/Mobile/Print CDP captures)

## Statutory Fixes Applied (T1-URGENT #60)
- Default assessment year upgraded from `2025/26` to **`2026/27`** (`hk-freelance-tax-2026-27`, effective `2026-04-01` – `2027-03-31`).
- Updated 2026/27 Personal Assessment / Salaries Tax allowances per Ordinance No. 2 of 2026: Basic **`HK$145,000`** (was $132k), Married **`HK$290,000`** (was $264k), Child **`HK$140,000`** (was stale $120k).
- Removed 2025/26 `HK$3,000` one-off tax reduction from 2026/27 default (`taxReductionCap = 0`); retained `hk-freelance-tax-2025-26` historical ruleSet for `2025-04-01` – `2026-03-31` parity.
- Retained exact unincorporated Two-Tiered Profits Tax (`7.5%` first HK$2M / `15%` excess; flat `15%` for non-nominated connected entities), Personal Assessment progressive (`2%/6%/10%/14%/17%`) vs two-tiered standard rate (`15%` up to HK$5M / `16%` excess), and MPF SEP/Employee (`5%`, exempt `< HK$85,200/yr`, cap `HK$18,000/yr`).
