#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { PALACE_FUNCTION_ORDER } from '../../../../backend/src/engine/palaceCatalog.js';
import { listCatalogStars } from '../../../../backend/src/engine/starCatalog.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import { castLocalChart, LOCAL_PROFILE } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { prepareV3Chart, evaluateV3Condition, classifyApplicability } from '../../../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import { applyJsonPatchVerified, INVENTORY_PATH } from '../../../../backend/src/knowledge/semantics/interpretationV3/wave2Reconciliation.js';
import { personalPredictionHits } from '../../../../backend/src/knowledge/semantics/personalPrediction.js';
import { tokenOf, rightsWordingIn } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { readReport, reportConsistencyProblem, BLOCKING_SEVERITIES } from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';
import { formationChartRecord, prepareFormationChart } from '../../../../backend/src/knowledge/semantics/formationsV3/chartFacts.js';
import {
  CANONICAL_FORMATION_LIFECYCLE_STATES,
  FORMATION_DEFINITIONS_V1,
  FORMATION_DEFINITIONS_CATALOG_V1,
  FORMATION_DEFINITIONS_CATALOG_V2,
  FORMATION_DEFINITIONS_W1_PURE_7,
  FORMATION_DEFINITIONS_W1_EXT_33,
  FORMATION_DEFINITIONS_PHASE5B_MING_W1,
  evaluateFormationTree,
  evaluateDynamicFormationLifecycle,
} from '../../../../backend/src/knowledge/semantics/formationsV3/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const PKG_DIR = __dirname;
export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_REL = 'docs/engineering/release-preparation/phase5d1-editorial-and-evidence-recovery';

const LOCAL_PATH_RE = new RegExp(`(?:(?:^|[^A-Za-z0-9+.-])[A-Za-z]:[\\\\/]|${'file:'}///|/(?:Users|home)/|\\\\\\\\[A-Za-z0-9._-]+\\\\[A-Za-z0-9._-]+)`, 'u');
const HEX64_RE = /^[0-9a-f]{64}$/;
const HAN_RE = /\p{Script=Han}/u;
const EXPECTED_CAST_KEYS = Object.freeze(['day', 'gender', 'hour', 'month', 'year']);
const EXPECTED_PARENT_CONVERSATION_ID = '19215a48-c883-40e9-a3a5-76b4fc56037c';

const EXPECTED_WS1_UNIT_IDS = Object.freeze([
  'P2:huu_bat:menh:2',
  'P2:huu_bat:menh:3',
  'P2:ta_phu:no_boc:2',
  'P2:that_sat:quan_loc:1',
  'P2:thai_am:quan_loc:1',
  'P2M3:pha_quan:menh:25',
  'P2M3:pha_quan:menh:26',
  'P2M3:pha_quan:menh:27',
  'P2M3:pha_quan:menh:28',
  'P2M3:pha_quan:menh:29',
]);

// Independently locked F5-S1 witness contracts (F14) — never derived from editable JSON fields.
const CANONICAL_WS2_WITNESS_CONTRACTS = Object.freeze({
  'W-F5S1-NEG-SEX-PARITY': Object.freeze({ role: 'NEGATIVE', gender: -1, tuViInMenh: true, expectedFrozenCore: 'UNRESOLVED', expectedF5S1Core: 'DOES_NOT_APPLY', expectedPostErshaRuling: 'DOES_NOT_APPLY' }),
  'W-F5S1-NEG-MALE-HOST-ABSENT': Object.freeze({ role: 'NEGATIVE', gender: 1, tuViInMenh: false, expectedFrozenCore: 'DOES_NOT_APPLY', expectedF5S1Core: 'DOES_NOT_APPLY', expectedPostErshaRuling: 'DOES_NOT_APPLY' }),
  'W-F5S1-UNR-MALE-PARITY-TWIN': Object.freeze({ role: 'UNRESOLVED', gender: 1, tuViInMenh: true, expectedFrozenCore: 'UNRESOLVED', expectedF5S1Core: 'UNRESOLVED', expectedPostErshaRuling: 'DEPENDS_ON_ERSHA_RULING' }),
  'W-F5S1-UNR-NOW-CANDIDATE-POS-MAL-SAT': Object.freeze({ role: 'UNRESOLVED_NOW_FUTURE_POSITIVE_CANDIDATE_A', gender: 1, tuViInMenh: true, expectedFrozenCore: 'UNRESOLVED', expectedF5S1Core: 'UNRESOLVED', expectedPostErshaRuling: 'APPLIES_IF_TWO_MALEFIC_SAT' }),
  'W-F5S1-UNR-NOW-CANDIDATE-POS-THAT-SAT-PHA-QUAN': Object.freeze({ role: 'UNRESOLVED_NOW_FUTURE_POSITIVE_CANDIDATE_B', gender: 1, tuViInMenh: true, expectedFrozenCore: 'UNRESOLVED', expectedF5S1Core: 'UNRESOLVED', expectedPostErshaRuling: 'APPLIES_IF_THAT_SAT_PHA_QUAN_OR_SIX_SAT' }),
  'W-F5S1-UNR-NOW-FUTURE-NEG-ZERO-SAT': Object.freeze({ role: 'UNRESOLVED_NOW_FUTURE_NEGATIVE_CONTROL', gender: 1, tuViInMenh: true, expectedFrozenCore: 'UNRESOLVED', expectedF5S1Core: 'UNRESOLVED', expectedPostErshaRuling: 'DOES_NOT_APPLY' }),
});

// Independently locked supported 7-file repo snapshots (P5D1-R2 + POST_PHASE6A) — prevents repinned manifest bypass.
export const CANONICAL_SUPPORTED_SNAPSHOT_FILES = Object.freeze({
  ORIGIN_MAIN: Object.freeze({
    'docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/phase4-derived-cell-reassessment.v1.json': '0072d98c66cddf63a1d3e08d448b552dbc1f6f2bda956232fc5d4ce706ca7589',
    'backend/src/knowledge/v3Release/v3-release.v1.json': '2164e9a5058dac127b73be801241df2ca9e9795375b0f8d6af827ff032ddbec8',
    'backend/src/knowledge/semantics/formationsV3/lifecycleEngine.js': '1e32cc9319d59a27f4d7e863477e3aedea7adfad62af1c38deeb39787175275b',
    'backend/src/knowledge/semantics/formationsV3/formationLifecycleMetadata.js': 'ef1766bb4d4d043de431d5d8d8aabc8fcb8e0e96e036ad41f952434ae8510468',
    'backend/src/knowledge/semantics/formationsV3/scope006FormationReadiness.js': 'a43b1c610d1af40527ed9a432e4e027f18cd57c1c5a1f2c9eda6a6a060f19a86',
    'backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js': '1d0b09cee4d389d9f95b93a5deb0164924e1281df416cf022468a0b47d538155',
    'backend/private/formationsV3Ext/declarativePhaseCatalog.js': '2141956057790adfd8fc65e330626151333fa2f4710662b143812c41092bf4c7',
  }),
  POST_PR1108: Object.freeze({
    'docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/phase4-derived-cell-reassessment.v1.json': 'd2b8828834fe8c87f0e620993a603e6d6bdfe59c7780158068131ea2592795cd',
    'backend/src/knowledge/v3Release/v3-release.v1.json': 'b4faf5b7a1526a962e28d309c5f506c9c5562db6760fa92a892e602ca77a6b90',
    'backend/src/knowledge/semantics/formationsV3/lifecycleEngine.js': 'b2966b00e5a17366821633b8a34f7cbf7a75bbcfb6e9462ced8eb32029bcd6af',
    'backend/src/knowledge/semantics/formationsV3/formationLifecycleMetadata.js': '5d8da504e4fdc45553ea12e72badb420970a79b741476a297e848873ed7a1a23',
    'backend/src/knowledge/semantics/formationsV3/scope006FormationReadiness.js': 'f2d17484a20785df66cdff2ee3d7044b1138855bd9d692c57ffe9b1da8d96608',
    'backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js': 'fc8d61e9bb41226672883960b741b1aacf0f3c56c7343015c4285b84676a86cb',
    'backend/private/formationsV3Ext/declarativePhaseCatalog.js': '12a721011af77ad687f0e9d833fbcb44a2f842206344398eeb10cf4ecc8f0118',
  }),
  POST_PHASE6A: Object.freeze({
    'docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/phase4-derived-cell-reassessment.v1.json': 'd2b8828834fe8c87f0e620993a603e6d6bdfe59c7780158068131ea2592795cd',
    'backend/src/knowledge/v3Release/v3-release.v1.json': 'b4faf5b7a1526a962e28d309c5f506c9c5562db6760fa92a892e602ca77a6b90',
    'backend/src/knowledge/semantics/formationsV3/lifecycleEngine.js': '2a7d1a74352d5d116485736a557f73a6c2dbbfbf488a30099b99b7b5c6d91e3b',
    'backend/src/knowledge/semantics/formationsV3/formationLifecycleMetadata.js': 'b3fd39c405efd51a80fbd1311803b1172374a5136dcbd99e15b7bf884ba4d8fd',
    'backend/src/knowledge/semantics/formationsV3/scope006FormationReadiness.js': '55518bdda23a7b31b76286ae7e94c3eb83d2774bd111296fe871863515947c21',
    'backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js': '7cfb109f1f7127caf7db3bba72f1a63fdc2f3b1097a0db3749917368b5bbc39a',
    'backend/private/formationsV3Ext/declarativePhaseCatalog.js': 'e0dbb7b1af0fdaf2b7ca42a50624582c3022501db8231f75eff00eefaac46e44',
  }),
});

// Independently locked POST_PHASE6A F13 expectation overrides (applied ONLY when all 7 repo files match POST_PHASE6A).
// Keeps all PR #1109 historical JSON artifacts and packageSha256 byte-for-byte immutable while enforcing
// exact Q-19.5 breaker semantics wired on FD-V11A and FD-V38A/B in Phase 6A (PR #1113).
export const CANONICAL_POST_PHASE6A_F13_OVERRIDES = Object.freeze({
  'ADV-CE-01': Object.freeze({
    directLookupFound: true,
    resolvedDefinitionId: 'FD-V38A',
    expectedAnchors: Object.freeze(['menh', 'quan_loc']),
    expectedLifecycleState: 'NOT_APPLICABLE',
    requiredMissingPredicates: Object.freeze(['FD-V38A:breaker_q19_5:UNRESOLVED']),
  }),
  'ADV-CE-10': Object.freeze({
    directLookupFound: true,
    resolvedDefinitionId: 'FD-V11A',
    expectedAnchors: Object.freeze(['menh', 'quan_loc']),
    expectedLifecycleState: 'NOT_APPLICABLE',
    requiredMissingPredicates: Object.freeze(['FD-V11A:breaker_q19_5:UNRESOLVED']),
  }),
  'ADV-CE-11': Object.freeze({
    directLookupFound: true,
    resolvedDefinitionId: 'FD-V11A',
    expectedAnchors: Object.freeze(['menh', 'quan_loc']),
    expectedLifecycleState: 'EXPLICITLY_UNRESOLVED',
    requiredMissingPredicates: Object.freeze(['FD-V11A:breaker_q19_5:UNRESOLVED']),
  }),
});

export function isTrackedLifecyclePredicate(pred) {
  return (
    typeof pred === 'string' &&
    (pred.startsWith('combo_19:breaker_companion_q3_t1_ma') ||
      pred.startsWith('FD-V05A:breaker_q19_5') ||
      pred.startsWith('FD-V11A:breaker_q19_5') ||
      pred.startsWith('FD-V38A:breaker_q19_5') ||
      pred.startsWith('FD-V38B:breaker_q19_5'))
  );
}

export function resolveWs5Expectation(entry, snapshotId) {
  if (!Object.hasOwn(CANONICAL_SUPPORTED_SNAPSHOT_FILES, snapshotId)) return null;
  const baseSnapshotId = snapshotId === 'POST_PHASE6A' ? 'POST_PR1108' : snapshotId;
  const baseExp = entry?.expectationsBySnapshot?.[baseSnapshotId];
  if (!baseExp) return null;
  if (snapshotId === 'POST_PHASE6A' && Object.hasOwn(CANONICAL_POST_PHASE6A_F13_OVERRIDES, entry.id)) {
    return CANONICAL_POST_PHASE6A_F13_OVERRIDES[entry.id];
  }
  return baseExp;
}

