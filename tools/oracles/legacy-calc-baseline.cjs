'use strict';

// Singapore IRAS Resident Personal Income Tax calculation engine (YA 2025 & YA 2026).
// Official progressive brackets (0% - 24%), CPF annual ceiling ($102,000),
// Earned Income, SRS, CPF Cash Top-Up (RSTU), NSman, Parent, QCR/WMCR, and $80,000 Personal Relief Cap.

const PERSONAL_RELIEF_CAP = 80000;
const CPF_ANNUAL_WAGE_CEILING = 102000;
const SRS_CAP_SCPR = 15300;
const SRS_CAP_FOREIGNER = 35700;
const CPF_TOPUP_MAX = 16000; // $8,000 self + $8,000 family
const CHILD_RELIEF_CAP_PER_CHILD = 50000;

// IRAS resident individual progressive tax brackets (YA 2024 onwards, incl. YA 2025 & YA 2026)
const TAX_BRACKETS = Object.freeze([
  { min: 0, max: 20000, rate: 0 },
  { min: 20000, max: 30000, rate: 0.02 },
  { min: 30000, max: 40000, rate: 0.035 },
  { min: 40000, max: 80000, rate: 0.07 },
  { min: 80000, max: 120000, rate: 0.115 },
  { min: 120000, max: 160000, rate: 0.15 },
  { min: 160000, max: 200000, rate: 0.18 },
  { min: 200000, max: 240000, rate: 0.19 },
  { min: 240000, max: 280000, rate: 0.195 },
  { min: 280000, max: 320000, rate: 0.20 },
  { min: 320000, max: 500000, rate: 0.22 },
  { min: 500000, max: 1000000, rate: 0.23 },
  { min: 1000000, max: Infinity, rate: 0.24 }
]);

const AGE_GROUPS = Object.freeze({
  under55: { earnedIncome: 1000, cpfRate2025: 0.20, cpfRate2026: 0.20 },
  '55to59': { earnedIncome: 6000, cpfRate2025: 0.17, cpfRate2026: 0.18 },
  '60to65': { earnedIncome: 8000, cpfRate2025: 0.115, cpfRate2026: 0.125 },
  over65: { earnedIncome: 8000, cpfRate2025: 0.075, cpfRate2026: 0.075 }
});

const NSMAN_RELIEFS = Object.freeze({
  none: 0,
  inactive: 1500,
  active: 3000,
  key: 5000
});

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(input = {}) {
  const ya = input.ya === '2025' ? '2025' : '2026';
  const residency = input.residency === 'foreigner' ? 'foreigner' : 'scpr';
  const ageGroup = Object.hasOwn(AGE_GROUPS, input.ageGroup) ? input.ageGroup : 'under55';
  const income = Math.round(clampNumber(input.income, 0, 5000000, 96000));
  const srsCap = residency === 'foreigner' ? SRS_CAP_FOREIGNER : SRS_CAP_SCPR;
  const srs = Math.round(clampNumber(input.srs, 0, srsCap, 0));
  const cpfTopUp = residency === 'foreigner' ? 0 : Math.round(clampNumber(input.cpfTopUp, 0, CPF_TOPUP_MAX, 0));
  const nsman = residency === 'foreigner'
    ? 'none'
    : (Object.hasOwn(NSMAN_RELIEFS, input.nsman) ? input.nsman : 'none');
  const parentCount = Math.round(clampNumber(input.parentCount, 0, 4, 0));
  const parentLiving = input.parentLiving === 'apart' ? 'apart' : 'stay';
  const childCount = Math.round(clampNumber(input.childCount, 0, 5, 0));
  const wmcrMode = ['none', 'flat2024', 'pctPre2024'].includes(input.wmcrMode) ? input.wmcrMode : 'none';
  const otherRelief = Math.round(clampNumber(input.otherRelief, 0, PERSONAL_RELIEF_CAP, 0));

  return {
    ya,
    residency,
    ageGroup,
    income,
    srs,
    cpfTopUp,
    nsman,
    parentCount,
    parentLiving,
    childCount,
    wmcrMode,
    otherRelief
  };
}

function computeProgressiveTax(chargeableIncome) {
  const ci = Math.max(0, Number(chargeableIncome) || 0);
  let totalTax = 0;
  let marginalRate = 0;
  const breakdown = [];

  for (const b of TAX_BRACKETS) {
    if (ci <= b.min && b.min > 0) {
      breakdown.push({ ...b, taxableInBracket: 0, taxInBracket: 0, active: false });
      continue;
    }
    const taxableInBracket = Math.max(0, Math.min(ci, b.max) - b.min);
    const taxInBracket = Math.round(taxableInBracket * b.rate * 100) / 100;
    totalTax += taxInBracket;
    if (ci > b.min) marginalRate = b.rate;
    breakdown.push({
      ...b,
      taxableInBracket,
      taxInBracket,
      active: taxableInBracket > 0 || (b.min === 0 && ci >= 0)
    });
  }

  totalTax = Math.round(totalTax * 100) / 100;
  return { chargeableIncome: ci, totalTax, marginalRate, breakdown };
}

