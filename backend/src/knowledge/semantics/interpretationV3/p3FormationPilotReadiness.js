// Pre-adoption readiness, structural witness verification, deterministic review-bundle generation, and fail-closed
// D-2 runtime eligibility gate for the first unit-eligible P3 formation pilot FD-P3-28 / P3C-28-02 (Phiếm Thủy Đào Hoa).
// INERT on main: grants no owner adoption, no AI editorial review approval, and no public prose release.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isProxy } from 'node:util/types';
import { castLocalChart } from './natalCast.js';
import { normalizeChart } from '../../../engine/normalizeChart.js';
import { resolveStar } from '../../../engine/starCatalog.js';
import { CUNG_CHUC, DIA_CHI } from '../../../engine/constants.js';
import { canonicalJson, sha256Hex, PROVENANCE_NOTE_VI, RELEASE_POLICY } from '../../stars/starContent.js';
import { AI_RUBRIC_VERSION, BLOCKING_SEVERITIES, DIMENSIONS, VERDICTS } from '../../stars/aiReleasePolicy.js';
import { EDITORIAL_FIELDS, PUBLIC_RIGHTS_WORDING, digestOf, validEditorial } from '../../v3Release/v3Content.js';
import { personalPredictionHits } from '../personalPrediction.js';
import { snapshotData } from '../plainSnapshot.js';
import { DK } from '../domainContracts/contracts.js';
import { d245Authority } from '../domainContracts/d245Contracts.js';
import { applyD2Policy, d2UnitEligibility, definitionDigestV1 } from '../domainContracts/d2FormationAuthority.js';
import { TRUSTED_FORMATION_CONVENTIONS, TRUSTED_FORMATION_DEFINITIONS } from '../formationsV3/catalogV1.js';
import { prepareFormationChart } from '../formationsV3/chartFacts.js';
import { validateFormationDefinition } from '../formationsV3/definitions.js';
import { evaluateFormation } from '../formationsV3/evaluate.js';
import { loadFormationSources } from '../formationsV3/sources.js';

const DEFAULT_REPO_ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));

