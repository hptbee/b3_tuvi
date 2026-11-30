import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

import {
  V3_LIBRARY_ID,
  EDITORIAL_FIELDS,
  digestOf,
  publicContentOf,
  validPublicEditorial,
  validPublicContent,
  rightsWordingIn,
  PRIVATE_PUBLIC_TEXT,
  PUBLIC_MARKUP_CONTROL,
  tokenOf,
} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { V3_LIBRARY, readV3Inputs, readV3Text, deriveV3Release } from '../../../../backend/scripts/buildV3Release.mjs';
import { RECORDED_POST_PUBLICATION_REVIEWS } from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { v3AiReleaseEvaluator } from '../../../../backend/src/knowledge/v3Release/v3Policy.js';
import { createV3Interpreter, loadPublishedDomainAuthority } from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { createPublishedP2Executor } from '../../../../backend/src/knowledge/v3Release/v3Execution.js';
import { normalizedChartCastOf } from '../../../../backend/src/routes/contextualRoutes.js';
import { aiFixtureTexts } from '../../../../backend/test/fixtures/aiReleaseFixtures.mjs';
import validateInterpretationUnitV3 from '../../../../backend/src/knowledge/semantics/interpretationV3/p2UnitValidator.generated.js';
import { reviewedDigest } from '../../../../backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import { evaluateSemanticCondition, factsForChart } from '../../../../backend/src/knowledge/semantics/condition.js';
import { makeLeafContext, chartContextOf } from '../../../../backend/src/knowledge/semantics/contextualLeaves.js';
import { prepareV3Chart } from '../../../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import { DEFAULT_SCHOOL } from '../../../../backend/src/engine/schoolProfile.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import { calculationIdentityFromProducer } from '../../../../backend/src/engine/calculationIdentity.js';
import { createD1Hook } from '../../../../backend/src/knowledge/semantics/domainContracts/d1Brightness.js';
import { delegatedD1Profiles } from '../../../../backend/src/knowledge/semantics/domainContracts/delegatedDecision.js';
import { P2BR_DN_PALACES } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');

