#!/usr/bin/env node
// Deterministic builder & LF-check tool for Batch P3: Địa Không & Địa Kiếp J3 Tài Bạch / Phúc Đức (4 cells, INERT).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { SUPPORTING_REACHABLE_DECISION_KEYS } from '../../../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../../../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { digestOf, tokenOf, validEditorial } from '../../../../../../backend/src/knowledge/v3Release/v3Content.js';
import { normalizedChartCastOf } from '../../../../../../backend/src/routes/contextualRoutes.js';
import { preflightSupportingBatches } from '../../../../../../scripts/release/preflight-supporting-batches.mjs';

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(MODULE_DIR, '../../../../../..');
export const BATCH_JSON_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p3-kong-jie-j3/batch.v1.json';
export const BATCH_JSON_ABS = path.join(REPO_ROOT, BATCH_JSON_REL);
export const J3_REL = 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt';
export const COLLATIONS_REL = 'docs/engineering/classical-source-research/historical-editions-witness-v1/primary-passage-collations.json';

const OFFLINE_ALL_SUP = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
const EMPTY_ACTIVE = new Set();

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const sha256Lf = (text) => crypto.createHash('sha256').update(lf(text), 'utf8').digest('hex');

const PALACE_META = Object.freeze({
  tai_bach: Object.freeze({
    palaceLabelVi: 'Tài Bạch',
    cohostInput: { name: 'c', day: 6, month: 3, year: 1984, hour: 0, gender: 'nam' },
    soloDiaKhongInput: { name: 'c', day: 6, month: 3, year: 1984, hour: 3, gender: 'nam' },
    soloDiaKiepInput: { name: 'c', day: 6, month: 1, year: 1984, hour: 9, gender: 'nam' },
    thienKhongInput: { name: 'c', day: 1, month: 1, year: 1984, hour: 15, gender: 'nam' },
    negativeInput: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
  }),
  phuc_duc: Object.freeze({
    palaceLabelVi: 'Phúc Đức',
    cohostInput: { name: 'c', day: 1, month: 9, year: 1984, hour: 0, gender: 'nam' },
    soloDiaKhongInput: { name: 'c', day: 1, month: 9, year: 1984, hour: 3, gender: 'nam' },
    soloDiaKiepInput: { name: 'c', day: 6, month: 1, year: 1984, hour: 3, gender: 'nam' },
    thienKhongInput: { name: 'c', day: 1, month: 1, year: 1984, hour: 3, gender: 'nam' },
    negativeInput: { name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
  }),
});

const STAR_META = Object.freeze({
  dia_khong: Object.freeze({ starLabelVi: 'Địa Không', partnerId: 'dia_kiep', partnerLabelVi: 'Địa Kiếp' }),
  dia_kiep: Object.freeze({ starLabelVi: 'Địa Kiếp', partnerId: 'dia_khong', partnerLabelVi: 'Địa Không' }),
});

function buildEditorialHashes(editorial) {
  return {
    paragraphs: sha256Lf(editorial.paragraphs.join('\n')),
    conditionVi: sha256Lf(editorial.conditionVi),
    exclusionVi: sha256Lf(editorial.exclusionVi),
    cautionVi: sha256Lf(editorial.cautionVi),
    detailVi: sha256Lf(editorial.detailVi),
    relationNoticeVi: sha256Lf(editorial.relationNoticeVi),
    attributionVi: sha256Lf(editorial.attributionVi),
    sourceDisclosureVi: sha256Lf(editorial.sourceDisclosureVi),
  };
}

function buildWitnessBundle(p2Unit, starId, palace, witnessSpecs) {
  const exactReqActive = new Set(p2Unit.requiredDecisions);
  const engineCastControls = {};
  const expectedStatusesUnderRequiredDecisions = {};
  for (const [ctrlKey, spec] of Object.entries(witnessSpecs)) {
    const { chart } = normalizedChartCastOf(spec.input);
    const pal = chart.palaces.find((p) => p.functionId === palace);
    if (!pal) throw new Error(`Missing ${palace} for ${ctrlKey}`);
    const oppBranchId = ((pal.branchId + 5) % 12) + 1;
    const opp = chart.palaces.find((p) => p.branchId === oppBranchId);
    const palaceStars = pal.stars.map((s) => s.starId);
    const oppositeStars = opp ? opp.stars.map((s) => s.starId) : [];
    const hostPresent = palaceStars.includes(starId);
    if (spec.requireThienKhong && !palaceStars.includes('thien_khong')) {
      throw new Error(`Witness ${ctrlKey} expected thien_khong in ${palace}`);
    }
    const liveRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: EMPTY_ACTIVE });
    const exactRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: exactReqActive });
    const simRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: OFFLINE_ALL_SUP });
    if (liveRes.status !== 'UNRESOLVED') {
      throw new Error(`${p2Unit.unitId}.${ctrlKey} failed live fail-closed check: ${liveRes.status}`);
    }
    if (exactRes.status !== spec.expectedSimStatus || simRes.status !== spec.expectedSimStatus) {
      throw new Error(`${p2Unit.unitId}.${ctrlKey} exact=${exactRes.status} (${JSON.stringify(exactRes.reasons)}), all=${simRes.status} (${JSON.stringify(simRes.reasons)}), expected ${spec.expectedSimStatus}`);
    }
    engineCastControls[ctrlKey] = {
      input: spec.input,
      branchId: pal.branchId,
      branchName: pal.branchName,
      hostPresent,
      palaceStars,
      oppositeBranchId: oppBranchId,
      oppositeBranchName: opp?.branchName ?? null,
      oppositeStars,
      liveAuthorityStatus: liveRes.status,
      liveAuthorityReasons: [...liveRes.reasons],
      simulatedStatus: simRes.status,
      simulatedReasons: [...simRes.reasons],
      note: spec.note,
    };
    expectedStatusesUnderRequiredDecisions[ctrlKey] = spec.expectedSimStatus;
  }
  return {
    engineCastControls,
    expectedStatusesUnderRequiredDecisions,
    liveAuthorityStatus: 'UNRESOLVED',
  };
}

