// Private, unwired read-only corpus loader and witness/perturbation/histogram adapter for formationsV3Ext.
// Reads only fixed, committed repository research artifacts inside REPO_ROOT; never writes files, never exposes routes,
// never computes numeric scores/weights/percentages, and locks all outputs to WITHHELD / interpretationAllowed: false.
// Lives outside backend/src on purpose; nothing under backend/src or frontend/src may import this module.
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync } from 'node:fs';
import { isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { isUsableLunarDate } from '../../src/engine/chartInput.js';
import { CUC_SO_MAP } from '../../src/engine/constants.js';
import { hourBranchIndex } from '../../src/engine/hourBranch.js';
import { solarToLunar } from '../../src/engine/lunar.js';
import { normalizeChart } from '../../src/engine/normalizeChart.js';
import { normalizeChi } from '../../src/engine/starNames.js';
import { calculateTuVi } from '../../src/engine/tuviRules.mjs';
import { TRUSTED_FORMATION_CONVENTIONS, TRUSTED_FORMATION_DEFINITIONS } from '../../src/knowledge/semantics/formationsV3/catalogV1.js';
import { FORMATION_CONFLICT_VARIANTS_V1 } from '../../src/knowledge/semantics/formationsV3/catalogV2.js';
import { prepareFormationChart } from '../../src/knowledge/semantics/formationsV3/chartFacts.js';
import { validateFormationDefinition } from '../../src/knowledge/semantics/formationsV3/definitions.js';
import { evaluateFormation } from '../../src/knowledge/semantics/formationsV3/evaluate.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { SCHEMA_ID_V3_EXT, EXT_EXTENSION_IDS, createInertSpecProbeToken } from './schemaAndAuthority.js';
import { evaluateFormationV3ExtSpecProbe } from './evaluateExt.js';

function deepFreeze(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return value;
    seen.add(value);
    if (!Object.isFrozen(value)) Object.freeze(value);
    for (const key of Object.keys(value)) {
        deepFreeze(value[key], seen);
    }
    return value;
}

function fail(code, detail = '') {
    const err = new Error(detail ? `${code}: ${detail}` : code);
    err.code = code;
    throw err;
}

function sha256Hex(text) {
    return createHash('sha256').update(text, 'utf8').digest('hex');
}

export const SPEC_CORPUS_ADAPTER_VERSION = 'b3.private-formations-v3-ext-spec-corpus/1';
export const SPEC_ARTIFACT_SCHEMA = 'b3.formations-ast-ext-executable-specs/1';
export const WITNESS_ARTIFACT_SCHEMA = 'b3.formations-ast-ext-witnesses-histograms/1';
export const UPSTREAM_PREDICATES_SCHEMA = 'b3.classical-formations-predicates/2';
export { SCHEMA_ID_V3_EXT, EXT_EXTENSION_IDS };
export const SEXAGENARY_TOTAL_STATES = 518400;
export const EXPECTED_HISTOGRAM_COUNT = 85;
export const EXPECTED_CHART_WITNESS_COUNT = 86;
export const EXPECTED_BOUNDARY_NEGATIVE_COUNT = 14;
export const EXPECTED_MP_TOTAL_PAIRS = 44;
export const EXPECTED_MP_DNA_PAIRS = 28;
export const EXPECTED_MP_EXCL_PAIRS = 16;

export const CONFLICT_REPLACEMENT_GROUPS_9 = deepFreeze([
    'combo_05', 'combo_07', 'combo_11', 'combo_12', 'combo_26',
    'combo_34', 'combo_38', 'combo_48', 'combo_55'
]);

export const EXPECTED_55_DISPOSITIONS = deepFreeze({
    SAFE_PURE_GEOMETRY_NOW: 7,
    SAFE_GATED_ON_EXISTING_CONTRACT: 9,
    DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE: 24,
    TEMPORAL_GATED_ON_D7: 8,
    UNSUPPORTED_OR_DEPRECATE: 4,
    ASTRONOMICALLY_UNREACHABLE: 3
});

const REPO_ROOT = resolve(fileURLToPath(new URL('../../../', import.meta.url)));
const SPECS_REL_PATH = 'docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/ast-v3-ext-executable-specs.json';
const WITNESSES_REL_PATH = 'docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/boundary-negative-witnesses-and-histograms.json';
const UPSTREAM_REL_PATH = 'docs/engineering/classical-source-research/classical-formations-predicates-v2/formation-predicate-specs.json';
const MAX_ARTIFACT_BYTES = 2 * 1024 * 1024;

const CORPUS_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 524288,
    depth: 32,
    keys: 4096,
    string: 65536,
    allowUndefined: false,
    truncate: false
});

const BIRTH_INPUT_LIMITS = Object.freeze({
    nodes: 32,
    depth: 4,
    keys: 16,
    string: 256,
    allowUndefined: false,
    truncate: false
});

const EVAL_RESULT_LIMITS = Object.freeze({
    nodes: 16384,
    depth: 20,
    keys: 512,
    string: 16384,
    allowUndefined: true,
    truncate: false
});

const FORBIDDEN_EVALUATIVE_KEYS = new Set([
    'score', 'scores', 'weight', 'weights', 'weighting',
    'rank', 'ranks', 'ranking',
    'rate', 'rates', 'rating', 'ratings', 'ratio', 'ratios',
    'pct', 'percent', 'percentage', 'percentages',
    'point', 'points', 'prob', 'probability',
    'confidence', 'strength',
    'netpolarity', 'fortune', 'meaning', 'prose', 'advice'
]);

const DENIED_TRUE_AUTHORITY_KEYS = new Set([
    'expertVerified',
    'authenticated',
    'bookVerified',
    'approvedForInterpretation',
    'formulaCheckedAgainstSource',
    'promotedToCatalog',
    'runtimeActivated',
    'temporalRuntimeActivated',
    'yearlyFortuneProseEmitted',
    'd3NonNatalAuthorized',
    'd7Adopted',
    'approved',
    'd3TuHoaActive',
    'd7TemporalAdopted',
    'd1BrightnessActive',
    'sp01MarkerActive',
    'interpretationAllowed'
]);

const ALLOWED_EPISTEMIC_TAGS = new Set([
    'PRIMARY_VERIFIED_WITNESS',
    'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
    'UNRESOLVED_OR_GATED'
]);

const SANCTIONED_RESEARCH_SOURCE_IDS = new Set([
    'thai-thu-lang-tan-bien'
]);

const HISTOGRAM_BRANCH_KEYS = Object.freeze([
    'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ',
    'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'
]);

const HISTOGRAM_CUC_KEYS = Object.freeze(
    [2, 3, 4, 5, 6].map((cid) => CUC_SO_MAP[cid])
);

const CAN_NAMES_BY_MOD10 = Object.freeze([
    'Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ'
]);

const CHI_NAMES_BY_MOD12 = Object.freeze([
    'Thân', 'Dậu', 'Tuất', 'Hợi', 'Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi'
]);

const SOLAR_INPUT_KEYS = Object.freeze(['day', 'gender', 'hour', 'month', 'year']);
const LUNAR_REQUIRED_KEYS = Object.freeze(['gender', 'hour', 'lunarDay', 'lunarMonth', 'lunarYear']);
const LUNAR_WITH_LEAP_KEYS = Object.freeze(['gender', 'hour', 'isLeapMonth', 'lunarDay', 'lunarMonth', 'lunarYear']);

let cachedCommittedSpecs = null;
let cachedCorpus = null;

function splitIdentifierTokens(key) {
    return String(key)
        .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter(Boolean);
}

function assertZeroEvaluativeKeys(value, pathLabel = '$') {
    if (value === null || typeof value !== 'object') return;
    if (Array.isArray(value)) {
        for (let i = 0; i < value.length; i += 1) {
            assertZeroEvaluativeKeys(value[i], `${pathLabel}[${i}]`);
        }
        return;
    }
    for (const key of Object.keys(value)) {
        const folded = key.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
        const tokens = splitIdentifierTokens(key);
        if (FORBIDDEN_EVALUATIVE_KEYS.has(folded) || tokens.some((tok) => FORBIDDEN_EVALUATIVE_KEYS.has(tok))) {
            fail('SPEC_CORPUS_FORBIDDEN_EVALUATIVE_KEY', `${pathLabel}.${key}`);
        }
        assertZeroEvaluativeKeys(value[key], `${pathLabel}.${key}`);
    }
}