const OUT_THAT_SAT = path.join(__dirname, 'that-sat-19-revision-prep.v1.json');
const OUT_FINAL_13 = path.join(__dirname, 'final-13-technical-remediation.v1.json');

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const readLf = (relPath) => lf(fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8'));
const sha256Lf = (text) => createHash('sha256').update(lf(text), 'utf8').digest('hex');

const J2_PATH = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const W2_PATH = 'backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json';
const V3_RELEASE_PATH = 'backend/src/knowledge/v3Release/v3-release.v1.json';
const PP1_REPORT_PATH = 'docs/knowledge/releases/v3-interpretation-units/ai-reviews/v3u-TTM6bWVuaDp0aGF0X3NhdDoxOQ-cc85b0998da8-pp1.json';

const PALACE_IDS = Object.freeze([
  'menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc',
  'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de',
]);
const MAJOR_STAR_IDS = Object.freeze([
  'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh',
  'thien_phu', 'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong',
  'that_sat', 'pha_quan',
]);

// ---------------------------------------------------------------------------
// 1. M3:menh:that_sat:19 Governed Editorial Revision Packet (REVISIONS-32 Prep)
// ---------------------------------------------------------------------------
function buildThatSat19Prep(realInputs, capability) {
  const unitId = 'M3:menh:that_sat:19';
  const starId = tokenOf(unitId);
  const packet = JSON.parse(realInputs.packet);
  const baseRecord = packet.records.find((r) => r.starId === starId);
  if (!baseRecord) throw new Error(`Missing ${unitId} in derived V3 packet`);

  const pp1 = RECORDED_POST_PUBLICATION_REVIEWS['PP1-THAT-SAT-MENH-19'];
  if (!pp1 || pp1.starId !== starId || pp1.reviewedDigest !== baseRecord.contentDigest || pp1.reportPath !== PP1_REPORT_PATH) {
    throw new Error('PP1-THAT-SAT-MENH-19 commission entry mismatch');
  }

  const editorial = {
    paragraphs: [
      'Toàn Thư chép trong bài phú về Thất Sát cho nữ mệnh: “nữ mệnh sầu phùng Thất Sát tinh, tác sự quả đoán hựu thông minh, khí cao chí đại vô nam nữ, bất miễn hình phu lịch khổ tân”. Nghĩa là nữ mệnh sợ gặp Thất Sát: làm việc quả quyết lại thông minh, khí cao chí lớn, nhưng không có con trai con gái, khó tránh hình khắc chồng và trải nhiều cay đắng. Trang xếp lời này là lời có cả mặt tốt và mặt xấu (mặt tốt là làm việc quả quyết, thông minh, khí cao chí lớn; mặt bất lợi là không con trai con gái, hình khắc chồng và trải nhiều cay đắng), còn chữ mở đầu của bài phú trong sách là “sầu phùng” (sợ gặp), nghiêng về chiều bất lợi.',
    ],
    conditionVi: baseRecord.editorialDefinition.editorial.conditionVi,
    exclusionVi: 'Bản thân bài phú này không nêu trường hợp loại trừ nào, cũng không kèm điều kiện về độ sáng hay Tứ Hóa. Tuy vậy, trong cùng mục sao Thất Sát, đoạn văn xuôi đầu mục có câu dành cho nữ mệnh đặt điều kiện về độ sáng và Quyền, Lộc với kết luận ngược chiều về chuyện chồng con (nhập miếu thêm Quyền, Lộc thì vượng phu ích tử; ở hãm địa gặp Kình Dương, Hỏa Tinh thì luận là thương khắc, hạ tiện). Vì các vị trí Thất Sát đứng một mình tại Dần, Thân, Thìn, Tuất đều ở hạng miếu theo bảng vị trí của mục này, nên bài phú trên không phải là lời kết luận không có điều kiện kèm theo trên các lá số đó; sách không nói rõ bài phú chung hay câu văn xuôi có điều kiện được ưu tiên (chi tiết nêu trong phần liên hệ).',
    cautionVi: baseRecord.editorialDefinition.editorial.cautionVi,
    detailVi: baseRecord.editorialDefinition.editorial.detailVi,
    relationNoticeVi: 'Trong cùng mục sao Thất Sát, đoạn văn xuôi đầu mục còn có hai vế dành cho nữ mệnh với kết luận trái chiều tùy độ sáng và sao đi kèm: thứ nhất, nữ mệnh có Thất Sát nhập miếu, thêm Quyền và Lộc (Hóa Quyền, Hóa Lộc hoặc Lộc Tồn; sách không nói rõ phải đồng cung hay hội chiếu) thì vượng phu ích tử (làm chồng hưng vượng, có lợi cho con cái); theo bảng vị trí của mục này, Thất Sát đứng một mình ở Dần, Thân, Thìn, Tuất (cùng các cung đồng cung Sửu, Mùi) là nhập miếu, nên ở các lá số nữ có Thất Sát đứng một mình tại Dần, Thân, Thìn, Tuất mà có thêm Quyền, Lộc, câu văn xuôi này đưa ra kết luận thuận lợi ngược hẳn với lời “không có con trai con gái, khó tránh hình khắc chồng” của bài phú trên. Thứ hai, vế bất lợi ngay liền đó viết: ở hãm địa mà gặp Kình Dương, Hỏa Tinh thì luận là thương khắc, hạ tiện (tổn thương, hình khắc, địa vị thấp kém); bảng các cung của mục Thất Sát không ghi vị trí nào là hãm địa nên điều kiện hãm địa của vế này chưa xác định được trên lá số, nhưng lời cảnh báo bất lợi vẫn được nêu đầy đủ. Sách không nêu quy tắc nào để xếp bài phú chung hay câu văn xuôi có điều kiện đứng trên, nên mối ưu tiên giữa hai lời này vẫn để ngỏ. Bài phú kế tiếp trong cùng phần viết: Thất Sát là cô tinh, gặp Tham Lang, lại hợp với Hỏa Tinh, Đà La thì không phải là quý; đàn bà có cách này tính không tốt, chỉ hợp làm vợ lẽ, làm tì nữ, người hầu. Các lời khác trong mục Thất Sát (đoạn văn xuôi mở đầu, bảng các cung và các bài phú cho nam mệnh) đều có điều kiện riêng, được xét riêng và chưa được đưa ra ở đây; lời trên không làm nhẹ, không thay thế lời nào trong số đó.',
    attributionVi: baseRecord.editorialDefinition.editorial.attributionVi,
    sourceDisclosureVi: baseRecord.editorialDefinition.editorial.sourceDisclosureVi,
  };

  if (!validPublicEditorial(editorial)) {
    throw new Error('Proposed editorial failed validPublicEditorial');
  }
  const proposedPublic = publicContentOf(baseRecord.definition, { editorial });
  if (!validPublicContent(proposedPublic, unitId)) {
    throw new Error('Proposed publicContent failed validPublicContent');
  }
  if (rightsWordingIn(proposedPublic)) {
    throw new Error('Proposed publicContent triggered rightsWordingIn');
  }
  for (const field of EDITORIAL_FIELDS) {
    const values = Array.isArray(editorial[field]) ? editorial[field] : [editorial[field]];
    for (const v of values) {
      if (PRIVATE_PUBLIC_TEXT.test(v)) throw new Error(`PRIVATE_PUBLIC_TEXT matched in ${field}`);
      if (PUBLIC_MARKUP_CONTROL.test(v.replace(/[\t\n\r]/g, ''))) throw new Error(`PUBLIC_MARKUP_CONTROL matched in ${field}`);
      if (/\p{Script=Han}/u.test(v)) throw new Error(`Han script leaked into public field ${field}`);
    }
  }

  const citableSourceIds = baseRecord.definition.lineage.sourceRefs.map((s) => s.id);
  const revisionEntry = {
    starId,
    baseDigest: baseRecord.contentDigest,
    revision: (baseRecord.editorialDefinition.revision?.revision ?? 0) + 1,
    motivatedBy: PP1_REPORT_PATH,
    editorial,
    sentenceMap: EDITORIAL_FIELDS.map((field) => ({
      field,
      sha256: digestOf(editorial[field]),
      sourceIds: [...citableSourceIds].sort(),
    })),
    rationale: 'OD-PP-1 rejection remediation (pp1): disclose J2:349 female clauses (that_sat:09a 入廟加權祿旺夫益子 and that_sat:09b 陷地遇羊火傷克下賤) at full strength with open precedence against J2:361; update exclusionVi so it does not mislead on solo Miếu seats (Dần/Thân/Thìn/Tuất); replace "Theo sách, đây là lời có cả mặt tốt và mặt xấu." with explicit page grading attribution ("Trang xếp lời này...") alongside J2:361 "sầu phùng" framing; polish "ngại gặp" -> "sợ gặp" and "tì thiếp" -> "tì nữ, người hầu".',
  };

  const nextRevisionNum = Math.max(
    0,
    ...Object.keys(realInputs.revisions).map((k) => Number(/REVISIONS-(\d+)\.json$/.exec(k)?.[1] ?? 0)),
  ) + 1;
  const syntheticRevPath = `${V3_LIBRARY.revisionsDir}/REVISIONS-${nextRevisionNum}.json`;
  const syntheticRevDoc = {
    schema: 'b3.v3-editorial-revisions/1',
    libraryId: V3_LIBRARY_ID,
    policy: 'b3-release-policy/3',
    revisions: [revisionEntry],
  };

  const revisedInputs = readV3Inputs(V3_LIBRARY, REPO_ROOT, {
    revisions: {
      ...realInputs.revisions,
      [syntheticRevPath]: `${JSON.stringify(syntheticRevDoc, null, 2)}\n`,
    },
  });
  if (revisedInputs.revisionProblem !== null) {
    throw new Error(`Revised inputs rejected: ${revisedInputs.revisionProblem}`);
  }
  const revisedPacket = JSON.parse(revisedInputs.packet);
  const revisedRecord = revisedPacket.records.find((r) => r.starId === starId);
  if (!revisedRecord || revisedRecord.contentDigest === baseRecord.contentDigest) {
    throw new Error('Revised contentDigest did not change');
  }
  if (revisedRecord.sourceRevision !== baseRecord.sourceRevision) {
    throw new Error('Text revision unexpectedly altered sourceRevision');
  }
  if (!revisedInputs.supersededByRecord.get(starId)?.has(baseRecord.contentDigest)) {
    throw new Error('Superseded base digest not tracked');
  }
  const evalWithoutFreshReview = v3AiReleaseEvaluator.evaluate({ ...revisedInputs, now: Date.now() })
    .records.find((r) => r.starId === starId);
  if (evalWithoutFreshReview?.eligible !== false) {
    throw new Error('Revised unreviewed record must stay WITHHELD');
  }

  // Verify live ENGINE_CAST chart execution using a synthetic in-memory approval of the new digest + real authority capability.
  const synthTexts = aiFixtureTexts(V3_LIBRARY, revisedInputs.packet, { approve: [starId] });
  const { artifact: synthArtifact } = deriveV3Release(synthTexts);
  const synthItem = synthArtifact.candidates.find((c) => c.candidateId === starId);
  if (!synthItem || synthItem.publication !== 'released') {
    throw new Error('Synthetic evaluation failed to stage revised record');
  }
  const authorizedRecord = {
    ...synthItem,
    servedUnder: revisedRecord.editorialDefinition.servedUnder,
  };
  const interp = createV3Interpreter([authorizedRecord], {
    root: REPO_ROOT,
    executorFactory: createPublishedP2Executor,
    capability,
  });

  const witnessSpecs = [
    {
      id: 'positive_female_solo_mieu_thin',
      role: 'POSITIVE_MIEU_SEAT',
      cast: { year: 1978, month: 12, day: 28, hour: 16, gender: -1 },
      expectedAvailability: 'released',
      expectedInterpretations: 1,
      expectedSeatGradeJ2: '入廟 (Thìn, J2:352)',
      note: 'Female solo Thất Sát Mệnh at Thìn (Miếu); served under MDC-D8A/1#D8A-SOLO with full J2:349 disclosure.',
    },
    {
      id: 'positive_female_solo_non_mieu_ngo',
      role: 'POSITIVE_NON_MIEU_SEAT',
      cast: { year: 1972, month: 1, day: 1, hour: 12, gender: -1 },
      expectedAvailability: 'released',
      expectedInterpretations: 1,
      expectedSeatGradeJ2: '旺地 (Ngọ, J2:350 — non-Miếu)',
      note: 'Female solo Thất Sát Mệnh at Ngọ (Vượng, non-Miếu); J2:349 入廟 clause does not fire here.',
    },
    {
      id: 'positive_female_solo_non_mieu_ti',
      role: 'POSITIVE_NON_MIEU_SEAT',
      cast: { year: 1972, month: 7, day: 9, hour: 12, gender: -1 },
      expectedAvailability: 'released',
      expectedInterpretations: 1,
      expectedSeatGradeJ2: '旺地 (Tí, J2:350 — non-Miếu)',
      note: 'Female solo Thất Sát Mệnh at Tí (Vượng, non-Miếu).',
    },
    {
      id: 'negative_male_solo_thin',
      role: 'NEGATIVE_MALE_SEX',
      cast: { year: 1982, month: 9, day: 18, hour: 9, gender: 1 },
      expectedAvailability: 'no_applicable',
      expectedInterpretations: 0,
      expectedSeatGradeJ2: '入廟 (Thìn, male)',
      note: 'Male solo Thất Sát Mệnh fails native_sex:female -> no_applicable.',
    },
    {
      id: 'negative_female_cohost_mao_scope1',
      role: 'COHOST_SCOPE1_UNRESOLVED',
      cast: { year: 1988, month: 12, day: 20, hour: 18, gender: -1 },
      expectedAvailability: 'not_evaluable',
      expectedInterpretations: 0,
      expectedSeatGradeJ2: '旺地 (Mão, Vũ Khúc + Thất Sát)',
      note: 'Female co-hosted Vũ Khúc + Thất Sát Mệnh at Mão is excluded by SCOPE-1 / D8A-SOLO -> not_evaluable (not served).',
    },
  ];

  const liveEngineCastWitnesses = witnessSpecs.map((w) => {
    const nc = normalizedChartCastOf({ ...w.cast, name: '' });
    if (!nc?.chart?.ok) throw new Error(`Chart cast failed for ${w.id}`);
    const menh = nc.chart.palaces.find((p) => p.functionId === 'menh');
    const out = interp.interpret({ ...w.cast, name: '' }, { starId: 'that_sat', palaceId: 'menh' });
    if (out.availability !== w.expectedAvailability || out.interpretations.length !== w.expectedInterpretations) {
      throw new Error(`Witness ${w.id} mismatch: got ${out.availability} (${out.interpretations.length}), expected ${w.expectedAvailability} (${w.expectedInterpretations})`);
    }
    return {
      id: w.id,
      role: w.role,
      cast: w.cast,
      observedMenh: {
        branchId: menh.branchId,
        branchName: menh.branchName,
        stars: menh.stars.map((s) => s.starId),
      },
      expectedSeatGradeJ2: w.expectedSeatGradeJ2,
      runtimeAvailability: out.availability,
      runtimeUndetermined: out.undetermined,
      servedCount: out.interpretations.length,
      note: w.note,
    };
  });

  return {
    schema: 'b3.that-sat-19-revision-prep/1',
    status: 'READY_FOR_REVISIONS_32_STAGING_AND_ISOLATED_AI_REVIEW',
    publication: 'WITHHELD',
    activationAuthorized: false,
    note: 'Inert revision specification for M3:menh:that_sat:19. Does NOT mutate v3-release.v1.json, ai-release-ledger.json, or v3Inputs.js. Coordinator stages REVISIONS-32.json and dispatches a fresh isolated gemini-4-carbon-high editorial reviewer.',
    targetUnit: {
      unitId,
      starId,
      baseDigest: baseRecord.contentDigest,
      baseEditorialVersion: baseRecord.editorialVersion,
      sourceRevision: baseRecord.sourceRevision,
      servedUnder: baseRecord.editorialDefinition.servedUnder,
      commissionedRejection: {
        id: 'PP1-THAT-SAT-MENH-19',
        reportPath: pp1.reportPath,
        reportSha256: pp1.reportSha256,
        reviewedDigest: pp1.reviewedDigest,
      },
    },
    findingsResolved: [
      {
        dimension: 'disputes_and_gaps',
        severity: 'HIGH',
        resolution: 'Discloses J2:349 female clauses (that_sat:09a 女人入廟加權祿，旺夫益子 and that_sat:09b 陷地遇羊火，則以傷克下賤論) neutrally at full strength in relationNoticeVi, notes Miếu seats Dần/Thân/Thìn/Tuất where 09a applies or is unresolved, notes absence of 陷 seat in J2:350-355, and states open precedence between generic verse J2:361 and conditioned prose J2:349.',
      },
      {
        dimension: 'conditional_applicability',
        severity: 'MEDIUM',
        resolution: 'Updates exclusionVi to explain that while J2:361 itself carries no brightness or Tứ Hóa filter, J2:349 in the same section sets Miếu + Quyền/Lộc conditions on solo Miếu seats (Dần/Thân/Thìn/Tuất) for the contrary favourable kin reading and Hãm + Kình/Hỏa for the adverse reading, with precedence left open.',
      },
      {
        dimension: 'unsupported_assertions',
        severity: 'MEDIUM',
        resolution: 'Removes "Theo sách, đây là lời có cả mặt tốt và mặt xấu." and attributes the MIXED polarity classification explicitly to Trang while preserving J2:361 "sầu phùng" (sợ gặp) adverse framing.',
      },
      {
        dimension: 'polarity_preservation / vietnamese_accuracy',
        severity: 'LOW',
        resolution: 'Replaces "ngại gặp" with "sợ gặp" for 愁逢 in paragraphs[0], and "vợ lẽ, tì thiếp" with "làm vợ lẽ, làm tì nữ, người hầu" for 偏房為使婢 in relationNoticeVi.',
      },
    ],
    revisionsEntry: revisionEntry,
    verification: {
      validPublicEditorial: true,
      validPublicContent: true,
      rightsWordingInPublicContent: false,
      privateTokensInPublicContent: false,
      inMemoryRevisionCheck: {
        stagedFilePreview: `${V3_LIBRARY.revisionsDir}/REVISIONS-32.json`,
        revisionProblem: revisedInputs.revisionProblem,
        baseDigest: baseRecord.contentDigest,
        newContentDigest: revisedRecord.contentDigest,
        newEditorialVersion: revisedRecord.editorialVersion,
        sourceRevisionUnchanged: revisedRecord.sourceRevision === baseRecord.sourceRevision,
        supersededBaseTracked: revisedInputs.supersededByRecord.get(starId)?.has(baseRecord.contentDigest) ?? false,
        withheldBeforeFreshReviewReasons: evalWithoutFreshReview.reasons,
      },
      liveEngineCastWitnesses,
    },
  };
}

// ---------------------------------------------------------------------------
// 2. Remaining 13 Unreleased Major-Star Cells Technical Audit & Executable Prep
// ---------------------------------------------------------------------------
function makeP2NodeEntries(condition, exclusion, conventions) {
  const convByPath = new Map(conventions.map((c) => [`${c.side}:${c.path}`, c.id]));
  const out = [];
  function walk(side, nodePath, node, active) {
    if (!node || typeof node !== 'object') return;
    const conv = convByPath.get(`${side}:${nodePath}`);
    const nodeConvs = conv ? [conv] : [];
    const nextActive = conv ? [...active, conv] : active;
    const origin = conv ? 'PROJECT_CONVENTION' : node.op === 'unresolved' ? 'RESEARCH_UNRESOLVED' : 'SOURCE_STATED';
    const entry = { side, path: nodePath, op: node.op, origin, conventions: nodeConvs };
    if (!conv && active.length) entry.withinConventions = active;
    out.push(entry);
    if (Array.isArray(node.items)) {
      node.items.forEach((child, i) => walk(side, `${nodePath}.items[${i}]`, child, nextActive));
    }
    if (node.item) walk(side, `${nodePath}.item`, node.item, nextActive);
  }
  walk('condition', '$', condition, []);
  if (exclusion) walk('exclusion', '$', exclusion, []);
  return out;
}

function buildAnnotatedTree(node, unitId, locatorMeta, conventions, side, nodePath = '$') {
  if (node === null) return null;
  const conv = conventions.find((c) => c.side === side && c.path === nodePath)?.id;
  const origin = conv ? 'PROJECT_CONVENTION' : node.op === 'unresolved' ? 'RESEARCH_UNRESOLVED' : 'SOURCE_STATED';
  const out = {
    ...node,
    origin,
    originRef: { unit: unitId, side, path: nodePath },
    ruleCode: `P2-ENCODING:${side}:${nodePath}`,
    evidence: [locatorMeta],
    conventions: conv ? [conv] : [],
    withinConventions: [],
  };
  if (Array.isArray(node.items)) {
    out.items = node.items.map((child, i) => buildAnnotatedTree(child, unitId, locatorMeta, conventions, side, `${nodePath}.items[${i}]`));
  }
  if (node.item) {
    out.item = buildAnnotatedTree(node.item, unitId, locatorMeta, conventions, side, `${nodePath}.item`);
  }
  if (node.op === 'unresolved') {
    out.operand = {
      operand: node.operand,
      reasonCode: conv ? 'CONVENTION_OPEN' : 'FORMATION_UNDEFINED',
      blocker: 'P2_RESEARCH_GAP',
      additionalReasons: [],
    };
  }
  return out;
}

function validateAndCompileStagedUnit(spec, j2Lines, j2FullSha) {
  const lineText = j2Lines[spec.line - 1];
  if (!lineText || !lineText.includes(spec.clauseFragment ?? spec.clause)) {
    throw new Error(`J2 line ${spec.line} missing clause for ${spec.unitId}`);
  }
  const lfLineSha256 = sha256Lf(lineText);
  const locator = {
    file: J2_PATH,
    startLine: spec.line,
    endLine: spec.line,
    hash: lfLineSha256,
    hashMethod: 'LF_SPAN_SHA256',
  };
  const condition = buildAnnotatedTree(spec.condition, spec.unitId, locator, spec.conventions, 'condition');
  const exclusion = buildAnnotatedTree(spec.exclusion, spec.unitId, locator, spec.conventions, 'exclusion');
  const compiledUnit = {
    schemaVersion: 'b3.interpretation-v3/3',
    unitId: spec.unitId,
    scope: 'STAR_PLACEMENT',
    executionStatus: 'STAGED_NOT_EXECUTABLE',
    calculationLayer: 'NATAL',
    anchors: {
      stars: [
        { starId: spec.starId, role: 'host' },
        ...(spec.cohostStarIds ?? []).map((id) => ({ starId: id, role: 'co_host' })),
      ],
      palace: { functionPalaceId: spec.palace },
    },
    binding: {
      school: null,
      schoolBindingStatus: 'UNSPECIFIED_IN_PACKET',
      sources: [{
        sourceId: 'ziwei-quanshu-iztro-transcription',
        editionId: 'iztro-juan2-2f00e2ab0c80',
        locator,
        role: 'primary',
        witnessFamily: 'ziwei-quanshu-iztro-transcription',
      }],
      witnessIndependence: 'UNKNOWN',
    },
    statement: {
      valence: spec.valence,
      domains: spec.domains,
      sourceStrength: { wording: null, gloss: null },
      timing: 'UNSPECIFIED',
      nature: 'TRADITIONAL_SYMBOLIC',
      editorialRefs: ['chinhtinh-wave12-remediation'],
      clause: spec.clause,
      gloss: spec.gloss,
      kinRole: null,
      notes: spec.notes,
    },
    condition,
    exclusion,
    status: {
      sourceFidelity: 'NOT_REVIEWED',
      editorialRelease: { state: 'WITHHELD' },
      traditionalValidation: 'NONE',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    },
    provenance: {
      packetRef: 'docs/engineering/release-preparation/chinhtinh-wave12-remediation/final-13-technical-remediation.v1.json',
      unitDigest: reviewedDigest({ unitId: spec.unitId, clause: spec.clause, condition: spec.condition, exclusion: spec.exclusion }),
      packetDigest: j2FullSha,
      sourceArchiveId: `archive:${spec.unitId}`,
      encodeStatus: spec.encodeStatus,
      blockers: spec.blockers,
      unresolvedFields: ['binding.school', 'statement.sourceStrength', 'alternativePlan'],
      alternativePlanStatus: 'NOT_IMPLEMENTED',
      dependencyDigest: reviewedDigest(spec.ownerDecisionAlternatives),
    },
  };

  if (!validateInterpretationUnitV3(compiledUnit)) {
    throw new Error(`Schema validation failed for ${spec.unitId}: ${JSON.stringify(validateInterpretationUnitV3.errors)}`);
  }
  return { compiledUnit, lfLineSha256, nodes: makeP2NodeEntries(spec.condition, spec.exclusion, spec.conventions) };
}

function evaluateWitnessChart(castInput, tree, { widenThaiDuongDn = false, simulateOption = false, simulateOperands = null } = {}) {
  const nc = normalizedChartCastOf({ ...castInput, name: '' });
  if (!nc?.chart?.ok) throw new Error(`Chart cast failed: ${JSON.stringify(castInput)}`);
  const prep = prepareV3Chart(nc.chart, {
    engineVersion: 'b3-normalized-natal-v1',
    schoolId: DEFAULT_SCHOOL.id,
    calendarConvention: 'b3-vietnamese-utc7/v1',
    brightnessProfile: null,
    tuHoaTable: 'RUNTIME_ENGINE',
    chuMenhBy: DEFAULT_SCHOOL.chuMenhBy,
    hourBranch: hourBranchIndex(castInput.hour),
    ...calculationIdentityFromProducer(nc.calculationIdentity),
  });
  if (!prep.valid) throw new Error(`prepareV3Chart failed: ${JSON.stringify(prep.errors)}`);

  const profiles = delegatedD1Profiles({
    recordId: 'M3-D1-D6.ai-delegated',
    reviewers: ['a8687825c973c9fd4', 'a25a980a4da3ea07d'],
  });
  const d1Hook = createD1Hook({ profiles, palace: { dn: true } });
  const env = { normalized: nc.chart, natal: nc.chart, chartRef: { hourBranch: hourBranchIndex(castInput.hour) }, inputMissing: false };
  const baseFacts = factsForChart(nc.chart);
  const ctxObj = chartContextOf(nc.chart, prep.handle);

  function evalTree(node, side = 'condition', nodePath = '$') {
    if (!node) return { status: 'NO_MATCH', reasons: [] };
    if (node.op === 'and') {
      const sub = node.items.map((c, i) => evalTree(c, side, `${nodePath}.items[${i}]`));
      if (sub.some((s) => s.status === 'NO_MATCH')) return { status: 'NO_MATCH', reasons: [] };
      const unres = sub.filter((s) => s.status === 'UNRESOLVED');
      if (unres.length) return { status: 'UNRESOLVED', reasons: [...new Set(unres.flatMap((s) => s.reasons))] };
      return { status: 'MATCH', reasons: [] };
    }
    if (node.op === 'or') {
      const sub = node.items.map((c, i) => evalTree(c, side, `${nodePath}.items[${i}]`));
      if (sub.some((s) => s.status === 'MATCH')) return { status: 'MATCH', reasons: [] };
      const unres = sub.filter((s) => s.status === 'UNRESOLVED');
      if (unres.length) return { status: 'UNRESOLVED', reasons: [...new Set(unres.flatMap((s) => s.reasons))] };
      return { status: 'NO_MATCH', reasons: [] };
    }
    if (node.op === 'unresolved') {
      if (simulateOption && (!Array.isArray(simulateOperands) || simulateOperands.includes(node.operand))) {
        return { status: 'MATCH', reasons: [] };
      }
      return { status: 'UNRESOLVED', reasons: [node.operand || 'UNRESOLVED'] };
    }
    if (node.op === 'brightness') {
      if (widenThaiDuongDn && node.star === 'thai_duong') {
        const fakeNode = { ...node, target: 'no_boc' };
        const fakeEnv = {
          ...env,
          normalized: {
            ...nc.chart,
            palaces: nc.chart.palaces.map((p) => (p.functionId === node.target ? { ...p, functionId: 'no_boc' } : p.functionId === 'no_boc' ? { ...p, functionId: '__orig_no_boc' } : p)),
          },
        };
        const r = d1Hook(fakeNode, side, nodePath, fakeEnv);
        return { status: r.status, reasons: r.detail?.reasons ?? [] };
      }
      const r = d1Hook(node, side, nodePath, env);
      return { status: r.status, reasons: r.detail?.reasons ?? [] };
    }
    const lc = makeLeafContext(ctxObj);
    const r = evaluateSemanticCondition(node, baseFacts, lc.ctx);
    return {
      status: r.status,
      reasons: r.unresolved.map((u) => u.reason),
    };
  }

  const cond = evalTree(tree.condition, 'condition', '$');
  const excl = tree.exclusion ? evalTree(tree.exclusion, 'exclusion', '$') : { status: 'NO_MATCH', reasons: [] };
  let overall = 'UNRESOLVED';
  if (cond.status === 'NO_MATCH') overall = 'DOES_NOT_APPLY';
  else if (excl.status === 'MATCH') overall = 'EXCLUDED';
  else if (cond.status === 'MATCH' && excl.status === 'NO_MATCH') overall = 'APPLIES';

  return {
    overall,
    condition: cond,
    exclusion: excl,
    palaceObserved: nc.chart.palaces.find((p) => p.functionId === tree.palace),
  };
}

const sp = (target, starId) => ({ op: 'star_present', target, starId });
const samePal = (target, starIds) => ({ op: 'same_palace', target, starIds });
const bright = (target, star, grades) => ({ op: 'brightness', target, star, grades });
const branchOp = (target, branchIds) => ({ op: 'branch', target, branchIds });
const unres = (operand) => ({ op: 'unresolved', operand });
const SIX_MAL = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
const FOUR_MAL = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];

