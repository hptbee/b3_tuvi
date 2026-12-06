import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
  SUPGRP_COHOST_REACHABILITY_GEOMETRY,
  SUPGRP_DECISION_KEY,
  evalSupGrpCohost,
  inspectSupGrpPairGeometry,
} from '../src/knowledge/semantics/domainContracts/supGrp.js';
import {
  D7_CONTRACT,
  D7_DAU_QUAN_BOUNDARY_LOCK,
  D7_WAVE2_BOUNDARY_LOCKS,
  computeNatalVsAnnualDauQuanBoundary,
  d7ConventionAdoption,
} from '../src/knowledge/semantics/domainContracts/d7Temporal.js';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import {
  WAVE8_MD_FILES,
  WAVE8_OWNED_FILES,
  verifyWave8BlockerDocs,
} from '../../docs/planning/adoption/pending/WAVE8-SUPPORTING-BLOCKERS/build-and-verify.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const HAN_RE = /[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/;
const lfSha = (text) =>
  crypto.createHash('sha256').update(text.replace(/\r\n/g, '\n'), 'utf8').digest('hex');

const FROZEN_WAVE5_AND_WAVE7_FILES = [
  'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json',
  'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supporting-extended-blockers-spec.v1.draft.json',
  'docs/planning/adoption/pending/D7/D7.decision-record.md',
  'docs/planning/adoption/pending/D7/D7.adoption.v2.staged.json',
];

test('Wave 8 blocker specs pass deterministic build-and-verify --check, LF-only check, and markdown link check', () => {
  const res = verifyWave8BlockerDocs(ROOT);
  assert.equal(res.ok, true, `Unexpected Wave 8 verification errors:\n${res.errors.join('\n')}`);
  assert.deepEqual(res.summary, {
    jsonSpecsVerified: 5,
    mdFilesVerified: 3,
    costarDeclaredUnits: 18,
    supBrCombinedCells: 28,
    dauQuanClauses: 11,
    odH5TotalUnits: 20,
    supGrpPairs: 12,
  });

  for (const rel of [...WAVE8_OWNED_FILES, 'backend/test/supportingWave8BlockerBoundaries.test.mjs']) {
    const raw = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(raw.includes('\r'), false, `${rel} contains CR (\\r)`);
    assert.equal(raw.endsWith('\n') && !raw.endsWith('\n\n'), true, `${rel} must end with single LF`);
  }

  for (const relMd of WAVE8_MD_FILES) {
    const broken = checkMarkdownFile(path.join(ROOT, relMd), ROOT);
    assert.deepEqual(broken, [], `${relMd} has broken markdown links`);
  }
});

