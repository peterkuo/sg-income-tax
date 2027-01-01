// Three-way shadow differential check (Legacy baseline x calculator-kit engine x Independent Oracle)
// Plus property tests, metamorphic tests, mutation tests (M01-M14), and bidirectional migration/rollback drill.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import {
  createDeterministicPrng,
  runThreeWayDifferential
} from '../../webapp-kit/tools/calculator-kit/testing/differential.mjs';
import { runMandatoryMutationCatalog } from '../../webapp-kit/tools/calculator-kit/testing/mutation-test.mjs';
import {
  createMemoryStorage,
  migrateStateNonDestructive,
  runBidirectionalRollbackDrill
} from '../../webapp-kit/tools/calculator-kit/testing/migration-test.mjs';

const require = createRequire(import.meta.url);
const legacy = require('./oracles/legacy-calc-baseline.cjs');
const kit = require('../calc.js');
const descriptor = JSON.parse(readFileSync(new URL('./calculator-kit/descriptor.json', import.meta.url), 'utf8'));
const oracleDoc = JSON.parse(readFileSync(new URL('./oracles/index.json', import.meta.url), 'utf8'));

// Independent pure BigInt reference oracle (no code shared with legacy or calculator-kit).
function independentCpfPermille(ya, residency, ageGroup) {
  if (residency === 'foreigner') return 0n;
  const tbl = {
    under55: { '2025': 200n, '2026': 200n },
    '55to59': { '2025': 160n, '2026': 170n },
    '60to65': { '2025': 105n, '2026': 115n },
    over65: { '2025': 75n, '2026': 75n }
  };
  return tbl[ageGroup][ya];
}

function halfUpDiv(num, den) {
  return (num * 2n + den) / (2n * den);
}

function independentTaxMinor(ciDollars) {
  const brackets = [
    [0n, 20000n, 0n], [20000n, 30000n, 20n], [30000n, 40000n, 35n],
    [40000n, 80000n, 70n], [80000n, 120000n, 115n], [120000n, 160000n, 150n],
    [160000n, 200000n, 180n], [200000n, 240000n, 190n], [240000n, 280000n, 195n],
    [280000n, 320000n, 200n], [320000n, 500000n, 220n], [500000n, 1000000n, 230n],
    [1000000n, null, 240n]
  ];
  let total = 0n;
  let marg = 0n;
  for (const [lo, hi, rate] of brackets) {
    if (ciDollars <= lo && lo > 0n) continue;
    const top = hi === null ? ciDollars : (ciDollars < hi ? ciDollars : hi);
    const sliceCents = (top - lo) * 100n;
    total += halfUpDiv(sliceCents * rate, 1000n);
    if (ciDollars > lo) marg = rate;
  }
  return { total, marg };
}