function buildFinal13Remediation(realInputs) {
  const j2Lf = readLf(J2_PATH);
  const j2Lines = j2Lf.split('\n');
  const j2FullSha = sha256Lf(j2Lf);
  const v3Release = JSON.parse(readLf(V3_RELEASE_PATH));
  const w2Data = JSON.parse(readLf(W2_PATH));

  const releasedMajorCells = new Set();
  const releasedReciprocalHosts = new Map();
  let releasedTotal = 0;
  let withheldTotal = 0;
  for (const c of v3Release.candidates) {
    if (c.publication === 'released') {
      releasedTotal++;
      const uid = Buffer.from(c.candidateId.slice(4), 'base64url').toString('utf8');
      if (MAJOR_STAR_IDS.includes(c.publicContent.starId)) {
        releasedMajorCells.add(`${c.publicContent.palace}:${c.publicContent.starId}`);
      }
      if (c.publicContent.cohostStarIds.length > 0) {
        for (const co of c.publicContent.cohostStarIds) {
          const key = `${c.publicContent.palace}:${co}`;
          releasedReciprocalHosts.set(key, [...(releasedReciprocalHosts.get(key) ?? []), uid]);
        }
      }
    } else {
      withheldTotal++;
    }
  }

  const missingMajorCells = [];
  for (const p of PALACE_IDS) {
    for (const s of MAJOR_STAR_IDS) {
      if (!releasedMajorCells.has(`${p}:${s}`)) missingMajorCells.push(`${p}:${s}`);
    }
  }
  if (releasedMajorCells.size !== 155 || missingMajorCells.length !== 13) {
    throw new Error(`Expected 155 released and 13 missing major cells, got ${releasedMajorCells.size}/${missingMajorCells.length}`);
  }

  // Verify CSI-D-055 in p2Palaces.js at current HEAD.
  const p2PalacesSrc = readLf('backend/src/knowledge/semantics/interpretationV3/p2Palaces.js');
  const csiD055Registered = p2PalacesSrc.includes("'CSI-D-055'") && p2PalacesSrc.includes("'thien_dong:quan_loc'");
  if (!csiD055Registered) {
    throw new Error('Expected CSI-D-055 to be registered in p2Palaces.js');
  }

  // Verify star-specs.json P2:thai_duong:tat_ach:1..3 entries.
  const starSpecs = JSON.parse(readLf('docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json'));
  const tatAchDrafts = ['P2:thai_duong:tat_ach:1', 'P2:thai_duong:tat_ach:2', 'P2:thai_duong:tat_ach:3'].map((id) => {
    const u = starSpecs.units.find((x) => x.unitId === id);
    if (!u) throw new Error(`Missing ${id} in star-specs.json`);
    return { unitId: u.unitId, encodeStatus: u.encodeStatus, blockers: u.blockers, clause: u.clause };
  });

  // Executable WITHHELD successor specs for the 8 non-absent J2 cells.
  const successorSpecs = [
    {
      cell: 'huynh_de:thai_duong',
      decisionGroupId: 'OD-CT13-01',
      unitId: 'P2:thai_duong:huynh_de:1',
      starId: 'thai_duong',
      palace: 'huynh_de',
      cohostStarIds: [],
      line: 556,
      clause: '太陽廟旺三人',
      gloss: 'Thái Dương ở cung Huynh Đệ miếu hoặc vượng: sách ghi có ba anh chị em (bị loại trừ khi hãm địa hoặc gia lục sát).',
      valence: 'FAVOURABLE',
      domains: ['KIN'],
      encodeStatus: 'READY_PENDING_DECISION',
      blockers: ['MDC-P2BR/1#P2-BR-DN'],
      notes: 'Executable WITHHELD successor spec; blocked solely by OD-D1D6-P2-01 Q3 restricting P2-BR-DN to no_boc and tai_bach.',
      condition: {
        op: 'and',
        items: [sp('huynh_de', 'thai_duong'), bright('huynh_de', 'thai_duong', ['M', 'V'])],
      },
      exclusion: {
        op: 'or',
        items: [
          bright('huynh_de', 'thai_duong', ['H']),
          ...SIX_MAL.map((s) => sp('huynh_de', s)),
        ],
      },
      conventions: [],
      ownerDecisionAlternatives: [
        { option: 'A', summary: 'Keep OD-D1D6-P2-01 Q3 restricted to no_boc and tai_bach -> remains DN_GRADE_OPEN (WITHHELD).' },
        { option: 'B', summary: 'Extend MDC-P2BR/1#P2-BR-DN (Tý/Ngọ DN-AGREE/1 + COMBINED) to huynh_de -> unblocks at Ngọ hour on M/V seats; Tý/other hours stay UNRESOLVED.' },
      ],
      witnessScenarios: [
        { id: 'w_ngo_hr_mieu_clean', role: 'POSITIVE_IF_OPTION_B', cast: { year: 1978, month: 1, day: 25, hour: 12, gender: 1 }, widen: true, expected: 'APPLIES' },
        { id: 'w_ngo_hr_current_q3', role: 'UNRESOLVED_UNDER_CURRENT_Q3', cast: { year: 1978, month: 1, day: 25, hour: 12, gender: 1 }, widen: false, expected: 'UNRESOLVED' },
        { id: 'w_non_tyngo_hr', role: 'UNRESOLVED_DN_BOUNDARY_OPEN', cast: { year: 1973, month: 5, day: 11, hour: 4, gender: 1 }, widen: true, expected: 'UNRESOLVED' },
        { id: 'w_suu_ham', role: 'NEGATIVE_OR_EXCLUDED_HAM', cast: { year: 1972, month: 3, day: 6, hour: 0, gender: 1 }, widen: true, expected: 'DOES_NOT_APPLY' },
      ],
    },
    {
      cell: 'tu_tuc:thai_duong',
      decisionGroupId: 'OD-CT13-01',
      unitId: 'P2:thai_duong:tu_tuc:1',
      starId: 'thai_duong',
      palace: 'tu_tuc',
      cohostStarIds: [],
      line: 608,
      clause: '太陽入廟男三女二晚子貴',
      gloss: 'Thái Dương nhập miếu ở cung Tử Tức: sách ghi ba trai hai gái, con muộn quý hiển; vướng quy tắc J2:604 ngày/đêm.',
      valence: 'MIXED',
      domains: ['CHILDREN'],
      encodeStatus: 'READY_PENDING_DECISION',
      blockers: ['MDC-P2BR/1#P2-BR-DN', 'MDC-P2SETS/1#P2-J2-604'],
      notes: 'Double-gated on OPEN:TD-DN-GRADE-P2 and OPEN:J2-604-LEFT / OPEN:SET-OUTSIDE-PALACE (日生最怕太陰臨，夜生最怕太陽照).',
      condition: {
        op: 'and',
        items: [sp('tu_tuc', 'thai_duong'), bright('tu_tuc', 'thai_duong', ['M']), unres('j2_604_luminary_scope')],
      },
      exclusion: {
        op: 'or',
        items: [bright('tu_tuc', 'thai_duong', ['H']), ...SIX_MAL.map((s) => sp('tu_tuc', s))],
      },
      conventions: [],
      ownerDecisionAlternatives: [
        { option: 'A', summary: 'Keep Q3 restricted and J2:604 left operand unresolved -> remains UNRESOLVED / WITHHELD.' },
        { option: 'B_C', summary: 'Extend P2-BR-DN to tu_tuc at Tý/Ngọ + adopt narrow J2:604 day/night & 照 zone contract with OD-INTERP-01 fertility non-certainty guard.' },
      ],
      witnessScenarios: [
        { id: 'w_ngo_hr_thin_clean', role: 'UNRESOLVED_J2_604_OPEN', cast: { year: 1975, month: 1, day: 17, hour: 12, gender: 1 }, widen: true, expected: 'UNRESOLVED' },
        { id: 'w_ngo_hr_mao_malefic', role: 'EXCLUDED_HOA_TINH', cast: { year: 1972, month: 1, day: 6, hour: 12, gender: 1 }, widen: true, expected: 'EXCLUDED' },
        { id: 'w_ty_hr_suu_ham', role: 'NEGATIVE_HAM_DOES_NOT_APPLY', cast: { year: 1972, month: 5, day: 1, hour: 0, gender: 1 }, widen: true, expected: 'DOES_NOT_APPLY' },
        { id: 'w_absent', role: 'NEGATIVE_ABSENT', cast: { year: 1972, month: 1, day: 16, hour: 12, gender: 1 }, widen: true, expected: 'DOES_NOT_APPLY' },
      ],
    },
    {
      cell: 'tat_ach:thai_duong',
      decisionGroupId: 'OD-CT13-01',
      unitId: 'P2:thai_duong:tat_ach:2',
      starId: 'thai_duong',
      palace: 'tat_ach',
      cohostStarIds: [],
      line: 667,
      clause: '陷宮亦主目疾欠光明',
      gloss: 'Thái Dương ở cung hãm tại Tật Ách: cũng chủ bệnh về mắt, thiếu sáng suốt (hình ảnh truyền thống).',
      valence: 'UNFAVOURABLE',
      domains: ['HEALTH'],
      encodeStatus: 'READY_PENDING_DECISION',
      blockers: ['MDC-P2BR/1#P2-BR-DN'],
      notes: 'Uses existing star-specs.json unit P2:thai_duong:tat_ach:2 (P2:thai_duong:tat_ach:1 was rejected in P6; :3 requires D3-HUA-AGREE + punctuation check on W1 v2_f0012).',
      condition: {
        op: 'and',
        items: [sp('tat_ach', 'thai_duong'), bright('tat_ach', 'thai_duong', ['H'])],
      },
      exclusion: null,
      conventions: [],
      ownerDecisionAlternatives: [
        { option: 'A', summary: 'Keep Q3 restricted -> tat_ach:2 stays DN_GRADE_OPEN; tat_ach:1 stays P6-rejected; tat_ach:3 stays blocked on D3-HUA-AGREE.' },
        { option: 'B_C', summary: 'Extend P2-BR-DN to tat_ach at Tý/Ngọ (unblocks tat_ach:2 on Tý night-hour 陷 seats) and/or decide D3-HUA-AGREE + W1 v2_f0012 for tat_ach:3.' },
      ],
      witnessScenarios: [
        { id: 'w_ty_hr_ti_ham', role: 'POSITIVE_IF_OPTION_B', cast: { year: 1973, month: 5, day: 16, hour: 0, gender: 1 }, widen: true, expected: 'APPLIES' },
        { id: 'w_ty_hr_current_q3', role: 'UNRESOLVED_UNDER_CURRENT_Q3', cast: { year: 1973, month: 5, day: 16, hour: 0, gender: 1 }, widen: false, expected: 'UNRESOLVED' },
        { id: 'w_solo_hoi_not_tyngo', role: 'UNRESOLVED_DN_BOUNDARY_OPEN', cast: { year: 1972, month: 3, day: 6, hour: 20, gender: 1 }, widen: true, expected: 'UNRESOLVED' },
        { id: 'w_absent', role: 'NEGATIVE_ABSENT', cast: { year: 1972, month: 1, day: 16, hour: 12, gender: 1 }, widen: true, expected: 'DOES_NOT_APPLY' },
      ],
    },
    {
      cell: 'phu_the:thai_am',
      decisionGroupId: 'OD-CT13-02',
      unitId: 'P2:thai_am:phu_the:1',
      starId: 'thai_am',
      palace: 'phu_the',
      cohostStarIds: ['thien_co'],
      line: 585,
      clause: '天機同美好宜少年',
      gloss: 'Thái Âm đồng cung Thiên Cơ ở cung Phu Thê: tốt đẹp, hợp kết hôn sớm; giữ nhánh loại trừ mở về đuôi Kình Đà Hỏa Linh Không Kiếp Hao Kỵ và sai bản 夫同同 -> 天同同.',
      valence: 'FAVOURABLE',
      domains: ['MARRIAGE'],
      encodeStatus: 'READY_PENDING_DECISION',
      blockers: ['MDC-D3/1#L-10', 'MDC-P2SETS/1#P2-HAO', 'MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-SISHA'],
      notes: 'Executable WITHHELD successor spec; blocked by OPEN:HAOJI-COMPOUND (M3-D3 leftUnresolved), MDC-D3/1#D3-HUA-AGREE, and W1 frame 5-6 visual check for 夫同同 -> 天同同.',
      condition: {
        op: 'and',
        items: [sp('phu_the', 'thai_am'), samePal('phu_the', ['thai_am', 'thien_co'])],
      },
      exclusion: {
        op: 'or',
        items: [
          ...SIX_MAL.map((s) => sp('phu_the', s)),
          sp('phu_the', 'dai_hao'),
          sp('phu_the', 'tieu_hao'),
          unres('haoji_compound_and_d3_hua_agree'),
        ],
      },
      conventions: [],
      ownerDecisionAlternatives: [
        { option: 'A', summary: 'Keep OPEN:HAOJI-COMPOUND unresolved -> phu_the:thai_am stays held (WITHHELD).' },
        { option: 'B', summary: 'Adopt HAOJI-TWO-MEMBER/1 (P2-HAO + L-10 化忌) alongside D3-HUA-AGREE / explicit exclusion preservation + W1 frame 5-6 check disclosing 夫同同 -> 天同同.' },
      ],
      witnessScenarios: [
        { id: 'w_tc_ta_clean_blocked_haoji', role: 'UNRESOLVED_OPEN_HAOJI', cast: { year: 1974, month: 7, day: 9, hour: 16, gender: 1 }, expected: 'UNRESOLVED' },
        { id: 'w_tc_ta_linh_tieu_hao', role: 'EXCLUDED_MALEFIC_HAO', cast: { year: 1973, month: 1, day: 1, hour: 16, gender: 1 }, expected: 'EXCLUDED' },
        { id: 'w_absent', role: 'NEGATIVE_ABSENT', cast: { year: 1972, month: 1, day: 16, hour: 12, gender: 1 }, expected: 'DOES_NOT_APPLY' },
      ],
    },
    {
      cell: 'phu_the:thien_phu',
      decisionGroupId: 'OD-CT13-03',
      unitId: 'P2:thien_phu:phu_the:1',
      starId: 'thien_phu',
      palace: 'phu_the',
      cohostStarIds: [],
      line: 584,
      clause: '天府相生寵愛夫主貴，見羊陀火鈴空劫遲娶免刑，晚娶得諧老',
      gloss: 'Thiên Phủ tại Phu Thê: nhánh 相生 hiện giới hạn ở chi Dần (mộc khắc thổ nên không dương tính); bản in Minh W1 đọc 紫微同諧老 khác bản điện tử 晚娶得諧老 (đều giữ UNRESOLVED chờ W1-R09/R10 & OD-CT13-03).',
      valence: 'MIXED',
      domains: ['MARRIAGE'],
      encodeStatus: 'READY_PENDING_DECISION',
      blockers: ['MDC-P2SETS/1#P2-XIANGSHENG-ZHI', 'MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-SISHA'],
      notes: 'Blocked by OPEN:XIANGSHENG-LEFT (SZ-A′ Dần-only yields 0 positive matches for Earth star Thiên Phủ) and unverified W1-R09/R10 vs B3 conflict (紫微同諧老 is not in derived-juan2.txt:584 and stays gated by w1_r09_r10_ziwei_pair_pending_human_signoff).',
      condition: {
        op: 'and',
        items: [
          sp('phu_the', 'thien_phu'),
          {
            op: 'or',
            items: [
              { op: 'and', items: [branchOp('phu_the', [6, 7]), unres('xiangsheng_outside_yin')] },
              { op: 'and', items: [samePal('phu_the', ['thien_phu', 'tu_vi']), unres('w1_r09_r10_ziwei_pair_pending_human_signoff')] },
            ],
          },
        ],
      },
      exclusion: {
        op: 'or',
        items: SIX_MAL.map((s) => sp('phu_the', s)),
      },
      conventions: [],
      ownerDecisionAlternatives: [
        { option: 'A', summary: 'Keep SZ-A′ restricted to 寅 (Thiên Phủ at 寅 never satisfies 相生; or author W1 紫微同諧老 pair separately after human W1-R09/R10 sign-off).' },
        { option: 'B', summary: 'Adopt OPEN:XIANGSHENG-LEFT non-寅 element generation rule (Tỵ/Ngọ Fire -> Earth) and preserve both W1 紫微同諧老 and B3 晚娶得諧老 visibly.' },
      ],
      witnessScenarios: [
        { id: 'w_dan_tu_vi_thien_phu_default', role: 'UNRESOLVED_PENDING_W1_R09_R10', cast: { year: 1972, month: 3, day: 6, hour: 20, gender: 1 }, expected: 'UNRESOLVED' },
        { id: 'w_dan_tu_vi_thien_phu_if_w1_approved', role: 'POSITIVE_IF_W1_R09_R10_APPROVED', cast: { year: 1972, month: 3, day: 6, hour: 20, gender: 1 }, simulateOption: true, simulateOperands: ['w1_r09_r10_ziwei_pair_pending_human_signoff'], expected: 'APPLIES' },
        { id: 'w_ty_fire_branch_excl_or_unres', role: 'EXCLUDED_MALEFICS_AT_TI', cast: { year: 1972, month: 1, day: 16, hour: 12, gender: 1 }, expected: 'EXCLUDED' },
        { id: 'w_absent', role: 'NEGATIVE_ABSENT', cast: { year: 1972, month: 3, day: 16, hour: 4, gender: 1 }, expected: 'DOES_NOT_APPLY' },
      ],
    },
    {
      cell: 'thien_di:liem_trinh',
      decisionGroupId: 'OD-CT13-04',
      unitId: 'P2:liem_trinh:thien_di:1',
      starId: 'liem_trinh',
      palace: 'thien_di',
      cohostStarIds: [],
      line: 693,
      clause: '廉貞出外通達近貴，在家日少',
      gloss: 'Liêm Trinh ở cung Thiên Di: ra ngoài thông đạt, gần bậc quý, ở nhà ít ngày; giữ nhánh loại trừ mở về Kình Đà và tam phương có hung sát (tử ư ngoại đạo).',
      valence: 'MIXED',
      domains: ['TRAVEL', 'DEATH'],
      encodeStatus: 'READY_PENDING_DECISION',
      blockers: ['MDC-P2SETS/1#P2-KIAN'],
      notes: 'Blocked by OPEN:SET-OUTSIDE-PALACE (三方), OPEN:SHA-UNDEFINED (兇殺), W1 v2_f0015 check, and OD-INTERP-01/02 mortality tail guard for 死於外道.',
      condition: {
        op: 'and',
        items: [sp('thien_di', 'liem_trinh'), unres('sanfang_and_xiongsha_scope')],
      },
      exclusion: {
        op: 'or',
        items: [sp('thien_di', 'kinh_duong'), sp('thien_di', 'da_la'), unres('sanfang_xiongsha_tail')],
      },
      conventions: [],
      ownerDecisionAlternatives: [
        { option: 'A', summary: 'Keep 兇殺 & 三方 permanently UNRESOLVED -> thien_di:liem_trinh stays held.' },
        { option: 'B_C', summary: 'Define closed P2-SANFANG (host +/- 4 trine) + conservative 兇殺 union + mandatory OD-INTERP-01 anti-fatalism disclaimer beside 死於外道 after W1 v2_f0015 inspection.' },
      ],
      witnessScenarios: [
        { id: 'w_solo_than', role: 'UNRESOLVED_SANFANG_XIONGSHA', cast: { year: 1972, month: 3, day: 6, hour: 0, gender: 1 }, expected: 'UNRESOLVED' },
        { id: 'w_da_la_tuat', role: 'EXCLUDED_DALA', cast: { year: 1972, month: 3, day: 1, hour: 20, gender: 1 }, expected: 'EXCLUDED' },
        { id: 'w_absent', role: 'NEGATIVE_ABSENT', cast: { year: 1972, month: 1, day: 26, hour: 12, gender: 1 }, expected: 'DOES_NOT_APPLY' },
      ],
    },
    {
      cell: 'quan_loc:thien_dong',
      decisionGroupId: 'OD-CT13-05',
      unitId: 'P2:thien_dong:quan_loc:1',
      starId: 'thien_dong',
      palace: 'quan_loc',
      cohostStarIds: [],
      line: 743,
      clause: '天同入廟文武皆宜，無羊陀火鈴吉',
      gloss: 'Thiên Đồng nhập miếu ở Quan Lộc, không Kình Đà Hỏa Linh: văn võ đều hợp, tốt lành (bản W1 v2_f0019 sửa chỗ chép lẫn B3, CSI-D-055 đã có trong p2Palaces.js; giữ UNRESOLVED chờ HQ-01 và OD-CT13-05).',
      valence: 'FAVOURABLE',
      domains: ['VOCATION', 'STATUS'],
      encodeStatus: 'READY_PENDING_DECISION',
      blockers: ['MDC-P2BR/1#P2-BR', 'MDC-P2SETS/1#P2-SISHA'],
      notes: 'CSI-D-055 is ALREADY allowlisted in p2Palaces.js at 52093ddc; fails closed to UNRESOLVED until HQ-01 human paleographic sign-off (expertVerified: false) + OD-CT13-05 Option A + independent AI review.',
      condition: {
        op: 'and',
        items: [
          sp('quan_loc', 'thien_dong'),
          bright('quan_loc', 'thien_dong', ['M']),
          unres('hq01_w1_v2_f0019_and_od_ct13_05'),
        ],
      },
      exclusion: {
        op: 'or',
        items: [bright('quan_loc', 'thien_dong', ['H']), ...FOUR_MAL.map((s) => sp('quan_loc', s))],
      },
      conventions: [],
      ownerDecisionAlternatives: [
        { option: 'A', summary: 'After HQ-01 human sign-off on v2_f0019.jpg, adopt W1 repair reading (CSI-D-055 already allowlisted in p2Palaces.js) with full B3 variant disclosure and 陷宮胥吏論 tail.' },
        { option: 'B', summary: 'Stay strictly bounded to B3 derived-juan2.txt -> cell remains SOURCE_LIMITED.' },
      ],
      witnessScenarios: [
        { id: 'w_mieu_hoi_clean_default', role: 'UNRESOLVED_PENDING_HQ01_AND_OPT_A', cast: { year: 1972, month: 3, day: 21, hour: 16, gender: 1 }, expected: 'UNRESOLVED' },
        { id: 'w_mieu_hoi_clean_if_hq01_opt_a', role: 'POSITIVE_IF_HQ01_AND_OPT_A', cast: { year: 1972, month: 3, day: 21, hour: 16, gender: 1 }, simulateOption: true, simulateOperands: ['hq01_w1_v2_f0019_and_od_ct13_05'], expected: 'APPLIES' },
        { id: 'w_ham_ngo', role: 'NEGATIVE_HAM_DOES_NOT_APPLY', cast: { year: 1974, month: 3, day: 26, hour: 4, gender: 1 }, expected: 'DOES_NOT_APPLY' },
        { id: 'w_absent', role: 'NEGATIVE_ABSENT', cast: { year: 1972, month: 1, day: 16, hour: 12, gender: 1 }, expected: 'DOES_NOT_APPLY' },
      ],
    },
    {
      cell: 'thien_di:thien_phu',
      decisionGroupId: 'OD-CT13-05',
      unitId: 'P2:thien_phu:thien_di:1',
      starId: 'thien_phu',
      palace: 'thien_di',
      cohostStarIds: [],
      line: 694,
      clause: '天府出外遇貴人扶，持同紫微發福',
      gloss: 'Thiên Phủ ở Thiên Di (theo bản W1 v2_f0015 và 4 câu kiểm chứng J2): ra ngoài gặp quý nhân phù trì (đồng cung Tử Vi phát phúc; giữ UNRESOLVED chờ W1-J4-THIENDI-HUYNHDE và OD-TEXT-J2-694-FUCHI).',
      valence: 'FAVOURABLE',
      domains: ['TRAVEL', 'PATRONS', 'FORTUNE'],
      encodeStatus: 'READY_PENDING_DECISION',
      blockers: ['OD-CT13-05:W1-J4-THIENDI-HUYNHDE', 'OD-TEXT-J2-694-FUCHI'],
      notes: 'Zero domain operand blockers; fails closed to UNRESOLVED until W1-J4-THIENDI-HUYNHDE human sign-off (expertVerified: false) + OD-TEXT-J2-694-FUCHI punctuation repair (扶，持 -> 扶持) + co-host scope (同紫微, 廉貞武曲) + independent AI review.',
      condition: {
        op: 'and',
        items: [
          sp('thien_di', 'thien_phu'),
          unres('od_ct13_05_w1_v2_f0015_fuchi'),
        ],
      },
      exclusion: null,
      conventions: [],
      ownerDecisionAlternatives: [
        { option: 'A', summary: 'After W1-J4-THIENDI-HUYNHDE sign-off on v2_f0015.jpg, adopt OD-TEXT-J2-694-FUCHI separating 貴人扶持 and 同紫微發福 while disclosing B3 comma variant.' },
        { option: 'B', summary: 'Stay strictly bounded to B3 comma 扶，持 -> cell remains SOURCE_LIMITED.' },
      ],
      witnessScenarios: [
        { id: 'w_solo_suu_default', role: 'UNRESOLVED_PENDING_HW_AND_OPT_A', cast: { year: 1972, month: 1, day: 26, hour: 12, gender: 1 }, expected: 'UNRESOLVED' },
        { id: 'w_solo_suu_if_hw_opt_a', role: 'POSITIVE_IF_HW_AND_OPT_A', cast: { year: 1972, month: 1, day: 26, hour: 12, gender: 1 }, simulateOption: true, simulateOperands: ['od_ct13_05_w1_v2_f0015_fuchi'], expected: 'APPLIES' },
        { id: 'w_cohost_tu_vi_than_default', role: 'UNRESOLVED_PENDING_HW_AND_OPT_A_COHOST', cast: { year: 1972, month: 5, day: 1, hour: 4, gender: 1 }, expected: 'UNRESOLVED' },
        { id: 'w_absent', role: 'NEGATIVE_ABSENT', cast: { year: 1972, month: 3, day: 6, hour: 0, gender: 1 }, expected: 'DOES_NOT_APPLY' },
      ],
    },
  ];

  const compiledNonAbsent = successorSpecs.map((spec) => {
    const { compiledUnit, lfLineSha256, nodes } = validateAndCompileStagedUnit(spec, j2Lines, j2FullSha);
    const witnessResults = spec.witnessScenarios.map((ws) => {
      const ev = evaluateWitnessChart(ws.cast, spec, {
        widenThaiDuongDn: ws.widen === true,
        simulateOption: ws.simulateOption === true,
        simulateOperands: ws.simulateOperands ?? null,
      });
      if (ev.overall !== ws.expected) {
        throw new Error(`Witness ${spec.unitId}/${ws.id} failed: got ${ev.overall}, expected ${ws.expected}`);
      }
      return {
        id: ws.id,
        role: ws.role,
        simulated: Boolean(ws.widen || ws.simulateOption),
        cast: ws.cast,
        observedPalace: {
          palace: ev.palaceObserved.functionId,
          branchId: ev.palaceObserved.branchId,
          branchName: ev.palaceObserved.branchName,
          stars: ev.palaceObserved.stars.map((s) => s.starId),
        },
        conditionStatus: ev.condition.status,
        conditionReasons: ev.condition.reasons,
        exclusionStatus: ev.exclusion.status,
        exclusionReasons: ev.exclusion.reasons,
        overallResult: ev.overall,
      };
    });
    return {
      cell: spec.cell,
      decisionGroupId: spec.decisionGroupId,
      unitId: spec.unitId,
      publication: 'WITHHELD',
      technicalStatus: 'EXECUTABLE_WITHHELD_SUCCESSOR_VALIDATED',
      publicationReadiness: 'BLOCKED_PENDING_OWNER_AND_OR_HUMAN_GATE',
      j2Locator: { path: J2_PATH, line: spec.line, lfLineSha256, clause: spec.clause },
      activeAuthorityAudit: {
        p2BrDnPalaces: [...P2BR_DN_PALACES],
        csiD055InP2Palaces: spec.cell === 'quan_loc:thien_dong' ? csiD055Registered : null,
        existingStarSpecsDrafts: spec.cell === 'tat_ach:thai_duong' ? tatAchDrafts : null,
      },
      ownerDecisionAlternatives: spec.ownerDecisionAlternatives,
      stagedUnitAst: {
        unitId: spec.unitId,
        starId: spec.starId,
        palace: spec.palace,
        cohostStarIds: spec.cohostStarIds,
        encodeStatus: spec.encodeStatus,
        blockers: spec.blockers,
        condition: spec.condition,
        exclusion: spec.exclusion,
        nodes,
      },
      schemaValidation: {
        schema: 'urn:b3:interpretation-v3:interpretation-unit:3',
        valid: true,
        compiledUnitDigest: reviewedDigest(compiledUnit),
      },
      witnessResults,
    };
  });

  // Audit the 5 own-entry-absent cells (OD-CT13-06).
  const absentSpecs = [
    {
      cell: 'tai_bach:that_sat',
      reciprocalLines: [635, 639, 642],
      juan1Lead: null,
      soloWitness: { year: 1972, month: 1, day: 5, hour: 16, gender: 1 },
      cohostWitness: { year: 1972, month: 3, day: 16, hour: 4, gender: 1 },
    },
    {
      cell: 'phuc_duc:thien_luong',
      reciprocalLines: [791, 792, 796],
      juan1Lead: null,
      soloWitness: { year: 1972, month: 1, day: 17, hour: 16, gender: 1 },
      cohostWitness: { year: 1972, month: 3, day: 1, hour: 0, gender: 1 },
    },
    {
      cell: 'dien_trach:that_sat',
      reciprocalLines: [770, 772],
      juan1Lead: 'docs/knowledge/research/knowledge-first-batch-12/qa-that_sat-excerpt.txt#L3',
      soloWitness: { year: 1972, month: 1, day: 17, hour: 16, gender: 1 },
      cohostWitness: { year: 1973, month: 1, day: 1, hour: 16, gender: 1 },
    },
    {
      cell: 'tat_ach:tham_lang',
      reciprocalLines: [668, 670],
      juan1Lead: 'docs/knowledge/research/knowledge-first-batch-11/qa-tham_lang-excerpt.txt#L3',
      soloWitness: { year: 1972, month: 1, day: 17, hour: 12, gender: 1 },
      cohostWitness: { year: 1973, month: 9, day: 26, hour: 0, gender: 1 },
    },
    {
      cell: 'tat_ach:thien_luong',
      reciprocalLines: [666, 669],
      juan1Lead: 'docs/engineering/release-preparation/thien-luong-tat-ach-j1/README.md',
      soloWitness: { year: 1972, month: 1, day: 5, hour: 16, gender: 1 },
      cohostWitness: { year: 1972, month: 7, day: 11, hour: 8, gender: 1 },
    },
  ];

  const absentAudits = absentSpecs.map((a) => {
    const [palace, star] = a.cell.split(':');
    const soloNc = normalizedChartCastOf({ ...a.soloWitness, name: '' });
    const coNc = normalizedChartCastOf({ ...a.cohostWitness, name: '' });
    const soloPal = soloNc.chart.palaces.find((p) => p.functionId === palace);
    const coPal = coNc.chart.palaces.find((p) => p.functionId === palace);
    if (!soloPal?.stars.some((s) => s.starId === star) || !coPal?.stars.some((s) => s.starId === star)) {
      throw new Error(`Absent witness verification failed for ${a.cell}`);
    }
    const releasedOnHosts = releasedReciprocalHosts.get(a.cell) ?? [];
    return {
      cell: a.cell,
      decisionGroupId: 'OD-CT13-06',
      publication: 'WITHHELD',
      technicalStatus: 'VERIFIED_NO_J2_OR_W1_J4_OWN_ENTRY',
      publicationReadiness: 'NEUTRAL_UNAVAILABLE_UNDER_OD_UX_01',
      releasedReciprocalUnitsOnHostStars: releasedOnHosts,
      reciprocalJ2References: a.reciprocalLines.map((ln) => ({
        line: ln,
        lfLineSha256: sha256Lf(j2Lines[ln - 1]),
        verbatim: j2Lines[ln - 1],
      })),
      juan1Lead: a.juan1Lead,
      ownerDecisionAlternatives: [
        { option: 'A (Recommended)', summary: 'Retain OD-UX-01 neutral-unavailable (0 own-entries in J2/W1 卷之四); reciprocal host readings remain served on partner host stars.' },
        { option: 'B', summary: a.juan1Lead ? `Open 卷一 Q&A contract + W1 卷一 folio check for ${a.juan1Lead}.` : 'No J1 Q&A own-entry lead exists in committed corpus.' },
      ],
      witnessChecks: {
        soloChart: { cast: a.soloWitness, branchName: soloPal.branchName, stars: soloPal.stars.map((s) => s.starId) },
        cohostChart: { cast: a.cohostWitness, branchName: coPal.branchName, stars: coPal.stars.map((s) => s.starId) },
      },
    };
  });

  // Verify exact 13-cell disjointness & completeness.
  const all13 = [...compiledNonAbsent.map((x) => x.cell), ...absentAudits.map((x) => x.cell)].sort();
  if (JSON.stringify(all13) !== JSON.stringify([...missingMajorCells].sort())) {
    throw new Error('Remediated cells do not match exact 13 missing major cells');
  }

  return {
    schema: 'b3.chinhtinh-final-13-technical-remediation/1',
    status: 'TECHNICAL_AUDIT_COMPLETE_PUBLICATION_WITHHELD',
    activationAuthorized: false,
    note: 'Strictly separates technical verification from publication readiness. Never invents Owner rulings or forces 168/168.',
    currentHeadAudit: {
      v3TotalCandidates: v3Release.candidates.length,
      v3ReleasedUnits: releasedTotal,
      v3WithheldUnits: withheldTotal,
      majorReleasedCells: releasedMajorCells.size,
      majorUnreleasedCells: missingMajorCells.length,
      missingMajorCells,
      csiD055RegisteredInP2Palaces: csiD055Registered,
      reciprocalHostUnitsReleasedForAbsent5: Object.fromEntries(absentSpecs.map((a) => [a.cell, releasedReciprocalHosts.get(a.cell) ?? []])),
      totalReciprocalJ2LinesOnAbsent5: 12,
      totalReleasedReciprocalLinesOnAbsent5: 6,
    },
    j2PinSha256: j2FullSha,
    w2ProfileSha256: sha256Lf(readLf(W2_PATH)),
    nonAbsentTechnicalSuccessors: compiledNonAbsent,
    absentOwnEntryCells: absentAudits,
  };
}