// Independently locked F13 witness contracts (P5D1-R2) — cannot be bypassed by repinning manifest + ws5 JSONs alone.
const CANONICAL_F13_CONTRACTS = Object.freeze({
  'LC-C19-POS-CLEAN': Object.freeze({
    ORIGIN_MAIN: Object.freeze({ directLookupFound: true, resolvedDefinitionId: 'FD-P3-19', expectedAnchors: Object.freeze(['menh']), expectedLifecycleState: 'FULLY_SATISFIED_THANH_CACH', requiredMissingPredicates: Object.freeze([]) }),
    POST_PR1108: Object.freeze({ directLookupFound: true, resolvedDefinitionId: 'FD-P3-19', expectedAnchors: Object.freeze(['menh']), expectedLifecycleState: 'EXPLICITLY_UNRESOLVED', requiredMissingPredicates: Object.freeze(['combo_19:breaker_companion_q3_t1_ma:UNRESOLVED']) }),
  }),
  'LC-C19-COFIRE-TU-MA': Object.freeze({
    ORIGIN_MAIN: Object.freeze({ directLookupFound: true, resolvedDefinitionId: 'FD-P3-19', expectedAnchors: Object.freeze(['menh']), expectedLifecycleState: 'FULLY_SATISFIED_THANH_CACH', requiredMissingPredicates: Object.freeze([]) }),
    POST_PR1108: Object.freeze({ directLookupFound: true, resolvedDefinitionId: 'FD-P3-19', expectedAnchors: Object.freeze(['menh']), expectedLifecycleState: 'EXPLICITLY_UNRESOLVED', requiredMissingPredicates: Object.freeze(['combo_19:breaker_companion_q3_t1_ma:UNRESOLVED']) }),
  }),
  'LC-C05-POS': Object.freeze({
    ORIGIN_MAIN: Object.freeze({ directLookupFound: true, resolvedDefinitionId: 'FD-V05A', expectedAnchors: Object.freeze(['menh', 'quan_loc']), expectedLifecycleState: 'FULLY_SATISFIED_THANH_CACH', requiredMissingPredicates: Object.freeze([]) }),
    POST_PR1108: Object.freeze({ directLookupFound: true, resolvedDefinitionId: 'FD-V05A', expectedAnchors: Object.freeze(['menh', 'quan_loc']), expectedLifecycleState: 'EXPLICITLY_UNRESOLVED', requiredMissingPredicates: Object.freeze(['FD-V05A:breaker_q19_5:UNRESOLVED']) }),
  }),
  'ADV-CE-02': Object.freeze({
    ORIGIN_MAIN: Object.freeze({ directLookupFound: true, resolvedDefinitionId: 'FD-V05A', expectedAnchors: Object.freeze(['menh', 'quan_loc']), expectedLifecycleState: 'FULLY_SATISFIED_THANH_CACH', requiredMissingPredicates: Object.freeze([]) }),
    POST_PR1108: Object.freeze({ directLookupFound: true, resolvedDefinitionId: 'FD-V05A', expectedAnchors: Object.freeze(['menh', 'quan_loc']), expectedLifecycleState: 'EXPLICITLY_UNRESOLVED', requiredMissingPredicates: Object.freeze(['FD-V05A:breaker_q19_5:UNRESOLVED']) }),
  }),
  'ADV-CE-03': Object.freeze({
    ORIGIN_MAIN: Object.freeze({ directLookupFound: true, resolvedDefinitionId: 'FD-V05A', expectedAnchors: Object.freeze(['menh', 'quan_loc']), expectedLifecycleState: 'FULLY_SATISFIED_THANH_CACH', requiredMissingPredicates: Object.freeze([]) }),
    POST_PR1108: Object.freeze({ directLookupFound: true, resolvedDefinitionId: 'FD-V05A', expectedAnchors: Object.freeze(['menh', 'quan_loc']), expectedLifecycleState: 'EXPLICITLY_UNRESOLVED', requiredMissingPredicates: Object.freeze(['FD-V05A:breaker_q19_5:UNRESOLVED']) }),
  }),
  'LC-W1-C58-COND-MATCH-EXC-UNRESOLVED': Object.freeze({
    ORIGIN_MAIN: Object.freeze({ directLookupFound: false, resolvedDefinitionId: 'FD-P58', expectedAnchors: Object.freeze(['menh']), expectedLifecycleState: 'EXPLICITLY_UNRESOLVED', requiredMissingPredicates: Object.freeze([]) }),
    POST_PR1108: Object.freeze({ directLookupFound: true, resolvedDefinitionId: 'W3-W1-COMBO_58', expectedAnchors: Object.freeze(['menh']), expectedLifecycleState: 'EXPLICITLY_UNRESOLVED', requiredMissingPredicates: Object.freeze([]) }),
  }),
  'LC-W1-C58-NEARMISS-NO-HOA-KY': Object.freeze({
    ORIGIN_MAIN: Object.freeze({ directLookupFound: false, resolvedDefinitionId: 'FD-P58', expectedAnchors: Object.freeze(['menh']), expectedLifecycleState: 'EXPLICITLY_UNRESOLVED', requiredMissingPredicates: Object.freeze([]) }),
    POST_PR1108: Object.freeze({ directLookupFound: true, resolvedDefinitionId: 'W3-W1-COMBO_58', expectedAnchors: Object.freeze(['menh']), expectedLifecycleState: 'EXPLICITLY_UNRESOLVED', requiredMissingPredicates: Object.freeze([]) }),
  }),
});

const LIFECYCLE_DEEP_SEMANTICS_REL =
  'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/lifecycle-deep-semantics.v1.json';

// Independently locked pre-BUG-4 target LF SHA-256s (9 canonical targets: 8 JSON + 1 Markdown).
// Prevents repinning targetBeforeLfSha256 in bug4-source-attribution-remediation.v1.json.
export const CANONICAL_PRE_BUG4_TARGET_SHAS = Object.freeze({
  'docs/engineering/release-preparation/formation-completion-2026-12/candidates/thach-trung-an-ngoc/candidate.authored.json':
    'e6eaa369e136ac7c05acc5119e852f824b555f29f12ed227b24896bb9fc8e5f9',
  'docs/engineering/release-preparation/formation-completion-2026-12/candidates/thach-trung-an-ngoc/witnesses.engine-cast.json':
    '7ca87fb8ec6fd0fc90c4054cee3ef01bbc2a356c1476dd93116fa741afd0162e',
  'docs/engineering/release-preparation/formation-completion-2026-12/candidates/nhat-nguyet-giap-menh/candidate.authored.json':
    'e540bccfc4abf1eb3f854976a88470cf2b03ce36ae2e66bf8f98b10c5e82199f',
  'docs/engineering/release-preparation/formation-completion-2026-12/candidates-wave4/khong-kiep-giap-menh/candidate.authored.json':
    '72bd095669500285a490095b3f42f27b9b16735fc8056a9a0f9361f5a8e0603f',
  'docs/engineering/release-preparation/formation-completion-2026-12/candidates-wave4/kinh-da-giap-menh/candidate.authored.json':
    '2fb0b8dfbfeabd72b066d19240be3f977896bb885ab9df77bd9d4159d620c832',
  'docs/engineering/release-preparation/formation-completion-2026-12/candidates/nhat-nguyet-giap-tai/candidate.authored.json':
    'c76a3b60701f5dd7673f4cd4a6d75adf8a3d938b379419dea8a6bfbaf4dc1940',
  'docs/engineering/release-preparation/formation-completion-2026-12/bucket-c-blocker-closure-plan/bucket-c-blocker-closure-plan.v1.json':
    '1fab188aacc4e21c0420cd3eb2e9a718462bfdfe2013609ec459a4536ed31c44',
  'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/lifecycle-deep-semantics.v1.json':
    '0a3ac5bc30adf7c5e8aad13577385e8edeaeb34c7886b820ab924532d64fb29f',
  'docs/engineering/release-preparation/formation-completion-2026-12/bucket-c-blocker-closure-plan/README.md':
    '1a063f6a47b512202d63cfe3a386f4598185b2c67e133718579bc70fe1beb627',
});

// Independently locked post-BUG-4 target LF SHA-256s (9 canonical targets: 8 JSON + 1 Markdown).
// Enables atomic dual-state verification (PRE_BUG4_STAGED vs POST_BUG4_APPLIED) while keeping
// all historical PR #1109 JSON artifacts and packageSha256 byte-for-byte immutable.
export const CANONICAL_POST_BUG4_TARGET_SHAS = Object.freeze({
  'docs/engineering/release-preparation/formation-completion-2026-12/candidates/thach-trung-an-ngoc/candidate.authored.json':
    '60fcd349548ed1eb74d5b4f92f21342990a49285ea1f7cea001ca7d0ed8f0e74',
  'docs/engineering/release-preparation/formation-completion-2026-12/candidates/thach-trung-an-ngoc/witnesses.engine-cast.json':
    '637893826f539a8b76802d237b7fcc28aedd42d54e97232b27e87edf0fd290bc',
  'docs/engineering/release-preparation/formation-completion-2026-12/candidates/nhat-nguyet-giap-menh/candidate.authored.json':
    '6caaa90b3070b7834c55f924b6572bb9c29aa247d516726587e48b46fe7c7bac',
  'docs/engineering/release-preparation/formation-completion-2026-12/candidates-wave4/khong-kiep-giap-menh/candidate.authored.json':
    '6b2f83ef0e9b01c7c5dc3810b49203fb8ec084d8715886f29322e16c52720f36',
  'docs/engineering/release-preparation/formation-completion-2026-12/candidates-wave4/kinh-da-giap-menh/candidate.authored.json':
    'b45c8965cd83cbae2f39619e5271434c45bbbd2e89ea6e04586d406ce0117fc9',
  'docs/engineering/release-preparation/formation-completion-2026-12/candidates/nhat-nguyet-giap-tai/candidate.authored.json':
    '81060408ab68d799e033068d409da174f319a09753d9892bf9aa059acc8594ff',
  'docs/engineering/release-preparation/formation-completion-2026-12/bucket-c-blocker-closure-plan/bucket-c-blocker-closure-plan.v1.json':
    '8b2ee3814aa110bfe5bc81db13a602c7b8a5caf5c0564c9a3c6619f4137d02a4',
  'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/lifecycle-deep-semantics.v1.json':
    'ee7bae61fc1bcca0aca9be431486b50f60c232ce75f432f436f34facec9effc6',
  'docs/engineering/release-preparation/formation-completion-2026-12/bucket-c-blocker-closure-plan/README.md':
    '917bc3cbabd2e01cc91b6da054c317f733fc307de021fad60c315be4d7fc3abd',
});

// Independently locked canonical SHA-256 of lifecycle-deep-semantics.v1.json excluding ONLY /entries/8/phaCach/rule.
export const CANONICAL_LIFECYCLE_DEEP_SEMANTICS_SLICE_SHA256 =
  '652af93d400187f2adf226b27eb452d43fc487c73f9c7a16d0ac62feebe0504a';

const REQUIRED_README_GOVERNANCE_LOCKS = Object.freeze([
  'status: "INERT"',
  'publication: "WITHHELD"',
  'editorialRelease: "WITHHELD"',
  'interpretationAllowed: false',
  'publicExposure: false',
  'ownerAuthorized: false',
  'releaseAuthorized: false',
  'isPermissionToPublish: false',
  'claimedReleasedDelta: 0',
  'sourceAuthentication: "UNRESOLVED"',
  'rights: "UNRESOLVED"',
  'winner: null',
  'netting: false',
  'scoring: "NONE"',
]);

const FOUR_SAT = new Set(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh']);
const SIX_SAT = new Set(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']);
const CATALOG_STARS = new Map(listCatalogStars().map((s) => [s.starId, s]));
const VALID_PALACE_IDS = new Set(PALACE_FUNCTION_ORDER);

const DEFAULT_FORMATIONS_RUNTIME = Object.freeze({
  formationChartRecord,
  prepareFormationChart,
  evaluateFormationTree,
  evaluateDynamicFormationLifecycle,
  CANONICAL_FORMATION_LIFECYCLE_STATES,
  FORMATION_DEFINITIONS_V1,
  FORMATION_DEFINITIONS_CATALOG_V1,
  FORMATION_DEFINITIONS_CATALOG_V2,
  FORMATION_DEFINITIONS_W1_PURE_7,
  FORMATION_DEFINITIONS_W1_EXT_33,
  FORMATION_DEFINITIONS_PHASE5B_MING_W1,
});

const palaceOf = (ch, fid) => ch.palaces.find((p) => p.functionId === fid);
const thanPalaceOf = (ch) =>
  ch.palaces.find((p) => p.isThan || (ch.thanPalaceId != null && String(p.branchId) === String(ch.thanPalaceId)));
const hasStar = (p, sid) => (p?.stars || []).some((s) => s.starId === sid);

const FACT_VERIFIERS = Object.freeze({
  menhBranch: (ch, expected) => palaceOf(ch, 'menh')?.branchName === expected,
  menhId: (ch, expected) => Number(ch.menhPalaceId) === expected && palaceOf(ch, 'menh')?.branchId === expected,
  tatAchBranch: (ch, expected) => palaceOf(ch, 'tat_ach')?.branchName === expected,
  taiBachBranch: (ch, expected) => palaceOf(ch, 'tai_bach')?.branchName === expected,
  thanBranch: (ch, expected) => thanPalaceOf(ch)?.branchName === expected,
  thienMaAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'thien_ma') === expected,
  locTonAtThienDi: (ch, expected) => hasStar(palaceOf(ch, 'thien_di'), 'loc_ton') === expected,
  locTonAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'loc_ton') === expected,
  tuViAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'tu_vi') === expected,
  cuMonAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'cu_mon') === expected,
  cuMonAtThan: (ch, expected) => hasStar(thanPalaceOf(ch), 'cu_mon') === expected,
  thienPhuAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'thien_phu') === expected,
  vuKhucAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'vu_khuc') === expected,
  thienCoAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'thien_co') === expected,
  phuThiMaHinhAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'thien_hinh') === expected,
  diaKhongAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'dia_khong') === expected,
  diaKhongAtTatAch: (ch, expected) => hasStar(palaceOf(ch, 'tat_ach'), 'dia_khong') === expected,
  hasSunOrMoonAtTatAch: (ch, expected) =>
    (hasStar(palaceOf(ch, 'tat_ach'), 'thai_duong') || hasStar(palaceOf(ch, 'tat_ach'), 'thai_am')) === expected,
  hasSunOrMoonAtMenh: (ch, expected) =>
    (hasStar(palaceOf(ch, 'menh'), 'thai_duong') || hasStar(palaceOf(ch, 'menh'), 'thai_am')) === expected,
  tuMaMarkerAtMenh: (ch, expected) => {
    const m = palaceOf(ch, 'menh');
    return Boolean(m?.isTuan || m?.isTriet) === expected;
  },
  tuMaTrietAtMenh: (ch, expected) => Boolean(palaceOf(ch, 'menh')?.isTriet) === expected,
  trietAtMenh: (ch, expected) => Boolean(palaceOf(ch, 'menh')?.isTriet) === expected,
  tuanAtMenh: (ch, expected) => Boolean(palaceOf(ch, 'menh')?.isTuan) === expected,
});

const lf = (s) => s.replace(/\r\n/g, '\n');
export const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');
export const canonicalJson = (v) =>
  Array.isArray(v)
    ? `[${v.map(canonicalJson).join(',')}]`
    : v && typeof v === 'object'
      ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonicalJson(v[k])}`).join(',')}}`
      : JSON.stringify(v);