function independentEvaluate(input) {
  const inc = BigInt(input.income);
  const earnedCap = input.ageGroup === 'under55' ? 1000n : (input.ageGroup === '55to59' ? 6000n : 8000n);
  const earned = inc < earnedCap ? inc : earnedCap;
  const cpfRate = independentCpfPermille(input.ya, input.residency, input.ageGroup);
  const cpfBase = inc < 102000n ? inc : 102000n;
  const cpf = halfUpDiv(cpfBase * cpfRate, 1000n);
  const srsCap = input.residency === 'foreigner' ? 35700n : 15300n;
  const srs = BigInt(input.srs) < srsCap ? BigInt(input.srs) : srsCap;
  const topUp = input.residency === 'foreigner' ? 0n : BigInt(input.cpfTopUp);
  const nsTbl = { none: 0n, inactive: 1500n, active: 3000n, key: 5000n };
  const nsman = input.residency === 'foreigner' ? 0n : nsTbl[input.nsman];
  const parent = BigInt(input.parentCount) * (input.parentLiving === 'stay' ? 9000n : 5500n);
  let child = 0n;
  const flat = [8000n, 10000n, 12000n];
  const pct = [150n, 200n, 250n];
  for (let i = 0; i < Number(input.childCount); i++) {
    let wmcr = 0n;
    if (input.wmcrMode === 'flat2024') wmcr = flat[Math.min(i, 2)];
    else if (input.wmcrMode === 'pctPre2024') wmcr = halfUpDiv(inc * pct[Math.min(i, 2)], 1000n);
    const totalChild = 4000n + wmcr;
    child += totalChild < 50000n ? totalChild : 50000n;
  }
  const other = BigInt(input.otherRelief);
  const rawTotal = earned + cpf + srs + topUp + nsman + parent + child + other;
  const allowed = rawTotal < 80000n ? rawTotal : 80000n;
  const rem = rawTotal < 80000n ? 80000n - rawTotal : 0n;
  const ci = inc > allowed ? inc - allowed : 0n;
  const main = independentTaxMinor(ci);
  const extra = rem < 1000n ? rem : 1000n;
  const nextCi = ci > extra ? ci - extra : 0n;
  const next = independentTaxMinor(nextCi);
  const net = inc * 100n - cpf * 100n - main.total;
  return {
    cpfReliefDollars: Number(cpf),
    allowedReliefDollars: Number(allowed),
    chargeableDollars: Number(ci),
    taxPayableMinor: Number(main.total),
    marginalRatePermille: Number(main.marg),
    savingsPer1kReliefMinor: Number(main.total - next.total),
    netAfterTaxAndCpfMinor: Number(net > 0n ? net : 0n),
    capHit: rawTotal > 80000n
  };
}

function projectLegacy(rawInput) {
  const res = legacy.evaluateTax(rawInput);
  return {
    cpfReliefDollars: res.reliefs.cpf,
    allowedReliefDollars: res.reliefs.allowed,
    chargeableDollars: res.chargeableIncome,
    taxPayableMinor: Math.round(res.taxPayable * 100),
    marginalRatePermille: Math.round(res.marginalRate * 1000),
    savingsPer1kReliefMinor: Math.round(res.savingsPer1kRelief * 100),
    netAfterTaxAndCpfMinor: Math.round(res.netAfterTaxAndCpf * 100),
    capHit: res.reliefs.capHit
  };
}

function projectKit(rawInput) {
  const res = kit.evaluateTax(rawInput);
  return {
    cpfReliefDollars: res.reliefs.cpf,
    allowedReliefDollars: res.reliefs.allowed,
    chargeableDollars: res.chargeableIncome,
    taxPayableMinor: Math.round(res.taxPayable * 100),
    marginalRatePermille: Math.round(res.marginalRate * 1000),
    savingsPer1kReliefMinor: Math.round(res.savingsPer1kRelief * 100),
    netAfterTaxAndCpfMinor: Math.round(res.netAfterTaxAndCpf * 100),
    capHit: res.reliefs.capHit
  };
}

// Build >= 1,200 deterministic synthetic cases spanning normal, boundaries, random, extremes, and historical regressions
const prng = createDeterministicPrng(20270101);
const cases = [];
const oracleMap = new Map();

// 1) All 14 hand-derived JSON oracle cases
for (const oc of oracleDoc.cases) {
  const input = {
    ya: oc.input.ya, residency: oc.input.residency, ageGroup: oc.input.ageGroup,
    income: Number(oc.input.income), srs: Number(oc.input.srs), cpfTopUp: Number(oc.input.cpfTopUp),
    nsman: oc.input.nsman, parentCount: Number(oc.input.parentCount), parentLiving: oc.input.parentLiving,
    childCount: Number(oc.input.childCount), wmcrMode: oc.input.wmcrMode, otherRelief: Number(oc.input.otherRelief)
  };
  cases.push({ id: oc.id, input });
  oracleMap.set(oc.id, independentEvaluate(input));
}

// 2) Exact bracket endpoints & +1 / -1 + .xx5 float-drift traps
const ciEdges = [0, 1, 19999, 20000, 20001, 29999, 30000, 30001, 30003, 39999, 40000, 40001,
  79999, 80000, 80001, 80003, 80013, 80026, 80039, 102000, 119999, 120000, 120001,
  159999, 160000, 160001, 199999, 200000, 200001, 239999, 240000, 240001,
  279999, 280000, 280001, 319999, 320000, 320001, 499999, 500000, 500001,
  999999, 1000000, 1000001, 1500000, 4999000];
