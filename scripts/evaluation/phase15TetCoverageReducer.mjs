// Read-only reduction of the existing Phase 13 worker's observed major slots.
// No release admission, predicate changes, raw chart inputs, or sealed holdouts.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { MAJOR_STAR_ORDER, CANONICAL_FUNCTION_PALACES, PALACE_INDEX_MAP, PRIORITY_4_PALACES } from './phase13MeaningfulCoverage.mjs';

const SLOT_COUNT = MAJOR_STAR_ORDER.length;
const PALACE_COUNT = CANONICAL_FUNCTION_PALACES.length;
const FULL_MASK = (1 << PALACE_COUNT) - 1;
const PRIORITY_MASK = PRIORITY_4_PALACES.reduce((m, p) => m | (1 << PALACE_INDEX_MAP[p]), 0);
const isClean = code => Number.isInteger(code) && code >= 0 && code <= 3;
const sum = values => [...values].reduce((a, b) => a + b, 0);
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
function hashMaskVector(masks) {
  // Explicit byte order, not platform-native Uint16Array layout.
  const bytes = Buffer.alloc(masks.length * 2);
  for (let i = 0; i < masks.length; i++) bytes.writeUInt16LE(masks[i], i * 2);
  return sha256(bytes);
}
const popcount = mask => {
  let n = 0;
  while (mask) { mask &= mask - 1; n++; }
  return n;
};
const countsFor = () => ({
  inputs: 0, codes: Array(9).fill(0), emptyMajor: 0, emptyTier1: 0,
  tier1Sum: 0, tier1ASum: 0, fourTier1: 0, fourTier1A: 0, thanTier1: 0, thanTier1A: 0,
});
const sexOf = v => {
  assert.ok(v === 'female' || v === 'male', 'invalid sex metadata');
  return v;
};
const verifyMask = mask => {
  assert.ok(Number.isInteger(mask) && mask >= 0 && mask <= FULL_MASK, 'invalid 12-palace tier mask');
};


export function assertPhase15WorkerReady(ready, { expectedReleased, expectedKeys }) {
  assert.equal(ready?.type, 'ready', 'invalid worker ready receipt');
  assert.equal(ready.releasedCount, expectedReleased, 'released count mismatch; authority boot may have failed');
  assert.equal(ready.activeDecisions, expectedKeys, 'authority count mismatch; refuse degraded measurement');
  assert.equal(ready.warmSucceeded, true, 'worker executor warm failed or unverified');
  assert.equal(ready.readinessStatus, 'ready', 'worker readiness is degraded or unavailable');
  assert.deepEqual(ready.bootDiagnostics, [], 'worker boot diagnostics are nonempty or unverified');
}