export const canonicalSha256 = (v) => sha256Lf(canonicalJson(v));

function resolveContainedFile(baseDir, relPath, label) {
  if (typeof relPath !== 'string' || relPath.length === 0 || relPath.includes('\0') || relPath.includes('\\')) {
    throw new Error(`PATH_TRAVERSAL_FORBIDDEN:${label}`);
  }
  if (path.isAbsolute(relPath)) throw new Error(`PATH_TRAVERSAL_FORBIDDEN:${label}`);
  const segments = relPath.split('/');
  if (segments.some((seg) => seg === '' || seg === '.' || seg === '..')) {
    throw new Error(`PATH_TRAVERSAL_FORBIDDEN:${label}`);
  }
  const baseReal = fs.realpathSync(baseDir);
  const resolved = path.resolve(baseReal, ...segments);
  const prefix = baseReal.endsWith(path.sep) ? baseReal : `${baseReal}${path.sep}`;
  if (!resolved.startsWith(prefix)) throw new Error(`PATH_TRAVERSAL_FORBIDDEN:${label}`);
  const stat = fs.lstatSync(resolved);
  if (stat.isSymbolicLink() || !stat.isFile()) throw new Error(`SYMLINK_OR_NON_FILE_FORBIDDEN:${label}`);
  const realResolved = fs.realpathSync(resolved);
  if (!realResolved.startsWith(prefix)) throw new Error(`PATH_TRAVERSAL_FORBIDDEN:${label}`);
  return realResolved;
}

function stripPkgPrefix(relPath, label) {
  const expectedPrefix = `${PKG_REL}/`;
  if (typeof relPath !== 'string' || !relPath.startsWith(expectedPrefix)) {
    throw new Error(`PKG_PREFIX_MISSING:${label}`);
  }
  return relPath.slice(expectedPrefix.length);
}

function assertHygiene(absPath, relLabel) {
  const raw = fs.readFileSync(absPath);
  if (raw.includes(0x0d)) throw new Error(`CRLF_FORBIDDEN:${relLabel}`);
  if (raw.length === 0 || raw.at(-1) !== 0x0a) throw new Error(`MISSING_FINAL_LF:${relLabel}`);
  const text = raw.toString('utf8');
  if (/[ \t]+$/m.test(text)) throw new Error(`TRAILING_WHITESPACE:${relLabel}`);
  if (LOCAL_PATH_RE.test(text)) throw new Error(`LOCAL_PATH_LEAK:${relLabel}`);
  return { raw, text };
}

function assertGovernanceLocks(doc, label) {
  const expected = {
    status: 'INERT',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    ownerAuthorized: false,
    releaseAuthorized: false,
    isPermissionToPublish: false,
    claimedReleasedDelta: 0,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    winner: null,
    netting: false,
    scoring: 'NONE',
  };
  for (const [k, v] of Object.entries(expected)) {
    if (doc?.[k] !== v) throw new Error(`GOVERNANCE_LOCK_BROKEN:${label}:${k}:${String(doc?.[k])}`);
  }
}

function assertValidBirthCast(cast, label) {
  if (!cast || typeof cast !== 'object' || Array.isArray(cast)) {
    throw new Error(`INVALID_WITNESS_CAST:${label}:NOT_OBJECT`);
  }
  const keys = Object.keys(cast).sort();
  if (JSON.stringify(keys) !== JSON.stringify(EXPECTED_CAST_KEYS)) {
    throw new Error(`INVALID_WITNESS_CAST:${label}:BAD_KEYS`);
  }
  const { year, month, day, hour, gender } = cast;
  for (const [k, v] of Object.entries(cast)) {
    if (!Number.isInteger(v)) throw new Error(`INVALID_WITNESS_CAST:${label}:NON_INT_${k}`);
  }
  if (year < 1900 || year > 2100) throw new Error(`INVALID_WITNESS_CAST:${label}:YEAR_RANGE`);
  if (month < 1 || month > 12) throw new Error(`INVALID_WITNESS_CAST:${label}:MONTH_RANGE`);
  if (day < 1 || day > 31) throw new Error(`INVALID_WITNESS_CAST:${label}:DAY_RANGE`);
  if (hour < 0 || hour > 23) throw new Error(`INVALID_WITNESS_CAST:${label}:HOUR_RANGE`);
  if (gender !== 1 && gender !== -1) throw new Error(`INVALID_WITNESS_CAST:${label}:GENDER`);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) {
    throw new Error(`INVALID_WITNESS_CAST:${label}:CALENDAR_ROLLOVER`);
  }
  let res;
  try {
    res = castLocalChart({ name: '', ...cast });
  } catch (err) {
    throw new Error(`INVALID_WITNESS_CAST:${label}:${err?.message || 'CAST_FAILED'}`);
  }
  if (res?.normalizedChart?.ok !== true) throw new Error(`INVALID_WITNESS_CAST:${label}:CHART_NOT_OK`);
  return res;
}

function evalV3CandidateCore(cand, handle) {
  const cond = evaluateV3Condition(cand.condition, handle);
  const excl = cand.exclusion ? evaluateV3Condition(cand.exclusion, handle) : null;
  const host = evaluateV3Condition({ op: 'star_present', target: 'menh', starId: 'tu_vi' }, handle);
  if (cond.invalid || excl?.invalid || host.invalid) return 'NOT_EVALUABLE';
  const c =
    host.status === 'NO_MATCH' || cond.status === 'NO_MATCH'
      ? 'NO_MATCH'
      : host.status === 'UNRESOLVED' || cond.status === 'UNRESOLVED'
        ? 'UNRESOLVED'
        : 'MATCH';
  return classifyApplicability(c, excl ? excl.status : null, false);
}

function tptcStarsOf(chart, starSet) {
  const menhId = Number(chart.menhPalaceId);
  const tptc = new Set([menhId, ((menhId - 1 + 4) % 12) + 1, ((menhId - 1 + 6) % 12) + 1, ((menhId - 1 + 8) % 12) + 1]);
  return chart.palaces
    .filter((p) => tptc.has(Number(p.branchId)))
    .flatMap((p) => p.stars.filter((s) => starSet.has(s.starId)).map((s) => s.starId))
    .sort();
}

function resolveJsonPointer(doc, pointer) {
  if (typeof pointer !== 'string' || !pointer.startsWith('/')) {
    throw new Error(`BUG4_INVALID_JSON_POINTER:${String(pointer)}`);
  }
  const parts = pointer.slice(1).split('/').map((seg) => seg.replace(/~1/g, '/').replace(/~0/g, '~'));
  let cur = doc;
  for (const part of parts) {
    if (Array.isArray(cur)) {
      if (!/^(?:0|[1-9][0-9]*)$/.test(part)) throw new Error(`BUG4_INVALID_JSON_POINTER:${pointer}`);
      const idx = Number(part);
      if (idx < 0 || idx >= cur.length) throw new Error(`BUG4_INVALID_JSON_POINTER:${pointer}`);
      cur = cur[idx];
    } else if (cur && typeof cur === 'object' && Object.hasOwn(cur, part)) {
      cur = cur[part];
    } else {
      throw new Error(`BUG4_INVALID_JSON_POINTER:${pointer}`);
    }
  }
  return cur;
}

export function lifecycleDeepSemanticsSliceSha256(doc) {
  if (!Array.isArray(doc?.entries) || !doc.entries[8]?.phaCach || typeof doc.entries[8].phaCach.rule !== 'string') {
    throw new Error('BUG4_LIFECYCLE_SEMANTIC_SLICE_SCHEMA_INVALID');
  }
  const clone = structuredClone(doc);
  delete clone.entries[8].phaCach.rule;
  return canonicalSha256(clone);
}

function resolveBug4State(readRootText, bug4) {
  const canonicalPaths = Object.keys(CANONICAL_POST_BUG4_TARGET_SHAS).sort();
  const stagedTargets = [
    ...(bug4?.stagedFilePatches || []).map((p) => ({ targetPath: p.targetPath, preSha: p.targetBeforeLfSha256 })),
    ...(bug4?.extraMarkdownCorrection
      ? [{ targetPath: bug4.extraMarkdownCorrection.targetPath, preSha: bug4.extraMarkdownCorrection.targetBeforeLfSha256 }]
      : []),
  ];
  const stagedPaths = stagedTargets.map((t) => t.targetPath).sort();
  if (stagedTargets.length !== 9 || JSON.stringify(stagedPaths) !== JSON.stringify(canonicalPaths)) {
    throw new Error(`BUG4_TARGET_SET_INVALID:${stagedTargets.length}`);
  }
  for (const { targetPath, preSha } of stagedTargets) {
    if (preSha !== CANONICAL_PRE_BUG4_TARGET_SHAS[targetPath]) {
      throw new Error(`BUG4_PRE_TARGET_SHA_TAMPERED:${targetPath}`);
    }
  }
  const lcDoc = JSON.parse(readRootText(LIFECYCLE_DEEP_SEMANTICS_REL));
  if (lifecycleDeepSemanticsSliceSha256(lcDoc) !== CANONICAL_LIFECYCLE_DEEP_SEMANTICS_SLICE_SHA256) {
    throw new Error(`BUG4_LIFECYCLE_SEMANTIC_SLICE_DRIFT:${LIFECYCLE_DEEP_SEMANTICS_REL}`);
  }
  let preCount = 0;
  let postCount = 0;
  for (const { targetPath, preSha } of stagedTargets) {
    const actual = sha256Lf(readRootText(targetPath));
    const postSha = CANONICAL_POST_BUG4_TARGET_SHAS[targetPath];
    if (actual === preSha) preCount += 1;
    if (actual === postSha) postCount += 1;
  }
  if (preCount === 9 && postCount === 0) return 'PRE_BUG4_STAGED';
  if (postCount === 9 && preCount === 0) return 'POST_BUG4_APPLIED';
  throw new Error(`BUG4_MIXED_OR_UNSUPPORTED_STATE:pre=${preCount}/9:post=${postCount}/9`);
}

function assertBug4PostPatchInvariants(patched, targetPath) {
  if (JSON.stringify(patched).includes('Thông Huyền Phú')) {
    throw new Error(`BUG4_LEFTOVER_THONG_HUYEN:${targetPath}`);
  }
  if (targetPath.includes('thach-trung-an-ngoc/candidate.authored.json')) {
    const attrMap = patched.candidates[0].sentenceMap.find((x) => x.field === 'attributionVi');
    if (!attrMap?.sourceIds?.includes('W1-TONGYUAN-E-77')) throw new Error('BUG4_COMBO15_MISSING_E77_SENTENCEMAP');
  }
  if (targetPath.includes('thach-trung-an-ngoc/witnesses.engine-cast.json')) {
    const ids = patched.witnesses.map((w) => w.witnessId);
    const casts = patched.witnesses.map((w) => canonicalJson(w.birthInput));
    if (new Set(ids).size !== ids.length || new Set(casts).size !== casts.length) {
      throw new Error('BUG4_COMBO15_WITNESS_STILL_DUPLICATE');
    }
    for (const w of patched.witnesses) assertValidBirthCast(w.birthInput, `bug4:${w.witnessId}`);
  }
  if (targetPath.includes('nhat-nguyet-giap-tai/candidate.authored.json')) {
    if (!patched.sources.some((s) => s.id === 'W1-TONGYUAN-D-137')) throw new Error('BUG4_DINGFU02_MISSING_D137_SOURCE');
    const excMap = patched.candidates[0].sentenceMap.find((x) => x.field === 'exclusionVi');
    if (!excMap?.sourceIds?.includes('W1-TONGYUAN-D-137')) throw new Error('BUG4_DINGFU02_MISSING_D137_SENTENCEMAP');
  }
  if (patched.candidates?.[0]?.editorial) {
    const ed = patched.candidates[0].editorial;
    if (Array.isArray(patched.candidates[0].sentenceMap)) {
      for (const sm of patched.candidates[0].sentenceMap) {
        if (typeof sm.field !== 'string' || !(sm.field in ed)) {
          throw new Error(`BUG4_SENTENCEMAP_FIELD_MISSING:${targetPath}:${sm.field}`);
        }
        if (sm.sha256 !== canonicalSha256(ed[sm.field])) {
          throw new Error(`BUG4_SENTENCEMAP_SHA_MISMATCH:${targetPath}:${sm.field}`);
        }
      }
    }
    if (rightsWordingIn({ ...ed, sourceExplanationVi: [ed.detailVi, ed.attributionVi].filter(Boolean).join('\n') })) {
      throw new Error(`BUG4_RIGHTS_WORDING_HIT:${targetPath}`);
    }
    for (const [k, v] of Object.entries(ed)) {
      const s = Array.isArray(v) ? v.join('\n') : String(v ?? '');
      if (HAN_RE.test(s)) throw new Error(`BUG4_HAN_IN_EDITORIAL:${targetPath}:${k}`);
      if (personalPredictionHits(s).length > 0) throw new Error(`BUG4_PREDICTION_HIT:${targetPath}:${k}`);
    }
  }
}

export function resolveRepoSnapshotFromHashes(actualByPath, supportedRepoSnapshots) {
  const manifestSnaps = Object.values(supportedRepoSnapshots || {});
  if (manifestSnaps.length !== 2) throw new Error('MANIFEST_SNAPSHOT_COUNT_INVALID');
  for (const snapId of ['ORIGIN_MAIN', 'POST_PR1108']) {
    const manifestFiles = supportedRepoSnapshots?.[snapId]?.files;
    if (!manifestFiles || canonicalJson(manifestFiles) !== canonicalJson(CANONICAL_SUPPORTED_SNAPSHOT_FILES[snapId])) {
      throw new Error(`MANIFEST_SNAPSHOT_TAMPERED:${snapId}`);
    }
  }
  const fileSet = new Set(Object.keys(CANONICAL_SUPPORTED_SNAPSHOT_FILES.ORIGIN_MAIN));
  if (fileSet.size !== 7) throw new Error('MANIFEST_SNAPSHOT_FILESET_INVALID');
  const snaps = [
    ...manifestSnaps,
    { snapshotId: 'POST_PHASE6A', files: CANONICAL_SUPPORTED_SNAPSHOT_FILES.POST_PHASE6A },
  ];
  const matched = [];
  for (const snap of snaps) {
    const keys = Object.keys(snap.files || {});
    if (keys.length !== fileSet.size || keys.some((k) => !fileSet.has(k))) {
      throw new Error(`MANIFEST_SNAPSHOT_SCHEMA_INVALID:${snap.snapshotId}`);
    }
    if (keys.every((k) => actualByPath?.[k] === snap.files[k])) {
      matched.push(snap);
    }
  }
  if (matched.length !== 1) {
    throw new Error(`MIXED_OR_UNSUPPORTED_REPO_SNAPSHOT:matched=${matched.length}`);
  }
  return matched[0];
}

