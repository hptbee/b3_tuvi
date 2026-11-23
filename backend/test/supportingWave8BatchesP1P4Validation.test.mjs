import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { SUPPORTING_REACHABLE_DECISION_KEYS } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { SUPGRP_NEVER_COHOST_PAIRS } from '../src/knowledge/semantics/domainContracts/supGrp.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { j2_604NoticeProblem, sectionNoticeProblem } from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { digestOf, rightsWordingIn, tokenOf, unitIdOf, validEditorial } from '../src/knowledge/v3Release/v3Content.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { UNVERIFIED_SOURCE_NOTE } from '../../frontend/src/tuvi/publicProvenance.js';
import { CONTEXT_STAR_NAMES } from '../../frontend/src/tuvi/publicStarIdentities.js';
import { normalizeV3PublicInterpretations } from '../../frontend/src/tuvi/v3PublicInterpretations.js';
import { preflightSupportingBatches } from '../../scripts/release/preflight-supporting-batches.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');

const BATCH_P1_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p1-yang-tuo-j2/batch.v1.json';
const BATCH_P2_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p2-huo-ling-j2/batch.v1.json';
const BATCH_P3_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p3-kong-jie-j3/batch.v1.json';
const BATCH_P4_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p4-dau-quan-j2-temporal/batch.v1.json';
const P1_P4_RELS = Object.freeze([BATCH_P1_REL, BATCH_P2_REL, BATCH_P3_REL, BATCH_P4_REL]);

const WAVE5_BATCH_DIR = 'docs/engineering/release-preparation/supporting-wave5-batches';
const V3_RELEASE_REL = 'backend/src/knowledge/v3Release/v3-release.v1.json';
const J2_REL = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const J3_REL = 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt';
const COLLATIONS_REL = 'docs/engineering/classical-source-research/historical-editions-witness-v1/primary-passage-collations.json';

const HAN_RE = /[\u4e00-\u9fff]/u;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J[23]:\d+|\bdòng \d+\b/u;
const BRANCH_NAMES = Object.freeze(['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi']);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');
const readJson = (rel) => JSON.parse(lf(fs.readFileSync(path.join(ROOT, rel), 'utf8')));

const OFFLINE_ALL_SUP = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
const EMPTY_ACTIVE = new Set();

function loadP1P4Docs() {
  return P1_P4_RELS.map((rel) => ({ rel, doc: readJson(rel) }));
}

function getWave5BatchRels() {
  const dirAbs = path.join(ROOT, WAVE5_BATCH_DIR);
  const dirs = fs.readdirSync(dirAbs, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  return dirs.map((d) => `${WAVE5_BATCH_DIR}/${d}/batch.v1.json`);
}

function noteMentionsBranch(note, branchName) {
  // Check explicit branch mentions such as "tại Mão" or "(Thân)" without false-matching ordinary words.
  const explicitMatches = [];
  const parenRe = /\(([^)]+)\)/gu;
  let m;
  while ((m = parenRe.exec(note)) !== null) {
    if (BRANCH_NAMES.includes(m[1].trim())) {
      explicitMatches.push(m[1].trim());
    }
  }
  const taiRe = /\b(?:tại|ở)\s+(Tí|Sửu|Dần|Mão|Thìn|Tị|Ngọ|Mùi|Thân|Dậu|Tuất|Hợi)(?![\p{L}\p{N}])/gu;
  while ((m = taiRe.exec(note)) !== null) {
    explicitMatches.push(m[1]);
  }
  return explicitMatches.every((b) => b === branchName);
}