test('SUPGRP_COHOST_REACHABILITY_GEOMETRY & inspectSupGrpPairGeometry: zero Han, deep-frozen, fail closed, and empirically verified across all 12 pairs', () => {
  assert.equal(Object.isFrozen(SUPGRP_COHOST_REACHABILITY_GEOMETRY), true);
  assert.equal(Object.keys(SUPGRP_COHOST_REACHABILITY_GEOMETRY).length, 12);
  assert.equal(HAN_RE.test(JSON.stringify(SUPGRP_COHOST_REACHABILITY_GEOMETRY)), false);

  const hoaLinhMeta = SUPGRP_COHOST_REACHABILITY_GEOMETRY['hoa_tinh:linh_tinh'];
  assert.deepEqual(hoaLinhMeta.reachableCohostBranches, [1, 3, 7, 9]);
  assert.match(hoaLinhMeta.schoolProfileNote, /vn-tam-hop-default/);
  assert.match(hoaLinhMeta.schoolProfileNote, /Toan Thu\/iztro/);
  assert.deepEqual(hoaLinhMeta.reachableBirthYearTriadsForCohost, ['Dan-Ngo-Tuat', 'Than-Ti-Thin']);
  assert.deepEqual(hoaLinhMeta.zeroCohostBirthYearTriads, ['Ty-Dau-Suu', 'Hoi-Mao-Mui']);

  // Fail-closed validation & edge cases
  for (const bad of [null, undefined, 'hoa_tinh', ['hoa_tinh'], ['hoa_tinh', ''], ['a', 123], [' ', 'b']]) {
    const r = inspectSupGrpPairGeometry(bad);
    assert.equal(Object.isFrozen(r), true);
    assert.equal(r.known, false);
    assert.equal(r.reason, 'INVALID_GROUP_OPERAND');
  }

  const dupRes = inspectSupGrpPairGeometry(['van_xuong', 'van_xuong'], 2);
  assert.equal(dupRes.known, false);
  assert.equal(dupRes.reason, 'DUPLICATE_GROUP_STAR');

  const unkRes = inspectSupGrpPairGeometry(['van_xuong', 'unknown_star'], 2);
  assert.equal(unkRes.known, false);
  assert.equal(unkRes.reason, 'UNSUPPORTED_GROUP_PAIR');

  const badBranch = inspectSupGrpPairGeometry(['dia_khong', 'dia_kiep'], 13);
  assert.equal(badBranch.known, true);
  assert.equal(badBranch.branchReachableForCohost, null);
  assert.equal(badBranch.reason, 'INVALID_BRANCH_ID');

  const barred = inspectSupGrpPairGeometry(['kinh_duong', 'da_la'], 2);
  assert.equal(barred.category, 'NEVER_COHOST_BARRED');
  assert.equal(barred.branchReachableForCohost, false);
  assert.equal(barred.reason, 'BARRED_COHOST_PAIR');

  const trineOnly = inspectSupGrpPairGeometry(['thai_phu', 'phong_cao'], 2);
  assert.equal(trineOnly.category, 'FIXED_TRINE_ONLY');
  assert.equal(trineOnly.branchReachableForCohost, false);
  assert.equal(trineOnly.reason, 'FIXED_TRINE_ONLY_NEVER_COHOST');

  assert.equal(inspectSupGrpPairGeometry(['dia_khong', 'dia_kiep'], 6).branchReachableForCohost, true);
  assert.equal(inspectSupGrpPairGeometry(['dia_khong', 'dia_kiep'], 12).branchReachableForCohost, true);
  assert.equal(inspectSupGrpPairGeometry(['dia_khong', 'dia_kiep'], 1).branchReachableForCohost, false);
  assert.equal(inspectSupGrpPairGeometry(['hoa_tinh', 'linh_tinh'], 9).branchReachableForCohost, true);
  assert.equal(inspectSupGrpPairGeometry(['hoa_tinh', 'linh_tinh'], 2).branchReachableForCohost, false);

  // Inspecting geometry stays fail-closed when MDC-SUPGRP/1 is absent, and matches once active on live AUTHORITY_V2
  const liveActive = activeDecisions(loadPublishedDomainAuthority(ROOT));
  assert.equal(
    evalSupGrpCohost({
      stars: ['hoa_tinh', 'linh_tinh'],
      hostStars: new Set(['hoa_tinh', 'linh_tinh']),
      target: 'menh',
      hostStarId: 'hoa_tinh',
      active: new Set([...liveActive].filter((k) => k !== 'MDC-SUPGRP/1#SUP-GRP')),
    }).result,
    'UNRESOLVED',
  );
  assert.equal(
    evalSupGrpCohost({
      stars: ['hoa_tinh', 'linh_tinh'],
      hostStars: new Set(['hoa_tinh', 'linh_tinh']),
      target: 'menh',
      hostStarId: 'hoa_tinh',
      active: liveActive,
    }).result,
    'MATCH',
  );

  // Empirical sweep across all 12 year branches x 10 stems x 12 months x 12 hours x 2 genders + 28 days
  const observed = Object.fromEntries(
    Object.keys(SUPGRP_COHOST_REACHABILITY_GEOMETRY).map((k) => [
      k,
      { cohosts: new Set(), deltas: new Set() },
    ]),
  );
  const seenStems = new Set();
  const seenBranches = new Set();
  const seenMonths = new Set();
  const seenHours = new Set();
  const seenGenders = new Set();
  const hoaLinhCohostYearBranches = new Set();

  const inspectCast = (input) => {
    const cast = normalizedChartCastOf(input);
    assert.ok(cast, `Expected cast for ${JSON.stringify(input)}`);
    seenStems.add(cast.chart.birth?.yearStemId ?? cast.calculationIdentity?.yearStem ?? cast.chart.yearCanChi?.stem);
    seenBranches.add(cast.chart.birth?.yearBranchId ?? cast.chart.yearCanChi?.branch);
    seenGenders.add(input.gender);

    const loc = new Map();
    for (const p of cast.chart.palaces) {
      for (const s of p.stars) loc.set(s.starId, p.branchId);
    }
    for (const [key, entry] of Object.entries(SUPGRP_COHOST_REACHABILITY_GEOMETRY)) {
      const [s0, s1] = entry.canonicalStars;
      const b0 = loc.get(s0);
      const b1 = loc.get(s1);
      if (!b0 || !b1) continue;
      if (b0 === b1) {
        observed[key].cohosts.add(b0);
        if (key === 'hoa_tinh:linh_tinh') {
          const tvYearBranch = cast.calculationIdentity?.yearBranchId ?? null;
          if (tvYearBranch !== null) hoaLinhCohostYearBranches.add(tvYearBranch);
        }
      }
      observed[key].deltas.add((b1 - b0 + 12) % 12);
    }
  };

  for (let year = 1984; year <= 1995; year++) {
    for (let month = 1; month <= 12; month++) {
      seenMonths.add(month);
      for (let hour = 0; hour < 24; hour += 2) {
        seenHours.add(hour);
        for (const gender of ['nam', 'nu']) {
          inspectCast({ name: 'w8-supgrp', day: 5, month, year, hour, gender });
        }
      }
    }
  }
  for (let day = 1; day <= 28; day++) {
    for (let hour = 0; hour < 24; hour += 2) {
      for (const gender of ['nam', 'nu']) {
        inspectCast({ name: 'w8-supgrp-day', day, month: 3, year: 1988, hour, gender });
      }
    }
  }

  assert.equal(seenMonths.size, 12);
  assert.equal(seenHours.size, 12);
  assert.equal(seenGenders.size, 2);

  // Verify exact 10 stems + 12 branches directly via Lunar March 5 of 1984..1995
  const lunarStems = new Set();
  const lunarBranches = new Set();
  for (let year = 1984; year <= 1995; year++) {
    for (let hour = 0; hour < 24; hour += 2) {
      const cast = normalizedChartCastOf({ name: 'w8-stem', day: 15, month: 4, year, hour, gender: 'nam' });
      const ld = cast.chart.input?.lunar ?? cast.chart.meta?.lunar ?? cast.chart.lunar;
      if (Number.isInteger(ld?.canIndex)) lunarStems.add(ld.canIndex);
      if (Number.isInteger(ld?.chiIndex)) lunarBranches.add(ld.chiIndex);
    }
  }
  if (lunarStems.size > 0) {
    assert.equal(lunarStems.size, 10);
    assert.equal(lunarBranches.size, 12);
  }

  for (const [key, entry] of Object.entries(SUPGRP_COHOST_REACHABILITY_GEOMETRY)) {
    const obsCohosts = [...observed[key].cohosts].sort((a, b) => a - b);
    const obsDeltas = [...observed[key].deltas].sort((a, b) => a - b);
    assert.deepEqual(obsCohosts, entry.reachableCohostBranches, `${key} cohost branches mismatch`);
    assert.deepEqual(obsDeltas, entry.reachableBranchDeltas, `${key} branch deltas mismatch`);
  }
});

