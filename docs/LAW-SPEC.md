# LAW-SPEC: Singapore Resident Individual Income Tax (`sg-income-tax`)

## 1. Metadata & Effective Window
- **App Slug**: `sg-income-tax`
- **Jurisdiction**: Singapore (SG — Inland Revenue Authority of Singapore / IRAS)
- **Statute / Scheme**: Income Tax Act 1947 — Resident Individual Progressive Income Tax Rates (YA 2025 / YA 2026: 0% to 24%, S$80,000 Personal Relief Cap; No YA 2026 Personal Tax Rebate)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: SGD (S$); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Inland Revenue Authority of Singapore (IRAS) | Income Tax Rates for Resident Individuals (YA 2024–YA 2026 Progressive Brackets 0%–24%) | https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-residency-and-tax-rates/individual-income-tax-rates |
| S2 | Inland Revenue Authority of Singapore (IRAS) | Personal Income Tax Relief Cap (S$80,000 Overall Limit per YA) | https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-reliefs-rebates-and-deductions/personal-income-tax-relief-cap |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `chargeableIncomeSgd` | number | `>= 0` | `80000` | Annual chargeable income after allowable personal reliefs (total reliefs capped at `S$80,000`). |

### 3.2 Core Statutory Constants (YA 2026 Resident, S1, S2)
1. **Progressive Tax Brackets (0%–24%, S1)**:
   - `0–20,000`: `0%` (cum `0`); `20,001–30,000`: `2%` (cum `200`); `30,001–40,000`: `3.5%` (cum `550`); `40,001–80,000`: `7%` (cum `3,350`); `80,001–120,000`: `11.5%` (cum `7,950`); `120,001–160,000`: `15%` (cum `13,950`); `160,001–200,000`: `18%` (cum `21,150`); `200,001–240,000`: `19%` (cum `28,750`); `240,001–280,000`: `19.5%` (cum `36,550`); `280,001–320,000`: `20%` (cum `44,550`); `320,001–500,000`: `22%` (cum `84,150`); `500,001–1,000,000`: `23%` (cum `199,150`); `> 1,000,000`: **`24%`**.
2. **Relief Cap & Rebate (S1, S2)**: Overall personal income tax relief cap = **`S$80,000`**. For YA 2026, there is **no** general personal income tax rebate (YA 2025 had 60% capped at S$200).

### 3.3 Exact Calculation Algorithm
```text
grossTaxSgd = round2(progressiveSingaporeTax(chargeableIncomeSgd))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Chargeable S$20,000 -> S$0.00)**: `chargeableIncomeSgd=20000, grossTaxSgd=0` (S1).
2. **Case 2 (Chargeable S$40,000 -> 200 + 350 = S$550.00)**: `chargeableIncomeSgd=40000, grossTaxSgd=550` (S1).
3. **Case 3 (Chargeable S$80,000 -> 550 + 40k × 7% = S$3,350.00)**: `chargeableIncomeSgd=80000, grossTaxSgd=3350` (S1).
4. **Case 4 (Chargeable S$120,000 -> 3,350 + 40k × 11.5% = S$7,950.00)**: `chargeableIncomeSgd=120000, grossTaxSgd=7950` (S1).
5. **Case 5 (Chargeable S$1,100,000 -> 199,150 + 100k × 24% = S$223,150.00)**: `chargeableIncomeSgd=1100000, grossTaxSgd=223150` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Singapore IRAS YA 2026 resident individual income tax brackets (0%–24%) and S$80,000 relief cap across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B12 | `verified-enacted-in-force` | Blind runtime audit of `calc.js` matched YA 2026 0%-24% brackets, S$80,000 relief cap, no YA 2026 rebate, and all 5 spot checks; upgraded to R0-VERIFIED. | S1, S2 |