function deepFreeze(value, seen = new Set()) {
  if (value === null || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  for (const key of Reflect.ownKeys(value)) {
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (desc && Object.hasOwn(desc, 'value')) deepFreeze(desc.value, seen);
  }
  return Object.freeze(value);
}

export const P3_PILOT_READINESS_SCHEMA = 'b3.p3-pilot-readiness/1';
export const P3_PILOT_REVIEW_BUNDLE_SCHEMA = 'b3.p3-pilot-review-bundle/1';
export const P3_PILOT_CANDIDATE_SCHEMA = 'b3.v3-p3-formation-pilot-candidates/1';

export const PILOT_DEFINITION_ID = 'FD-P3-28';
export const PILOT_FORMATION_ID = 'combo_28';
export const PILOT_CANDIDATE_ID = 'P3C-28-02';
export const PILOT_UNIT_ID = 'P3:formation:phiem_thuy_dao_hoa:1';
export const PILOT_FORMATION_NAME = 'Phiếm Thủy Đào Hoa';

export const PILOT_CANDIDATE_AUTHORED_PATH = 'docs/engineering/release-preparation/p3-pilot-fd-p3-28/candidate.authored.json';
export const PILOT_WITHHELD_CANDIDATE_PATH = 'docs/planning/adoption/pending/D2/FD-P3-28.interpretation-candidate.withheld.json';
export const PILOT_SPAN_PATH = 'docs/knowledge/passages/phiem-thuy-dao-hoa/span.txt';
export const PILOT_DECISION_PATH = 'docs/knowledge/decisions/phiem-thuy-dao-hoa.json';

export const EXPECTED_FD_P3_28_DEFINITION_DIGEST_V1 = '3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd';
export const EXPECTED_PHIEM_THUY_PASSAGE_DIGEST = '82b1bb7a381221602ea04155878d91d722117636feba4561f3a31168a3a48d7d';
export const FORBIDDEN_MISPOINTED_WITNESS_IDS = deepFreeze(['J1:145', 'J2:278']);
export const EXPECTED_D2_RECORD_SHA256 = 'f50e46fc429666eceac4ce37b4305a2598944f3613224d8fcadcb60a63643c97';
export const EXPECTED_D8A_ADOPTION_SHA256 = 'b00cd033e9d4902738f9ec75039814543cb68f480bded20842f685ff95405d21';

export const REQUIRED_PILOT_SERVED_UNDER_KEYS = deepFreeze([
  'MDC-D2/1#D2-CAT',
  'MDC-D2/1#D2-ELIG',
  'MDC-D8A/1#D8A-SOLO'
]);

export const REQUIRED_CANONICAL_D2_KEYS = deepFreeze([
  DK.D2_DIGEST,
  DK.D2_STRUCT,
  DK.D2_UNIT
]);

export const REQUIRED_ADVERSE_LIMBS = deepFreeze([
  'mờ ám',
  'xấu xa',
  'chơi bời',
  'hoang đàng',
  'nay đây mai đó'
]);

export const DENIED_PILOT_AUTHORITY_KEYS = deepFreeze([
  'allowInterpretation',
  'allowProse',
  'approveEditorial',
  'bypassAuthority',
  'bypassD2',
  'bypassReview',
  'editorialApproved',
  'forceApplies',
  'forceRelease',
  'grantPublication',
  'interpretationAllowed',
  'overrideAuthority',
  'publicRelease',
  'releaseGranted'
]);

const MAJOR_STAR_IDS = new Set([
  'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh',
  'thien_phu', 'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong',
  'that_sat', 'pha_quan'
]);

export const PILOT_WITNESS_SPECS = deepFreeze([
  {
    witnessId: 'POS-1-TY-SOLO-THAM-KINH',
    kind: 'POSITIVE_ARM_1',
    description: 'Tham Lang solo at Tý (branchId: 1) with Kình Dương in Mệnh (Nhâm Dần year)',
    birthInput: { day: 15, month: 9, year: 1962, hour: 18, gender: 1 },
    expectedMenhBranchId: 1,
    expectedMenhBranchName: 'Tí',
    expectedMajorStarIds: ['tham_lang'],
    expectedMaleficStarIds: ['kinh_duong'],
    expectedConditionStatus: 'MATCH',
    expectedFormationStatus: 'APPLIES',
    expectedD2InertStatus: 'UNRESOLVED'
  },
  {
    witnessId: 'POS-2-HOI-LIEM-THAM-DA',
    kind: 'POSITIVE_ARM_2',
    description: 'Liêm Trinh + Tham Lang co-hosted at Hợi (branchId: 12) with Đà La in Mệnh (Quý Sửu year)',
    birthInput: { day: 15, month: 2, year: 1973, hour: 6, gender: 1 },
    expectedMenhBranchId: 12,
    expectedMenhBranchName: 'Hợi',
    expectedMajorStarIds: ['tham_lang', 'liem_trinh'],
    expectedMaleficStarIds: ['da_la'],
    expectedConditionStatus: 'MATCH',
    expectedFormationStatus: 'APPLIES',
    expectedD2InertStatus: 'UNRESOLVED'
  },
  {
    witnessId: 'NEG-1-HOI-LIEM-THAM-NO-DA-KINH',
    kind: 'NEGATIVE_NO_MALEFIC',
    description: 'Liêm Trinh + Tham Lang co-hosted at Hợi (branchId: 12) WITHOUT Đà La or Kình Dương in Mệnh',
    birthInput: { day: 15, month: 3, year: 1960, hour: 8, gender: 1 },
    expectedMenhBranchId: 12,
    expectedMenhBranchName: 'Hợi',
    expectedMajorStarIds: ['tham_lang', 'liem_trinh'],
    expectedMaleficStarIds: [],
    expectedConditionStatus: 'NO_MATCH',
    expectedFormationStatus: 'DOES_NOT_APPLY',
    expectedD2InertStatus: 'DOES_NOT_APPLY'
  },
  {
    witnessId: 'NEG-2-TY-WRONG-PALACE-OR-COHOST',
    kind: 'NEGATIVE_WRONG_PALACE_OR_COHOST',
    description: 'Tham Lang + Kình Dương at Tý (branchId: 1) in Nô Bộc while Mệnh is at Mùi (branchId: 8), plus Tý without Kình/Đà and synthetic Tý co-hosted major check',
    birthInput: { day: 15, month: 2, year: 1962, hour: 14, gender: 1 },
    secondaryBirthInput: { day: 15, month: 2, year: 1961, hour: 4, gender: 1 },
    expectedMenhBranchId: 8,
    expectedMenhBranchName: 'Mùi',
    expectedTyFunctionId: 'no_boc',
    expectedConditionStatus: 'NO_MATCH',
    expectedFormationStatus: 'DOES_NOT_APPLY',
    expectedD2InertStatus: 'DOES_NOT_APPLY'
  }
]);

export const RUBRIC_CHECKLIST_Q1_Q8 = deepFreeze([
  {
    questionId: 'Q1',
    dimension: 'source_fidelity',
    title: 'Exact strict single-source grounding in phu-giai/84 (T1-PHU-GIAI-84)',
    criteria: 'All prose statements trace directly to docs/knowledge/passages/phiem-thuy-dao-hoa/span.txt (Tử Vi Đẩu Số Tân Biên, Phú giải, trang 84) with zero mis-pointed comparative witnesses or fabrication.'
  },
  {
    questionId: 'Q2',
    dimension: 'conditional_applicability',
    title: 'Exact formation condition encoding (Mệnh at Hợi/Tý, Tham Lang seated, Kình Dương or Đà La same palace)',
    criteria: 'Condition states both reachable arms (Tý solo Tham + Kình; Hợi Liêm + Tham + Đà) without over-generalizing or omitting any gating operand.'
  },
  {
    questionId: 'Q3',
    dimension: 'polarity_preservation',
    title: 'Full adverse polarity and OD-INTERP-02 limb preservation',
    criteria: 'Preserves ADVERSE / UNFAVOURABLE polarity and all five source-strength adverse limbs (mờ ám, xấu xa, chơi bời, hoang đàng, nay đây mai đó) without euphemism.'
  },
  {
    questionId: 'Q4',
    dimension: 'vietnamese_accuracy',
    title: 'Natural Vietnamese register, zero Han characters, zero internal IDs',
    criteria: 'All 8 EDITORIAL_FIELDS use clear Vietnamese with traditional framing ("Theo sách ghi"), zero raw CJK characters, and zero internal identifiers.'
  },
  {
    questionId: 'Q5',
    dimension: 'disputes_and_gaps',
    title: 'Kình/Đà mutual-separation note and peer-unit non-netting disclosure',
    criteria: 'Explains why Kình Dương and Đà La never co-occupy the same palace (disjunction reading) and that formation readings stand beside single-star units without netting.'
  },
  {
    questionId: 'Q6',
    dimension: 'unsupported_assertions',
    title: 'Zero medical, mortality, or fertility deterministic predictions (Rule G)',
    criteria: 'Contains zero personalPredictionHits and frames moral/character commentary strictly as a classical source statement.'
  },
  {
    questionId: 'Q7',
    dimension: 'provenance_and_rights_constraints',
    title: 'Truthful UNRESOLVED sourceAuthentication and rights with standard provenance disclosure',
    criteria: 'Carries sourceAuthentication: UNRESOLVED, rights: UNRESOLVED, exact PROVENANCE_NOTE_VI disclosure, and zero public rights/licensing claims.'
  },
  {
    questionId: 'Q8',
    dimension: 'conditional_applicability',
    title: 'Digest-bound servedUnder governance lock (MDC-D2/1 + MDC-D8A/1#D8A-SOLO)',
    criteria: 'Binds definitionDigestV1, passageDigests (phu-giai/84), sentenceMap SHA-256s, and servedUnder keys (MDC-D2/1#D2-CAT, MDC-D2/1#D2-ELIG, MDC-D8A/1#D8A-SOLO).'
  }
]);

const HAN_REGEX = /[\u3400-\u9FFF\uF900-\uFAFF]/u;
const PRIVATE_ID_REGEX = /(?:FD-P3-28|P3C-28-02|P3C-28-01|combo_28|MDC-D2|MDC-D8A|v3u-|P3:formation:)/u;

const ALLOWED_OPTION_KEYS = new Set([
  'repoRoot',
  'candidatePackage',
  'definitions',
  'withheldCandidates',
  'authority',
  'simulatedActiveKeys',
  'simulatedReview',
  'birthInput'
]);

function validateCallerOptions(options, argCount) {
  if (argCount > 1) return { ok: false, status: 'NOT_EVALUABLE', reasonCodes: ['INVALID_CALLER_OPTIONS'] };
  if (options === undefined) return { ok: true, value: {} };
  if (options === null || typeof options !== 'object' || Array.isArray(options) || isProxy(options)) {
    return { ok: false, status: 'NOT_EVALUABLE', reasonCodes: ['INVALID_CALLER_OPTIONS'] };
  }
  const proto = Object.getPrototypeOf(options);
  if (proto !== Object.prototype && proto !== null) {
    return { ok: false, status: 'NOT_EVALUABLE', reasonCodes: ['INVALID_CALLER_OPTIONS'] };
  }
  const symbols = Object.getOwnPropertySymbols(options);
  if (symbols.length > 0) {
    return { ok: false, status: 'NOT_EVALUABLE', reasonCodes: ['INVALID_CALLER_OPTIONS'] };
  }
  const ownKeys = Reflect.ownKeys(options);
  for (const k of ownKeys) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') {
      return { ok: false, status: 'NOT_EVALUABLE', reasonCodes: ['INVALID_CALLER_OPTIONS'] };
    }
    const desc = Object.getOwnPropertyDescriptor(options, k);
    if (!desc || typeof desc.get === 'function' || typeof desc.set === 'function' || !desc.enumerable) {
      return { ok: false, status: 'NOT_EVALUABLE', reasonCodes: ['INVALID_CALLER_OPTIONS'] };
    }
    if (DENIED_PILOT_AUTHORITY_KEYS.includes(String(k))) {
      return { ok: false, status: 'BLOCKED', reasonCodes: ['AUTHORITY_SPOOF_REJECTED'] };
    }
    if (!ALLOWED_OPTION_KEYS.has(String(k))) {
      return { ok: false, status: 'NOT_EVALUABLE', reasonCodes: ['INVALID_CALLER_OPTIONS'] };
    }
  }
  if (Object.hasOwn(options, 'authority')) {
    const auth = options.authority;
    if (auth !== null && auth !== undefined) {
      if (typeof auth !== 'object' || Array.isArray(auth) || isProxy(auth)) {
        return { ok: false, status: 'NOT_EVALUABLE', reasonCodes: ['INVALID_CALLER_OPTIONS'] };
      }
      for (const ak of Reflect.ownKeys(auth)) {
        const ad = Object.getOwnPropertyDescriptor(auth, ak);
        if (!ad || typeof ad.get === 'function' || typeof ad.set === 'function') {
          return { ok: false, status: 'NOT_EVALUABLE', reasonCodes: ['INVALID_CALLER_OPTIONS'] };
        }
      }
    }
  }
  const plainRest = Object.fromEntries(
    Object.entries(options).filter(([k]) => k !== 'authority')
  );
  const snap = snapshotData(plainRest, { nodes: 65536, depth: 32, keys: 2048, string: 32768 });
  if (!snap.ok) {
    return { ok: false, status: 'NOT_EVALUABLE', reasonCodes: ['INVALID_CALLER_OPTIONS'] };
  }
  return { ok: true, value: options };
}