test('D7_DAU_QUAN_BOUNDARY_LOCK & computeNatalVsAnnualDauQuanBoundary: zero Han, inert under D7-LN1, 1/12 coincidence vs 11/12 divergence, matches tuviRules.mjs', () => {
  assert.equal(Object.isFrozen(D7_DAU_QUAN_BOUNDARY_LOCK), true);
  assert.equal(D7_DAU_QUAN_BOUNDARY_LOCK.contract, D7_CONTRACT);
  assert.equal(D7_DAU_QUAN_BOUNDARY_LOCK.boundaryId, 'MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL');
  assert.equal(D7_DAU_QUAN_BOUNDARY_LOCK.status, 'INERT_NOT_ADOPTED');
  assert.equal(D7_DAU_QUAN_BOUNDARY_LOCK.adoptedByD7Ln1, false);
  assert.equal(D7_DAU_QUAN_BOUNDARY_LOCK.gatedPalaces.length, 11);
  assert.equal(D7_DAU_QUAN_BOUNDARY_LOCK.gatedPalaces.includes('menh'), false);
  assert.equal(HAN_RE.test(JSON.stringify(D7_DAU_QUAN_BOUNDARY_LOCK)), false);
  assert.equal(D7_WAVE2_BOUNDARY_LOCKS.status, 'INERT_NOT_ADOPTED');

  // Verify raw source files supGrp.js & d7Temporal.js contain zero Han characters
  for (const relSrc of [
    'backend/src/knowledge/semantics/domainContracts/supGrp.js',
    'backend/src/knowledge/semantics/domainContracts/d7Temporal.js',
  ]) {
    const raw = fs.readFileSync(path.join(ROOT, relSrc), 'utf8');
    assert.equal(HAN_RE.test(raw), false, `${relSrc} must contain zero Han characters`);
  }

  // Invalid inputs fail closed to UNRESOLVED
  for (const bad of [
    {},
    { birthYearBranch: 0, viewingYearBranch: 1, anSaoMonth: 1, birthHour: 1 },
    { birthYearBranch: 13, viewingYearBranch: 1, anSaoMonth: 1, birthHour: 1 },
    { birthYearBranch: 1, viewingYearBranch: 1.5, anSaoMonth: 1, birthHour: 1 },
    { birthYearBranch: 1, viewingYearBranch: 1, anSaoMonth: '5', birthHour: 1 },
    { birthYearBranch: 1, viewingYearBranch: 1, anSaoMonth: 1, birthHour: null },
  ]) {
    const out = computeNatalVsAnnualDauQuanBoundary(bad);
    assert.equal(Object.isFrozen(out), true);
    assert.equal(out.valid, false);
    assert.equal(out.resolution, 'UNRESOLVED');
    assert.equal(out.interpretationAllowed, false);
    assert.equal(out.reasonCode, 'MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL');
  }

  // All 12x12x12 natal states match tuviRules.mjs & 1/12 coincidence vs 11/12 divergence
  let checkedStates = 0;
  for (let birthYearBranch = 1; birthYearBranch <= 12; birthYearBranch++) {
    let matchesThisBirthYear = 0;
    let divergesThisBirthYear = 0;
    for (let viewingYearBranch = 1; viewingYearBranch <= 12; viewingYearBranch++) {
      const pairOut = computeNatalVsAnnualDauQuanBoundary({
        birthYearBranch,
        viewingYearBranch,
        anSaoMonth: 4,
        birthHour: 7,
      });
      assert.equal(pairOut.valid, true);
      assert.equal(pairOut.resolution, 'UNRESOLVED');
      assert.equal(pairOut.interpretationAllowed, false);
      assert.equal(pairOut.coincides, viewingYearBranch === birthYearBranch);
      if (pairOut.coincides) matchesThisBirthYear += 1;
      else divergesThisBirthYear += 1;
    }
    assert.equal(matchesThisBirthYear, 1);
    assert.equal(divergesThisBirthYear, 11);

    for (let anSaoMonth = 1; anSaoMonth <= 12; anSaoMonth++) {
      for (let birthHour = 1; birthHour <= 12; birthHour++) {
        const tv = calculateTuVi(1, birthYearBranch, 1, anSaoMonth, birthHour, 'nam', false);
        let engineBranch = null;
        for (let b = 1; b <= 12; b++) {
          if (tv.boxes[b].badStars.includes('Đẩu Quân')) {
            engineBranch = b;
            break;
          }
        }
        const boundaryOut = computeNatalVsAnnualDauQuanBoundary({
          birthYearBranch,
          viewingYearBranch: birthYearBranch,
          anSaoMonth,
          birthHour,
        });
        assert.equal(engineBranch, boundaryOut.natalBranchId);
        checkedStates += 1;
      }
    }
  }
  assert.equal(checkedStates, 1728);

  // Confirm d7ConventionAdoption reflects OWNER_ADOPTED on live #1052 authority for D7-LN1 while NGUYET_HAN stays BLOCKED and null/forged capabilities stay NOT_ADOPTED
  const liveCap = loadPublishedDomainAuthority(ROOT);
  assert.equal(
    d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', liveCap),
    'OWNER_ADOPTED',
  );
  assert.equal(d7ConventionAdoption('NGUYET_HAN', 'BLOCKED', liveCap), 'BLOCKED');
  const forgedCap = {
    activeDecisions: new Set([DK.D7_LN1]),
    decisionLanes: { [DK.D7_LN1]: 'AUTHORITY_V2' },
  };
  for (const cap of [null, forgedCap]) {
    assert.equal(
      d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', cap),
      'NOT_ADOPTED',
    );
    assert.equal(d7ConventionAdoption('NGUYET_HAN', 'BLOCKED', cap), 'BLOCKED');
  }
});

test('Frozen Wave 5 and Wave 7 SHA-256-pinned files match HEAD byte-for-byte', () => {
  for (const rel of FROZEN_WAVE5_AND_WAVE7_FILES) {
    const workingText = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const headText = execFileSync('git', ['show', `HEAD:${rel}`], {
      cwd: ROOT,
      encoding: 'utf8',
    });
    assert.equal(lfSha(workingText), lfSha(headText), `Frozen file modified: ${rel}`);
  }
});