function makeCandidate(starId, palace, j3Lines, j3Sha, ws3CollationAnchor) {
  const pm = PALACE_META[palace];
  const sm = STAR_META[starId];
  const unitId = `P2:${starId}:${palace}:1`;
  const heading564 = j3Lines[564 - 1];
  const couplet565 = j3Lines[565 - 1];
  const clause566 = j3Lines[566 - 1];
  const blockers = ['OD-SUP-J3-COMPOUND-PALACE-01'];

  const editorial = {
    paragraphs: [
      `Theo câu phú trong Tử Vi Đẩu Số Toàn Thư quyển 3 (mục Tài Phúc), sách cổ viết cặp sao Địa Kiếp và Địa Không khi đồng thời lâm vào cung ${pm.palaceLabelVi} (trong cụm từ cổ gộp chung Tài Bạch và Phúc Đức) thì chủ sinh ra cảnh nghèo khó, bần hàn.`,
    ],
    conditionVi: `Cả ${sm.starLabelVi} và ${sm.partnerLabelVi} đồng thời tọa thủ tại cung ${pm.palaceLabelVi} trên lá số theo cặp sao đồng cung (Địa Không an theo giờ sinh, phân biệt hoàn toàn với Thiên Không an theo chi năm). Do câu phú quyển 3 dùng từ ghép chỉ chung hai cung Tài Bạch và Phúc Đức, phạm vi tách cung từ câu phú quyển 3 giữ trạng thái chưa xác định cho đến khi có quy ước riêng.`,
    exclusionVi: `Không áp dụng nếu chỉ có đơn độc một sao Địa Không hoặc Địa Kiếp tại cung ${pm.palaceLabelVi}, và tuyệt đối không áp dụng đối với sao Thiên Không an theo Thái Tuế năm sinh. Khi đủ cặp Địa Không – Địa Kiếp tại bản cung, đơn vị giữ trạng thái chưa xác định do vấn đề từ ghép hai cung quyển 3.`,
    cautionVi: `Bản thân câu phú quyển 3 phản ánh cách nói mạnh mẽ, cô đọng của văn phú cổ (“sinh lai bần tiện”), được giữ nguyên ý nghĩa bất lợi mà không làm nhẹ hay diễn giảm, dùng để tham khảo truyền thống chứ không phải lời khẳng định chắc chắn về tài vận cá nhân.`,
    detailVi: `Câu phú này đứng ngay sau câu đối về Quyền Lộc giữ đất Tài Phúc; thuật ngữ Kiếp Không trong bài phú chỉ Địa Kiếp và Địa Không đồng cung an theo giờ sinh, tách biệt với sao Thiên Không thuộc vòng Thái Tuế.`,
    relationNoticeVi: `Lời luận chỉ xét khi cả ${sm.starLabelVi} và ${sm.partnerLabelVi} cùng nằm ngay trong cung ${pm.palaceLabelVi}; chỉ có một sao đơn lẻ, có sao Thiên Không thay vì Địa Không, hoặc chiếu từ cung khác đều không kích hoạt lời luận cặp sao này. Phần kiến thức chung về ${sm.starLabelVi} được tách biệt.`,
    attributionVi: `Theo Tử Vi Đẩu Số Toàn Thư, quyển 3, câu phú mục Tài Phúc.`,
    sourceDisclosureVi: `Diễn giải nguyên vẹn một vế bất lợi từ câu phú Tài Phúc trong quyển 3 Toàn Thư dưới chế độ đồng cung hai sao; ghi nhận đầy đủ cả câu đầu cặp (Quyền Lộc) ở phần ngữ cảnh biên mục mà không trộn lẫn hay làm nhẹ vế nghèo túng.`,
  };
  if (!validEditorial(editorial)) throw new Error(`Invalid editorial on ${unitId}`);

  const p2Unit = {
    unitId,
    starId,
    palace,
    encodeStatus: 'PARTIAL_EXTRA_OPERANDS_UNRESOLVED',
    gate: 'PENDING_SUPGRP_AND_J3_COMPOUND_PALACE_RULING',
    requiredDecisions: [
      'MDC-SUPGRP/1#SUP-GRP',
    ],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: palace, starId },
        {
          op: 'supgrp_cohost',
          target: palace,
          stars: ['dia_khong', 'dia_kiep'],
          hostStarId: starId,
        },
        {
          op: 'unresolved',
          key: 'COMPOUND_PALACE_TOKEN_TAI_PHUC',
          reason: 'COMPOUND_PALACE_TOKEN_TAI_PHUC:J3_566_CAI_FU_AND_J3_SCOPE',
        },
      ],
    },
  };

  const soloInput = starId === 'dia_khong' ? pm.soloDiaKhongInput : pm.soloDiaKiepInput;

  const witnesses = buildWitnessBundle(p2Unit, starId, palace, {
    unresolvedCohostPresent: {
      input: pm.cohostInput,
      expectedSimStatus: 'UNRESOLVED',
      note: `Địa Không và Địa Kiếp đồng cung tại ${pm.palaceLabelVi} -> chạm COMPOUND_PALACE_TOKEN_TAI_PHUC (UNRESOLVED).`,
    },
    soloWithoutPartner: {
      input: soloInput,
      expectedSimStatus: 'NO_MATCH',
      note: `Chỉ có ${sm.starLabelVi} tại ${pm.palaceLabelVi}, thiếu ${sm.partnerLabelVi} -> NO_MATCH (COHOST_PAIR_INCOMPLETE).`,
    },
    thienKhongOnlyControl: {
      input: pm.thienKhongInput,
      requireThienKhong: true,
      expectedSimStatus: 'NO_MATCH',
      note: `Cung ${pm.palaceLabelVi} chỉ có Thiên Không (an theo Thái Tuế), không có Địa Không / Địa Kiếp -> NO_MATCH (bảo toàn tách biệt GR-01).`,
    },
    negativeHostAbsent: {
      input: pm.negativeInput,
      expectedSimStatus: 'NO_MATCH',
      note: `Không có ${sm.starLabelVi} tại ${pm.palaceLabelVi} -> NO_MATCH.`,
    },
  });

  const core = {
    unitId,
    candidateToken: tokenOf(unitId),
    starId,
    palace,
    cell: `${starId}:${palace}`,
    publication: 'WITHHELD',
    registrationStatus: 'NOT_REGISTERED',
    registeredInV3Release: false,
    interpretationAllowed: false,
    anchors: {
      hostStarId: starId,
      functionPalaceId: palace,
      cohostStarIds: [sm.partnerId],
      pairStars: ['dia_khong', 'dia_kiep'],
      cohostMode: 'CO_HOST_ONLY',
      cohostReachableBranches: [6, 12],
      thienKhongIsolationGr01: true,
    },
    sourceProvenance: {
      sourceKind: 'DERIVED_CLASSICAL_TEXT',
      sourceId: 'TOAN_THU_J3',
      editionId: 'derived-juan3-tai-ziwei-fubi-v1',
      path: J3_REL,
      line: 566,
      endLine: 566,
      clause: clause566,
      lfSpanSha256: sha256Lf(clause566),
      fileLfSha256: j3Sha,
      coupletContext: {
        headingLine: 564,
        headingText: heading564,
        headingLfSha256: sha256Lf(heading564),
        priorLine: 565,
        priorCoupletText: couplet565,
        priorCoupletLfSha256: sha256Lf(couplet565),
      },
      ws3CollationAnchor: { ...ws3CollationAnchor },
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    },
    schoolAttribution: {
      profileId: 'toan-thu-juan3-verse',
      schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 3)',
      attributionMode: 'JOINT_PAIR_COHOST_ONLY',
      pairStars: ['dia_khong', 'dia_kiep'],
      isolationRule: 'DO_NOT_MIX_WITH_VN_TAM_HOP_DEFAULT_OR_UNADOPTED_EXT_TABLES',
    },
    editorial,
    clausePolarity: {
      overallValence: 'UNFAVOURABLE',
      positiveClausesVi: [],
      adverseClausesVi: [
        `Địa Không và Địa Kiếp đồng thời lâm cung ${pm.palaceLabelVi} (cụm Tài Phúc) thì sách luận chủ sinh ra nghèo khó, bần hàn.`,
      ],
    },
    sentenceMap: [
      {
        sentenceIndex: 1,
        vi: editorial.paragraphs[0],
        sourceLine: 'J3:566',
        sourceClause: clause566,
        valence: 'UNFAVOURABLE',
      },
    ],
    fieldSha256Map: buildEditorialHashes(editorial),
    paragraphSha256List: editorial.paragraphs.map((p) => sha256Lf(p)),
    conditionsAndExceptions: {
      p2Unit,
      coStarAndPalaceConditions: [
        { op: 'star_present', target: palace, starId },
        { op: 'supgrp_cohost', target: palace, stars: ['dia_khong', 'dia_kiep'], hostStarId: starId },
      ],
      exceptions: [],
      unresolvedBranches: [
        {
          kind: 'PREDICATE_UNRESOLVED_LEAF',
          key: 'COMPOUND_PALACE_TOKEN_TAI_PHUC',
          policySeparation: 'OD-SUP-J3-COMPOUND-PALACE-01',
          reason: 'Compound palace token 財福 in J3:566 covers Tài Bạch and Phúc Đức simultaneously and needs compound-palace + J3 locator ruling.',
        },
      ],
      extraBlockedOperands: ['COMPOUND_PALACE_TOKEN_TAI_PHUC', 'J3_VERSE_COMPOUND_COUPLET_SCOPE'],
      extraRegistrationBlockers: [...blockers],
      selfExclusionDisclosure: {
        hostStarId: starId,
        cohostStarIds: [sm.partnerId],
        hostMemberOfSupSetShaWiderArm: true,
        applicable: false,
        rule: 'EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH',
        disclosedVi: 'Địa Không và Địa Kiếp thuộc nhóm Lục Sát an theo giờ sinh (tách biệt hoàn toàn với Thiên Không an theo năm sinh); khi xét các điều kiện sao bổ trợ tại bản cung không tự tính lặp hai sao này.',
      },
    },
    witnesses,
  };

  return {
    ...core,
    releaseEligibility: {
      censusClassification: 'BLOCKED_WITH_EVIDENCE',
      campaignStep: 'SUPPORTING_THIRTY_BATCH_P3',
      publication: 'WITHHELD',
      registrationStatus: 'NOT_REGISTERED',
      registeredInV3Release: false,
      interpretationAllowed: false,
      requiredDecisions: [...p2Unit.requiredDecisions],
      hasUnresolvedLeaf: true,
      extraBlockerIds: [...blockers],
      extraRegistrationBlockers: [...blockers],
      v3SiblingOverlap: [],
      candidateDigestSha256: digestOf(core),
      readyForAnti1EditorialReviewAfterAdoption: false,
      unblockCondition: 'REQUIRES_MDC_SUPGRP_AND_OD_SUP_J3_COMPOUND_PALACE_01_RULINGS',
    },
  };
}