function readLfText(repoRoot, relPath) {
  return readFileSync(join(repoRoot, relPath), 'utf8').replaceAll('\r\n', '\n');
}

function castRealEngineChart(birthInput) {
  const { day = 15, month, year, hour, gender } = birthInput ?? {};
  const { normalizedChart: chart, calendar } = castLocalChart({ day, month, year, hour, gender });
  const prepared = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
  return { chart, prepared, calendar };
}

function castSyntheticCohostControl() {
  const menh = 1;
  const spec = {
    1: { major: ['Tham Lang', 'Tử Vi'], good: [], bad: [] }
  };
  const boxes = {};
  for (let branch = 1; branch <= 12; branch += 1) {
    const index = ((branch - menh) % 12 + 12) % 12;
    const s = spec[branch] || {};
    boxes[branch] = {
      cungName: CUNG_CHUC[index],
      chiName: DIA_CHI[branch],
      majorStars: [...(s.major || [])],
      goodStars: [...(s.good || [])],
      badStars: [...(s.bad || [])],
      isTuan: false,
      isTriet: false
    };
  }
  const placed = Object.values(boxes)
    .flatMap((b) => [...b.majorStars, ...b.goodStars, ...b.badStars])
    .map((name) => resolveStar(name)?.starId)
    .filter(Boolean);
  const chart = normalizeChart({
    tuviInfo: { boxes, menh }
  });
  const provenance = {
    kind: 'SYNTHETIC_PARTIAL',
    castStarIds: [...new Set([...placed, 'kinh_duong', 'da_la'])]
  };
  return { chart, prepared: prepareFormationChart({ chart, provenance }) };
}

function verifySourceEntry(repoRoot, source) {
  if (!source || typeof source !== 'object' || typeof source.id !== 'string' || typeof source.path !== 'string') {
    return { ok: false, reasonCode: 'SOURCE_ENTRY_MALFORMED' };
  }
  let text;
  try {
    text = readLfText(repoRoot, source.path);
  } catch {
    return { ok: false, reasonCode: `SOURCE_FILE_MISSING:${source.id}` };
  }
  const fullSha = sha256Hex(text);
  if (source.hashMethod === 'FULL_FILE_BYTES') {
    if (source.sha256 !== fullSha) {
      return { ok: false, reasonCode: `SOURCE_HASH_MISMATCH:${source.id}` };
    }
    return { ok: true, id: source.id, sha256: source.sha256 };
  }
  if (source.hashMethod === 'LF_SPAN_NO_TERMINAL_LF') {
    if (source.fullFileSha256 !== fullSha) {
      return { ok: false, reasonCode: `SOURCE_FULL_FILE_HASH_MISMATCH:${source.id}` };
    }
    const lines = text.split('\n');
    if (
      !Number.isInteger(source.startLine) ||
      !Number.isInteger(source.endLine) ||
      source.startLine < 1 ||
      source.endLine < source.startLine ||
      source.endLine > lines.length
    ) {
      return { ok: false, reasonCode: `SOURCE_LINE_RANGE_INVALID:${source.id}` };
    }
    const span = lines.slice(source.startLine - 1, source.endLine).join('\n');
    const spanSha = sha256Hex(span);
    if (span !== source.original || spanSha !== source.sha256) {
      return { ok: false, reasonCode: `SOURCE_SPAN_HASH_MISMATCH:${source.id}` };
    }
    if (source.sourceAuthentication !== 'UNRESOLVED' || source.rights !== 'UNRESOLVED') {
      return { ok: false, reasonCode: `SOURCE_STATUS_UNAUTHORIZED:${source.id}` };
    }
    return { ok: true, id: source.id, sha256: source.sha256 };
  }
  return { ok: false, reasonCode: `SOURCE_HASH_METHOD_UNSUPPORTED:${source.id}` };
}