function computeChildRelief(childCount, wmcrMode, income) {
  if (childCount <= 0) return 0;
  const pctRates = [0.15, 0.20, 0.25];
  const flatAmounts = [8000, 10000, 12000];
  let total = 0;
  for (let i = 0; i < childCount; i++) {
    const qcr = 4000;
    let wmcr = 0;
    if (wmcrMode === 'flat2024') {
      wmcr = flatAmounts[Math.min(i, flatAmounts.length - 1)];
    } else if (wmcrMode === 'pctPre2024') {
      wmcr = Math.round(income * pctRates[Math.min(i, pctRates.length - 1)]);
    }
    total += Math.min(CHILD_RELIEF_CAP_PER_CHILD, qcr + wmcr);
  }
  return total;
}

function evaluateTax(input = {}) {
  const cfg = normalizeConfig(input);
  const ageSpec = AGE_GROUPS[cfg.ageGroup];

  // 1. Earned Income Relief (capped at actual income)
  const earnedIncomeRelief = Math.min(cfg.income, ageSpec.earnedIncome);

  // 2. Compulsory Employee CPF Relief (SC/PR only; capped at $102,000 annual wage ceiling)
  const cpfRate = cfg.residency === 'foreigner'
    ? 0
    : (cfg.ya === '2025' ? ageSpec.cpfRate2025 : ageSpec.cpfRate2026);
  const cpfWageSubject = Math.min(cfg.income, CPF_ANNUAL_WAGE_CEILING);
  const cpfRelief = Math.round(cpfWageSubject * cpfRate);

  // 3. Voluntary & family reliefs
  const srsRelief = cfg.srs;
  const cpfTopUpRelief = cfg.cpfTopUp;
  const nsmanRelief = NSMAN_RELIEFS[cfg.nsman];
  const parentUnit = cfg.parentLiving === 'stay' ? 9000 : 5500;
  const parentRelief = cfg.parentCount * parentUnit;
  const childRelief = computeChildRelief(cfg.childCount, cfg.wmcrMode, cfg.income);
  const otherRelief = cfg.otherRelief;

  const rawTotalRelief =
    earnedIncomeRelief +
    cpfRelief +
    srsRelief +
    cpfTopUpRelief +
    nsmanRelief +
    parentRelief +
    childRelief +
    otherRelief;

  const allowedRelief = Math.min(PERSONAL_RELIEF_CAP, rawTotalRelief);
  const reliefCapOverflow = Math.max(0, rawTotalRelief - PERSONAL_RELIEF_CAP);
  const reliefCapRemaining = Math.max(0, PERSONAL_RELIEF_CAP - rawTotalRelief);
  const capHit = rawTotalRelief > PERSONAL_RELIEF_CAP;

  const chargeableIncome = Math.max(0, cfg.income - allowedRelief);
  const taxResult = computeProgressiveTax(chargeableIncome);
  const taxPayable = taxResult.totalTax;
  const effectiveRate = cfg.income > 0 ? (taxPayable / cfg.income) * 100 : 0;

  // Net take-home after compulsory employee CPF and income tax (excludes voluntary SRS/top-ups)
  const netAfterTaxAndCpf = Math.max(0, cfg.income - cpfRelief - taxPayable);

  // Marginal tax saved per $1,000 additional relief (respecting $80k relief cap)
  let savingsPer1kRelief = 0;
  if (reliefCapRemaining > 0 && chargeableIncome > 20000) {
    const extraRelief = Math.min(1000, reliefCapRemaining);
    const nextCi = Math.max(0, chargeableIncome - extraRelief);
    const nextTax = computeProgressiveTax(nextCi).totalTax;
    savingsPer1kRelief = Math.round((taxPayable - nextTax) * 100) / 100;
  }

  return {
    config: cfg,
    srsCap: cfg.residency === 'foreigner' ? SRS_CAP_FOREIGNER : SRS_CAP_SCPR,
    cpfRate,
    reliefs: {
      earnedIncome: earnedIncomeRelief,
      cpf: cpfRelief,
      srs: srsRelief,
      cpfTopUp: cpfTopUpRelief,
      nsman: nsmanRelief,
      parent: parentRelief,
      child: childRelief,
      other: otherRelief,
      rawTotal: rawTotalRelief,
      allowed: allowedRelief,
      overflow: reliefCapOverflow,
      remainingCap: reliefCapRemaining,
      capHit
    },
    chargeableIncome,
    taxPayable,
    effectiveRate,
    marginalRate: taxResult.marginalRate,
    breakdown: taxResult.breakdown,
    netAfterTaxAndCpf,
    savingsPer1kRelief
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    PERSONAL_RELIEF_CAP,
    CPF_ANNUAL_WAGE_CEILING,
    SRS_CAP_SCPR,
    SRS_CAP_FOREIGNER,
    CPF_TOPUP_MAX,
    TAX_BRACKETS,
    AGE_GROUPS,
    NSMAN_RELIEFS,
    normalizeConfig,
    computeProgressiveTax,
    evaluateTax
  };
}