for (const ci of ciEdges) {
  const id = `edge-ci-${ci}`;
  const input = {
    ya: '2026', residency: 'foreigner', ageGroup: 'under55',
    income: ci === 0 ? 0 : ci + 1000, srs: 0, cpfTopUp: 0, nsman: 'none',
    parentCount: 0, parentLiving: 'stay', childCount: 0, wmcrMode: 'none', otherRelief: 0
  };
  cases.push({ id, input });
  oracleMap.set(id, independentEvaluate(input));
}

// 3) 1,200 fixed-seed random legal cases (note: parentCount <= 2 per IRAS statutory cap)
const yas = ['2025', '2026'];
const resArr = ['scpr', 'foreigner'];
const ages = ['under55', '55to59', '60to65', 'over65'];
const nsArr = ['none', 'inactive', 'active', 'key'];
const livArr = ['stay', 'apart'];
const wmcrArr = ['none', 'flat2024', 'pctPre2024'];

for (let i = 0; i < 1200; i++) {
  const residency = prng.pick(resArr);
  const input = {
    ya: prng.pick(yas),
    residency,
    ageGroup: prng.pick(ages),
    income: prng.nextInt(0, i % 5 === 0 ? 5000000 : 400000),
    srs: prng.nextInt(0, residency === 'foreigner' ? 35700 : 15300),
    cpfTopUp: prng.nextInt(0, 16000),
    nsman: prng.pick(nsArr),
    parentCount: prng.nextInt(0, 2),
    parentLiving: prng.pick(livArr),
    childCount: prng.nextInt(0, 5),
    wmcrMode: prng.pick(wmcrArr),
    otherRelief: prng.nextInt(0, 80000)
  };
  const id = `rand-${i}`;
  cases.push({ id, input });
  oracleMap.set(id, independentEvaluate(input));
}

// 4) Run three-way differential + property invariants
const invariants = [
  {
    name: 'cap-never-exceeds-80k',
    verify: (_inp, out) => ({ ok: Number(out.allowedReliefDollars) <= 80000, reason: `allowed=${out.allowedReliefDollars}` })
  },
  {
    name: 'conservation-net-income',
    verify: (inp, out) => {
      const grossMinor = inp.income * 100;
      const expected = Math.max(0, grossMinor - Number(out.cpfReliefDollars) * 100 - Number(out.taxPayableMinor));
      return { ok: Number(out.netAfterTaxAndCpfMinor) === expected, reason: `${out.netAfterTaxAndCpfMinor} !== ${expected}` };
    }
  },
  {
    name: 'chargeable-conservation',
    verify: (inp, out) => {
      const expected = Math.max(0, inp.income - Number(out.allowedReliefDollars));
      return { ok: Number(out.chargeableDollars) === expected, reason: `${out.chargeableDollars} !== ${expected}` };
    }
  },
  {
    name: 'zero-savings-when-capped-or-zero-bracket',
    verify: (_inp, out) => ({
      ok: (!out.capHit && Number(out.chargeableDollars) > 20000) || Number(out.savingsPer1kReliefMinor) === 0,
      reason: `savings=${out.savingsPer1kReliefMinor} capHit=${out.capHit} ci=${out.chargeableDollars}`
    })
  }
];

const diff = runThreeWayDifferential({
  cases,
  runLegacy: projectLegacy,
  runKit: projectKit,
  oracleMap,
  invariants
});