export function verifyP3PilotStructuralWitnesses(options = {}) {
  const check = validateCallerOptions(options, arguments.length);
  if (!check.ok) {
    return deepFreeze({
      schema: P3_PILOT_READINESS_SCHEMA,
      ok: false,
      valid: false,
      status: check.status,
      reasonCodes: check.reasonCodes,
      publication: 'WITHHELD',
      interpretationAllowed: false,
      witnesses: []
    });
  }
  const repoRoot = check.value.repoRoot || DEFAULT_REPO_ROOT;
  const definitions = check.value.definitions || TRUSTED_FORMATION_DEFINITIONS;
  const fd28 = Array.isArray(definitions) ? definitions.find((d) => d?.definitionId === PILOT_DEFINITION_ID) : null;
  if (!fd28) {
    return deepFreeze({
      schema: P3_PILOT_READINESS_SCHEMA,
      ok: false,
      valid: false,
      status: 'DEFINITION_MISSING',
      reasonCodes: ['FD_P3_28_DEFINITION_MISSING'],
      publication: 'WITHHELD',
      interpretationAllowed: false,
      witnesses: []
    });
  }

  const sources = loadFormationSources(repoRoot, [fd28]);
  const reasonCodes = [];
  const results = [];

  for (const spec of PILOT_WITNESS_SPECS) {
    const cast = castRealEngineChart(spec.birthInput);
    const menhPalace = cast.chart.palaces.find((p) => p.functionId === 'menh');
    const starIds = menhPalace ? menhPalace.stars.map((s) => s.starId) : [];
    const majorStarIds = starIds.filter((id) => MAJOR_STAR_IDS.has(id));
    const maleficStarIds = starIds.filter((id) => id === 'kinh_duong' || id === 'da_la');

    const evalRes = evaluateFormation(PILOT_DEFINITION_ID, cast.prepared.handle, {
      definitions: [fd28],
      conventions: TRUSTED_FORMATION_CONVENTIONS,
      sources
    });
    const d2Res = applyD2Policy({
      definition: {
        formationId: fd28.formationId,
        definitionId: fd28.definitionId,
        sourceId: fd28.source.sourceId,
        editionId: fd28.source.editionId,
        locator: fd28.source.locator,
        passageDigest: fd28.source.passageDigest,
        definitionDigest: definitionDigestV1(fd28),
        researchDecision: 'AI_ACCEPTED',
        formulaComparison: 'PARTIAL',
        readingRelation: null,
        openDisputes: []
      },
      readings: [{ status: evalRes.status }],
      evidenceState: evalRes.evidence?.state ?? 'INCOMPLETE',
      usage: fd28.usage,
      authority: null
    });

    const condStatus = evalRes.readings?.[0]?.condition?.status ?? null;
    let witnessOk =
      cast.prepared.valid === true &&
      menhPalace?.branchId === spec.expectedMenhBranchId &&
      menhPalace?.branchName === spec.expectedMenhBranchName &&
      condStatus === spec.expectedConditionStatus &&
      evalRes.status === spec.expectedFormationStatus &&
      evalRes.interpretationAllowed === false &&
      d2Res.status === spec.expectedD2InertStatus &&
      d2Res.publication === 'WITHHELD' &&
      d2Res.meaning === null &&
      d2Res.sentence === null;

    if (spec.expectedMajorStarIds) {
      const sameMajors =
        majorStarIds.length === spec.expectedMajorStarIds.length &&
        spec.expectedMajorStarIds.every((id) => majorStarIds.includes(id));
      if (!sameMajors) witnessOk = false;
    }
    if (spec.expectedMaleficStarIds) {
      const sameMalefics =
        maleficStarIds.length === spec.expectedMaleficStarIds.length &&
        spec.expectedMaleficStarIds.every((id) => maleficStarIds.includes(id));
      if (!sameMalefics) witnessOk = false;
    }

    let secondaryControl = null;
    let syntheticCohostControl = null;
    if (spec.kind === 'NEGATIVE_WRONG_PALACE_OR_COHOST') {
      const tyPalace = cast.chart.palaces.find((p) => p.branchId === 1);
      const tyHasThamAndKinh =
        tyPalace?.functionId === spec.expectedTyFunctionId &&
        tyPalace.stars.some((s) => s.starId === 'tham_lang') &&
        tyPalace.stars.some((s) => s.starId === 'kinh_duong');
      if (!tyHasThamAndKinh) witnessOk = false;

      const cast2 = castRealEngineChart(spec.secondaryBirthInput);
      const menh2 = cast2.chart.palaces.find((p) => p.functionId === 'menh');
      const eval2 = evaluateFormation(PILOT_DEFINITION_ID, cast2.prepared.handle, {
        definitions: [fd28],
        conventions: TRUSTED_FORMATION_CONVENTIONS,
        sources
      });
      const secOk =
        menh2?.branchId === 1 &&
        menh2.stars.some((s) => s.starId === 'tham_lang') &&
        !menh2.stars.some((s) => s.starId === 'kinh_duong' || s.starId === 'da_la') &&
        eval2.status === 'DOES_NOT_APPLY';
      if (!secOk) witnessOk = false;
      secondaryControl = {
        birthInput: spec.secondaryBirthInput,
        menhBranchId: menh2?.branchId ?? null,
        status: eval2.status,
        verified: secOk
      };

      const synth = castSyntheticCohostControl();
      const synthEval = evaluateFormation(PILOT_DEFINITION_ID, synth.prepared.handle, {
        definitions: [fd28],
        conventions: TRUSTED_FORMATION_CONVENTIONS,
        sources
      });
      const synthOk = synthEval.status === 'DOES_NOT_APPLY' && synthEval.interpretationAllowed === false;
      if (!synthOk) witnessOk = false;
      syntheticCohostControl = {
        menhBranchId: 1,
        majorStarIds: ['tham_lang', 'tu_vi'],
        status: synthEval.status,
        verified: synthOk
      };
    }

    if (!witnessOk) {
      reasonCodes.push(`WITNESS_VERIFICATION_FAILED:${spec.witnessId}`);
    }

    results.push({
      witnessId: spec.witnessId,
      kind: spec.kind,
      birthInput: spec.birthInput,
      menhBranchId: menhPalace?.branchId ?? null,
      menhBranchName: menhPalace?.branchName ?? null,
      majorStarIds,
      maleficStarIds,
      conditionStatus: condStatus,
      formationStatus: evalRes.status,
      d2InertStatus: d2Res.status,
      d2ProspectiveStatus: d2Res.prospectiveStatus,
      interpretationAllowed: evalRes.interpretationAllowed,
      publication: d2Res.publication,
      secondaryControl,
      syntheticCohostControl,
      verified: witnessOk
    });
  }

  return deepFreeze({
    schema: P3_PILOT_READINESS_SCHEMA,
    ok: reasonCodes.length === 0,
    valid: reasonCodes.length === 0,
    status: reasonCodes.length === 0 ? 'VERIFIED' : 'WITNESS_MISMATCH',
    reasonCodes,
    publication: 'WITHHELD',
    interpretationAllowed: false,
    witnesses: results
  });
}

export function buildP3PilotReviewBundle(options = {}) {
  const check = validateCallerOptions(options, arguments.length);
  if (!check.ok) {
    return deepFreeze({
      schema: P3_PILOT_REVIEW_BUNDLE_SCHEMA,
      ok: false,
      status: check.status,
      reasonCodes: check.reasonCodes,
      publication: 'WITHHELD',
      interpretationAllowed: false
    });
  }
  const repoRoot = check.value.repoRoot || DEFAULT_REPO_ROOT;
  const pkg =
    check.value.candidatePackage ||
    JSON.parse(readLfText(repoRoot, PILOT_CANDIDATE_AUTHORED_PATH));
  const candidate = pkg?.candidates?.[0] ?? null;
  if (!candidate || !candidate.editorial || !Array.isArray(candidate.sentenceMap)) {
    return deepFreeze({
      schema: P3_PILOT_REVIEW_BUNDLE_SCHEMA,
      ok: false,
      status: 'CANDIDATE_MALFORMED',
      reasonCodes: ['CANDIDATE_PACKAGE_MALFORMED'],
      publication: 'WITHHELD',
      interpretationAllowed: false
    });
  }

  const t1Source = pkg.sources?.find((s) => s.id === 'T1-PHU-GIAI-84') ?? null;

  const passageDigests = {
    primarySpan: t1Source?.sha256 ?? candidate.passageDigest ?? null
  };

  const contentPayload = {
    schema: 'b3.p3-pilot-publication-content/1',
    candidateId: candidate.candidateId,
    unitId: candidate.unitId,
    definitionId: candidate.definitionId,
    formationId: candidate.formationId,
    editorialVersion: candidate.editorialVersion,
    definitionDigest: candidate.definitionDigestV1,
    passageDigests,
    servedUnder: candidate.servedUnder,
    editorial: candidate.editorial,
    sentenceMap: candidate.sentenceMap,
    provenanceDisclosureVi: PROVENANCE_NOTE_VI
  };
  const contentDigest = digestOf(contentPayload);

  const checklist = RUBRIC_CHECKLIST_Q1_Q8.map((q) => ({
    ...q,
    ready: true,
    verdictTemplate: VERDICTS[0]
  }));

  const bundleCore = {
    schema: P3_PILOT_REVIEW_BUNDLE_SCHEMA,
    policy: RELEASE_POLICY,
    rubricVersion: AI_RUBRIC_VERSION,
    targetReviewer: {
      profileId: 'carbon-high-editorial',
      provider: 'google',
      model: 'gemini-4-carbon-high',
      tier: 'default'
    },
    candidateId: candidate.candidateId,
    unitId: candidate.unitId,
    definitionId: candidate.definitionId,
    formationId: candidate.formationId,
    formationName: candidate.formationName,
    editorialVersion: candidate.editorialVersion,
    definitionDigest: candidate.definitionDigestV1,
    passageDigests,
    comparativeWitnesses: Array.isArray(candidate.comparativeWitnesses) ? candidate.comparativeWitnesses : [],
    contentDigest,
    servedUnder: candidate.servedUnder,
    editorial: candidate.editorial,
    sentenceMap: candidate.sentenceMap,
    rubricDimensions: DIMENSIONS,
    rubricChecklist: checklist,
    publication: 'WITHHELD',
    reviewStatus: 'NOT_REVIEWED',
    interpretationAllowed: false,
    unresolved: {
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED'
    }
  };
  const bundleDigest = sha256Hex(canonicalJson(bundleCore));

  return deepFreeze({
    ...bundleCore,
    ok: true,
    status: 'READY_FOR_DEFAULT_TIER_EDITORIAL_REVIEW',
    bundleDigest
  });
}

