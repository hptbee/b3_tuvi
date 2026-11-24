import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  LAI_NHAN_BRANCH_BY_STEM,
  NGOAI_CUC_FUNCTIONS,
  NHAT_LUC_CONG_TONG_RELATIONS,
  NOI_CUC_FUNCTIONS,
  PALACE_STRUCTURAL_TAXONOMY,
  PHI_TINH_GOVERNANCE_LOCKS,
  TU_CHINH_VI_FUNCTIONS,
  VIETNAMESE_STEM_PREFIXES,
  enumerateAll120LaiNhanStates,
  identifyLaiNhanCung,
  resolvePalaceStems,
} from '../private/phiTinh/palaceStemsAndLaiNhan.js';
import { b3LunarYearUncertainDates } from '../src/calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../src/engine/constants.js';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { modernMajorStem } from '../src/time/modernMajor.js';

const REPO_ROOT = fileURLToPath(new URL('../..', import.meta.url));
const MODULE_PATH = join(REPO_ROOT, 'backend', 'private', 'phiTinh', 'palaceStemsAndLaiNhan.js');
const TEST_PATH = fileURLToPath(import.meta.url);
const VECTORS_PATH = join(
  REPO_ROOT,
  'docs',
  'engineering',
  'classical-source-research',
  'layer3-tuhoa-phitinh-test-vectors-v2',
  'tuhoa-phitinh-executable-vectors.json',
);

const vectorsDoc = JSON.parse(readFileSync(VECTORS_PATH, 'utf8'));
const s09 = vectorsDoc.bacPhaiPhiTinhExecutableVectors;

function canonical(value) {
  if (value && typeof value === 'object') {
    if (Array.isArray(value)) return value.map(canonical);
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((k) => [k, canonical(value[k])]),
    );
  }
  return value;
}

function chartDigest(chart) {
  const { calendar: _calendar, ...chartCore } = chart;
  return createHash('sha256')
    .update(JSON.stringify(canonical({ ...chartCore, input: { ...chart.input, name: '' } })))
    .digest('hex');
}

function assertDeepFrozen(value, pathLabel = '$') {
  if (value === null || typeof value !== 'object') return;
  assert.equal(Object.isFrozen(value), true, `Expected frozen object/array at ${pathLabel}`);
  if (Array.isArray(value)) {
    value.forEach((item, idx) => assertDeepFrozen(item, `${pathLabel}[${idx}]`));
    return;
  }
  for (const [k, v] of Object.entries(value)) {
    assertDeepFrozen(v, `${pathLabel}.${k}`);
  }
}

const FORBIDDEN_KEY_TOKENS = new Set([
  'advice',
  'confidence',
  'fortune',
  'meaning',
  'netpolarity',
  'pct',
  'percent',
  'percentage',
  'percentages',
  'point',
  'points',
  'prob',
  'probability',
  'rank',
  'ranking',
  'ranks',
  'rate',
  'rates',
  'rating',
  'ratings',
  'ratio',
  'ratios',
  'score',
  'scores',
  'strength',
  'weight',
  'weighting',
  'weights',
]);

function splitTokens(key) {
  return String(key)
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .split(/[^a-zA-Z0-9]+/)
    .map((tok) => tok.toLowerCase())
    .filter(Boolean);
}

function findForbiddenKeys(value, currentPath = '$', out = []) {
  if (Array.isArray(value)) {
    value.forEach((item, idx) => findForbiddenKeys(item, `${currentPath}[${idx}]`, out));
    return out;
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      const childPath = `${currentPath}.${key}`;
      if (key === 'prose' || (key !== 'proseAllowed' && splitTokens(key).includes('prose'))) {
        out.push(`${childPath} emits forbidden prose key "${key}"`);
      }
      const tokens = splitTokens(key);
      if (key.toLowerCase() === 'netpolarity' || tokens.some((tok) => FORBIDDEN_KEY_TOKENS.has(tok))) {
        out.push(`${childPath} emits forbidden evaluative key "${key}"`);
      }
      findForbiddenKeys(child, childPath, out);
    }
  }
  return out;
}

function assertGovernanceLocks(output) {
  assert.equal(output.schemaVersion, 'b3.private-phi-tinh/1');
  assert.equal(output.publication, 'WITHHELD');
  assert.equal(output.editorialRelease, 'WITHHELD');
  assert.equal(output.interpretationAllowed, false);
  assert.equal(output.proseAllowed, false);
  assert.equal(output.runtimeActivated, false);
  assert.equal(output.temporalActivation, 'BLOCKED_UNADOPTED');
}

function walkFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((ent) => {
    if (ent.name === 'node_modules') return [];
    const full = join(dir, ent.name);
    return ent.isDirectory() ? walkFiles(full) : [full];
  });
}

test('module isolation, pure ESM surface, and LF cleanliness invariants hold', () => {
  const quarantinedRegexes = [
    new RegExp(['lib', 'nihai'].join('/'), 'i'),
    new RegExp(['docs', 'tianji-ziwei'].join('/'), 'i'),
    new RegExp(['lib', 'classics', 'data'].join('/'), 'i'),
    new RegExp(['ni', 'quote'].join('_'), 'i'),
    new RegExp(['ni', 'Haixia'].join(''), 'i'),
    new RegExp(['978988', '8317127'].join(''), 'i'),
  ];

  for (const filePath of [MODULE_PATH, TEST_PATH]) {
    const raw = readFileSync(filePath, 'utf8');
    assert.equal(raw.includes('\r'), false, `${filePath} must use LF line endings only`);
    raw.split('\n').forEach((line, idx) => {
      assert.equal(/[ \t]+$/.test(line), false, `${filePath}:${idx + 1} has trailing whitespace`);
    });
    assert.equal(raw.endsWith('\n') && !raw.endsWith('\n\n'), true, `${filePath} must end with single LF`);
    for (const qRx of quarantinedRegexes) {
      assert.equal(qRx.test(raw), false, `${filePath} matched quarantined source pattern`);
    }
  }

  const moduleSrc = readFileSync(MODULE_PATH, 'utf8');
  const bannedPatterns = [
    /\bexpress\b/,
    /\bfetch\s*\(/,
    /process\.env/,
    /console\./,
    /localStorage/,
    /sessionStorage/,
    /from\s+['"](node:)?(fs|path|url|http|https|net|child_process)['"]/,
    /\brequire\s*\(/,
    /\bimport\s*\(/,
    /\bcreateRequire\b/,
    /\beval\s*\(/,
    /new\s+Function\s*\(/,
  ];
  for (const rx of bannedPatterns) {
    assert.equal(rx.test(moduleSrc), false, `palaceStemsAndLaiNhan.js matched forbidden pattern ${rx}`);
  }

  const prodFiles = [
    ...walkFiles(join(REPO_ROOT, 'backend', 'src')),
    ...walkFiles(join(REPO_ROOT, 'frontend', 'src')),
  ].filter((f) => /\.(js|mjs|cjs|jsx|ts|tsx|json)$/.test(f));
  assert.ok(prodFiles.length > 100, 'expected production source trees to be scanned');
  const prodImporters = prodFiles.filter((f) => /private[\\/]phiTinh|palaceStemsAndLaiNhan/.test(readFileSync(f, 'utf8')));
  assert.deepEqual(prodImporters, []);
});

test('exported structural constants are deep-frozen and match committed palaceStructuralTaxonomies', () => {
  assertDeepFrozen(PHI_TINH_GOVERNANCE_LOCKS);
  assertDeepFrozen(NOI_CUC_FUNCTIONS);
  assertDeepFrozen(NGOAI_CUC_FUNCTIONS);
  assertDeepFrozen(TU_CHINH_VI_FUNCTIONS);
  assertDeepFrozen(NHAT_LUC_CONG_TONG_RELATIONS);
  assertDeepFrozen(PALACE_STRUCTURAL_TAXONOMY);
  assertDeepFrozen(VIETNAMESE_STEM_PREFIXES);
  assertDeepFrozen(LAI_NHAN_BRANCH_BY_STEM);

  assertGovernanceLocks(PHI_TINH_GOVERNANCE_LOCKS);
  assert.deepEqual(NOI_CUC_FUNCTIONS, ['menh', 'tai_bach', 'quan_loc', 'dien_trach', 'tat_ach', 'phuc_duc']);
  assert.deepEqual(NGOAI_CUC_FUNCTIONS, ['phu_mau', 'no_boc', 'thien_di', 'tu_tuc', 'phu_the', 'huynh_de']);
  assert.deepEqual(
    new Set([...NOI_CUC_FUNCTIONS, ...NGOAI_CUC_FUNCTIONS]),
    new Set(PALACE_FUNCTION_ORDER),
  );
  assert.deepEqual(TU_CHINH_VI_FUNCTIONS, ['menh', 'dien_trach', 'thien_di', 'tu_tuc']);

  const committedMapping = s09.palaceStructuralTaxonomies.palaceCatalogMapping;
  assert.equal(committedMapping.length, 12);
  assert.deepEqual(PALACE_STRUCTURAL_TAXONOMY, committedMapping);

  // Verify traditional 1↔6 Nhất Lục Cộng Tông pairs (counter-clockwise ordinal + 5) and inverse symmetry
  assert.equal(NHAT_LUC_CONG_TONG_RELATIONS.menh.ccwOrdinal, 1);
  assert.equal(NHAT_LUC_CONG_TONG_RELATIONS.menh.partnerFunctionId, 'tat_ach');
  assert.equal(NHAT_LUC_CONG_TONG_RELATIONS.menh.partnerCcwOrdinal, 6);
  assert.equal(NHAT_LUC_CONG_TONG_RELATIONS.tai_bach.partnerFunctionId, 'dien_trach');
  assert.equal(NHAT_LUC_CONG_TONG_RELATIONS.quan_loc.partnerFunctionId, 'huynh_de');
  assert.equal(NHAT_LUC_CONG_TONG_RELATIONS.phu_the.partnerFunctionId, 'no_boc');
  assert.equal(NHAT_LUC_CONG_TONG_RELATIONS.tu_tuc.partnerFunctionId, 'quan_loc');
  assert.equal(NHAT_LUC_CONG_TONG_RELATIONS.huynh_de.partnerFunctionId, 'thien_di');

  for (const fn of PALACE_FUNCTION_ORDER) {
    const rel = NHAT_LUC_CONG_TONG_RELATIONS[fn];
    assert.ok(rel, `missing NHAT_LUC_CONG_TONG_RELATIONS.${fn}`);
    assert.equal(NHAT_LUC_CONG_TONG_RELATIONS[rel.counterClockwise6thFunctionId].clockwise6thFunctionId, fn);
    assert.equal(NHAT_LUC_CONG_TONG_RELATIONS[rel.clockwise6thFunctionId].counterClockwise6thFunctionId, fn);
  }

  assert.throws(() => {
    PHI_TINH_GOVERNANCE_LOCKS.publication = 'RELEASED';
  }, TypeError);
  assert.throws(() => {
    NOI_CUC_FUNCTIONS.push('phu_mau');
  }, TypeError);
});

test('enumerateAll120LaiNhanStates matches all 120 committed Lai Nhân vectors, 0 Tí/Sửu hits, and Tân/Nhâm collision proofs', () => {
  const table = enumerateAll120LaiNhanStates();
  assert.equal(table.length, 120);
  assertDeepFrozen(table);
  assert.equal(enumerateAll120LaiNhanStates(), table, 'memoized frozen table reference should be stable');
  assert.deepEqual(findForbiddenKeys(table), []);
  assert.deepEqual(datedEventProblems(table), []);

  const tenStemVectors = s09.laiNhanUniquenessAndCollisionVectors.tenStemVectors;
  assert.equal(tenStemVectors.length, 10);

  let tuLapMenhCount = 0;
  let internalSphereCount = 0;
  let externalRelationalCount = 0;
  let tuChinhViCount = 0;

  for (let stemIndex = 0; stemIndex <= 9; stemIndex += 1) {
    const committedStem = tenStemVectors.find((entry) => entry.stemIndex === stemIndex);
    assert.ok(committedStem, `missing tenStemVectors entry for stemIndex=${stemIndex}`);

    for (let menhBranchId = 1; menhBranchId <= 12; menhBranchId += 1) {
      const idx = stemIndex * 12 + (menhBranchId - 1);
      const row = table[idx];
      const direct = identifyLaiNhanCung(stemIndex, menhBranchId);

      assertGovernanceLocks(row);
      assert.equal(row.ok, true);
      assert.equal(row.stateIndex, idx);
      assert.equal(row.birthYearStemIndex, stemIndex);
      assert.equal(row.birthYearStemName, committedStem.stemName);
      assert.equal(row.canDanIndex, committedStem.canDanIndex);
      assert.equal(row.canDanName, committedStem.canDanName);
      assert.equal(row.menhBranchId, menhBranchId);
      assert.equal(row.menhBranchName, DIA_CHI[menhBranchId]);

      // Strict Dần(3)..Hợi(12) uniqueness: NEVER Tí(1) or Sửu(2)!
      assert.ok(row.laiNhanBranchId >= 3 && row.laiNhanBranchId <= 12);
      assert.notEqual(row.laiNhanBranchId, 1);
      assert.notEqual(row.laiNhanBranchId, 2);
      assert.equal(row.laiNhanBranchId, committedStem.laiNhanBranchId);
      assert.equal(row.laiNhanBranchName, committedStem.laiNhanBranchName);
      assert.deepEqual(row.canonicalDanToHoiHits, [committedStem.laiNhanBranchId]);
      assert.deepEqual(row.naive12BranchHits, committedStem.naive12BranchHits);
      assert.equal(row.hasTiSuuStemRepeatCollision, committedStem.hasTySuuCollisionTrap);

      if (stemIndex === 7) {
        // Tân: Sửu(2) and Mão(4) both carry Tân, canonical Lai Nhân is Mão(4)
        assert.deepEqual(row.naive12BranchHits, [2, 4]);
        assert.deepEqual(row.canonicalDanToHoiHits, [4]);
        assert.deepEqual(row.tiSuuIgnoredBranches, [2]);
        assert.equal(row.hasTiSuuStemRepeatCollision, true);
      } else if (stemIndex === 8) {
        // Nhâm: Tí(1) and Dần(3) both carry Nhâm, canonical Lai Nhân is Dần(3)
        assert.deepEqual(row.naive12BranchHits, [1, 3]);
        assert.deepEqual(row.canonicalDanToHoiHits, [3]);
        assert.deepEqual(row.tiSuuIgnoredBranches, [1]);
        assert.equal(row.hasTiSuuStemRepeatCollision, true);
      } else {
        assert.equal(row.naive12BranchHits.length, 1);
        assert.deepEqual(row.tiSuuIgnoredBranches, []);
        assert.equal(row.hasTiSuuStemRepeatCollision, false);
      }

      // Verify palace ordinals and modernMajorStem parity across all 12 branches
      assert.equal(row.palaces.length, 12);
      for (let b = 1; b <= 12; b += 1) {
        const p = row.palaces[b - 1];
        const expectedForward = (((b - menhBranchId) % 12) + 12) % 12;
        const expectedCcw = ((12 - expectedForward) % 12) + 1;
        assert.equal(p.branchId, b);
        assert.equal(p.forwardIndex, expectedForward);
        assert.equal(p.palaceFunctionIndex, expectedForward);
        assert.equal(p.forwardOrdinal, expectedForward + 1);
        assert.equal(p.ccwOrdinal, expectedCcw);
        assert.equal(p.functionId, PALACE_FUNCTION_ORDER[expectedForward]);
        assert.equal(p.stemName, modernMajorStem({ birthYearStemIndex: stemIndex, selectedBranchId: b }));
      }

      // Verify Lai Nhân structural classification & Nhất Lục Cộng Tông partner
      const expectedForward = (((row.laiNhanBranchId - menhBranchId) % 12) + 12) % 12;
      const expectedFn = PALACE_FUNCTION_ORDER[expectedForward];
      const tax = PALACE_STRUCTURAL_TAXONOMY[expectedForward];
      assert.equal(row.laiNhanFunctionId, expectedFn);
      assert.equal(row.cucPolarity, tax.cucPolarity);
      assert.equal(row.laiNhanClassification, tax.laiNhanThreeWayClass);
      assert.equal(row.isTuChinhVi, tax.isTuChinhVi);
      assert.equal(row.nhatLucCongTongPartner.functionId, tax.nhatLucCongTongPartners.counterClockwise6thFunctionId);
      assert.equal(
        row.nhatLucCongTongPartner.counterClockwise6thFunctionId,
        tax.nhatLucCongTongPartners.counterClockwise6thFunctionId,
      );
      assert.equal(
        row.nhatLucCongTongPartner.clockwise6thFunctionId,
        tax.nhatLucCongTongPartners.clockwise6thFunctionId,
      );

      if (row.laiNhanClassification === 'NOI_CUC_TU_LAP_MENH') tuLapMenhCount += 1;
      else if (row.laiNhanClassification === 'NOI_CUC_INTERNAL_SPHERE') internalSphereCount += 1;
      else if (row.laiNhanClassification === 'NGOAI_CUC_EXTERNAL_RELATIONAL') externalRelationalCount += 1;
      if (row.isTuChinhVi) tuChinhViCount += 1;

      const { stateIndex: _omitted, ...rowWithoutIndex } = row;
      assert.deepEqual(rowWithoutIndex, direct);
    }
  }

  // Exact combinatorial totals across 10 stems × 12 Mệnh branches = 120 states
  assert.equal(tuLapMenhCount, 10);
  assert.equal(internalSphereCount, 50);
  assert.equal(externalRelationalCount, 60);
  assert.equal(tuChinhViCount, 40);
});

test('resolvePalaceStems without chart resolves 12 Ngũ Hổ Độn stems without fabricating a Mệnh palace', () => {
  for (let stemIndex = 0; stemIndex <= 9; stemIndex += 1) {
    const res = resolvePalaceStems(stemIndex);
    assertDeepFrozen(res);
    assertGovernanceLocks(res);
    assert.deepEqual(findForbiddenKeys(res), []);
    assert.equal(res.ok, true);
    assert.equal(res.birthYearStemIndex, stemIndex);
    assert.equal(res.birthYearStemName, THIEN_CAN[stemIndex]);
    assert.equal(res.canDanIndex, (stemIndex * 2 + 2) % 10);
    assert.equal(res.menhBranchId, null);
    assert.equal(res.palaces.length, 12);
    for (const p of res.palaces) {
      assert.equal(p.functionId, null);
      assert.equal(p.forwardIndex, null);
      assert.equal(p.palaceFunctionIndex, null);
      assert.equal(p.forwardOrdinal, null);
      assert.equal(p.ccwOrdinal, null);
      assert.equal(p.chartFullCanChiVerified, null);
      assert.equal(p.modernMajorStemVerified, true);
      assert.equal(p.stemName, modernMajorStem({ birthYearStemIndex: stemIndex, selectedBranchId: p.branchId }));
    }
  }
});

test('real B3 engine-cast charts (including tan_1991 and nham_1992 collision witnesses) match committed vectors 100%', () => {
  const realCharts = s09.phiHoaRealChartVectors;
  assert.equal(realCharts.length, 10);

  const collisionWitnesses = s09.laiNhanUniquenessAndCollisionVectors.realChartCollisionWitnesses;
  assert.equal(collisionWitnesses.tanCollisionChartId, 'tan_1991');
  assert.equal(collisionWitnesses.nhamCollisionChartId, 'nham_1992');

  for (const rc of realCharts) {
    const cast = castLocalChart(rc.birthInput);
    const chart = cast.normalizedChart;
    assert.equal(chartDigest(chart), rc.chartDigest, `${rc.chartId} chartDigest`);
    assert.equal(chart.lunar.canIndex, rc.lunar.canIndex);

    const stems = resolvePalaceStems(chart.lunar.canIndex, chart);
    assertDeepFrozen(stems);
    assertGovernanceLocks(stems);
    assert.equal(stems.ok, true);
    assert.equal(stems.menhBranchId, rc.menhBranchId);
    assert.equal(stems.palaces.every((p) => p.chartFullCanChiVerified === true), true);

    const ln = identifyLaiNhanCung(chart.lunar.canIndex, chart);
    assertDeepFrozen(ln);
    assertGovernanceLocks(ln);
    assert.deepEqual(findForbiddenKeys(ln), []);
    assert.equal(ln.ok, true);
    assert.equal(ln.laiNhanBranchId, rc.laiNhanExpected.branchId, `${rc.chartId} laiNhanBranchId`);
    assert.equal(ln.laiNhanBranchName, rc.laiNhanExpected.branchName, `${rc.chartId} laiNhanBranchName`);
    assert.equal(ln.laiNhanFunctionId, rc.laiNhanExpected.functionId, `${rc.chartId} laiNhanFunctionId`);
    assert.equal(ln.laiNhanClassification, rc.laiNhanExpected.classification, `${rc.chartId} classification`);
    assert.equal(ln.isTuChinhVi, rc.laiNhanExpected.isTuChinhVi, `${rc.chartId} isTuChinhVi`);

    if (rc.chartId === 'tan_1991') {
      assert.equal(ln.hasTiSuuStemRepeatCollision, true);
      assert.deepEqual(ln.naive12BranchHits, [
        collisionWitnesses.tanNaiveFalseBranchId,
        collisionWitnesses.tanCanonicalBranchId,
      ]);
      assert.deepEqual(ln.canonicalDanToHoiHits, [collisionWitnesses.tanCanonicalBranchId]);
      assert.equal(ln.laiNhanBranchId, 4);
      assert.equal(ln.laiNhanFunctionId, 'phuc_duc');
      assert.equal(ln.nhatLucCongTongPartner.functionId, 'tu_tuc');
    }

    if (rc.chartId === 'nham_1992') {
      assert.equal(ln.hasTiSuuStemRepeatCollision, true);
      assert.deepEqual(ln.naive12BranchHits, [
        collisionWitnesses.nhamNaiveFalseBranchId,
        collisionWitnesses.nhamCanonicalBranchId,
      ]);
      assert.deepEqual(ln.canonicalDanToHoiHits, [collisionWitnesses.nhamCanonicalBranchId]);
      assert.equal(ln.laiNhanBranchId, 3);
      assert.equal(ln.laiNhanFunctionId, 'menh');
      assert.equal(ln.laiNhanClassification, 'NOI_CUC_TU_LAP_MENH');
      assert.equal(ln.nhatLucCongTongPartner.functionId, 'tat_ach');
      assert.equal(ln.nhatLucCongTongPartner.ccwOrdinal, 6);
    }
  }
});

test('negative fail-closed contracts: invalid stems, chart mismatches, fullCanChi conflicts, calendar uncertainty, and temporal/authority spoofing', () => {
  const sampleChart = castLocalChart(s09.phiHoaRealChartVectors[0].birthInput).normalizedChart; // Giáp Tí 1984 (canIndex=0)

  // 1. INVALID_BIRTH_YEAR_STEM
  const invalidStems = [-1, 10, -0.5, 1.5, NaN, Infinity, -Infinity, 'Giáp', '0', null, undefined, {}, [], true, Symbol('stem')];
  for (const bad of invalidStems) {
    const r1 = resolvePalaceStems(bad, sampleChart);
    const r2 = identifyLaiNhanCung(bad, sampleChart);
    assertDeepFrozen(r1);
    assertDeepFrozen(r2);
    assertGovernanceLocks(r1);
    assertGovernanceLocks(r2);
    assert.equal(r1.ok, false);
    assert.equal(r1.status, 'BLOCKED');
    assert.equal(r1.reasonCode, 'INVALID_BIRTH_YEAR_STEM');
    assert.equal(r2.ok, false);
    assert.equal(r2.status, 'BLOCKED');
    assert.equal(r2.reasonCode, 'INVALID_BIRTH_YEAR_STEM');
  }

  // 2. TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY
  const temporalFlags = [
    { activateTemporal: true },
    { d3NonNatalAuthorized: true },
    { d3TuHoaActive: true },
    { d7Adopted: true },
    { d7TemporalAdopted: true },
    { temporalRuntimeActivated: true },
    { activateTemporal: 1 },
  ];
  for (const badOpt of temporalFlags) {
    const r1 = resolvePalaceStems(0, sampleChart, badOpt);
    const r2 = identifyLaiNhanCung(0, sampleChart, badOpt);
    assertDeepFrozen(r1);
    assertDeepFrozen(r2);
    assertGovernanceLocks(r1);
    assertGovernanceLocks(r2);
    assert.equal(r1.ok, false);
    assert.equal(r1.status, 'BLOCKED');
    assert.equal(r1.reasonCode, 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY');
    assert.equal(r2.ok, false);
    assert.equal(r2.status, 'BLOCKED');
    assert.equal(r2.reasonCode, 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY');
  }

  // Explicit false on governance flags is allowed and never activates temporal
  const explicitFalseRes = identifyLaiNhanCung(0, sampleChart, {
    activateTemporal: false,
    d3NonNatalAuthorized: false,
  });
  assert.equal(explicitFalseRes.ok, true);
  assertGovernanceLocks(explicitFalseRes);

  // 3. AUTHORITY_SPOOFING_FORBIDDEN
  const spoofFlags = [
    { approved: true },
    { approvedForInterpretation: true },
    { interpretationAllowed: true },
    { proseAllowed: true },
    { runtimeActivated: true },
    { publication: 'RELEASED' },
    { editorialRelease: 'RELEASED' },
    { temporalActivation: 'ACTIVE' },
  ];
  for (const spoof of spoofFlags) {
    const r1 = resolvePalaceStems(0, sampleChart, spoof);
    const r2 = identifyLaiNhanCung(0, sampleChart, spoof);
    assertGovernanceLocks(r1);
    assertGovernanceLocks(r2);
    assert.equal(r1.ok, false);
    assert.equal(r1.reasonCode, 'AUTHORITY_SPOOFING_FORBIDDEN');
    assert.equal(r2.ok, false);
    assert.equal(r2.reasonCode, 'AUTHORITY_SPOOFING_FORBIDDEN');
  }

  // 4. CHART_BIRTH_STEM_MISMATCH
  const stemMismatches = [
    [1, sampleChart],
    [0, { ...sampleChart, lunar: { ...sampleChart.lunar, canIndex: 7 } }],
    [0, { ...sampleChart, lunar: { ...sampleChart.lunar, canIndex: null } }],
    [0, { lunar: { canYearIndex: 3 }, menhBranchId: 2 }],
    [0, { ...sampleChart, lunar: { ...sampleChart.lunar, canName: 'Ất' } }],
  ];
  for (const [stem, badChart] of stemMismatches) {
    const r1 = resolvePalaceStems(stem, badChart);
    const r2 = identifyLaiNhanCung(stem, badChart);
    assertDeepFrozen(r1);
    assertDeepFrozen(r2);
    assert.equal(r1.ok, false);
    assert.equal(r1.status, 'BLOCKED');
    assert.equal(r1.reasonCode, 'CHART_BIRTH_STEM_MISMATCH');
    assert.equal(r2.ok, false);
    assert.equal(r2.reasonCode, 'CHART_BIRTH_STEM_MISMATCH');
  }

  // 5. PALACE_CAN_CHI_CONFLICT
  const wrongPrefixChart = {
    ...sampleChart,
    palaces: sampleChart.palaces.map((p) => (p.branchId === 3 ? { ...p, fullCanChi: 'G.Dần' } : p)),
  };
  const wrongBranchSuffixChart = {
    ...sampleChart,
    palaces: sampleChart.palaces.map((p) => (p.branchId === 3 ? { ...p, fullCanChi: 'B.Mão' } : p)),
  };
  const emptyCanChiChart = {
    ...sampleChart,
    palaces: sampleChart.palaces.map((p) => (p.branchId === 5 ? { ...p, fullCanChi: '' } : p)),
  };
  const nonStringCanChiChart = {
    ...sampleChart,
    palaces: sampleChart.palaces.map((p) => (p.branchId === 5 ? { ...p, fullCanChi: 42 } : p)),
  };
  for (const badChart of [wrongPrefixChart, wrongBranchSuffixChart, emptyCanChiChart, nonStringCanChiChart]) {
    const r1 = resolvePalaceStems(0, badChart);
    const r2 = identifyLaiNhanCung(0, badChart);
    assert.equal(r1.ok, false);
    assert.equal(r1.reasonCode, 'PALACE_CAN_CHI_CONFLICT');
    assert.equal(r2.ok, false);
    assert.equal(r2.reasonCode, 'PALACE_CAN_CHI_CONFLICT');
  }

  // 6. LUNAR_YEAR_BOUNDARY_UNCERTAIN (options, calendar block, lunar flag, and real B3 uncertain civil date)
  const [uncYear, uncMonth, uncDay] = b3LunarYearUncertainDates()[0].split('-').map(Number);
  const realUncertainChart = castLocalChart({
    day: uncDay,
    month: uncMonth,
    year: uncYear,
    hour: 12,
    gender: 1,
  }).normalizedChart;

  const unc1 = resolvePalaceStems(0, sampleChart, { calendarBoundaryUncertain: true });
  const unc2 = identifyLaiNhanCung(0, 3, { calendarBoundaryUncertain: true });
  const unc3 = resolvePalaceStems(0, { ...sampleChart, calendar: { certainty: 'BOUNDARY_UNCERTAIN' } });
  const unc4 = identifyLaiNhanCung(0, { ...sampleChart, lunar: { ...sampleChart.lunar, yearBoundaryUncertain: true } });
  const unc5 = resolvePalaceStems(realUncertainChart.lunar.canIndex, realUncertainChart);
  const unc6 = identifyLaiNhanCung(realUncertainChart.lunar.canIndex, realUncertainChart);
  for (const u of [unc1, unc2, unc3, unc4, unc5, unc6]) {
    assertDeepFrozen(u);
    assertGovernanceLocks(u);
    assert.equal(u.ok, false);
    assert.equal(u.status, 'UNRESOLVED');
    assert.equal(u.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
  }

  // 7. Corrupt chart / invalid Mệnh branch shapes
  for (const badMenh of [0, 13, -3, 2.5, NaN, '2', null, undefined, true]) {
    const r = identifyLaiNhanCung(7, badMenh);
    assertDeepFrozen(r);
    assert.equal(r.ok, false);
    assert.equal(r.status, 'BLOCKED');
    assert.equal(r.reasonCode, 'INVALID_MENH_BRANCH');
  }
  assert.equal(identifyLaiNhanCung(7, 2, { menhBranchId: 5 }).reasonCode, 'MENH_BRANCH_CONFLICT');
  assert.equal(identifyLaiNhanCung(7, { lunar: { canIndex: 7 } }).reasonCode, 'MISSING_MENH_BRANCH');

  const corruptCharts = [
    {},
    { ok: false },
    { menhBranchId: 99 },
    { menhPalaceId: '99' },
    { ...sampleChart, menhBranchId: 9 }, // conflicts with menhPalaceId='2'
    { ...sampleChart, palaces: sampleChart.palaces.slice(0, 11) },
    {
      ...sampleChart,
      palaces: sampleChart.palaces.map((p, idx) => (idx === 4 ? { ...p, functionId: null } : p)),
    },
    {
      ...sampleChart,
      palaces: sampleChart.palaces.map((p, idx) => (idx === 4 ? { ...p, functionId: 'menh' } : p)),
    },
  ];
  for (const badChart of corruptCharts) {
    const r = resolvePalaceStems(0, badChart);
    assertDeepFrozen(r);
    assert.equal(r.ok, false);
    assert.equal(r.status, 'BLOCKED');
    assert.equal(r.reasonCode, 'INVALID_CHART_INPUT');
  }
});

test('defensive snapshot rejects Proxies, getters, prototype pollution, cycles, sparse arrays, and oversized inputs with zero trap invocations', () => {
  let trapCalls = 0;
  const makeTrapHandler = () => ({
    get() {
      trapCalls += 1;
      throw new Error('Proxy get trap must never be invoked');
    },
    ownKeys() {
      trapCalls += 1;
      throw new Error('Proxy ownKeys trap must never be invoked');
    },
    getOwnPropertyDescriptor() {
      trapCalls += 1;
      throw new Error('Proxy descriptor trap must never be invoked');
    },
    getPrototypeOf() {
      trapCalls += 1;
      throw new Error('Proxy getPrototypeOf trap must never be invoked');
    },
  });

  const objectProxy = new Proxy({ menhBranchId: 3 }, makeTrapHandler());
  const callableProxy = new Proxy(() => {}, makeTrapHandler());
  const getterChart = Object.defineProperty({}, 'lunar', {
    enumerable: true,
    get() {
      trapCalls += 1;
      throw new Error('Caller getter must never be invoked');
    },
  });
  const getterOptions = Object.defineProperty({}, 'activateTemporal', {
    enumerable: true,
    get() {
      trapCalls += 1;
      return true;
    },
  });
  const nestedGetterChart = {
    menhBranchId: 3,
    lunar: Object.defineProperty({}, 'canIndex', {
      enumerable: true,
      get() {
        trapCalls += 1;
        return 0;
      },
    }),
  };

  const cyclic = { menhBranchId: 3 };
  cyclic.self = cyclic;

  let deep = { leaf: 1 };
  for (let i = 0; i < 25; i += 1) deep = { deep };

  const sparsePalaces = new Array(12);
  sparsePalaces[0] = { branchId: 1 };
  const sparseChart = { menhBranchId: 1, palaces: sparsePalaces };

  const protoPolluted = JSON.parse('{"__proto__":{"polluted":true},"menhBranchId":3}');
  const ctorPolluted = JSON.parse('{"constructor":{"prototype":{"polluted":true}},"menhBranchId":3}');
  const symbolKeyed = { menhBranchId: 3, [Symbol('secret')]: 1 };
  const oversizedString = { menhBranchId: 3, note: 'x'.repeat(10000) };
  const oversizedContainer = {
    menhBranchId: 3,
    filler: Array.from({ length: 32 }, () => Array.from({ length: 32 }, () => 'z'.repeat(512))),
  };

  const hostileCharts = [
    objectProxy,
    callableProxy,
    getterChart,
    nestedGetterChart,
    cyclic,
    deep,
    sparseChart,
    protoPolluted,
    ctorPolluted,
    symbolKeyed,
    oversizedString,
    oversizedContainer,
    new Date(),
    new Map(),
    [],
  ];

  for (const hostile of hostileCharts) {
    const r1 = resolvePalaceStems(0, hostile);
    assertDeepFrozen(r1);
    assertGovernanceLocks(r1);
    assert.equal(r1.ok, false);
    assert.equal(r1.status, 'BLOCKED');
    assert.equal(r1.reasonCode, 'INVALID_CHART_INPUT');

    const r2 = identifyLaiNhanCung(0, hostile);
    assertDeepFrozen(r2);
    assertGovernanceLocks(r2);
    assert.equal(r2.ok, false);
    assert.equal(r2.status, 'BLOCKED');
  }

  for (const hostileOpt of [objectProxy, callableProxy, getterOptions, protoPolluted, ctorPolluted, null, [], 'bad']) {
    const r1 = resolvePalaceStems(0, null, hostileOpt);
    const r2 = identifyLaiNhanCung(0, 3, hostileOpt);
    assert.equal(r1.ok, false);
    assert.equal(r1.reasonCode, 'INVALID_OPTIONS_INPUT');
    assert.equal(r2.ok, false);
    assert.equal(r2.reasonCode, 'INVALID_OPTIONS_INPUT');
  }

  // Passing hostile Proxy to stem parameter or 0-arg enumerateAll120LaiNhanStates must never invoke traps
  assert.equal(resolvePalaceStems(objectProxy).reasonCode, 'INVALID_BIRTH_YEAR_STEM');
  assert.equal(enumerateAll120LaiNhanStates(objectProxy).length, 120);

  assert.equal(trapCalls, 0);
  assert.equal({}.polluted, undefined);
});