export function reduceTetMajorCoverage({
  label, memberKeys, workerResult, priorCells = new Set(), historicalEmptyKeys = new Set(),
}) {
  assert.ok(label === 'priority' || label === 'controls', 'unknown permitted cohort');
  assert.ok(Array.isArray(memberKeys) && memberKeys.length > 0, 'empty cohort');
  const { outcomeBytes, palaceIndexBytes, tier1Bitmasks, tier1ABitmasks, perChartRows, notEvaluableByCell,
    notEvaluableByUnitId, traceStatusCounts } = workerResult;
  const totalSlots = memberKeys.length * SLOT_COUNT;
  assert.equal(workerResult.count, memberKeys.length, 'worker member count mismatch');
  assert.equal(outcomeBytes.length, totalSlots, 'outcome vector length mismatch');
  assert.equal(palaceIndexBytes.length, totalSlots, 'palace vector length mismatch');
  assert.equal(perChartRows.length, memberKeys.length, 'chart summary vector length mismatch');
  assert.equal(tier1Bitmasks?.length, memberKeys.length, 'tier1 vector length mismatch');
  assert.equal(tier1ABitmasks?.length, memberKeys.length, 'tier1A vector length mismatch');
  assert.equal(traceStatusCounts.COMPLETE, totalSlots, 'incomplete major trace');
  assert.equal(sum(Object.values(traceStatusCounts)), totalSlots, 'unexpected trace count');
  const groups = new Map(), canonicalKeys = new Set(), cells = new Map();
  const allCounts = Array(9).fill(0), gender = { female: countsFor(), male: countsFor() };
  const host = {}, palace = Object.fromEntries(CANONICAL_FUNCTION_PALACES.map(p => [p, {
    tier1: 0, tier1A: 0, femaleTier1: 0, femaleTier1A: 0,
  }]));
  const residual = new Map();

  for (let i = 0; i < memberKeys.length; i++) {
    const { canonicalKey, reportingKey, sex: rawSex } = memberKeys[i];
    const sex = sexOf(rawSex);
    assert.ok(typeof canonicalKey === 'string' && canonicalKey.length > 0, 'missing canonical group key');
    assert.ok(reportingKey === `${canonicalKey}|lateTy:0` || reportingKey === `${canonicalKey}|lateTy:1`,
      'reporting key must preserve late-Tý partition');
    assert.ok(label !== 'controls' || !historicalEmptyKeys.has(reportingKey), 'control overlaps priority history');
    canonicalKeys.add(canonicalKey);
    const row = perChartRows[i];
    assert.ok(row && row.index === i, 'missing/misaligned worker chart summary');
    const codes = Array.from(outcomeBytes.slice(i * SLOT_COUNT, (i + 1) * SLOT_COUNT));
    const pidx = Array.from(palaceIndexBytes.slice(i * SLOT_COUNT, (i + 1) * SLOT_COUNT));
    assert.ok(codes.every(c => Number.isInteger(c) && c >= 0 && c <= 8), 'invalid major outcome');
    // The worker initializes outcomes to clean code 0; an unfilled 255 palace slot must fail, not inflate coverage.
    assert.ok(pidx.every(p => Number.isInteger(p) && p >= 0 && p < PALACE_COUNT), 'invalid/unfilled palace index');
    assert.equal(row.majorCleanCount, codes.filter(isClean).length, 'major clean count mismatch');
    verifyMask(row.tier1Bitmask); verifyMask(row.tier1ABitmask);
    assert.equal(tier1Bitmasks[i], row.tier1Bitmask, 'tier1 vector row mismatch');
    assert.equal(tier1ABitmasks[i], row.tier1ABitmask, 'tier1A vector row mismatch');
    assert.equal(row.tier1ABitmask & row.tier1Bitmask, row.tier1ABitmask, 'tier1A must be subset of tier1');
    assert.equal(row.tier1PalaceCount, popcount(row.tier1Bitmask), 'tier1 count/mask mismatch');
    assert.equal(row.tier1APalaceCount, popcount(row.tier1ABitmask), 'tier1A count/mask mismatch');
    const four = (row.tier1Bitmask & PRIORITY_MASK) === PRIORITY_MASK;
    const fourA = (row.tier1ABitmask & PRIORITY_MASK) === PRIORITY_MASK;
    assert.equal(row.allFourPriorityTier1, four, 'four-palace tier1 mismatch');
    assert.equal(row.allFourPriorityTier1A, fourA, 'four-palace tier1A mismatch');
    assert.ok(Object.hasOwn(PALACE_INDEX_MAP, row.thanCuFunctionId), 'Thân host is not a canonical function palace');
    const tBit = 1 << PALACE_INDEX_MAP[row.thanCuFunctionId];
    const t1 = +Boolean(row.tier1Bitmask & tBit), t1a = +Boolean(row.tier1ABitmask & tBit);

    const group = groups.get(reportingKey) ?? { sex, memberCount: 0, emptyMajor: 0, emptyTier1: 0,
      pidx: pidx.join(','), thanHost: row.thanCuFunctionId, majorVectors: new Set(), tierVectors: new Set(),
      thanTier1: 0, thanTier1A: 0, fourTier1: 0, fourTier1A: 0 };
    assert.equal(group.sex, sex, 'group sex disagreement');
    assert.equal(group.pidx, pidx.join(','), 'group placement disagreement');
    assert.equal(group.thanHost, row.thanCuFunctionId, 'group Thân host disagreement');
    group.memberCount++; group.emptyMajor += +(row.majorCleanCount === 0); group.emptyTier1 += +(row.tier1PalaceCount === 0);
    group.thanTier1 += t1; group.thanTier1A += t1a; group.fourTier1 += +four; group.fourTier1A += +fourA;
    group.majorVectors.add(codes.join(','));
    group.tierVectors.add(`${row.tier1Bitmask}:${row.tier1ABitmask}`);
    groups.set(reportingKey, group);

    const g = gender[sex];
    g.inputs++; g.emptyMajor += +(row.majorCleanCount === 0); g.emptyTier1 += +(row.tier1PalaceCount === 0);
    g.tier1Sum += row.tier1PalaceCount; g.tier1ASum += row.tier1APalaceCount;
    g.fourTier1 += +four; g.fourTier1A += +fourA; g.thanTier1 += t1; g.thanTier1A += t1a;
    const h = host[row.thanCuFunctionId] ??= { inputs: 0, tier1: 0, tier1A: 0, femaleInputs: 0, femaleTier1: 0, femaleTier1A: 0,
      reportingGroups: 0, femaleReportingGroups: 0, tier1GroupsAny: 0, tier1GroupsAll: 0, tier1AGroupsAny: 0, tier1AGroupsAll: 0,
      femaleTier1GroupsAny: 0, femaleTier1GroupsAll: 0, femaleTier1AGroupsAny: 0, femaleTier1AGroupsAll: 0 };
    h.inputs++; h.tier1 += t1; h.tier1A += t1a;
    if (sex === 'female') { h.femaleInputs++; h.femaleTier1 += t1; h.femaleTier1A += t1a; }
    for (const [pi, p] of CANONICAL_FUNCTION_PALACES.entries()) {
      const a = +Boolean(row.tier1Bitmask & (1 << pi)), b = +Boolean(row.tier1ABitmask & (1 << pi));
      palace[p].tier1 += a; palace[p].tier1A += b;
      if (sex === 'female') { palace[p].femaleTier1 += a; palace[p].femaleTier1A += b; }
    }

    for (let s = 0; s < SLOT_COUNT; s++) {
      const cell = `${MAJOR_STAR_ORDER[s]}|${CANONICAL_FUNCTION_PALACES[pidx[s]]}`, code = codes[s];
      allCounts[code]++; g.codes[code]++;
      const c = cells.get(cell) ?? { cell, codes: Array(9).fill(0), groups: new Map(), firstNeOrdinal: null };
      c.codes[code]++;
      const cg = c.groups.get(reportingKey) ?? { sex, seen: 0, ne: 0 };
      cg.seen++; cg.ne += +(code === 6); c.groups.set(reportingKey, cg);
      if (code === 6) {
        c.firstNeOrdinal ??= i + 1; // deterministic cohort ordinal, never a chart identifier
        if (historicalEmptyKeys.has(reportingKey)) {
          const r = residual.get(cell) ?? { historicalGroups: new Set(), currentGroups: new Set(), currentInputs: 0 };
          r.historicalGroups.add(reportingKey);
          if (row.majorCleanCount === 0) { r.currentGroups.add(reportingKey); r.currentInputs++; }
          residual.set(cell, r);
        }
      }
      cells.set(cell, c);
    }
  }

  const groupSummary = { reporting: groups.size, canonical: canonicalKeys.size,
    femaleReporting: 0, maleReporting: 0, emptyMajorAll: 0, emptyMajorAny: 0, emptyTier1All: 0, emptyTier1Any: 0,
    memberMajorVectorDisagreement: 0, memberTierVectorDisagreement: 0,
    femaleEmptyMajorAll: 0, femaleEmptyMajorAny: 0, maleEmptyMajorAll: 0, maleEmptyMajorAny: 0,
    femaleEmptyTier1All: 0, femaleEmptyTier1Any: 0, maleEmptyTier1All: 0, maleEmptyTier1Any: 0,
    fourTier1GroupsAny: 0, fourTier1GroupsAll: 0, fourTier1AGroupsAny: 0, fourTier1AGroupsAll: 0,
    hist15Seen: 0, hist15StillEmptyAll: 0, hist15StillEmptyAny: 0, hist15LiftedAll: 0, hist15LiftedAny: 0,
    hist15EmptyFemaleInputs: 0, hist15EmptyMaleInputs: 0 };
  for (const [key, g] of groups) {
    groupSummary[`${g.sex}Reporting`]++;
    groupSummary.emptyMajorAll += +(g.emptyMajor === g.memberCount);
    groupSummary.emptyMajorAny += +(g.emptyMajor > 0);
    groupSummary.emptyTier1All += +(g.emptyTier1 === g.memberCount);
    groupSummary.emptyTier1Any += +(g.emptyTier1 > 0);
    groupSummary.memberMajorVectorDisagreement += +(g.majorVectors.size > 1);
    groupSummary.memberTierVectorDisagreement += +(g.tierVectors.size > 1);
    groupSummary[`${g.sex}EmptyMajorAll`] += +(g.emptyMajor === g.memberCount);
    groupSummary[`${g.sex}EmptyMajorAny`] += +(g.emptyMajor > 0);
    groupSummary[`${g.sex}EmptyTier1All`] += +(g.emptyTier1 === g.memberCount);
    groupSummary[`${g.sex}EmptyTier1Any`] += +(g.emptyTier1 > 0);
    groupSummary.fourTier1GroupsAny += +(g.fourTier1 > 0);
    groupSummary.fourTier1GroupsAll += +(g.fourTier1 === g.memberCount);
    groupSummary.fourTier1AGroupsAny += +(g.fourTier1A > 0);
    groupSummary.fourTier1AGroupsAll += +(g.fourTier1A === g.memberCount);
    const h = host[g.thanHost]; h.reportingGroups++;
    h.tier1GroupsAny += +(g.thanTier1 > 0); h.tier1GroupsAll += +(g.thanTier1 === g.memberCount);
    h.tier1AGroupsAny += +(g.thanTier1A > 0); h.tier1AGroupsAll += +(g.thanTier1A === g.memberCount);
    if (g.sex === 'female') {
      h.femaleReportingGroups++; h.femaleTier1GroupsAny += +(g.thanTier1 > 0);
      h.femaleTier1GroupsAll += +(g.thanTier1 === g.memberCount); h.femaleTier1AGroupsAny += +(g.thanTier1A > 0);
      h.femaleTier1AGroupsAll += +(g.thanTier1A === g.memberCount);
    }
    if (historicalEmptyKeys.has(key)) {
      groupSummary.hist15Seen++;
      groupSummary.hist15StillEmptyAll += +(g.emptyMajor === g.memberCount);
      groupSummary.hist15StillEmptyAny += +(g.emptyMajor > 0);
      groupSummary.hist15LiftedAll += +(g.emptyMajor === 0);
      groupSummary.hist15LiftedAny += +(g.emptyMajor < g.memberCount);
      groupSummary[g.sex === 'female' ? 'hist15EmptyFemaleInputs' : 'hist15EmptyMaleInputs'] += g.emptyMajor;
    }
  }
  const rankedCells = [...cells.values()].map(c => {
    const ne = [...c.groups].filter(([, g]) => g.ne > 0);
    const r = residual.get(c.cell);
    for (const [key, cg] of c.groups) assert.equal(cg.seen, groups.get(key).memberCount, 'cell occupancy drift within group');
    return { cell: c.cell, attempted: sum(c.codes), ne: c.codes[6], noApplicable: c.codes[5],
      clean: sum(c.codes.slice(0, 4)), tainted: c.codes[4], noneReleased: c.codes[7], errors: c.codes[8],
      neGroupsAny: ne.length, neGroupsAllMembers: ne.filter(([key, g]) => g.ne === groups.get(key).memberCount).length,
      femaleNeGroups: ne.filter(([, g]) => g.sex === 'female').length,
      maleNeGroups: ne.filter(([, g]) => g.sex === 'male').length,
      firstNeOrdinal: c.firstNeOrdinal, prior23: priorCells.has(c.cell),
      hist15NeGroups: r?.historicalGroups.size ?? 0, currentResidualNeGroups: r?.currentGroups.size ?? 0,
      currentResidualNeInputs: r?.currentInputs ?? 0 };
  }).sort((a, b) => b.ne - a.ne || a.cell.localeCompare(b.cell));
  for (const row of rankedCells) assert.equal(row.ne, notEvaluableByCell[row.cell] ?? 0, 'worker cell histogram mismatch');
  for (const [key, count] of Object.entries(notEvaluableByCell)) {
    assert.equal(cells.get(key)?.codes[6] ?? 0, count, 'worker supplied unknown cell count');
  }
  assert.equal(sum(allCounts), totalSlots, 'major slot total mismatch');
  assert.equal(sum(rankedCells.map(r => r.ne)), allCounts[6], 'NE histogram sum mismatch');
  const positive = rankedCells.filter(r => r.ne > 0);
  const unitEntries = Object.entries(notEvaluableByUnitId).sort(([ak, av], [bk, bv]) => bv - av || ak.localeCompare(bk));
  for (const [id, count] of unitEntries) {
    assert.match(id, /^[A-Za-z0-9:_-]+$/, 'not a safe unit identity');
    assert.ok(Number.isInteger(count) && count > 0, 'invalid unit histogram count');
  }
  return {
    label, inputs: memberKeys.length, codes: allCounts, traceStatusCounts: { ...traceStatusCounts },
    vectorDigests: { encoding: 'raw-major-u8-and-tier-u16le/1',
      outcomeSha256: sha256(Buffer.from(outcomeBytes)),
      palaceIndexSha256: sha256(Buffer.from(palaceIndexBytes)),
      tier1BitmaskSha256: hashMaskVector(tier1Bitmasks),
      tier1ABitmaskSha256: hashMaskVector(tier1ABitmasks),
      memberOrderSha256: sha256(JSON.stringify(memberKeys.map(({canonicalKey, reportingKey, sex}) => [canonicalKey, reportingKey, sex]))) },
    groups: groupSummary, gender, host, palace,
    occupiedCells: rankedCells.length, nonzeroNeCells: positive.length, rankedNeSum: allCounts[6],
    top50: positive.slice(0, 50), prior23: rankedCells.filter(r => r.prior23), allCells: rankedCells,
    units: Object.fromEntries(unitEntries),
  };
}
