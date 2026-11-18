import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/loadAuthority.js';
import { loadDomainContractAuthorityV2 } from '../src/knowledge/semantics/domainContracts/loadAuthorityV2.js';
import { combineDomainAuthority } from '../src/knowledge/semantics/domainContracts/authorityCombined.js';
import {
  activeDecisions,
  COMBINED_AUTHORITY_MODE,
  inspectAuthority,
} from '../src/knowledge/semantics/domainContracts/authority.js';
import { makeTrustedBase } from '../../scripts/trust/oa1-adapter.mjs';
import { makeTrustedBaseV2 } from '../../scripts/trust/authority-v2-adapter.mjs';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { sectionNoticeProblem, j2_604NoticeProblem } from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import {
  DK,
  closeDecisions,
  SUPPORTING_REACHABLE_DECISION_KEYS,
} from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
  digestOf,
  EDITORIAL_FIELDS,
  PUBLIC_RIGHTS_WORDING,
  tokenOf,
  validEditorial,
} from '../src/knowledge/v3Release/v3Content.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function loadGenuineLiveAuthority(root) {
  const rtSrc = fs.readFileSync(path.join(root, 'backend/src/knowledge/v3Release/v3Runtime.js'), 'utf8');
  const revV1 = rtSrc.match(/V3_DOMAIN_AUTHORITY_BASE='([0-9a-f]{40})'/)?.[1];
  const revV2 = rtSrc.match(/V3_DOMAIN_AUTHORITY_V2_BASE='([0-9a-f]{40})'/)?.[1];
  assert.ok(revV1 && revV2, 'Pinned V1/V2 authority bases must exist in v3Runtime.js');
  const now = Date.parse('2026-11-18T00:00:00.000Z');
  const v1 = loadDomainContractAuthority(root, now, {
    trustedBase: makeTrustedBase({ repoRoot: root, revision: revV1 }),
  });
  const v2 = loadDomainContractAuthorityV2(root, now, {
    trustedBase: makeTrustedBaseV2({ repoRoot: root, revision: revV2 }),
    v1Capability: v1.capability,
  });
  const combined = combineDomainAuthority(v1.capability, v2.capability, { expectedRevisionV2: revV2 });
  const report = inspectAuthority(combined);
  assert.equal(report?.mode, COMBINED_AUTHORITY_MODE);
  assert.equal(report?.adopted, true);
  assert.equal(report?.simulated, false);
  return combined;
}
const readRaw = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(readRaw(rel));
const sha256Lf = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');

const HAN_RE = /[\u4e00-\u9fff]/;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J[23]:\d+|\bdòng \d+\b/;
const FORBIDDEN_BRIGHTNESS_5 = new Set(['hoa_tinh', 'linh_tinh', 'ta_phu', 'huu_bat', 'van_xuong']);

const EXPECTED_BATCHES = Object.freeze({
  'batch-f-supctx-ext-gated': Object.freeze([
    'P2:hoa_tinh:quan_loc:1',
    'P2:huu_bat:no_boc:1',
    'P2:huu_bat:quan_loc:1',
    'P2:linh_tinh:huynh_de:1',
    'P2:linh_tinh:tai_bach:1',
    'P2:loc_ton:phu_the:1',
    'P2:ta_phu:no_boc:1',
    'P2:ta_phu:quan_loc:1',
    'P2:van_xuong:no_boc:1',
    'P2:van_xuong:phu_the:1',
  ]),
  'batch-g-supbr-ext-gated': Object.freeze([
    'P2:kinh_duong:phuc_duc:1',
    'P2:van_khuc:dien_trach:1',
    'P2:van_khuc:menh:1',
    'P2:van_khuc:quan_loc:1',
    'P2:van_khuc:tai_bach:1',
    'P2:van_khuc:tat_ach:1',
    'P2:van_khuc:tu_tuc:1',
  ]),
  'batch-h-supset-ext-gated-1': Object.freeze([
    'P2:dia_khong:menh:1',
    'P2:hoa_tinh:huynh_de:1',
    'P2:hoa_tinh:no_boc:1',
    'P2:hoa_tinh:tai_bach:1',
    'P2:hoa_tinh:tu_tuc:1',
    'P2:kinh_duong:phu_mau:1',
    'P2:linh_tinh:dien_trach:1',
    'P2:linh_tinh:no_boc:1',
  ]),
  'batch-i-supset-ext-gated-2': Object.freeze([
    'P2:linh_tinh:quan_loc:1',
    'P2:linh_tinh:thien_di:1',
    'P2:linh_tinh:tu_tuc:1',
    'P2:loc_ton:huynh_de:1',
    'P2:loc_ton:menh:1',
    'P2:loc_ton:no_boc:1',
    'P2:loc_ton:tai_bach:1',
    'P2:ta_phu:phuc_duc:1',
  ]),
  'batch-j-supset-ext-gated-3': Object.freeze([
    'P2:ta_phu:tu_tuc:1',
    'P2:van_khuc:phu_the:1',
    'P2:van_xuong:phu_mau:1',
    'P2:van_xuong:phuc_duc:1',
    'P2:van_xuong:quan_loc:1',
    'P2:van_xuong:tai_bach:1',
    'P2:van_xuong:tu_tuc:1',
  ]),
});