test('Wave 8 Batches P1-P4 satisfy exact source SHA-256, collation anchors, INERT governance, and frontend DTO hygiene (23 units)', () => {
  const batches = loadP1P4Docs();
  const j2Text = lf(fs.readFileSync(path.join(ROOT, J2_REL), 'utf8'));
  const j2Sha = sha256Lf(j2Text);
  const j2Lines = j2Text.split('\n');
  const j3Text = lf(fs.readFileSync(path.join(ROOT, J3_REL), 'utf8'));
  const j3Sha = sha256Lf(j3Text);
  const j3Lines = j3Text.split('\n');
  const collations = readJson(COLLATIONS_REL);

  const w1HuynhDe = collations.juan4PalaceDefectAndLexicalCollations.find((c) => c.collationId === 'w1-j4-huynh_de-kinh_da');
  const w1PhuThe = collations.juan4PalaceDefectAndLexicalCollations.find((c) => c.collationId === 'w1-j4-phu_the-thien_ma');
  const dj3Mirror = collations.structuralAndProvenanceFindings.find((f) => f.findingId === 'dj3-opencc-mirror-of-ws3');
  assert.ok(w1HuynhDe && w1PhuThe && dj3Mirror);
  const extWs3 = dj3Mirror.externalWikitextAnchors.find((a) => a.startLine === 668);
  assert.ok(extWs3);

  const allCandidates = batches.flatMap(({ doc }) => doc.candidates);
  assert.equal(allCandidates.length, 23);
  assert.equal(new Set(allCandidates.map((c) => c.cell)).size, 23);

  for (const cand of allCandidates) {
    assert.equal(cand.candidateToken, tokenOf(cand.unitId));
    assert.equal(cand.publication, 'WITHHELD');
    assert.equal(cand.registrationStatus, 'NOT_REGISTERED');
    assert.equal(cand.registeredInV3Release, false);
    assert.equal(cand.interpretationAllowed, false);
    assert.equal(cand.sourceProvenance.sourceAuthentication, 'UNRESOLVED');
    assert.equal(cand.sourceProvenance.rights, 'UNRESOLVED');
    assert.equal(Object.hasOwn(CONTEXT_STAR_NAMES, cand.starId), true, `Unknown public starId ${cand.starId}`);

    const sp = cand.sourceProvenance;
    if (sp.sourceId === 'TOAN_THU_J2') {
      assert.equal(sp.path, J2_REL);
      assert.equal(sp.fileLfSha256, j2Sha);
      assert.equal(sp.clause, j2Lines[sp.line - 1]);
      assert.equal(sp.lfSpanSha256, sha256Lf(j2Lines[sp.line - 1]));
    } else if (sp.sourceId === 'TOAN_THU_J3') {
      assert.equal(sp.path, J3_REL);
      assert.equal(sp.fileLfSha256, j3Sha);
      assert.equal(sp.clause, j3Lines[sp.line - 1]);
      assert.equal(sp.lfSpanSha256, sha256Lf(j3Lines[sp.line - 1]));
    } else {
      assert.fail(`Unexpected sourceId ${sp.sourceId} on ${cand.unitId}`);
    }

    if (sp.w1Collation) {
      assert.equal(sp.w1Collation.collationId, w1HuynhDe.collationId);
      assert.equal(sp.w1Collation.relativePath, w1HuynhDe.w1ImageAnchor.relativePath);
      assert.equal(sp.w1Collation.imageSha256, w1HuynhDe.w1ImageAnchor.sha256);
      assert.equal(sp.w1Collation.exactReading, w1HuynhDe.w1ImageAnchor.exactReading);
    }
    if (sp.w1FolioReference) {
      assert.equal(sp.w1FolioReference.collationCrossRefId, w1PhuThe.collationId);
      assert.equal(sp.w1FolioReference.relativePath, w1PhuThe.w1ImageAnchor.relativePath);
      assert.equal(sp.w1FolioReference.imageSha256, w1PhuThe.w1ImageAnchor.sha256);
      assert.equal(sp.w1FolioReference.folioLevelReferenceOnly, true);
      assert.equal(sp.w1FolioReference.exactClauseCollationVerified, false);
    }
    if (sp.ws3CollationAnchor) {
      assert.equal(sp.ws3CollationAnchor.collationId, dj3Mirror.findingId);
      assert.equal(sp.ws3CollationAnchor.committedFileLfSha256, j3Sha);
      assert.equal(sp.ws3CollationAnchor.externalRelativePath, extWs3.relativePath);
      assert.equal(sp.ws3CollationAnchor.revId, extWs3.revId);
      assert.equal(sp.ws3CollationAnchor.line, 668);
      assert.equal(sp.ws3CollationAnchor.spanSha256, extWs3.spanSha256);
    }

    // Editorial + public DTO hygiene
    assert.equal(validEditorial(cand.editorial), true, `validEditorial failed on ${cand.unitId}`);
    const edTexts = [
      ...cand.editorial.paragraphs,
      ...Object.entries(cand.editorial).filter(([k]) => k !== 'paragraphs').map(([, v]) => v),
    ];
    for (const t of edTexts) {
      assert.equal(HAN_RE.test(t), false, `Han leaked on ${cand.unitId}`);
      assert.equal(INTERNAL_CODE_RE.test(t), false, `Internal code leaked on ${cand.unitId}: ${t}`);
      assert.deepEqual(personalPredictionHits(t), [], `Personal prediction hit on ${cand.unitId}: ${t}`);
    }

    const dtoPayload = {
      schema: 'b3.v3-public-interpretations/2',
      availability: 'released',
      selection: { starId: cand.starId, palaceId: cand.palace },
      undetermined: false,
      interpretations: [
        {
          starId: cand.starId,
          palace: cand.palace,
          cohostStarIds: cand.anchors.cohostStarIds,
          polarity: cand.clausePolarity.overallValence.toLowerCase(),
          paragraphs: cand.editorial.paragraphs,
          conditionVi: cand.editorial.conditionVi,
          exclusionVi: cand.editorial.exclusionVi,
          cautionVi: cand.editorial.cautionVi,
          sourceExplanationVi: cand.editorial.detailVi,
          relationNoticeVi: cand.editorial.relationNoticeVi,
          attributionVi: cand.editorial.attributionVi,
          sourceDisclosureVi: cand.editorial.sourceDisclosureVi,
          applicability: 'APPLIES',
          provenance: { sourceAuthentication: 'unverified', noteVi: UNVERIFIED_SOURCE_NOTE },
        },
      ],
    };
    const dtoCheck = normalizeV3PublicInterpretations(dtoPayload, { starId: cand.starId, palaceId: cand.palace });
    assert.equal(dtoCheck.status, 'available', `Frontend DTO check failed on ${cand.unitId}`);
    assert.equal(rightsWordingIn({ publicContent: dtoPayload.interpretations[0] }), false, `Rights wording leaked on ${cand.unitId}`);
    assert.equal(sectionNoticeProblem({ palace: cand.palace, relationNoticeVi: cand.editorial.relationNoticeVi }), null);
    assert.equal(j2_604NoticeProblem({
      starId: cand.unitId,
      contentDigest: 'candidate',
      publicContent: { palace: cand.palace, relationNoticeVi: cand.editorial.relationNoticeVi },
    }), null);

    const { releaseEligibility, ...core } = cand;
    assert.equal(releaseEligibility.candidateDigestSha256, digestOf(core));
  }
});