export function buildBatchP3() {
  const j3Text = lf(fs.readFileSync(path.join(REPO_ROOT, J3_REL), 'utf8'));
  const j3Sha = sha256Lf(j3Text);
  const j3Lines = j3Text.split('\n');
  const collations = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, COLLATIONS_REL), 'utf8'));
  const dj3Finding = collations.structuralAndProvenanceFindings.find((f) => f.findingId === 'dj3-opencc-mirror-of-ws3');
  if (!dj3Finding) throw new Error('Missing dj3-opencc-mirror-of-ws3 finding');
  const extWs3 = dj3Finding.externalWikitextAnchors?.find((a) => a.startLine === 668) ?? dj3Finding.externalWikitextAnchors?.[0];
  if (!extWs3) throw new Error('Missing externalWikitextAnchors entry on dj3-opencc-mirror-of-ws3');
  const ws3CollationAnchor = {
    collationId: dj3Finding.findingId,
    committedFileLfSha256: j3Sha,
    externalRelativePath: extWs3.relativePath,
    revId: extWs3.revId,
    line: extWs3.startLine,
    spanSha256: extWs3.spanSha256,
    truncationNote: 'WS3 rev2268626 truncates prematurely at line 668 (OpenCC s2tw source of derived-juan3.txt:566), dropping the 6 closing W1 卷之五 palace subsections.',
  };

  const candidates = [
    makeCandidate('dia_khong', 'tai_bach', j3Lines, j3Sha, ws3CollationAnchor),
    makeCandidate('dia_kiep', 'tai_bach', j3Lines, j3Sha, ws3CollationAnchor),
    makeCandidate('dia_khong', 'phuc_duc', j3Lines, j3Sha, ws3CollationAnchor),
    makeCandidate('dia_kiep', 'phuc_duc', j3Lines, j3Sha, ws3CollationAnchor),
  ];

  const witnessCount = candidates.reduce((acc, c) => acc + Object.keys(c.witnesses.engineCastControls).length, 0);

  return {
    schema: 'b3.supporting-wave5-release-batch/1',
    batchId: 'batch-p3-kong-jie-j3',
    campaign: 'supporting-thirty-campaign',
    tier: 'TIER_2_EXT_BLOCKER_GATED',
    status: 'PENDING_CONTRACT_AND_EXT_BLOCKER_ADOPTION_INERT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    authoringOwnership: 'Antigravity Anti 2 Supporting Knowledge',
    description: '30-star campaign Batch P3: joint CO_HOST_ONLY Địa Không & Địa Kiếp J3 cohorts across Tài Bạch and Phúc Đức (J3:566 劫空臨財福之鄉生來貧賤), preserving GR-01 Thiên Không vs Địa Không separation and compound-palace fail-closed gate.',
    requiredContracts: [
      'MDC-SUPGRP/1',
    ],
    requiredDecisionKeys: [
      'MDC-SUPGRP/1#SUP-GRP',
    ],
    requiredExtendedBlockers: [
      'OD-SUP-J3-COMPOUND-PALACE-01',
    ],
    candidateCount: candidates.length,
    distinctCellCount: new Set(candidates.map((c) => c.cell)).size,
    verifiedWitnessControlCount: witnessCount,
    distinctCells: candidates.map((c) => c.cell),
    candidates,
  };
}

