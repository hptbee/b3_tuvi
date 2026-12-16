// Additive INERT/WITHHELD preparation and readiness verification for EXP-4 supporting-star units.
// Not wired into v3Inputs.js, v3Execution.js, or v3Runtime.js until independent Carbon editorial review
// and explicit release-promotion PR; keeps live v3-release.v1.json strictly 0-delta.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { compileP2Placement, TOAN_THU_J2_SOURCE, supportingExp4Family } from './p2Encoding.js';
import { prepareV3P2Unit } from './p2Preparation.js';
import { reviewedDigest } from './reviewedPacket.js';
import { evaluateV3BatchUnderDomainContracts } from './domainContractBatch.js';
import { prepareV3Chart } from './applicability.js';
import { canonicalJson, sha256Hex, PROVENANCE_NOTE_VI } from '../../stars/starContent.js';
import { personalPredictionHits } from '../personalPrediction.js';

export const EXP4_COHORT_ID = 'supporting-toan-thu-explicit-exp4-context-1';
export const EXP4_COHORT_PATH = 'docs/engineering/release-preparation/supporting-toan-thu-explicit-exp4-context-1/explicit-exp4.authored.json';
export const EXP4_UNITS_PATH = 'docs/knowledge/research/v3-p2-supporting-toan-thu-explicit-exp4/explicit-exp4-units.json';
export const EXP4_PINS_PATH = 'backend/src/knowledge/semantics/interpretationV3/supporting-toan-thu-explicit-exp4-context-registry-pins.v1.json';
export const EXP4_PACKET_PATH = 'docs/engineering/release-preparation/supporting-toan-thu-explicit-exp4-context-1/exp4-review-packet.v1.json';

export const EXP4_UNIT_IDS = Object.freeze([
  'P2:huu_bat:menh:2',
  'P2:huu_bat:menh:3',
  'P2:ta_phu:no_boc:2'
]);

export const EXP4_CELL_SPECS = Object.freeze({
  'P2:huu_bat:menh:2': Object.freeze({
    starId: 'huu_bat',
    palace: 'menh',
    line: 430,
    endLine: 430,
    context: Object.freeze([427, 434]),
    cohostStarIds: Object.freeze([]),
    valence: 'FAVOURABLE',
    supersedesDerivedUnitId: 'P2:huu_bat:menh:1'
  }),
  'P2:huu_bat:menh:3': Object.freeze({
    starId: 'huu_bat',
    palace: 'menh',
    line: 431,
    endLine: 431,
    context: Object.freeze([427, 434]),
    cohostStarIds: Object.freeze([]),
    valence: 'MIXED',
    supersedesDerivedUnitId: 'P2:huu_bat:menh:1'
  }),
  'P2:ta_phu:no_boc:2': Object.freeze({
    starId: 'ta_phu',
    palace: 'no_boc',
    line: 729,
    endLine: 729,
    context: Object.freeze([712, 736]),
    cohostStarIds: Object.freeze([]),
    valence: 'UNFAVOURABLE',
    supersedesDerivedUnitId: 'P2:ta_phu:no_boc:1'
  })
});

export const EXPLICIT_EXP4_SPLIT_CELL_SIBLING_GROUPS = Object.freeze([
  Object.freeze(['P2:huu_bat:menh:2', 'P2:huu_bat:menh:3'])
]);

export const EXP4_PUBLIC_IDENTITIES = Object.freeze({
  'P2:huu_bat:menh:2': Object.freeze(['huu_bat', 'menh', Object.freeze([]), 'favourable']),
  'P2:huu_bat:menh:3': Object.freeze(['huu_bat', 'menh', Object.freeze([]), 'mixed']),
  'P2:ta_phu:no_boc:2': Object.freeze(['ta_phu', 'no_boc', Object.freeze([]), 'unfavourable'])
});

