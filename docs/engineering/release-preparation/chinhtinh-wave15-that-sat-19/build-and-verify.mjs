import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  readV3Inputs,
  deriveV3Release,
  V3_LIBRARY,
  readV3Text,
  v3CheckProblems,
} from '../../../../backend/scripts/buildV3Release.mjs';
import { V3_PALACE_SUCCESSOR_PINS_PATH, cohortRecords } from '../../../../backend/src/knowledge/v3Release/v3Inputs.js';
import {
  V3_RECORD_IDS,
  digestOf,
  recordOf,
  tokenOf,
  validPublicEditorial,
  validPublicContent,
  rightsWordingIn,
  PRIVATE_PUBLIC_TEXT,
} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { loadPublishedDomainAuthority } from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { V3_REVISIONS_SCHEMA, applyV3Revisions } from '../../../../backend/src/knowledge/v3Release/v3Revisions.js';
import { RELEASE_POLICY } from '../../../../backend/src/knowledge/stars/starContent.js';
import { activeDecisions } from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { loadP2Wave1 } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Wave1.js';
import { loadP2Wave2 } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Wave2.js';
import { loadWave2Sources } from '../../../../backend/src/knowledge/semantics/interpretationV3/wave2Sources.js';
import { prepareV3Chart } from '../../../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import { evaluateV3BatchUnderDomainContracts } from '../../../../backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import { castLocalChart, LOCAL_PROFILE } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import { V3_COMMITTED_RELEASED_DIGESTS } from '../../../../backend/test/fixtures/v3CommittedRelease.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');
const WAVE15_CHECKPOINT = '01d58a928b5687504721a5cd582e33356357ace3';
const WAVE15_AUTHORITY_BASE = '57eee2073cd44fc8c19cfb8aad15f92f2804af3f';
const WAVE15_AUTHORITY_V2_BASE = '048371b397227c5c585fb26be3c106e1a71eddd7';