function collectLeaves(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (typeof node.op === 'string' && node.op !== 'and' && node.op !== 'or') out.push(node);
  if (Array.isArray(node.items)) node.items.forEach((n) => collectLeaves(n, out));
  return out;
}

const chartCache = new Map();
function castCached(inp) {
  const key = JSON.stringify(inp);
  if (!chartCache.has(key)) {
    chartCache.set(key, normalizedChartCastOf(inp));
  }
  return chartCache.get(key);
}

test('Wave 5 Tier-2 Batches F–J (40 cohorts / 40 SOURCE_READY cells) obey schema, LF formatting, J2 span hashes, 8-field editorial policy, OD-H5/J2:604 notices, and zero V3 overlap', () => {
  const j2Text = readRaw('docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt').replaceAll('\r\n', '\n');
  const j2FileSha = sha256Lf(j2Text);
  const j2Lines = j2Text.split('\n');

  const census = readJson('docs/engineering/supporting-campaign/contextual-wave-14/census-wave14.generated.json');
  const censusByCell = new Map(census.cells.map((r) => [r.cell, r]));
  assert.equal(census.counts.SOURCE_RESEARCHED, 473);
  assert.equal(census.noSourceCells, 475);

  const v3 = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
  const v3Tokens = new Set(v3.candidates.map((c) => c.candidateId));
  const v3Cells = new Set(
    v3.candidates.map((c) => {
      const uid = Buffer.from(c.candidateId.replace(/^v3u-/, ''), 'base64url').toString('utf8');
      return `${c.publicContent?.starId || uid.split(':')[1]}:${c.publicContent?.palace || uid.split(':')[2]}`;
    }),
  );

  const seenUnits = new Set();
  const seenCells = new Set();

  for (const [batchId, expectedIds] of Object.entries(EXPECTED_BATCHES)) {
    const rel = `docs/engineering/release-preparation/supporting-wave5-batches/${batchId}/batch.v1.json`;
    const raw = readRaw(rel);
    assert.equal(raw.includes('\r'), false, `${rel} must use LF-only line endings`);
    assert.equal(raw.endsWith('\n') && !raw.endsWith('\n\n'), true, `${rel} must end with single trailing LF`);

    const doc = JSON.parse(raw);
    assert.equal(doc.schema, 'b3.supporting-wave5-release-batch/1');
    assert.equal(doc.batchId, batchId);
    assert.equal(doc.tier, 'TIER_2_EXT_BLOCKER_GATED');
    assert.equal(doc.status, 'PENDING_CONTRACT_AND_EXT_BLOCKER_ADOPTION_INERT');
    assert.equal(doc.publication, 'WITHHELD');
    assert.equal(doc.registeredInV3Release, false);
    assert.equal(doc.interpretationAllowed, false);
    assert.equal(doc.candidateCount, expectedIds.length);
    assert.equal(doc.distinctCellCount, expectedIds.length);
    assert.deepEqual(
      doc.candidates.map((c) => c.unitId),
      [...expectedIds],
      `${batchId} unitIds mismatch or unsorted`,
    );

    const batchDecKeys = [...new Set(doc.candidates.flatMap((c) => c.releaseEligibility.requiredDecisions))].sort();
    const batchContracts = [...new Set(batchDecKeys.map((k) => k.split('#')[0]))].sort();
    const batchExtBlockers = [...new Set(doc.candidates.flatMap((c) => c.releaseEligibility.extraBlockerIds))].sort();
    assert.deepEqual(doc.requiredDecisionKeys, batchDecKeys);
    assert.deepEqual(doc.requiredContracts, batchContracts);
    assert.deepEqual(doc.requiredExtendedBlockers, batchExtBlockers);

    for (const c of doc.candidates) {
      assert.equal(seenUnits.has(c.unitId), false, `duplicate unitId ${c.unitId}`);
      seenUnits.add(c.unitId);
      assert.equal(c.cell, `${c.starId}:${c.palace}`);
      assert.equal(seenCells.has(c.cell), false, `duplicate cell ${c.cell}`);
      seenCells.add(c.cell);

      assert.equal(v3Tokens.has(tokenOf(c.unitId)), false, `${c.unitId} collides with v3-release`);
      assert.equal(v3Cells.has(c.cell), false, `${c.cell} has V3 sibling overlap`);
      assert.equal(censusByCell.get(c.cell)?.flags?.SOURCE_READY, true, `${c.cell} must be SOURCE_READY`);

      assert.deepEqual(c.anchors, {
        hostStarId: c.starId,
        functionPalaceId: c.palace,
        cohostStarIds: [],
        cohostMode: 'NAMED_IN_CONDITION',
      });

      // Source provenance & J2 span digest
      const sp = c.sourceProvenance;
      assert.equal(sp.sourceKind, 'J2');
      assert.equal(sp.sourceId, 'ziwei-quanshu-iztro-transcription');
      assert.equal(sp.editionId, 'iztro-juan2-2f00e2ab0c80');
      assert.equal(sp.path, 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt');
      assert.ok(Number.isInteger(sp.line) && sp.line >= 1 && sp.endLine >= sp.line);
      const expectedSpan = j2Lines.slice(sp.line - 1, sp.endLine).join('\n');
      assert.equal(sp.clause, expectedSpan, `${c.unitId} clause span mismatch`);
      assert.equal(sp.lfSpanSha256, sha256Lf(expectedSpan), `${c.unitId} lfSpanSha256 mismatch`);
      assert.equal(sp.fileLfSha256, j2FileSha, `${c.unitId} fileLfSha256 mismatch`);
      assert.equal(sp.sourceAuthentication, 'UNRESOLVED');
      assert.equal(sp.rights, 'UNRESOLVED');

      if (c.unitId === 'P2:van_khuc:menh:1') {
        assert.deepEqual([sp.line, sp.endLine], [408, 410]);
      } else if (c.unitId === 'P2:loc_ton:menh:1') {
        assert.deepEqual([sp.line, sp.endLine], [437, 439]);
      } else if (c.unitId === 'P2:dia_khong:menh:1') {
        assert.deepEqual([sp.line, sp.endLine], [506, 509]);
      } else {
        assert.equal(sp.line, sp.endLine);
      }

      assert.deepEqual(c.schoolAttribution, {
        profileId: 'toan-thu-juan2-host',
        schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2)',
        isolationRule: 'DO_NOT_MIX_WITH_VN_TAM_HOP_DEFAULT_OR_UNADOPTED_EXT_TABLES',
      });

      // 8 editorial fields + notices + fieldSha256Map
      assert.equal(validEditorial(c.editorial), true, `${c.unitId} validEditorial failed`);
      for (const p of c.editorial.paragraphs) {
        assert.equal(HAN_RE.test(p), false, `${c.unitId} paragraphs has Han`);
        assert.equal(INTERNAL_CODE_RE.test(p), false, `${c.unitId} paragraphs has internal code`);
        assert.equal(PUBLIC_RIGHTS_WORDING.test(p.normalize('NFC')), false, `${c.unitId} paragraphs has rights wording`);
        assert.deepEqual(personalPredictionHits(p), [], `${c.unitId} paragraphs has personalPredictionHits`);
      }
      assert.equal(c.fieldSha256Map.paragraphs, sha256Lf(c.editorial.paragraphs.join('\n')));

      for (const f of EDITORIAL_FIELDS.filter((k) => k !== 'paragraphs')) {
        const val = c.editorial[f];
        assert.equal(HAN_RE.test(val), false, `${c.unitId}.${f} has Han`);
        assert.equal(INTERNAL_CODE_RE.test(val), false, `${c.unitId}.${f} has internal code`);
        assert.equal(PUBLIC_RIGHTS_WORDING.test(val.normalize('NFC')), false, `${c.unitId}.${f} has rights wording`);
        assert.deepEqual(personalPredictionHits(val), [], `${c.unitId}.${f} has personalPredictionHits`);
        assert.equal(c.fieldSha256Map[f], sha256Lf(val), `${c.unitId} fieldSha256Map.${f} mismatch`);
      }

      assert.equal(
        sectionNoticeProblem({ palace: c.palace, relationNoticeVi: c.editorial.relationNoticeVi }),
        null,
        `${c.unitId} OD-H5 section notice problem`,
      );
      assert.equal(
        j2_604NoticeProblem({
          starId: c.unitId,
          contentDigest: 'none',
          publicContent: { palace: c.palace, relationNoticeVi: c.editorial.relationNoticeVi },
        }),
        null,
        `${c.unitId} J2:604 notice problem`,
      );

      // Polarity & sentenceMap
      assert.ok(Array.isArray(c.sentenceMap) && c.sentenceMap.length >= 2);
      if (c.clausePolarity.overallValence === 'MIXED') {
        assert.ok(c.clausePolarity.positiveClausesVi.length >= 1, `${c.unitId} missing positiveClausesVi`);
        assert.ok(c.clausePolarity.adverseClausesVi.length >= 1, `${c.unitId} missing adverseClausesVi`);
      } else if (c.clausePolarity.overallValence === 'FAVOURABLE') {
        assert.ok(c.clausePolarity.positiveClausesVi.length >= 1);
        assert.equal(c.clausePolarity.adverseClausesVi.length, 0);
      }

      // Conditions, unresolved leaves, forbidden brightness 5, and releaseEligibility
      const ce = c.conditionsAndExceptions;
      const leaves = collectLeaves(ce.p2Unit.predicate);
      assert.equal(leaves.some((l) => l.op === 'unresolved'), true, `${c.unitId} missing unresolved predicate leaf`);
      assert.ok(ce.unresolvedBranches.length >= 1);
      assert.ok(ce.extraBlockedOperands.length >= 1);
      assert.ok(ce.selfExclusionDisclosure?.disclosedVi?.length > 0);
      assert.equal(HAN_RE.test(ce.selfExclusionDisclosure.disclosedVi), false);
      assert.equal(INTERNAL_CODE_RE.test(ce.selfExclusionDisclosure.disclosedVi), false);

      if (FORBIDDEN_BRIGHTNESS_5.has(c.starId)) {
        assert.equal(leaves.some((l) => l.op === 'brightness'), false, `${c.unitId} forbidden brightness op`);
        assert.equal(ce.p2Unit.requiredDecisions.includes(DK.SUP_BR), false, `${c.unitId} forbidden SUP-BR`);
      }

      const re = c.releaseEligibility;
      assert.equal(re.censusClassification, 'SOURCE_READY');
      assert.deepEqual(re.requiredDecisions, [...new Set(ce.p2Unit.requiredDecisions)].sort());
      assert.equal(re.hasUnresolvedLeaf, true);
      assert.ok(Array.isArray(re.extraBlockerIds) && re.extraBlockerIds.length >= 1);
      assert.deepEqual(re.v3SiblingOverlap, []);
      assert.equal(re.readyForAnti1EditorialReviewAfterAdoption, false);
      assert.equal(re.unblockCondition, 'REQUIRES_MDC_SUP_AND_EXT_BLOCKER_RULINGS');

      const { releaseEligibility: _omitted, ...coreCandidate } = c;
      assert.equal(re.candidateDigestSha256, digestOf(coreCandidate), `${c.unitId} candidateDigestSha256 mismatch`);
    }
  }

  assert.equal(seenUnits.size, 40);
  assert.equal(seenCells.size, 40);
});