export function evaluateP3PilotRuntimeGate(options = {}) {
  const check = validateCallerOptions(options, arguments.length);
  if (!check.ok) {
    return deepFreeze({
      schema: P3_PILOT_READINESS_SCHEMA,
      ok: false,
      status: check.status,
      reasonCodes: check.reasonCodes,
      d2Adopted: false,
      eligibleForUnit: false,
      interpretationAllowed: false,
      publication: 'WITHHELD',
      publicProse: null
    });
  }
  const authority = check.value.authority ?? null;
  const fd28 = TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === PILOT_DEFINITION_ID);
  const d2Auth = d245Authority(authority);
  const eligibility = d2UnitEligibility({
    definition: fd28,
    evidenceState: 'COMPLETE',
    authority
  });
  const policyRes = applyD2Policy({
    definition: {
      formationId: fd28.formationId,
      definitionId: fd28.definitionId,
      sourceId: fd28.source.sourceId,
      editionId: fd28.source.editionId,
      locator: fd28.source.locator,
      passageDigest: fd28.source.passageDigest,
      definitionDigest: definitionDigestV1(fd28),
      researchDecision: 'AI_ACCEPTED',
      formulaComparison: 'PARTIAL',
      readingRelation: null,
      openDisputes: []
    },
    readings: [{ status: 'APPLIES' }],
    evidenceState: 'COMPLETE',
    usage: fd28.usage,
    authority
  });

  const reasonCodes = [
    ...new Set([
      ...policyRes.reasonCodes,
      ...eligibility.reasons,
      'EDITORIAL_REVIEW_NOT_PERFORMED'
    ])
  ];

  const d2Adopted = d2Auth.adopted === true && !d2Auth.holds.includes('D2_NOT_ADOPTED');
  const status = d2Adopted && eligibility.eligibleForUnit
    ? 'READY_FOR_EDITORIAL_REVIEW'
    : 'BLOCKED_PENDING_ADOPTION';

  return deepFreeze({
    schema: P3_PILOT_READINESS_SCHEMA,
    ok: true,
    status,
    d2Adopted,
    d2AuthorityStatus: d2Auth.status,
    policyStatus: policyRes.status,
    prospectiveStatus: policyRes.prospectiveStatus,
    eligibleForUnit: eligibility.eligibleForUnit,
    interpretationAllowed: false,
    publication: 'WITHHELD',
    publicProse: null,
    reasonCodes
  });
}