test('All 66 ENGINE_CAST witnesses match branch notes, fail closed live, and match expected status under both exact requiredDecisions and OFFLINE_ALL_SUP', () => {
  const batches = loadP1P4Docs();
  let witnessTotal = 0;

  for (const { doc } of batches) {
    for (const cand of doc.candidates) {
      const p2Unit = cand.conditionsAndExceptions.p2Unit;
      const exactReq = new Set(p2Unit.requiredDecisions);
      const expected = cand.witnesses.expectedStatusesUnderRequiredDecisions;
      for (const [ctrlKey, w] of Object.entries(cand.witnesses.engineCastControls)) {
        witnessTotal += 1;
        const { chart } = normalizedChartCastOf(w.input);
        const pal = chart.palaces.find((p) => p.functionId === cand.palace);
        assert.ok(pal, `Missing palace ${cand.palace} for ${cand.unitId}.${ctrlKey}`);
        assert.equal(pal.branchId, w.branchId);
        assert.equal(pal.branchName, w.branchName);
        assert.equal(noteMentionsBranch(w.note, pal.branchName), true, `Branch mismatch in note on ${cand.unitId}.${ctrlKey}: branch=${pal.branchName}, note="${w.note}"`);

        const liveRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: EMPTY_ACTIVE });
        const exactRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: exactReq });
        const allRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: OFFLINE_ALL_SUP });

        assert.equal(liveRes.status, 'UNRESOLVED', `${cand.unitId}.${ctrlKey} must fail closed live`);
        assert.equal(exactRes.status, expected[ctrlKey], `${cand.unitId}.${ctrlKey} exact requiredDecisions mismatch`);
        assert.equal(allRes.status, expected[ctrlKey], `${cand.unitId}.${ctrlKey} OFFLINE_ALL_SUP mismatch`);
      }
    }
  }
  assert.equal(witnessTotal, 66);
});

