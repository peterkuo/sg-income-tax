/* Single-engine calc.js backed by self-contained calculator-kit runtime.
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  Object.assign(root, api);
  root.sgIncomeTaxCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('sg-income-tax: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);
  const PRIMARY_RULESET = DESC.ruleSets[0];
  const P = DESC.params[PRIMARY_RULESET.paramsRef];
  const DEFAULT_EVAL_DATE = '2026-06-01';

  const LAW_META = Object.freeze({
    ruleSetId: PRIMARY_RULESET.id,
    region: DESC.LAW_META.region,
    jurisdiction: DESC.LAW_META.jurisdiction,
    taxYear: DESC.LAW_META.taxYear,
    effectiveFrom: DESC.LAW_META.effectiveFrom,
    effectiveTo: DESC.LAW_META.effectiveTo,
    reviewDue: DESC.LAW_META.reviewDue,
    authority: DESC.LAW_META.authority,
    officialUrl: DESC.LAW_META.officialUrl,
    checkedAt: DESC.LAW_META.checkedAt,
    timeZone: DESC.LAW_META.timeZone
  });

  const STORAGE_KEYS = Object.freeze({
    stateV1: 'sg-income-tax.state.v1',
    stateV2: 'sg-income-tax.state.v2',
    lang: 'sg-income-tax.language'
  });

  const PERSONAL_RELIEF_CAP = Number(P.personalReliefCap);
  const CPF_ANNUAL_WAGE_CEILING = Number(P.cpfAnnualWageCeiling);
  const SRS_CAP_SCPR = Number(P.srsCapScpr);
  const SRS_CAP_FOREIGNER = Number(P.srsCapForeigner);
  const CPF_TOPUP_MAX = Number(P.cpfTopUpMax);
  const CHILD_RELIEF_CAP_PER_CHILD = Number(P.childReliefCapPerChild);
  const PARENT_COUNT_MAX = Number(P.parentCountMax);
  const CHILD_COUNT_MAX = Number(P.childCountMax);
  const INCOME_DISPLAY_MAX = 5000000;

  const TAX_BRACKETS = Object.freeze(P.taxBrackets.map((b, idx, arr) => Object.freeze({
    min: idx === 0 ? 0 : Number(arr[idx - 1].upTo),
    max: b.upTo === null ? Infinity : Number(b.upTo),
    rate: Number(b.rateNum) / 1000
  })));

  const AGE_GROUPS = Object.freeze(Object.fromEntries(
    Object.entries(P.ageSpecs).map(([k, v]) => [k, Object.freeze({
      earnedIncome: Number(v.earnedIncome),
      cpfRate2025: Number(v.cpf2025) / 1000,
      cpfRate2026: Number(v.cpf2026) / 1000
    })])
  ));

  const NSMAN_RELIEFS = Object.freeze(Object.fromEntries(
    Object.entries(P.nsmanTable).map(([k, v]) => [k, Number(v.amount)])
  ));

  function clampInt(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, Math.round(n)));
  }

  function normalizeConfig(input = {}) {
    const raw = input && typeof input === 'object' ? input : {};
    const ya = String(raw.ya) === '2025' ? '2025' : '2026';
    const residency = raw.residency === 'foreigner' ? 'foreigner' : 'scpr';
    const ageGroup = Object.hasOwn(AGE_GROUPS, raw.ageGroup) ? raw.ageGroup : 'under55';
    const income = clampInt(raw.income, 0, INCOME_DISPLAY_MAX, 96000);
    const srsCap = residency === 'foreigner' ? SRS_CAP_FOREIGNER : SRS_CAP_SCPR;
    const srs = clampInt(raw.srs, 0, srsCap, 0);
    const cpfTopUp = residency === 'foreigner' ? 0 : clampInt(raw.cpfTopUp, 0, CPF_TOPUP_MAX, 0);
    const nsman = residency === 'foreigner'
      ? 'none'
      : (Object.hasOwn(NSMAN_RELIEFS, raw.nsman) ? raw.nsman : 'none');
    const parentCount = clampInt(raw.parentCount, 0, PARENT_COUNT_MAX, 0);
    const parentLiving = raw.parentLiving === 'apart' ? 'apart' : 'stay';
    const childCount = clampInt(raw.childCount, 0, CHILD_COUNT_MAX, 0);
    const wmcrMode = ['none', 'flat2024', 'pctPre2024'].includes(raw.wmcrMode) ? raw.wmcrMode : 'none';
    const otherRelief = clampInt(raw.otherRelief, 0, PERSONAL_RELIEF_CAP, 0);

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

  function toEngineInput(cfg) {
    return {
      ya: String(cfg.ya),
      residency: String(cfg.residency),
      ageGroup: String(cfg.ageGroup),
      income: String(cfg.income),
      srs: String(cfg.srs),
      cpfTopUp: String(cfg.cpfTopUp),
      nsman: String(cfg.nsman),
      parentCount: String(cfg.parentCount),
      parentLiving: String(cfg.parentLiving),
      childCount: String(cfg.childCount),
      wmcrMode: String(cfg.wmcrMode),
      otherRelief: String(cfg.otherRelief)
    };
  }

  function mapBreakdown(rawSlices) {
    return rawSlices.map((slice) => {
      const min = Number(slice.from);
      const max = slice.upTo === null ? Infinity : Number(slice.upTo);
      const taxableInBracket = Number(slice.taxable) / 100;
      const taxInBracket = Number(slice.charge) / 100;
      return {
        min,
        max,
        rate: Number(slice.rateNum) / 1000,
        taxableInBracket,
        taxInBracket,
        active: taxableInBracket > 0 || (min === 0)
      };
    });
  }

  function computeProgressiveTax(chargeableIncome) {
    const ci = Math.max(0, Math.round(Number(chargeableIncome) || 0));
    const clampedCi = Math.min(Number(P.maxIncome) - 1000, ci);
    const engineIncome = clampedCi === 0 ? 0 : clampedCi + 1000;
    const res = engine.evaluate(toEngineInput({
      ya: '2026',
      residency: 'foreigner',
      ageGroup: 'under55',
      income: engineIncome,
      srs: 0,
      cpfTopUp: 0,
      nsman: 'none',
      parentCount: 0,
      parentLiving: 'stay',
      childCount: 0,
      wmcrMode: 'none',
      otherRelief: 0
    }), { evaluationDate: DEFAULT_EVAL_DATE });

    if (!res.actionsAllowed) {
      return { chargeableIncome: clampedCi, totalTax: 0, marginalRate: 0, breakdown: [] };
    }
    const out = res.snapshot.outputs;
    return {
      chargeableIncome: Number(out.chargeableDollars),
      totalTax: Number(out.taxPayableMinor) / 100,
      marginalRate: Number(out.marginalRatePermille) / 1000,
      breakdown: mapBreakdown(out.bracketSlices)
    };
  }

  function evaluateTax(input = {}, options = {}) {
    const cfg = normalizeConfig(input);
    const evalDate = (options && options.evaluationDate) ? options.evaluationDate : DEFAULT_EVAL_DATE;
    const now = (options && options.now) ? options.now : new Date();
    const res = engine.evaluate(toEngineInput(cfg), { evaluationDate: evalDate, now });
    if (!res.actionsAllowed) {
      return {
        ok: false,
        reason: res.reason,
        errorField: res.errorField,
        config: cfg,
        reviewNotice: res.reviewNotice
      };
    }
    const o = res.snapshot.outputs;
    return {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate,
      reviewNotice: res.snapshot.reviewNotice,
      config: cfg,
      srsCap: Number(o.srsCapDollars),
      cpfRate: Number(o.cpfRatePermille) / 1000,
      reliefs: {
        earnedIncome: Number(o.earnedIncomeDollars),
        cpf: Number(o.cpfReliefDollars),
        srs: Number(o.srsReliefDollars),
        cpfTopUp: Number(o.cpfTopUpReliefDollars),
        nsman: Number(o.nsmanReliefDollars),
        parent: Number(o.parentReliefDollars),
        child: Number(o.childReliefDollars),
        other: Number(o.otherReliefDollars),
        rawTotal: Number(o.rawTotalReliefDollars),
        allowed: Number(o.allowedReliefDollars),
        overflow: Number(o.reliefOverflowDollars),
        remainingCap: Number(o.reliefRemainingDollars),
        capHit: Boolean(o.capHit)
      },
      chargeableIncome: Number(o.chargeableDollars),
      taxPayable: Number(o.taxPayableMinor) / 100,
      effectiveRate: Number(o.effectiveRateBps) / 100,
      marginalRate: Number(o.marginalRatePermille) / 1000,
      breakdown: mapBreakdown(o.bracketSlices),
      netAfterTaxAndCpf: Number(o.netAfterTaxAndCpfMinor) / 100,
      savingsPer1kRelief: Number(o.savingsPer1kReliefMinor) / 100
    };
  }

  function evaluateStrict(rawInput, options = {}) {
    if (!rawInput || typeof rawInput !== 'object' || Array.isArray(rawInput)) {
      return { ok: false, reason: 'invalid-input', errorField: null };
    }
    const evalDate = (options && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;
    const now = (options && options.now) ? options.now : new Date();
    const res = engine.evaluate(rawInput, { evaluationDate: evalDate, now });
    if (!res.actionsAllowed) {
      return { ok: false, reason: res.reason, errorField: res.errorField, reviewNotice: res.reviewNotice };
    }
    return {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate,
      reviewNotice: res.snapshot.reviewNotice,
      outputs: res.snapshot.outputs
    };
  }

  function getReviewNotice(now = new Date()) {
    return CK.checkLawReviewDue(LAW_META, now);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    if (raw.schemaVersion !== 2) return false;
    if (!raw.values || typeof raw.values !== 'object' || Array.isArray(raw.values)) return false;
    const requiredKeys = DESC.inputs.map(i => i.id);
    for (const k of requiredKeys) {
      if (!Object.prototype.hasOwnProperty.call(raw.values, k)) return false;
      if (typeof raw.values[k] !== 'string') return false;
    }
    return evaluateStrict(raw.values).ok === true;
  }

  function migrateStateV1ToV2(v1) {
    if (!v1 || typeof v1 !== 'object' || Array.isArray(v1)) {
      throw new Error('Invalid v1 state');
    }
    const rawParent = Number(v1.parentCount);
    const parentCountClamped = Number.isFinite(rawParent) && rawParent > PARENT_COUNT_MAX;
    const cfg = normalizeConfig(v1);
    const out = {
      schemaVersion: 2,
      revision: 1,
      values: toEngineInput(cfg)
    };
    if (parentCountClamped) out.legacyParentCountClamped = Math.round(rawParent);
    return out;
  }

  function projectStateV2ToV1(v2) {
    if (!isValidStateV2(v2)) return { lossless: false, v1State: null };
    if (Object.prototype.hasOwnProperty.call(v2, 'legacyParentCountClamped')) {
      return { lossless: false, v1State: null };
    }
    const v = v2.values;
    return {
      lossless: true,
      v1State: {
        schemaVersion: 1,
        ya: v.ya,
        residency: v.residency,
        ageGroup: v.ageGroup,
        income: Number(v.income),
        srs: Number(v.srs),
        cpfTopUp: Number(v.cpfTopUp),
        nsman: v.nsman,
        parentCount: Number(v.parentCount),
        parentLiving: v.parentLiving,
        childCount: Number(v.childCount),
        wmcrMode: v.wmcrMode,
        otherRelief: Number(v.otherRelief)
      }
    };
  }

  return {
    LAW_META,
    STORAGE_KEYS,
    DEFAULT_EVAL_DATE,
    PERSONAL_RELIEF_CAP,
    CPF_ANNUAL_WAGE_CEILING,
    SRS_CAP_SCPR,
    SRS_CAP_FOREIGNER,
    CPF_TOPUP_MAX,
    CHILD_RELIEF_CAP_PER_CHILD,
    PARENT_COUNT_MAX,
    CHILD_COUNT_MAX,
    TAX_BRACKETS,
    AGE_GROUPS,
    NSMAN_RELIEFS,
    normalizeConfig,
    toEngineInput,
    computeProgressiveTax,
    evaluateTax,
    evaluateStrict,
    getReviewNotice,
    isValidStateV2,
    migrateStateV1ToV2,
    projectStateV2ToV1
  };
});