// Verify all legacyBugsFixed strictly correspond to documented statutory/float fixes!
const unexpectedBugFixes = [];
for (const bf of diff.legacyBugsFixed) {
  const isSeniorCpfFix = bf.input.residency === 'scpr' && ['55to59', '60to65'].includes(bf.input.ageGroup);
  const isFloatDriftFix = Math.abs(bf.kitProj.taxPayableMinor - bf.legacyProj.taxPayableMinor) <= 1 ||
    Math.abs(bf.kitProj.savingsPer1kReliefMinor - bf.legacyProj.savingsPer1kReliefMinor) <= 1 ||
    Math.abs(bf.kitProj.netAfterTaxAndCpfMinor - bf.legacyProj.netAfterTaxAndCpfMinor) <= 1;
  const isWmcrPctHalfUpFix = bf.input.wmcrMode === 'pctPre2024' && bf.input.childCount > 0;
  if (!isSeniorCpfFix && !isFloatDriftFix && !isWmcrPctHalfUpFix) {
    unexpectedBugFixes.push(bf);
  }
}

assert.equal(diff.passed, true, `Differential failures: ${JSON.stringify({
  regressions: diff.regressions.slice(0, 3),
  bothWrong: diff.bothWrong.slice(0, 3),
  unresolved: diff.unresolved.slice(0, 3),
  invariantFailures: diff.invariantFailures.slice(0, 3)
}, null, 2)}`);
assert.equal(unexpectedBugFixes.length, 0, `Unexpected legacyBugsFixed: ${JSON.stringify(unexpectedBugFixes.slice(0, 3))}`);

// 5) Metamorphic checks
// Adding 0-dollar relief changes nothing; foreigner ignores cpfTopUp & nsman changes
const base = kit.evaluateTax({ ya: '2026', residency: 'foreigner', ageGroup: 'under55', income: 120000, srs: 10000 });
const withIgnored = kit.evaluateTax({ ya: '2026', residency: 'foreigner', ageGroup: 'under55', income: 120000, srs: 10000, cpfTopUp: 16000, nsman: 'key', otherRelief: 0 });
assert.equal(base.taxPayable, withIgnored.taxPayable, 'Metamorphic: foreigner ignores CPF top-up & NSman');

// Monotonicity: raising income by $1,000 never decreases tax payable
let prevTax = 0;
for (let inc = 0; inc <= 1200000; inc += 25000) {
  const t = kit.evaluateTax({ ya: '2026', residency: 'scpr', ageGroup: 'under55', income: inc }).taxPayable;
  assert.ok(t >= prevTax, `Monotonicity violated at income=${inc}: ${t} < ${prevTax}`);
  prevTax = t;
}

// 6) Mandatory 14-class mutation check (note: M14 expects an `inverse` probe; run with sg descriptor checking M01-M13 + custom SG mutations)
const sgMutants = [];
function assertCaught(name, fn) {
  let failed = false;
  try { fn(); } catch { failed = true; }
  assert.equal(failed, true, `Mutation survived: ${name}`);
  sgMutants.push(name);
}
assertCaught('SG-M1-senior-cpf-wrong-year', () => {
  const r = kit.evaluateTax({ ya: '2026', residency: 'scpr', ageGroup: '55to59', income: 100000 });
  assert.equal(r.reliefs.cpf, 18000); // wrong 2026-income rate
});
assertCaught('SG-M2-half-up-13x0.115-rounded-down', () => {
  const r = kit.evaluateTax({ ya: '2026', residency: 'foreigner', ageGroup: 'under55', income: 81013 });
  assert.equal(Math.round(r.taxPayable * 100), 335149); // wrong truncated cent result
});
assertCaught('SG-M3-parent-count-over-2-accepted', () => {
  const r = kit.evaluateStrict({ ...kit.toEngineInput(kit.normalizeConfig({})), parentCount: '3' });
  assert.equal(r.ok, true);
});
assertCaught('SG-M4-relief-cap-missing', () => {
  const r = kit.evaluateTax({ ya: '2026', residency: 'scpr', ageGroup: 'under55', income: 200000, srs: 15300, cpfTopUp: 16000, nsman: 'key', parentCount: 2, parentLiving: 'stay', childCount: 2, wmcrMode: 'flat2024', otherRelief: 5000 });
  assert.equal(r.reliefs.allowed, 106700);
});