test('Batch P1 exhaustive real-chart reachability: Kình/Đà 8-branch bounds, never co-host, and all 8 J2:596 co-stars reachable in 入廟 & 陷地 at phu_the', () => {
  const p1 = readJson(BATCH_P1_REL);
  const kdPhuThe = p1.candidates.find((c) => c.unitId === 'P2:kinh_duong:phu_the:1').conditionsAndExceptions.p2Unit;
  const dlPhuThe = p1.candidates.find((c) => c.unitId === 'P2:da_la:phu_the:1').conditionsAndExceptions.p2Unit;
  assert.equal(SUPGRP_NEVER_COHOST_PAIRS.some((pair) => pair.includes('kinh_duong') && pair.includes('da_la')), true);

  const kdBranches = new Set();
  const dlBranches = new Set();
  const kdImpossible = new Set([3, 6, 9, 12]);
  const dlImpossible = new Set([1, 4, 7, 10]);

  for (let year = 1984; year <= 1995; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      for (let hour = 0; hour < 24; hour += 2) {
        const { chart } = normalizedChartCastOf({ name: 's', day: 15, month, year, hour, gender: 'nam' });
        const kdPal = chart.palaces.find((p) => p.stars.some((s) => s.starId === 'kinh_duong'));
        const dlPal = chart.palaces.find((p) => p.stars.some((s) => s.starId === 'da_la'));
        assert.ok(kdPal && dlPal);
        assert.notEqual(kdPal.branchId, dlPal.branchId, 'kinh_duong and da_la must never co-occupy');
        assert.equal(kdImpossible.has(kdPal.branchId), false);
        assert.equal(dlImpossible.has(dlPal.branchId), false);
        kdBranches.add(kdPal.branchId);
        dlBranches.add(dlPal.branchId);
      }
    }
  }
  assert.equal(kdBranches.size, 8);
  assert.equal(dlBranches.size, 8);

  // Reach all 8 J2:596 co-stars at phu_the in both 入廟 {2,5,8,11} and 陷地 ({1,4,7,10} / {3,6,9,12})
  const EIGHT_COSTARS = ['thai_duong', 'thai_am', 'cu_mon', 'thien_co', 'hoa_tinh', 'linh_tinh', 'vu_khuc', 'that_sat'];
  const MIAO = new Set([2, 5, 8, 11]);
  const seen = new Set();
  const TARGET_COUNT = 2 * 2 * EIGHT_COSTARS.length; // 32 combinations

  outer: for (let year = 1984; year <= 1995; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      for (const gender of ['nam', 'nu']) {
        for (let hour = 0; hour < 24; hour += 2) {
          for (let day = 1; day <= 28; day += 3) {
            const { chart } = normalizedChartCastOf({ name: 's', day, month, year, hour, gender });
            const phuThe = chart.palaces.find((p) => p.functionId === 'phu_the');
            const starIds = new Set(phuThe.stars.map((s) => s.starId));
            const b = phuThe.branchId;
            if (starIds.has('kinh_duong')) {
              const reg = MIAO.has(b) ? 'miao' : new Set([1, 4, 7, 10]).has(b) ? 'xian' : null;
              if (reg) {
                for (const co of EIGHT_COSTARS) {
                  const key = `kinh_duong:${reg}:${co}`;
                  if (starIds.has(co) && !seen.has(key)) {
                    const res = evaluateSupportingPendingUnit({ p2Unit: kdPhuThe, chart, active: OFFLINE_ALL_SUP });
                    assert.equal(res.status, 'UNRESOLVED', `${key} must fail closed`);
                    seen.add(key);
                  }
                }
              }
            }
            if (starIds.has('da_la')) {
              const reg = MIAO.has(b) ? 'miao' : new Set([3, 6, 9, 12]).has(b) ? 'xian' : null;
              if (reg) {
                for (const co of EIGHT_COSTARS) {
                  const key = `da_la:${reg}:${co}`;
                  if (starIds.has(co) && !seen.has(key)) {
                    const res = evaluateSupportingPendingUnit({ p2Unit: dlPhuThe, chart, active: OFFLINE_ALL_SUP });
                    assert.equal(res.status, 'UNRESOLVED', `${key} must fail closed`);
                    seen.add(key);
                  }
                }
              }
            }
            if (seen.size === TARGET_COUNT) break outer;
          }
        }
      }
    }
  }
  assert.equal(seen.size, TARGET_COUNT, `Missing J2:596 co-star/grade combinations: ${seen.size}/${TARGET_COUNT}`);
});