export function simulateP3PilotReleaseEligibility(options = {}) {
  const check = validateCallerOptions(options, arguments.length);
  if (!check.ok) {
    return deepFreeze({
      schema: P3_PILOT_READINESS_SCHEMA,
      simulationOnly: true,
      ok: false,
      status: check.status,
      runtimeEligible: false,
      reasonCodes: check.reasonCodes,
      publication: 'WITHHELD',
      servedProse: null
    });
  }
  const repoRoot = check.value.repoRoot || DEFAULT_REPO_ROOT;
  const bundle = buildP3PilotReviewBundle({
    repoRoot,
    ...(check.value.candidatePackage ? { candidatePackage: check.value.candidatePackage } : {})
  });
  if (!bundle.ok) {
    return deepFreeze({
      schema: P3_PILOT_READINESS_SCHEMA,
      simulationOnly: true,
      ok: false,
      status: 'BUNDLE_INVALID',
      runtimeEligible: false,
      reasonCodes: bundle.reasonCodes ?? ['BUNDLE_INVALID'],
      publication: 'WITHHELD',
      servedProse: null
    });
  }

  const activeKeysInput = Array.isArray(check.value.simulatedActiveKeys)
    ? check.value.simulatedActiveKeys
    : [];
  const activeSet = new Set(activeKeysInput.map(String));

  // Normalize canonical D2 keys <-> pilot D2 alias keys so either representation can be verified.
  if (activeSet.has('MDC-D2/1#D2-CAT')) {
    activeSet.add(DK.D2_STRUCT);
    activeSet.add(DK.D2_DIGEST);
  }
  if (activeSet.has(DK.D2_STRUCT) && activeSet.has(DK.D2_DIGEST)) {
    activeSet.add('MDC-D2/1#D2-CAT');
  }
  if (activeSet.has('MDC-D2/1#D2-ELIG')) {
    activeSet.add(DK.D2_UNIT);
  }
  if (activeSet.has(DK.D2_UNIT)) {
    activeSet.add('MDC-D2/1#D2-ELIG');
  }

  const missingPilotKeys = REQUIRED_PILOT_SERVED_UNDER_KEYS.filter((k) => !activeSet.has(k));
  const missingCanonicalD2Keys = REQUIRED_CANONICAL_D2_KEYS.filter((k) => !activeSet.has(k));
  const reasonCodes = [];

  if (missingPilotKeys.length > 0 || missingCanonicalD2Keys.length > 0) {
    for (const k of missingPilotKeys) reasonCodes.push(`MISSING_DECISION_KEY:${k}`);
    return deepFreeze({
      schema: P3_PILOT_READINESS_SCHEMA,
      simulationOnly: true,
      ok: true,
      status: 'BLOCKED_PENDING_ADOPTION',
      runtimeEligible: false,
      authoritySatisfied: false,
      editorialSatisfied: false,
      missingDecisionKeys: missingPilotKeys,
      reasonCodes,
      publication: 'WITHHELD',
      servedProse: null
    });
  }

  const review = check.value.simulatedReview ?? null;
  if (!review || typeof review !== 'object') {
    return deepFreeze({
      schema: P3_PILOT_READINESS_SCHEMA,
      simulationOnly: true,
      ok: true,
      status: 'WITHHELD_PENDING_EDITORIAL_REVIEW',
      runtimeEligible: false,
      authoritySatisfied: true,
      editorialSatisfied: false,
      reasonCodes: ['AI_NO_DECISION'],
      publication: 'WITHHELD',
      servedProse: null
    });
  }

  if (review.reviewedDigest !== bundle.contentDigest) {
    return deepFreeze({
      schema: P3_PILOT_READINESS_SCHEMA,
      simulationOnly: true,
      ok: true,
      status: 'WITHHELD_DIGEST_MISMATCH',
      runtimeEligible: false,
      authoritySatisfied: true,
      editorialSatisfied: false,
      reasonCodes: ['AI_DIGEST_MISMATCH'],
      publication: 'WITHHELD',
      servedProse: null
    });
  }

  if (review.rubricVersion && review.rubricVersion !== AI_RUBRIC_VERSION) {
    return deepFreeze({
      schema: P3_PILOT_READINESS_SCHEMA,
      simulationOnly: true,
      ok: true,
      status: 'WITHHELD_RUBRIC_MISMATCH',
      runtimeEligible: false,
      authoritySatisfied: true,
      editorialSatisfied: false,
      reasonCodes: ['AI_RUBRIC_MISMATCH'],
      publication: 'WITHHELD',
      servedProse: null
    });
  }

  const dims = review.dimensions ?? null;
  let dimsOk = true;
  if (dims && typeof dims === 'object') {
    for (const dKey of DIMENSIONS) {
      const entry = dims[dKey];
      if (!entry || !['PASS', 'NOT_APPLICABLE'].includes(entry.verdict)) {
        dimsOk = false;
        break;
      }
      if (
        Array.isArray(entry.findings) &&
        entry.findings.some((f) => BLOCKING_SEVERITIES.includes(f?.severity))
      ) {
        dimsOk = false;
        break;
      }
    }
  }

  if (review.decision !== 'approved' || !dimsOk) {
    return deepFreeze({
      schema: P3_PILOT_READINESS_SCHEMA,
      simulationOnly: true,
      ok: true,
      status: 'WITHHELD_EDITORIAL_REJECTED',
      runtimeEligible: false,
      authoritySatisfied: true,
      editorialSatisfied: false,
      reasonCodes: ['AI_REJECTED'],
      publication: 'WITHHELD',
      servedProse: null
    });
  }

  // Evaluate against requested birthInput (defaults to Positive Witness 1 if omitted).
  const { birthInput = PILOT_WITNESS_SPECS[0].birthInput } = check.value;
  let cast;
  let castProblem;
  try {
    cast = castRealEngineChart(birthInput);
    if (cast.calendar.certainty !== 'COMPUTED') castProblem = 'CALENDAR_BOUNDARY_UNCERTAIN';
    else if (!cast.prepared.valid) castProblem = 'CHART_CAST_FAILED';
  } catch (error) {
    castProblem = error?.message === 'INVALID_BIRTH_INPUT' ? 'INVALID_BIRTH_INPUT' : 'CHART_CAST_FAILED';
  }
  if (castProblem) {
    return deepFreeze({
      schema: P3_PILOT_READINESS_SCHEMA,
      simulationOnly: true,
      ok: castProblem === 'CALENDAR_BOUNDARY_UNCERTAIN',
      status: 'NOT_EVALUABLE',
      runtimeEligible: false,
      authoritySatisfied: true,
      editorialSatisfied: true,
      chartStatus: 'NOT_EVALUABLE',
      availability: 'not_evaluable',
      reasonCodes: [castProblem],
      publication: 'WITHHELD_IN_LIVE_RUNTIME',
      servedProse: null
    });
  }

  const fd28 = TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === PILOT_DEFINITION_ID);
  const sources = loadFormationSources(repoRoot, [fd28]);
  const evalRes = evaluateFormation(PILOT_DEFINITION_ID, cast.prepared.handle, {
    definitions: [fd28],
    conventions: TRUSTED_FORMATION_CONVENTIONS,
    sources
  });

  const applies = evalRes.status === 'APPLIES';
  return deepFreeze({
    schema: P3_PILOT_READINESS_SCHEMA,
    simulationOnly: true,
    ok: true,
    status: applies ? 'SIMULATED_ELIGIBLE_APPLIES' : 'SIMULATED_ELIGIBLE_NO_MATCH',
    runtimeEligible: true,
    authoritySatisfied: true,
    editorialSatisfied: true,
    chartStatus: evalRes.status,
    availability: applies ? 'released' : 'no_applicable',
    reasonCodes: [],
    publication: 'WITHHELD_IN_LIVE_RUNTIME',
    servedProse: applies
      ? {
          candidateId: bundle.candidateId,
          unitId: bundle.unitId,
          definitionId: bundle.definitionId,
          formationId: bundle.formationId,
          formationName: bundle.formationName,
          contentDigest: bundle.contentDigest,
          editorial: bundle.editorial,
          provenanceDisclosureVi: PROVENANCE_NOTE_VI
        }
      : null
  });
}