// ---------------------------------------------------------------------------
// CLI Runner
// ---------------------------------------------------------------------------
const args = new Set(process.argv.slice(2));
const mode = args.has('--write') ? 'write' : args.has('--check') ? 'check' : null;
if (!mode) {
  console.error('Usage: node build-and-verify.mjs --write | --check');
  process.exit(2);
}

const realInputs = readV3Inputs(V3_LIBRARY, REPO_ROOT);
if (realInputs.revisionProblem) {
  throw new Error(`Repo V3 inputs have revisionProblem: ${realInputs.revisionProblem}`);
}
const capability = loadPublishedDomainAuthority(REPO_ROOT);
if (!capability) {
  throw new Error('Failed to load active AUTHORITY_V2 capability');
}

const thatSat19 = buildThatSat19Prep(realInputs, capability);
const final13 = buildFinal13Remediation(realInputs);

const thatSatJson = `${JSON.stringify(thatSat19, null, 2)}\n`;
const final13Json = `${JSON.stringify(final13, null, 2)}\n`;

if (mode === 'write') {
  fs.writeFileSync(OUT_THAT_SAT, thatSatJson, 'utf8');
  fs.writeFileSync(OUT_FINAL_13, final13Json, 'utf8');
  console.log(JSON.stringify({
    mode: 'write',
    thatSat19Sha256: sha256Lf(thatSatJson),
    final13Sha256: sha256Lf(final13Json),
    nonAbsentSuccessors: final13.nonAbsentTechnicalSuccessors.length,
    absentCells: final13.absentOwnEntryCells.length,
  }, null, 2));
} else {
  const onDisk1 = fs.existsSync(OUT_THAT_SAT) ? readLf(path.relative(REPO_ROOT, OUT_THAT_SAT)) : null;
  const onDisk2 = fs.existsSync(OUT_FINAL_13) ? readLf(path.relative(REPO_ROOT, OUT_FINAL_13)) : null;
  if (onDisk1 !== thatSatJson || onDisk2 !== final13Json) {
    console.error('Generated artifacts are missing or stale; re-run with --write');
    process.exit(1);
  }
  console.log(JSON.stringify({
    mode: 'check',
    status: 'UP_TO_DATE',
    thatSat19Sha256: sha256Lf(thatSatJson),
    final13Sha256: sha256Lf(final13Json),
  }, null, 2));
}