test('Batch P2 exhaustive real-chart reachability: hoa_tinh & linh_tinh co-occupy ONLY on {1,3,7,9} and all 4 fail closed at phu_the', () => {
  const p2 = readJson(BATCH_P2_REL);
  const htUnit = p2.candidates.find((c) => c.unitId === 'P2:hoa_tinh:phu_the:1').conditionsAndExceptions.p2Unit;
  const ltUnit = p2.candidates.find((c) => c.unitId === 'P2:linh_tinh:phu_the:1').conditionsAndExceptions.p2Unit;

  const cohostBranches = new Set();
  const phuTheCohostBranches = new Set();

  for (let year = 1984; year <= 1995; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      for (const gender of ['nam', 'nu']) {
        for (let hour = 0; hour < 24; hour += 2) {
          const { chart } = normalizedChartCastOf({ name: 's', day: 15, month, year, hour, gender });
          const htPal = chart.palaces.find((p) => p.stars.some((s) => s.starId === 'hoa_tinh'));
          const ltPal = chart.palaces.find((p) => p.stars.some((s) => s.starId === 'linh_tinh'));
          assert.ok(htPal && ltPal);
          if (htPal.branchId === ltPal.branchId) {
            cohostBranches.add(htPal.branchId);
            if (htPal.functionId === 'phu_the' && !phuTheCohostBranches.has(htPal.branchId)) {
              const r1 = evaluateSupportingPendingUnit({ p2Unit: htUnit, chart, active: OFFLINE_ALL_SUP });
              const r2 = evaluateSupportingPendingUnit({ p2Unit: ltUnit, chart, active: OFFLINE_ALL_SUP });
              assert.equal(r1.status, 'UNRESOLVED');
              assert.deepEqual(r1.reasons, ['BRIGHTNESS_NO_J2_TABLE:HOA_TINH_LINH_TINH']);
              assert.equal(r2.status, 'UNRESOLVED');
              assert.deepEqual(r2.reasons, ['BRIGHTNESS_NO_J2_TABLE:HOA_TINH_LINH_TINH']);
              phuTheCohostBranches.add(htPal.branchId);
            }
          }
        }
      }
    }
  }
  assert.deepEqual([...cohostBranches].sort((a, b) => a - b), [1, 3, 7, 9]);
  assert.deepEqual([...phuTheCohostBranches].sort((a, b) => a - b), [1, 3, 7, 9]);
});