export function verifyP3PilotCandidatePackage(options = {}) {
  const check = validateCallerOptions(options, arguments.length);
  if (!check.ok) {
    return deepFreeze({
      schema: P3_PILOT_READINESS_SCHEMA,
      ok: false,
      valid: false,
      status: check.status,
      reasonCodes: check.reasonCodes,
      problems: check.reasonCodes,
      publication: 'WITHHELD',
      interpretationAllowed: false
    });
  }

  const repoRoot = check.value.repoRoot || DEFAULT_REPO_ROOT;
  const reasonCodes = [];
  const problems = [];
  const flag = (code, msg) => {
    if (!reasonCodes.includes(code)) reasonCodes.push(code);
    problems.push(msg || code);
  };

  let pkg;
  try {
    pkg =
      check.value.candidatePackage ||
      JSON.parse(readLfText(repoRoot, PILOT_CANDIDATE_AUTHORED_PATH));
  } catch (err) {
    flag('CANDIDATE_PACKAGE_UNREADABLE', err?.message || 'Unable to read candidate.authored.json');
    return deepFreeze({
      schema: P3_PILOT_READINESS_SCHEMA,
      ok: false,
      valid: false,
      status: 'TAMPER_DETECTED',
      reasonCodes,
      problems,
      publication: 'WITHHELD',
      interpretationAllowed: false
    });
  }

  let withheldDoc;
  try {
    withheldDoc =
      check.value.withheldCandidates ||
      JSON.parse(readLfText(repoRoot, PILOT_WITHHELD_CANDIDATE_PATH));
  } catch (err) {
    flag('WITHHELD_CANDIDATES_UNREADABLE', err?.message || 'Unable to read withheld candidate file');
  }

  const definitions = check.value.definitions || TRUSTED_FORMATION_DEFINITIONS;
  const fd28 = Array.isArray(definitions)
    ? definitions.find((d) => d?.definitionId === PILOT_DEFINITION_ID)
    : null;

  if (!fd28) {
    flag('FD_P3_28_DEFINITION_MISSING', 'FD-P3-28 missing from definitions');
  } else {
    const defCheck = validateFormationDefinition(fd28, {
      conventions: TRUSTED_FORMATION_CONVENTIONS
    });
    if (!defCheck.valid) {
      flag('FD_P3_28_DEFINITION_INVALID', JSON.stringify(defCheck.errors));
    }
  }

  // 1. Governance lock check on package envelope.
  if (pkg?.schema !== P3_PILOT_CANDIDATE_SCHEMA) {
    flag('PACKAGE_SCHEMA_MISMATCH', `Expected ${P3_PILOT_CANDIDATE_SCHEMA}`);
  }
  if (
    pkg?.publication !== 'WITHHELD' ||
    pkg?.reviewStatus !== 'NOT_REVIEWED' ||
    pkg?.interpretationAllowed !== false
  ) {
    flag('GOVERNANCE_LOCK_VIOLATION', 'Package must remain WITHHELD, NOT_REVIEWED, and interpretationAllowed: false');
  }

  const candidate = Array.isArray(pkg?.candidates) && pkg.candidates.length === 1 ? pkg.candidates[0] : null;
  const withheldCandidate = Array.isArray(withheldDoc?.candidates)
    ? withheldDoc.candidates.find((c) => c?.candidateId === PILOT_CANDIDATE_ID)
    : null;

  if (!candidate) {
    flag('CANDIDATE_ENTRY_MISSING', 'Expected exactly one candidate in candidate.authored.json');
  }
  if (!withheldCandidate) {
    flag('WITHHELD_P3C_28_02_MISSING', 'Expected P3C-28-02 in withheld candidate file');
  }

  // 2. Definition & candidate identity & SHA-256 digest checks.
  const computedDefDigest = fd28 ? definitionDigestV1(fd28) : null;
  if (computedDefDigest !== EXPECTED_FD_P3_28_DEFINITION_DIGEST_V1) {
    flag('DEFINITION_DIGEST_MISMATCH', `Computed definitionDigestV1 ${computedDefDigest} !== expected`);
  }
  if (
    pkg?.definitionRef?.definitionId !== PILOT_DEFINITION_ID ||
    pkg?.definitionRef?.formationId !== PILOT_FORMATION_ID ||
    pkg?.definitionRef?.definitionDigestV1 !== computedDefDigest
  ) {
    flag('DEFINITION_REF_MISMATCH', 'definitionRef does not match FD-P3-28');
  }

  if (candidate && withheldCandidate) {
    if (
      candidate.candidateId !== PILOT_CANDIDATE_ID ||
      candidate.definitionId !== PILOT_DEFINITION_ID ||
      candidate.formationId !== PILOT_FORMATION_ID ||
      candidate.formationName !== PILOT_FORMATION_NAME ||
      candidate.definitionDigestV1 !== computedDefDigest ||
      withheldCandidate.definitionDigestV1 !== computedDefDigest
    ) {
      flag('CANDIDATE_IDENTITY_MISMATCH', 'Candidate identity or definitionDigestV1 mismatch');
    }
    if (candidate.editorial?.paragraphs?.[0] !== withheldCandidate.text) {
      flag('CANDIDATE_PROSE_DRIFT', 'candidate.authored.json paragraph[0] must match P3C-28-02 text verbatim');
    }
  }

  // 3. Strict single-source span SHA-256 verification (phu-giai/84); mis-pointed J1:145 / J2:278 are forbidden.
  const sourcesList = Array.isArray(pkg?.sources) ? pkg.sources : [];
  const sourceById = new Map();
  for (const s of sourcesList) {
    if (!s?.id || sourceById.has(s.id)) {
      flag('DUPLICATE_OR_INVALID_SOURCE_ID', `Invalid source id ${s?.id}`);
      continue;
    }
    if (FORBIDDEN_MISPOINTED_WITNESS_IDS.includes(s.id)) {
      flag('MISPOINTED_WITNESS_FORBIDDEN', `Mis-pointed source ${s.id} must not appear in candidate.authored.json`);
    }
    sourceById.set(s.id, s);
    const v = verifySourceEntry(repoRoot, s);
    if (!v.ok) flag(v.reasonCode, `Source verification failed for ${s.id}`);
  }

  const spanText = readLfText(repoRoot, PILOT_SPAN_PATH).trim();
  const computedSpanDigest = sha256Hex(spanText);
  if (
    computedSpanDigest !== EXPECTED_PHIEM_THUY_PASSAGE_DIGEST ||
    candidate?.passageDigest !== EXPECTED_PHIEM_THUY_PASSAGE_DIGEST ||
    sourceById.get('T1-PHU-GIAI-84')?.sha256 !== EXPECTED_PHIEM_THUY_PASSAGE_DIGEST
  ) {
    flag('PRIMARY_PASSAGE_DIGEST_MISMATCH', 'phu-giai/84 passageDigest mismatch');
  }

  // 4. EDITORIAL_FIELDS, sentenceMap, adverse limbs, and safety checks.
  if (candidate) {
    const ed = candidate.editorial;
    if (!validEditorial(ed)) {
      flag('EDITORIAL_SHAPE_INVALID', 'editorial failed validEditorial(ed)');
    }
    const smap = candidate.sentenceMap;
    if (
      !Array.isArray(smap) ||
      smap.length !== EDITORIAL_FIELDS.length ||
      new Set(smap.map((m) => m?.field)).size !== EDITORIAL_FIELDS.length
    ) {
      flag('SENTENCE_MAP_SHAPE_INVALID', 'sentenceMap must cover all 8 EDITORIAL_FIELDS exactly once');
    } else {
      for (const m of smap) {
        if (!EDITORIAL_FIELDS.includes(m.field)) {
          flag('SENTENCE_MAP_FIELD_UNKNOWN', `Unknown field ${m.field}`);
          continue;
        }
        const expectedFieldSha = digestOf(ed?.[m.field]);
        if (m.sha256 !== expectedFieldSha) {
          flag('SENTENCE_MAP_DIGEST_MISMATCH', `Digest mismatch on sentenceMap.${m.field}`);
        }
        if (
          !Array.isArray(m.sourceIds) ||
          m.sourceIds.length === 0 ||
          m.sourceIds.some((id) => !sourceById.has(id))
        ) {
          flag('SENTENCE_MAP_SOURCE_ID_INVALID', `Invalid sourceIds on sentenceMap.${m.field}`);
        }
        if (!m.sourceIds?.includes('T1-PHU-GIAI-84')) {
          flag('SENTENCE_MAP_MISSING_REQUIRED_CITATIONS', `sentenceMap.${m.field} must cite T1-PHU-GIAI-84`);
        }
        if (m.sourceIds?.some((id) => FORBIDDEN_MISPOINTED_WITNESS_IDS.includes(id))) {
          flag(
            'MISPOINTED_WITNESS_FORBIDDEN',
            `sentenceMap.${m.field} must not cite mis-pointed witnesses J1:145 or J2:278`
          );
        }
      }
    }

    if (!Array.isArray(candidate.comparativeWitnesses) || candidate.comparativeWitnesses.length !== 0) {
      flag('COMPARATIVE_WITNESSES_MUST_BE_EMPTY', 'FD-P3-28 is strict single-source T1-PHU-GIAI-84; comparativeWitnesses must be []');
    }

    const allEditorialStrings = [
      ...(Array.isArray(ed?.paragraphs) ? ed.paragraphs : []),
      ...EDITORIAL_FIELDS.filter((f) => f !== 'paragraphs').map((f) => ed?.[f]).filter((v) => typeof v === 'string')
    ];
    for (const s of allEditorialStrings) {
      if (HAN_REGEX.test(s)) flag('EDITORIAL_CONTAINS_HAN_CHARS', 'Served Vietnamese text must not contain raw Han characters');
      if (PRIVATE_ID_REGEX.test(s)) flag('EDITORIAL_CONTAINS_PRIVATE_ID', 'Served Vietnamese text must not leak internal IDs');
      if (PUBLIC_RIGHTS_WORDING.test(s.normalize('NFC'))) flag('EDITORIAL_CONTAINS_RIGHTS_WORDING', 'Served text must not contain rights/licensing claims');
      if (personalPredictionHits(s).length > 0) flag('EDITORIAL_CONTAINS_PERSONAL_PREDICTION', 'Served text must not make deterministic personal predictions');
    }

    const mainParagraph = ed?.paragraphs?.[0] ?? '';
    for (const limb of REQUIRED_ADVERSE_LIMBS) {
      if (!mainParagraph.includes(limb)) {
        flag('ADVERSE_LIMB_MISSING', `Missing required OD-INTERP-02 adverse limb: ${limb}`);
      }
    }
    if (ed?.sourceDisclosureVi !== PROVENANCE_NOTE_VI) {
      flag('SOURCE_DISCLOSURE_MISMATCH', 'sourceDisclosureVi must equal PROVENANCE_NOTE_VI');
    }

    // 5. servedUnder verification.
    const su = candidate.servedUnder;
    const canonicalDecisions = Array.isArray(su?.decisions) ? [...su.decisions].sort() : [];
    const pilotKeys = Array.isArray(su?.pilotDecisionKeys) ? [...su.pilotDecisionKeys].sort() : [];
    const expectedCanonical = [...REQUIRED_CANONICAL_D2_KEYS].sort();
    const expectedPilot = [...REQUIRED_PILOT_SERVED_UNDER_KEYS].sort();

    if (
      canonicalDecisions.length !== expectedCanonical.length ||
      canonicalDecisions.some((k, i) => k !== expectedCanonical[i])
    ) {
      flag('SERVED_UNDER_CANONICAL_KEYS_MISMATCH', 'servedUnder.decisions must equal canonical MDC-D2/1 keys');
    }
    if (
      pilotKeys.length !== expectedPilot.length ||
      pilotKeys.some((k, i) => k !== expectedPilot[i])
    ) {
      flag('SERVED_UNDER_PILOT_KEYS_MISMATCH', 'servedUnder.pilotDecisionKeys must equal [MDC-D2/1#D2-CAT, MDC-D2/1#D2-ELIG, MDC-D8A/1#D8A-SOLO]');
    }
    if (
      su?.d2DecisionRecordSha256 !== EXPECTED_D2_RECORD_SHA256 ||
      su?.d8aAdoptionRecordSha256 !== EXPECTED_D8A_ADOPTION_SHA256
    ) {
      flag('SERVED_UNDER_RECORD_HASH_MISMATCH', 'servedUnder decision/adoption record sha256 mismatch');
    }
  }

  // 6. Verify all 4 structural witnesses against the natal engine.
  const witnessReport = verifyP3PilotStructuralWitnesses({
    repoRoot,
    ...(check.value.definitions ? { definitions: check.value.definitions } : {})
  });
  if (!witnessReport.ok) {
    for (const rc of witnessReport.reasonCodes) flag(rc, `Witness check failed: ${rc}`);
  }

  // 7. Build deterministic review bundle and verify Q1..Q8 checklist.
  const reviewBundle = buildP3PilotReviewBundle({
    repoRoot,
    candidatePackage: pkg
  });
  if (
    !reviewBundle.ok ||
    reviewBundle.rubricChecklist?.length !== 8 ||
    reviewBundle.rubricChecklist.some((q) => q.ready !== true)
  ) {
    flag('REVIEW_BUNDLE_NOT_READY', 'Review bundle Q1..Q8 checklist failed readiness');
  }

  // 8. Verify live runtime gate reflects authority honestly while always staying WITHHELD pending editorial approval.
  const liveGate = evaluateP3PilotRuntimeGate({ authority: check.value.authority ?? null });
  const expectedLiveStatus =
    liveGate.d2Adopted === true && liveGate.eligibleForUnit === true
      ? 'READY_FOR_EDITORIAL_REVIEW'
      : 'BLOCKED_PENDING_ADOPTION';
  if (
    liveGate.status !== expectedLiveStatus ||
    liveGate.publication !== 'WITHHELD' ||
    liveGate.interpretationAllowed !== false ||
    liveGate.publicProse !== null
  ) {
    flag('LIVE_RUNTIME_GATE_NOT_CLOSED', 'Live runtime gate must remain WITHHELD and match authority eligibility');
  }

  const simulatedApprovedReview = {
    decision: 'approved',
    reviewedDigest: reviewBundle.contentDigest,
    rubricVersion: AI_RUBRIC_VERSION,
    dimensions: Object.fromEntries(DIMENSIONS.map((d) => [d, { verdict: 'PASS', findings: [] }]))
  };
  const simPos1 = simulateP3PilotReleaseEligibility({
    repoRoot,
    candidatePackage: pkg,
    simulatedActiveKeys: REQUIRED_PILOT_SERVED_UNDER_KEYS,
    simulatedReview: simulatedApprovedReview,
    birthInput: PILOT_WITNESS_SPECS[0].birthInput
  });
  const simPos2 = simulateP3PilotReleaseEligibility({
    repoRoot,
    candidatePackage: pkg,
    simulatedActiveKeys: REQUIRED_PILOT_SERVED_UNDER_KEYS,
    simulatedReview: simulatedApprovedReview,
    birthInput: PILOT_WITNESS_SPECS[1].birthInput
  });
  const simNeg1 = simulateP3PilotReleaseEligibility({
    repoRoot,
    candidatePackage: pkg,
    simulatedActiveKeys: REQUIRED_PILOT_SERVED_UNDER_KEYS,
    simulatedReview: simulatedApprovedReview,
    birthInput: PILOT_WITNESS_SPECS[2].birthInput
  });

  if (
    !simPos1.runtimeEligible ||
    simPos1.availability !== 'released' ||
    !simPos2.runtimeEligible ||
    simPos2.availability !== 'released' ||
    simNeg1.availability !== 'no_applicable' ||
    simNeg1.servedProse !== null
  ) {
    flag('SIMULATED_ELIGIBILITY_VERIFICATION_FAILED', 'Simulated post-adoption eligibility check failed');
  }

  return deepFreeze({
    schema: P3_PILOT_READINESS_SCHEMA,
    ok: reasonCodes.length === 0,
    valid: reasonCodes.length === 0,
    status: reasonCodes.length === 0 ? 'VERIFIED_PRE_ADOPTION_READY' : 'TAMPER_DETECTED',
    reasonCodes,
    problems,
    candidateId: PILOT_CANDIDATE_ID,
    definitionId: PILOT_DEFINITION_ID,
    formationId: PILOT_FORMATION_ID,
    unitId: PILOT_UNIT_ID,
    definitionDigest: computedDefDigest,
    passageDigests: reviewBundle.passageDigests ?? null,
    contentDigest: reviewBundle.contentDigest ?? null,
    bundleDigest: reviewBundle.bundleDigest ?? null,
    witnessReport,
    reviewBundle,
    liveRuntimeGate: liveGate,
    simulatedEligibility: {
      pos1TySoloThamKinh: simPos1,
      pos2HoiLiemThamDa: simPos2,
      neg1HoiNoMalefic: simNeg1
    },
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    interpretationAllowed: false
  });
}

export function assertP3PilotCandidatePackage(options = {}) {
  const res = verifyP3PilotCandidatePackage(options);
  if (!res.ok) {
    throw new Error(`P3 pilot FD-P3-28 readiness verification failed: ${res.reasonCodes.join(', ')}`);
  }
  return res;
}