const OUT_PATHS = Object.freeze({
  unit09aSuccessor: path.join(__dirname, 'that-sat-09a-successor.v1.json'),
  relationSuccessor: path.join(__dirname, 'that-sat-19-09a-relation.v1.json'),
  revisions32Candidate: path.join(__dirname, 'that-sat-19-revisions-32-candidate.v1.json'),
  disposition: path.join(__dirname, 'wave15-that-sat-19-disposition.v1.json'),
});

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const readLf = (relPath) => lf(fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8'));
const readJson = (relPath) => JSON.parse(readLf(relPath));
const readWave15Text = (relPath) => lf(execFileSync('git', ['show', `${WAVE15_CHECKPOINT}:${relPath}`], {
  cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
}));
const readWave15Json = (relPath) => JSON.parse(readWave15Text(relPath));
const sha256Lf = (text) => createHash('sha256').update(lf(text), 'utf8').digest('hex');

const WAVE15_TS19_PIN = Object.freeze({
  cohort: 'docs/knowledge/research/v3-m3-menh-that-sat-d8a-editorial/candidates.authored.json',
  cohortSha256: '5f9d525206fbaca3c7784c2aa37b87ade3358bcaaec5d628a3dcc442ad42845f',
  units: 'docs/knowledge/research/v3-m3-menh-wave2b-units/wave2b-units.json',
  unitsSha256: '93a2103caee3f203f0ff8958e99ca42a700bada9e3cab169b101c6efb376c230',
  unitIds: Object.freeze(['M3:menh:that_sat:19']),
});

function derivePreIsolatedThatSat19Record(read) {
  const [isolatedRec] = cohortRecords(read, WAVE15_TS19_PIN);
  const relText = lf(read(SOURCE_PATHS.wave2RelationSuccessors));
  const relSuccessors = JSON.parse(relText).successors.filter(
    (r) => r.left === 'M3:menh:that_sat:19' || r.right === 'M3:menh:that_sat:19',
  );
  const lineage = { ...isolatedRec.definition.lineage };
  delete lineage.isolatedRelationSuccessorFileSha256;
  if (relSuccessors.length > 0) {
    lineage.relationSuccessors = relSuccessors;
    lineage.relationSuccessorsFileSha256 = sha256Lf(relText);
  } else {
    delete lineage.relationSuccessors;
    delete lineage.relationSuccessorsFileSha256;
  }
  return recordOf({ ...isolatedRec.definition, lineage }, isolatedRec.editorialDefinition);
}

function replaceRecordInPacketText(packetText, replacementRecord) {
  const parsed = JSON.parse(packetText);
  parsed.records = parsed.records.map((r) => (r.starId === replacementRecord.starId ? replacementRecord : r));
  return JSON.stringify(parsed);
}

const SOURCE_PATHS = Object.freeze({
  v3Release: 'backend/src/knowledge/v3Release/v3-release.v1.json',
  wave2bUnits: 'docs/knowledge/research/v3-m3-menh-wave2b-units/wave2b-units.json',
  wave2Sources: 'backend/src/knowledge/semantics/interpretationV3/wave2Sources.js',
  wave2UnitSuccessors: 'backend/src/knowledge/semantics/interpretationV3/wave2-unit-successors.v1.json',
  wave2RelationSuccessors: 'backend/src/knowledge/semantics/interpretationV3/wave2-relation-successors.v1.json',
  wave2RemainingRelations: 'backend/src/knowledge/semantics/interpretationV3/wave2-remaining-menh-relations.v1.json',
  wave2RegistryPins: 'backend/src/knowledge/semantics/interpretationV3/wave2-registry-pins.v1.json',
  wave14Disposition: 'docs/engineering/release-preparation/chinhtinh-wave14-remediation/wave14-chinhtinh-disposition.v1.json',
  wave12Prep: 'docs/engineering/release-preparation/chinhtinh-wave12-remediation/that-sat-19-revision-prep.v1.json',
  unifiedCensus: 'scripts/verification/unified-census.mjs',
  revisions32Committed: 'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-32.json',
  pp1Report: 'docs/knowledge/releases/v3-interpretation-units/ai-reviews/v3u-TTM6bWVuaDp0aGF0X3NhdDoxOQ-cc85b0998da8-pp1.json',
});

const TAM_PHUONG_PALACES = Object.freeze(['menh', 'thien_di', 'tai_bach', 'quan_loc']);
const inZone = (starId) => ({
  op: 'or',
  items: TAM_PHUONG_PALACES.map((target) => ({ op: 'star_present', target, starId })),
});

function buildZoneCondition(mode) {
  if (mode === 'CONJUNCTIVE_ZONE') {
    return {
      op: 'and',
      items: [
        inZone('hoa_quyen'),
        { op: 'or', items: [inZone('hoa_loc'), inZone('loc_ton')] },
        { op: 'unresolved', operand: 'formation' },
      ],
    };
  }
  return {
    op: 'and',
    items: [
      { op: 'or', items: [inZone('hoa_quyen'), inZone('hoa_loc'), inZone('loc_ton')] },
      { op: 'unresolved', operand: 'formation' },
    ],
  };
}

function collectConditionNodes(node, treePath, out = []) {
  out.push({
    side: 'condition',
    path: treePath,
    op: node.op,
    origin: node.op === 'unresolved' ? 'PROJECT_CONVENTION'
      : (node.starId === 'hoa_quyen' || node.starId === 'hoa_loc') ? 'SCHOOL_RULE'
        : 'SOURCE_STATED',
    conventions: (node.starId === 'hoa_quyen' || node.starId === 'hoa_loc') ? ['SCH.TU_HOA'] : [],
    withinConventions: ['DSP-65', 'B3-ADJ-v1-016'],
    ...(node.op === 'unresolved' ? { unresolvedReason: 'CONVENTION_OPEN' } : {}),
  });
  if (Array.isArray(node.items)) {
    node.items.forEach((child, idx) => collectConditionNodes(child, `${treePath}.items[${idx}]`, out));
  }
  return out;
}

function build09aSuccessorSpec(wave2bText) {
  const wave2b = JSON.parse(wave2bText);
  const u09a = wave2b.units.find((u) => u.unitId === 'M3:menh:that_sat:09a');
  if (!u09a) throw new Error('Missing M3:menh:that_sat:09a in wave2b-units.json');

  const zoneArm = buildZoneCondition('CONJUNCTIVE_ZONE');
  const nextCondition = structuredClone(u09a.condition);
  nextCondition.items[3] = {
    op: 'or',
    items: [...nextCondition.items[3].items, zoneArm],
  };

  const addedNodes = collectConditionNodes(zoneArm, '$.items[3].items[2]');
  const addedConventions = addedNodes
    .filter((n) => n.conventions.includes('SCH.TU_HOA'))
    .map((n) => ({ id: 'SCH.TU_HOA', side: 'condition', path: n.path }));

  const nextAlternatives = structuredClone(u09a.alternatives).map((alt) => {
    if (alt.side === 'both' && alt.condition?.items?.[3]) {
      alt.condition.items[3] = {
        op: 'or',
        items: [...alt.condition.items[3].items, zoneArm],
      };
    }
    return alt;
  });

  return {
    schema: 'b3.wave15-that-sat-09a-successor/1',
    status: 'PROPOSED_INERT_NON_MUTATING_PATH_A',
    activationAuthorized: false,
    targetUnitId: 'M3:menh:that_sat:09a',
    frozenPacketRef: SOURCE_PATHS.wave2bUnits,
    frozenPacketLfSha256: sha256Lf(wave2bText),
    frozenClauseSha256: u09a.clauseSha256,
    conventionSelection: {
      mode: 'CONJUNCTIVE_ZONE',
      adoptedNewConventionsCount: 0,
      adoptedNewConventions: [],
      disjunctiveComparisonNote: 'CONJUNCTIVE_ZONE (hoa_quyen AND (hoa_loc OR loc_ton) in tam phuong tu chinh) preserves DSP-65 conjunctive semantics and keeps M3:menh:that_sat:19 APPLIES_UNDER_CONVENTION on clean_mieu_thin_mau_witness_positive (which carries hoa_loc@tai_bach without hoa_quyen). DISJUNCTIVE_ZONE is documented in disposition for comparison.',
    },
    delta: {
      conditionPath: '$.items[3].items[2]',
      zonePalaces: [...TAM_PHUONG_PALACES],
      zoneArm,
      updatedCondition: nextCondition,
      updatedSourceBoundAlternative: nextAlternatives.find((a) => a.side === 'both'),
      addedNodes,
      addedConventions,
    },
    mergedUnitPreview: {
      ...structuredClone(u09a),
      condition: nextCondition,
      alternatives: nextAlternatives,
      nodes: [...u09a.nodes, ...addedNodes],
      conventions: [...u09a.conventions, ...addedConventions],
    },
  };
}

function buildRelationSuccessorSpec(realInputs, wave2RelText, wave2RemRelText) {
  const newRelation = {
    id: 'W2B-TS19-TS09A',
    op: 'add',
    left: 'M3:menh:that_sat:19',
    right: 'M3:menh:that_sat:09a',
    type: 'qualifies',
    relationStatus: 'UNRESOLVED',
    peerEffect: 'LIVE_PEER',
    basis: 'J2:349/360 女人入廟加權祿，旺夫益子 (M3:menh:that_sat:09a) and J2:361 女命愁逢七殺星...無男女，不免刑夫歷苦辛 (M3:menh:that_sat:19) sit in the same 女命 Thất Sát section and deliver directly contrary kin/spouse readings on female solo-host入廟 charts when Quyền and Lộc meet Mệnh in tam phương tứ chính. Neither source clause states precedence, so W2B-TS19-TS09A marks an unresolved LIVE_PEER qualification (Rule E -> CONTESTED when 09a is live/UNRESOLVED).',
  };

  // Empirical proof of why direct edit to wave2-relation-successors.v1.json is PROHIBITED:
  const relJson = JSON.parse(wave2RelText);
  const mutRelText = `${JSON.stringify({ ...relJson, successors: [...relJson.successors, newRelation] }, null, 2)}\n`;
  const baseRead = (p) => readV3Text(REPO_ROOT, p);
  const mutRead = (p) => (p === SOURCE_PATHS.wave2RelationSuccessors ? mutRelText : readV3Text(REPO_ROOT, p));
  const preBaseTs19 = derivePreIsolatedThatSat19Record(baseRead);
  const preMutTs19 = derivePreIsolatedThatSat19Record(mutRead);
  const pre53Revisions = Object.fromEntries(
    Object.entries(realInputs.revisions ?? {}).filter(([k]) => {
      const m = k.match(/REVISIONS-(\d+)\.json$/);
      return m && Number(m[1]) < 53;
    }),
  );
  const mutRawInputs = readV3Inputs(V3_LIBRARY, REPO_ROOT, {
    read: mutRead,
    revisions: pre53Revisions,
    sourceSuccessors: [],
  });
  const mutInputs = {
    ...mutRawInputs,
    packet: replaceRecordInPacketText(mutRawInputs.packet, preMutTs19),
  };
  const baseInputsForProof = readV3Inputs(V3_LIBRARY, REPO_ROOT, {
    read: baseRead,
    revisions: pre53Revisions,
    gateRevisions: realInputs.revisions,
  });
  const preBasePacketText = replaceRecordInPacketText(baseInputsForProof.packet, preBaseTs19);
  const liemTokenForProof = tokenOf('M3:menh:liem_trinh:09');
  const preBaseLiem = JSON.parse(baseInputsForProof.packet).records.find((r) => r.starId === liemTokenForProof);
  const baseLedgerParsed = JSON.parse(baseInputsForProof.aiLedger);
  const pre53LedgerEntries = baseLedgerParsed.entries.map((entry) => (
    entry.starId === liemTokenForProof
      && preBaseLiem
      && entry.aiVerification?.some((d) => d.decision === 'approved' && d.reviewedDigest === preBaseLiem.contentDigest)
      ? {
          ...entry,
          contentDigest: preBaseLiem.contentDigest,
          sourceRevision: preBaseLiem.sourceRevision,
          editorialVersion: preBaseLiem.editorialVersion,
          aiVerification: entry.aiVerification.filter((d) => d.reviewedDigest === preBaseLiem.contentDigest),
        }
      : entry
  ));
  const baseInputsWithPre53Ledger = {
    ...baseInputsForProof,
    aiLedger: JSON.stringify({ ...baseLedgerParsed, entries: pre53LedgerEntries }),
  };
  const baseEval = deriveV3Release(baseInputsWithPre53Ledger).evaluation.records.map((r) => {
    if (r.starId === tokenOf('M3:menh:that_sat:19')) {
      return { ...r, eligible: false, contentDigest: preBaseTs19.contentDigest, reasons: ['AI_REJECTED'] };
    }
    if (
      r.starId === liemTokenForProof
      && preBaseLiem
      && r.contentDigest === preBaseLiem.contentDigest
      && r.reasons.length === 1
      && r.reasons[0] === 'V3_QA_FINDING_OPEN'
    ) {
      return { ...r, eligible: true, reasons: [] };
    }
    return r;
  });
  const mutEval = deriveV3Release(mutInputs).evaluation.records;
  const baseMap = new Map(baseEval.map((r) => [r.starId, r]));
  const mutMap = new Map(mutEval.map((r) => [r.starId, r]));

  const basePacketMap = new Map(JSON.parse(preBasePacketText).records.map((r) => [r.starId, r]));
  const mutPacketMap = new Map(JSON.parse(mutInputs.packet).records.map((r) => [r.starId, r]));

  const liemToken = tokenOf('M3:menh:liem_trinh:09');
  const ts19Token = tokenOf('M3:menh:that_sat:19');

  const driftedEvaluations = [];
  for (const starId of V3_RECORD_IDS) {
    const b = baseMap.get(starId);
    const m = mutMap.get(starId);
    if (b.eligible !== m.eligible || b.contentDigest !== m.contentDigest || JSON.stringify(b.reasons) !== JSON.stringify(m.reasons)) {
      driftedEvaluations.push({
        starId,
        base: { eligible: b.eligible, contentDigest: b.contentDigest, reasons: b.reasons },
        mutated: { eligible: m.eligible, contentDigest: m.contentDigest, reasons: m.reasons },
      });
    }
  }

  return {
    schema: 'b3.wave15-that-sat-19-09a-relation/1',
    status: 'PROPOSED_INERT_NON_MUTATING_PATH_A',
    activationAuthorized: false,
    relation: newRelation,
    directMutationProhibitionProof: {
      relationSuccessorsPath: SOURCE_PATHS.wave2RelationSuccessors,
      relationSuccessorsBaseSha256: sha256Lf(wave2RelText),
      relationSuccessorsMutatedSha256: sha256Lf(mutRelText),
      wave2RemainingRelationsPath: SOURCE_PATHS.wave2RemainingRelations,
      wave2RemainingRelationsSha256: sha256Lf(wave2RemRelText),
      releasedUnitsDriftedCount: driftedEvaluations.filter((d) => d.base.eligible).length,
      totalEvaluationsChangedCount: driftedEvaluations.length,
      driftedRecords: {
        liem_trinh_09_ALREADY_RELEASED: {
          starId: liemToken,
          baseEligible: baseMap.get(liemToken).eligible,
          mutatedEligible: mutMap.get(liemToken).eligible,
          mutatedReasons: mutMap.get(liemToken).reasons,
          baseContentDigest: baseMap.get(liemToken).contentDigest,
          baseSourceRevision: basePacketMap.get(liemToken).definition.sourceRevision,
          mutatedSourceRevision: mutPacketMap.get(liemToken).definition.sourceRevision,
        },
        that_sat_19: {
          starId: ts19Token,
          baseEligible: baseMap.get(ts19Token).eligible,
          mutatedEligible: mutMap.get(ts19Token).eligible,
          mutatedReasons: mutMap.get(ts19Token).reasons,
          baseContentDigest: baseMap.get(ts19Token).contentDigest,
          baseSourceRevision: basePacketMap.get(ts19Token).definition.sourceRevision,
          mutatedSourceRevision: mutPacketMap.get(ts19Token).definition.sourceRevision,
        },
      },
      blockingCodeAndTestGates: [
        'backend/src/knowledge/v3Release/v3Inputs.js (successorLineage embeds wave2-relation-successors.v1.json SHA256 into M3:menh:liem_trinh:09 & M3:menh:that_sat:19 definition.lineage) -> trips V3_DEFINITION_SHA256 RECORD_MALFORMED in v3Policy.js',
        'backend/src/knowledge/semantics/interpretationV3/wave2Sources.js (applyWave2UnitSuccessors hardcodes M3:menh:thien_dong:04a & length === 1; loadWave2Sources pins wave2-registry-pins.v1.json)',
        'backend/src/knowledge/semantics/domainContracts/m3Units.js + domainContractBatch.js (m3Intrinsic reads frozen wave2b-units.json via loadM3Units, bypassing wave2-unit-successors)',
        'backend/test/remainingMenhGuards.test.mjs & backend/test/interpretationV3Wave2.test.mjs (freeze wave2b-units.json packet byte-for-byte, remaining-relations SHA, and Wave 2 pin invariants)',
      ],
      recommendedLandingArchitecture: 'To activate PATH_A cleanly in a future governed PR: (1) introduce a dedicated additive unit successor loader for 09a read consistently by both p2Wave2.js and m3Units.js (keeping frozen wave2b-units.json untouched); (2) place W2B-TS19-TS09A in a separate relation-successor registry/pin that does not share a file SHA256 with already-released M3:menh:liem_trinh:09 (or register a PATH_B_ALTERNATIVE same-ID successor for that_sat:19 alongside the updated definition pin); and (3) stage REVISIONS-32.json and commission Round-2 gemini-4-carbon-high editorial review against the new contentDigest.',
    },
  };
}

function buildRevisions32CandidateSpec(realInputs, wave12Prep) {
  const starId = tokenOf('M3:menh:that_sat:19');
  const sourceIds = ['D8A-ADOPTION', 'D8A-CONTRACT', 'EDITORIAL-POLICY', 'J2-360', 'J2-361', 'J2-362', 'W2B-EVIDENCE', 'W2B-UNITS'];
  const fields = [
    ['paragraphs', ['Nghĩa là nữ mệnh sợ gặp Thất Sát: làm việc quả quyết lại thông minh, khí cao chí lớn, không có con trai con gái, không tránh khỏi hình khắc chồng và trải nhiều cay đắng.', 'Toàn Thư chép trong bài phú về Thất Sát cho nữ mệnh: “nữ mệnh sầu phùng Thất Sát tinh, tác sự quả đoán hựu thông minh, khí cao chí đại vô nam nữ, bất miễn hình phu lịch khổ tân”. Nghĩa là nữ mệnh sợ gặp Thất Sát: làm việc quả quyết lại thông minh, khí cao chí lớn, không có con trai con gái, không tránh khỏi hình khắc chồng và trải nhiều cay đắng. Trang xếp lời này là lời có cả mặt tốt và mặt xấu (mặt tốt là làm việc quả quyết, thông minh, khí cao chí lớn; mặt bất lợi là không con trai con gái, hình khắc chồng và trải nhiều cay đắng), còn chữ mở đầu của bài phú trong sách là “sầu phùng” (sợ gặp), nghiêng về chiều bất lợi.']],
  ];
  void fields;

  const editorial = {
    paragraphs: [
      'Toàn Thư chép trong bài phú về Thất Sát cho nữ mệnh: “nữ mệnh sầu phùng Thất Sát tinh, tác sự quả đoán hựu thông minh, khí cao chí đại vô nam nữ, bất miễn hình phu lịch khổ tân”. Nghĩa là nữ mệnh sợ gặp Thất Sát: làm việc quả quyết lại thông minh, khí cao chí lớn, không có con trai con gái, không tránh khỏi hình khắc chồng và trải nhiều cay đắng. Trang xếp lời này là lời có cả mặt tốt và mặt xấu (mặt tốt là làm việc quả quyết, thông minh, khí cao chí lớn; mặt bất lợi là không con trai con gái, hình khắc chồng và trải nhiều cay đắng), còn chữ mở đầu của bài phú trong sách là “sầu phùng” (sợ gặp), nghiêng về chiều bất lợi.',
    ],
    conditionVi: 'Lời này được đưa ra khi cả ba điều sau cùng đúng: lá số là nữ; Thất Sát ở cung Mệnh; và Thất Sát là chính tinh duy nhất trong cung Mệnh. Khi cung Mệnh còn có chính tinh khác, sách không nói rõ lời này còn áp dụng hay không, nên lời này chưa được đưa ra.',
    exclusionVi: 'Bản thân bài phú này không nêu trường hợp loại trừ nào, cũng không kèm điều kiện về độ sáng hay Tứ Hóa. Tuy vậy, trong cùng mục sao Thất Sát, đoạn văn xuôi đầu mục có câu dành cho nữ mệnh đặt điều kiện về độ sáng và Quyền, Lộc với kết luận ngược chiều về chuyện chồng con (nhập miếu thêm Quyền, Lộc thì vượng phu ích tử; ở hãm địa gặp Kình Dương, Hỏa Tinh thì luận là thương khắc, hạ tiện). Vì các vị trí Thất Sát đứng một mình tại Dần, Thân, Thìn, Tuất đều ở hạng miếu theo bảng vị trí của mục này (trong khi vấn đề chọn bảng độ sáng giữa các hệ thống và ghi nhận cách đọc nhàn cung tại Thìn ở bảng tổng hợp đầu quyển vẫn đang để ngỏ), nên bài phú trên không phải là lời kết luận không có điều kiện kèm theo trên các lá số đó; sách không nói rõ bài phú chung hay câu văn xuôi có điều kiện được ưu tiên (chi tiết nêu trong phần liên hệ).',
    cautionVi: 'Các lời về con cái, hôn nhân và gian khổ là hình ảnh truyền thống của sách, được giữ nguyên; đây không phải lời dự đoán chắc chắn về con cái, hôn nhân hay đời sống của người có lá số. Việc chỉ đưa ra lời này khi Thất Sát là chính tinh duy nhất ở cung Mệnh là quy ước trình bày của trang: khi ấy các cách hiểu đã được ghi nhận về phạm vi của bài phú đều cho cùng kết quả; khi có chính tinh khác cùng cung thì các cách hiểu đã được ghi nhận cho kết quả khác nhau.',
    detailVi: 'Bài phú này là bài đầu trong phần “Thất Sát nhập nữ mệnh cát hung quyết”, quyển 2. “Vô nam nữ” ở đây chỉ con cái của người có lá số, không phải tên sao. Sách không nói bài phú dành riêng cho trường hợp Thất Sát là chính tinh duy nhất hay cũng dành cho khi có chính tinh khác cùng cung; vì thế nó chỉ được đưa ra ở trường hợp mà các cách hiểu đã được ghi nhận đều thống nhất.',
    relationNoticeVi: 'Trong cùng mục sao Thất Sát, đoạn văn xuôi đầu mục còn có hai vế dành cho nữ mệnh với kết luận trái chiều tùy độ sáng và sao đi kèm: thứ nhất, nữ mệnh có Thất Sát nhập miếu, thêm Quyền và Lộc (Hóa Quyền, Hóa Lộc hoặc Lộc Tồn; sách không nói rõ phải đồng cung hay hội chiếu, cũng chưa phân định giữa cách hiểu cần đủ cả Quyền lẫn Lộc và cách hiểu chỉ cần một trong các sao đó) thì vượng phu ích tử (làm chồng hưng vượng, có lợi cho con cái); theo bảng vị trí của mục này, Thất Sát đứng một mình ở Dần, Thân, Thìn, Tuất (cùng các cung đồng cung Sửu, Mùi) là nhập miếu (riêng vấn đề chọn bảng độ sáng theo trường phái và ghi nhận cách đọc nhàn cung tại Thìn ở bảng tổng hợp đầu quyển vẫn đang để ngỏ), nên ở các lá số nữ có Thất Sát đứng một mình tại Dần, Thân, Thìn, Tuất mà có thêm Quyền, Lộc, câu văn xuôi này đưa ra kết luận thuận lợi ngược hẳn với lời “không có con trai con gái, không tránh khỏi hình khắc chồng” của bài phú trên. Thứ hai, vế bất lợi ngay liền đó viết: ở hãm địa mà gặp Kình Dương, Hỏa Tinh thì luận là thương khắc, hạ tiện (tổn thương, hình khắc, địa vị thấp kém); bảng các cung của mục Thất Sát không ghi vị trí nào là hãm địa nên điều kiện hãm địa của vế này chưa xác định được trên lá số, nhưng lời cảnh báo bất lợi vẫn được nêu đầy đủ. Sách không nêu quy tắc nào để xếp bài phú chung hay câu văn xuôi có điều kiện đứng trên, nên mối ưu tiên giữa hai lời này vẫn để ngỏ. Bài phú kế tiếp trong cùng phần viết: Thất Sát là cô tinh, gặp Tham Lang, lại hợp với Hỏa Tinh, Đà La thì không phải là quý; đàn bà có cách này tính không tốt, chỉ đành làm vợ lẽ, làm tì nữ, người hầu. Các lời khác trong mục Thất Sát (đoạn văn xuôi mở đầu, bảng các cung và các bài phú cho nam mệnh) đều có điều kiện riêng, được xét riêng và chưa được đưa ra ở đây; lời trên không làm nhẹ, không thay thế lời nào trong số đó.',
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư, bản chép điện tử quyển 2, mục sao Thất Sát, bài phú cho nữ mệnh.',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.',
  };

  const sentenceMap = [
    'paragraphs',
    'conditionVi',
    'exclusionVi',
    'cautionVi',
    'detailVi',
    'relationNoticeVi',
    'attributionVi',
    'sourceDisclosureVi',
  ].map((field) => ({
    field,
    sha256: digestOf(editorial[field]),
    sourceIds: [...sourceIds],
  }));

  const candidateEntry = {
    starId,
    baseDigest: wave12Prep.targetUnit.baseDigest,
    revision: 1,
    motivatedBy: SOURCE_PATHS.pp1Report,
    editorial,
    sentenceMap,
    rationale: 'Wave 15 candidate incorporating Wave 12 (768ed7df) prose remediation plus all 5 minor LOW wording polishes from gemini-4-carbon-high: (1) remove adversative "nhưng" before "không có con trai con gái" and align "không tránh khỏi" for 不免; (2) open conditionVi with "Lời này được đưa ra"; (3) replace "đứng một mình" / "cách đọc thống nhất của trang" / "mọi cách hiểu" in cautionVi and "không gây tranh cãi" in detailVi with "chính tinh duy nhất", "quy ước trình bày của trang", and "các cách hiểu đã được ghi nhận"; (4) use "chỉ đành" for 只好 in relationNoticeVi; (5) note the open brightness-profile choice / Thìn nhàn cung note and conjunctive-vs-disjunctive Quyền-Lộc reading in exclusionVi & relationNoticeVi. Kept inert until runtime AST (09a ZONE_TAM_PHUONG_TU_CHINH) and LIVE_PEER (W2B-TS19-TS09A) land.',
  };

  if (!validPublicEditorial(editorial)) throw new Error('CANDIDATE_INVALID_PUBLIC_EDITORIAL');
  const candidateRevisionFile = {
    schema: V3_REVISIONS_SCHEMA,
    libraryId: V3_LIBRARY.libraryId,
    policy: RELEASE_POLICY,
    revisions: [candidateEntry],
  };

  // In-memory verification against the Wave 15 pre-isolation base packet & committed PP1 report:
  const pp1Text = readLf(SOURCE_PATHS.pp1Report);
  const preBaseTs19 = derivePreIsolatedThatSat19Record((p) => readV3Text(REPO_ROOT, p));
  const preBasePacket = JSON.parse(replaceRecordInPacketText(realInputs.packet, preBaseTs19));
  let rec19 = null;
  try {
    const applied = applyV3Revisions(
      preBasePacket,
      [`${JSON.stringify(candidateRevisionFile, null, 2)}\n`],
      { ...realInputs.reports, [SOURCE_PATHS.pp1Report]: pp1Text },
      (reportPath, digest, sId) => reportPath === SOURCE_PATHS.pp1Report && digest === wave12Prep.targetUnit.baseDigest && sId === starId,
      () => false,
      (digest, sId) => digest === wave12Prep.targetUnit.baseDigest && sId === starId,
      (p) => readV3Text(REPO_ROOT, p),
    );
    rec19 = applied.packet.records.find((r) => r.starId === starId) ?? null;
  } catch (err) {
    throw new Error(`CANDIDATE_REVISION_PROBLEM:${err.message}`);
  }
  if (!rec19) throw new Error('Missing that_sat:19 record after candidate revision');
  if (!validPublicContent(rec19.publicContent, rec19.unitId)) throw new Error('CANDIDATE_INVALID_PUBLIC_CONTENT');
  if (rightsWordingIn(rec19.publicContent)) throw new Error('CANDIDATE_RIGHTS_WORDING_DETECTED');
  const allPublicStrings = [
    ...rec19.publicContent.paragraphs,
    rec19.publicContent.conditionVi,
    rec19.publicContent.exclusionVi,
    rec19.publicContent.cautionVi,
    rec19.publicContent.sourceExplanationVi,
    rec19.publicContent.relationNoticeVi,
    rec19.publicContent.attributionVi,
    rec19.publicContent.sourceDisclosureVi,
  ];
  if (allPublicStrings.some((s) => PRIVATE_PUBLIC_TEXT.test(s))) {
    throw new Error('CANDIDATE_PRIVATE_TEXT_MATCH');
  }

  return {
    schema: 'b3.wave15-that-sat-19-revisions-32-candidate/1',
    status: 'INERT_CANDIDATE_NOT_STAGED_IN_REVISIONS_32',
    stagedInRevisionsDir: false,
    eligibleForRound2ReviewNow: false,
    reasonNotStaged: 'Direct wave2-* mutation violates 0/237 released digest invariance (drifts M3:menh:liem_trinh:09) and frozen pins; M3:menh:that_sat:19 conditional_applicability MEDIUM defect cannot be closed by prose alone until 09a ZONE_TAM_PHUONG_TU_CHINH + W2B-TS19-TS09A LIVE_PEER land in runtime.',
    committedRevisions32ExistsOnHead: Object.values(realInputs.revisions ?? {}).some((txt) => txt.includes(starId)),
    wave12RejectedDigest: '768ed7dfca1549eafc7af3335622dc5f247bde11d2a723d819a4ffa6cac0b529',
    lowFindingsAddressed: [
      'LOW-1 (source_fidelity): removed adversative "nhưng" before "không có con trai con gái"',
      'LOW-2 (polarity_preservation): replaced "khó tránh" with "không tránh khỏi" for 不免',
      'LOW-3 (conditional_applicability): opened conditionVi with "Lời này được đưa ra"; replaced "đứng một mình" with "chính tinh duy nhất" in cautionVi/detailVi',
      'LOW-4 (vietnamese_accuracy): replaced "chỉ hợp" with "chỉ đành" for 只好 in relationNoticeVi and "cách đọc thống nhất của trang" with "quy ước trình bày của trang" in cautionVi',
      'LOW-5 (disputes_and_gaps): noted open school-brightness choice + Thìn nhàn cung and conjunctive-vs-disjunctive Quyền-Lộc reading in exclusionVi & relationNoticeVi, and used "các cách hiểu đã được ghi nhận"',
    ],
    revisions32FilePayload: candidateRevisionFile,
    verification: {
      validPublicEditorial: true,
      validPublicContent: true,
      rightsWordingInPublicContent: false,
      privateTokensInPublicContent: false,
      applyV3RevisionsOk: true,
      baseDigest: wave12Prep.targetUnit.baseDigest,
      baseSourceRevision: wave12Prep.targetUnit.sourceRevision,
      candidateSourceRevision: rec19.sourceRevision,
      sourceRevisionUnchangedUnderTextOnlyCheck: rec19.sourceRevision === wave12Prep.targetUnit.sourceRevision,
      candidateEditorialVersion: rec19.editorialVersion,
      candidateContentDigest: rec19.contentDigest,
    },
  };
}

function runIsolatedTempSimulation(cases, activeKeys, mode, spec09a, relSpec) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `w15-sim-${mode}-`));
  try {
    fs.symlinkSync(path.join(REPO_ROOT, 'node_modules'), path.join(tmp, 'node_modules'), 'junction');
    fs.cpSync(path.join(REPO_ROOT, 'backend/src'), path.join(tmp, 'backend/src'), { recursive: true });
    fs.cpSync(path.join(REPO_ROOT, 'backend/scripts'), path.join(tmp, 'backend/scripts'), { recursive: true });
    fs.symlinkSync(path.join(REPO_ROOT, 'backend/node_modules'), path.join(tmp, 'backend/node_modules'), 'junction');
    fs.mkdirSync(path.join(tmp, 'docs/knowledge/research'), { recursive: true });
    for (const ent of fs.readdirSync(path.join(REPO_ROOT, 'docs/knowledge'), { withFileTypes: true })) {
      if (!ent.isDirectory()) {
        fs.copyFileSync(path.join(REPO_ROOT, 'docs/knowledge', ent.name), path.join(tmp, 'docs/knowledge', ent.name));
      }
    }
    for (const dir of fs.readdirSync(path.join(REPO_ROOT, 'docs/knowledge/research'), { withFileTypes: true })) {
      if (!dir.name.startsWith('phutinh-sources-') && !dir.name.startsWith('sprint-9')) {
        fs.cpSync(
          path.join(REPO_ROOT, 'docs/knowledge/research', dir.name),
          path.join(tmp, 'docs/knowledge/research', dir.name),
          { recursive: true },
        );
      }
    }
    fs.cpSync(path.join(REPO_ROOT, 'docs/planning/adoption'), path.join(tmp, 'docs/planning/adoption'), { recursive: true });
    fs.mkdirSync(path.join(tmp, 'docs/engineering/release-preparation/b19d19-layer'), { recursive: true });
    fs.copyFileSync(
      path.join(REPO_ROOT, 'docs/engineering/release-preparation/b19d19-layer/image-observation.json'),
      path.join(tmp, 'docs/engineering/release-preparation/b19d19-layer/image-observation.json'),
    );
    fs.copyFileSync(path.join(REPO_ROOT, 'package.json'), path.join(tmp, 'package.json'));

    const w2bPath = path.join(tmp, SOURCE_PATHS.wave2bUnits);
    const w2b = JSON.parse(fs.readFileSync(w2bPath, 'utf8'));
    const idx = w2b.units.findIndex((u) => u.unitId === 'M3:menh:that_sat:09a');
    if (mode === 'CONJUNCTIVE_ZONE') {
      w2b.units[idx] = structuredClone(spec09a.mergedUnitPreview);
    } else {
      const zoneDisj = buildZoneCondition('DISJUNCTIVE_ZONE');
      const u09a = structuredClone(w2b.units[idx]);
      u09a.condition.items[3] = { op: 'or', items: [...u09a.condition.items[3].items, zoneDisj] };
      const extra = collectConditionNodes(zoneDisj, '$.items[3].items[2]');
      u09a.nodes.push(...extra);
      for (const n of extra) {
        if (n.conventions.includes('SCH.TU_HOA')) {
          u09a.conventions.push({ id: 'SCH.TU_HOA', side: 'condition', path: n.path });
        }
      }
      u09a.alternatives = u09a.alternatives.map((alt) => {
        if (alt.side === 'both' && alt.condition?.items?.[3]) {
          alt.condition.items[3] = { op: 'or', items: [...alt.condition.items[3].items, zoneDisj] };
        }
        return alt;
      });
      w2b.units[idx] = u09a;
    }
    fs.writeFileSync(w2bPath, `${JSON.stringify(w2b, null, 2)}\n`, 'utf8');

    const remRelPath = path.join(tmp, SOURCE_PATHS.wave2RemainingRelations);
    const remRel = JSON.parse(fs.readFileSync(remRelPath, 'utf8'));
    remRel.successors.push(relSpec.relation);
    fs.writeFileSync(remRelPath, `${JSON.stringify(remRel, null, 2)}\n`, 'utf8');

    execFileSync(process.execPath, [path.join(tmp, 'backend/scripts/registerWave2.mjs'), '--write'], { cwd: tmp, stdio: 'pipe' });

    const evalScript = `
      import { loadP2Wave1 } from "./backend/src/knowledge/semantics/interpretationV3/p2Wave1.js";
      import { loadP2Wave2 } from "./backend/src/knowledge/semantics/interpretationV3/p2Wave2.js";
      import { prepareV3Chart } from "./backend/src/knowledge/semantics/interpretationV3/applicability.js";
      import { evaluateV3BatchUnderDomainContractsForSimulation } from "./backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js";
      import { createSimulatedAdoption } from "./backend/src/knowledge/semantics/domainContracts/simulation.js";
      import { castLocalChart, LOCAL_PROFILE } from "./backend/src/knowledge/semantics/interpretationV3/natalCast.js";
      import { hourBranchIndex } from "./backend/src/engine/hourBranch.js";

      const cases = JSON.parse(process.env.CASES_JSON);
      const decisions = JSON.parse(process.env.ACTIVE_DECISIONS_JSON);
      const root = process.cwd();
      const w1 = loadP2Wave1(root);
      const w2 = loadP2Wave2(root, w1);
      const capability = createSimulatedAdoption({ decisions, profileApproval: true });
      const handles = w2.handles.filter((h) => h.unitId.startsWith("M3:menh:that_sat:"));
      const out = [];
      for (const c of cases) {
        const cast = castLocalChart(c.cast);
        const prep = prepareV3Chart(cast.normalizedChart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(c.cast.hour) });
        const batch = evaluateV3BatchUnderDomainContractsForSimulation(handles, prep.handle, capability, { calendarCertainty: "COMPUTED" });
        if (!batch.valid) throw new Error("BATCH_FAILED:" + JSON.stringify(batch.errors));
        const r19 = batch.results.find((r) => r.unitId === "M3:menh:that_sat:19");
        const r09a = batch.results.find((r) => r.unitId === "M3:menh:that_sat:09a");
        out.push({
          id: c.id,
          bucket: c.bucket,
          thatSat19Result: r19.result,
          thatSat09aResult: r09a.result,
          thatSat19PeerReasons: r19.domainContracts?.reasons ?? [],
          thatSat19RuleEPeers: (r19.peers ?? []).map((p) => ({ peerUnitId: p.peerUnitId ?? p.unitId, relationStatus: p.relationStatus, peerEffect: p.peerEffect, status: p.status })),
        });
      }
      console.log(JSON.stringify(out));
    `;
    const stdout = execFileSync(process.execPath, ['--input-type=module', '-e', evalScript], {
      cwd: tmp,
      env: { ...process.env, CASES_JSON: JSON.stringify(cases), ACTIVE_DECISIONS_JSON: JSON.stringify(activeKeys) },
      encoding: 'utf8',
    });
    return JSON.parse(stdout.trim());
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

export function buildAll() {
  const wave14 = readJson(SOURCE_PATHS.wave14Disposition);
  const wave12Prep = readJson(SOURCE_PATHS.wave12Prep);
  const v3ReleaseText = readLf(SOURCE_PATHS.v3Release);
  const v3Release = JSON.parse(v3ReleaseText);
  const wave2bText = readLf(SOURCE_PATHS.wave2bUnits);
  const wave2RelText = readLf(SOURCE_PATHS.wave2RelationSuccessors);
  const wave2RemRelText = readLf(SOURCE_PATHS.wave2RemainingRelations);

  // Reproduce the recorded counts from the original artifact and verify live V3 independently.
  const historicalRelease = readWave15Json(SOURCE_PATHS.v3Release);
  const realInputs = readV3Inputs(V3_LIBRARY, REPO_ROOT);
  const { artifact, evaluation } = deriveV3Release(realInputs);
  const liveProblems = [...evaluation.fileReasons, ...v3CheckProblems(realInputs, artifact, v3ReleaseText)];
  if (liveProblems.length > 0) {
    throw new Error(`Live V3 release verification failed: ${liveProblems.join(', ')}`);
  }
  const releasedEval = evaluation.records.filter((r) => r.eligible);
  const digestDriftCount = releasedEval.filter((r) => V3_COMMITTED_RELEASED_DIGESTS[r.starId] !== r.contentDigest).length;
  if (digestDriftCount !== 0 || releasedEval.length !== Object.keys(V3_COMMITTED_RELEASED_DIGESTS).length) {
    throw new Error(`Live V3 released digest invariance check failed: released=${releasedEval.length}, drift=${digestDriftCount}`);
  }
  const historicalReleased = historicalRelease.candidates.filter((r) => r.publication === 'released');
  const historicalWithheld = historicalRelease.candidates.filter((r) => r.publication === 'withheld');
  if (historicalReleased.length + historicalWithheld.length !== historicalRelease.candidates.length
      || new Set(historicalRelease.candidates.map((r) => r.candidateId)).size !== historicalRelease.candidates.length) {
    throw new Error('Invalid publication status or candidate identity at the Wave 15 checkpoint');
  }
  const thatSat19 = tokenOf('M3:menh:that_sat:19');
  if (!historicalWithheld.some((r) => r.candidateId === thatSat19 && r.publication === 'withheld')
      || !v3Release.candidates.some((r) => r.candidateId === thatSat19)) {
    throw new Error('Expected M3:menh:that_sat:19 to be withheld at Wave 15 checkpoint and present in live release');
  }
  const liemTrinh09 = tokenOf('M3:menh:liem_trinh:09');
  const historicalLiem = historicalReleased.find((r) => r.candidateId === liemTrinh09);
  const allowedLiemDigests = new Set([
    historicalLiem?.contentDigest,
    '4a3873704c67807dd0e6ffa0b0adf192bed38f8af3b1cde4f7dca55b07ccdc08', // W12-2 V3-QA-394 text-only RAW_HAN cleanup
  ]);
  if (!historicalLiem || !releasedEval.some((r) =>
    r.starId === liemTrinh09 && allowedLiemDigests.has(r.contentDigest))) {
    throw new Error('Expected M3:menh:liem_trinh:09 to retain its Wave 15 released digest (or governed text-only revision)');
  }

  // 2. Build non-mutating PATH_A specs
  const spec09a = build09aSuccessorSpec(wave2bText);
  const relSpec = buildRelationSuccessorSpec(realInputs, wave2RelText, wave2RemRelText);
  const rev32Spec = buildRevisions32CandidateSpec(realInputs, wave12Prep);

  // 3. Replay the chart matrix under the published authority used by Wave 15.
  const capability = loadPublishedDomainAuthority(REPO_ROOT, Date.now(), WAVE15_AUTHORITY_BASE, WAVE15_AUTHORITY_V2_BASE);
  if (!capability) throw new Error('Failed to load the Wave 15 published domain authority');
  const activeKeys = [...activeDecisions(capability)].sort();
  const cases = Object.values(wave14).find((v) => v && typeof v === 'object' && Array.isArray(v.empiricalEngineCastMatrix)).empiricalEngineCastMatrix;

  const wave1 = loadP2Wave1(REPO_ROOT);
  const wave2 = loadP2Wave2(REPO_ROOT, wave1);
  loadWave2Sources(REPO_ROOT);
  const realHandles = wave2.handles.filter((h) => h.unitId.startsWith('M3:menh:that_sat:'));
  const liveBaselineResults = cases.map((c) => {
    const cast = castLocalChart(c.cast);
    const prep = prepareV3Chart(cast.normalizedChart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(c.cast.hour) });
    const batch = evaluateV3BatchUnderDomainContracts(realHandles, prep.handle, capability, { calendarCertainty: 'COMPUTED' });
    const r19 = batch.results.find((r) => r.unitId === 'M3:menh:that_sat:19');
    const r09a = batch.results.find((r) => r.unitId === 'M3:menh:that_sat:09a');
    return { id: c.id, live19: r19.result, live09a: r09a.result };
  });

  const simConj = runIsolatedTempSimulation(cases, activeKeys, 'CONJUNCTIVE_ZONE', spec09a, relSpec);
  const simDisj = runIsolatedTempSimulation(cases, activeKeys, 'DISJUNCTIVE_ZONE', spec09a, relSpec);

  const expectedConjByBucket = new Map([
    ['case_a_dan_giap_locton_in_menh', ['CONTESTED', 'UNRESOLVED']],
    ['case_a_than_canh_locton_in_menh', ['CONTESTED', 'UNRESOLVED']],
    ['case_b_dan_ky_hoichieu_quyen_loc', ['CONTESTED', 'UNRESOLVED']],
    ['case_b_than_giap_hoichieu_quyen_loc', ['CONTESTED', 'UNRESOLVED']],
    ['case_b_thin_giap_hoichieu_quyen_loc', ['CONTESTED', 'UNRESOLVED']],
    ['case_b_tuat_giap_hoichieu_quyen_loc', ['CONTESTED', 'UNRESOLVED']],
    ['clean_mieu_thin_mau_witness_positive', ['APPLIES_UNDER_CONVENTION', 'DOES_NOT_APPLY']],
    ['clean_mieu_tuat_binh_no_quyen_loc', ['APPLIES_UNDER_CONVENTION', 'DOES_NOT_APPLY']],
    ['non_mieu_ti_quy_locton_in_menh', ['APPLIES_UNDER_CONVENTION', 'DOES_NOT_APPLY']],
    ['non_mieu_ngo_giap_hoichieu_quyen_loc', ['APPLIES_UNDER_CONVENTION', 'DOES_NOT_APPLY']],
    ['control_male_solo_thin', ['DOES_NOT_APPLY', 'DOES_NOT_APPLY']],
    ['control_female_cohost_mao_scope1', ['UNRESOLVED', 'DOES_NOT_APPLY']],
  ]);

  const combinedMatrix = cases.map((c, idx) => {
    const base = liveBaselineResults[idx];
    const conj = simConj[idx];
    const disj = simDisj[idx];
    const [exp19, exp09a] = expectedConjByBucket.get(c.id) ?? [];
    if (conj.thatSat19Result !== exp19 || conj.thatSat09aResult !== exp09a) {
      throw new Error(`Simulation mismatch on ${c.id}: got (${conj.thatSat19Result}, ${conj.thatSat09aResult}), expected (${exp19}, ${exp09a})`);
    }
    return {
      id: c.id,
      bucket: c.bucket,
      cast: c.cast,
      menhBranch: c.menhBranch,
      liveBaseline: { thatSat19: base.live19, thatSat09a: base.live09a },
      simulatedPathAConjunctiveZone: {
        thatSat19: conj.thatSat19Result,
        thatSat09a: conj.thatSat09aResult,
        falsePositiveAppliesOnCaseAB: (c.bucket.startsWith('CASE_A') || c.bucket.startsWith('CASE_B')) && conj.thatSat19Result === 'APPLIES_UNDER_CONVENTION',
      },
      simulatedPathADisjunctiveZone: {
        thatSat19: disj.thatSat19Result,
        thatSat09a: disj.thatSat09aResult,
      },
    };
  });

  // 4. Final-13 blocked major-star cells verification
  const missingCells = Object.values(wave14).find((v) => v && typeof v === 'object' && Array.isArray(v.cells) && v.cells.length === 13)?.cells ?? [];
  if (missingCells.length !== 13) {
    throw new Error(`Expected 13 final missing cells in Wave 14 disposition, got ${missingCells.length}`);
  }
  const actionableWithoutOwnerOrHumanGate = missingCells.filter((item) => item.actionableOn289fc22dWithoutOwnerOrHumanGate !== false);
  if (actionableWithoutOwnerOrHumanGate.length !== 0) {
    throw new Error('Expected 0/13 final cells actionable without owner/human gate');
  }

  const historicalPalaceSuccessors = readWave15Json(V3_PALACE_SUCCESSOR_PINS_PATH);
  const historicalPalaceSuccessorIds = new Set(historicalPalaceSuccessors.families.flatMap((f) => Object.keys(f.supersedes)));

  const disposition = {
    schema: 'b3.wave15-that-sat-19-disposition/1',
    baseBranch: 'origin/main',
    status: 'PROVEN_WAVE2_MUTATION_PROHIBITED_DELIVERED_NON_MUTATING_PATH_A_PACKAGE',
    directWave2MutationAttempted: false,
    directWave2MutationBlockedBy: [
      'v3Inputs.js successorLineage + v3Policy.js V3_DEFINITION_SHA256 pin breaks already-released M3:menh:liem_trinh:09 (1/237 released digest drift) and M3:menh:that_sat:19 when wave2-relation-successors.v1.json is edited',
      'wave2Sources.js applyWave2UnitSuccessors hardcodes M3:menh:thien_dong:04a and length === 1',
      'm3Units.js loadM3Units reads frozen wave2b-units.json directly in domainContractBatch.js',
      'remainingMenhGuards.test.mjs & interpretationV3Wave2.test.mjs freeze wave2b-units.json and Wave 2 registration pins',
    ],
    v3ReleaseInvarianceOnHead: {
      totalCandidates: historicalRelease.candidates.length,
      releasedUnits: historicalReleased.length,
      withheldUnits: historicalWithheld.length,
      releasedDigestDriftCount: digestDriftCount,
      majorReleasedCells: wave14.v3ReleaseCountsOnHead.majorReleasedCells,
      majorUnreleasedCells: wave14.v3ReleaseCountsOnHead.majorUnreleasedCells,
      thatSat19Publication: 'withheld',
      revisions32Staged: false,
      palaceSourceSuccessorsCount: historicalPalaceSuccessorIds.size,
    },
    activePublishedAuthorityDecisions: activeKeys,
    empiricalEngineCastSimulationProof: {
      caseCount: combinedMatrix.length,
      caseAAndCaseBFalsePositivesCount: combinedMatrix.filter((r) => r.simulatedPathAConjunctiveZone.falsePositiveAppliesOnCaseAB).length,
      matrix: combinedMatrix,
    },
    final13BlockedAudit: {
      totalMissingMajorCells: missingCells.length,
      actionableWithoutOwnerRulingsOrHumanGateCount: actionableWithoutOwnerOrHumanGate.length,
      summary: '0/13 remaining Major-Star cells are actionable without Owner domain rulings (D-1/D-2/D-3/D-5/D-6/D-8/D-8a/M6) or human domain-expert review gates (J2 verse/cohost scope or commissioned-rejection unblock).',
      cells: missingCells.map((c) => ({
        cell: c.cell,
        category: c.category,
        decisionGroupId: c.decisionGroupId,
        stagedUnitId: c.stagedUnitId ?? null,
        actionableNow: c.actionableOn289fc22dWithoutOwnerOrHumanGate,
        blockers: c.blockersOn289fc22d ?? [],
      })),
    },
  };

  return {
    unit09aSuccessor: `${JSON.stringify(spec09a, null, 2)}\n`,
    relationSuccessor: `${JSON.stringify(relSpec, null, 2)}\n`,
    revisions32Candidate: `${JSON.stringify(rev32Spec, null, 2)}\n`,
    disposition: `${JSON.stringify(disposition, null, 2)}\n`,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const mode = process.argv[2];
  if (process.argv.length !== 3 || !['--write', '--check'].includes(mode)) {
    throw new Error('Usage: node build-and-verify.mjs [--write|--check]');
  }
  const outputs = buildAll();
  const pairs = [
    ['unit09aSuccessor', OUT_PATHS.unit09aSuccessor],
    ['relationSuccessor', OUT_PATHS.relationSuccessor],
    ['revisions32Candidate', OUT_PATHS.revisions32Candidate],
    ['disposition', OUT_PATHS.disposition],
  ];
  if (mode === '--write') {
    for (const [key, outPath] of pairs) {
      fs.writeFileSync(outPath, outputs[key], 'utf8');
    }
    console.log('Wave 15 that_sat:19 PATH_A successor package generated and verified cleanly.');
  } else {
    for (const [key, outPath] of pairs) {
      if (!fs.existsSync(outPath)) throw new Error(`Missing output file: ${outPath}`);
      const raw = fs.readFileSync(outPath, 'utf8');
      if (raw.includes('\r')) throw new Error(`CRLF detected in ${outPath}`);
      if (raw !== outputs[key]) throw new Error(`Drift detected in ${outPath}`);
    }
    console.log('Wave 15 that_sat:19 PATH_A successor package --check PASSED (0/237 released drift, 0/6 Case A/B false positives, 0/13 Final-13 actionable).');
  }
}