export const EXP4_REQUIRED_DECISION_KEYS = Object.freeze([
  'MDC-SUPCTX-S4/1#PRE553-MENH',
  'MDC-COSTAR/1#OD-COSTAR-PAIRING-01',
  'MDC-COSTAR/1#OD-SUP-VERB-HAO-01',
  'MDC-D3/1#L-10',
  'MDC-P2-HAO/1#OD-P2-HAO-01',
  'MDC-P2-HAO/1#GATE-P2-HAO-IDENTITY-05',
  'MDC-SUPCTX/1#SUP-EX1',
  'MDC-SUPCTX/1#SUP-ZONE',
  'MDC-SUPSET/1#SUP-JI'
]);

const EXP4_EDITORIAL_FIELDS = Object.freeze([
  'paragraphs',
  'conditionVi',
  'exclusionVi',
  'cautionVi',
  'detailVi',
  'relationNoticeVi',
  'attributionVi',
  'sourceDisclosureVi'
]);

const HAN_RE = /\p{Script=Han}/u;
const INTERNAL_ID_RE = /\b(?:MDC-[A-Z0-9-]+|SUP-[A-Z0-9-]+|P2-[A-Z0-9-]+|OD-[A-Z0-9-]+|PRE553|J2:|L-10|HAO-B|JI-B|SZ-[AB])\b/;
const PUBLIC_MARKUP_CONTROL = /[<>`]|\*\*|\]\(|[\p{Cf}\u2028\u2029\p{Cc}]/u;
const PRIVATE_PUBLIC_TEXT = /(?:(?:P[1-7]:|P2M3:|P2S:|M3:|P3-[IF]-|P5-[CG]-|FD-P3-[A-Z0-9-]+|FD-V[0-9]+|W3-PURE-|RF-P1-|P3C-[A-Z0-9-]+|combo_[0-9]+|definitionDigestV1|passageDigest|REL-R-|CSI-(?:v[0-9]*|D-)[A-Za-z0-9_-]*|CLM-[A-Za-z0-9_.-]+|DE-P[0-9]+-[0-9]+|B3-[A-Z]+-v[0-9]+-[0-9]+|MDC-(?!(?:P2SETS|D3|P2BR)\/1(?![A-Za-z0-9_/#-]|[.:][0-9A-Za-z]))[A-Z0-9-]+\/[0-9]+|v3u-)|\bai-reviews\b|\bfile:|\b(?:backend|frontend|scripts|docs|src|test|tests|deploy|node_modules)[\\/]|(?:^|[\s("'“‘[{=:;])(?:\.(?:b3|git|github|agents|cursor)[\\/]|\.{1,2}[\\/]|~[\\/]|[A-Za-z]:[\\/]|[\\/]{1,2})[^\s"'“”‘’<>]+)/iu;
const PUBLIC_RIGHTS_WORDING = /quyền sử dụng|bản quyền|quyền tác giả|giấy phép|\b(?:rights?|copyright|licen[cs]e)\b/iu;
const ADVERSE_TRINE_STARS = new Set(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']);
const DERIVED_DECISION_KEYS = new Set(['MDC-LEVELC/1#OD-SUP-DERIVED-01', 'MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01']);

const semanticUnit = (u) =>
  Object.fromEntries(Object.entries(u).filter(([k]) => !['expected', 'witnesses', 'coverage'].includes(k)));

const lfText = (absPath) => fs.readFileSync(absPath, 'utf8').replace(/\r\n/g, '\n');
const shaUtf8 = (text) => createHash('sha256').update(text, 'utf8').digest('hex');
const digestOf = (value) => sha256Hex(canonicalJson(value));
const tokenOf = (unitId) => 'v3u-' + Buffer.from(unitId, 'utf8').toString('base64url');

function exactKeys(obj, expected) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
  const keys = Object.keys(obj);
  return keys.length === expected.length && expected.every((k, i) => keys[i] === k);
}

const EXP4_DECISION_RECORD_PATHS = Object.freeze({
  'MDC-D3/1#L-10': 'docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json',
  'MDC-P2-HAO/1#OD-P2-HAO-01': 'docs/planning/adoption/v2/P2-HAO.ai-delegated.v2.json',
  'MDC-P2-HAO/1#GATE-P2-HAO-IDENTITY-05': 'docs/planning/adoption/v2/P2-HAO.ai-delegated.v2.json',
  'MDC-COSTAR/1#OD-COSTAR-PAIRING-01': 'docs/planning/adoption/v2/SUP-COSTAR.ai-delegated.v2.json',
  'MDC-COSTAR/1#OD-SUP-VERB-HAO-01': 'docs/planning/adoption/v2/SUP-COSTAR.ai-delegated.v2.json',
  'MDC-SUPCTX/1#SUP-EX1': 'docs/planning/adoption/v2/SUPCTX.adoption.v2.json',
  'MDC-SUPCTX/1#SUP-ZONE': 'docs/planning/adoption/v2/SUPCTX.adoption.v2.json',
  'MDC-SUPCTX-S4/1#PRE553-MENH': 'docs/planning/adoption/v2/SUPCTX-S4.ai-delegated.v2.json',
  'MDC-SUPSET/1#SUP-JI': 'docs/planning/adoption/v2/SUPSET.adoption.v2.json'
});

function decisionRecordPathForKey(key) {
  const pathRef = EXP4_DECISION_RECORD_PATHS[key];
  if (!pathRef) throw new Error(`EXP4_UNKNOWN_DECISION_KEY:${key}`);
  return pathRef;
}

export function splitCellSiblingsOfExp4(unitId) {
  return EXPLICIT_EXP4_SPLIT_CELL_SIBLING_GROUPS.find((g) => g.includes(unitId)) ?? null;
}

export function findExp4TrineDisclosureOffenders(units) {
  const offenders = [];
  const walkHostAdverse = (node, functionPalaceId) => {
    if (!node || typeof node !== 'object') return false;
    if (node.op === 'star_present' && node.target === functionPalaceId && ADVERSE_TRINE_STARS.has(node.starId)) {
      return true;
    }
    if (Array.isArray(node.items)) return node.items.some((item) => walkHostAdverse(item, functionPalaceId));
    if (node.item) return walkHostAdverse(node.item, functionPalaceId);
    return false;
  };
  const hasTamPhuongTuChinhAdverse = (node) => {
    if (!node || typeof node !== 'object') return false;
    if (node.op === 'tam_phuong_tu_chinh' && Array.isArray(node.starIds) && node.starIds.some((s) => ADVERSE_TRINE_STARS.has(s))) {
      return true;
    }
    if (Array.isArray(node.items)) return node.items.some(hasTamPhuongTuChinhAdverse);
    if (node.item) return hasTamPhuongTuChinhAdverse(node.item);
    return false;
  };
  for (const unit of units) {
    const pal = unit.palace;
    const condHit = walkHostAdverse(unit.condition, pal) && !hasTamPhuongTuChinhAdverse(unit.condition);
    const exclHit = walkHostAdverse(unit.exclusion, pal) && !hasTamPhuongTuChinhAdverse(unit.exclusion);
    if (condHit || exclHit) offenders.push(unit.unitId);
  }
  return offenders;
}

export function verifyExp4EditorialHygiene(candidate, record) {
  const ed = candidate.editorial;
  if (!exactKeys(ed, EXP4_EDITORIAL_FIELDS) || !Array.isArray(ed.paragraphs) || !ed.paragraphs.length || ed.paragraphs.length > 8) {
    throw new Error(`EXP4_PUBLIC_EDITORIAL_SHAPE:${candidate.unitId}`);
  }
  const allTexts = [
    ...ed.paragraphs,
    ed.conditionVi,
    ed.exclusionVi,
    ed.cautionVi,
    ed.detailVi,
    ed.relationNoticeVi,
    ed.attributionVi,
    ed.sourceDisclosureVi
  ];
  for (const s of allTexts) {
    if (typeof s !== 'string' || !s.trim() || s.length > 4000) throw new Error(`EXP4_PUBLIC_EDITORIAL_BOUNDS:${candidate.unitId}`);
    if (HAN_RE.test(s)) throw new Error(`EXP4_PUBLIC_HAN_LEAK:${candidate.unitId}`);
    if (INTERNAL_ID_RE.test(s)) throw new Error(`EXP4_PUBLIC_INTERNAL_ID_LEAK:${candidate.unitId}`);
    if (PRIVATE_PUBLIC_TEXT.test(s)) throw new Error(`EXP4_PRIVATE_PUBLIC_TEXT:${candidate.unitId}`);
    if (PUBLIC_MARKUP_CONTROL.test(s.replace(/[\t\n\r]/g, ''))) throw new Error(`EXP4_PUBLIC_MARKUP_CONTROL:${candidate.unitId}`);
    if (PUBLIC_RIGHTS_WORDING.test(s.normalize('NFC'))) throw new Error(`EXP4_PUBLIC_RIGHTS_WORDING:${candidate.unitId}`);
    if (personalPredictionHits(s).length) throw new Error(`EXP4_RULE_G_PREDICTION:${candidate.unitId}`);
  }
  if (record) {
    const pub = record.publicContent;
    const expectedId = EXP4_PUBLIC_IDENTITIES[candidate.unitId];
    if (!expectedId || pub.starId !== expectedId[0] || pub.palace !== expectedId[1] ||
        JSON.stringify(pub.cohostStarIds) !== JSON.stringify([...expectedId[2]]) || pub.polarity !== expectedId[3]) {
      throw new Error(`EXP4_PUBLIC_IDENTITY_MISMATCH:${candidate.unitId}`);
    }
  }
}

export function deriveExp4PreparedRecords(repoRoot) {
  const readRel = (rel) => lfText(path.join(repoRoot, rel));
  const pins = JSON.parse(readRel(EXP4_PINS_PATH));
  const unitsText = readRel(EXP4_UNITS_PATH);
  const cohortText = readRel(EXP4_COHORT_PATH);
  const unitsFileSha256 = shaUtf8(unitsText);
  const cohortFileSha256 = shaUtf8(cohortText);

  if (pins.files?.[EXP4_UNITS_PATH] !== unitsFileSha256) throw new Error('EXP4_PINS_UNITS_SHA_MISMATCH');
  const family = pins.families?.[0];
  if (!family || family.id !== 'supporting-toan-thu-j2-explicit-exp4' || family.sourceKind !== 'TOAN_THU_J2') {
    throw new Error('EXP4_PINS_FAMILY_INVALID');
  }

  const pkt = JSON.parse(unitsText);
  const cohort = JSON.parse(cohortText);
  if (cohort.schema !== 'b3.v3-wave-editorial-candidates/2' || cohort.cohortId !== EXP4_COHORT_ID) {
    throw new Error('EXP4_COHORT_SCHEMA_INVALID');
  }
  if (cohort.author?.registeredEditorialReview !== false) {
    throw new Error('EXP4_AUTHOR_MUST_NOT_BE_REVIEWED');
  }
  if (cohort.unitsRef?.path !== EXP4_UNITS_PATH || cohort.unitsRef?.sha256 !== unitsFileSha256) {
    throw new Error('EXP4_COHORT_UNITS_REF_MISMATCH');
  }
  if (!Array.isArray(cohort.candidates) || cohort.candidates.length !== EXP4_UNIT_IDS.length) {
    throw new Error('EXP4_COHORT_CANDIDATE_COUNT_MISMATCH');
  }

  const sourceText = readRel(TOAN_THU_J2_SOURCE.path);
  if (shaUtf8(sourceText) !== TOAN_THU_J2_SOURCE.fileLfSha256) throw new Error('EXP4_J2_FILE_SHA_MISMATCH');
  const j2Lines = sourceText.split('\n');

  const p1Conventions = JSON.parse(readRel(pins.p1Ref));
  const p2Conventions = JSON.parse(readRel(pins.p2Ref));
  const relations = JSON.parse(readRel(pins.relationsRef));

  if (reviewedDigest(pkt) !== family.packet || reviewedDigest(pkt.source) !== family.source ||
      reviewedDigest(p1Conventions) !== family.p1Conventions || reviewedDigest(p2Conventions) !== family.p2Conventions) {
    throw new Error('EXP4_PINS_REVIEWED_DIGEST_MISMATCH');
  }

  const trineOffenders = findExp4TrineDisclosureOffenders(pkt.units);
  if (trineOffenders.length) throw new Error(`EXP4_TRINE_DISCLOSURE_VIOLATION:${trineOffenders.join(',')}`);

  const sourcesById = new Map();
  for (const s of cohort.sources) {
    if (s.hashMethod === 'FULL_FILE_BYTES') {
      const actual = shaUtf8(readRel(s.path));
      if (actual !== s.sha256) throw new Error(`EXP4_SOURCE_FILE_SHA_MISMATCH:${s.id}`);
    } else if (s.hashMethod === 'LF_SPAN_NO_TERMINAL_LF') {
      const actualSpan = j2Lines.slice(s.startLine - 1, s.endLine).join('\n');
      if (s.path !== TOAN_THU_J2_SOURCE.path || s.fullFileSha256 !== TOAN_THU_J2_SOURCE.fileLfSha256 ||
          actualSpan !== s.original || shaUtf8(actualSpan) !== s.sha256 ||
          s.sourceAuthentication !== 'UNRESOLVED' || s.rights !== 'UNRESOLVED') {
        throw new Error(`EXP4_SOURCE_SPAN_MISMATCH:${s.id}`);
      }
    } else {
      throw new Error(`EXP4_SOURCE_HASH_METHOD_UNSUPPORTED:${s.id}`);
    }
    sourcesById.set(s.id, s);
  }

  const unionBlockers = new Set();
  const records = [];
  const preparedUnits = [];
  const handles = [];

  for (let i = 0; i < EXP4_UNIT_IDS.length; i++) {
    const unitId = EXP4_UNIT_IDS[i];
    const spec = EXP4_CELL_SPECS[unitId];
    const raw = pkt.units.find((u) => u.unitId === unitId);
    const cand = cohort.candidates[i];
    if (!raw || !cand || cand.unitId !== unitId) throw new Error(`EXP4_UNIT_ORDER_MISMATCH:${unitId}`);

    const rawDigest = reviewedDigest(raw);
    if (rawDigest !== family.units[unitId] || !supportingExp4Family(unitId, rawDigest)) {
      throw new Error(`EXP4_PIN_UNIT_DIGEST_MISMATCH:${unitId}`);
    }
    if (raw.starId !== spec.starId || raw.palace !== spec.palace || raw.valence !== spec.valence ||
        raw.locator?.line !== spec.line || raw.locator?.endLine !== spec.endLine) {
      throw new Error(`EXP4_UNIT_SPEC_MISMATCH:${unitId}`);
    }
    const lineSpan = j2Lines.slice(spec.line - 1, spec.endLine).join('\n');
    if (raw.clause !== lineSpan || raw.locator.lfSpanSha256 !== shaUtf8(lineSpan)) {
      throw new Error(`EXP4_UNIT_CLAUSE_SHA_MISMATCH:${unitId}`);
    }

    for (const k of raw.blockers) unionBlockers.add(k);

    const input = { raw, source: pkt.source, sourceText, p1Conventions, p2Conventions };
    const compiled = compileP2Placement(input);
    if (!compiled.valid || compiled.sourceFamily !== 'SUPPORTING_TOAN_THU') {
      throw new Error(`EXP4_COMPILE_FAILED:${unitId}:${compiled.errors?.map((e) => e.code).join(',')}`);
    }
    const prepared = prepareV3P2Unit(compiled.unit, input, relations);
    if (!prepared.valid) {
      throw new Error(`EXP4_PREPARE_FAILED:${unitId}:${prepared.errors?.map((e) => e.code).join(',')}`);
    }

    if (!Array.isArray(cand.sentenceMap) || cand.sentenceMap.length !== EXP4_EDITORIAL_FIELDS.length ||
        new Set(cand.sentenceMap.map((m) => m?.field)).size !== EXP4_EDITORIAL_FIELDS.length) {
      throw new Error(`EXP4_SENTENCE_MAP_COVERAGE_MISMATCH:${unitId}`);
    }
    for (const m of cand.sentenceMap) {
      if (!EXP4_EDITORIAL_FIELDS.includes(m.field) || m.sha256 !== digestOf(cand.editorial[m.field])) {
        throw new Error(`EXP4_SENTENCE_MAP_DIGEST_MISMATCH:${unitId}:${m.field}`);
      }
      if (!Array.isArray(m.sourceIds) || !m.sourceIds.length || !m.sourceIds.every((sid) => sourcesById.has(sid))) {
        throw new Error(`EXP4_SENTENCE_MAP_SOURCE_MISSING:${unitId}:${m.field}`);
      }
    }

    const sortedBlockers = [...raw.blockers].sort();
    const recordPaths = [...new Set(raw.blockers.map(decisionRecordPathForKey))].sort();
    const expectedShas = recordPaths.map((p) => shaUtf8(readRel(p)));
    if (JSON.stringify(cand.servedUnder?.decisions) !== JSON.stringify(sortedBlockers) ||
        JSON.stringify(cand.servedUnder?.adoptionRecordSha256s) !== JSON.stringify(expectedShas)) {
      throw new Error(`EXP4_SERVED_UNDER_MISMATCH:${unitId}`);
    }

    const refIds = [...new Set(cand.sentenceMap.flatMap((m) => m.sourceIds))].sort();
    const refs = refIds.map((sid) => sourcesById.get(sid));
    const definition = {
      schema: 'b3.v3-publication-definition/1',
      unitId,
      scope: cand.scope,
      clause: raw.clause,
      clauseSha256: shaUtf8(raw.clause),
      anchors: cand.anchors,
      condition: raw.condition,
      exclusion: raw.exclusion,
      conventions: raw.conventions,
      alternatives: raw.alternatives,
      attributes: {
        valence: raw.valence,
        domains: raw.domains,
        sourceTiming: raw.timing,
        nature: raw.nature ?? null
      },
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      lineage: {
        unit: semanticUnit(raw),
        sourceRefs: refs,
        relations: relations.relations.filter((r) => r.left === unitId || r.right === unitId)
      }
    };
    const editorialDefinition = {
      candidateVersion: cand.editorialVersion,
      editorial: cand.editorial,
      sentenceMap: cand.sentenceMap,
      servedUnder: cand.servedUnder
    };
    const starId = tokenOf(unitId);
    const recordId = `v3-interpretation-units.${starId}`;
    const publicContent = {
      starId: cand.anchors.hostStarId,
      palace: cand.anchors.functionPalaceId,
      cohostStarIds: cand.anchors.cohostStarIds,
      polarity: raw.valence.toLowerCase(),
      paragraphs: cand.editorial.paragraphs,
      conditionVi: cand.editorial.conditionVi,
      exclusionVi: cand.editorial.exclusionVi,
      cautionVi: cand.editorial.cautionVi,
      sourceExplanationVi: cand.editorial.detailVi,
      relationNoticeVi: cand.editorial.relationNoticeVi,
      attributionVi: cand.editorial.attributionVi,
      sourceDisclosureVi: cand.editorial.sourceDisclosureVi
    };
    const sourceRevision = digestOf(definition);
    const editorialVersion = digestOf(editorialDefinition);
    const contentDigest = digestOf({
      schema: 'b3.v3-publication-content/1',
      libraryId: 'v3-interpretation-units',
      recordId,
      unitId,
      sourceRevision,
      editorialVersion,
      publicContent,
      provenanceDisclosureVi: PROVENANCE_NOTE_VI
    });
    const record = {
      recordId,
      starId,
      contentDigest,
      sourceRevision,
      editorialVersion,
      definition,
      editorialDefinition,
      publicContent,
      candidateId: recordId,
      publication: 'WITHHELD',
      servedUnder: cand.servedUnder,
      provenance: {
        sourceAuthentication: 'unverified',
        noteVi: PROVENANCE_NOTE_VI
      }
    };

    verifyExp4EditorialHygiene(cand, record);
    records.push(record);
    preparedUnits.push({ unitId, raw, rawDigest, compiled, prepared });
    handles.push(prepared.handle);
  }

  const missingDecisions = EXP4_REQUIRED_DECISION_KEYS.filter((k) => !unionBlockers.has(k));
  const extraDecisions = [...unionBlockers].filter((k) => !EXP4_REQUIRED_DECISION_KEYS.includes(k));
  if (missingDecisions.length || extraDecisions.length) {
    throw new Error(`EXP4_DECISION_KEY_SET_MISMATCH:missing=${missingDecisions.join(',')}:extra=${extraDecisions.join(',')}`);
  }

  return Object.freeze({
    cohortId: EXP4_COHORT_ID,
    status: 'INERT',
    publication: 'WITHHELD',
    claimedReleasedDelta: 0,
    ownerAuthorized: false,
    releaseAuthorized: false,
    cohortFileSha256,
    unitsFileSha256,
    splitCellGroups: EXPLICIT_EXP4_SPLIT_CELL_SIBLING_GROUPS,
    records: Object.freeze(records),
    preparedUnits: Object.freeze(preparedUnits),
    handles: Object.freeze(handles),
    prepareChart: (chart, chartRef) => prepareV3Chart(chart, chartRef),
    evaluateHandles: (chartHandle, capability, options = {}) =>
      evaluateV3BatchUnderDomainContracts(handles, chartHandle, capability, options)
  });
}

/**
 * Verifies canonical explicit_rule > derived_rule precedence semantics matching v3Runtime.js:
 * - While EXP-4 stays WITHHELD, only :1 derived records sit in runtimeRecords and remain served.
 * - Under an explicit simulated promotion (simulatedRelease = true), released EXP-4 records
 *   supersede and filter out :1 derived records on matching (starId, palace) selections.
 */
export function verifyExp4ExplicitOverDerivedPrecedence({
  selection,
  derivedRecords,
  exp4Records,
  simulatedRelease = false
}) {
  const key = (r) => `${r.publicContent.starId}|${r.publicContent.palace}`;
  const targetKey = `${selection.starId}|${selection.palaceId}`;
  const matchingDerived = derivedRecords.filter((r) => key(r) === targetKey);
  const matchingExp4 = simulatedRelease
    ? exp4Records.filter((r) => key(r) === targetKey).map((r) => ({ ...r, publication: 'RELEASED' }))
    : [];
  const bucket = [...matchingDerived, ...matchingExp4];
  const isDerived = (r) => Boolean(r.servedUnder?.decisions?.some((d) => DERIVED_DECISION_KEYS.has(d)));
  const hasExplicitStar = bucket.some((r) => !isDerived(r));
  const selected = hasExplicitStar ? bucket.filter((r) => !isDerived(r)) : bucket;
  return Object.freeze({
    selection,
    simulatedRelease,
    hasExplicitStar,
    selectedUnitIds: Object.freeze(selected.map((r) => r.definition?.unitId ?? r.candidateId)),
    supersededDerivedUnitIds: Object.freeze(
      hasExplicitStar ? matchingDerived.map((r) => r.definition?.unitId ?? r.candidateId) : []
    )
  });
}