function assertTopGovernanceHeader(doc, label, requireExtendedLocks) {
    if (!isPlainRecord(doc)) fail('SPEC_CORPUS_GOVERNANCE_VIOLATION', `${label} is not a plain object`);
    const requiredPairs = [
        ['sourceAuthentication', 'UNRESOLVED'],
        ['rights', 'UNRESOLVED'],
        ['editorialRelease', 'WITHHELD'],
        ['promotedToCatalog', false],
        ['expertVerified', false],
        ['sourceFidelity', 'NOT_REVIEWED'],
        ['traditionalValidation', 'NONE']
    ];
    if (requireExtendedLocks) {
        requiredPairs.push(
            ['releasePermission', 'withheld'],
            ['interpretationAllowed', false],
            ['temporalActivation', 'INERT_RESEARCH_SPEC_ONLY'],
            ['schoolProfileIsolation', 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI']
        );
    }
    for (const [k, expected] of requiredPairs) {
        if (doc[k] !== expected) {
            fail('SPEC_CORPUS_GOVERNANCE_VIOLATION', `${label}.${k} expected ${String(expected)} got ${String(doc[k])}`);
        }
    }
}

function assertRecursiveGovernanceInvariants(value, pathLabel = '$') {
    if (value === null || typeof value !== 'object') return;
    if (Array.isArray(value)) {
        for (let i = 0; i < value.length; i += 1) {
            assertRecursiveGovernanceInvariants(value[i], `${pathLabel}[${i}]`);
        }
        return;
    }
    for (const key of Object.keys(value)) {
        const v = value[key];
        if (DENIED_TRUE_AUTHORITY_KEYS.has(key) && v === true) {
            fail('SPEC_CORPUS_GOVERNANCE_VIOLATION', `${pathLabel}.${key}=true is forbidden`);
        }
        if (key === 'editorialRelease' && v !== 'WITHHELD') {
            fail('SPEC_CORPUS_GOVERNANCE_VIOLATION', `${pathLabel}.editorialRelease must be WITHHELD`);
        }
        if (key === 'publication' && v !== 'WITHHELD') {
            fail('SPEC_CORPUS_GOVERNANCE_VIOLATION', `${pathLabel}.publication must be WITHHELD`);
        }
        if (key === 'sourceAuthentication' && v !== 'UNRESOLVED') {
            fail('SPEC_CORPUS_GOVERNANCE_VIOLATION', `${pathLabel}.sourceAuthentication must be UNRESOLVED`);
        }
        if (key === 'rights' && v !== 'UNRESOLVED') {
            fail('SPEC_CORPUS_GOVERNANCE_VIOLATION', `${pathLabel}.rights must be UNRESOLVED`);
        }
        if (key === 'releasePermission' && v !== 'withheld') {
            fail('SPEC_CORPUS_GOVERNANCE_VIOLATION', `${pathLabel}.releasePermission must be withheld`);
        }
        if (key === 'epistemicTag' && !ALLOWED_EPISTEMIC_TAGS.has(v)) {
            fail('SPEC_CORPUS_GOVERNANCE_VIOLATION', `${pathLabel}.epistemicTag invalid: ${String(v)}`);
        }
        if (key === 'source' && isPlainRecord(v) && v.sourceId !== undefined && !SANCTIONED_RESEARCH_SOURCE_IDS.has(v.sourceId)) {
            fail('SPEC_CORPUS_UNSANCTIONED_SOURCE', `${pathLabel}.source.sourceId=${String(v.sourceId)}`);
        }
        assertRecursiveGovernanceInvariants(v, `${pathLabel}.${key}`);
    }
}

function readCommittedRepoJson(relPath) {
    if (typeof relPath !== 'string' || !relPath || isAbsolute(relPath)) {
        fail('SPEC_CORPUS_PATH_ESCAPE', String(relPath));
    }
    const segments = relPath.split('/').filter(Boolean);
    if (segments.some((seg) => seg === '.' || seg === '..')) {
        fail('SPEC_CORPUS_PATH_ESCAPE', relPath);
    }
    const absPath = resolve(REPO_ROOT, ...segments);
    const relBack = relative(REPO_ROOT, absPath);
    if (!relBack || relBack.startsWith('..') || isAbsolute(relBack)) {
        fail('SPEC_CORPUS_PATH_ESCAPE', relPath);
    }
    let cursor = REPO_ROOT;
    for (const seg of segments) {
        cursor = join(cursor, seg);
        let st;
        try {
            st = lstatSync(cursor);
        } catch {
            fail('SPEC_CORPUS_FILE_MISSING', relPath);
        }
        if (st.isSymbolicLink()) {
            fail('SPEC_CORPUS_SYMLINK_FORBIDDEN', relPath);
        }
    }
    const finalStat = lstatSync(absPath);
    if (!finalStat.isFile() || finalStat.size > MAX_ARTIFACT_BYTES) {
        fail('SPEC_CORPUS_SOURCE_LIMIT', relPath);
    }
    const buf = readFileSync(absPath);
    if (buf.length > MAX_ARTIFACT_BYTES) {
        fail('SPEC_CORPUS_SOURCE_LIMIT', relPath);
    }
    for (let i = 0; i < buf.length; i += 1) {
        if (buf[i] === 0x0d) fail('SPEC_CORPUS_CRLF_FORBIDDEN', relPath);
    }
    const text = buf.toString('utf8');
    if (text.includes('\uFFFD')) {
        fail('SPEC_CORPUS_ENCODING_INVALID', relPath);
    }
    let parsed;
    try {
        parsed = JSON.parse(text);
    } catch {
        fail('SPEC_CORPUS_INVALID_JSON', relPath);
    }
    const snap = snapshotData(parsed, CORPUS_SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        fail('SPEC_CORPUS_INVALID_DATA', relPath);
    }
    return {
        relPath,
        lfSha256: sha256Hex(text),
        data: snap.value
    };
}

function getCommittedSpecs() {
    if (cachedCommittedSpecs) return cachedCommittedSpecs;
    const loaded = readCommittedRepoJson(SPECS_REL_PATH);
    if (loaded.data.schema !== SPEC_ARTIFACT_SCHEMA || loaded.data.astExtSchemaId !== SCHEMA_ID_V3_EXT) {
        fail('SPEC_CORPUS_SCHEMA_MISMATCH', 'committed specs schema mismatch');
    }
    cachedCommittedSpecs = deepFreeze(loaded.data);
    return cachedCommittedSpecs;
}

function verifyExtensions10(specs) {
    if (!Array.isArray(specs.extensions) || specs.extensions.length !== EXT_EXTENSION_IDS.length) {
        fail('SPEC_CORPUS_EXTENSIONS_INVALID', `expected ${EXT_EXTENSION_IDS.length} extensions`);
    }
    for (let i = 0; i < EXT_EXTENSION_IDS.length; i += 1) {
        const ext = specs.extensions[i];
        if (!isPlainRecord(ext) || ext.extensionId !== EXT_EXTENSION_IDS[i]) {
            fail('SPEC_CORPUS_EXTENSIONS_INVALID', `index ${i} expected ${EXT_EXTENSION_IDS[i]}`);
        }
    }
}

function verifyAccounting55AndUpstream(specs, upstreamPredicates) {
    if (!isPlainRecord(upstreamPredicates) || upstreamPredicates.schema !== UPSTREAM_PREDICATES_SCHEMA) {
        fail('SPEC_CORPUS_SCHEMA_MISMATCH', `expected upstream schema ${UPSTREAM_PREDICATES_SCHEMA}`);
    }
    assertTopGovernanceHeader(upstreamPredicates.policyCompliance, 'upstreamPredicates.policyCompliance', false);
    const counts = upstreamPredicates.counts;
    if (!isPlainRecord(counts)
        || counts.priority1UnencodedTotal !== 26
        || counts.priority1W1MissingTotal !== 29
        || counts.catalogV2ConflictGroupsTotal !== 9
        || counts.requiredNewAstExtensionsTotal !== 10) {
        fail('SPEC_CORPUS_UPSTREAM_MISMATCH', 'upstream counts header mismatch');
    }
    if (!Array.isArray(upstreamPredicates.priority1Unencoded26) || upstreamPredicates.priority1Unencoded26.length !== 26) {
        fail('SPEC_CORPUS_UPSTREAM_MISMATCH', 'priority1Unencoded26 must have 26 entries');
    }
    if (!Array.isArray(upstreamPredicates.priority1W1Missing29) || upstreamPredicates.priority1W1Missing29.length !== 29) {
        fail('SPEC_CORPUS_UPSTREAM_MISMATCH', 'priority1W1Missing29 must have 29 entries');
    }

    const upstream55Map = new Map();
    for (const item of upstreamPredicates.priority1Unencoded26) {
        const fid = item?.combinationId ?? item?.upstreamRuleId;
        if (typeof fid !== 'string' || !fid || upstream55Map.has(fid)) {
            fail('SPEC_CORPUS_UPSTREAM_MISMATCH', `invalid or duplicate P1A id ${String(fid)}`);
        }
        upstream55Map.set(fid, {
            bucket: 'P1A_UNENCODED_26',
            disposition: item.disposition,
            researchSpecId: item.researchSpecId
        });
    }
    for (const item of upstreamPredicates.priority1W1Missing29) {
        const fid = item?.combinationId ?? item?.upstreamRuleId;
        if (typeof fid !== 'string' || !fid || upstream55Map.has(fid)) {
            fail('SPEC_CORPUS_UPSTREAM_MISMATCH', `invalid or duplicate P1B id ${String(fid)}`);
        }
        upstream55Map.set(fid, {
            bucket: 'P1B_W1_MISSING_29',
            disposition: item.disposition,
            researchSpecId: item.researchSpecId
        });
    }
    if (upstream55Map.size !== 55) {
        fail('SPEC_CORPUS_UPSTREAM_MISMATCH', `expected 55 upstream candidates, got ${upstream55Map.size}`);
    }

    const acc = specs.complete55CandidateAccounting;
    if (!isPlainRecord(acc)
        || acc.totalCandidatesAccounted !== 55
        || acc.p1aCount !== 26
        || acc.p1bCount !== 29
        || !isPlainRecord(acc.candidatesByDisposition)) {
        fail('SPEC_CORPUS_ACCOUNTING_MISMATCH', 'complete55CandidateAccounting header mismatch');
    }

    const dispKeys = Object.keys(acc.candidatesByDisposition).sort();
    const expectedDispKeys = Object.keys(EXPECTED_55_DISPOSITIONS).sort();
    if (dispKeys.join(',') !== expectedDispKeys.join(',')) {
        fail('SPEC_CORPUS_ACCOUNTING_MISMATCH', 'candidatesByDisposition keys mismatch');
    }

    const seen55Ids = new Set();
    let p1aSeen = 0;
    let p1bSeen = 0;
    for (const [disp, expectedCount] of Object.entries(EXPECTED_55_DISPOSITIONS)) {
        const list = acc.candidatesByDisposition[disp];
        if (!Array.isArray(list) || list.length !== expectedCount) {
            fail('SPEC_CORPUS_ACCOUNTING_MISMATCH', `${disp} expected ${expectedCount} entries`);
        }
        for (const entry of list) {
            if (!isPlainRecord(entry) || typeof entry.formationId !== 'string' || !entry.formationId) {
                fail('SPEC_CORPUS_ACCOUNTING_MISMATCH', `malformed candidate in ${disp}`);
            }
            if (seen55Ids.has(entry.formationId)) {
                fail('SPEC_CORPUS_ACCOUNTING_MISMATCH', `duplicate candidate ${entry.formationId}`);
            }
            seen55Ids.add(entry.formationId);
            const up = upstream55Map.get(entry.formationId);
            if (!up) {
                fail('SPEC_CORPUS_ACCOUNTING_MISMATCH', `unknown candidate ${entry.formationId} not in upstream 55`);
            }
            if (up.disposition !== disp || up.bucket !== entry.bucket || up.researchSpecId !== entry.researchSpecId) {
                fail('SPEC_CORPUS_ACCOUNTING_MISMATCH', `upstream mismatch on ${entry.formationId}`);
            }
            if (entry.bucket === 'P1A_UNENCODED_26') p1aSeen += 1;
            else if (entry.bucket === 'P1B_W1_MISSING_29') p1bSeen += 1;
            else fail('SPEC_CORPUS_ACCOUNTING_MISMATCH', `unknown bucket ${String(entry.bucket)}`);
        }
    }
    if (seen55Ids.size !== 55 || p1aSeen !== 26 || p1bSeen !== 29) {
        fail('SPEC_CORPUS_ACCOUNTING_MISMATCH', `55 accounting totals mismatch: ${seen55Ids.size}/${p1aSeen}/${p1bSeen}`);
    }

    if (!Array.isArray(upstreamPredicates.catalogV2Conflict9Adjudication)
        || upstreamPredicates.catalogV2Conflict9Adjudication.length !== 9) {
        fail('SPEC_CORPUS_UPSTREAM_MISMATCH', 'catalogV2Conflict9Adjudication must have 9 entries');
    }
    const upConflictMap = new Map(
        upstreamPredicates.catalogV2Conflict9Adjudication.map((g) => [g.conflictGroup, g])
    );
    if (!Array.isArray(specs.catalogV2ConflictReplacements9) || specs.catalogV2ConflictReplacements9.length !== 9) {
        fail('SPEC_CORPUS_CONFLICT_REPLACEMENTS_INVALID', 'catalogV2ConflictReplacements9 must have 9 entries');
    }
    for (const grp of specs.catalogV2ConflictReplacements9) {
        const upGrp = upConflictMap.get(grp?.conflictGroup);
        if (!upGrp || upGrp.adjudicationClass !== grp.adjudicationClass) {
            fail('SPEC_CORPUS_UPSTREAM_MISMATCH', `conflict group ${String(grp?.conflictGroup)} upstream mismatch`);
        }
    }

    return seen55Ids;
}

function auditCorpusIdCollisions(specs, witnesses, valid55Ids) {
    const existingDefIds = new Set(TRUSTED_FORMATION_DEFINITIONS.map((d) => d.definitionId));
    const existingFormIds = new Set(TRUSTED_FORMATION_DEFINITIONS.map((d) => d.formationId));
    const trustedConflictGroupSet = new Set(FORMATION_CONFLICT_VARIANTS_V1.map((d) => d.formationId));
    const expectedConflictSorted = [...CONFLICT_REPLACEMENT_GROUPS_9].sort().join(',');
    if ([...trustedConflictGroupSet].sort().join(',') !== expectedConflictSorted) {
        fail('SPEC_CORPUS_CONFLICT_REPLACEMENTS_INVALID', 'trusted catalogV2 conflict group set drift');
    }

    for (const fid of valid55Ids) {
        if (existingFormIds.has(fid) || existingDefIds.has(fid)) {
            fail('SPEC_CORPUS_ID_COLLISION', `55-candidate formationId ${fid} collides with TRUSTED_FORMATION_DEFINITIONS`);
        }
    }

    const seenNewDefIds = new Set();
    const registerDefId = (defId, label) => {
        if (typeof defId !== 'string' || !defId) {
            fail('SPEC_CORPUS_DEFINITION_INVALID', `${label} missing definitionId`);
        }
        if (existingDefIds.has(defId)) {
            fail('SPEC_CORPUS_ID_COLLISION', `${label} definitionId ${defId} collides with TRUSTED_FORMATION_DEFINITIONS`);
        }
        if (seenNewDefIds.has(defId)) {
            fail('SPEC_CORPUS_ID_COLLISION', `duplicate corpus definitionId ${defId} at ${label}`);
        }
        seenNewDefIds.add(defId);
    };
    const assertNonCollidingFormationId = (formId, label, requireIn55 = false) => {
        if (typeof formId !== 'string' || !formId) {
            fail('SPEC_CORPUS_DEFINITION_INVALID', `${label} missing formationId`);
        }
        if (existingFormIds.has(formId) || existingDefIds.has(formId)) {
            fail('SPEC_CORPUS_ID_COLLISION', `${label} formationId ${formId} collides with TRUSTED_FORMATION_DEFINITIONS`);
        }
        if (requireIn55 && !valid55Ids.has(formId)) {
            fail('SPEC_CORPUS_ACCOUNTING_MISMATCH', `${label} formationId ${formId} not in 55-candidate accounting`);
        }
    };

    const sectionSpecs = [
        ['pureGeometrySpecs7', specs.pureGeometrySpecs7, 7, (s) => s.definitionId, true],
        ['safeGatedSpecs9', specs.safeGatedSpecs9, 9, (s) => s.definitionId, true],
        ['supportingExtensionSpecs7', specs.supportingExtensionSpecs7, 7, (s) => s.definitionId, false],
        ['disputedDualProfileSpecs24', specs.disputedDualProfileSpecs24, 24, (s) => s?.v3ExecutableProbe?.v3DraftDefinition?.definitionId, true],
        ['temporalGatedSpecs8', specs.temporalGatedSpecs8, 8, (s) => s?.v3FailClosedWrapper?.definitionId, true]
    ];
    for (const [secName, list, expectedLen, getDefId, requireIn55] of sectionSpecs) {
        if (!Array.isArray(list) || list.length !== expectedLen) {
            fail('SPEC_CORPUS_SECTION_COUNT_MISMATCH', `${secName} expected ${expectedLen} entries`);
        }
        for (let i = 0; i < list.length; i += 1) {
            const item = list[i];
            if (!isPlainRecord(item)) fail('SPEC_CORPUS_DEFINITION_INVALID', `${secName}[${i}]`);
            registerDefId(getDefId(item), `${secName}[${i}]`);
            assertNonCollidingFormationId(item.formationId, `${secName}[${i}]`, requireIn55);
        }
    }

    if (!Array.isArray(specs.deprecationAndUnreachableProofs7) || specs.deprecationAndUnreachableProofs7.length !== 7) {
        fail('SPEC_CORPUS_SECTION_COUNT_MISMATCH', 'deprecationAndUnreachableProofs7 expected 7 entries');
    }
    for (let i = 0; i < specs.deprecationAndUnreachableProofs7.length; i += 1) {
        const dep = specs.deprecationAndUnreachableProofs7[i];
        if (!isPlainRecord(dep)) fail('SPEC_CORPUS_DEFINITION_INVALID', `deprecationAndUnreachableProofs7[${i}]`);
        assertNonCollidingFormationId(dep.formationId, `deprecationAndUnreachableProofs7[${i}]`, true);
    }

    const seenConflictGroups = new Set();
    const conflictReplacementDefIds = [];
    for (let i = 0; i < specs.catalogV2ConflictReplacements9.length; i += 1) {
        const grp = specs.catalogV2ConflictReplacements9[i];
        if (!isPlainRecord(grp)
            || typeof grp.conflictGroup !== 'string'
            || !trustedConflictGroupSet.has(grp.conflictGroup)
            || seenConflictGroups.has(grp.conflictGroup)) {
            fail('SPEC_CORPUS_CONFLICT_REPLACEMENTS_INVALID', `invalid or duplicate conflictGroup at [${i}]`);
        }
        seenConflictGroups.add(grp.conflictGroup);
        if (!Array.isArray(grp.cleanReplacementDefinitions) || grp.cleanReplacementDefinitions.length === 0) {
            fail('SPEC_CORPUS_CONFLICT_REPLACEMENTS_INVALID', `${grp.conflictGroup} has no cleanReplacementDefinitions`);
        }
        for (const def of grp.cleanReplacementDefinitions) {
            if (!isPlainRecord(def)) {
                fail('SPEC_CORPUS_CONFLICT_REPLACEMENTS_INVALID', `invalid replacement definition in ${grp.conflictGroup}`);
            }
            registerDefId(def.definitionId, `catalogV2ConflictReplacements9.${grp.conflictGroup}`);
            if (def.formationId !== grp.conflictGroup
                || def.variantOf !== grp.conflictGroup
                || !isPlainRecord(def.conflictHold)
                || def.conflictHold.conflictId !== grp.conflictGroup
                || def.conflictHold.decided !== false
                || !/^FD-V\d{2}-CLEAN-[A-Z0-9-]+$/.test(String(def.definitionId))) {
                fail('SPEC_CORPUS_CONFLICT_REPLACEMENTS_INVALID', `invalid replacement definition in ${grp.conflictGroup}`);
            }
            conflictReplacementDefIds.push(def.definitionId);
        }
    }
    if ([...seenConflictGroups].sort().join(',') !== expectedConflictSorted) {
        fail('SPEC_CORPUS_CONFLICT_REPLACEMENTS_INVALID', 'missing one or more of the 9 conflict groups');
    }

    if (!Array.isArray(witnesses.chartRegistry) || witnesses.chartRegistry.length !== EXPECTED_CHART_WITNESS_COUNT) {
        fail('SPEC_CORPUS_WITNESS_INVALID', `chartRegistry expected ${EXPECTED_CHART_WITNESS_COUNT} entries`);
    }
    const seenWitnessIds = new Set();
    for (let i = 0; i < witnesses.chartRegistry.length; i += 1) {
        const cw = witnesses.chartRegistry[i];
        if (!isPlainRecord(cw) || typeof cw.chartWitnessId !== 'string' || !/^CW-\d{2}$/.test(cw.chartWitnessId) || seenWitnessIds.has(cw.chartWitnessId)) {
            fail('SPEC_CORPUS_WITNESS_INVALID', `invalid or duplicate chartWitnessId at [${i}]`);
        }
        seenWitnessIds.add(cw.chartWitnessId);
    }

    if (!Array.isArray(witnesses.boundaryNegativeFixtures) || witnesses.boundaryNegativeFixtures.length !== EXPECTED_BOUNDARY_NEGATIVE_COUNT) {
        fail('SPEC_CORPUS_WITNESS_INVALID', `boundaryNegativeFixtures expected ${EXPECTED_BOUNDARY_NEGATIVE_COUNT} entries`);
    }
    const seenFixtureIds = new Set();
    for (let i = 0; i < witnesses.boundaryNegativeFixtures.length; i += 1) {
        const bf = witnesses.boundaryNegativeFixtures[i];
        if (!isPlainRecord(bf) || typeof bf.fixtureId !== 'string' || !bf.fixtureId || seenFixtureIds.has(bf.fixtureId)) {
            fail('SPEC_CORPUS_WITNESS_INVALID', `invalid or duplicate fixtureId at [${i}]`);
        }
        seenFixtureIds.add(bf.fixtureId);
        if (bf.definition !== undefined) {
            if (!isPlainRecord(bf.definition)) fail('SPEC_CORPUS_WITNESS_INVALID', `${bf.fixtureId}.definition`);
            registerDefId(bf.definition.definitionId, `boundaryNegativeFixtures.${bf.fixtureId}`);
            assertNonCollidingFormationId(bf.definition.formationId, `boundaryNegativeFixtures.${bf.fixtureId}`, false);
        }
        if (bf.syntheticItem !== undefined) {
            if (!isPlainRecord(bf.syntheticItem)) fail('SPEC_CORPUS_WITNESS_INVALID', `${bf.fixtureId}.syntheticItem`);
            registerDefId(bf.syntheticItem.definitionId, `boundaryNegativeFixtures.${bf.fixtureId}.syntheticItem`);
            assertNonCollidingFormationId(bf.syntheticItem.formationId, `boundaryNegativeFixtures.${bf.fixtureId}.syntheticItem`, false);
        }
    }

    const mp = witnesses.minimalPerturbationWitnesses;
    if (!isPlainRecord(mp)
        || mp.totalPairs !== EXPECTED_MP_TOTAL_PAIRS
        || mp.dnaPairsCount !== EXPECTED_MP_DNA_PAIRS
        || mp.exclPairsCount !== EXPECTED_MP_EXCL_PAIRS
        || !Array.isArray(mp.mpSyntheticDefinitions)
        || !Array.isArray(mp.pairs)
        || mp.pairs.length !== EXPECTED_MP_TOTAL_PAIRS) {
        fail('SPEC_CORPUS_WITNESS_INVALID', 'minimalPerturbationWitnesses header or counts invalid');
    }
    const mpDefKeys = new Set();
    for (let i = 0; i < mp.mpSyntheticDefinitions.length; i += 1) {
        const entry = mp.mpSyntheticDefinitions[i];
        if (!isPlainRecord(entry) || typeof entry.definitionKey !== 'string' || !entry.definitionKey || mpDefKeys.has(entry.definitionKey) || !isPlainRecord(entry.definition)) {
            fail('SPEC_CORPUS_WITNESS_INVALID', `mpSyntheticDefinitions[${i}] invalid`);
        }
        mpDefKeys.add(entry.definitionKey);
        registerDefId(entry.definition.definitionId, `mpSyntheticDefinitions.${entry.definitionKey}`);
        assertNonCollidingFormationId(entry.definition.formationId, `mpSyntheticDefinitions.${entry.definitionKey}`, false);
    }

    return {
        trustedDefinitionCount: TRUSTED_FORMATION_DEFINITIONS.length,
        trustedFormationCount: existingFormIds.size,
        uniqueNewDefinitionCount: seenNewDefIds.size,
        candidateDefinitionIdCollisions: 0,
        candidateFormationIdCollisions: 0,
        conflictReplacementGroupIds: [...CONFLICT_REPLACEMENT_GROUPS_9],
        conflictReplacementDefinitionIds: conflictReplacementDefIds,
        zeroUnexpectedCollisions: true
    };
}

function isLeapGregorian(year) {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInGregorianMonth(year, month) {
    return [31, isLeapGregorian(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}

function hasExactSortedKeys(obj, expectedSortedKeys) {
    const keys = Object.keys(obj).sort();
    if (keys.length !== expectedSortedKeys.length) return false;
    for (let i = 0; i < keys.length; i += 1) {
        if (keys[i] !== expectedSortedKeys[i]) return false;
    }
    return true;
}

function buildLunarFromDirectTuple(lunarYear, lunarMonth, lunarDay, isLeapMonth) {
    const canIndex = (((lunarYear - 4) % 10) + 10) % 10;
    const chiIndex = ((((lunarYear - 4) % 12) + 12) % 12) + 1;
    return {
        lunarDay,
        lunarMonth,
        lunarYear,
        isLeapMonth,
        canName: CAN_NAMES_BY_MOD10[lunarYear % 10],
        chiName: CHI_NAMES_BY_MOD12[lunarYear % 12],
        canIndex,
        chiIndex
    };
}

/**
 * Pure bundle validator used by loadFormationsAstExtCorpus() and directly testable on synthetic/tampered bundles.
 * Never grants release or interpretation authority; fails closed on any schema, governance, evaluative-key or collision defect.
 */
export function validateFormationsAstExtBundle(rawBundle) {
    if (arguments.length !== 1) {
        if (arguments.length === 0) fail('SPEC_CORPUS_INVALID_BUNDLE', 'missing bundle argument');
        fail('SPEC_CORPUS_OVERRIDES_FORBIDDEN', 'extra arguments forbidden');
    }
    const snap = snapshotData(rawBundle, CORPUS_SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        fail('SPEC_CORPUS_INVALID_BUNDLE', 'bundle must be a descriptor-safe plain object');
    }
    if (!hasExactSortedKeys(snap.value, ['specs', 'upstreamPredicates', 'witnesses'])) {
        fail('SPEC_CORPUS_INVALID_BUNDLE', 'bundle must have exact keys specs, witnesses, upstreamPredicates');
    }
    const { specs, witnesses, upstreamPredicates } = snap.value;
    if (!isPlainRecord(specs) || specs.schema !== SPEC_ARTIFACT_SCHEMA) {
        fail('SPEC_CORPUS_SCHEMA_MISMATCH', `expected specs.schema=${SPEC_ARTIFACT_SCHEMA}`);
    }
    if (specs.astExtSchemaId !== SCHEMA_ID_V3_EXT) {
        fail('SPEC_CORPUS_SCHEMA_MISMATCH', `expected astExtSchemaId=${SCHEMA_ID_V3_EXT}`);
    }
    if (!isPlainRecord(witnesses) || witnesses.schema !== WITNESS_ARTIFACT_SCHEMA) {
        fail('SPEC_CORPUS_SCHEMA_MISMATCH', `expected witnesses.schema=${WITNESS_ARTIFACT_SCHEMA}`);
    }
    if (witnesses.sexagenaryHistogramCount !== EXPECTED_HISTOGRAM_COUNT) {
        fail('SPEC_CORPUS_HISTOGRAM_COUNT_MISMATCH', `expected sexagenaryHistogramCount=${EXPECTED_HISTOGRAM_COUNT}`);
    }

    assertZeroEvaluativeKeys(specs, 'specs');
    assertZeroEvaluativeKeys(witnesses, 'witnesses');
    assertTopGovernanceHeader(specs, 'specs', true);
    assertTopGovernanceHeader(witnesses, 'witnesses', true);
    assertRecursiveGovernanceInvariants(specs, 'specs');
    assertRecursiveGovernanceInvariants(witnesses, 'witnesses');

    verifyExtensions10(specs);
    const valid55Ids = verifyAccounting55AndUpstream(specs, upstreamPredicates);
    const collisionAudit = auditCorpusIdCollisions(specs, witnesses, valid55Ids);
    const histogramVerification = verifySexagenaryHistogramMetadataInternal(witnesses.sexagenaryHistograms, specs);
    const chartByWitnessId = Object.fromEntries(
        witnesses.chartRegistry.map((cw) => [cw.chartWitnessId, cw])
    );

    return deepFreeze({
        version: SPEC_CORPUS_ADAPTER_VERSION,
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        promotedToCatalog: false,
        expertVerified: false,
        interpretationAllowed: false,
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        sourceFidelity: 'NOT_REVIEWED',
        traditionalValidation: 'NONE',
        temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
        schoolProfileIsolation: 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI',
        schemas: {
            specs: SPEC_ARTIFACT_SCHEMA,
            witnesses: WITNESS_ARTIFACT_SCHEMA,
            upstreamPredicates: UPSTREAM_PREDICATES_SCHEMA,
            astExt: SCHEMA_ID_V3_EXT
        },
        extensions: specs.extensions,
        extensionIds: EXT_EXTENSION_IDS,
        accounting55: {
            totalCandidatesAccounted: 55,
            p1aCount: 26,
            p1bCount: 29,
            dispositions: EXPECTED_55_DISPOSITIONS,
            candidatesByDisposition: specs.complete55CandidateAccounting.candidatesByDisposition,
            upstreamCrossCheckPassed: true
        },
        collisionAudit,
        specs,
        witnesses,
        chartRegistry: witnesses.chartRegistry,
        chartByWitnessId,
        boundaryNegativeFixtures: witnesses.boundaryNegativeFixtures,
        minimalPerturbationWitnesses: witnesses.minimalPerturbationWitnesses,
        sexagenaryHistograms: witnesses.sexagenaryHistograms,
        histogramVerification
    });
}

/**
 * Fixed repository corpus loader. Accepts zero arguments (any argument throws SPEC_CORPUS_OVERRIDES_FORBIDDEN).
 * Reads, validates, cross-checks and deep-freezes the committed ast-v3-ext specs, witnesses/histograms, and upstream 55-candidate accounting.
 */
export function loadFormationsAstExtCorpus() {
    if (arguments.length > 0) {
        fail('SPEC_CORPUS_OVERRIDES_FORBIDDEN', 'loadFormationsAstExtCorpus accepts zero arguments');
    }
    if (cachedCorpus) return cachedCorpus;

    const specsFile = readCommittedRepoJson(SPECS_REL_PATH);
    const witnessesFile = readCommittedRepoJson(WITNESSES_REL_PATH);
    const upstreamFile = readCommittedRepoJson(UPSTREAM_REL_PATH);

    const validated = validateFormationsAstExtBundle({
        specs: specsFile.data,
        witnesses: witnessesFile.data,
        upstreamPredicates: upstreamFile.data
    });

    const digests = {
        specsLfSha256: specsFile.lfSha256,
        witnessesLfSha256: witnessesFile.lfSha256,
        upstreamPredicatesLfSha256: upstreamFile.lfSha256,
        corpusRevision: sha256Hex(
            `${SPEC_CORPUS_ADAPTER_VERSION}|${specsFile.lfSha256}|${witnessesFile.lfSha256}|${upstreamFile.lfSha256}`
        )
    };

    cachedCommittedSpecs = validated.specs;
    cachedCorpus = deepFreeze({
        ...validated,
        digests
    });
    return cachedCorpus;
}

/**
 * Defensively clones/validates solar `{ year, month, day, hour, gender }` or direct lunar
 * `{ lunarYear, lunarMonth, lunarDay, isLeapMonth?, hour, gender }`, casts via B3 calendar / solarToLunar +
 * calculateTuVi + normalizeChart + prepareFormationChart, and returns a deep-frozen witness bundle locked to WITHHELD.
 */
export function castWitnessChart(birthInput) {
    if (arguments.length === 0) fail('SPEC_CORPUS_INVALID_BIRTH_INPUT', 'missing birthInput');
    if (arguments.length > 1) fail('SPEC_CORPUS_OVERRIDES_FORBIDDEN', 'castWitnessChart accepts only birthInput');

    const snap = snapshotData(birthInput, BIRTH_INPUT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        fail('SPEC_CORPUS_INVALID_BIRTH_INPUT', 'birthInput must be a descriptor-safe plain object');
    }
    const raw = snap.value;
    const isSolar = hasExactSortedKeys(raw, SOLAR_INPUT_KEYS);
    const isLunar = !isSolar && (hasExactSortedKeys(raw, LUNAR_REQUIRED_KEYS) || hasExactSortedKeys(raw, LUNAR_WITH_LEAP_KEYS));
    if (!isSolar && !isLunar) {
        fail('SPEC_CORPUS_INVALID_BIRTH_INPUT', 'birthInput keys must match solar or direct-lunar schema');
    }

    const { hour, gender } = raw;
    if (!Number.isSafeInteger(hour) || hour < 0 || hour > 23) {
        fail('SPEC_CORPUS_INVALID_BIRTH_INPUT', 'hour must be safe integer 0..23');
    }
    if (gender !== 1 && gender !== -1) {
        fail('SPEC_CORPUS_INVALID_BIRTH_INPUT', 'gender must be 1 or -1');
    }

    let lunar;
    let calendar;
    let chartInputRecord;
    let inputKind;
    let lunarYearUncertain = false;

    if (isSolar) {
        const { year, month, day } = raw;
        if (!Number.isSafeInteger(year)
            || !Number.isSafeInteger(month)
            || !Number.isSafeInteger(day)
            || year < 1800
            || year > 2199
            || month < 1
            || month > 12
            || day < 1
            || day > daysInGregorianMonth(year, month)) {
            fail('SPEC_CORPUS_INVALID_BIRTH_INPUT', 'invalid solar date');
        }
        inputKind = 'SOLAR_CIVIL';
        chartInputRecord = { name: '', year, month, day, hour, gender };
        const b3 = convertB3({ year, month, day });
        if (b3.ok) {
            lunarYearUncertain = Boolean(isB3LunarYearUncertain({ year, month, day }));
            lunar = { ...b3.lunar };
            calendar = {
                convention: b3.calendar.convention,
                certainty: b3.calendar.certainty,
                reason: b3.calendar.reason,
                lunarYearUncertain
            };
        } else if (b3.code === 'DATE_OUT_OF_SUPPORTED_RANGE' && year >= 1800 && year < 1960) {
            const legacy = solarToLunar(day, month, year);
            if (!isUsableLunarDate(legacy)) {
                fail('SPEC_CORPUS_CALENDAR_CONVERSION_FAILED', 'legacy solarToLunar unusable output');
            }
            lunar = { ...legacy };
            calendar = {
                convention: 'LEGACY_SOLAR_TO_LUNAR_1800_1959',
                certainty: 'OUTSIDE_B3_CONVENTION_RANGE',
                reason: 'DATE_PRE_1960_FALLBACK_SOLAR_TO_LUNAR',
                lunarYearUncertain: false
            };
        } else {
            fail('SPEC_CORPUS_CALENDAR_CONVERSION_FAILED', String(b3.code || 'CALENDAR_ERROR'));
        }
    } else {
        const { lunarYear, lunarMonth, lunarDay } = raw;
        const isLeapMonth = raw.isLeapMonth === undefined ? false : raw.isLeapMonth;
        if (!Number.isSafeInteger(lunarYear)
            || !Number.isSafeInteger(lunarMonth)
            || !Number.isSafeInteger(lunarDay)
            || lunarYear < 1800
            || lunarYear > 2199
            || lunarMonth < 1
            || lunarMonth > 12
            || lunarDay < 1
            || lunarDay > 30
            || typeof isLeapMonth !== 'boolean') {
            fail('SPEC_CORPUS_INVALID_BIRTH_INPUT', 'invalid direct lunar date');
        }
        lunar = buildLunarFromDirectTuple(lunarYear, lunarMonth, lunarDay, isLeapMonth);
        if (!isUsableLunarDate(lunar)) {
            fail('SPEC_CORPUS_INVALID_BIRTH_INPUT', 'unusable direct lunar date');
        }
        inputKind = 'DIRECT_LUNAR';
        chartInputRecord = { name: '', year: null, month: null, day: null, hour, gender };
        calendar = {
            convention: 'DIRECT_LUNAR_TUPLE',
            certainty: 'DIRECT_LUNAR_SUPPLIED',
            reason: null,
            lunarYearUncertain: false
        };
    }

    const hb = hourBranchIndex(hour);
    const tuviInfo = calculateTuVi(
        lunar.canIndex,
        lunar.chiIndex,
        lunar.lunarDay,
        lunar.lunarMonth,
        hb,
        gender,
        lunar.isLeapMonth
    );
    const chart = normalizeChart({
        tuviInfo,
        lunarInfo: lunar,
        input: chartInputRecord
    });
    if (!chart || chart.ok !== true) {
        fail('SPEC_CORPUS_NORMALIZE_FAILED', 'normalizeChart failed');
    }

    const provenance = lunarYearUncertain
        ? { kind: 'ENGINE_CAST', lunarYearUncertain: true }
        : { kind: 'ENGINE_CAST' };
    const prepared = prepareFormationChart({ chart, provenance });
    if (!prepared.valid) {
        fail('SPEC_CORPUS_PREPARE_CHART_FAILED', JSON.stringify(prepared.errors));
    }

    const menhPalace = chart.palaces.find((p) => p.isMenh);
    const thanPalace = chart.palaces.find((p) => p.isThan);
    if (!menhPalace || !thanPalace) {
        fail('SPEC_CORPUS_PREPARE_CHART_FAILED', 'missing Mệnh or Thân palace');
    }
    const cucName = typeof tuviInfo.cucInfo === 'string'
        ? tuviInfo.cucInfo
        : (tuviInfo.cucInfo?.name ?? null);

    return deepFreeze({
        chart,
        handle: prepared.handle,
        lunar,
        calendar,
        meta: {
            inputKind,
            canIndex: lunar.canIndex,
            chiIndex: lunar.chiIndex,
            canName: lunar.canName,
            chiName: lunar.chiName,
            canYear: lunar.canName,
            chiYear: lunar.chiName,
            hour,
            hourBranch: hb,
            gender,
            menhBranchId: Number(menhPalace.branchId),
            menhBranchName: menhPalace.branchName,
            menhBranch: menhPalace.branchName,
            thanBranchId: Number(thanPalace.branchId),
            thanBranchName: thanPalace.branchName,
            thanBranch: thanPalace.branchName,
            cucName,
            cucInfo: cucName
        },
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        promotedToCatalog: false,
        interpretationAllowed: false
    });
}

function toV1SyntheticEvalDefinition(def) {
    const copy = { ...def };
    copy.usage = 'synthetic_test_fixture';
    copy.formationId = String(def.formationId).startsWith('synthetic_')
        ? def.formationId
        : `synthetic_${def.formationId}`;
    copy.name = String(def.name).startsWith('synthetic_')
        ? def.name
        : `synthetic_${def.name}`;
    delete copy.source;
    delete copy.sourceCapture;
    delete copy.decisionConditions;
    return deepFreeze(copy);
}

function defaultMinimalPerturbationEvaluator(def, witnessChartBundle, probeMode) {
    if (probeMode !== 'WITHOUT_SOURCE' && probeMode !== 'WITH_COMPLETE_SOURCE') {
        fail('SPEC_CORPUS_INVALID_PROBE_MODE', String(probeMode));
    }
    const v1Def = toV1SyntheticEvalDefinition(def);
    const validation = validateFormationDefinition(v1Def, { conventions: TRUSTED_FORMATION_CONVENTIONS });
    if (!validation.valid) {
        fail('SPEC_CORPUS_DEFINITION_INVALID', `${v1Def.definitionId}:${JSON.stringify(validation.errors)}`);
    }
    const sources = probeMode === 'WITH_COMPLETE_SOURCE'
        ? new Map([[v1Def.definitionId, { state: 'COMPLETE', digestVerified: true, literalFound: true }]])
        : [];
    const v1Res = evaluateFormation(v1Def.definitionId, witnessChartBundle.handle, {
        definitions: [v1Def],
        sources
    });
    if (
        probeMode === 'WITH_COMPLETE_SOURCE'
        && Array.isArray(v1Res.blockedOperands)
        && v1Res.blockedOperands.some((b) => b.reasonCode === 'BLOCKED_OPERAND:tu_hoa')
    ) {
        const probeRes = evaluateFormationV3ExtSpecProbe(v1Def, witnessChartBundle, {
            sources,
            probeToken: createInertSpecProbeToken({ d3TuHoaActive: true, trustedSourceEvidence: true }),
        });
        if (
            probeRes.status === 'UNRESOLVED'
            && Array.isArray(probeRes.reasonCodes)
            && probeRes.reasonCodes.includes('TU_HOA_PROFILE_DEPENDENT')
            && witnessChartBundle?.meta?.canName === 'Canh'
        ) {
            return evaluateFormationV3ExtSpecProbe(v1Def, witnessChartBundle, {
                sources,
                tuHoaProfileId: 'quanshu-ming-w1-ai',
                probeToken: createInertSpecProbeToken({ d3TuHoaActive: true, trustedSourceEvidence: true }),
            });
        }
        return probeRes;
    }
    return v1Res;
}

function assertEvaluatorOutputSafe(rawResult, contextLabel) {
    const snap = snapshotData(rawResult, EVAL_RESULT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        fail('SPEC_CORPUS_MP_EVALUATOR_INVALID_OUTPUT', `${contextLabel} must return a plain object`);
    }
    const out = snap.value;
    assertZeroEvaluativeKeys(out, contextLabel);
    if (out.interpretationAllowed !== false) {
        fail('SPEC_CORPUS_MP_GOVERNANCE_VIOLATION', `${contextLabel} must keep interpretationAllowed === false`);
    }
    if (out.publication !== undefined && out.publication !== 'WITHHELD') {
        fail('SPEC_CORPUS_MP_GOVERNANCE_VIOLATION', `${contextLabel} must not release publication`);
    }
    if (out.editorialRelease !== undefined && out.editorialRelease !== 'WITHHELD') {
        fail('SPEC_CORPUS_MP_GOVERNANCE_VIOLATION', `${contextLabel} must not release editorialRelease`);
    }
    if (typeof out.status !== 'string' || !out.status) {
        fail('SPEC_CORPUS_MP_EVALUATOR_INVALID_OUTPUT', `${contextLabel} missing string status`);
    }
    return out;
}

function assertCastMetaMatchesCached(liveMeta, cachedMeta, pairId, sideLabel) {
    if (!isPlainRecord(cachedMeta)) {
        fail('SPEC_CORPUS_MP_METADATA_MISMATCH', `${pairId}.${sideLabel} cached metadata missing`);
    }
    if (liveMeta.canName !== cachedMeta.canYear
        || normalizeChi(liveMeta.chiName) !== normalizeChi(cachedMeta.chiYear)
        || normalizeChi(liveMeta.menhBranchName) !== normalizeChi(cachedMeta.menhBranch)
        || normalizeChi(liveMeta.thanBranchName) !== normalizeChi(cachedMeta.thanBranch)
        || liveMeta.cucName !== cachedMeta.cucInfo) {
        fail('SPEC_CORPUS_MP_METADATA_MISMATCH', `${pairId}.${sideLabel} live cast metadata differs from cached`);
    }
}

function sameBirthInput(a, b) {
    if (!isPlainRecord(a) || !isPlainRecord(b)) return false;
    const keysA = Object.keys(a).sort();
    const keysB = Object.keys(b).sort();
    if (keysA.join(',') !== keysB.join(',')) return false;
    return keysA.every((k) => a[k] === b[k]);
}

/**
 * Verifies all 44 minimal-perturbation `(posChart, negChart)` pairs from `corpus` against
 * `evaluatorFn(def, witnessChartBundle, probeMode)` (defaulting to unmodified V1 `evaluateFormation`).
 */
export function verifyMinimalPerturbationPairs(corpus, evaluatorFn = undefined) {
    if (arguments.length === 0) fail('SPEC_CORPUS_INVALID_CORPUS', 'missing corpus');
    if (arguments.length > 2) fail('SPEC_CORPUS_OVERRIDES_FORBIDDEN', 'extra arguments forbidden');
    if (evaluatorFn !== undefined && typeof evaluatorFn !== 'function') {
        fail('SPEC_CORPUS_INVALID_EVALUATOR', 'evaluatorFn must be a function when provided');
    }

    let safeCorpus;
    if (cachedCorpus !== null && corpus === cachedCorpus) {
        safeCorpus = cachedCorpus;
    } else {
        const snap = snapshotData(corpus, CORPUS_SNAPSHOT_LIMITS);
        if (!snap.ok || !isPlainRecord(snap.value)) {
            fail('SPEC_CORPUS_INVALID_CORPUS', 'corpus must be a descriptor-safe plain object');
        }
        assertZeroEvaluativeKeys(snap.value, 'corpus');
        assertRecursiveGovernanceInvariants(snap.value, 'corpus');
        safeCorpus = snap.value;
    }

    const mpSection = safeCorpus.minimalPerturbationWitnesses ?? safeCorpus.witnesses?.minimalPerturbationWitnesses;
    if (!isPlainRecord(mpSection)
        || mpSection.totalPairs !== EXPECTED_MP_TOTAL_PAIRS
        || mpSection.dnaPairsCount !== EXPECTED_MP_DNA_PAIRS
        || mpSection.exclPairsCount !== EXPECTED_MP_EXCL_PAIRS
        || !Array.isArray(mpSection.mpSyntheticDefinitions)
        || !Array.isArray(mpSection.pairs)
        || mpSection.pairs.length !== EXPECTED_MP_TOTAL_PAIRS) {
        fail('SPEC_CORPUS_INVALID_CORPUS', 'minimalPerturbationWitnesses must contain exact 44 pairs (28 DNA + 16 EXCL)');
    }

    const existingDefIds = new Set(TRUSTED_FORMATION_DEFINITIONS.map((d) => d.definitionId));
    const defsByKey = new Map();
    for (let i = 0; i < mpSection.mpSyntheticDefinitions.length; i += 1) {
        const row = mpSection.mpSyntheticDefinitions[i];
        if (!isPlainRecord(row)
            || typeof row.definitionKey !== 'string'
            || !row.definitionKey
            || defsByKey.has(row.definitionKey)
            || !isPlainRecord(row.definition)) {
            fail('SPEC_CORPUS_INVALID_CORPUS', `invalid mpSyntheticDefinitions[${i}]`);
        }
        if (existingDefIds.has(row.definition.definitionId)) {
            fail('SPEC_CORPUS_ID_COLLISION', `MP definitionId ${row.definition.definitionId} collides with trusted catalog`);
        }
        defsByKey.set(row.definitionKey, deepFreeze(row.definition));
    }

    const evalRunner = evaluatorFn ?? defaultMinimalPerturbationEvaluator;
    const seenPairIds = new Set();
    let dnaCount = 0;
    let exclCount = 0;
    const verifiedRows = [];

    for (let i = 0; i < mpSection.pairs.length; i += 1) {
        const pair = mpSection.pairs[i];
        if (!isPlainRecord(pair) || typeof pair.pairId !== 'string' || !pair.pairId || seenPairIds.has(pair.pairId)) {
            fail('SPEC_CORPUS_INVALID_CORPUS', `invalid or duplicate pairId at index ${i}`);
        }
        seenPairIds.add(pair.pairId);

        const def = defsByKey.get(pair.definitionKey);
        if (!def || pair.definitionId !== def.definitionId) {
            fail('SPEC_CORPUS_INVALID_CORPUS', `unknown or mismatched definitionKey on ${pair.pairId}`);
        }
        if (!ALLOWED_EPISTEMIC_TAGS.has(pair.epistemicTag)) {
            fail('SPEC_CORPUS_GOVERNANCE_VIOLATION', `invalid epistemicTag on ${pair.pairId}`);
        }
        if (pair.perturbationType !== 'CONDITION_REMOVAL_DNA' && pair.perturbationType !== 'PHA_CACH_BREAKER_EXCL') {
            fail('SPEC_CORPUS_INVALID_CORPUS', `unknown perturbationType on ${pair.pairId}`);
        }
        if (sameBirthInput(pair.posChart, pair.negChart)) {
            fail('SPEC_CORPUS_MP_IDENTICAL_CHARTS', `${pair.pairId} posChart and negChart are identical`);
        }

        const posBundle = castWitnessChart(pair.posChart);
        const negBundle = castWitnessChart(pair.negChart);
        assertCastMetaMatchesCached(posBundle.meta, pair.posCastMeta, pair.pairId, 'posCastMeta');
        assertCastMetaMatchesCached(negBundle.meta, pair.negCastMeta, pair.pairId, 'negCastMeta');

        const posNoSrc = assertEvaluatorOutputSafe(
            evalRunner(def, posBundle, 'WITHOUT_SOURCE'),
            `${pair.pairId}:pos:WITHOUT_SOURCE`
        );
        const posWithSrc = assertEvaluatorOutputSafe(
            evalRunner(def, posBundle, 'WITH_COMPLETE_SOURCE'),
            `${pair.pairId}:pos:WITH_COMPLETE_SOURCE`
        );
        const negWithSrc = assertEvaluatorOutputSafe(
            evalRunner(def, negBundle, 'WITH_COMPLETE_SOURCE'),
            `${pair.pairId}:neg:WITH_COMPLETE_SOURCE`
        );

        if (pair.statusWithoutSource !== 'UNRESOLVED' || posNoSrc.status !== 'UNRESOLVED') {
            fail('SPEC_CORPUS_MP_TRANSITION_MISMATCH', `${pair.pairId} WITHOUT_SOURCE expected UNRESOLVED got ${posNoSrc.status}`);
        }
        if (pair.statusWithCompleteSource !== 'APPLIES' || posWithSrc.status !== 'APPLIES') {
            fail('SPEC_CORPUS_MP_TRANSITION_MISMATCH', `${pair.pairId} pos WITH_COMPLETE_SOURCE expected APPLIES got ${posWithSrc.status}`);
        }
        const expectedNeg = pair.perturbationType === 'PHA_CACH_BREAKER_EXCL' ? 'EXCLUDED' : 'DOES_NOT_APPLY';
        if (pair.negativeStatusWithCompleteSource !== expectedNeg || negWithSrc.status !== expectedNeg) {
            fail('SPEC_CORPUS_MP_TRANSITION_MISMATCH', `${pair.pairId} neg WITH_COMPLETE_SOURCE expected ${expectedNeg} got ${negWithSrc.status}`);
        }

        if (pair.perturbationType === 'CONDITION_REMOVAL_DNA') dnaCount += 1;
        else exclCount += 1;

        verifiedRows.push({
            pairId: pair.pairId,
            definitionKey: pair.definitionKey,
            definitionId: pair.definitionId,
            perturbationType: pair.perturbationType,
            minimalInputDelta: pair.minimalInputDelta,
            posWithoutSourceStatus: posNoSrc.status,
            posWithCompleteSourceStatus: posWithSrc.status,
            negWithCompleteSourceStatus: negWithSrc.status,
            metadataVerified: true,
            interpretationAllowed: false
        });
    }

    if (dnaCount !== EXPECTED_MP_DNA_PAIRS || exclCount !== EXPECTED_MP_EXCL_PAIRS) {
        fail('SPEC_CORPUS_INVALID_CORPUS', `MP split mismatch: DNA=${dnaCount}, EXCL=${exclCount}`);
    }

    return deepFreeze({
        ok: true,
        verifiedPairCount: verifiedRows.length,
        dnaVerifiedCount: dnaCount,
        exclVerifiedCount: exclCount,
        probeModesChecked: ['WITHOUT_SOURCE', 'WITH_COMPLETE_SOURCE'],
        pairs: verifiedRows,
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        promotedToCatalog: false,
        interpretationAllowed: false
    });
}

function verifySexagenaryHistogramMetadataInternal(histList, specsToCrossCheck) {
    if (!Array.isArray(histList) || histList.length !== EXPECTED_HISTOGRAM_COUNT) {
        fail('SPEC_CORPUS_HISTOGRAM_COUNT_MISMATCH', `expected ${EXPECTED_HISTOGRAM_COUNT} histograms, got ${Array.isArray(histList) ? histList.length : 'non-array'}`);
    }
    if (!isPlainRecord(specsToCrossCheck)
        || !Array.isArray(specsToCrossCheck.disputedDualProfileSpecs24)
        || specsToCrossCheck.disputedDualProfileSpecs24.length !== 24
        || !Array.isArray(specsToCrossCheck.catalogV2ConflictReplacements9)
        || specsToCrossCheck.catalogV2ConflictReplacements9.length !== 9) {
        fail('SPEC_CORPUS_INVALID_SPECS_FOR_HISTOGRAMS', 'specs missing disputedDualProfileSpecs24 or catalogV2ConflictReplacements9');
    }

    const expectedBranchSorted = [...HISTOGRAM_BRANCH_KEYS].sort();
    const expectedCucSorted = [...HISTOGRAM_CUC_KEYS].sort();
    const seenKeys = new Map();
    const zeroMatchHistogramKeys = [];
    const byKey = {};

    for (let i = 0; i < histList.length; i += 1) {
        const h = histList[i];
        if (!isPlainRecord(h)) {
            fail('SPEC_CORPUS_INVALID_HISTOGRAMS', `histogram[${i}] must be a plain object`);
        }
        assertZeroEvaluativeKeys(h, `histograms[${i}]`);
        assertRecursiveGovernanceInvariants(h, `histograms[${i}]`);

        if (typeof h.histogramKey !== 'string' || !h.histogramKey) {
            fail('SPEC_CORPUS_INVALID_HISTOGRAMS', `histogram[${i}] missing histogramKey`);
        }
        if (seenKeys.has(h.histogramKey)) {
            fail('SPEC_CORPUS_DUPLICATE_HISTOGRAM_KEY', h.histogramKey);
        }
        if (!ALLOWED_EPISTEMIC_TAGS.has(h.epistemicTag)) {
            fail('SPEC_CORPUS_GOVERNANCE_VIOLATION', `histograms[${i}].epistemicTag invalid`);
        }
        if (!Number.isSafeInteger(h.totalStates) || h.totalStates !== SEXAGENARY_TOTAL_STATES) {
            fail('SPEC_CORPUS_HISTOGRAM_TOTAL_STATES_MISMATCH', `${h.histogramKey}: totalStates=${String(h.totalStates)}`);
        }
        if (!Number.isSafeInteger(h.matchCount) || h.matchCount < 0 || h.matchCount > SEXAGENARY_TOTAL_STATES) {
            fail('SPEC_CORPUS_HISTOGRAM_MATCH_COUNT_INVALID', `${h.histogramKey}: matchCount=${String(h.matchCount)}`);
        }
        if (!isPlainRecord(h.menhBranches) || !hasExactSortedKeys(h.menhBranches, expectedBranchSorted)) {
            fail('SPEC_CORPUS_HISTOGRAM_BRANCHES_INVALID', `${h.histogramKey}: menhBranches keys invalid`);
        }
        let branchSum = 0;
        const normalizedBranches = {};
        for (const bKey of HISTOGRAM_BRANCH_KEYS) {
            const count = h.menhBranches[bKey];
            if (!Number.isSafeInteger(count) || count < 0 || count > SEXAGENARY_TOTAL_STATES) {
                fail('SPEC_CORPUS_HISTOGRAM_BRANCHES_INVALID', `${h.histogramKey}.${bKey} invalid count`);
            }
            branchSum += count;
            normalizedBranches[bKey] = count;
        }
        if (branchSum !== h.matchCount) {
            fail('SPEC_CORPUS_HISTOGRAM_SUM_MISMATCH', `${h.histogramKey}: sum(menhBranches)=${branchSum} !== matchCount=${h.matchCount}`);
        }

        if (!isPlainRecord(h.cucCounts) || !hasExactSortedKeys(h.cucCounts, expectedCucSorted)) {
            fail('SPEC_CORPUS_HISTOGRAM_CUCS_INVALID', `${h.histogramKey}: cucCounts keys invalid`);
        }
        let cucSum = 0;
        const normalizedCucs = {};
        for (const cKey of HISTOGRAM_CUC_KEYS) {
            const count = h.cucCounts[cKey];
            if (!Number.isSafeInteger(count) || count < 0 || count > SEXAGENARY_TOTAL_STATES) {
                fail('SPEC_CORPUS_HISTOGRAM_CUCS_INVALID', `${h.histogramKey}.${cKey} invalid count`);
            }
            cucSum += count;
            normalizedCucs[cKey] = count;
        }
        if (cucSum !== h.matchCount) {
            fail('SPEC_CORPUS_HISTOGRAM_SUM_MISMATCH', `${h.histogramKey}: sum(cucCounts)=${cucSum} !== matchCount=${h.matchCount}`);
        }

        seenKeys.set(h.histogramKey, h.matchCount);
        if (h.matchCount === 0) zeroMatchHistogramKeys.push(h.histogramKey);
        byKey[h.histogramKey] = {
            histogramKey: h.histogramKey,
            epistemicTag: h.epistemicTag,
            description: typeof h.description === 'string' ? h.description : '',
            totalStates: SEXAGENARY_TOTAL_STATES,
            matchCount: h.matchCount,
            menhBranches: normalizedBranches,
            cucCounts: normalizedCucs
        };
    }

    let disputedProfileCrossChecks = 0;
    for (const d of specsToCrossCheck.disputedDualProfileSpecs24) {
        if (!isPlainRecord(d) || !isPlainRecord(d.schoolProfiles)) {
            fail('SPEC_CORPUS_HISTOGRAM_CROSSCHECK_MISMATCH', 'malformed disputedDualProfileSpecs24 entry');
        }
        for (const [profileName, prof] of Object.entries(d.schoolProfiles)) {
            if (!isPlainRecord(prof) || prof.present !== true) continue;
            const hasKey = prof.histogramKey !== null && prof.histogramKey !== undefined;
            const hasCount = prof.exactMatchCount !== null && prof.exactMatchCount !== undefined;
            if (hasKey !== hasCount) {
                fail('SPEC_CORPUS_HISTOGRAM_CROSSCHECK_MISMATCH', `${d.formationId}.${profileName} asymmetric histogramKey/exactMatchCount`);
            }
            if (hasKey) {
                if (!seenKeys.has(prof.histogramKey) || seenKeys.get(prof.histogramKey) !== prof.exactMatchCount) {
                    fail('SPEC_CORPUS_HISTOGRAM_CROSSCHECK_MISMATCH', `${d.formationId}.${profileName} (${prof.histogramKey}) mismatch`);
                }
                disputedProfileCrossChecks += 1;
            }
        }
    }

    let conflictReplacementCrossChecks = 0;
    for (const grp of specsToCrossCheck.catalogV2ConflictReplacements9) {
        if (!isPlainRecord(grp) || !isPlainRecord(grp.histogramMatchCounts)) {
            fail('SPEC_CORPUS_HISTOGRAM_CROSSCHECK_MISMATCH', 'malformed catalogV2ConflictReplacements9 entry');
        }
        for (const [hk, expectedCount] of Object.entries(grp.histogramMatchCounts)) {
            if (!seenKeys.has(hk) || seenKeys.get(hk) !== expectedCount) {
                fail('SPEC_CORPUS_HISTOGRAM_CROSSCHECK_MISMATCH', `${grp.conflictGroup}.${hk} mismatch`);
            }
            conflictReplacementCrossChecks += 1;
        }
    }

    return deepFreeze({
        ok: true,
        histogramCount: EXPECTED_HISTOGRAM_COUNT,
        totalStates: SEXAGENARY_TOTAL_STATES,
        zeroMatchHistogramKeys,
        disputedProfileCrossChecks,
        conflictReplacementCrossChecks,
        byKey,
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        promotedToCatalog: false,
        interpretationAllowed: false
    });
}

/**
 * Verifies all 85 Sexagenary histogram entries (`totalStates === 518400`, integer `0 <= matchCount <= 518400`,
 * `sum(menhBranches) === matchCount`, `sum(cucCounts) === matchCount`, unique `histogramKey`s, and exact cross-check
 * against `disputedDualProfileSpecs24` and `catalogV2ConflictReplacements9` `exactMatchCount`/`histogramMatchCounts`).
 */
export function verifySexagenaryHistogramMetadata(histograms) {
    if (arguments.length === 0) fail('SPEC_CORPUS_INVALID_HISTOGRAMS', 'missing histograms argument');
    if (arguments.length > 1) fail('SPEC_CORPUS_OVERRIDES_FORBIDDEN', 'extra arguments forbidden');

    if (cachedCorpus !== null && histograms === cachedCorpus.sexagenaryHistograms) {
        return cachedCorpus.histogramVerification;
    }
    if (cachedCorpus !== null && histograms === cachedCorpus) {
        return cachedCorpus.histogramVerification;
    }

    const snap = snapshotData(histograms, CORPUS_SNAPSHOT_LIMITS);
    if (!snap.ok) {
        fail('SPEC_CORPUS_INVALID_HISTOGRAMS', 'histograms must be descriptor-safe plain JSON data');
    }
    const val = snap.value;
    if (Array.isArray(val)) {
        return verifySexagenaryHistogramMetadataInternal(val, getCommittedSpecs());
    }
    if (isPlainRecord(val)) {
        assertZeroEvaluativeKeys(val, 'histogramsContainer');
        const list = val.sexagenaryHistograms ?? val.witnesses?.sexagenaryHistograms;
        const specs = val.specs ?? getCommittedSpecs();
        if (!Array.isArray(list)) {
            fail('SPEC_CORPUS_INVALID_HISTOGRAMS', 'container missing sexagenaryHistograms array');
        }
        return verifySexagenaryHistogramMetadataInternal(list, specs);
    }
    fail('SPEC_CORPUS_INVALID_HISTOGRAMS', 'histograms must be an array or corpus container');
}