function resolveRepoSnapshot(readRootText, supportedRepoSnapshots) {
  const fileSet = Object.keys(CANONICAL_SUPPORTED_SNAPSHOT_FILES.ORIGIN_MAIN);
  const actualByPath = {};
  for (const rel of fileSet) {
    actualByPath[rel] = sha256Lf(readRootText(rel));
  }
  return resolveRepoSnapshotFromHashes(actualByPath, supportedRepoSnapshots);
}

export function verifyPhase5d1({ root = REPO_ROOT, pkgDir = PKG_DIR, formationsRuntime = DEFAULT_FORMATIONS_RUNTIME } = {}) {
  const readPkgFile = (rel) => {
    const abs = resolveContainedFile(pkgDir, rel, rel);
    return assertHygiene(abs, rel);
  };
  const readPkgJson = (rel) => {
    const { raw, text } = readPkgFile(rel);
    return { raw, text, data: JSON.parse(text), sha256: sha256Lf(text) };
  };
  const readRootText = (rel) => {
    const abs = resolveContainedFile(root, rel, rel);
    return lf(fs.readFileSync(abs, 'utf8'));
  };

  const summaryWrap = readPkgJson('phase5d1-summary.v1.json');
  const manifestWrap = readPkgJson('evidence-manifest.v1.json');
  const ws1Wrap = readPkgJson('ws1-editorial-clearance.v1.json');
  const ws2Wrap = readPkgJson('ws2-wave2-f5-s1-review.v1.json');
  const ws3Wrap = readPkgJson('ws3-major5-classical-research.v1.json');
  const ws4Wrap = readPkgJson('ws4-supporting34-source-recovery.v1.json');
  const ws5Wrap = readPkgJson('ws5-formations-and-lifecycle-audit.v1.json');
  const bug4Wrap = readPkgJson('bug4-source-attribution-remediation.v1.json');
  const crossPrWrap = readPkgJson('cross-pr-reconciliation.v1.json');
  const readmeText = readPkgFile('README.md').text;
  readPkgFile('verify.mjs');
  readPkgFile('verify.test.mjs');

  // 1. Governance locks & canonical summary digest
  for (const [label, wrap] of [
    ['summary', summaryWrap],
    ['manifest', manifestWrap],
    ['ws1', ws1Wrap],
    ['ws2', ws2Wrap],
    ['ws3', ws3Wrap],
    ['ws4', ws4Wrap],
    ['ws5', ws5Wrap],
    ['bug4', bug4Wrap],
    ['crossPr', crossPrWrap],
  ]) {
    assertGovernanceLocks(wrap.data, label);
  }
  const { packageSha256, ...summaryBody } = summaryWrap.data;
  if (canonicalSha256(summaryBody) !== packageSha256) throw new Error('SUMMARY_PACKAGE_SHA_MISMATCH');
  if (!readmeText.includes(packageSha256)) throw new Error('README_MISSING_PACKAGE_SHA');
  for (const lockStr of REQUIRED_README_GOVERNANCE_LOCKS) {
    if (!readmeText.includes(lockStr)) throw new Error(`README_MISSING_GOVERNANCE_LOCK:${lockStr}`);
  }
  if (!readmeText.includes('OWNER_VERIFICATION_REQUIRED_BEFORE_LEDGER_RECORDING')) {
    throw new Error('README_MISSING_PROVENANCE_GATE');
  }

  // 2. Artifact pins, F10 Phase 4 slice hash, and F13 exact 7-file repo snapshot resolution
  const pins = summaryWrap.data.artifactPins;
  const expectedPins = {
    'ws1-editorial-clearance.v1.json': ws1Wrap.sha256,
    'ws2-wave2-f5-s1-review.v1.json': ws2Wrap.sha256,
    'ws3-major5-classical-research.v1.json': ws3Wrap.sha256,
    'ws4-supporting34-source-recovery.v1.json': ws4Wrap.sha256,
    'ws5-formations-and-lifecycle-audit.v1.json': ws5Wrap.sha256,
    'bug4-source-attribution-remediation.v1.json': bug4Wrap.sha256,
    'cross-pr-reconciliation.v1.json': crossPrWrap.sha256,
    'evidence-manifest.v1.json': manifestWrap.sha256,
  };
  for (const [name, actual] of Object.entries(expectedPins)) {
    if (pins[name] !== actual) throw new Error(`ARTIFACT_PIN_MISMATCH:${name}`);
  }
  const bug4State = resolveBug4State(readRootText, bug4Wrap.data);
  const lcBeforeSha = bug4Wrap.data.stagedFilePatches.find((p) => p.targetPath === LIFECYCLE_DEEP_SEMANTICS_REL)?.targetBeforeLfSha256;
  for (const input of manifestWrap.data.pinnedRepoInputs) {
    const rawInputText = readRootText(input.path);
    const actual = sha256Lf(rawInputText);
    const matchesPrimary = actual === input.lfSha256;
    const matchesPostPr1108 = typeof input.postPr1108LfSha256 === 'string' && actual === input.postPr1108LfSha256;
    const matchesPostBug4 =
      input.path === LIFECYCLE_DEEP_SEMANTICS_REL &&
      bug4State === 'POST_BUG4_APPLIED' &&
      input.lfSha256 === lcBeforeSha &&
      actual === CANONICAL_POST_BUG4_TARGET_SHAS[LIFECYCLE_DEEP_SEMANTICS_REL];
    if (!matchesPrimary && !matchesPostPr1108 && !matchesPostBug4) throw new Error(`REPO_INPUT_DRIFT:${input.path}`);
    if (typeof input.derivedCellsSliceCanonicalSha256 === 'string') {
      const parsedInput = JSON.parse(rawInputText);
      const sliceSha = canonicalSha256({
        majorDerivedCells: parsedInput.majorDerivedCells,
        supportingActiveDerivedCells: parsedInput.supportingActiveDerivedCells,
      });
      if (sliceSha !== input.derivedCellsSliceCanonicalSha256) {
        throw new Error(`REPO_INPUT_SEMANTIC_SLICE_DRIFT:${input.path}`);
      }
    }
  }
  const activeSnapshot = resolveRepoSnapshot(readRootText, manifestWrap.data.supportedRepoSnapshots);
  const snapshotId = activeSnapshot.snapshotId;

  for (const art of manifestWrap.data.packageArtifacts) {
    const rel = stripPkgPrefix(art.rel, art.rel);
    const { raw, text } = readPkgFile(rel);
    if (raw.length !== art.bytes) throw new Error(`MANIFEST_ARTIFACT_BYTES_MISMATCH:${rel}`);
    if (sha256Lf(text) !== art.sha256) throw new Error(`MANIFEST_ARTIFACT_MISMATCH:${rel}`);
  }

  // Global 20-session conversation ID disjointness & cross-artifact binding check (F12, P5D1-R3, SEC-P5D1-01)
  const sessLog = manifestWrap.data.independentSessionLog;
  const globalIds = [
    EXPECTED_PARENT_CONVERSATION_ID,
    ...(sessLog.ws1_editorialReviewers10 || []).map((x) => x.conversationId),
    sessLog.ws2_f5s1Reviewer?.conversationId,
    sessLog.ws3_major5?.researcherId,
    sessLog.ws3_major5?.verifierId,
    sessLog.ws4_supporting34?.researcherAId,
    sessLog.ws4_supporting34?.researcherBId,
    sessLog.ws4_supporting34?.verifierId,
    sessLog.ws5_formationsLifecycle?.auditorId,
    bug4Wrap.data.researcherSessionId,
    crossPrWrap.data.auditorSessionId,
  ];
  if (globalIds.some((id) => typeof id !== 'string' || id.length === 0)) throw new Error('SESSION_LOG_MISSING_ID');
  if (new Set(globalIds).size !== globalIds.length || globalIds.length !== 20) {
    throw new Error(`GLOBAL_SESSION_COLLISION:${new Set(globalIds).size}/${globalIds.length}`);
  }
  if (ws2Wrap.data.reviewerSessionId !== sessLog.ws2_f5s1Reviewer?.conversationId) {
    throw new Error('SESSION_LOG_CROSS_ARTIFACT_MISMATCH:ws2');
  }
  if (
    ws3Wrap.data.researcherSessionId !== sessLog.ws3_major5?.researcherId ||
    ws3Wrap.data.independentVerifierSessionId !== sessLog.ws3_major5?.verifierId
  ) {
    throw new Error('SESSION_LOG_CROSS_ARTIFACT_MISMATCH:ws3');
  }
  if (
    ws4Wrap.data.researcherSessionIds?.cohortA_14 !== sessLog.ws4_supporting34?.researcherAId ||
    ws4Wrap.data.researcherSessionIds?.cohortB_20 !== sessLog.ws4_supporting34?.researcherBId ||
    ws4Wrap.data.independentVerifierSessionId !== sessLog.ws4_supporting34?.verifierId
  ) {
    throw new Error('SESSION_LOG_CROSS_ARTIFACT_MISMATCH:ws4');
  }
  if (ws5Wrap.data.auditorSessionId !== sessLog.ws5_formationsLifecycle?.auditorId) {
    throw new Error('SESSION_LOG_CROSS_ARTIFACT_MISMATCH:ws5');
  }

  // 3. WS1: 10 exact unique units, strict provenance receipt & epistemic classification (F11 & F12)
  const ws1 = ws1Wrap.data;
  const metrics = summaryWrap.data.metrics;
  if (ws1.units.length !== 10) throw new Error(`WS1_COUNT:${ws1.units.length}`);
  if (ws1.preLedgerProvenanceGate?.status !== 'OWNER_VERIFICATION_REQUIRED_BEFORE_LEDGER_RECORDING') {
    throw new Error('WS1_PROVENANCE_GATE_MISSING');
  }
  const ep = ws1.provenanceEpistemicClassification;
  if (
    !ep ||
    !Array.isArray(ep.INDEPENDENTLY_VERIFIED_IN_REPO) || ep.INDEPENDENTLY_VERIFIED_IN_REPO.length === 0 ||
    !Array.isArray(ep.HOST_TRANSCRIPT_REPORTED) || ep.HOST_TRANSCRIPT_REPORTED.length === 0 ||
    !Array.isArray(ep.OWNER_PENDING_VERIFICATION) || ep.OWNER_PENDING_VERIFICATION.length === 0
  ) {
    throw new Error('WS1_EPISTEMIC_CLASSIFICATION_INVALID');
  }
  if (!Array.isArray(ws1.postPr1108IntegrationRunbook) || !ws1.postPr1108IntegrationRunbook.join('\n').includes('record-ai-review.mjs')) {
    throw new Error('WS1_RUNBOOK_INVALID');
  }

  const manifestSessionByUnit = new Map(
    (sessLog.ws1_editorialReviewers10 || []).map((s) => [s.unitId, s]),
  );
  const ws1UnitIds = new Set();
  const ws1Tokens = new Set();
  const ws1Digests = new Set();
  const ws1Bundles = new Set();
  const ws1StagedPaths = new Set();
  const ws1LedgerPaths = new Set();
  const ws1ReportShas = new Set();
  const ws1Sessions = new Set();
  const ws1TranscriptJsonlShas = new Set();
  const ws1TranscriptFullShas = new Set();
  const ws1InvokeSteps = new Set();
  const ws1DeliverySteps = new Set();
  const referencedReports = new Set();

  for (const u of ws1.units) {
    if (ws1UnitIds.has(u.unitId)) throw new Error(`WS1_DUPLICATE_UNIT_ID:${u.unitId}`);
    ws1UnitIds.add(u.unitId);
    if (u.token !== tokenOf(u.unitId)) throw new Error(`WS1_TOKEN_MISMATCH:${u.unitId}`);
    if (ws1Tokens.has(u.token)) throw new Error(`WS1_DUPLICATE_TOKEN:${u.unitId}`);
    ws1Tokens.add(u.token);
    if (ws1Digests.has(u.contentDigest)) throw new Error(`WS1_DUPLICATE_DIGEST:${u.unitId}`);
    ws1Digests.add(u.contentDigest);
    if (ws1Bundles.has(u.bundleSha256)) throw new Error(`WS1_DUPLICATE_BUNDLE:${u.unitId}`);
    ws1Bundles.add(u.bundleSha256);
    if (ws1StagedPaths.has(u.stagedReportPath)) throw new Error(`WS1_DUPLICATE_STAGED_PATH:${u.unitId}`);
    ws1StagedPaths.add(u.stagedReportPath);
    if (ws1LedgerPaths.has(u.canonicalLedgerTargetPath)) throw new Error(`WS1_DUPLICATE_LEDGER_PATH:${u.unitId}`);
    ws1LedgerPaths.add(u.canonicalLedgerTargetPath);
    if (ws1ReportShas.has(u.reportSha256)) throw new Error(`WS1_DUPLICATE_REPORT_SHA:${u.unitId}`);
    ws1ReportShas.add(u.reportSha256);
    if (ws1Sessions.has(u.reviewerSessionId)) throw new Error(`WS1_DUPLICATE_SESSION:${u.unitId}`);
    ws1Sessions.add(u.reviewerSessionId);

    const expectedFile = `${u.token}-${u.contentDigest.slice(0, 12)}.json`;
    const reportRel = stripPkgPrefix(u.stagedReportPath, u.unitId);
    if (path.posix.basename(reportRel) !== expectedFile || path.posix.basename(u.canonicalLedgerTargetPath) !== expectedFile) {
      throw new Error(`WS1_REPORT_FILENAME_MISMATCH:${u.unitId}`);
    }
    referencedReports.add(expectedFile);
    const reportText = readPkgFile(reportRel).text;
    if (sha256Lf(reportText) !== u.reportSha256) throw new Error(`WS1_REPORT_SHA_MISMATCH:${u.unitId}`);
    const parsed = readReport(reportText);
    if (parsed.reason) throw new Error(`WS1_REPORT_INVALID:${u.unitId}:${parsed.reason}`);
    const expectedDecision = {
      reviewedDigest: u.contentDigest,
      profileId: u.profileId,
      model: u.model,
      rubricVersion: u.rubricVersion,
      reviewedAt: u.reviewedAt,
      decision: u.decision,
      dimensions: u.dimensionVerdicts,
    };
    const inconsistency = reportConsistencyProblem(parsed.value, expectedDecision, {
      libraryId: 'v3-interpretation-units',
      starId: u.token,
    });
    if (inconsistency) throw new Error(`WS1_REPORT_INCONSISTENT:${u.unitId}:${inconsistency}`);
    if (parsed.value.profileId !== 'carbon-high-editorial') throw new Error(`WS1_PROFILE_MISMATCH:${u.unitId}`);
    if (parsed.value.model !== 'gemini-4-carbon-high') throw new Error(`WS1_MODEL_MISMATCH:${u.unitId}`);

    const allFindings = Object.values(parsed.value.dimensions).flatMap((d) => d.findings || []);
    const blockingCount = allFindings.filter((f) => BLOCKING_SEVERITIES.includes(f.severity)).length;
    if (u.totalFindingsCount !== allFindings.length || u.blockingFindingsCount !== blockingCount) {
      throw new Error(`WS1_FINDINGS_COUNT_MISMATCH:${u.unitId}`);
    }

    const hp = u.hostTranscriptProvenance;
    if (
      !hp ||
      hp.parentConversationId !== EXPECTED_PARENT_CONVERSATION_ID ||
      !Number.isInteger(hp.parentInvokeStepIndex) ||
      !Number.isInteger(hp.parentDeliveryStepIndex) ||
      !(hp.parentInvokeStepIndex < hp.parentDeliveryStepIndex) ||
      JSON.stringify(hp.hostVerifiedModels) !== JSON.stringify(['gemini-4-carbon-high']) ||
      !Array.isArray(hp.plannerTurnStepIndices) || hp.plannerTurnStepIndices.length === 0 ||
      hp.plannerTurnStepIndices.some((n, idx, arr) => !Number.isInteger(n) || n < 1 || (idx > 0 && n <= arr[idx - 1])) ||
      !HEX64_RE.test(hp.transcriptJsonlSha256 || '') ||
      !HEX64_RE.test(hp.transcriptFullSha256 || '') ||
      !(hp.transcriptJsonlBytes > 0) ||
      !(hp.transcriptFullBytes > 0) ||
      !(hp.totalSteps > 0) ||
      !(hp.totalInputTokens > 0) ||
      !(hp.totalOutputTokens > 0) ||
      hp.apiRequestId !== null ||
      hp.apiRequestIdStatus !== 'NOT_EXPOSED_BY_ANTIGRAVITY_HOST_RUNTIME'
    ) {
      throw new Error(`WS1_PROVENANCE_INVALID:${u.unitId}`);
    }
    const startMs = Date.parse(hp.startedAtUtc);
    const endMs = Date.parse(hp.completedAtUtc);
    const revMs = Date.parse(u.reviewedAt);
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || !(startMs <= revMs && revMs === endMs)) {
      throw new Error(`WS1_PROVENANCE_TIMESTAMP_INVALID:${u.unitId}`);
    }
    const expectedReads = [`${u.token}.json`, 'RELEASE_GOVERNANCE_V2.md', 'INTERPRETATION_EDITORIAL_POLICY.md'];
    if (JSON.stringify(hp.isolatedReadBasenames) !== JSON.stringify(expectedReads)) {
      throw new Error(`WS1_ISOLATED_READS_INVALID:${u.unitId}`);
    }
    if (ws1TranscriptJsonlShas.has(hp.transcriptJsonlSha256)) throw new Error(`WS1_DUPLICATE_TRANSCRIPT_JSONL:${u.unitId}`);
    ws1TranscriptJsonlShas.add(hp.transcriptJsonlSha256);
    if (ws1TranscriptFullShas.has(hp.transcriptFullSha256)) throw new Error(`WS1_DUPLICATE_TRANSCRIPT_FULL:${u.unitId}`);
    ws1TranscriptFullShas.add(hp.transcriptFullSha256);
    if (ws1InvokeSteps.has(hp.parentInvokeStepIndex)) throw new Error(`WS1_DUPLICATE_INVOKE_STEP:${u.unitId}`);
    ws1InvokeSteps.add(hp.parentInvokeStepIndex);
    if (ws1DeliverySteps.has(hp.parentDeliveryStepIndex)) throw new Error(`WS1_DUPLICATE_DELIVERY_STEP:${u.unitId}`);
    ws1DeliverySteps.add(hp.parentDeliveryStepIndex);

    const expectedReceipt =
      `Independent Antigravity carbon-high-editorial review session conversation://${u.reviewerSessionId} ` +
      `(parent=conversation://${EXPECTED_PARENT_CONVERSATION_ID}@invokeStep:${hp.parentInvokeStepIndex}->deliveryStep:${hp.parentDeliveryStepIndex}; ` +
      `hostVerifiedModel=gemini-4-carbon-high; plannerSteps=[${hp.plannerTurnStepIndices.join(',')}]; ` +
      `tokensIn=${hp.totalInputTokens}/out=${hp.totalOutputTokens}; ` +
      `window=${hp.startedAtUtc}..${hp.completedAtUtc}; ` +
      `readFiles=[${hp.isolatedReadBasenames.join(',')}]; ` +
      `bundleSha256=${u.bundleSha256}; ` +
      `transcriptJsonlSha256=${hp.transcriptJsonlSha256} (${hp.transcriptJsonlBytes}B); ` +
      `transcriptFullSha256=${hp.transcriptFullSha256} (${hp.transcriptFullBytes}B); ` +
      `apiRequestId=NOT_EXPOSED_BY_ANTIGRAVITY_HOST_RUNTIME per RELEASE_GOVERNANCE_V2 §6.3/§7 & OD-REV-DEFAULT-AGY-01).`;
    if (parsed.value.provenanceEvidence !== expectedReceipt) {
      throw new Error(`WS1_PROVENANCE_MISMATCH:${u.unitId}`);
    }
    const mSess = manifestSessionByUnit.get(u.unitId);
    if (
      !mSess ||
      mSess.conversationId !== u.reviewerSessionId ||
      mSess.parentInvokeStepIndex !== hp.parentInvokeStepIndex ||
      mSess.parentDeliveryStepIndex !== hp.parentDeliveryStepIndex ||
      mSess.transcriptJsonlSha256 !== hp.transcriptJsonlSha256 ||
      mSess.transcriptFullSha256 !== hp.transcriptFullSha256
    ) {
      throw new Error(`WS1_MANIFEST_SESSION_MISMATCH:${u.unitId}`);
    }
    if (u.ledgerAppliedOnBranch !== false) throw new Error(`WS1_LEDGER_MUTATED:${u.unitId}`);
    if (u.releaseStatusOnMain !== 'NOT_MERGED_IN_MAIN') throw new Error(`WS1_RELEASE_STATUS_DRIFT:${u.unitId}`);
  }
  if (JSON.stringify([...ws1UnitIds].sort()) !== JSON.stringify([...EXPECTED_WS1_UNIT_IDS].sort())) {
    throw new Error('WS1_UNIT_SET_MISMATCH');
  }
  const stagedDir = path.join(fs.realpathSync(pkgDir), 'staged-editorial-reviews');
  for (const entry of fs.readdirSync(stagedDir)) {
    const entryStat = fs.lstatSync(path.join(stagedDir, entry));
    if (entryStat.isSymbolicLink() || !entryStat.isFile()) {
      throw new Error(`WS1_STAGED_ENTRY_NOT_REGULAR_FILE:${entry}`);
    }
    if (!referencedReports.has(entry)) throw new Error(`WS1_UNLISTED_STAGED_REPORT:${entry}`);
  }
  const approvedCount = ws1.units.filter((u) => u.decision === 'approved').length;
  const rejectedUnits = ws1.units.filter((u) => u.decision === 'rejected');
  const rejectedCount = rejectedUnits.length;
  if (approvedCount !== 8 || rejectedCount !== 2) throw new Error(`WS1_SPLIT:${approvedCount}/${rejectedCount}`);
  const rejSpecIds = (ws1.rejectedRemediationSpecs || []).map((r) => `${r.unitId}:${r.token}:${r.rejectedDigest}`).sort();
  const rejUnitIds = rejectedUnits.map((u) => `${u.unitId}:${u.token}:${u.contentDigest}`).sort();
  if (JSON.stringify(rejSpecIds) !== JSON.stringify(rejUnitIds)) {
    throw new Error('WS1_REJECTED_SPECS_MISMATCH');
  }
  if (
    metrics.ws1.totalReviewed !== ws1.units.length ||
    metrics.ws1.approved !== approvedCount ||
    metrics.ws1.rejected !== rejectedCount ||
    metrics.ws1.isolatedReplayReleased !== ws1.summaryCounts.isolatedReplayReleased ||
    metrics.ws1.isolatedReplayWithheld !== ws1.summaryCounts.isolatedReplayWithheld
  ) {
    throw new Error('WS1_METRICS_PARITY_MISMATCH');
  }

  // 4. WS2 (F14): Live read-only F5-S1 semantic evaluation, locked canonical contracts & parity twin invariant
  const ws2 = ws2Wrap.data;
  if (ws2.verdict !== 'VALID_PENDING_GOVERNED_ACTIVATION') throw new Error(`WS2_VERDICT:${ws2.verdict}`);
  if (ws2.blockingFindingsCount !== 0) throw new Error(`WS2_BLOCKING_FINDINGS:${ws2.blockingFindingsCount}`);
  if (metrics.ws2.verdict !== ws2.verdict || metrics.ws2.witnesses !== ws2.witnesses.length) {
    throw new Error('WS2_METRICS_PARITY_MISMATCH');
  }
  const succDoc = JSON.parse(readRootText('backend/src/knowledge/semantics/interpretationV3/wave2-overlay-successors.v1.json'));
  const f5s1 = succDoc.successors[0];
  if (f5s1.reviewState !== 'PROPOSED_NOT_REVIEWED' || f5s1.review?.registeredReviewer !== null || f5s1.review?.boundDigest !== null) {
    throw new Error('WS2_F5S1_ACTIVATED_UNEXPECTEDLY');
  }
  if (f5s1.baseOverlayDigest !== ws2.digestsAndPins.baseOverlayDigest || f5s1.successorDigest !== ws2.digestsAndPins.successorDigest) {
    throw new Error('WS2_SUCCESSOR_DIGEST_MISMATCH');
  }
  const j2Lines = readRootText('docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt').split('\n');
  if (sha256Lf(j2Lines[134]) !== ws2.sourceVerification.j2_135.lfSha256) throw new Error('WS2_J2_135_HASH_MISMATCH');
  if (sha256Lf(j2Lines[136]) !== ws2.sourceVerification.j2_137.lfSha256) throw new Error('WS2_J2_137_HASH_MISMATCH');

  const specsDoc = JSON.parse(readRootText('docs/knowledge/research/contextual-stars-v2/SPECS.json'));
  const invDoc = JSON.parse(readRootText(INVENTORY_PATH));
  const f5 = invDoc.fixes.find((f) => f.id === 'F5');
  const frozenCand = specsDoc.candidates.find((c) => c.id === 'CSI-v1-tu_vi-menh-17');
  const patchedSpecs = applyJsonPatchVerified(specsDoc, [...f5.specsPatch, ...f5s1.specsPatchAppend]).document;
  const patchedCand = patchedSpecs.candidates.find((c) => c.id === 'CSI-v1-tu_vi-menh-17');
  if (
    patchedCand.condition?.op !== 'and' ||
    patchedCand.condition.items?.length !== 3 ||
    patchedCand.condition.items[0]?.op !== 'native_sex' ||
    patchedCand.condition.items[0]?.sex !== 'male' ||
    patchedCand.condition.items[1]?.op !== 'star_present' ||
    patchedCand.condition.items[1]?.starId !== 'tu_vi' ||
    canonicalJson(patchedCand.condition.items[2]) !== canonicalJson(frozenCand.condition.items[1])
  ) {
    throw new Error('WS2_F5S1_PATCHED_CONDITION_DRIFT');
  }

  const expectedWs2Ids = Object.keys(CANONICAL_WS2_WITNESS_CONTRACTS).sort();
  if (JSON.stringify(ws2.witnesses.map((w) => w.id).sort()) !== JSON.stringify(expectedWs2Ids)) {
    throw new Error('WS2_WITNESS_SET_MISMATCH');
  }
  const ws2ById = new Map();
  for (const w of ws2.witnesses) {
    const contract = CANONICAL_WS2_WITNESS_CONTRACTS[w.id];
    if (
      w.role !== contract.role ||
      w.cast?.gender !== contract.gender ||
      w.observed?.tuViInMenh !== contract.tuViInMenh ||
      w.expectedFrozenCore !== contract.expectedFrozenCore ||
      w.expectedF5S1Core !== contract.expectedF5S1Core ||
      w.expectedPostErshaRuling !== contract.expectedPostErshaRuling
    ) {
      throw new Error(`WS2_WITNESS_CONTRACT_MISMATCH:${w.id}`);
    }
    const res = assertValidBirthCast(w.cast, `ws2:${w.id}`);
    if (res.calendar.certainty !== w.calendarCertainty) throw new Error(`WS2_WITNESS_CERTAINTY_MISMATCH:${w.id}`);
    const ch = res.normalizedChart;
    const menh = ch.palaces.find((p) => p.functionId === 'menh');
    const majors = menh.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort();
    const tuViInMenh = menh.stars.some((s) => s.starId === 'tu_vi');
    if (
      res.lunarInfo.canName !== w.observed.birthStem ||
      res.lunarInfo.chiName !== w.observed.yearBranch ||
      menh.branchName !== w.observed.menhBranch ||
      JSON.stringify(majors) !== JSON.stringify(w.observed.menhMajors) ||
      menh.stars.length !== w.observed.menhStarsCount ||
      tuViInMenh !== w.observed.tuViInMenh
    ) {
      throw new Error(`WS2_WITNESS_OBSERVED_MISMATCH:${w.id}`);
    }
    const prep = prepareV3Chart(ch, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(w.cast.hour) });
    if (!prep.valid) throw new Error(`WS2_PREPARE_V3_FAILED:${w.id}`);
    const actualFrozenCore = evalV3CandidateCore(frozenCand, prep.handle);
    const actualF5S1Core = evalV3CandidateCore(patchedCand, prep.handle);
    if (actualFrozenCore !== w.expectedFrozenCore) {
      throw new Error(`WS2_FROZEN_CORE_MISMATCH:${w.id}:${actualFrozenCore}!=${w.expectedFrozenCore}`);
    }
    if (actualF5S1Core !== w.expectedF5S1Core) {
      throw new Error(`WS2_F5S1_CORE_MISMATCH:${w.id}:${actualF5S1Core}!=${w.expectedF5S1Core}`);
    }
    // Check post-Ersha structural predicates against live TPTC sát counts
    const fourSatCount = tptcStarsOf(ch, FOUR_SAT).length;
    const sixSatCount = tptcStarsOf(ch, SIX_SAT).length;
    if (w.id === 'W-F5S1-UNR-NOW-CANDIDATE-POS-MAL-SAT' && !(fourSatCount >= 2)) {
      throw new Error(`WS2_POST_ERSHA_MISMATCH:${w.id}`);
    }
    if (w.id === 'W-F5S1-UNR-NOW-CANDIDATE-POS-THAT-SAT-PHA-QUAN' && !(majors.includes('that_sat') && sixSatCount >= 2)) {
      throw new Error(`WS2_POST_ERSHA_MISMATCH:${w.id}`);
    }
    if (w.id === 'W-F5S1-UNR-NOW-FUTURE-NEG-ZERO-SAT' && sixSatCount !== 0) {
      throw new Error(`WS2_POST_ERSHA_MISMATCH:${w.id}`);
    }
    ws2ById.set(w.id, w);
  }
  const negTwin = ws2ById.get('W-F5S1-NEG-SEX-PARITY');
  const posTwin = ws2ById.get('W-F5S1-UNR-MALE-PARITY-TWIN');
  if (
    negTwin.cast.year !== posTwin.cast.year ||
    negTwin.cast.month !== posTwin.cast.month ||
    negTwin.cast.day !== posTwin.cast.day ||
    negTwin.cast.hour !== posTwin.cast.hour ||
    negTwin.cast.gender !== -1 ||
    posTwin.cast.gender !== 1 ||
    canonicalJson(negTwin.observed) !== canonicalJson(posTwin.observed)
  ) {
    throw new Error('WS2_PARITY_TWIN_BROKEN');
  }

  // 5. WS3: exact 5 major derived cells vs Phase 4, researcher != verifier, catalog-valid identities, 18 valid live casts
  const p4 = JSON.parse(readRootText('docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/phase4-derived-cell-reassessment.v1.json'));
  const ws3 = ws3Wrap.data;
  if (ws3.cells.length !== 5) throw new Error(`WS3_COUNT:${ws3.cells.length}`);
  if (ws3.researcherSessionId === ws3.independentVerifierSessionId) throw new Error('WS3_SELF_VERIFIED');
  if (ws3.independentVerifierVerdict !== 'VERIFIED') throw new Error('WS3_NOT_VERIFIED');
  const expectedMajor5 = p4.majorDerivedCells
    .filter((c) => c.disposition === 'RETAIN_DERIVED_REQUIRES_NEW_CLASSICAL_SOURCE' || c.recommendation === 'RETAIN_DERIVED_REQUIRES_NEW_CLASSICAL_SOURCE')
    .map((c) => c.cell)
    .sort();
  if (expectedMajor5.length !== 5 || JSON.stringify(ws3.cells.map((c) => c.cell).sort()) !== JSON.stringify(expectedMajor5)) {
    throw new Error('WS3_SET_MISMATCH_PHASE4');
  }
  const ws3Cells = new Set();
  const ws3Units = new Set();
  let ws3WitnessCount = 0;
  for (const cell of ws3.cells) {
    if (ws3Cells.has(cell.cell)) throw new Error(`WS3_DUPLICATE_CELL:${cell.cell}`);
    ws3Cells.add(cell.cell);
    if (ws3Units.has(cell.unitId)) throw new Error(`WS3_DUPLICATE_UNIT_ID:${cell.unitId}`);
    ws3Units.add(cell.unitId);
    const [starId, palaceId] = cell.cell.split(':');
    if (CATALOG_STARS.get(starId)?.category !== 'chinh_tinh' || !VALID_PALACE_IDS.has(palaceId)) {
      throw new Error(`WS3_INVALID_CELL_IDENTITY:${cell.cell}`);
    }
    const roles = new Set();
    for (const w of cell.witnesses) {
      if (roles.has(w.role)) throw new Error(`WS3_DUPLICATE_WITNESS_ROLE:${cell.cell}:${w.role}`);
      roles.add(w.role);
      ws3WitnessCount += 1;
      const res = assertValidBirthCast(w.cast, `ws3:${cell.cell}:${w.role}`);
      const p = res.normalizedChart.palaces.find((x) => x.functionId === w.targetPalace.functionId);
      const majors = p.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort();
      if (p.branchId !== w.targetPalace.branchId || JSON.stringify(majors) !== JSON.stringify(w.targetPalace.majors)) {
        throw new Error(`WS3_WITNESS_MISMATCH:${cell.cell}:${w.role}`);
      }
    }
  }
  const ws3KeepDerived = ws3.cells.filter((c) => c.recommendation === 'KEEP_DERIVED_NO_NEW_DIRECT_SOURCE').length;
  const ws3CandidateJ1 = ws3.cells.filter((c) => c.recommendation === 'CANDIDATE_J1_CONTRACT_REQUIRED').length;
  const ws3ReadyToday = ws3.cells.filter((c) => c.readyForAuthoringToday === true).length;
  if (
    ws3WitnessCount !== ws3.summaryCounts.liveWitnessesVerified ||
    ws3.summaryCounts.totalCells !== ws3.cells.length ||
    ws3.summaryCounts.keepDerivedNoNewDirectSource !== ws3KeepDerived ||
    ws3.summaryCounts.candidateJ1ContractRequired !== ws3CandidateJ1 ||
    ws3.summaryCounts.readyForAuthoringToday !== ws3ReadyToday ||
    metrics.ws3.liveWitnessesVerified !== ws3WitnessCount
  ) {
    throw new Error('WS3_METRICS_PARITY_MISMATCH');
  }

  // 6. WS4: exact 34-cell set equivalence with Phase 4, researcher != verifier, catalog-valid identities, 68 valid live casts
  const ws4 = ws4Wrap.data;
  if (ws4.cells.length !== 34) throw new Error(`WS4_COUNT:${ws4.cells.length}`);
  if (ws4.researcherSessionIds.cohortA_14 === ws4.independentVerifierSessionId || ws4.researcherSessionIds.cohortB_20 === ws4.independentVerifierSessionId) {
    throw new Error('WS4_SELF_VERIFIED');
  }
  if (ws4.independentVerifierVerdict !== 'VERIFIED') throw new Error('WS4_NOT_VERIFIED');
  const expected34 = p4.supportingActiveDerivedCells
    .filter((c) => c.wave19Category === 'SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE')
    .map((c) => c.cell)
    .sort();
  const actual34 = ws4.cells.map((c) => c.cell).sort();
  if (JSON.stringify(actual34) !== JSON.stringify(expected34)) throw new Error('WS4_SET_MISMATCH_PHASE4');
  const ws4Cells = new Set();
  const ws4Units = new Set();
  let ws4Insufficient = 0;
  let ws4Blocked = 0;
  let ws4CohortA = 0;
  let ws4CohortB = 0;
  for (const c of ws4.cells) {
    if (ws4Cells.has(c.cell)) throw new Error(`WS4_DUPLICATE_CELL:${c.cell}`);
    ws4Cells.add(c.cell);
    if (ws4Units.has(c.unitId)) throw new Error(`WS4_DUPLICATE_UNIT_ID:${c.unitId}`);
    ws4Units.add(c.unitId);
    if (c.cell !== `${c.starId}:${c.palaceId}` || !CATALOG_STARS.has(c.starId) || !VALID_PALACE_IDS.has(c.palaceId)) {
      throw new Error(`WS4_INVALID_CELL_IDENTITY:${c.cell}`);
    }
    if (c.cohort === 'WS4-A') ws4CohortA += 1;
    else if (c.cohort === 'WS4-B') ws4CohortB += 1;
    if (c.nonBarredPalaceSpecificRecovered !== false) throw new Error(`WS4_UNEXPECTED_PROMOTION:${c.cell}`);
    if (c.classification === 'INSUFFICIENT') ws4Insufficient += 1;
    else if (c.classification === 'BLOCKED') ws4Blocked += 1;
    const posRes = assertValidBirthCast(c.witnesses.positive.cast, `ws4:${c.cell}:positive`);
    const negRes = assertValidBirthCast(c.witnesses.negative.cast, `ws4:${c.cell}:negative`);
    const posHit = posRes.normalizedChart.palaces.find((p) => p.functionId === c.palaceId).stars.some((s) => s.starId === c.starId);
    const negHit = negRes.normalizedChart.palaces.find((p) => p.functionId === c.palaceId).stars.some((s) => s.starId === c.starId);
    if (!posHit || negHit) throw new Error(`WS4_WITNESS_MISMATCH:${c.cell}`);
  }
  if (ws4CohortA !== 14 || ws4CohortB !== 20) throw new Error(`WS4_COHORT_SPLIT:${ws4CohortA}/${ws4CohortB}`);
  if (
    ws4Insufficient !== ws4.summaryCounts.insufficient ||
    ws4Blocked !== ws4.summaryCounts.blocked ||
    ws4.cells.length * 2 !== ws4.summaryCounts.witnessLiveCastsVerified ||
    metrics.ws4.insufficient !== ws4Insufficient ||
    metrics.ws4.blocked !== ws4Blocked
  ) {
    throw new Error('WS4_METRICS_PARITY_MISMATCH');
  }

  // 7. WS5 (F13): Snapshot-keyed NON-CIRCULAR lifecycle verification (no missingPredicates fallback!)
  const {
    formationChartRecord: fChartRec,
    prepareFormationChart: prepFChart,
    evaluateFormationTree: evalFTree,
    evaluateDynamicFormationLifecycle: evalDynLC,
    CANONICAL_FORMATION_LIFECYCLE_STATES: lcStates,
    FORMATION_DEFINITIONS_V1: defsV1,
    FORMATION_DEFINITIONS_CATALOG_V1: defsCatV1,
    FORMATION_DEFINITIONS_CATALOG_V2: defsCatV2,
    FORMATION_DEFINITIONS_W1_PURE_7: defsW1Pure,
    FORMATION_DEFINITIONS_W1_EXT_33: defsW1Ext,
    FORMATION_DEFINITIONS_PHASE5B_MING_W1: defsMingW1,
  } = formationsRuntime;

  const allFormationDefs = new Map([
    ...defsV1.map((d) => [d.definitionId, d]),
    ...defsCatV1.map((d) => [d.definitionId, d]),
    ...defsCatV2.map((d) => [d.definitionId, d]),
    ...defsW1Pure.map((d) => [d.definitionId, d]),
    ...defsW1Ext.map((d) => [d.definitionId, d]),
    ...defsMingW1.map((d) => [d.definitionId, d]),
  ]);
  const allFormationIds = new Set([...allFormationDefs.values()].map((d) => d.formationId));
  const validLcStates = new Set(lcStates);

  // On POST_PR1108 and POST_PHASE6A, verify declarativePhaseCatalog F07/F08 anchors, combo_19 breaker, BUG-1 B-variant & BUG-5 roster invariants independently
  if (snapshotId === 'POST_PR1108' || snapshotId === 'POST_PHASE6A') {
    const dpcText = readRootText('backend/private/formationsV3Ext/declarativePhaseCatalog.js');
    if (
      dpcText.includes('dingfu-02:cuu_giai_gia_cat_dieu') ||
      !dpcText.includes("predicateId: 'FD-V05A:breaker_q19_5'") ||
      !dpcText.includes("predicateId: 'combo_19:breaker_companion_q3_t1_ma'")
    ) {
      throw new Error('WS5_DPC_POST_PR1108_INVARIANT_BROKEN');
    }
    if (
      snapshotId === 'POST_PHASE6A' &&
      (!dpcText.includes('Q195_VARIANT_DEF_IDS') ||
        !dpcText.includes("'FD-V11A'") ||
        !dpcText.includes("'FD-V38A'") ||
        !dpcText.includes("'FD-V38B'") ||
        !dpcText.includes('predicateId: `${def.definitionId}:breaker_q19_5`'))
    ) {
      throw new Error('WS5_DPC_POST_PHASE6A_INVARIANT_BROKEN');
    }
    const readinessText = readRootText('backend/src/knowledge/semantics/formationsV3/scope006FormationReadiness.js');
    if (
      !readinessText.includes('SCOPE006_V2_DEFINITION_ROSTER') ||
      !readinessText.includes('W3-W1-COMBO_57') ||
      !readinessText.includes('W3-W1-COMBO_58') ||
      !readinessText.includes('FD-V38B')
    ) {
      throw new Error('WS5_BUG5_POST_PR1108_ROSTER_INVARIANT_BROKEN');
    }
  }

  const ws5 = ws5Wrap.data;
  if (ws5.contestedFormations6.length !== 6) throw new Error(`WS5_CONTESTED_COUNT:${ws5.contestedFormations6.length}`);
  const contestedIds = new Set();
  for (const cf of ws5.contestedFormations6) {
    if (contestedIds.has(cf.formationId)) throw new Error(`WS5_DUPLICATE_CONTESTED:${cf.formationId}`);
    contestedIds.add(cf.formationId);
    if (!allFormationIds.has(cf.formationId)) throw new Error(`WS5_UNKNOWN_FORMATION_ID:contested:${cf.formationId}`);
    if (allFormationDefs.get(cf.definitionId)?.formationId !== cf.formationId) {
      throw new Error(`WS5_DEF_FORMATION_MISMATCH:contested:${cf.formationId}:${cf.definitionId}`);
    }
  }

  const lcDeep = JSON.parse(readRootText('docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/lifecycle-deep-semantics.v1.json'));
  const expectedSpecs12 = lcDeep.entries.map((e) => `${e.formationId}:${e.definitionId}`);
  const actualSpecs12 = (ws5.lifecycleSpecs12 || []).map((e) => `${e.formationId}:${e.definitionId}`);
  if (ws5.lifecycleSpecs12Count !== 12 || actualSpecs12.length !== 12 || JSON.stringify(actualSpecs12) !== JSON.stringify(expectedSpecs12)) {
    throw new Error('WS5_LIFECYCLE_SPECS_MISMATCH');
  }

  const p5cWitnessMap = new Map();
  for (const e of lcDeep.entries) {
    for (const w of e.witnesses || []) p5cWitnessMap.set(w.id, { entry: e, w });
    for (const w of e.additiveSourceBoundWitnesses || []) p5cWitnessMap.set(w.id, { entry: e, w });
  }

  if (ws5.baselineWitnesses33Count !== 33 || ws5.baselineWitnesses33.length !== 33) {
    throw new Error(`WS5_WITNESS33_COUNT:${ws5.baselineWitnesses33.length}`);
  }
  const ws5BaseSnapshotId = snapshotId === 'POST_PHASE6A' ? 'POST_PR1108' : snapshotId;
  const bwIds = new Set();
  let baselineFactsVerified = 0;
  let baselineLifecycleVerified = 0;
  for (const bw of ws5.baselineWitnesses33) {
    if (bwIds.has(bw.id)) throw new Error(`WS5_DUPLICATE_WITNESS_ID:${bw.id}`);
    bwIds.add(bw.id);
    if (!allFormationIds.has(bw.formationId)) throw new Error(`WS5_UNKNOWN_FORMATION_ID:bw:${bw.id}:${bw.formationId}`);
    const def = allFormationDefs.get(bw.definitionId);
    if (!def || def.formationId !== bw.formationId) {
      throw new Error(`WS5_DEF_FORMATION_MISMATCH:bw:${bw.id}:${bw.definitionId}`);
    }
    const baseExp = bw.expectationsBySnapshot?.[ws5BaseSnapshotId];
    if (!baseExp || !validLcStates.has(baseExp.expectedLifecycleState)) {
      throw new Error(`WS5_INVALID_EXPECTED_LIFECYCLE_STATE:bw:${bw.id}:${snapshotId}`);
    }
    const exp = resolveWs5Expectation(bw, snapshotId);
    if (!exp || !validLcStates.has(exp.expectedLifecycleState)) {
      throw new Error(`WS5_INVALID_EXPECTED_LIFECYCLE_STATE:bw:${bw.id}:${snapshotId}`);
    }
    const lockedBwAll = CANONICAL_F13_CONTRACTS[bw.id];
    if (lockedBwAll) {
      for (const [lockedSnap, lockedExp] of Object.entries(lockedBwAll)) {
        if (canonicalJson(bw.expectationsBySnapshot?.[lockedSnap]) !== canonicalJson(lockedExp)) {
          throw new Error(`WS5_LOCKED_F13_CONTRACT_MISMATCH:bw:${bw.id}:${lockedSnap}`);
        }
      }
    }
    const p5cRec = p5cWitnessMap.get(bw.id);
    if (!p5cRec) throw new Error(`WS5_BASELINE_WITNESS_UNMATCHED:${bw.id}`);
    const p5cW = p5cRec.w;
    if (
      p5cRec.entry.formationId !== bw.formationId ||
      (p5cW.definitionId || p5cRec.entry.definitionId) !== bw.definitionId ||
      canonicalJson(p5cW.birthInput) !== canonicalJson(bw.cast) ||
      p5cW.baseEvalStatusUnderClosedScope005 !== bw.expectedBaseEvalStatus
    ) {
      throw new Error(`WS5_BASELINE_WITNESS_DRIFT:${bw.id}`);
    }

    const res = assertValidBirthCast(bw.cast, `ws5:bw:${bw.id}`);
    const prep = prepFChart({ chart: res.normalizedChart, provenance: { kind: 'ENGINE_CAST' } });
    if (!prep.valid) throw new Error(`WS5_INVALID_ENGINE_CAST:${bw.id}`);
    const rec = fChartRec(prep.handle);

    for (const [key, expected] of Object.entries(p5cW.observedChartFacts || {})) {
      const verifier = FACT_VERIFIERS[key];
      if (!verifier || !verifier(rec.chart, expected)) {
        throw new Error(`WS5_FACT_MISMATCH:${bw.id}:${key}`);
      }
      baselineFactsVerified += 1;
    }

    const tree = def?.readings?.[0]?.condition || def?.condition || def?.schoolProfiles?.W1_QUANSHU?.condition || def?.schoolProfiles?.T1_TAN_BIEN?.condition;
    const ev = evalFTree(tree, { chart: rec.chart, known: rec.known, markersKnown: rec.markersKnown === true }, {});
    if (ev.status !== bw.expectedBaseEvalStatus) {
      throw new Error(`WS5_BASE_EVAL_MISMATCH:${bw.id}:${ev.status}!=${bw.expectedBaseEvalStatus}`);
    }

    let dyn = evalDynLC(bw.definitionId, res.normalizedChart);
    const actualDirectFound = Boolean(dyn?.found);
    if (actualDirectFound !== exp.directLookupFound) {
      throw new Error(`WS5_DIRECT_LOOKUP_MISMATCH:${bw.id}:${snapshotId}:${actualDirectFound}!=${exp.directLookupFound}`);
    }
    if (!dyn?.found) {
      if (snapshotId === 'ORIGIN_MAIN' && bw.definitionId === 'W3-W1-COMBO_58') {
        dyn = evalDynLC(bw.formationId, res.normalizedChart);
      } else {
        throw new Error(`WS5_LIFECYCLE_NOT_FOUND:${bw.id}:${bw.definitionId}`);
      }
    }
    if (!dyn?.found || dyn.formationId !== bw.formationId || dyn.definitionId !== exp.resolvedDefinitionId) {
      throw new Error(`WS5_LIFECYCLE_DEF_MISMATCH:${bw.id}:${snapshotId}:${dyn?.definitionId}!=${exp.resolvedDefinitionId}`);
    }
    if (JSON.stringify(dyn.anchors || []) !== JSON.stringify(exp.expectedAnchors)) {
      throw new Error(`WS5_ANCHORS_MISMATCH:${bw.id}:${snapshotId}:${JSON.stringify(dyn.anchors)}!=${JSON.stringify(exp.expectedAnchors)}`);
    }
    const actualLcState = dyn.canonicalLifecycle?.primaryLifecycleState;
    if (actualLcState !== exp.expectedLifecycleState) {
      throw new Error(`WS5_LIFECYCLE_STATE_MISMATCH:${bw.id}:${snapshotId}:${actualLcState}!=${exp.expectedLifecycleState}`);
    }
    const actualTrackedPreds = (dyn.explainability?.missingPredicates || [])
      .filter(isTrackedLifecyclePredicate)
      .sort();
    if (JSON.stringify(actualTrackedPreds) !== JSON.stringify([...exp.requiredMissingPredicates].sort())) {
      throw new Error(`WS5_MISSING_PREDICATE_MISMATCH:${bw.id}:${snapshotId}:${JSON.stringify(actualTrackedPreds)}!=${JSON.stringify(exp.requiredMissingPredicates)}`);
    }
    baselineLifecycleVerified += 1;
  }

  if (ws5.adversarialCounterexamples.length !== 14) throw new Error(`WS5_ADV_COUNT:${ws5.adversarialCounterexamples.length}`);
  const ceIds = new Set();
  let advLifecycleVerified = 0;
  for (const ce of ws5.adversarialCounterexamples) {
    if (ceIds.has(ce.id)) throw new Error(`WS5_DUPLICATE_CE_ID:${ce.id}`);
    ceIds.add(ce.id);
    if (!allFormationIds.has(ce.formationId)) throw new Error(`WS5_UNKNOWN_FORMATION_ID:ce:${ce.id}:${ce.formationId}`);
    const baseExp = ce.expectationsBySnapshot?.[ws5BaseSnapshotId];
    if (!baseExp || !validLcStates.has(baseExp.expectedLifecycleState)) {
      throw new Error(`WS5_INVALID_EXPECTED_LIFECYCLE_STATE:ce:${ce.id}:${snapshotId}`);
    }
    const exp = resolveWs5Expectation(ce, snapshotId);
    if (!exp || !validLcStates.has(exp.expectedLifecycleState)) {
      throw new Error(`WS5_INVALID_EXPECTED_LIFECYCLE_STATE:ce:${ce.id}:${snapshotId}`);
    }
    const lockedCeAll = CANONICAL_F13_CONTRACTS[ce.id];
    if (lockedCeAll) {
      for (const [lockedSnap, lockedExp] of Object.entries(lockedCeAll)) {
        const { directLookupFound: _dl, ...lockedNoDl } = lockedExp;
        const { directLookupFound: _edl, ...expNoDl } = ce.expectationsBySnapshot?.[lockedSnap] || {};
        if (canonicalJson(expNoDl) !== canonicalJson(lockedNoDl)) {
          throw new Error(`WS5_LOCKED_F13_CONTRACT_MISMATCH:ce:${ce.id}:${lockedSnap}`);
        }
      }
    }
    if (allFormationDefs.get(exp.resolvedDefinitionId)?.formationId !== ce.formationId) {
      throw new Error(`WS5_DEF_FORMATION_MISMATCH:ce:${ce.id}:${exp.resolvedDefinitionId}`);
    }
    if (ce.mode !== 'ENGINE_CAST' || typeof ce.bugRef !== 'string' || ce.bugRef.length === 0) {
      throw new Error(`WS5_CE_METADATA_INVALID:${ce.id}`);
    }
    const res = assertValidBirthCast(ce.cast, `ws5:ce:${ce.id}`);
    if (res.calendar.certainty !== ce.calendarCertainty) throw new Error(`WS5_ADV_CERTAINTY_MISMATCH:${ce.id}`);
    const canChi = `${res.lunarInfo.canName} ${res.lunarInfo.chiName}`;
    if (canChi !== ce.canChiYear) throw new Error(`WS5_ADV_CANCHI_MISMATCH:${ce.id}:${canChi}!=${ce.canChiYear}`);
    const menh = res.normalizedChart.palaces.find((p) => p.functionId === 'menh');
    const quan = res.normalizedChart.palaces.find((p) => p.functionId === 'quan_loc');
    if (menh.branchName !== ce.menhBranch || quan.branchName !== ce.quanLocBranch) {
      throw new Error(`WS5_ADV_CAST_MISMATCH:${ce.id}`);
    }
    const dyn = evalDynLC(ce.formationId, res.normalizedChart);
    if (!dyn?.found || dyn.definitionId !== exp.resolvedDefinitionId) {
      throw new Error(`WS5_ADV_LIFECYCLE_DEF_MISMATCH:${ce.id}:${snapshotId}`);
    }
    if (JSON.stringify(dyn.anchors || []) !== JSON.stringify(exp.expectedAnchors)) {
      throw new Error(`WS5_ADV_ANCHORS_MISMATCH:${ce.id}:${snapshotId}`);
    }
    const actualLcState = dyn.canonicalLifecycle?.primaryLifecycleState;
    if (actualLcState !== exp.expectedLifecycleState) {
      throw new Error(`WS5_ADV_LIFECYCLE_STATE_MISMATCH:${ce.id}:${snapshotId}:${actualLcState}!=${exp.expectedLifecycleState}`);
    }
    const actualTrackedPreds = (dyn.explainability?.missingPredicates || [])
      .filter(isTrackedLifecyclePredicate)
      .sort();
    if (JSON.stringify(actualTrackedPreds) !== JSON.stringify([...exp.requiredMissingPredicates].sort())) {
      throw new Error(`WS5_ADV_MISSING_PREDICATE_MISMATCH:${ce.id}:${snapshotId}`);
    }
    if ((snapshotId === 'POST_PR1108' || snapshotId === 'POST_PHASE6A') && ce.id === 'ADV-CE-01') {
      const dyn38b = evalDynLC('FD-V38B', res.normalizedChart);
      const expected38bState =
        snapshotId === 'POST_PHASE6A' ? 'EXPLICITLY_UNRESOLVED' : 'FULLY_SATISFIED_THANH_CACH';
      const expected38bPreds =
        snapshotId === 'POST_PHASE6A' ? ['FD-V38B:breaker_q19_5:UNRESOLVED'] : [];
      const actual38bPreds = (dyn38b?.explainability?.missingPredicates || [])
        .filter(isTrackedLifecyclePredicate)
        .sort();
      if (
        !dyn38b?.found ||
        dyn38b.definitionId !== 'FD-V38B' ||
        dyn38b.canonicalLifecycle?.primaryLifecycleState !== expected38bState ||
        JSON.stringify(dyn38b.anchors || []) !== JSON.stringify(['menh', 'quan_loc']) ||
        JSON.stringify(actual38bPreds) !== JSON.stringify(expected38bPreds)
      ) {
        throw new Error(
          snapshotId === 'POST_PHASE6A'
            ? 'WS5_BUG1_POST_PHASE6A_FD_V38B_INVARIANT_BROKEN'
            : 'WS5_BUG1_POST_PR1108_FD_V38B_INVARIANT_BROKEN',
        );
      }
    }
    advLifecycleVerified += 1;
  }

  // 8. WS4 BUG-4 atomic dual-state remediation verification (PRE_BUG4_STAGED vs POST_BUG4_APPLIED)
  const bug4 = bug4Wrap.data;
  if (
    bug4.appliedToCanonicalFilesOnBranch !== false ||
    bug4.runtimeRemediationClaimed !== false ||
    bug4.canonicalAuthoringRemediationClaimed !== false ||
    bug4.w1TongxuanFileExists !== false
  ) {
    throw new Error('BUG4_GOVERNANCE_LOCK_BROKEN');
  }
  for (const sp of bug4.sourceCorpusProofs) {
    const full = readRootText(sp.path);
    if (sha256Lf(full) !== sp.fileLfSha256) throw new Error(`BUG4_CORPUS_FILE_HASH_MISMATCH:${sp.path}`);
    const span = full.split('\n').slice(sp.startLine - 1, sp.endLine).join('\n');
    if (span !== sp.verbatim || sha256Lf(span) !== sp.lfSpanSha256) {
      throw new Error(`BUG4_CORPUS_SPAN_MISMATCH:${sp.path}:${sp.startLine}-${sp.endLine}`);
    }
  }
  if (bug4.stagedFilePatches.length !== 8) throw new Error(`BUG4_PATCH_COUNT:${bug4.stagedFilePatches.length}`);
  for (const patchSpec of bug4.stagedFilePatches) {
    const targetText = readRootText(patchSpec.targetPath);
    const actualTargetSha = sha256Lf(targetText);
    const targetDoc = JSON.parse(targetText);
    if (bug4State === 'PRE_BUG4_STAGED') {
      if (actualTargetSha !== patchSpec.targetBeforeLfSha256) {
        throw new Error(`BUG4_TARGET_HASH_DRIFT:${patchSpec.targetPath}`);
      }
      const patched = applyJsonPatchVerified(targetDoc, patchSpec.rfc6902Patch).document;
      assertBug4PostPatchInvariants(patched, patchSpec.targetPath);
      const expectedPostSha = CANONICAL_POST_BUG4_TARGET_SHAS[patchSpec.targetPath];
      if (sha256Lf(`${JSON.stringify(patched, null, 2)}\n`) !== expectedPostSha) {
        throw new Error(`BUG4_POST_PATCH_SHA_MISMATCH:${patchSpec.targetPath}`);
      }
    } else {
      const expectedPostSha = CANONICAL_POST_BUG4_TARGET_SHAS[patchSpec.targetPath];
      if (actualTargetSha !== expectedPostSha) {
        throw new Error(`BUG4_TARGET_HASH_DRIFT:${patchSpec.targetPath}`);
      }
      const replaceOps = [];
      const addOps = [];
      for (const op of patchSpec.rfc6902Patch) {
        if (op.op === 'test') continue;
        if (op.op === 'replace') replaceOps.push(op);
        else if (op.op === 'add') addOps.push(op);
        else throw new Error(`BUG4_UNSUPPORTED_PATCH_OP:${patchSpec.targetPath}:${op.op}`);
      }
      const overlayDoc =
        replaceOps.length > 0 ? applyJsonPatchVerified(targetDoc, replaceOps).document : structuredClone(targetDoc);
      for (const addOp of addOps) {
        if (typeof addOp.path !== 'string' || !addOp.path.endsWith('/-')) {
          throw new Error(`BUG4_UNSUPPORTED_ADD_PATH:${patchSpec.targetPath}:${addOp.path}`);
        }
        const parentArr = resolveJsonPointer(overlayDoc, addOp.path.slice(0, -2));
        if (!Array.isArray(parentArr)) {
          throw new Error(`BUG4_ADD_TARGET_NOT_ARRAY:${patchSpec.targetPath}:${addOp.path}`);
        }
        if (addOp.value && typeof addOp.value === 'object' && Object.hasOwn(addOp.value, 'id')) {
          const idx = parentArr.findIndex((item) => item && typeof item === 'object' && item.id === addOp.value.id);
          if (idx >= 0) parentArr[idx] = structuredClone(addOp.value);
          else parentArr.push(structuredClone(addOp.value));
        } else if (!parentArr.some((item) => canonicalJson(item) === canonicalJson(addOp.value))) {
          parentArr.push(structuredClone(addOp.value));
        }
      }
      assertBug4PostPatchInvariants(overlayDoc, patchSpec.targetPath);
      for (const repOp of replaceOps) {
        const liveVal = resolveJsonPointer(targetDoc, repOp.path);
        if (canonicalJson(liveVal) !== canonicalJson(repOp.value)) {
          throw new Error(`BUG4_POST_PATCH_OP_MISMATCH:${patchSpec.targetPath}:${repOp.path}`);
        }
      }
      for (const addOp of addOps) {
        const liveArr = resolveJsonPointer(targetDoc, addOp.path.slice(0, -2));
        if (!Array.isArray(liveArr) || !liveArr.some((item) => canonicalJson(item) === canonicalJson(addOp.value))) {
          throw new Error(`BUG4_POST_PATCH_OP_MISMATCH:${patchSpec.targetPath}:${addOp.path}`);
        }
      }
      assertBug4PostPatchInvariants(targetDoc, patchSpec.targetPath);

      // Strict paired-op structure check & cryptographic reverse-application proof back to targetBeforeLfSha256
      if (!Array.isArray(patchSpec.rfc6902Patch) || patchSpec.rfc6902Patch.length === 0) {
        throw new Error(`BUG4_EMPTY_PATCH:${patchSpec.targetPath}`);
      }
      const reverseGroups = [];
      for (let i = 0; i < patchSpec.rfc6902Patch.length; i += 1) {
        const op = patchSpec.rfc6902Patch[i];
        if (op.op === 'add') {
          if (typeof op.path !== 'string' || !op.path.endsWith('/-')) {
            throw new Error(`BUG4_UNSUPPORTED_ADD_PATH:${patchSpec.targetPath}:${op.path}`);
          }
          reverseGroups.push({ kind: 'remove_append', parentPtr: op.path.slice(0, -2), value: op.value });
        } else if (op.op === 'test') {
          const next = patchSpec.rfc6902Patch[i + 1];
          if (!next || next.op !== 'replace' || next.path !== op.path) {
            throw new Error(`BUG4_UNPAIRED_TEST_OP:${patchSpec.targetPath}:${op.path}`);
          }
          reverseGroups.push({ kind: 'replace', path: op.path, postValue: next.value, preValue: op.value });
          i += 1;
        } else {
          throw new Error(`BUG4_UNPAIRED_OR_UNSUPPORTED_PATCH_OP:${patchSpec.targetPath}:${op.op}:${op.path}`);
        }
      }
      let reversedDoc = structuredClone(targetDoc);
      for (let i = reverseGroups.length - 1; i >= 0; i -= 1) {
        const grp = reverseGroups[i];
        if (grp.kind === 'replace') {
          reversedDoc = applyJsonPatchVerified(reversedDoc, [
            { op: 'test', path: grp.path, value: grp.postValue },
            { op: 'replace', path: grp.path, value: grp.preValue },
          ]).document;
        } else {
          const arr = resolveJsonPointer(reversedDoc, grp.parentPtr);
          if (!Array.isArray(arr) || arr.length === 0 || canonicalJson(arr[arr.length - 1]) !== canonicalJson(grp.value)) {
            throw new Error(`BUG4_REVERSE_ADD_MISMATCH:${patchSpec.targetPath}:${grp.parentPtr}`);
          }
          reversedDoc = applyJsonPatchVerified(reversedDoc, [
            { op: 'remove', path: `${grp.parentPtr}/${arr.length - 1}` },
          ]).document;
        }
      }
      if (sha256Lf(`${JSON.stringify(reversedDoc, null, 2)}\n`) !== patchSpec.targetBeforeLfSha256) {
        throw new Error(`BUG4_REVERSE_PATCH_HASH_MISMATCH:${patchSpec.targetPath}`);
      }
      const roundTripped = applyJsonPatchVerified(reversedDoc, patchSpec.rfc6902Patch).document;
      if (sha256Lf(`${JSON.stringify(roundTripped, null, 2)}\n`) !== expectedPostSha) {
        throw new Error(`BUG4_POST_PATCH_SHA_MISMATCH:${patchSpec.targetPath}`);
      }
    }
  }
  const mdCorr = bug4.extraMarkdownCorrection;
  const mdText = readRootText(mdCorr.targetPath);
  if (bug4State === 'PRE_BUG4_STAGED') {
    if (sha256Lf(mdText) !== mdCorr.targetBeforeLfSha256) throw new Error('BUG4_MD_HASH_DRIFT');
    const lines = mdText.split('\n');
    if (lines[mdCorr.line - 1] !== mdCorr.oldLine || mdCorr.newLine.includes('Thông Huyền Phú')) {
      throw new Error('BUG4_MD_CORRECTION_INVALID');
    }
    lines[mdCorr.line - 1] = mdCorr.newLine;
    if (sha256Lf(lines.join('\n')) !== CANONICAL_POST_BUG4_TARGET_SHAS[mdCorr.targetPath]) {
      throw new Error('BUG4_MD_POST_PATCH_SHA_MISMATCH');
    }
  } else {
    if (sha256Lf(mdText) !== CANONICAL_POST_BUG4_TARGET_SHAS[mdCorr.targetPath]) throw new Error('BUG4_MD_HASH_DRIFT');
    const mdLines = mdText.split('\n');
    if (
      mdCorr.newLine.includes('Thông Huyền Phú') ||
      mdText.includes('Thông Huyền Phú') ||
      mdLines[mdCorr.line - 1] !== mdCorr.newLine
    ) {
      throw new Error('BUG4_MD_CORRECTION_INVALID');
    }
    mdLines[mdCorr.line - 1] = mdCorr.oldLine;
    if (sha256Lf(mdLines.join('\n')) !== mdCorr.targetBeforeLfSha256) {
      throw new Error('BUG4_MD_REVERSE_HASH_MISMATCH');
    }
  }

  // 9. WS5 Cross-PR reconciliation parity
  const crossPr = crossPrWrap.data;
  if (
    crossPr.readOnlyDependencyPrSha !== manifestWrap.data.supportedRepoSnapshots.POST_PR1108.commitSha ||
    crossPr.ws1ContentDigestsParity !== '10/10' ||
    crossPr.zeroFileOverlapWithPr1108 !== true
  ) {
    throw new Error('CROSS_PR_RECONCILIATION_DRIFT');
  }
  const trackedFindings = new Set(crossPr.findingsMatrix.map((f) => f.id));
  for (const fid of ['F10', 'F11', 'F12', 'F13', 'F14']) {
    if (!trackedFindings.has(fid)) throw new Error(`CROSS_PR_MISSING_FINDING:${fid}`);
  }
  const trackedBugs = new Set(crossPr.bugsMatrix.map((b) => b.id));
  for (const bid of ['BUG-1', 'BUG-2', 'BUG-3A', 'BUG-3B', 'BUG-4', 'BUG-5']) {
    if (!trackedBugs.has(bid)) throw new Error(`CROSS_PR_MISSING_BUG:${bid}`);
  }

  if (
    metrics.ws5.bugsUncovered !== ws5.bugsUncovered.length ||
    metrics.ws5.contestedFormations !== ws5.contestedFormations6.length ||
    metrics.ws5.lifecycleSpecs !== ws5.lifecycleSpecs12Count ||
    metrics.ws5.baselineWitnesses !== ws5.baselineWitnesses33.length ||
    metrics.ws5.adversarialCounterexamples !== ws5.adversarialCounterexamples.length
  ) {
    throw new Error('WS5_METRICS_PARITY_MISMATCH');
  }

  return {
    ok: true,
    snapshotId,
    bug4State,
    packageSha256,
    ws1: { total: 10, approved: approvedCount, rejected: rejectedCount, uniqueGlobalSessions: globalIds.length },
    ws2: { verdict: ws2.verdict, witnesses: ws2.witnesses.length, semanticEvalVerified: true },
    ws3: { total: 5, verifier: ws3.independentVerifierVerdict, witnesses: ws3WitnessCount },
    ws4: { total: 34, verifier: ws4.independentVerifierVerdict, insufficient: ws4Insufficient, blocked: ws4Blocked, witnesses: ws4.cells.length * 2 },
    ws4Bug4: { corpusProofs: bug4.sourceCorpusProofs.length, stagedFilePatches: bug4.stagedFilePatches.length },
    ws5: {
      bugsUncovered: ws5.bugsUncovered.length,
      contested: 6,
      lifecycleSpecs: 12,
      baselineWitnesses: 33,
      baselineFactsVerified,
      baselineLifecycleVerified,
      advCounterexamples: 14,
      advLifecycleVerified,
    },
  };
}

function isMain() {
  if (!process.argv[1]) return false;
  try {
    return import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href;
  } catch {
    return import.meta.url === pathToFileURL(process.argv[1]).href;
  }
}

if (isMain()) {
  if (process.argv.length !== 3 || process.argv[2] !== '--check') {
    console.error('Usage: verify.mjs --check');
    process.exit(1);
  }
  console.log(JSON.stringify(verifyPhase5d1()));
}