function serializeBatch(doc) {
  return `${JSON.stringify(doc, null, 2)}\n`;
}

function main() {
  const mode = process.argv.includes('--check') ? 'check' : process.argv.includes('--write') ? 'write' : null;
  if (!mode) {
    console.error('Usage: node build.mjs --write | --check');
    process.exit(1);
  }
  const doc = buildBatchP3();
  const outText = serializeBatch(doc);
  if (mode === 'write') {
    fs.writeFileSync(BATCH_JSON_ABS, outText, 'utf8');
  } else {
    if (!fs.existsSync(BATCH_JSON_ABS)) {
      console.error(`MISSING: ${BATCH_JSON_REL}`);
      process.exit(1);
    }
    const existingRaw = fs.readFileSync(BATCH_JSON_ABS, 'utf8');
    if (existingRaw.includes('\r')) {
      console.error(`CRLF_DETECTED: ${BATCH_JSON_REL}`);
      process.exit(1);
    }
    if (existingRaw !== outText) {
      console.error(`DRIFT_DETECTED: ${BATCH_JSON_REL}`);
      process.exit(1);
    }
  }
  const pf = preflightSupportingBatches({ repoRoot: REPO_ROOT, inputs: [BATCH_JSON_REL] });
  if (!pf.preflightValid || !pf.validationOk || pf.hasConflicts || pf.promotionAuthorized || pf.errors.length > 0 || pf.conflicts.length > 0) {
    console.error('PREFLIGHT_FAILED:', JSON.stringify({ errors: pf.errors, conflicts: pf.conflicts }, null, 2));
    process.exit(1);
  }
  console.log(`Batch P3 (${mode}): ${doc.candidateCount} candidates, ${doc.distinctCellCount} cells, ${doc.verifiedWitnessControlCount} witnesses, preflightValid=${pf.preflightValid}`);
}

const isEntry = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) main();