test('All 40 Tier-2 Batch F–J candidates fail closed UNRESOLVED under live AUTHORITY_V2 and verify host-present UNRESOLVED + negative witnesses under requiredDecisions', () => {
  const cap = loadGenuineLiveAuthority(ROOT);
  const liveActive = activeDecisions(cap);
  for (const k of SUPPORTING_REACHABLE_DECISION_KEYS) {
    assert.equal(liveActive.has(k), false, `${k} must stay INERT under live AUTHORITY_V2`);
  }
  const simAll = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);

  let totalControls = 0;
  for (const batchId of Object.keys(EXPECTED_BATCHES)) {
    const doc = readJson(`docs/engineering/release-preparation/supporting-wave5-batches/${batchId}/batch.v1.json`);
    for (const c of doc.candidates) {
      assert.equal(c.witnesses.liveAuthorityStatus, 'UNRESOLVED');
      const reqClosed = closeDecisions(c.releaseEligibility.requiredDecisions);
      assert.equal(reqClosed.size, c.releaseEligibility.requiredDecisions.length, `${c.unitId} requiredDecisions not closed`);

      let hostPresentUnresolved = 0;
      let negativeCount = 0;

      for (const [ctrlKey, ctrl] of Object.entries(c.witnesses.engineCastControls)) {
        totalControls += 1;
        const cast = castCached(ctrl.input);
        assert.ok(cast?.chart, `${c.unitId} [${ctrlKey}] chart cast failed`);
        const pal = cast.chart.palaces.find((p) => p.functionId === c.palace);
        assert.ok(pal, `${c.unitId} [${ctrlKey}] missing palace ${c.palace}`);
        const hostPresent = (pal.stars || []).some((s) => s.starId === c.starId);
        assert.equal(ctrl.hostPresent, hostPresent, `${c.unitId} [${ctrlKey}] hostPresent mismatch`);
        assert.equal(ctrl.branchId, pal.branchId, `${c.unitId} [${ctrlKey}] branchId mismatch`);

        const liveRes = evaluateSupportingPendingUnit({
          p2Unit: c.conditionsAndExceptions.p2Unit,
          chart: cast.chart,
          active: liveActive,
        });
        assert.equal(liveRes.status, 'UNRESOLVED', `${c.unitId} [${ctrlKey}] must fail closed under live AUTHORITY_V2`);

        const reqRes = evaluateSupportingPendingUnit({
          p2Unit: c.conditionsAndExceptions.p2Unit,
          chart: cast.chart,
          active: reqClosed,
        });
        const allRes = evaluateSupportingPendingUnit({
          p2Unit: c.conditionsAndExceptions.p2Unit,
          chart: cast.chart,
          active: simAll,
        });
        assert.equal(reqRes.status, allRes.status, `${c.unitId} [${ctrlKey}] reqClosed vs simAll mismatch`);
        assert.equal(
          reqRes.status,
          c.witnesses.expectedStatusesUnderRequiredDecisions[ctrlKey],
          `${c.unitId} [${ctrlKey}] expected status mismatch`,
        );

        if (hostPresent && reqRes.status === 'UNRESOLVED') hostPresentUnresolved += 1;
        if (reqRes.status === 'NO_MATCH' || reqRes.status === 'EXCLUDED') negativeCount += 1;
      }

      assert.ok(hostPresentUnresolved >= 1, `${c.unitId} must have >=1 host-present UNRESOLVED witness`);
      assert.ok(negativeCount >= 1, `${c.unitId} must have >=1 negative witness`);
    }
  }

  assert.equal(totalControls, 145);
});