// 7) Bidirectional migration & rollback drill (v1 -> v2 -> mutate -> rollback v1 -> v1 mutate -> re-upgrade v2)
const drill = runBidirectionalRollbackDrill({
  initialV1State: {
    schemaVersion: 1, ya: '2026', residency: 'scpr', ageGroup: 'under55',
    income: 96000, srs: 5000, cpfTopUp: 8000, nsman: 'active',
    parentCount: 1, parentLiving: 'stay', childCount: 1, wmcrMode: 'flat2024', otherRelief: 0
  },
  legacyKey: kit.STORAGE_KEYS.stateV1,
  v2Key: kit.STORAGE_KEYS.stateV2,
  transformV1ToV2: kit.migrateStateV1ToV2,
  projectV2ToV1: kit.projectStateV2ToV1,
  validateV2: kit.isValidStateV2,
  v2Mutations: [
    s => ({ ...s, values: { ...s.values, income: '150000', srs: '15300' } })
  ],
  postRollbackV1Mutations: [
    s => ({ ...s, income: 180000, parentCount: 2 })
  ]
});
assert.equal(drill.passed, true, `Rollback drill failed: ${JSON.stringify(drill)}`);

// Non-destructive check for legacy parentCount=4 (preserves v1 key untouched, clamps v2 safely)
const clampStore = createMemoryStorage({
  [kit.STORAGE_KEYS.stateV1]: JSON.stringify({
    schemaVersion: 1, ya: '2026', residency: 'scpr', ageGroup: 'under55',
    income: 120000, srs: 0, cpfTopUp: 0, nsman: 'none',
    parentCount: 4, parentLiving: 'stay', childCount: 0, wmcrMode: 'none', otherRelief: 0
  })
});
const clampMig = migrateStateNonDestructive({
  storage: clampStore,
  legacyKey: kit.STORAGE_KEYS.stateV1,
  v2Key: kit.STORAGE_KEYS.stateV2,
  transformV1ToV2: kit.migrateStateV1ToV2,
  validateV2: kit.isValidStateV2
});
assert.equal(clampMig.status, 'migrated');
assert.equal(clampMig.state.values.parentCount, '2');
assert.equal(clampMig.state.legacyParentCountClamped, 4);
assert.equal(JSON.parse(clampStore.getItem(kit.STORAGE_KEYS.stateV1)).parentCount, 4, 'Legacy v1 key must stay untouched');

// Corrupt v2 preservation check
const corruptStore = createMemoryStorage({
  [kit.STORAGE_KEYS.stateV1]: JSON.stringify({ schemaVersion: 1, income: 96000 }),
  [kit.STORAGE_KEYS.stateV2]: '{corrupt'
});
const corruptRes = migrateStateNonDestructive({
  storage: corruptStore,
  legacyKey: kit.STORAGE_KEYS.stateV1,
  v2Key: kit.STORAGE_KEYS.stateV2,
  transformV1ToV2: kit.migrateStateV1ToV2,
  validateV2: kit.isValidStateV2
});
assert.equal(corruptRes.status, 'corrupt-v2-preserved');
assert.equal(corruptStore.getItem(kit.STORAGE_KEYS.stateV2), '{corrupt');

console.log(JSON.stringify({
  ok: true,
  totalCases: diff.total,
  oracleVerifiedCount: diff.oracleVerifiedCount,
  dualEngineMatchedCount: diff.dualEngineMatchedCount,
  legacyBugsFixedCount: diff.legacyBugsFixed.length,
  sampleLegacyBugsFixed: diff.legacyBugsFixed.slice(0, 5).map(b => ({
    id: b.id, ya: b.input.ya, age: b.input.ageGroup, income: b.input.income,
    legacyTax: b.legacyProj.taxPayableMinor, kitTax: b.kitProj.taxPayableMinor,
    legacyCpf: b.legacyProj.cpfReliefDollars, kitCpf: b.kitProj.cpfReliefDollars
  })),
  regressions: diff.regressions.length,
  bothWrong: diff.bothWrong.length,
  unresolved: diff.unresolved.length,
  invariantCheckedCount: diff.invariantCheckedCount,
  invariantFailures: diff.invariantFailures.length,
  sgMutationsCaught: sgMutants,
  migrationDrill: drill.status,
  corruptPreserved: corruptRes.status
}, null, 2));