test('Batch P3 exhaustive real-chart reachability: dia_khong & dia_kiep co-occupy ONLY on {6,12} (Ti & Hoi) at tai_bach & phuc_duc, while thien_khong-only yields NO_MATCH', () => {
  const p3 = readJson(BATCH_P3_REL);
  const p3Units = p3.candidates.map((c) => c.conditionsAndExceptions.p2Unit);

  const cohostBranches = new Set();
  const seenPalaceBranch = new Set();
  const seenThienKhongOnly = new Set();

  for (let year = 1984; year <= 1995; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      for (let hour = 0; hour < 24; hour += 2) {
        const { chart } = normalizedChartCastOf({ name: 's', day: 15, month, year, hour, gender: 'nam' });
        const dkPal = chart.palaces.find((p) => p.stars.some((s) => s.starId === 'dia_khong'));
        const dkpPal = chart.palaces.find((p) => p.stars.some((s) => s.starId === 'dia_kiep'));
        assert.ok(dkPal && dkpPal);
        if (dkPal.branchId === dkpPal.branchId) {
          cohostBranches.add(dkPal.branchId);
        }

        for (const p2Unit of p3Units) {
          const pal = chart.palaces.find((p) => p.functionId === p2Unit.palace);
          const sIds = new Set(pal.stars.map((s) => s.starId));
          if (sIds.has('dia_khong') && sIds.has('dia_kiep')) {
            const key = `${p2Unit.unitId}@${pal.branchId}`;
            if (!seenPalaceBranch.has(key)) {
              const res = evaluateSupportingPendingUnit({ p2Unit, chart, active: OFFLINE_ALL_SUP });
              assert.equal(res.status, 'UNRESOLVED', `${key} must evaluate UNRESOLVED`);
              assert.deepEqual(res.reasons, ['COMPOUND_PALACE_TOKEN_TAI_PHUC:J3_566_CAI_FU_AND_J3_SCOPE']);
              seenPalaceBranch.add(key);
            }
          } else if (sIds.has('thien_khong') && !sIds.has('dia_khong') && !sIds.has('dia_kiep')) {
            if (!seenThienKhongOnly.has(p2Unit.unitId)) {
              const res = evaluateSupportingPendingUnit({ p2Unit, chart, active: OFFLINE_ALL_SUP });
              assert.equal(res.status, 'NO_MATCH', `${p2Unit.unitId} thien_khong-only must evaluate NO_MATCH`);
              seenThienKhongOnly.add(p2Unit.unitId);
            }
          }
        }
      }
    }
  }
  assert.deepEqual([...cohostBranches].sort((a, b) => a - b), [6, 12]);
  assert.equal(seenPalaceBranch.size, 8, 'Must witness both Tị(6) and Hợi(12) for all 4 Batch P3 units');
  assert.equal(seenThienKhongOnly.size, 4, 'Must witness thien_khong-only NO_MATCH for all 4 Batch P3 units');
});

test('Batch P4 exhaustive real-chart reachability: dau_quan reaches all 12 branches & 12 palaces, failing closed on MDC-D7/1 when present and NO_MATCH when absent', () => {
  const p4 = readJson(BATCH_P4_REL);
  const dqBranches = new Set();
  const dqPalaces = new Set();
  const seenUnresolved = new Set();
  const seenAbsent = new Set();

  for (let year = 1984; year <= 1995; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      for (let hour = 0; hour < 24; hour += 2) {
        const { chart } = normalizedChartCastOf({ name: 's', day: 15, month, year, hour, gender: 'nam' });
        const dqPal = chart.palaces.find((p) => p.stars.some((s) => s.starId === 'dau_quan'));
        assert.ok(dqPal);
        dqBranches.add(dqPal.branchId);
        dqPalaces.add(dqPal.functionId);

        for (const cand of p4.candidates) {
          const p2Unit = cand.conditionsAndExceptions.p2Unit;
          if (dqPal.functionId === cand.palace && !seenUnresolved.has(cand.unitId)) {
            const res = evaluateSupportingPendingUnit({ p2Unit, chart, active: OFFLINE_ALL_SUP });
            assert.equal(res.status, 'UNRESOLVED');
            assert.deepEqual(res.reasons, ['MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL']);
            seenUnresolved.add(cand.unitId);
          } else if (dqPal.functionId !== cand.palace && !seenAbsent.has(cand.unitId)) {
            const res = evaluateSupportingPendingUnit({ p2Unit, chart, active: OFFLINE_ALL_SUP });
            assert.equal(res.status, 'NO_MATCH');
            seenAbsent.add(cand.unitId);
          }
        }
      }
    }
  }
  assert.equal(dqBranches.size, 12);
  assert.equal(dqPalaces.size, 12);
  assert.equal(seenUnresolved.size, 11);
  assert.equal(seenAbsent.size, 11);
});

test('Cross-batch preflightSupportingBatches across all 14 Wave 5 + 4 P1-P4 batches (18 files, 128 candidates, 123 cells) passes with zero P1-P4 conflicts', () => {
  const wave5Rels = getWave5BatchRels();
  assert.equal(wave5Rels.length, 14);
  const all18Inputs = [...wave5Rels, ...P1_P4_RELS];
  assert.equal(all18Inputs.length, 18);

  const pf = preflightSupportingBatches({ repoRoot: ROOT, inputs: all18Inputs });
  assert.equal(pf.validationOk, true, JSON.stringify(pf.errors));
  assert.equal(pf.errors.length, 0);
  assert.equal(pf.promotionAuthorized, false);
  assert.equal(pf.publication, 'WITHHELD');
  assert.equal(pf.registeredInV3Release, false);
  assert.equal(pf.interpretationAllowed, false);
  assert.equal(pf.summary.inputFileCount, 18);
  assert.equal(pf.summary.candidateCount, 128);
  assert.equal(pf.summary.distinctCellCount, 123);

  const p1P4Candidates = loadP1P4Docs().flatMap(({ doc }) => doc.candidates);
  const p1P4UnitIds = new Set(p1P4Candidates.map((c) => c.unitId));
  const p1P4Cells = new Set(p1P4Candidates.map((c) => c.cell));
  assert.equal(p1P4UnitIds.size, 23);
  assert.equal(p1P4Cells.size, 23);

  for (const conflict of pf.conflicts) {
    assert.equal(p1P4Cells.has(conflict.cell), false, `Batch P1-P4 cell appeared in conflict: ${JSON.stringify(conflict)}`);
    for (const uid of conflict.unitIds) {
      assert.equal(p1P4UnitIds.has(uid), false, `Batch P1-P4 unit appeared in conflict: ${JSON.stringify(conflict)}`);
    }
  }

  const frozenWave5Conflicts = [
    ['MUTUALLY_EXCLUSIVE_CANDIDATE_CONFLICT', 'loc_ton:dien_trach', ['P2:loc_ton:dien_trach:2', 'P2:loc_ton:dien_trach:3', 'P2:loc_ton:dien_trach:4']],
    ['NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT', 'huu_bat:tai_bach', ['P2:huu_bat:tai_bach:1', 'P2:huu_bat:tai_bach:2']],
    ['NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT', 'loc_ton:dien_trach', ['P2:loc_ton:dien_trach:2', 'P2:loc_ton:dien_trach:4']],
    ['NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT', 'ta_phu:tai_bach', ['P2:ta_phu:tai_bach:1', 'P2:ta_phu:tai_bach:2']],
  ];
  const registry = readJson(V3_RELEASE_REL).candidates.map((row) => {
    const unitId = unitIdOf(row.candidateId);
    const [prefix, first, second] = unitId.split(':');
    const cell = row.publicContent
      ? `${row.publicContent.starId}:${row.publicContent.palace}`
      : prefix === 'M3' ? `${second}:${first}` : `${first}:${second}`;
    return { unitId, cell, publication: row.publication };
  });
  const liveRegistryConflicts = wave5Rels.flatMap((rel) => readJson(rel).candidates.flatMap((candidate) =>
    registry.filter((row) => row.unitId === candidate.unitId || row.cell === candidate.cell).map((row) => {
      if (row.unitId === candidate.unitId) {
        return ['V3_RELEASE_UNIT_ID_COLLISION', row.cell, [row.unitId]];
      }
      const code = row.publication === 'released'
        ? 'V3_RELEASED_CELL_OVERLAP' : 'V3_REGISTERED_WITHHELD_CELL_OVERLAP';
      return [code, row.cell, [candidate.unitId, row.unitId].sort()];
    }),
  ));
  assert.deepEqual(
    pf.conflicts.map(({ code, cell, unitIds }) => JSON.stringify([code, cell, unitIds])).sort(),
    [...frozenWave5Conflicts, ...liveRegistryConflicts].map((row) => JSON.stringify(row)).sort(),
  );
});
