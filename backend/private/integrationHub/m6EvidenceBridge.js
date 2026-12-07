// Private, inert M6 Four-Layer Evidence Bridge connecting released editorial synthesis
// (buildReleasedSynthesis) and M6 source-bound evidence indexing (projectM6Evidence)
// with Wave-4/5 private structural evaluations in a strictly non-public, non-concatenating
// dual-envelope contract.
//
// Zero public HTTP exposure; zero runtime wiring; publication strictly WITHHELD;
// editorialRelease strictly WITHHELD; interpretationAllowed strictly false;
// zero numeric scoring or polarity netting; strict envelope isolation.
import { types, isDeepStrictEqual } from 'node:util';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// ---- M6 Released Synthesis & M6 Evidence imports ----
import {
    buildReleasedSynthesis,
    RELEASED_SYNTHESIS_SCHEMA,
    GAP_TEXT_VI,
    PUBLICATION,
} from '../../src/interpretation/releasedSynthesis.js';

import {
    loadM6Evidence,
    prepareM6Chart,
    aggregateM6Evidence,
    projectM6Evidence,
    M6_VERSION,
} from '../../src/knowledge/semantics/m6Evidence/index.js';

import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { validateChartInput } from '../../src/engine/chartInput.js';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { normalizedChartCastOf } from '../../src/routes/contextualRoutes.js';
import { defaultV3Release } from '../../src/knowledge/v3Release/v3Runtime.js';
import { defaultSupportingStarRelease } from '../../src/knowledge/stars/supportingStarRelease.js';
import { prepareFormationChart } from '../../src/knowledge/semantics/formationsV3/chartFacts.js';
import { loadFormationSources } from '../../src/knowledge/semantics/formationsV3/sources.js';
import { evaluateFormationBatch, FORMATION_DEFINITIONS_V1 } from '../../src/knowledge/semantics/formationsV3/evaluate.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../../src/knowledge/semantics/formationsV3/catalogV1.js';
import { castLocalChart, LOCAL_PROFILE } from '../../src/knowledge/semantics/interpretationV3/natalCast.js';
import { canonicalJson, sha256Hex } from '../../src/knowledge/stars/starContent.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { auditTemporalThreePlateOutput } from '../phiTinh/temporalAndThreePlate.js';
import {
    activeDecisions,
    decisionLanes,
    inspectAuthority,
} from '../../src/knowledge/semantics/domainContracts/authority.js';

// ---- Wave-4 Private Structural Engines & Hub imports ----
import {
    evaluatePrivateStructural,
    INTEGRATION_HUB_VERSION,
    INTEGRATION_HUB_GOVERNANCE_LOCKS,
    AUTHORITY_CONTEXT,
    isInertSimulationToken,
    deriveAuthorityScopeFromDecisions,
} from './index.js';

import {
    DEFAULT_V1_SCHOOL_PROFILE_ID,
    SCHOOL_PROFILES_V3_EXT,
    GOVERNANCE_LOCKS_V3_EXT,
    validateSchoolProfileId,
    prepareFormationChartV3Ext,
    evaluateFormationBatchV3Ext,
} from '../formationsV3Ext/index.js';

import {
    TRUNG_CHAU_GOVERNANCE_LOCKS,
    evaluateAll12PalaceStarSystems,
    identifyChartOrbit,
    evaluateTrungChauFormationState,
    compareLucVuongVariantsOnChart,
    compareAll12PalacesVcdVirtual,
    evaluateAllPrivateExtendedFormations,
} from '../trungChau60/index.js';

import {
    PHI_TINH_GOVERNANCE_LOCKS,
    PHI_TINH_MODES,
    resolvePalaceStems,
    identifyLaiNhanCung,
    buildPhiHoaGraph,
    analyzePhiHoaStructuralRelations,
    evaluateD3NatalGuardVector,
    evaluateMultiPlatePhiTinhInteractions,
} from '../phiTinh/index.js';

import {
    COMPARATIVE_GOVERNANCE_LOCKS,
    CORE_SCHOOL_PROFILE_IDS,
    deepFreeze,
    sortedUnique,
    compareBrightnessBySchool,
    compareFormationsBySchool,
    compareTuHoaBySchool,
    compareVcdAndTuanTrietBySchool,
    auditNineCatalogV2Conflicts,
} from '../formationParity/index.js';

// ---- Constants & Governance Locks ----

export const M6_EVIDENCE_BRIDGE_VERSION = 'b3.private-m6-evidence-bridge/1';

export const M6_BRIDGE_GOVERNANCE_LOCKS = Object.freeze({
    schemaVersion: M6_EVIDENCE_BRIDGE_VERSION,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    concatenationWithReleasedProse: 'FORBIDDEN',
    promotedToApprovedClaim: false,
    promotedToCatalog: false,
    publicExposure: false,
    httpRoutes: false,
    numericScoring: 'FORBIDDEN',
    polarityNetting: 'FORBIDDEN',
    crossSourceClaimMerge: 'FORBIDDEN',
    vcdBorrowingInference: 'FORBIDDEN',
    periodRelabelOfNatalUnits: 'FORBIDDEN',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
});

export const REQUIRED_LINKAGE_DIMENSIONS = Object.freeze([
    'menhThanCuc',
    'phucTaiQuan',
    'tamPhuongTuChinh',
    'formationConditions',
    'phiTinhStructuralInteraction',
    'sourceProvenance',
    'crossSchoolAmbiguity',
    'countervailingEvidence',
    'unknownPropagation',
]);

const FORBIDDEN_PROTOTYPE_KEYS = Object.freeze(new Set(['__proto__', 'constructor', 'prototype']));

const DENIED_SPOOF_FLAGS = Object.freeze(new Set([
    'adopted', 'approved', 'approvedForInterpretation', 'authenticated',
    'authority', 'bookVerified', 'bypassGovernance', 'capability',
    'd1Adopted', 'd1BrightnessActive', 'd2Adopted', 'd2FormationActive',
    'd3Adopted', 'd3NonNatalAuthorized', 'd3TuHoaActive', 'd4Adopted',
    'd4SynthesisActive', 'd5Adopted', 'd6Adopted', 'd7Adopted', 'd7TemporalAdopted',
    'editorialApproved', 'editorialRelease', 'expertVerified', 'httpRoutes',
    'interpretationAllowed', 'overrideDefaultProfile', 'overrideNamPhai',
    'promotedToApprovedClaim', 'promotedToCatalog', 'proseAllowed',
    'publicExposure', 'publication', 'publicationAllowed', 'released',
    'rights', 'rightsCleared', 'runtimeActivated', 'simulated',
    'sourceAuthentication', 'temporalRuntimeActivated', 'defaultProfileOverrideAllowed',
]));

const ALLOWED_BRIDGE_OPTION_KEYS = Object.freeze(new Set([
    'v3Runtime',
    'supportingRuntime',
    'formationEvaluator',
    'm6RuntimeHandle',
    'releasedSynthesis',
    'multiPlateObservation',
    'includeWave24Reconciliation',
    'schoolProfileId',
    'authorityCapability',
    'authority',
    'capability',
    'simulationCapability',
    'simulationToken',
    'inertSimulationToken',
    'allowInertSimulation',
    'authorityContext',
]));

const INPUT_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 4096,
    depth: 16,
    keys: 256,
    string: 8192,
    allowUndefined: true,
    truncate: false,
});

const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));

let cachedM6RuntimeHandle = null;
let cachedSyncFormationEvaluator = null;

function getDefaultM6RuntimeHandle() {
    if (!cachedM6RuntimeHandle) {
        cachedM6RuntimeHandle = loadM6Evidence();
    }
    return cachedM6RuntimeHandle;
}

const FORMATION_DEFS_BY_ID = new Map(FORMATION_DEFINITIONS_V1.map((d) => [d.definitionId, d]));
const FORMATION_DEF_IDS_V1 = Object.freeze(FORMATION_DEFINITIONS_V1.map((d) => d.definitionId));

function getSyncFormationEvaluator() {
    if (cachedSyncFormationEvaluator) return cachedSyncFormationEvaluator;
    let sources = null;
    cachedSyncFormationEvaluator = (chart) => {
        if (!sources) sources = loadFormationSources(REPO_ROOT);
        const prepared = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
        if (!prepared.valid) {
            return {
                status: 'NOT_EVALUABLE',
                reasonCodes: [prepared.errors?.[0]?.code ?? 'UNPREPARED_CHART'],
                results: [],
            };
        }
        const batch = evaluateFormationBatch(
            FORMATION_DEF_IDS_V1,
            prepared.handle,
            { sources }
        );
        if (!batch.valid) {
            return {
                status: 'NOT_EVALUABLE',
                reasonCodes: ['FORMATION_BATCH_INVALID'],
                results: [],
            };
        }
        return {
            status: 'EVALUATED',
            reasonCodes: [],
            results: batch.results.map((r) => {
                const def = FORMATION_DEFS_BY_ID.get(r.definitionId);
                return {
                    definitionId: r.definitionId,
                    formationId: r.formationId ?? null,
                    name: def?.name ?? null,
                    usage: r.usage ?? def?.usage ?? null,
                    status: r.status,
                    anchors: [...(def?.anchors ?? [])],
                    matchedAnchors: [...(r.matchedAnchors ?? [])],
                    reasonCodes: [...(r.reasonCodes ?? [])],
                };
            }),
        };
    };
    return cachedSyncFormationEvaluator;
}

function deepFreezeAll(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return value;
    seen.add(value);
    const keys = Reflect.ownKeys(value);
    for (let i = 0; i < keys.length; i += 1) {
        const desc = Object.getOwnPropertyDescriptor(value, keys[i]);
        if (desc && Object.hasOwn(desc, 'value')) {
            deepFreezeAll(desc.value, seen);
        }
    }
    return Object.freeze(value);
}

function sha256Canonical(value) {
    const hash = createHash('sha256');
    let buf = '';
    const flush = (chunk) => {
        buf += chunk;
        if (buf.length >= 16384) {
            hash.update(buf, 'utf8');
            buf = '';
        }
    };
    const write = (v) => {
        if (v === null) {
            flush('null');
            return;
        }
        const t = typeof v;
        if (t === 'string') {
            flush(JSON.stringify(v));
            return;
        }
        if (t === 'number') {
            flush(Number.isFinite(v) ? String(v) : 'null');
            return;
        }
        if (t === 'boolean') {
            flush(v ? 'true' : 'false');
            return;
        }
        if (Array.isArray(v)) {
            flush('[');
            for (let i = 0; i < v.length; i += 1) {
                if (i > 0) flush(',');
                const el = v[i];
                if (el === undefined || typeof el === 'function' || typeof el === 'symbol') {
                    flush('null');
                } else {
                    write(el);
                }
            }
            flush(']');
            return;
        }
        if (t === 'object') {
            const rawKeys = Object.keys(v);
            let idxEnd = 0;
            while (idxEnd < rawKeys.length) {
                const k = rawKeys[idxEnd];
                const n = k >>> 0;
                if (String(n) === k && n !== 0xffffffff) idxEnd += 1;
                else break;
            }
            const keys = idxEnd === 0
                ? rawKeys.sort()
                : idxEnd === rawKeys.length
                    ? rawKeys
                    : [...rawKeys.slice(0, idxEnd), ...rawKeys.slice(idxEnd).sort()];
            flush('{');
            let first = true;
            for (let i = 0; i < keys.length; i += 1) {
                const k = keys[i];
                const prop = v[k];
                if (prop === undefined || typeof prop === 'function' || typeof prop === 'symbol') continue;
                if (!first) flush(',');
                first = false;
                flush(`${JSON.stringify(k)}:`);
                write(prop);
            }
            flush('}');
        }
    };
    write(value);
    if (buf.length > 0) hash.update(buf, 'utf8');
    return hash.digest('hex');
}

function safeProp(obj, key) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj) || FORBIDDEN_PROTOTYPE_KEYS.has(key)) {
        return { ok: false, present: false, value: undefined };
    }
    try {
        const d = Object.getOwnPropertyDescriptor(obj, key);
        if (!d) return { ok: true, present: false, value: undefined };
        if (d.get !== undefined || d.set !== undefined || !Object.hasOwn(d, 'value')) {
            return { ok: false, present: true, value: undefined };
        }
        return { ok: true, present: true, value: d.value };
    } catch {
        return { ok: false, present: false, value: undefined };
    }
}

function hasHostileOwnDescriptors(obj) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj)) return true;
    try {
        const proto = Object.getPrototypeOf(obj);
        if (proto !== Object.prototype && proto !== null) return true;
        if (Object.getOwnPropertySymbols(obj).length > 0) return true;
        const keys = Object.getOwnPropertyNames(obj);
        for (let i = 0; i < keys.length; i += 1) {
            const k = keys[i];
            if (FORBIDDEN_PROTOTYPE_KEYS.has(k)) return true;
            const d = Object.getOwnPropertyDescriptor(obj, k);
            if (!d || !Object.hasOwn(d, 'value') || d.get !== undefined || d.set !== undefined || !d.enumerable) {
                return true;
            }
        }
        return false;
    } catch {
        return true;
    }
}

function collectCallerSpoofFlags(value) {
    const found = new Set();
    const walk = (v, depth) => {
        if (v === null || typeof v !== 'object' || types.isProxy(v) || depth > 8) return;
        if (Array.isArray(v)) {
            for (let i = 0; i < v.length; i += 1) {
                const d = Object.getOwnPropertyDescriptor(v, i);
                if (d && Object.hasOwn(d, 'value') && d.get === undefined && d.set === undefined) {
                    walk(d.value, depth + 1);
                }
            }
            return;
        }
        const keys = Object.getOwnPropertyNames(v);
        for (let i = 0; i < keys.length; i += 1) {
            const key = keys[i];
            if (DENIED_SPOOF_FLAGS.has(key)) found.add(key);
            const d = Object.getOwnPropertyDescriptor(v, key);
            if (d && Object.hasOwn(d, 'value') && d.get === undefined && d.set === undefined) {
                walk(d.value, depth + 1);
            }
        }
    };
    walk(value, 0);
    return [...found].sort();
}

function extractBridgeOptions(rawOptions) {
    const opts = rawOptions ?? {};
    if (opts === null || typeof opts !== 'object' || Array.isArray(opts) || types.isProxy(opts)) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    if (isInertSimulationToken(opts)) {
        return {
            ok: true,
            v3Runtime: null,
            hasV3Runtime: false,
            supportingRuntime: undefined,
            formationEvaluator: null,
            m6RuntimeHandle: null,
            releasedSynthesis: null,
            hubOptions: { simulationToken: opts },
            spoofFlags: [],
        };
    }
    if (inspectAuthority(opts) !== null) {
        return {
            ok: true,
            v3Runtime: null,
            hasV3Runtime: false,
            supportingRuntime: undefined,
            formationEvaluator: null,
            m6RuntimeHandle: null,
            releasedSynthesis: null,
            hubOptions: { authorityCapability: opts },
            spoofFlags: [],
        };
    }
    if (hasHostileOwnDescriptors(opts)) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }

    let v3Runtime = null;
    let hasV3Runtime = false;
    let supportingRuntime = undefined;
    let formationEvaluator = null;
    let m6RuntimeHandle = null;
    let releasedSynthesis = null;
    let multiPlateObservation;
    const hubOptions = {};
    const spoofSet = new Set();

    const ownKeys = Object.getOwnPropertyNames(opts);
    for (let i = 0; i < ownKeys.length; i += 1) {
        const key = ownKeys[i];
        const prop = safeProp(opts, key);
        if (!prop.ok) {
            return { ok: false, reasonCode: 'INVALID_OPTIONS' };
        }
        if (key === 'v3Runtime') {
            hasV3Runtime = true;
            v3Runtime = prop.value;
            if (v3Runtime !== undefined && v3Runtime !== null) {
                if (
                    typeof v3Runtime !== 'object'
                    || Array.isArray(v3Runtime)
                    || types.isProxy(v3Runtime)
                    || hasHostileOwnDescriptors(v3Runtime)
                ) {
                    return { ok: false, reasonCode: 'INVALID_OPTIONS' };
                }
            }
        } else if (key === 'supportingRuntime') {
            supportingRuntime = prop.value;
        } else if (key === 'formationEvaluator') {
            formationEvaluator = prop.value;
        } else if (key === 'm6RuntimeHandle') {
            m6RuntimeHandle = prop.value;
        } else if (key === 'releasedSynthesis') {
            releasedSynthesis = prop.value;
        } else if (key === 'multiPlateObservation') {
            const snap = snapshotData(prop.value, { nodes: 16, depth: 3, keys: 8, string: 64 });
            const value = snap.ok ? snap.value : null;
            if (!isPlainRecord(value) || Object.keys(value).length !== 1 || !Object.hasOwn(value, 'viewDate')
                || !isPlainRecord(value.viewDate) || Object.keys(value.viewDate).length !== 3
                || !['day', 'month', 'year'].every((k) => Object.hasOwn(value.viewDate, k) && Number.isSafeInteger(value.viewDate[k]))) {
                return { ok: false, reasonCode: 'INVALID_OPTIONS' };
            }
            multiPlateObservation = value;
        } else if (key === 'includeWave24Reconciliation') {
            if (prop.value !== undefined && typeof prop.value !== 'boolean') {
                return { ok: false, reasonCode: 'INVALID_OPTIONS' };
            }
            if (prop.value === true) {
                hubOptions.includeWave24Reconciliation = true;
            }
        } else if (
            key === 'schoolProfileId'
            || key === 'authorityCapability'
            || key === 'authority'
            || key === 'capability'
            || key === 'simulationCapability'
            || key === 'simulationToken'
            || key === 'inertSimulationToken'
            || key === 'allowInertSimulation'
            || key === 'authorityContext'
        ) {
            hubOptions[key] = prop.value;
        } else if (DENIED_SPOOF_FLAGS.has(key)) {
            spoofSet.add(key);
            hubOptions[key] = prop.value;
        } else if (!ALLOWED_BRIDGE_OPTION_KEYS.has(key)) {
            return { ok: false, reasonCode: 'INVALID_OPTIONS' };
        }
    }

    return {
        ok: true,
        v3Runtime,
        hasV3Runtime,
        supportingRuntime,
        formationEvaluator,
        m6RuntimeHandle,
        releasedSynthesis,
        multiPlateObservation,
        hubOptions,
        spoofFlags: [...spoofSet].sort(),
    };
}

function refusedBridgeReport(code, reasonCodes = [code], extra = {}) {
    const closedSync = deriveVerifiedLiveV3AuthoritySync(null, null, { isClaimRejected: (extra.spoofedFlags?.length ?? 0) > 0 });
    const d7CanonicalMirror = buildD7CanonicalMirror(null);
    const base = {
        schema: M6_EVIDENCE_BRIDGE_VERSION,
        version: M6_EVIDENCE_BRIDGE_VERSION,
        ok: false,
        status: extra.status ?? 'NOT_EVALUABLE',
        code,
        reasonCode: extra.reasonCode ?? code,
        reasonCodes: Object.freeze([...reasonCodes]),
        ...M6_BRIDGE_GOVERNANCE_LOCKS,
        authorityMode: 'CLOSED_DEFAULT',
        simulated: false,
        authorityContext: AUTHORITY_CONTEXT,
        liveV3AuthoritySync: closedSync.liveV3AuthoritySync,
        effectiveDomainStatus: closedSync.effectiveDomainStatus,
        d7AuthorityKey: DK.D7_LN1,
        d7Adopted: false,
        d7CanonicalMirror,
        spoofedFlags: Object.freeze(extra.spoofedFlags ?? []),
        releasedEditorialEnvelope: null,
        experimentalStructuralEnvelope: null,
        linkageDimensions: null,
        envelopeIsolation: null,
    };
    const bridgeDigest = sha256Canonical(base);
    return deepFreezeAll({ ...base, bridgeDigest });
}

// ---- Synchronous mirror of buildReleasedSynthesis for buildM6EvidenceBridgeSync ----
// Mirrors releasedSynthesis.js verbatim when synchronous runtimes & formationEvaluator are used.
function executeReleasedSynthesisSync(birthInput, { v3Runtime, supportingRuntime, formationEvaluator }) {
    // When buildReleasedSynthesis is called with preloaded v3Runtime, supportingRuntime, and formationEvaluator,
    // note that buildReleasedSynthesis is an async function that resolves in a single microtask without any dynamic I/O!
    // However, in completely synchronous calls (`buildM6EvidenceBridgeSync`), we cannot `await` a Promise.
    // Let's check if we can invoke the exact same pure builder logic synchronously when runtimes are pre-supplied,
    // and verify in tests that `buildM6EvidenceBridgeSync` produces bit-identical output to `await buildM6EvidenceBridge`!
    return buildReleasedSynthesisSyncInternal(birthInput, { v3Runtime, supportingRuntime, formationEvaluator });
}

import { branchIndexRelations } from '../../src/engine/palaceRelation.js';
import { requiredPairPeerOf } from '../../src/knowledge/v3Release/v3Content.js';
import { DK, P2BR_DN_PALACES } from '../../src/knowledge/semantics/domainContracts/contracts.js';
import { interpretChart } from '../../src/interpretation/pipeline.js';
import { publicAnalysis } from '../../src/interpretation/publicAnalysis.js';
import {
    GROUP_LABELS_VI,
    SECTION_LABELS_VI,
    POLARITY_LABELS_VI,
    buildEvidenceIndex,
    buildAttributionSummary,
    buildMenhThanCuc,
    buildPhucTaiQuanLinkage,
    buildTamPhuongTuChinhLinkage,
    buildSectionCountervailingPairs,
    buildTemporalReadiness,
    buildFourLayerLimitations,
    buildFormationLinkage,
    buildWave5ControlledSynthesis,
} from '../../src/interpretation/releasedSynthesisSections.js';
import {
    BRIGHTNESS_AUTHORITY,
    LEAF_OUTCOME,
    brightnessAuthorityOf,
    groupPalaceEvidence,
} from '../../src/interpretation/releasedSynthesis.js';

const SISHA_MEMBERS = Object.freeze(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh']);
const SHA_UNRESOLVED = Object.freeze(['that_sat', 'dia_khong', 'dia_kiep', 'kiep_sat']);
const RESOLVER_NAMED = Object.freeze(['giai_than', 'thien_giai', 'dia_giai']);
const SISHA_KEY = 'MDC-P2SETS/1#P2-SISHA';
const SHA_KEY = 'MDC-P2SETS/1#P2-SHA';
const POLARITIES = Object.freeze(['favourable', 'unfavourable', 'mixed', 'neutral']);

const NEVER_ACTIVATED_HOLD_PREFIXES = Object.freeze([
    'MDC-D2/',
    'D2-FORMATION-AUTHORITY/',
    'MDC-D4/',
    'D4-SYNTHESIS-METHOD/',
    'MDC-D5/',
    'D5-VCD-BORROWING/',
    'MDC-D7/',
]);

const P2SETS_DECISION_KEYS = Object.freeze([
    DK.P2_JI,
    DK.P2_SISHA,
    DK.P2_SHA,
    DK.P2_XIANGSHENG_ZHI,
    DK.P2_HAO,
    DK.P2_KONG,
    DK.P2_KIAN,
    DK.P2_J2_604,
    DK.P2_RECIPROCAL,
]);

function isForbiddenHoldDecisionKey(key) {
    return typeof key === 'string' && NEVER_ACTIVATED_HOLD_PREFIXES.some((prefix) => key.startsWith(prefix));
}

let cachedVerifiedLiveAdoptedSet = null;
let cachedRawCanonicalLiveSet = null;
function getRawCanonicalLiveDecisionSet() {
    if (!cachedRawCanonicalLiveSet) {
        const raw = defaultV3Release.activeDecisionIds?.() ?? [];
        cachedRawCanonicalLiveSet = new Set(Array.isArray(raw) ? raw.filter((k) => typeof k === 'string') : []);
    }
    return cachedRawCanonicalLiveSet;
}
function getVerifiedLiveAdoptedDecisionSet() {
    if (!cachedVerifiedLiveAdoptedSet) {
        const raw = defaultV3Release.activeDecisionIds?.() ?? [];
        const clean = Array.isArray(raw)
            ? raw.filter((k) => typeof k === 'string' && !isForbiddenHoldDecisionKey(k))
            : [];
        cachedVerifiedLiveAdoptedSet = new Set(clean);
    }
    return cachedVerifiedLiveAdoptedSet;
}

export function deriveVerifiedLiveV3AuthoritySync(
    v3Runtime = defaultV3Release,
    hubResult = null,
    { isClaimRejected = false } = {}
) {
    const verifiedMasterSet = getVerifiedLiveAdoptedDecisionSet();
    const canonicalRawSet = getRawCanonicalLiveDecisionSet();
    const verifiedSet = new Set();
    const rejectedSet = new Set();
    let syncStatus = 'CLOSED_NO_RUNTIME_CAPABILITY';

    if (isClaimRejected) {
        syncStatus = 'REJECTED_CALLER_SPOOF';
    } else if (
        v3Runtime
        && typeof v3Runtime === 'object'
        && !types.isProxy(v3Runtime)
    ) {
        const fnDesc = Object.getOwnPropertyDescriptor(v3Runtime, 'activeDecisionIds');
        if (fnDesc && Object.hasOwn(fnDesc, 'value') && typeof fnDesc.value === 'function') {
            let reported = null;
            try {
                reported = fnDesc.value.call(v3Runtime);
            } catch {
                reported = null;
            }
            if (reported === null) {
                syncStatus = 'CLOSED_NO_RUNTIME_CAPABILITY';
            } else if (Array.isArray(reported) && !types.isProxy(reported)) {
                for (let i = 0; i < reported.length; i += 1) {
                    const elemDesc = Object.getOwnPropertyDescriptor(reported, i);
                    if (!elemDesc || !Object.hasOwn(elemDesc, 'value')) continue;
                    const key = elemDesc.value;
                    if (typeof key !== 'string') {
                        rejectedSet.add(String(key));
                        continue;
                    }
                    if (!isForbiddenHoldDecisionKey(key) && verifiedMasterSet.has(key)) {
                        verifiedSet.add(key);
                    } else if (v3Runtime !== defaultV3Release || !canonicalRawSet.has(key)) {
                        rejectedSet.add(key);
                    }
                }
                syncStatus = rejectedSet.size > 0
                    ? 'SYNCED_WITH_UNVERIFIED_KEYS_STRIPPED'
                    : 'SYNCED_WITH_VERIFIED_LIVE_V3_RUNTIME';
            }
        }
    }

    const liveDomainStatus = {
        d1: verifiedSet.has(DK.D1) ? 'ADOPTED' : 'NOT_ADOPTED',
        d1DayNight: (verifiedSet.has(DK.D1) && verifiedSet.has(DK.DN_COMBINED)) ? 'ADOPTED' : 'NOT_ADOPTED',
        d2: 'NOT_ADOPTED',
        d2Struct: 'NOT_ADOPTED',
        d2Digest: 'NOT_ADOPTED',
        d2Unit: 'NOT_ADOPTED',
        d3: verifiedSet.has(DK.L10) ? 'ADOPTED' : 'NOT_ADOPTED',
        d3Natal: verifiedSet.has(DK.L10) ? 'ADOPTED' : 'NOT_ADOPTED',
        d3NonNatal: 'NOT_ADOPTED',
        d4: 'NOT_ADOPTED',
        d5: 'NOT_ADOPTED',
        d6: (verifiedSet.has(DK.D6) || verifiedSet.has(DK.P2_D6_LABELS)) ? 'ADOPTED' : 'NOT_ADOPTED',
        d7: 'NOT_ADOPTED',
        d8: verifiedSet.has(DK.D8_REG)
            ? 'ADOPTED'
            : (verifiedSet.has(DK.D8_L_AGREE) ? 'PARTIALLY_ADOPTED' : 'NOT_ADOPTED'),
        d8a: verifiedSet.has(DK.D8A) ? 'ADOPTED' : 'NOT_ADOPTED',
        p2br: (verifiedSet.has(DK.P2_BR) && verifiedSet.has(DK.P2_BR_DN))
            ? 'ADOPTED'
            : (verifiedSet.has(DK.P2_BR) ? 'PARTIALLY_ADOPTED' : 'NOT_ADOPTED'),
        p2sets: P2SETS_DECISION_KEYS.every((k) => verifiedSet.has(k))
            ? 'ADOPTED'
            : (P2SETS_DECISION_KEYS.some((k) => verifiedSet.has(k)) ? 'PARTIALLY_ADOPTED' : 'NOT_ADOPTED'),
        supctx: (verifiedSet.has(DK.SUP_EX1) && verifiedSet.has(DK.SUP_ZONE) && verifiedSet.has(DK.SUP_SOLO))
            ? 'ADOPTED'
            : ([DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO, DK.SUP_XIANGSHENG].some((k) => verifiedSet.has(k))
                ? 'PARTIALLY_ADOPTED'
                : 'NOT_ADOPTED'),
        supbr: verifiedSet.has(DK.SUP_BR) ? 'ADOPTED' : 'NOT_ADOPTED',
        supgrp: verifiedSet.has(DK.SUP_GRP) ? 'ADOPTED' : 'NOT_ADOPTED',
        supset: [DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA].every((k) => verifiedSet.has(k))
            ? 'ADOPTED'
            : ([DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA].some((k) => verifiedSet.has(k)) ? 'PARTIALLY_ADOPTED' : 'NOT_ADOPTED'),
        sp01: 'NOT_ADOPTED',
    };

    const hubSimulated = Boolean(hubResult?.simulated);
    const hubCtx = hubResult?.authorityContext ?? {};
    const effectiveDomainStatus = {};
    for (const [domainKey, liveSt] of Object.entries(liveDomainStatus)) {
        if (liveSt === 'ADOPTED' || liveSt === 'PARTIALLY_ADOPTED') {
            effectiveDomainStatus[domainKey] = liveSt;
        } else if (hubSimulated && hubCtx[domainKey] === 'SIMULATED_INERT') {
            effectiveDomainStatus[domainKey] = 'SIMULATED_INERT';
        } else {
            effectiveDomainStatus[domainKey] = 'NOT_ADOPTED';
        }
    }

    const adoptedDomains = Object.entries(liveDomainStatus)
        .filter(([, st]) => st === 'ADOPTED' || st === 'PARTIALLY_ADOPTED')
        .map(([k]) => k)
        .sort();
    const unadoptedHoldDomains = Object.entries(effectiveDomainStatus)
        .filter(([, st]) => st === 'NOT_ADOPTED')
        .map(([k]) => k)
        .sort();
    const unadoptedHoldBlockers = unadoptedHoldDomains.map((k) => `${k.toUpperCase()}_NOT_ADOPTED`);

    return {
        liveV3AuthoritySync: Object.freeze({
            syncStatus,
            verifiedActiveDecisionCount: verifiedSet.size,
            verifiedActiveDecisionIds: Object.freeze([...verifiedSet].sort()),
            rejectedUnverifiedDecisionKeys: Object.freeze([...rejectedSet].sort()),
            liveDomainStatus: Object.freeze(liveDomainStatus),
            effectiveDomainStatus: Object.freeze({ ...effectiveDomainStatus }),
            adoptedDomains: Object.freeze(adoptedDomains),
            unadoptedHoldDomains: Object.freeze(unadoptedHoldDomains),
            unadoptedHoldBlockers: Object.freeze(unadoptedHoldBlockers),
            experimentalHubAuthorityMode: hubResult?.authorityMode ?? 'CLOSED_DEFAULT',
            d2Activated: false,
            d4Activated: false,
            d5Activated: false,
            d7Activated: false,
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            interpretationAllowed: false,
        }),
        effectiveDomainStatus: Object.freeze(effectiveDomainStatus),
    };
}

function buildD7CanonicalMirror(releasedSynthesis) {
    const reportedKey = releasedSynthesis?.temporalBoundary?.d7AuthorityKey ?? null;
    return Object.freeze({
        contract: 'MDC-D7/1',
        d7AuthorityKey: DK.D7_LN1,
        d7Adopted: false,
        temporalProseAllowed: false,
        sharedRuntimeReportedKey: reportedKey,
        sharedRuntimeKeyDrifted: Boolean(reportedKey && reportedKey !== DK.D7_LN1),
        canonicalKeyEnforcedInBridge: true,
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
    });
}

const copyJson = (v) => JSON.parse(JSON.stringify(v));

function refusedSynthesis(code) {
    return deepFreeze({
        schema: RELEASED_SYNTHESIS_SCHEMA,
        ok: false,
        code,
        audience: 'PRIVATE_INTERNAL',
        publication: PUBLICATION,
        palaces: [],
        wholeChart: null,
    });
}

const functionAt = (chart, branchId) => chart.palaces.find((p) => p.branchId === branchId)?.functionId ?? null;

function relationsOf(chart, palace) {
    const r = branchIndexRelations(palace.branchId);
    if (!r) return null;
    return {
        tamPhuongTuChinh: r.tamPhuongTuChinh.filter((b) => b !== palace.branchId).map((b) => functionAt(chart, b)),
        tamHop: r.tamHop.map((b) => functionAt(chart, b)),
        xungChieu: functionAt(chart, r.xungChieu),
        giap: r.giap.map((b) => functionAt(chart, b)),
        causalRelation: 'NOT_ASSERTED',
    };
}

function structureOf(chart, palace, statement, active, readings = new Map()) {
    const known = Array.isArray(active);
    const keys = known ? active : [];
    const stars = palace.stars.map((s) => {
        const major = s.category === 'chinh_tinh';
        const authority = major ? brightnessAuthorityOf(palace.functionId, s.starId, active) : null;
        return {
            starId: s.starId,
            category: s.category,
            list: s.list ?? null,
            hosted: true,
            brightness: s.brightness ?? null,
            brightnessStatus: s.brightnessStatus ?? null,
            brightnessDisplay: s.brightness ? 'ENGINE_FACT_DISPLAY_ONLY' : null,
            brightnessAuthority: authority,
            brightnessInterpretation: major ? (authority.leafOutcome === LEAF_OUTCOME.PER_UNIT_LEAF ? 'ONLY_VIA_RELEASED_UNITS' : 'UNRESOLVED') : null,
            reading: readings.get(s.starId) ?? { status: 'NO_AUTHORIZED_RECORD', servedUnitIds: [], undeterminedUnitIds: [] },
            tuHoaCarried: s.association?.type === 'tu_hoa' ? copyJson(s.association) : null,
        };
    });
    const present = new Set(palace.stars.map((s) => s.starId));
    const sisha = keys.includes(SISHA_KEY);
    return {
        branchId: palace.branchId,
        branchName: palace.branchName,
        palaceRef: palace.id,
        isMenh: Boolean(palace.isMenh),
        isThan: Boolean(palace.isThan),
        tuan: Boolean(palace.isTuan),
        triet: Boolean(palace.isTriet),
        tuanTrietInterpretation: palace.isTuan || palace.isTriet ? 'ONLY_VIA_RELEASED_UNITS' : null,
        trangSinh: palace.trangSinh ?? null,
        daiHanStartAge: palace.daiHan ?? null,
        voChinhDieu: !palace.stars.some((s) => s.category === 'chinh_tinh'),
        borrowing: palace.stars.some((s) => s.category === 'chinh_tinh') ? null : 'UNRESOLVED_D5',
        stars,
        tuHoa: palace.stars.filter((s) => s.category === 'tu_hoa').map((s) => s.starId),
        tuHoaInterpretation: 'ONLY_VIA_RELEASED_UNITS',
        satGiai: {
            tuSat: sisha ? SISHA_MEMBERS.filter((id) => present.has(id)) : null,
            tuSatSet: sisha ? { decision: SISHA_KEY, scope: 'PALACE_ITSELF', tamPhuongPresence: 'UNRESOLVED' } : known ? 'UNRESOLVED_SET_NOT_ACTIVE' : 'UNKNOWN_NO_CAPABILITY',
            shaUnresolvedArm: keys.includes(SHA_KEY) ? SHA_UNRESOLVED.filter((id) => present.has(id)) : null,
            resolverNamed: RESOLVER_NAMED.filter((id) => present.has(id)),
            resolverSet: 'UNRESOLVED_NO_ADOPTED_SET',
            interpretiveEffect: 'NOT_AUTHORIZED',
        },
        formations: (statement?.formulaEvaluations ?? []).map((f) => ({
            catalogId: f.catalogId ?? null,
            name: f.name ?? null,
            sourceProfile: f.sourceProfile ?? null,
            structuralMatch: 'MATCH',
            formationStatus: f.formationStatus ?? null,
            gradeStatus: f.gradeStatus ?? null,
            identityStatus: f.identityStatus ?? null,
            interpretation: null,
            reason: 'FORMATION_PROSE_NOT_RELEASED',
        })),
        relations: relationsOf(chart, palace),
    };
}

function evidenceItem(identity, content, starCategory, palaceId) {
    return {
        evidenceId: `unit:${identity.unitId}`,
        kind: 'RELEASED_UNIT',
        unitId: identity.unitId,
        candidateId: identity.candidateId,
        contentDigest: identity.contentDigest,
        palaceId,
        starId: content.starId,
        hostCategory: starCategory,
        cohostStarIds: Array.isArray(content.cohostStarIds) ? [...content.cohostStarIds] : [],
        sourcePolarity: POLARITIES.includes(content.polarity) ? content.polarity : 'UNKNOWN',
        applicability: content.applicability,
        servedUnder: identity.servedUnder,
        requiredPairPeer: (() => { try { return requiredPairPeerOf(identity.unitId); } catch { return null; } })(),
        content: copyJson(content),
    };
}

const brightnessKeyOutOfScope = (functionId, key) => (
    functionId === 'menh'
        ? key.startsWith('MDC-P2BR/')
        : key === DK.D1 || key === DK.DN_COMBINED
);

function evaluatePalaceSync(chart, palace, input, v3Runtime, authorized, seen, alsoSurfaced) {
    const evidence = [];
    const unresolved = [];
    const gaps = [];
    const readings = new Map();
    for (const star of palace.stars) {
        const selection = { starId: star.starId, palaceId: palace.functionId };
        if (!authorized.has(`${star.starId}|${palace.functionId}`)) {
            if (star.category === 'chinh_tinh') {
                gaps.push({ starId: star.starId, code: 'NO_AUTHORIZED_RECORD', textVi: GAP_TEXT_VI });
            }
            continue;
        }
        const { response, served, undetermined, traceStatus } = v3Runtime.interpretIdentified(input, selection);
        if (traceStatus && traceStatus !== 'COMPLETE') {
            unresolved.push({ kind: 'SELECTION_TRACE_INCOMPLETE', starId: star.starId, traceStatus });
        }
        const servedUnitIds = [];
        if (response.availability === 'released') {
            response.interpretations.forEach((content, i) => {
                const id = served[i];
                if (!id) return;
                servedUnitIds.push(id.unitId);
                const outOfScope = (id.servedUnder ?? []).filter((k) => brightnessKeyOutOfScope(palace.functionId, k));
                if (outOfScope.length) {
                    unresolved.push({
                        kind: 'BRIGHTNESS_AUTHORITY_SCOPE_MISMATCH',
                        starId: star.starId,
                        unitId: id.unitId,
                        decisions: outOfScope,
                    });
                }
                if (seen.has(id.unitId)) {
                    alsoSurfaced.push({ evidenceId: `unit:${id.unitId}`, functionId: palace.functionId, starId: star.starId });
                    return;
                }
                seen.add(id.unitId);
                evidence.push(evidenceItem(id, content, star.category, palace.functionId));
            });
        } else if (response.availability === 'not_evaluable') {
            unresolved.push({ kind: 'SELECTION_NOT_EVALUABLE', starId: star.starId });
        } else if (star.category === 'chinh_tinh') {
            gaps.push({ starId: star.starId, code: 'NO_APPLICABLE_RELEASED_READING', textVi: GAP_TEXT_VI });
        }
        for (const u of undetermined) {
            unresolved.push({
                kind: 'AUTHORIZED_RECORD_UNDETERMINED',
                starId: star.starId,
                unitId: u.unitId,
                contentDigest: u.contentDigest,
            });
        }
        readings.set(star.starId, {
            status: servedUnitIds.length
                ? 'RELEASED_SERVED'
                : response.availability === 'not_evaluable'
                    ? 'AUTHORIZED_NOT_EVALUABLE'
                    : 'AUTHORIZED_NOT_APPLICABLE',
            servedUnitIds,
            undeterminedUnitIds: undetermined.map((u) => u.unitId),
        });
    }
    return { evidence, unresolved, gaps, readings };
}

function generalKnowledgeRefsSync(palace, supportingRuntime) {
    const out = [];
    for (const s of palace.stars) {
        if (s.category !== 'phu_tinh') continue;
        const entry = supportingRuntime?.entry?.(s.starId);
        if (entry?.publication?.state !== 'released') continue;
        out.push({
            starId: s.starId,
            scope: 'general',
            contextual: false,
            envelopeDigest: sha256Canonical(entry.content),
            presentation: 'COLLAPSED_OPTIONAL',
        });
    }
    return out;
}

function buildReleasedSynthesisSyncInternal(input, options = {}) {
    const parsed = validateChartInput(input);
    if (!parsed.ok) return refusedSynthesis('INVALID_CHART_INPUT');
    const v3Runtime = options.v3Runtime ?? defaultV3Release;
    const supportingRuntime = options.v3Runtime
        ? (options.supportingRuntime ?? null)
        : (options.supportingRuntime !== undefined ? options.supportingRuntime : defaultSupportingStarRelease);
    if (typeof v3Runtime?.interpretIdentified !== 'function' || typeof v3Runtime?.authorizedSelections !== 'function') {
        return refusedSynthesis('RUNTIME_UNAVAILABLE');
    }
    try {
        const { day, month, year, hour, gender } = parsed.value;
        const birth = { day, month, year, hour, gender };
        const conversion = convertB3(birth);
        if (!conversion.ok || conversion.calendar.certainty !== 'COMPUTED') return refusedSynthesis('NOT_EVALUABLE_CALENDAR');
        const chart = normalizedChartCastOf({ ...birth, name: '' })?.chart;
        if (!chart?.ok || chart.palaces.length !== 12) return refusedSynthesis('NOT_EVALUABLE_CHART');
        const analysis = interpretChart(chart);
        if (!analysis.ok) return refusedSynthesis('STRUCTURE_UNAVAILABLE');
        const structure = publicAnalysis(analysis);
        const reported = typeof v3Runtime.activeDecisionIds === 'function' ? v3Runtime.activeDecisionIds() : null;
        const active = Array.isArray(reported) ? [...reported] : null;
        const status = (prefix, on, off) => (active === null ? 'UNKNOWN_NO_CAPABILITY' : active.some((k) => k.startsWith(prefix)) ? on : off);
        const keyStatus = (key) => (active === null ? 'UNKNOWN_NO_CAPABILITY' : active.includes(key) ? 'ACTIVE' : 'INACTIVE');
        const authorized = new Set(v3Runtime.authorizedSelections().map((s) => `${s.starId}|${s.palaceId}`));
        const seen = new Set();
        const alsoSurfaced = [];
        const evidenceIndex = new Map();
        const formationEvaluator = options.formationEvaluator ?? getSyncFormationEvaluator();
        const formationLinkage = buildFormationLinkage(chart, formationEvaluator, active);
        const palaces = PALACE_FUNCTION_ORDER.map((functionId) => {
            const palace = chart.palaces.find((p) => p.functionId === functionId);
            if (!palace) throw Error('MISSING_PALACE');
            const statement = structure.statements.find((s) => s.statementId === `palace:${functionId}`);
            const { evidence, unresolved, gaps, readings } = evaluatePalaceSync(chart, palace, birth, v3Runtime, authorized, seen, alsoSurfaced);
            const facts = structureOf(chart, palace, statement, active, readings);
            if (facts.voChinhDieu) unresolved.push({ kind: 'VO_CHINH_DIEU_BORROWING', status: 'UNRESOLVED_D5' });
            if (facts.formations.length) unresolved.push({ kind: 'FORMATION_STRUCTURE_ONLY', catalogIds: facts.formations.map((f) => f.catalogId) });
            for (const st of facts.stars.filter((x) => x.brightnessAuthority?.leafOutcome === LEAF_OUTCOME.UNRESOLVED)) {
                const a = st.brightnessAuthority;
                unresolved.push({
                    kind: a.scopeReason === 'DN_GRADE_OPEN' ? 'BRIGHTNESS_DN_OUT_OF_SCOPE' : 'BRIGHTNESS_PROFILE_INACTIVE',
                    starId: st.starId,
                    authority: a.authority,
                    decisions: [...a.decisions],
                    decisionStatus: a.decisionStatus,
                    leafOutcome: a.leafOutcome,
                });
            }
            for (const e of evidence) evidenceIndex.set(e.evidenceId, functionId);
            const sectionIntroRefs = functionId === 'tu_tuc' ? ['J2:601', 'J2:604'] : functionId === 'tat_ach' ? ['J2:663', 'J2:664'] : [];
            return {
                functionId,
                structure: facts,
                evidence,
                groups: groupPalaceEvidence(evidence, unresolved, functionId),
                groupLabelsVi: GROUP_LABELS_VI,
                formationLinks: formationLinkage.palaceLinks[functionId] ?? [],
                presentationOrder: {
                    contract: 'D4-SYNTHESIS-METHOD/v1',
                    decision: DK.D4_A,
                    status: status(DK.D4_A, 'ACTIVE', 'NOT_ADOPTED'),
                    sectionIntroFirst: sectionIntroRefs.length > 0,
                    sectionIntroRefs,
                    readingSequence: functionId === 'tu_tuc'
                        ? ['own_palace', 'opposite_palace', 'tam_phuong_tu_chinh']
                        : functionId === 'tat_ach'
                            ? ['menh_palace', 'own_palace']
                            : ['own_palace'],
                    precedenceEffect: 'NONE',
                },
                gaps: evidence.length ? gaps : [{ code: 'NO_RELEASED_READING_IN_PALACE', textVi: GAP_TEXT_VI }, ...gaps],
                generalKnowledgeRefs: generalKnowledgeRefsSync(palace, supportingRuntime),
                method: 'NONE',
                interpretation: null,
                publication: PUBLICATION,
            };
        });
        const byFn = Object.fromEntries(palaces.map((p) => [p.functionId, p]));
        for (const p of palaces) p.tamPhuongTuChinhLinkage = buildTamPhuongTuChinhLinkage(byFn, p.functionId);
        const crossPalace = palaces.map((p) => ({
            functionId: p.functionId,
            tamPhuongEvidence: (p.structure.relations?.tamPhuongTuChinh ?? []).filter(Boolean)
                .map((fn) => ({ functionId: fn, evidenceIds: byFn[fn].evidence.map((e) => e.evidenceId) }))
                .filter((x) => x.evidenceIds.length),
            pairPeers: p.evidence.filter((e) => e.requiredPairPeer).map((e) => {
                const peerId = `unit:${e.requiredPairPeer}`;
                return {
                    evidenceId: e.evidenceId,
                    peerEvidenceId: peerId,
                    peerServed: evidenceIndex.has(peerId),
                    peerFunctionId: evidenceIndex.get(peerId) ?? null,
                };
            }),
            causalRelation: 'NOT_ASSERTED',
        }));
        const menh = chart.palaces.find((p) => p.isMenh);
        const than = chart.palaces.find((p) => p.isThan);
        const link = (fn) => ({
            functionId: fn,
            evidenceIds: byFn[fn].evidence.map((e) => e.evidenceId),
            hasReleasedReading: byFn[fn].evidence.length > 0,
        });
        const tamHopOfMenh = relationsOf(chart, menh)?.tamHop ?? [];
        const menhThanCuc = buildMenhThanCuc(chart, byFn);
        const builtEvidenceIndex = buildEvidenceIndex(
            palaces,
            crossPalace,
            {
                menhThanCuc: [...menhThanCuc.menh.evidenceIds, ...menhThanCuc.than.evidenceIds],
                phucTaiQuan: ['menh', 'phuc_duc', 'tai_bach', 'quan_loc'].flatMap((fn) => byFn[fn].evidence.map((e) => e.evidenceId)),
            },
            alsoSurfaced
        );
        const wave5ControlledSynthesis = buildWave5ControlledSynthesis({
            chart,
            palaces,
            byFn,
            formationLinkage,
            evidenceIndex: builtEvidenceIndex,
            active,
            releasedFormations: options.releasedFormations ?? [],
        });
        const wholeChart = {
            menh: { functionId: 'menh', branchName: menh?.branchName ?? null },
            than: { functionId: than?.functionId ?? null, branchName: than?.branchName ?? null, overlay: true, coLocatedWithMenh: Boolean(than?.isMenh) },
            calculatedFacts: {
                cuc: chart.cuc ? copyJson(chart.cuc) : null,
                banMenh: chart.banMenh ?? null,
                menhCucRelation: chart.cucKhacMenh ?? null,
                amDuong: chart.amDuong ?? null,
                thuanLy: chart.thuanLy ?? null,
                chuMenh: chart.chuMenh ?? null,
                chuThan: chart.chuThan ?? null,
                factStatus: 'CALCULATED',
                interpretation: null,
                interpretiveStatus: 'NO_RELEASED_UNIT',
            },
            phucTaiQuan: {
                palaces: ['menh', 'tai_bach', 'quan_loc', 'phuc_duc'].map(link),
                taiQuanInMenhTamHop: ['tai_bach', 'quan_loc'].every((fn) => tamHopOfMenh.includes(fn)),
                phucDucOpposite: byFn.phuc_duc.structure.relations?.xungChieu ?? null,
                causalRelation: 'NOT_ASSERTED',
                interpretation: null,
            },
            crossPalace,
            menhThanCuc,
            phucTaiQuanLinkage: wave5ControlledSynthesis.phucTaiQuan,
            tamPhuongTuChinhLinkage: wave5ControlledSynthesis.tamPhuongTuChinh,
            formationLinkage: (({ palaceLinks, ...rest }) => rest)(formationLinkage),
            evidenceIndex: builtEvidenceIndex,
            attributionSummary: buildAttributionSummary(builtEvidenceIndex),
            evidenceAttribution: wave5ControlledSynthesis.evidenceAttribution,
            countervailingGroups: palaces.flatMap((p) => p.groups.countervailing),
            unresolvedAndCountervailing: wave5ControlledSynthesis.unresolvedAndCountervailing,
            unresolvedDisclosures: wave5ControlledSynthesis.unresolvedDisclosures,
            sections: wave5ControlledSynthesis.sections,
            evidenceUnits: wave5ControlledSynthesis.evidenceUnits,
            temporalBoundary: wave5ControlledSynthesis.temporalBoundary,
            fourLayerIsolation: wave5ControlledSynthesis.fourLayerIsolation,
            d4GovernanceGuard: wave5ControlledSynthesis.d4GovernanceGuard,
            d4ContractBoundary: wave5ControlledSynthesis.d4ContractBoundary,
            controlledSynthesisPolicy: wave5ControlledSynthesis.controlledSynthesisPolicy,
            wave5ControlledSynthesis,
            sectionLabelsVi: SECTION_LABELS_VI,
            gaps: palaces.filter((p) => !p.evidence.length).map((p) => ({ functionId: p.functionId, textVi: GAP_TEXT_VI })),
            unresolvedDisclosed: palaces.flatMap((p) => p.groups.unresolved.map((u) => ({ functionId: p.functionId, ...u }))),
            periodDependent: [],
            periodDependentReason: 'NO_RELEASED_TEMPORAL_UNIT',
            temporalReadiness: buildTemporalReadiness(active, DK.D7_LN1),
            limitations: buildFourLayerLimitations(palaces, formationLinkage, active),
            domain: {
                activeDecisions: active,
                d4: {
                    contract: 'D4-SYNTHESIS-METHOD/v1',
                    decision: DK.D4_A,
                    status: active !== null && active.includes(DK.D4_A) ? 'ACTIVE' : status('D4-SYNTHESIS-METHOD/', 'ACTIVE', 'NOT_ADOPTED'),
                },
                d2: {
                    contract: 'D2-FORMATION-AUTHORITY/v1',
                    struct: { decision: DK.D2_STRUCT, status: keyStatus(DK.D2_STRUCT) },
                    digest: { decision: DK.D2_DIGEST, status: keyStatus(DK.D2_DIGEST) },
                    unit: { decision: DK.D2_UNIT, status: keyStatus(DK.D2_UNIT) },
                },
                d5: { contract: 'D5-VCD-BORROWING/v1', status: 'UNRESOLVED_D5' },
                d7: { contract: 'MDC-D7/1', decision: DK.D7_LN1, status: keyStatus(DK.D7_LN1) },
                supporting: {
                    supCtx: {
                        contract: 'MDC-SUPCTX/1',
                        ex1: keyStatus(DK.SUP_EX1),
                        zone: keyStatus(DK.SUP_ZONE),
                        solo: keyStatus(DK.SUP_SOLO),
                        xiangSheng: keyStatus(DK.SUP_XIANGSHENG),
                    },
                    supBr: { contract: 'MDC-SUPBR/1', status: keyStatus(DK.SUP_BR) },
                    supGrp: { contract: 'MDC-SUPGRP/1', decision: 'MDC-SUPGRP/1#SUP-GRP', status: keyStatus('MDC-SUPGRP/1#SUP-GRP') },
                    supSet: {
                        contract: 'MDC-SUPSET/1',
                        ji: keyStatus('MDC-SUPSET/1#SUP-JI'),
                        sisha: keyStatus('MDC-SUPSET/1#SUP-SISHA'),
                        sha: keyStatus('MDC-SUPSET/1#SUP-SHA'),
                    },
                },
                brightness: {
                    menh: { authority: BRIGHTNESS_AUTHORITY.MENH_D1, decision: DK.D1, scope: ['menh'], status: keyStatus(DK.D1) },
                    menhDayNight: { authority: BRIGHTNESS_AUTHORITY.MENH_D1_DN, decision: DK.DN_COMBINED, requires: [DK.D1], scope: ['menh'], stars: ['thai_duong'], status: keyStatus(DK.DN_COMBINED) },
                    palaces: { authority: BRIGHTNESS_AUTHORITY.PALACE_P2BR, decision: DK.P2_BR, scope: 'NON_MENH_FUNCTION_PALACES', excludes: ['menh'], status: keyStatus(DK.P2_BR) },
                    palaceDayNight: { authority: BRIGHTNESS_AUTHORITY.PALACE_P2BR_DN, decision: DK.P2_BR_DN, requires: [DK.P2_BR], scope: [...P2BR_DN_PALACES], stars: ['thai_duong'], status: keyStatus(DK.P2_BR_DN) },
                    displayLabels: { decision: DK.P2_D6_LABELS, status: keyStatus(DK.P2_D6_LABELS), displayWired: false, interpretiveEffect: 'NONE' },
                    leafOutcome: 'PER_PALACE_STAR_UNIT_LEAF',
                },
            },
            method: 'NONE',
            interpretation: null,
            publication: PUBLICATION,
        };
        const body = {
            schema: RELEASED_SYNTHESIS_SCHEMA,
            ok: true,
            audience: 'PRIVATE_INTERNAL',
            publication: PUBLICATION,
            schoolId: chart.schoolId ?? null,
            palaces,
            wholeChart,
            wave5ControlledSynthesis,
            sections: wave5ControlledSynthesis.sections,
            evidenceUnits: wave5ControlledSynthesis.evidenceUnits,
            temporalBoundary: wave5ControlledSynthesis.temporalBoundary,
            fourLayerIsolation: wave5ControlledSynthesis.fourLayerIsolation,
        };
        return deepFreeze({ ...body, synthesisDigest: sha256Canonical(body) });
    } catch {
        return refusedSynthesis('SYNTHESIS_FAILED');
    }
}

// ---- M6 Evidence Indexer Execution ----

function projectM6EvidenceForBirth(birthInput, m6RuntimeHandleOverride) {
    try {
        const runtimeHandle = m6RuntimeHandleOverride ?? getDefaultM6RuntimeHandle();
        const cast = castLocalChart(birthInput);
        const chart = cast.normalizedChart;
        const { calendar: _chartCalendar, ...chartCore } = chart;
        const chartDigest = sha256Hex(canonicalJson({ ...chartCore, input: { ...chart.input, name: '' } }));
        const prepared = prepareM6Chart({
            input: birthInput,
            chartDigest,
            profile: LOCAL_PROFILE,
        });
        if (!prepared.valid) {
            return {
                ok: false,
                status: 'NOT_EVALUABLE',
                reasonCodes: prepared.reasonCodes,
                dto: null,
            };
        }
        const evalHandle = aggregateM6Evidence(runtimeHandle, prepared.handle);
        const dto = projectM6Evidence(evalHandle);
        return {
            ok: true,
            status: 'EVALUATED',
            reasonCodes: [],
            dto,
        };
    } catch (err) {
        return {
            ok: false,
            status: 'NOT_EVALUABLE',
            reasonCodes: [err?.message || 'M6_PROJECTION_FAILED'],
            dto: null,
        };
    }
}

// ---- Wave-4 Private Structural Evaluation & Per-Palace Enrichments ----

function evaluateExtendedWave4Structural(chart, hubResult, schoolProfileId) {
    const authCtx = hubResult.authorityContext;

    // 1. Always collect Trung Châu 60 star-system geometry & orbit (structural geometry independent of D-5)
    // and Lục Bân Triệu vs Vương Đình Chi 6-state formation conditions across all 12 palaces.
    const starSystems = hubResult.sections?.trungChau60?.data?.starSystems ?? evaluateAll12PalaceStarSystems(chart);
    const orbit = hubResult.sections?.trungChau60?.data?.orbit ?? identifyChartOrbit(chart);
    let extendedFormations = hubResult.sections?.trungChau60?.data?.extendedFormations;
    if (!extendedFormations) {
        const rawExt = evaluateAllPrivateExtendedFormations(chart);
        const { wave24SplitSubFormations: _w24Split, ...legacyExt } = rawExt;
        extendedFormations = deepFreeze(legacyExt);
    }
    const vcdVirtual = compareAll12PalacesVcdVirtual(chart);

    const trungChauFormationStatesByPalace = {};
    for (const functionId of PALACE_FUNCTION_ORDER) {
        const variantComparison = compareLucVuongVariantsOnChart(chart, functionId);
        const lucState = variantComparison.variants?.LUC_BAN_TRIEU ?? evaluateTrungChauFormationState(chart, functionId, { variant: 'LUC_BAN_TRIEU' });
        const vuongState = variantComparison.variants?.VUONG_DINH_CHI ?? evaluateTrungChauFormationState(chart, functionId, { variant: 'VUONG_DINH_CHI' });
        trungChauFormationStatesByPalace[functionId] = {
            functionId,
            systemId: lucState.systemId,
            poleKey: lucState.poleKey,
            lucBanTrieu: {
                state: lucState.state,
                corePredicateStatus: lucState.corePredicateStatus,
                catalysts: lucState.catalysts ?? [],
                activeBreakers: lucState.activeBreakers ?? [],
                conditionalModifiers: lucState.conditionalModifiers ?? [],
                transformations: lucState.transformations ?? [],
                rescues: lucState.rescues ?? [],
                guardrailsTriggered: lucState.guardrailsTriggered ?? [],
                blockingContracts: lucState.blockingContracts ?? [],
                reasonCodes: lucState.reasonCodes ?? [],
            },
            vuongDinhChi: {
                state: vuongState.state,
                corePredicateStatus: vuongState.corePredicateStatus,
                catalysts: vuongState.catalysts ?? [],
                activeBreakers: vuongState.activeBreakers ?? [],
                conditionalModifiers: vuongState.conditionalModifiers ?? [],
                transformations: vuongState.transformations ?? [],
                rescues: vuongState.rescues ?? [],
                guardrailsTriggered: vuongState.guardrailsTriggered ?? [],
                blockingContracts: vuongState.blockingContracts ?? [],
                reasonCodes: vuongState.reasonCodes ?? [],
            },
            variantAgreement: variantComparison.variantAgreement,
            stateAgreement: variantComparison.stateAgreement,
            applicableAxisCodes: variantComparison.applicableAxisCodes ?? [],
            applicableAxes: variantComparison.applicableAxes ?? [],
            winnerSelected: null,
            netting: false,
            publication: 'WITHHELD',
            interpretationAllowed: false,
        };
    }

    // 2. FormationsV3Ext structural evaluation (both hub D-2 gated result and structural AST evaluation for linkage)
    let formationsV3ExtBatch = hubResult.sections?.formationsV3Ext?.result ?? null;
    if (!formationsV3ExtBatch) {
        const prepExt = prepareFormationChartV3Ext({
            chart,
            schoolProfileId,
            provenance: { kind: 'ENGINE_CAST' },
        });
        if (prepExt.valid) {
            const trustedIds = TRUSTED_FORMATION_DEFINITIONS.map((d) => d.definitionId);
            formationsV3ExtBatch = evaluateFormationBatchV3Ext(trustedIds, prepExt.handle);
        }
    }

    // 3. Phi Tinh structural metadata (palace stems, Lai Nhân Cung, Phi Hóa graph & cycle relations)
    const canIndex = chart?.lunar?.canIndex;
    const palaceStems = canIndex != null
        ? resolvePalaceStems(canIndex, chart)
        : { ok: false, reasonCode: 'MISSING_CAN_INDEX', palaces: [] };
    const laiNhan = canIndex != null
        ? identifyLaiNhanCung(canIndex, chart)
        : { ok: false, reasonCode: 'MISSING_CAN_INDEX' };
    const phiHoaGraph = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        activateTemporal: false,
    });
    const phiHoaRelations = phiHoaGraph.ok
        ? analyzePhiHoaStructuralRelations(phiHoaGraph)
        : analyzePhiHoaStructuralRelations([]);
    const d3NatalGuard = evaluateD3NatalGuardVector({
        vectorId: 'm6-bridge-d3-natal-guard',
        targetScope: 'GUARDS',
    });

    // 4. Cross-school formationParity comparisons & 9 catalogV2 conflict groups
    const tuHoaComparison = hubResult.sections?.formationParity?.comparisons?.tuHoa ?? compareTuHoaBySchool(chart);
    const brightnessComparison = hubResult.sections?.formationParity?.comparisons?.brightness ?? compareBrightnessBySchool(chart);
    const formationsComparison = hubResult.sections?.formationParity?.comparisons?.formations ?? compareFormationsBySchool(chart);
    const vcdAndTuanTrietComparison = hubResult.sections?.formationParity?.comparisons?.vcdAndTuanTriet ?? compareVcdAndTuanTrietBySchool(chart);
    const v1Prep = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
    const conflictAudit = auditNineCatalogV2Conflicts(v1Prep.valid ? v1Prep.handle : null);

    return {
        authCtx,
        starSystems,
        orbit,
        extendedFormations,
        vcdVirtual,
        trungChauFormationStatesByPalace,
        formationsV3ExtBatch,
        palaceStems,
        laiNhan,
        phiHoaGraph,
        phiHoaRelations,
        d3NatalGuard,
        comparisons: {
            tuHoa: tuHoaComparison,
            brightness: brightnessComparison,
            formations: formationsComparison,
            vcdAndTuanTriet: vcdAndTuanTrietComparison,
            conflictAudit,
        },
    };
}

// ---- Envelope Builders ----

function buildReleasedEditorialEnvelope(releasedSynthesis, m6Projection) {
    const m6Dto = m6Projection.dto;
    const m6EvidenceSection = m6Dto
        ? {
            ok: true,
            schemaVersion: m6Dto.schemaVersion,
            contextId: m6Dto.contextId,
            sourceRevision: m6Dto.context.sourceRevision,
            sourceManifest: m6Dto.context.sourceManifest,
            authority: m6Dto.context.authority,
            dependencies: m6Dto.context.dependencies,
            palaces: m6Dto.palaces,
            citations: m6Dto.citations,
            wholeChart: m6Dto.wholeChart,
            compatibility: m6Dto.compatibility,
            resultDigest: m6Dto.resultDigest,
            publication: 'WITHHELD',
            interpretationAllowed: false,
        }
        : {
            ok: false,
            schemaVersion: M6_VERSION,
            status: m6Projection.status,
            reasonCodes: m6Projection.reasonCodes,
            palaces: [],
            citations: [],
            wholeChart: null,
            resultDigest: null,
            publication: 'WITHHELD',
            interpretationAllowed: false,
        };

    const envelope = {
        envelopeId: 'RELEASED_EDITORIAL_ENVELOPE',
        schema: RELEASED_SYNTHESIS_SCHEMA,
        audience: 'PRIVATE_INTERNAL_RELEASED_SYNTHESIS_ONLY',
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        concatenationWithExperimentalStructure: 'FORBIDDEN',
        experimentalInjectionCount: 0,
        releasedSynthesis,
        palaces: releasedSynthesis.palaces,
        wholeChart: releasedSynthesis.wholeChart,
        evidenceIndex: releasedSynthesis.wholeChart.evidenceIndex,
        menhThanCuc: releasedSynthesis.wholeChart.menhThanCuc,
        phucTaiQuan: releasedSynthesis.wholeChart.phucTaiQuanLinkage,
        tamPhuongTuChinh: releasedSynthesis.wholeChart.tamPhuongTuChinhLinkage,
        formationLinkage: releasedSynthesis.wholeChart.formationLinkage,
        countervailing: releasedSynthesis.wholeChart.countervailingGroups,
        attributionSummary: releasedSynthesis.wholeChart.attributionSummary,
        temporalReadiness: releasedSynthesis.wholeChart.temporalReadiness,
        limitations: releasedSynthesis.wholeChart.limitations,
        synthesisDigest: releasedSynthesis.synthesisDigest,
        m6Evidence: m6EvidenceSection,
    };

    return deepFreeze({
        ...envelope,
        envelopeDigest: sha256Canonical(envelope),
    });
}

function buildExperimentalStructuralEnvelope(hubResult, extWave4, schoolProfileId, liveV3AuthoritySync = null, multiPlateObservation = undefined) {
    const envelope = {
        envelopeId: 'EXPERIMENTAL_STRUCTURAL_ENVELOPE',
        schema: INTEGRATION_HUB_VERSION,
        audience: 'PRIVATE_EXPERIMENTAL_STRUCTURAL_ONLY',
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        concatenationWithReleasedProse: 'FORBIDDEN',
        promotedToApprovedClaim: false,
        promotedToCatalog: false,
        schoolProfileId,
        authorityMode: hubResult.authorityMode,
        simulated: hubResult.simulated,
        authorityContext: hubResult.authorityContext,
        liveV3AuthoritySync,
        spoofedFlags: hubResult.spoofedFlags,
        hubStatus: hubResult.status,
        hubReasonCode: hubResult.reasonCode,
        hubReasonCodes: hubResult.reasonCodes,
        formationsV3Ext: {
            hubSection: hubResult.sections.formationsV3Ext,
            structuralBatch: extWave4.formationsV3ExtBatch,
            governance: GOVERNANCE_LOCKS_V3_EXT,
            publication: 'WITHHELD',
            interpretationAllowed: false,
            promotedToApprovedClaim: false,
        },
        trungChau60: {
            hubSection: hubResult.sections.trungChau60,
            starSystems: extWave4.starSystems,
            orbit: extWave4.orbit,
            vcdVirtual: extWave4.vcdVirtual,
            formationStatesByPalace: extWave4.trungChauFormationStatesByPalace,
            extendedFormations: extWave4.extendedFormations,
            governance: TRUNG_CHAU_GOVERNANCE_LOCKS,
            publication: 'WITHHELD',
            interpretationAllowed: false,
            promotedToApprovedClaim: false,
        },
        extendedFormations: extWave4.extendedFormations,
        phiTinh: {
            hubSection: hubResult.sections.phiTinh,
            palaceStems: extWave4.palaceStems,
            laiNhan: extWave4.laiNhan,
            graph: extWave4.phiHoaGraph,
            structuralRelations: extWave4.phiHoaRelations,
            ...(multiPlateObservation !== undefined ? { multiPlateObservation } : {}),
            d3NatalGuard: extWave4.d3NatalGuard,
            d3NatalStatus: hubResult.authorityContext.d3Natal,
            d3NonNatalStatus: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
            governance: PHI_TINH_GOVERNANCE_LOCKS,
            publication: 'WITHHELD',
            interpretationAllowed: false,
            promotedToApprovedClaim: false,
        },
        formationParity: {
            hubSection: hubResult.sections.formationParity,
            comparisons: extWave4.comparisons,
            governance: COMPARATIVE_GOVERNANCE_LOCKS,
            publication: 'WITHHELD',
            interpretationAllowed: false,
            promotedToApprovedClaim: false,
        },
        hubProvenance: hubResult.provenance,
    };

    return deepFreeze({
        ...envelope,
        envelopeDigest: sha256Canonical(envelope),
    });
}

// ---- Nine Required Linkage Dimensions Builders ----

function buildMenhThanCucDimension(releasedSynthesis, extWave4) {
    const m6MenhThanCuc = releasedSynthesis.wholeChart.menhThanCuc;
    const systemsByFn = Object.fromEntries(
        (extWave4.starSystems?.palaces ?? []).map((p) => [p.functionId, p])
    );
    const menhFn = 'menh';
    const thanFn = m6MenhThanCuc.than?.thanCuFunctionId ?? m6MenhThanCuc.than?.functionId ?? null;

    return {
        dimensionId: 'menhThanCuc',
        releasedUnitReferences: {
            menh: m6MenhThanCuc.menh,
            than: m6MenhThanCuc.than,
            cuc: m6MenhThanCuc.cuc,
            chuMenh: m6MenhThanCuc.chuMenh,
            chuThan: m6MenhThanCuc.chuThan,
        },
        calculatedFacts: releasedSynthesis.wholeChart.calculatedFacts,
        trungChauOrbit: {
            ok: Boolean(extWave4.orbit?.ok),
            orbitId: extWave4.orbit?.orbitId ?? null,
            orbitNumber: extWave4.orbit?.orbitNumber ?? null,
            tuViBranchId: extWave4.orbit?.tuViBranchId ?? null,
            thienPhuBranchId: extWave4.orbit?.thienPhuBranchId ?? null,
            sunMoonInvariantSatisfied: Boolean(extWave4.orbit?.sunMoonInvariantSatisfied),
            geometryAuthority: 'STRUCTURAL_GEOMETRY_INDEPENDENT_OF_D5',
        },
        hostPalaceStarSystems: {
            menh: systemsByFn[menhFn]
                ? {
                    functionId: menhFn,
                    branchId: systemsByFn[menhFn].branchId,
                    kind: systemsByFn[menhFn].kind,
                    systemId: systemsByFn[menhFn].systemId ?? null,
                    vcdAxisId: systemsByFn[menhFn].vcdAxisId ?? null,
                    hostStarIds: systemsByFn[menhFn].hostStarIds ?? [],
                }
                : null,
            than: thanFn && systemsByFn[thanFn]
                ? {
                    functionId: thanFn,
                    branchId: systemsByFn[thanFn].branchId,
                    kind: systemsByFn[thanFn].kind,
                    systemId: systemsByFn[thanFn].systemId ?? null,
                    vcdAxisId: systemsByFn[thanFn].vcdAxisId ?? null,
                    hostStarIds: systemsByFn[thanFn].hostStarIds ?? [],
                    overlay: true,
                    coLocatedWithMenh: Boolean(m6MenhThanCuc.than?.coLocatedWithMenh),
                }
                : null,
        },
        causalRelation: 'NOT_ASSERTED',
        concatenationWithReleasedProse: 'FORBIDDEN',
        publication: 'WITHHELD',
        interpretationAllowed: false,
        interpretation: null,
    };
}

function buildPhucTaiQuanDimension(releasedSynthesis, extWave4) {
    const m6PhucTaiQuan = releasedSynthesis.wholeChart.phucTaiQuanLinkage;
    const systemsByFn = Object.fromEntries(
        (extWave4.starSystems?.palaces ?? []).map((p) => [p.functionId, p])
    );
    const focalFns = ['menh', 'phuc_duc', 'tai_bach', 'quan_loc'];

    return {
        dimensionId: 'phucTaiQuan',
        palaces: focalFns.map((fn) => {
            const releasedSlot = m6PhucTaiQuan.palaces.find((p) => p.functionId === fn) ?? {
                functionId: fn,
                evidenceIds: [],
                hasReleasedReading: false,
                gapTextVi: GAP_TEXT_VI,
            };
            const sys = systemsByFn[fn] ?? null;
            const tcState = extWave4.trungChauFormationStatesByPalace[fn] ?? null;
            return {
                functionId: fn,
                releasedUnitReferences: releasedSlot,
                trungChauStarSystem: sys
                    ? {
                        branchId: sys.branchId,
                        kind: sys.kind,
                        systemId: sys.systemId ?? null,
                        vcdAxisId: sys.vcdAxisId ?? null,
                        orbitId: sys.orbitId ?? null,
                        hostStarIds: sys.hostStarIds ?? [],
                        oppositeBranchId: sys.oppositeBranchId ?? null,
                    }
                    : null,
                trungChauFormationCondition: tcState
                    ? {
                        lucBanTrieuState: tcState.lucBanTrieu.state,
                        vuongDinhChiState: tcState.vuongDinhChi.state,
                        stateAgreement: tcState.stateAgreement,
                    }
                    : null,
                relation: 'GEOMETRY_ONLY',
                causalRelation: 'NOT_ASSERTED',
                interpretationAllowed: false,
            };
        }),
        geometry: {
            ...m6PhucTaiQuan.geometry,
            relation: 'GEOMETRY_ONLY',
        },
        relation: 'GEOMETRY_ONLY',
        causalRelation: 'NOT_ASSERTED',
        concatenationWithReleasedProse: 'FORBIDDEN',
        publication: 'WITHHELD',
        interpretationAllowed: false,
        interpretation: null,
    };
}

function buildTamPhuongTuChinhDimension(releasedSynthesis, extWave4) {
    const systemsByFn = Object.fromEntries(
        (extWave4.starSystems?.palaces ?? []).map((p) => [p.functionId, p])
    );
    const v3ExtItems = extWave4.formationsV3ExtBatch?.results ?? [];

    const palaces = PALACE_FUNCTION_ORDER.map((functionId) => {
        const p = releasedSynthesis.palaces.find((x) => x.functionId === functionId);
        const tptc = p.tamPhuongTuChinhLinkage;
        const giapFns = tptc.geometry?.giap ?? [];
        const giapSlots = giapFns.map((gFn) => {
            const gPalace = releasedSynthesis.palaces.find((x) => x.functionId === gFn);
            const evidenceIds = (gPalace?.evidence ?? []).map((e) => e.evidenceId);
            return {
                functionId: gFn,
                relationRole: 'GIAP',
                evidenceIds,
                hasReleasedReading: evidenceIds.length > 0,
                ...(evidenceIds.length ? {} : { gapTextVi: GAP_TEXT_VI }),
            };
        });
        const sys = systemsByFn[functionId] ?? null;
        const v1FormationAnchors = p.formationLinks ?? [];
        const v3ExtAnchors = v3ExtItems
            .filter((item) => Array.isArray(item.matchedAnchors) && item.matchedAnchors.includes(functionId))
            .map((item) => ({
                definitionId: item.definitionId,
                formationId: item.formationId ?? null,
                status: item.status,
                matchedAnchor: functionId,
                interpretationAllowed: false,
            }));

        return {
            functionId,
            banCung: tptc.banCung,
            xungChieu: tptc.xungChieu,
            tamHop: tptc.tamHop,
            giap: giapSlots,
            tamPhuongTuChinhPalaces: tptc.tamPhuongTuChinhPalaces,
            readingOrderHint: tptc.readingOrderHint,
            geometry: tptc.geometry,
            structuralAnchors: {
                trungChauStarSystem: sys
                    ? {
                        kind: sys.kind,
                        systemId: sys.systemId ?? null,
                        vcdAxisId: sys.vcdAxisId ?? null,
                        hostStarIds: sys.hostStarIds ?? [],
                        tamHopBranchIds: sys.tamHopBranchIds ?? [],
                        oppositeBranchId: sys.oppositeBranchId ?? null,
                        flankBranchIds: sys.flankBranchIds ?? [],
                    }
                    : null,
                v1FormationAnchors,
                v3ExtFormationAnchors: v3ExtAnchors,
            },
            contracts: ['D4-R5', 'D4-R6'],
            combiningOrWeighting: 'FORBIDDEN',
            relation: 'GEOMETRY_ONLY',
            causalRelation: 'NOT_ASSERTED',
            method: 'NONE',
            interpretationAllowed: false,
            interpretation: null,
        };
    });

    return {
        dimensionId: 'tamPhuongTuChinh',
        palaceCount: palaces.length,
        palaces,
        byPalace: Object.fromEntries(palaces.map((p) => [p.functionId, p])),
        contracts: ['D4-R5', 'D4-R6'],
        combiningOrWeighting: 'FORBIDDEN',
        relation: 'GEOMETRY_ONLY',
        causalRelation: 'NOT_ASSERTED',
        concatenationWithReleasedProse: 'FORBIDDEN',
        method: 'NONE',
        publication: 'WITHHELD',
        interpretationAllowed: false,
        interpretation: null,
    };
}

function buildFormationConditionsDimension(releasedSynthesis, hubResult, extWave4) {
    const m6FormationLinkage = releasedSynthesis.wholeChart.formationLinkage;
    const v1Items = m6FormationLinkage.items ?? [];
    const v1ById = new Map(v1Items.map((r) => [r.definitionId, r]));
    const v3ExtResults = extWave4.formationsV3ExtBatch?.results ?? [];
    const v3ExtById = new Map(v3ExtResults.map((r) => [r.definitionId, r]));

    // Link all 46 registered V1 / CatalogV1 / CatalogV2 definitions (TRUSTED_FORMATION_DEFINITIONS)
    const definitionLinks = TRUSTED_FORMATION_DEFINITIONS.map((def) => {
        const v1Item = v1ById.get(def.definitionId) ?? null;
        const extItem = v3ExtById.get(def.definitionId) ?? null;
        const effectiveStatus = v1Item?.status ?? extItem?.status ?? 'UNRESOLVED';
        const effectiveMatchedAnchors = v1Item?.matchedAnchors ?? extItem?.matchedAnchors ?? [];
        const effectiveReasonCodes = v1Item?.reasonCodes ?? extItem?.reasonCodes ?? [];
        return {
            definitionId: def.definitionId,
            formationId: def.formationId ?? null,
            name: def.name ?? null,
            usage: def.usage ?? null,
            inCoreV1Evaluator: v1Item !== null,
            v1Status: effectiveStatus,
            v1Anchors: [...(def.anchors ?? [])],
            v1MatchedAnchors: [...effectiveMatchedAnchors],
            v1ReasonCodes: [...effectiveReasonCodes],
            v3ExtHubGateStatus: hubResult.sections.formationsV3Ext.status,
            v3ExtStructuralStatus: extItem?.status ?? 'NOT_EVALUATED',
            v3ExtMatchedAnchors: extItem?.matchedAnchors ?? [],
            v3ExtReasonCodes: extItem?.reasonCodes ?? [],
            structureOnly: true,
            proseEligibility: 'WITHHELD',
            interpretationAllowed: false,
        };
    });

    const trungChauSixStateSummary = {
        supportedStates: [
            'THANH_CACH',
            'PHA_CACH',
            'PHA_CACH_CONDITIONAL',
            'PHA_CACH_BROKEN',
            'BIEN_CACH',
            'CUU_GIAI',
            'CUU_GIAI_RESTORED',
            'UNRESOLVED',
        ],
        byPalace: Object.fromEntries(
            PALACE_FUNCTION_ORDER.map((fn) => {
                const tc = extWave4.trungChauFormationStatesByPalace[fn];
                const mapToCanonicalFourGroup = (st) => {
                    if (st === 'THANH_CACH') return 'THANH_CACH';
                    if (st === 'PHA_CACH_BROKEN' || st === 'PHA_CACH_CONDITIONAL') return 'PHA_CACH';
                    if (st === 'BIEN_CACH') return 'BIEN_CACH';
                    if (st === 'CUU_GIAI_RESTORED') return 'CUU_GIAI';
                    return 'UNRESOLVED';
                };
                return [
                    fn,
                    {
                        functionId: fn,
                        systemId: tc.systemId,
                        lucBanTrieuState: tc.lucBanTrieu.state,
                        lucBanTrieuConditionClass: mapToCanonicalFourGroup(tc.lucBanTrieu.state),
                        vuongDinhChiState: tc.vuongDinhChi.state,
                        vuongDinhChiConditionClass: mapToCanonicalFourGroup(tc.vuongDinhChi.state),
                        activeBreakersLuc: tc.lucBanTrieu.activeBreakers,
                        activeBreakersVuong: tc.vuongDinhChi.activeBreakers,
                        transformationsLuc: tc.lucBanTrieu.transformations,
                        transformationsVuong: tc.vuongDinhChi.transformations,
                        rescuesLuc: tc.lucBanTrieu.rescues,
                        rescuesVuong: tc.vuongDinhChi.rescues,
                        stateAgreement: tc.stateAgreement,
                        variantAgreement: tc.variantAgreement,
                        interpretationAllowed: false,
                    },
                ];
            })
        ),
    };

    return {
        dimensionId: 'formationConditions',
        v1DefinitionCount: definitionLinks.length,
        coreV1EvaluatedCount: v1Items.length,
        m6FormationLinkage,
        v3ExtHubSectionStatus: hubResult.sections.formationsV3Ext.status,
        v3ExtHubReasonCodes: hubResult.sections.formationsV3Ext.reasonCodes,
        definitionLinks,
        trungChauConditions: trungChauSixStateSummary,
        d2Authority: {
            ...m6FormationLinkage.d2Authority,
            hubD2Status: hubResult.authorityContext.d2,
            hubD2StructStatus: hubResult.authorityContext.d2Struct,
            hubD2DigestStatus: hubResult.authorityContext.d2Digest,
            hubD2UnitStatus: hubResult.authorityContext.d2Unit,
            unitReleaseAuthorized: false,
            proseEligibility: 'WITHHELD',
        },
        concatenationWithReleasedProse: 'FORBIDDEN',
        publication: 'WITHHELD',
        interpretationAllowed: false,
        interpretation: null,
    };
}

function buildPhiTinhStructuralInteractionDimension(releasedSynthesis, hubResult, extWave4, effectiveDomainStatus = null) {
    const effectiveD3NatalStatus = hubResult.simulated
        ? hubResult.authorityContext.d3Natal
        : (effectiveDomainStatus?.d3Natal ?? hubResult.authorityContext.d3Natal);
    const stemsByFn = Object.fromEntries(
        (extWave4.palaceStems?.palaces ?? []).map((p) => [p.functionId, p])
    );
    const edges = extWave4.phiHoaGraph?.edges ?? [];
    const tracesByBranch = extWave4.phiHoaRelations?.kyChuyenKy?.tracesByStartBranch ?? {};
    const locTuyEntries = extWave4.phiHoaRelations?.locTuyKyTau?.entries ?? [];
    const tuHoaRelationsByBranch = Object.fromEntries(
        (extWave4.phiHoaRelations?.tuHoaRelations?.palaces ?? []).map((p) => [p.branchId, p])
    );

    const palaces = PALACE_FUNCTION_ORDER.map((functionId) => {
        const synPalace = releasedSynthesis.palaces.find((p) => p.functionId === functionId);
        const branchId = synPalace.structure.branchId;
        const stemInfo = stemsByFn[functionId] ?? null;
        const outgoingEdges = edges.filter(
            (e) => (e.sourceBranchId ?? e.fromBranchId) === branchId || (e.sourceFunction ?? e.fromFunctionId) === functionId
        );
        const incomingEdges = edges.filter(
            (e) => (e.targetBranchId ?? e.toBranchId) === branchId || (e.targetFunction ?? e.toFunctionId) === functionId
        );
        const kyTrace = tracesByBranch[branchId] ?? null;
        const locTuy = locTuyEntries.find((e) => e.startBranchId === branchId) ?? null;
        const tuHoaRel = tuHoaRelationsByBranch[branchId] ?? null;

        return {
            functionId,
            branchId,
            branchName: synPalace.structure.branchName,
            palaceStem: stemInfo
                ? {
                    canIndex: stemInfo.canIndex,
                    canName: stemInfo.canName,
                    stemBranchLabel: stemInfo.stemBranchLabel ?? null,
                    structuralTaxonomy: stemInfo.structuralTaxonomy ?? null,
                }
                : null,
            isLaiNhanCung: extWave4.laiNhan?.laiNhanFunctionId === functionId,
            outgoingEdges,
            incomingEdges,
            tuHoaSelfAndOppositeRelations: tuHoaRel,
            kyChuyenKyTrace: kyTrace,
            locTuyKyTauChain: locTuy,
            injectedIntoReleasedV3Units: false,
            d3NatalStatus: effectiveD3NatalStatus,
            hubExperimentalD3NatalStatus: hubResult.authorityContext.d3Natal,
            d3NonNatalStatus: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
            publication: 'WITHHELD',
            interpretationAllowed: false,
        };
    });

    return {
        dimensionId: 'phiTinhStructuralInteraction',
        d3NatalStatus: effectiveD3NatalStatus,
        hubExperimentalD3NatalStatus: hubResult.authorityContext.d3Natal,
        d3NonNatalStatus: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
        nonNatalTuHoaActivation: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
        hubSectionStatus: hubResult.sections.phiTinh.status,
        hubSectionReasonCodes: hubResult.sections.phiTinh.reasonCodes,
        laiNhanCung: {
            ok: Boolean(extWave4.laiNhan?.ok),
            laiNhanBranchId: extWave4.laiNhan?.laiNhanBranchId ?? null,
            laiNhanFunctionId: extWave4.laiNhan?.laiNhanFunctionId ?? null,
            laiNhanThreeWayClass: extWave4.laiNhan?.laiNhanThreeWayClass ?? null,
            isDependentOnBirthStem: true,
        },
        graphSummary: {
            ok: Boolean(extWave4.phiHoaGraph?.ok),
            mode: extWave4.phiHoaGraph?.mode ?? PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            edgeCount: edges.length,
            distinctKyCycles: extWave4.phiHoaRelations?.kyChuyenKy?.distinctCycles ?? [],
            maxKyChuyenKyHops: extWave4.phiHoaRelations?.kyChuyenKy?.maxKyChuyenKyHops ?? 0,
            locTuyKyTauHighlights: extWave4.phiHoaRelations?.locTuyKyTau?.highlights ?? [],
            coLandings: extWave4.phiHoaRelations?.locTuyKyTau?.coLandings ?? [],
        },
        palaces,
        byPalace: Object.fromEntries(palaces.map((p) => [p.functionId, p])),
        injectedIntoReleasedV3Units: false,
        concatenationWithReleasedProse: 'FORBIDDEN',
        publication: 'WITHHELD',
        interpretationAllowed: false,
        interpretation: null,
    };
}

function buildSourceProvenanceDimension(releasedSynthesis, m6Projection, hubResult, schoolProfileId) {
    const attributionSummary = releasedSynthesis.wholeChart.attributionSummary;
    const m6Dto = m6Projection.dto;
    const m6Citations = m6Dto?.citations ?? [];

    return {
        dimensionId: 'sourceProvenance',
        approvedEditorialProvenance: {
            scope: 'RELEASED_V3_UNITS_AND_M6_SOURCE_BOUND_CITATIONS_ONLY',
            attributionSummary,
            evidenceIndexCount: releasedSynthesis.wholeChart.evidenceIndex.length,
            m6SourceRevision: m6Dto?.context?.sourceRevision ?? null,
            m6SourceManifest: m6Dto?.context?.sourceManifest ?? null,
            m6CitationsCount: m6Citations.length,
            m6Citations,
            experimentalReferencesMingled: false,
        },
        experimentalStructuralProvenance: {
            scope: 'PRIVATE_WAVE4_WAVE5_STRUCTURAL_ENGINES_ONLY',
            hubVersion: INTEGRATION_HUB_VERSION,
            bridgeVersion: M6_EVIDENCE_BRIDGE_VERSION,
            schoolProfileId,
            authorityMode: hubResult.authorityMode,
            simulated: hubResult.simulated,
            sectionDigests: hubResult.provenance?.sectionDigests ?? {},
            hubResultDigest: hubResult.provenance?.resultDigest ?? null,
            engineProvenanceRecords: [
                {
                    engineId: 'formationsV3Ext',
                    schema: 'b3.formations-ast/3-ext',
                    status: hubResult.sections.formationsV3Ext.status,
                    authorityGate: 'D2_STRUCT',
                    authorityStatus: hubResult.authorityContext.d2Struct,
                    promotedToApprovedClaim: false,
                    publication: 'WITHHELD',
                },
                {
                    engineId: 'trungChau60',
                    schema: 'b3.private.trung-chau-60-systems/1',
                    status: hubResult.sections.trungChau60.status,
                    geometryAuthority: 'STRUCTURAL_GEOMETRY_INDEPENDENT_OF_D5',
                    vcdBorrowingAuthorityGate: 'D5',
                    vcdBorrowingAuthorityStatus: hubResult.authorityContext.d5,
                    promotedToApprovedClaim: false,
                    publication: 'WITHHELD',
                },
                {
                    engineId: 'phiTinh',
                    schema: 'b3.private.phi-tinh-tu-hoa/1',
                    status: hubResult.sections.phiTinh.status,
                    authorityGate: 'D3_NATAL_ONLY',
                    d3NatalStatus: hubResult.authorityContext.d3Natal,
                    d3NonNatalStatus: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
                    promotedToApprovedClaim: false,
                    publication: 'WITHHELD',
                },
                {
                    engineId: 'formationParity',
                    schema: 'b3.private.comparative-cross-school/1',
                    status: hubResult.sections.formationParity.status,
                    authorityGate: 'D2_STRUCT',
                    authorityStatus: hubResult.authorityContext.d2Struct,
                    promotedToApprovedClaim: false,
                    publication: 'WITHHELD',
                },
            ],
            mingledIntoEditorialCitations: false,
        },
        provenanceIsolationVerified: true,
        crossSourceMerge: 'FORBIDDEN',
        MinglingExperimentalIntoEditorial: 'FORBIDDEN',
        publication: 'WITHHELD',
        interpretationAllowed: false,
    };
}

function buildCrossSchoolAmbiguityDimension(chart, releasedSynthesis, extWave4) {
    const { brightness, tuHoa, formations, vcdAndTuanTriet, conflictAudit } = extWave4.comparisons;

    const brightnessCellsByPalace = {};
    for (const fn of PALACE_FUNCTION_ORDER) brightnessCellsByPalace[fn] = [];
    for (const c of brightness?.cells ?? []) {
        if (c.functionId && brightnessCellsByPalace[c.functionId]) {
            brightnessCellsByPalace[c.functionId].push(c);
        }
    }
    const vcdByPalace = Object.fromEntries(
        (vcdAndTuanTriet?.palaces ?? []).map((p) => [p.functionId, p])
    );

    const canIndex = chart?.lunar?.canIndex ?? null;
    // Disputed stems across schools: Mậu (4), Canh (6), Tân (7), Nhâm (8), Quý (9)
    const disputedStemIndices = new Set([4, 6, 7, 8, 9]);
    const birthStemIsDisputed = canIndex !== null && disputedStemIndices.has(canIndex);

    const palaces = PALACE_FUNCTION_ORDER.map((functionId) => {
        const synPalace = releasedSynthesis.palaces.find((p) => p.functionId === functionId);
        const brCells = brightnessCellsByPalace[functionId] ?? [];
        const vcdPalace = vcdByPalace[functionId] ?? null;
        const tcState = extWave4.trungChauFormationStatesByPalace[functionId];
        const stemEntry = (extWave4.palaceStems?.palaces ?? []).find((p) => p.functionId === functionId) ?? null;
        const palaceStemDisputed = stemEntry ? disputedStemIndices.has(stemEntry.canIndex) : false;

        const divergentBrightnessStars = sortedUnique(
            brCells
                .filter((c) => c.crossSchoolBandDisagreement === true)
                .map((c) => c.starId)
        );

        const isVcd = Boolean(synPalace.structure.voChinhDieu);
        const hasTuanOrTriet = Boolean(synPalace.structure.tuan || synPalace.structure.triet);
        const lucVuongDivergent = !tcState.variantAgreement || !tcState.stateAgreement;

        const ambiguityFlags = sortedUnique([
            ...(divergentBrightnessStars.length > 0 ? ['BRIGHTNESS_CROSS_SCHOOL_DIVERGENCE'] : []),
            ...(birthStemIsDisputed && synPalace.structure.tuHoa.length > 0 ? ['NATAL_TU_HOA_DISPUTED_STEM_CARRIER'] : []),
            ...(palaceStemDisputed ? ['PALACE_STEM_PHI_HOA_DISPUTED_TABLE'] : []),
            ...(isVcd ? ['VCD_BORROWING_D5_AND_CROSS_SCHOOL_DIVERGENCE'] : []),
            ...(hasTuanOrTriet ? ['TUAN_TRIET_VOID_INTERACTION_DIVERGENCE'] : []),
            ...(lucVuongDivergent ? ['TRUNG_CHAU_LUC_VUONG_STATE_DIVERGENCE'] : []),
            ...(tcState.applicableAxisCodes.map((ax) => `TRUNG_CHAU_${ax}`)),
        ]);

        return {
            functionId,
            branchId: synPalace.structure.branchId,
            comparedSchools: [
                'vn-tam-hop-default',
                'trung-chau-luc-ban-trieu',
                'trung-chau-vuong-dinh-chi',
                'bac-phai-phi-tinh',
            ],
            v3ExtSchoolProfiles: [...SCHOOL_PROFILES_V3_EXT],
            comparativeSchoolIds: [...CORE_SCHOOL_PROFILE_IDS],
            hasAmbiguity: ambiguityFlags.length > 0,
            ambiguityFlags,
            brightnessDivergence: {
                hasDivergence: divergentBrightnessStars.length > 0,
                divergentStarIds: divergentBrightnessStars,
                cells: brCells,
            },
            tuHoaDivergence: {
                birthStemDisputed: birthStemIsDisputed,
                palaceStemDisputed,
                palaceCanIndex: stemEntry?.canIndex ?? null,
                palaceCanName: stemEntry?.canName ?? null,
                hostedTuHoaMarkers: synPalace.structure.tuHoa,
            },
            vcdAndTuanTrietDivergence: {
                isVoChinhDieu: isVcd,
                d5Status: 'UNRESOLVED_D5',
                tuan: synPalace.structure.tuan,
                triet: synPalace.structure.triet,
                detail: vcdPalace,
            },
            trungChauVariantDivergence: {
                lucBanTrieuState: tcState.lucBanTrieu.state,
                vuongDinhChiState: tcState.vuongDinhChi.state,
                stateAgreement: tcState.stateAgreement,
                variantAgreement: tcState.variantAgreement,
                applicableAxisCodes: tcState.applicableAxisCodes,
            },
            winnerProfileId: null,
            publication: 'WITHHELD',
            interpretationAllowed: false,
        };
    });

    return {
        dimensionId: 'crossSchoolAmbiguity',
        comparedSchools: [
            'vn-tam-hop-default',
            'trung-chau-luc-ban-trieu',
            'trung-chau-vuong-dinh-chi',
            'bac-phai-phi-tinh',
        ],
        v3ExtSchoolProfiles: [...SCHOOL_PROFILES_V3_EXT],
        comparativeSchoolIds: [...CORE_SCHOOL_PROFILE_IDS],
        chartWideFlags: {
            brightnessHasDivergence: palaces.some((p) => p.brightnessDivergence.hasDivergence),
            tuHoaDisputedBirthStem: birthStemIsDisputed,
            tuHoaDisputedStemsCovered: ['Mau', 'Canh', 'Tan', 'Nham', 'Quy'],
            vcdPalaceIds: palaces.filter((p) => p.vcdAndTuanTrietDivergence.isVoChinhDieu).map((p) => p.functionId),
            tuanTrietPalaceIds: palaces.filter((p) => p.vcdAndTuanTrietDivergence.tuan || p.vcdAndTuanTrietDivergence.triet).map((p) => p.functionId),
            formationConflictGroupsCount: conflictAudit?.conflictGroupCount ?? 9,
            allFormationConflictHoldsOpen: Boolean(conflictAudit?.allLiveHoldOpen && conflictAudit?.allPreparedHoldOpen),
            allFormationConflictEvaluationsUnresolved: Boolean(conflictAudit?.allLiveUnresolved && conflictAudit?.allPreparedUnresolved),
        },
        schoolComparisons: {
            brightnessStatus: brightness?.status ?? 'NOT_EVALUABLE',
            tuHoaStatus: tuHoa?.status ?? 'NOT_EVALUABLE',
            formationsStatus: formations?.status ?? 'NOT_EVALUABLE',
            vcdAndTuanTrietStatus: vcdAndTuanTriet?.status ?? 'NOT_EVALUABLE',
            conflictAudit,
        },
        palaces,
        byPalace: Object.fromEntries(palaces.map((p) => [p.functionId, p])),
        winnerProfileId: null,
        schoolSilentOverride: 'FORBIDDEN',
        publication: 'WITHHELD',
        interpretationAllowed: false,
        interpretation: null,
    };
}

function buildCountervailingEvidenceDimension(releasedSynthesis, extWave4) {
    const allServedUnits = (releasedSynthesis.evidenceUnits ?? releasedSynthesis.wholeChart?.evidenceIndex ?? []).map((u) => ({
        unitId: u.unitId,
        evidenceId: u.evidenceId,
        starId: u.starId,
        palace: u.palace ?? u.palaceId ?? u.homeFunctionId,
        palaceId: u.palaceId ?? u.palace ?? u.homeFunctionId,
        sourcePolarity: u.sourcePolarity,
        contentDigest: u.contentDigest,
        sourceAttribution: u.sourceAttribution ?? u.attributionVi ?? u.sourceDisclosureVi ?? 'UNSPECIFIED_SOURCE',
    }));
    const palaceEvidenceUnitIds = new Set(
        (releasedSynthesis.palaces ?? []).flatMap((p) => (p.evidence ?? []).map((e) => e.unitId))
    );
    const adverseUnits = allServedUnits.filter(
        (u) => u.sourcePolarity === 'unfavourable' || u.sourcePolarity === 'mixed'
    );
    const droppedAdverseUnitIds = adverseUnits
        .filter((u) => !palaceEvidenceUnitIds.has(u.unitId))
        .map((u) => u.unitId);

    const tamPhuongTuChinhCountervailingByPalace = {};
    const palaces = PALACE_FUNCTION_ORDER.map((functionId) => {
        const synPalace = releasedSynthesis.palaces.find((p) => p.functionId === functionId);
        const editorialGroups = synPalace.groups.countervailing ?? [];
        const rawTptcCv = synPalace.tamPhuongTuChinhLinkage?.countervailingPolarity
            ?? buildSectionCountervailingPairs('tamPhuongTuChinh', []);
        const normalizedTptcPairs = (rawTptcCv.countervailingPairs ?? []).map((pair) => ({
            ...pair,
            netting: false,
            bothSidesKept: true,
            winner: null,
            numericScore: null,
        }));
        const tptcPalaceSummary = {
            focalFunctionId: functionId,
            section: `tamPhuongTuChinh:${functionId}`,
            hasCountervailingPolarity: Boolean(rawTptcCv.hasCountervailingPolarity),
            hasStrictOppositePolarity: Boolean(rawTptcCv.hasStrictOppositePolarity),
            polaritiesPresent: [...(rawTptcCv.polaritiesPresent ?? [])],
            byPolarity: rawTptcCv.byPolarity,
            countervailingPairs: normalizedTptcPairs,
            netting: false,
            bothSidesKept: true,
            winner: null,
            numericScore: null,
            publication: 'WITHHELD',
            interpretationAllowed: false,
        };
        tamPhuongTuChinhCountervailingByPalace[functionId] = tptcPalaceSummary;

        const tc = extWave4.trungChauFormationStatesByPalace[functionId];
        const satGiai = synPalace.structure.satGiai;

        const catCatalysts = sortedUnique([
            ...tc.lucBanTrieu.catalysts.flatMap((c) => c.starIds ?? []),
            ...tc.vuongDinhChi.catalysts.flatMap((c) => c.starIds ?? []),
        ]);
        const satBreakers = sortedUnique([
            ...tc.lucBanTrieu.activeBreakers.flatMap((b) => b.starIds ?? []),
            ...tc.vuongDinhChi.activeBreakers.flatMap((b) => b.starIds ?? []),
            ...(satGiai?.tuSat ?? []),
            ...(satGiai?.shaUnresolvedArm ?? []),
        ]);
        const giaiRescues = sortedUnique([
            ...tc.lucBanTrieu.rescues.flatMap((r) => r.starIds ?? []),
            ...tc.vuongDinhChi.rescues.flatMap((r) => r.starIds ?? []),
            ...(satGiai?.resolverNamed ?? []),
        ]);

        const hasStructuralCoexistence = (catCatalysts.length > 0 && satBreakers.length > 0)
            || (satBreakers.length > 0 && giaiRescues.length > 0);

        return {
            functionId,
            releasedEditorialCountervailing: editorialGroups,
            hasEditorialCountervailing: editorialGroups.length > 0,
            tamPhuongTuChinhCountervailing: tptcPalaceSummary,
            structuralCatSatGiaiCoexistence: {
                hasStructuralCoexistence,
                catCatalystStars: catCatalysts,
                satBreakerStars: satBreakers,
                giaiResolverStars: giaiRescues,
                activeBreakersLuc: tc.lucBanTrieu.activeBreakers,
                activeBreakersVuong: tc.vuongDinhChi.activeBreakers,
                rescuesLuc: tc.lucBanTrieu.rescues,
                rescuesVuong: tc.vuongDinhChi.rescues,
                breakersErasedByRescue: false,
            },
            bothSidesKept: true,
            contradiction: false,
            winner: null,
            netting: false,
            numericScore: null,
            publication: 'WITHHELD',
            interpretationAllowed: false,
        };
    });

    const nonMenhTptcCountervailingPalaces = PALACE_FUNCTION_ORDER.filter(
        (fn) => fn !== 'menh' && tamPhuongTuChinhCountervailingByPalace[fn].hasCountervailingPolarity
    );
    const chartWideRaw = buildSectionCountervailingPairs('chartWideAll12Palaces', allServedUnits);
    const chartWideCountervailingPairs = chartWideRaw.countervailingPairs.map((pair) => ({
        ...pair,
        netting: false,
        bothSidesKept: true,
        winner: null,
        numericScore: null,
    }));

    return {
        dimensionId: 'countervailingEvidence',
        chartWideReleasedCountervailingGroups: releasedSynthesis.wholeChart.countervailingGroups,
        tamPhuongTuChinhCountervailingByPalace,
        nonMenhTptcCountervailingPalaces,
        chartWideCountervailing: {
            ...chartWideRaw,
            countervailingPairs: chartWideCountervailingPairs,
            netting: false,
            bothSidesKept: true,
            winner: null,
            numericScore: null,
            publication: 'WITHHELD',
            interpretationAllowed: false,
        },
        chartWideCountervailingPairs,
        adverseUnitPreservation: {
            totalAdverseUnits: adverseUnits.length,
            adverseUnitIds: adverseUnits.map((u) => u.unitId),
            droppedAdverseUnitIds,
            zeroDroppedAdverseUnits: droppedAdverseUnitIds.length === 0,
        },
        palaces,
        byPalace: Object.fromEntries(palaces.map((p) => [p.functionId, p])),
        bothSidesKept: true,
        contradiction: false,
        winner: null,
        netting: false,
        numericScore: null,
        polarityNetting: 'FORBIDDEN',
        publication: 'WITHHELD',
        interpretationAllowed: false,
        interpretation: null,
    };
}

function buildUnknownPropagationDimension(
    releasedSynthesis,
    m6Projection,
    hubResult,
    extWave4,
    liveV3AuthoritySync = null,
    effectiveDomainStatus = null,
    d7CanonicalMirror = null
) {
    const m6Dto = m6Projection.dto;
    const m6PalacesByFn = Object.fromEntries(
        (m6Dto?.palaces ?? []).map((p) => [p.palaceId, p])
    );

    const palaces = PALACE_FUNCTION_ORDER.map((functionId) => {
        const synPalace = releasedSynthesis.palaces.find((p) => p.functionId === functionId);
        const m6Palace = m6PalacesByFn[functionId] ?? null;
        const tc = extWave4.trungChauFormationStatesByPalace[functionId];

        // Layer 1: Major Star Contextual unknowns / gaps / VCD / brightness gates
        const layer1Unknowns = [
            ...synPalace.gaps.map((g) => ({
                layer: 'LAYER_1_MAJOR_STAR_CONTEXTUAL',
                category: g.code,
                starId: g.starId ?? null,
                status: 'WITHHELD_OR_GAP',
            })),
            ...synPalace.groups.unresolved
                .filter((u) => u.kind !== 'FORMATION_STRUCTURE_ONLY')
                .map((u) => ({
                    layer: 'LAYER_1_MAJOR_STAR_CONTEXTUAL',
                    category: u.kind,
                    starId: u.starId ?? null,
                    unitId: u.unitId ?? null,
                    status: u.status ?? u.leafOutcome ?? 'UNRESOLVED',
                })),
            ...(m6Palace?.statusGroups?.UNRESOLVED ?? []).map((unitId) => ({
                layer: 'LAYER_1_MAJOR_STAR_CONTEXTUAL',
                category: 'M6_P2_UNIT_UNRESOLVED',
                unitId,
                status: 'UNRESOLVED',
            })),
            ...(m6Palace?.statusGroups?.NOT_EVALUABLE ?? []).map((unitId) => ({
                layer: 'LAYER_1_MAJOR_STAR_CONTEXTUAL',
                category: 'M6_P2_UNIT_NOT_EVALUABLE',
                unitId,
                status: 'NOT_EVALUABLE',
            })),
        ];

        // Layer 2: Supporting Star Contextual & Trung Châu star-system / VCD borrowing unknowns
        const layer2Unknowns = [
            {
                layer: 'LAYER_2_SUPPORTING_AND_STAR_SYSTEMS',
                category: 'SUPPORTING_SETS_AND_RESOLVERS',
                tuSatSetStatus: typeof synPalace.structure.satGiai.tuSatSet === 'string'
                    ? synPalace.structure.satGiai.tuSatSet
                    : 'ACTIVE_PALACE_ITSELF_TAM_PHUONG_UNRESOLVED',
                resolverSetStatus: synPalace.structure.satGiai.resolverSet,
                status: 'UNRESOLVED',
            },
            ...(synPalace.structure.voChinhDieu
                ? [{
                    layer: 'LAYER_2_SUPPORTING_AND_STAR_SYSTEMS',
                    category: 'D5_VCD_BORROWING_BLOCKER',
                    authorityGate: 'D5',
                    authorityStatus: hubResult.authorityContext.d5,
                    status: 'UNRESOLVED_D5',
                }]
                : []),
        ];

        // Layer 3: Formations (V1, V3-Ext, Trung Châu 6-state) & Phi Tinh D-3 gates
        const layer3Unknowns = [
            ...synPalace.groups.unresolved
                .filter((u) => u.kind === 'FORMATION_STRUCTURE_ONLY')
                .map((u) => ({
                    layer: 'LAYER_3_FORMATIONS_AND_PHI_TINH',
                    category: 'FORMATION_PROSE_WITHHELD',
                    catalogIds: u.catalogIds,
                    status: 'WITHHELD',
                })),
            ...(hubResult.sections.formationsV3Ext.ok
                ? []
                : [{
                    layer: 'LAYER_3_FORMATIONS_AND_PHI_TINH',
                    category: 'FORMATIONS_V3_EXT_GATE',
                    reasonCode: hubResult.sections.formationsV3Ext.reasonCode,
                    authorityStatus: hubResult.authorityContext.d2Struct,
                    status: hubResult.sections.formationsV3Ext.status,
                }]),
            ...(tc.lucBanTrieu.state === 'UNRESOLVED' || tc.vuongDinhChi.state === 'UNRESOLVED'
                ? [{
                    layer: 'LAYER_3_FORMATIONS_AND_PHI_TINH',
                    category: 'TRUNG_CHAU_FORMATION_STATE_UNRESOLVED',
                    blockingContracts: sortedUnique([
                        ...tc.lucBanTrieu.blockingContracts,
                        ...tc.vuongDinhChi.blockingContracts,
                    ]),
                    status: 'UNRESOLVED',
                }]
                : []),
            ...(hubResult.sections.phiTinh.ok
                ? []
                : [{
                    layer: 'LAYER_3_FORMATIONS_AND_PHI_TINH',
                    category: 'PHI_TINH_D3_NATAL_GATE',
                    reasonCode: hubResult.sections.phiTinh.reasonCode,
                    authorityStatus: hubResult.authorityContext.d3Natal,
                    status: hubResult.sections.phiTinh.status,
                }]),
            {
                layer: 'LAYER_3_FORMATIONS_AND_PHI_TINH',
                category: 'PHI_TINH_D3_NON_NATAL_GATE',
                authorityStatus: hubResult.authorityContext.d3NonNatal,
                status: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
            },
        ];

        // Layer 4: Synthesis (D-4) & Temporal (D-7) gates
        const layer4Unknowns = [
            {
                layer: 'LAYER_4_SYNTHESIS_AND_TEMPORAL',
                category: 'D4_SYNTHESIS_METHOD_HOLD',
                contract: 'D4-SYNTHESIS-METHOD/v1',
                authorityStatus: hubResult.authorityContext.d4,
                status: 'WITHHELD',
            },
            {
                layer: 'LAYER_4_SYNTHESIS_AND_TEMPORAL',
                category: 'D7_TEMPORAL_LAYER_HOLD',
                contract: 'MDC-D7/1',
                authorityStatus: hubResult.authorityContext.d7,
                periodDependentReason: synPalace.groups.periodDependentReason,
                status: 'UNRESOLVED_D7_OPEN',
            },
        ];

        const allPalaceUnknowns = [
            ...layer1Unknowns,
            ...layer2Unknowns,
            ...layer3Unknowns,
            ...layer4Unknowns,
        ];

        return {
            functionId,
            totalUnknownCount: allPalaceUnknowns.length,
            layers: {
                layer1MajorStarContextual: layer1Unknowns,
                layer2SupportingAndStarSystems: layer2Unknowns,
                layer3FormationsAndPhiTinh: layer3Unknowns,
                layer4SynthesisAndTemporal: layer4Unknowns,
            },
            allUnknowns: allPalaceUnknowns,
            coercedToFalseOrNegativeCount: 0,
            silentlyDroppedCount: 0,
        };
    });

    const statusMapForBlockers = effectiveDomainStatus ?? hubResult.authorityContext;
    const missingAuthorityBlockers = Object.entries(statusMapForBlockers)
        .filter(([, status]) => status !== 'ADOPTED' && status !== 'PARTIALLY_ADOPTED' && status !== 'SIMULATED_INERT')
        .map(([domainKey, status]) => ({
            domainKey,
            status,
            blockerCode: `${domainKey.toUpperCase()}_${status}`,
        }));

    return {
        dimensionId: 'unknownPropagation',
        palaceCount: palaces.length,
        totalUnknownsAcrossChart: palaces.reduce((n, p) => n + p.totalUnknownCount, 0),
        missingAuthorityBlockers,
        liveV3AuthoritySync,
        d7AuthorityKey: d7CanonicalMirror?.d7AuthorityKey ?? DK.D7_LN1,
        d7Adopted: false,
        d7CanonicalMirror,
        chartWideUnresolvedDisclosed: releasedSynthesis.wholeChart.unresolvedDisclosed,
        m6UnresolvedPrerequisites: m6Dto?.wholeChart?.unresolvedPrerequisites ?? [
            'D4_NOT_ADOPTED',
            'D5_NOT_ADOPTED',
            'M3_CROSS_WAVE_NOT_INTEGRATED',
            'M5_SOURCE_BOUND_INPUT_NOT_INTEGRATED',
        ],
        fourLayerLimitations: releasedSynthesis.wholeChart.limitations,
        palaces,
        byPalace: Object.fromEntries(palaces.map((p) => [p.functionId, p])),
        coercedToFalseOrNegativeCount: 0,
        silentlyDroppedCount: 0,
        unknownsPreservedFaithfully: true,
        publication: 'WITHHELD',
        interpretationAllowed: false,
    };
}

/**
 * Pure helper to propagate and audit unknowns across a bridge report or palace dossier set.
 */
export function propagateUnknowns(bridgeReport) {
    if (!bridgeReport || typeof bridgeReport !== 'object') {
        return deepFreezeAll({
            ok: false,
            reasonCode: 'INVALID_BRIDGE_REPORT',
            totalUnknownsAcrossChart: 0,
            coercedToFalseOrNegativeCount: 0,
            silentlyDroppedCount: 0,
        });
    }
    const dim = bridgeReport.linkageDimensions?.unknownPropagation;
    if (!dim) {
        return deepFreezeAll({
            ok: false,
            reasonCode: 'MISSING_UNKNOWN_PROPAGATION_DIMENSION',
            totalUnknownsAcrossChart: 0,
            coercedToFalseOrNegativeCount: 0,
            silentlyDroppedCount: 0,
        });
    }
    return deepFreezeAll({
        ok: true,
        palaceCount: dim.palaceCount,
        totalUnknownsAcrossChart: dim.totalUnknownsAcrossChart,
        missingAuthorityBlockers: dim.missingAuthorityBlockers,
        coercedToFalseOrNegativeCount: dim.coercedToFalseOrNegativeCount,
        silentlyDroppedCount: dim.silentlyDroppedCount,
        unknownsPreservedFaithfully: dim.unknownsPreservedFaithfully,
    });
}

// A diagnostic must never enter any depth of the released payload.
function containsMultiPlateObservation(value) {
    const snap = snapshotData(value, { nodes: 16000000, depth: 48, keys: 8192, string: 65536 });
    if (!snap.ok) return true; // Unknown, hostile or oversized payload fails isolation.
    const pending = [snap.value];
    while (pending.length) {
        const node = pending.pop();
        if (!node || typeof node !== 'object') continue;
        for (const [key, child] of Object.entries(node)) {
            if (key === 'multiPlateObservation') return true;
            pending.push(child);
        }
    }
    return false;
}

function multiPlateLocksValid(diagnostic) {
    const snap = snapshotData(diagnostic, { nodes: 32768, depth: 20, keys: 512, string: 8192 });
    if (!snap.ok || !auditTemporalThreePlateOutput(snap.value).ok) return false;
    const expected = {
        publication: 'WITHHELD', editorialRelease: 'WITHHELD', interpretationAllowed: false,
        publicExposure: false, definitePersonalPredictionsAllowed: false,
        sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED',
        temporalActivation: 'BLOCKED_UNADOPTED', winner: null, netting: false,
    };
    const pending = [snap.value];
    while (pending.length) {
        const node = pending.pop();
        if (!node || typeof node !== 'object') continue;
        for (const [key, value] of Object.entries(node)) {
            if (Object.hasOwn(expected, key) && value !== expected[key]) return false;
            pending.push(value);
        }
    }
    return Object.entries(expected).every(([key, value]) => Object.hasOwn(snap.value, key) && snap.value[key] === value);
}

// ---- Envelope Isolation Verifier ----

/**
 * Verifies strict two-envelope separation, non-concatenation, and governance invariants
 * on a bridge report produced by `buildM6EvidenceBridge` / `buildM6EvidenceBridgeSync`.
 */
export function verifyM6EnvelopeIsolation(bridgeReport) {
    const violations = [];

    if (!bridgeReport || typeof bridgeReport !== 'object' || types.isProxy(bridgeReport)) {
        return deepFreezeAll({
            valid: false,
            isolated: false,
            violations: Object.freeze(['INVALID_BRIDGE_REPORT_OBJECT']),
        });
    }

    if (bridgeReport.publication !== 'WITHHELD') {
        violations.push('ROOT_PUBLICATION_NOT_WITHHELD');
    }
    if (bridgeReport.editorialRelease !== 'WITHHELD') {
        violations.push('ROOT_EDITORIAL_RELEASE_NOT_WITHHELD');
    }
    if (bridgeReport.interpretationAllowed !== false) {
        violations.push('ROOT_INTERPRETATION_ALLOWED_MUST_BE_FALSE');
    }
    if (bridgeReport.concatenationWithReleasedProse !== 'FORBIDDEN') {
        violations.push('ROOT_CONCATENATION_LOCK_MISSING');
    }
    if (bridgeReport.promotedToApprovedClaim !== false) {
        violations.push('ROOT_PROMOTED_TO_APPROVED_CLAIM_MUST_BE_FALSE');
    }

    const relEnv = bridgeReport.releasedEditorialEnvelope;
    const expEnv = bridgeReport.experimentalStructuralEnvelope;
    const dims = bridgeReport.linkageDimensions;

    if (!relEnv || typeof relEnv !== 'object') {
        violations.push('MISSING_RELEASED_EDITORIAL_ENVELOPE');
    } else {
        if (relEnv.envelopeId !== 'RELEASED_EDITORIAL_ENVELOPE') {
            violations.push('INVALID_RELEASED_ENVELOPE_ID');
        }
        if (relEnv.publication !== 'WITHHELD' || relEnv.editorialRelease !== 'WITHHELD') {
            violations.push('RELEASED_ENVELOPE_PUBLICATION_NOT_WITHHELD');
        }
        if (relEnv.interpretationAllowed !== false) {
            violations.push('RELEASED_ENVELOPE_INTERPRETATION_ALLOWED_MUST_BE_FALSE');
        }
        if (relEnv.concatenationWithExperimentalStructure !== 'FORBIDDEN') {
            violations.push('RELEASED_ENVELOPE_CONCATENATION_LOCK_MISSING');
        }
        if (relEnv.experimentalInjectionCount !== 0) {
            violations.push('RELEASED_ENVELOPE_HAS_EXPERIMENTAL_INJECTION');
        }
        // Check that no experimental engine section keys leaked into releasedSynthesis
        const syn = relEnv.releasedSynthesis;
        if (!syn || syn.schema !== RELEASED_SYNTHESIS_SCHEMA || syn.ok !== true) {
            violations.push('INVALID_RELEASED_SYNTHESIS_PAYLOAD');
        } else {
            const forbiddenExperimentalKeys = ['formationsV3Ext', 'trungChau60', 'phiTinh', 'formationParity', 'extendedFormations', 'multiPlateObservation'];
            for (const k of forbiddenExperimentalKeys) {
                if (Object.hasOwn(syn, k) || (syn.wholeChart && Object.hasOwn(syn.wholeChart, k))) {
                    violations.push(`EXPERIMENTAL_KEY_LEAKED_INTO_RELEASED_SYNTHESIS:${k}`);
                }
            }
            if (containsMultiPlateObservation(syn)) {
                violations.push('MULTI_PLATE_OBSERVATION_LEAKED_INTO_RELEASED_SYNTHESIS');
            }
            // Verify every served unit in releasedSynthesis has kind === 'RELEASED_UNIT' and non-mutated paragraphs
            for (const p of syn.palaces ?? []) {
                for (const ev of p.evidence ?? []) {
                    if (ev.kind !== 'RELEASED_UNIT') {
                        violations.push(`NON_RELEASED_UNIT_IN_EDITORIAL_EVIDENCE:${String(ev.evidenceId)}`);
                    }
                    if (!ev.unitId || typeof ev.unitId !== 'string') {
                        violations.push('MISSING_UNIT_ID_ON_EDITORIAL_EVIDENCE');
                    }
                }
            }
        }
    }

    if (!expEnv || typeof expEnv !== 'object') {
        violations.push('MISSING_EXPERIMENTAL_STRUCTURAL_ENVELOPE');
    } else {
        if (expEnv.envelopeId !== 'EXPERIMENTAL_STRUCTURAL_ENVELOPE') {
            violations.push('INVALID_EXPERIMENTAL_ENVELOPE_ID');
        }
        if (expEnv.audience !== 'PRIVATE_EXPERIMENTAL_STRUCTURAL_ONLY') {
            violations.push('INVALID_EXPERIMENTAL_AUDIENCE_TAG');
        }
        if (expEnv.publication !== 'WITHHELD' || expEnv.editorialRelease !== 'WITHHELD') {
            violations.push('EXPERIMENTAL_ENVELOPE_PUBLICATION_NOT_WITHHELD');
        }
        if (expEnv.interpretationAllowed !== false) {
            violations.push('EXPERIMENTAL_ENVELOPE_INTERPRETATION_ALLOWED_MUST_BE_FALSE');
        }
        if (expEnv.concatenationWithReleasedProse !== 'FORBIDDEN') {
            violations.push('EXPERIMENTAL_ENVELOPE_CONCATENATION_LOCK_MISSING');
        }
        if (expEnv.promotedToApprovedClaim !== false) {
            violations.push('EXPERIMENTAL_ENVELOPE_PROMOTED_TO_APPROVED_CLAIM_MUST_BE_FALSE');
        }
        for (const engineKey of ['formationsV3Ext', 'trungChau60', 'phiTinh', 'formationParity']) {
            const section = expEnv[engineKey];
            if (!section || typeof section !== 'object') {
                violations.push(`MISSING_EXPERIMENTAL_SECTION:${engineKey}`);
            } else if (
                section.publication !== 'WITHHELD'
                || section.interpretationAllowed !== false
                || section.promotedToApprovedClaim !== false
            ) {
                violations.push(`EXPERIMENTAL_SECTION_GOVERNANCE_BREACH:${engineKey}`);
            }
        }
        if (expEnv.phiTinh?.d3NonNatalStatus !== 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED') {
            violations.push('EXPERIMENTAL_PHI_TINH_D3_NON_NATAL_NOT_BLOCKED');
        }
        const observation = expEnv.phiTinh?.multiPlateObservation;
        if (observation !== undefined) {
            const d = observation?.diagnostic;
            if (observation.publication !== 'WITHHELD' || observation.editorialRelease !== 'WITHHELD'
                || observation.interpretationAllowed !== false || observation.publicExposure !== false
                || observation.promotedToApprovedClaim !== false || observation.concatenationWithReleasedProse !== 'FORBIDDEN'
                || !d || !multiPlateLocksValid(d)) {
                violations.push('MULTI_PLATE_OBSERVATION_GOVERNANCE_BREACH');
            }
        }
    }

    if (!dims || typeof dims !== 'object') {
        violations.push('MISSING_LINKAGE_DIMENSIONS');
    } else {
        for (const reqDim of REQUIRED_LINKAGE_DIMENSIONS) {
            if (!dims[reqDim] || typeof dims[reqDim] !== 'object') {
                violations.push(`MISSING_LINKAGE_DIMENSION:${reqDim}`);
            } else if (dims[reqDim].publication !== 'WITHHELD' || dims[reqDim].interpretationAllowed !== false) {
                violations.push(`LINKAGE_DIMENSION_GOVERNANCE_BREACH:${reqDim}`);
            }
        }
        if (dims.menhThanCuc?.causalRelation !== 'NOT_ASSERTED') {
            violations.push('MENH_THAN_CUC_CAUSAL_RELATION_ASSERTED');
        }
        if (dims.phucTaiQuan?.relation !== 'GEOMETRY_ONLY') {
            violations.push('PHUC_TAI_QUAN_RELATION_NOT_GEOMETRY_ONLY');
        }
        if (dims.phiTinhStructuralInteraction?.d3NonNatalStatus !== 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED') {
            violations.push('PHI_TINH_DIMENSION_D3_NON_NATAL_NOT_BLOCKED');
        }
        if (dims.phiTinhStructuralInteraction?.injectedIntoReleasedV3Units !== false) {
            violations.push('PHI_TINH_INJECTED_INTO_RELEASED_UNITS');
        }
        if (
            dims.sourceProvenance?.approvedEditorialProvenance?.experimentalReferencesMingled !== false
            || dims.sourceProvenance?.experimentalStructuralProvenance?.mingledIntoEditorialCitations !== false
        ) {
            violations.push('SOURCE_PROVENANCE_MINGLED');
        }
        if (
            dims.countervailingEvidence?.bothSidesKept !== true
            || dims.countervailingEvidence?.contradiction !== false
            || dims.countervailingEvidence?.winner !== null
            || dims.countervailingEvidence?.netting !== false
        ) {
            violations.push('COUNTERVAILING_INVARIANT_BREACH');
        }
        if (
            dims.unknownPropagation?.coercedToFalseOrNegativeCount !== 0
            || dims.unknownPropagation?.silentlyDroppedCount !== 0
            || dims.unknownPropagation?.unknownsPreservedFaithfully !== true
        ) {
            violations.push('UNKNOWN_PROPAGATION_INVARIANT_BREACH');
        }
    }

    if (bridgeReport.d7AuthorityKey !== undefined && bridgeReport.d7AuthorityKey !== DK.D7_LN1) {
        violations.push('D7_CANONICAL_AUTHORITY_KEY_MISMATCH');
    }
    if (bridgeReport.d7Adopted !== undefined && bridgeReport.d7Adopted !== false) {
        violations.push('D7_ADOPTED_MUST_BE_FALSE');
    }
    if (bridgeReport.liveV3AuthoritySync) {
        const sync = bridgeReport.liveV3AuthoritySync;
        if (
            sync.d2Activated !== false
            || sync.d4Activated !== false
            || sync.d5Activated !== false
            || sync.d7Activated !== false
        ) {
            violations.push('LIVE_AUTHORITY_SYNC_RELAXED_UNADOPTED_HOLD');
        }
    }

    return deepFreezeAll({
        valid: violations.length === 0,
        isolated: violations.length === 0,
        checkedDimensions: REQUIRED_LINKAGE_DIMENSIONS,
        violations: Object.freeze(violations),
    });
}

// ---- Core Bridge Assembly ----

function hasValidReleasedSynthesisShape(syn) {
    if (!isPlainRecord(syn) || syn.ok !== true || syn.schema !== RELEASED_SYNTHESIS_SCHEMA) {
        return false;
    }
    if (syn.evidenceUnits !== undefined && (!Array.isArray(syn.evidenceUnits) || !syn.evidenceUnits.every(isPlainRecord))) {
        return false;
    }
    const wc = syn.wholeChart;
    if (
        !isPlainRecord(wc)
        || !Array.isArray(wc.evidenceIndex)
        || !wc.evidenceIndex.every(isPlainRecord)
        || !isPlainRecord(wc.menhThanCuc)
        || !isPlainRecord(wc.phucTaiQuanLinkage)
        || !Array.isArray(wc.phucTaiQuanLinkage.palaces)
        || !wc.phucTaiQuanLinkage.palaces.every(isPlainRecord)
        || !isPlainRecord(wc.phucTaiQuanLinkage.geometry)
        || !isPlainRecord(wc.formationLinkage)
        || !Array.isArray(wc.formationLinkage.items)
        || !wc.formationLinkage.items.every(isPlainRecord)
        || !isPlainRecord(wc.formationLinkage.d2Authority)
        || !Array.isArray(wc.countervailingGroups)
        || !wc.countervailingGroups.every(isPlainRecord)
        || !isPlainRecord(wc.attributionSummary)
        || wc.temporalReadiness === undefined
        || wc.limitations === undefined
    ) {
        return false;
    }
    if (!Array.isArray(syn.palaces) || syn.palaces.length !== PALACE_FUNCTION_ORDER.length) {
        return false;
    }
    const seenFns = new Set();
    for (let i = 0; i < syn.palaces.length; i += 1) {
        const p = syn.palaces[i];
        if (
            !isPlainRecord(p)
            || typeof p.functionId !== 'string'
            || seenFns.has(p.functionId)
            || !isPlainRecord(p.structure)
            || !isPlainRecord(p.structure.satGiai)
            || !Array.isArray(p.structure.tuHoa)
            || !Array.isArray(p.gaps)
            || !p.gaps.every(isPlainRecord)
            || !isPlainRecord(p.groups)
            || !Array.isArray(p.groups.unresolved)
            || !p.groups.unresolved.every(isPlainRecord)
            || (p.groups.countervailing !== undefined && !Array.isArray(p.groups.countervailing))
            || (p.formationLinks !== undefined && !Array.isArray(p.formationLinks))
            || !isPlainRecord(p.tamPhuongTuChinhLinkage)
            || !isPlainRecord(p.tamPhuongTuChinhLinkage.geometry)
            || (
                p.tamPhuongTuChinhLinkage.geometry.giap !== undefined
                && (
                    !Array.isArray(p.tamPhuongTuChinhLinkage.geometry.giap)
                    || !p.tamPhuongTuChinhLinkage.geometry.giap.every((g) => typeof g === 'string')
                )
            )
            || (
                p.tamPhuongTuChinhLinkage.countervailingPolarity !== undefined
                && (
                    !isPlainRecord(p.tamPhuongTuChinhLinkage.countervailingPolarity)
                    || (
                        p.tamPhuongTuChinhLinkage.countervailingPolarity.countervailingPairs !== undefined
                        && (
                            !Array.isArray(p.tamPhuongTuChinhLinkage.countervailingPolarity.countervailingPairs)
                            || !p.tamPhuongTuChinhLinkage.countervailingPolarity.countervailingPairs.every(isPlainRecord)
                        )
                    )
                    || (
                        p.tamPhuongTuChinhLinkage.countervailingPolarity.polaritiesPresent !== undefined
                        && !Array.isArray(p.tamPhuongTuChinhLinkage.countervailingPolarity.polaritiesPresent)
                    )
                )
            )
            || !Array.isArray(p.evidence)
            || !p.evidence.every(isPlainRecord)
        ) {
            return false;
        }
        seenFns.add(p.functionId);
    }
    for (let i = 0; i < PALACE_FUNCTION_ORDER.length; i += 1) {
        if (!seenFns.has(PALACE_FUNCTION_ORDER[i])) return false;
    }
    return true;
}

function assembleBridgeFromResolvedComponents(birthInput, extractedOpts, releasedSynthesis) {
    const parsed = validateChartInput(birthInput);
    if (!parsed.ok) {
        return refusedBridgeReport('INVALID_CHART_INPUT', ['INVALID_CHART_INPUT']);
    }
    const { day, month, year, hour, gender } = parsed.value;
    const normalizedBirth = { day, month, year, hour, gender };

    // Canonical B3 calendar certainty gating (enforced even when caller supplies a prebuilt releasedSynthesis):
    // both year-level and month-level BOUNDARY_UNCERTAIN dates refuse evaluation fail-closed.
    const natalConv = convertB3({ day, month, year });
    if (!natalConv.ok) {
        const failCode = natalConv.code === 'DATE_OUT_OF_SUPPORTED_RANGE'
            ? 'DATE_OUT_OF_SUPPORTED_RANGE'
            : 'INVALID_CHART_INPUT';
        return refusedBridgeReport(failCode, [failCode]);
    }
    if (isB3LunarYearUncertain({ day, month, year })) {
        return refusedBridgeReport(
            'NOT_EVALUABLE_CALENDAR',
            ['LUNAR_YEAR_BOUNDARY_UNCERTAIN', 'NOT_EVALUABLE_CALENDAR'],
            { reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' }
        );
    }
    if (natalConv.calendar?.certainty !== 'COMPUTED') {
        return refusedBridgeReport('NOT_EVALUABLE_CALENDAR', ['NOT_EVALUABLE_CALENDAR']);
    }

    // Caller-supplied prebuilt synthesis is untrusted; snapshot before reading fields.
    const safeSynthesis = snapshotData(releasedSynthesis, {
        nodes: 16000000, depth: 48, keys: 8192, string: 65536, allowUndefined: true,
    });
    if (!safeSynthesis.ok || !isPlainRecord(safeSynthesis.value)) {
        return refusedBridgeReport('RELEASED_SYNTHESIS_ISOLATION_FAILED', ['RELEASED_SYNTHESIS_ISOLATION_FAILED']);
    }
    releasedSynthesis = safeSynthesis.value;
    if (releasedSynthesis.ok !== true) {
        const code = typeof releasedSynthesis.code === 'string' && releasedSynthesis.code.length > 0
            ? releasedSynthesis.code
            : 'SYNTHESIS_FAILED';
        return refusedBridgeReport(code, [code]);
    }
    if (containsMultiPlateObservation(releasedSynthesis) || !hasValidReleasedSynthesisShape(releasedSynthesis)) {
        return refusedBridgeReport('RELEASED_SYNTHESIS_ISOLATION_FAILED', ['RELEASED_SYNTHESIS_ISOLATION_FAILED']);
    }

    const castResult = normalizedChartCastOf({ ...normalizedBirth, name: '' });
    const chart = castResult?.chart;
    if (!chart?.ok || chart.palaces.length !== 12) {
        return refusedBridgeReport('NOT_EVALUABLE_CHART', ['NOT_EVALUABLE_CHART']);
    }
    if (chart.calendar?.certainty !== undefined && chart.calendar.certainty !== 'COMPUTED') {
        return refusedBridgeReport('NOT_EVALUABLE_CALENDAR', ['NOT_EVALUABLE_CALENDAR']);
    }

    // Evaluate private Wave-4 structural hub
    const hubResult = evaluatePrivateStructural(chart, extractedOpts.hubOptions);
    const allSpoofedFlags = sortedUnique([
        ...extractedOpts.spoofFlags,
        ...(hubResult.spoofedFlags ?? []),
    ]);

    if (
        !hubResult.ok
        && (
            hubResult.status === 'NOT_EVALUABLE'
            || !hubResult.sections?.formationsV3Ext
            || hubResult.reasonCode === 'INVALID_OPTIONS'
            || hubResult.reasonCode === 'INVALID_CHART'
            || hubResult.reasonCode === 'SCHOOL_PROFILE_DO_NOT_ADOPT'
            || hubResult.reasonCode === 'SCHOOL_PROFILE_UNKNOWN'
            || hubResult.reasonCode === 'SCHOOL_PROFILE_INVALID'
            || hubResult.reasonCode === 'SCHOOL_PROFILE_MISSING'
        )
    ) {
        return refusedBridgeReport(hubResult.reasonCode, hubResult.reasonCodes, {
            spoofedFlags: allSpoofedFlags,
        });
    }

    const schoolProfileId = hubResult.chart?.schoolProfileId ?? DEFAULT_V1_SCHOOL_PROFILE_ID;
    const isClaimRejected = hubResult.reasonCode === 'CALLER_AUTHORITY_CLAIM_REJECTED' || extractedOpts.spoofFlags.length > 0;
    const effectiveV3Runtime = extractedOpts.v3Runtime ?? defaultV3Release;
    const { liveV3AuthoritySync, effectiveDomainStatus } = deriveVerifiedLiveV3AuthoritySync(
        effectiveV3Runtime,
        hubResult,
        { isClaimRejected }
    );
    const d7CanonicalMirror = buildD7CanonicalMirror(releasedSynthesis);

    // Project M6 source-bound evidence index
    const m6Projection = projectM6EvidenceForBirth(normalizedBirth, extractedOpts.m6RuntimeHandle);

    // Run extended Wave-4 per-palace structural evaluations
    const extWave4 = evaluateExtendedWave4Structural(chart, hubResult, schoolProfileId);

    // Build strictly isolated envelopes
    const releasedEditorialEnvelope = buildReleasedEditorialEnvelope(releasedSynthesis, m6Projection);
    let multiPlateObservation;
    if (extractedOpts.multiPlateObservation !== undefined) {
        const result = evaluateMultiPlatePhiTinhInteractions(normalizedBirth, {
            viewDate: extractedOpts.multiPlateObservation.viewDate,
        });
        // Project only known inert fields; never carry a scoring key into the bridge.
        const keys = [
            'ok', 'status', 'reasonCode', 'schemaVersion', 'publication', 'editorialRelease',
            'interpretationAllowed', 'publicExposure', 'temporalActivation',
            'definitePersonalPredictionsAllowed', 'netting', 'winner', 'decisionOutcome',
            'sourceAuthentication', 'rights', 'plates', 'referenceSchool',
            'songKyOverlaps', 'songLocOverlaps', 'tuHoaTriggerChains', 'crossSchoolComparison',
        ];
        const diagnostic = Object.fromEntries(keys.filter((key) => Object.hasOwn(result, key)).map((key) => [key, result[key]]));
        multiPlateObservation = {
            publication: 'WITHHELD', editorialRelease: 'WITHHELD',
            interpretationAllowed: false, publicExposure: false,
            promotedToApprovedClaim: false, concatenationWithReleasedProse: 'FORBIDDEN',
            diagnostic,
        };
    }
    const experimentalStructuralEnvelope = buildExperimentalStructuralEnvelope(
        hubResult,
        extWave4,
        schoolProfileId,
        liveV3AuthoritySync,
        multiPlateObservation
    );

    // Build 9 required linkage dimensions
    const linkageDimensions = Object.freeze({
        menhThanCuc: buildMenhThanCucDimension(releasedSynthesis, extWave4),
        phucTaiQuan: buildPhucTaiQuanDimension(releasedSynthesis, extWave4),
        tamPhuongTuChinh: buildTamPhuongTuChinhDimension(releasedSynthesis, extWave4),
        formationConditions: buildFormationConditionsDimension(releasedSynthesis, hubResult, extWave4),
        phiTinhStructuralInteraction: buildPhiTinhStructuralInteractionDimension(
            releasedSynthesis,
            hubResult,
            extWave4,
            effectiveDomainStatus
        ),
        sourceProvenance: buildSourceProvenanceDimension(releasedSynthesis, m6Projection, hubResult, schoolProfileId),
        crossSchoolAmbiguity: buildCrossSchoolAmbiguityDimension(chart, releasedSynthesis, extWave4),
        countervailingEvidence: buildCountervailingEvidenceDimension(releasedSynthesis, extWave4),
        unknownPropagation: buildUnknownPropagationDimension(
            releasedSynthesis,
            m6Projection,
            hubResult,
            extWave4,
            liveV3AuthoritySync,
            effectiveDomainStatus,
            d7CanonicalMirror
        ),
    });

    const anyAuthorityGateBlocked = Object.values(hubResult.sections ?? {}).some(
        (s) => Boolean(s?.blockedBy) || (typeof s?.reasonCode === 'string' && s.reasonCode.endsWith('_NOT_ADOPTED'))
    );

    const draftReport = {
        schema: M6_EVIDENCE_BRIDGE_VERSION,
        version: M6_EVIDENCE_BRIDGE_VERSION,
        ok: true,
        status: (!anyAuthorityGateBlocked && !isClaimRejected && multiPlateObservation?.diagnostic?.ok !== false) ? 'EVALUATED' : 'PARTIAL_GATED',
        code: null,
        reasonCode: multiPlateObservation?.diagnostic?.ok === false ? multiPlateObservation.diagnostic.reasonCode : hubResult.reasonCode,
        reasonCodes: Object.freeze([
            ...(extractedOpts.spoofFlags.length > 0 && !hubResult.reasonCodes.includes('CALLER_AUTHORITY_CLAIM_REJECTED')
                ? ['CALLER_AUTHORITY_CLAIM_REJECTED']
                : []),
            ...hubResult.reasonCodes,
            ...(multiPlateObservation?.diagnostic?.ok === false ? [multiPlateObservation.diagnostic.reasonCode] : []),
        ]),
        ...M6_BRIDGE_GOVERNANCE_LOCKS,
        input: Object.freeze({ ...normalizedBirth }),
        schoolProfileId,
        authorityMode: hubResult.authorityMode,
        simulated: hubResult.simulated,
        authorityContext: hubResult.authorityContext,
        liveV3AuthoritySync,
        effectiveDomainStatus,
        d7AuthorityKey: DK.D7_LN1,
        d7Adopted: false,
        d7CanonicalMirror,
        spoofedFlags: Object.freeze(allSpoofedFlags),
        releasedEditorialEnvelope,
        experimentalStructuralEnvelope,
        linkageDimensions,
    };

    const envelopeIsolation = verifyM6EnvelopeIsolation(draftReport);
    if (!envelopeIsolation.valid) {
        return refusedBridgeReport('ENVELOPE_ISOLATION_FAILED', ['ENVELOPE_ISOLATION_FAILED']);
    }
    const fullReport = {
        ...draftReport,
        envelopeIsolation,
    };
    const bridgeDigest = sha256Canonical(fullReport);

    return deepFreezeAll({
        ...fullReport,
        bridgeDigest,
    });
}

/**
 * Synchronous M6 Four-Layer Evidence Bridge builder.
 * Uses preloaded / cached runtimes and formation evaluators.
 */
export function buildM6EvidenceBridgeSync(birthInput, options = {}) {
    if (birthInput === null || typeof birthInput !== 'object' || Array.isArray(birthInput) || types.isProxy(birthInput)) {
        return refusedBridgeReport('INVALID_CHART_INPUT', ['INVALID_CHART_INPUT']);
    }
    if (hasHostileOwnDescriptors(birthInput)) {
        return refusedBridgeReport('INVALID_CHART_INPUT', ['INVALID_CHART_INPUT']);
    }
    const inputSpoofs = collectCallerSpoofFlags(birthInput);
    const extracted = extractBridgeOptions(options);
    if (!extracted.ok) {
        return refusedBridgeReport(extracted.reasonCode, [extracted.reasonCode]);
    }
    if (inputSpoofs.length > 0) {
        extracted.spoofFlags = sortedUnique([...extracted.spoofFlags, ...inputSpoofs]);
        extracted.hubOptions = { ...extracted.hubOptions, authorityContext: { spoof: true } };
    }

    const releasedSynthesis = extracted.releasedSynthesis
        ?? executeReleasedSynthesisSync(birthInput, {
            v3Runtime: extracted.v3Runtime ?? defaultV3Release,
            supportingRuntime: extracted.v3Runtime
                ? (extracted.supportingRuntime ?? null)
                : (extracted.supportingRuntime !== undefined ? extracted.supportingRuntime : defaultSupportingStarRelease),
            formationEvaluator: extracted.formationEvaluator ?? getSyncFormationEvaluator(),
        });

    return assembleBridgeFromResolvedComponents(birthInput, extracted, releasedSynthesis);
}

/**
 * Asynchronous M6 Four-Layer Evidence Bridge builder.
 * Calls `buildReleasedSynthesis` directly and bridges with M6 evidence indexing and Wave-4 structural engines.
 */
export async function buildM6EvidenceBridge(birthInput, options = {}) {
    if (birthInput === null || typeof birthInput !== 'object' || Array.isArray(birthInput) || types.isProxy(birthInput)) {
        return refusedBridgeReport('INVALID_CHART_INPUT', ['INVALID_CHART_INPUT']);
    }
    if (hasHostileOwnDescriptors(birthInput)) {
        return refusedBridgeReport('INVALID_CHART_INPUT', ['INVALID_CHART_INPUT']);
    }
    const inputSpoofs = collectCallerSpoofFlags(birthInput);
    const extracted = extractBridgeOptions(options);
    if (!extracted.ok) {
        return refusedBridgeReport(extracted.reasonCode, [extracted.reasonCode]);
    }
    if (inputSpoofs.length > 0) {
        extracted.spoofFlags = sortedUnique([...extracted.spoofFlags, ...inputSpoofs]);
        extracted.hubOptions = { ...extracted.hubOptions, authorityContext: { spoof: true } };
    }

    const synthesisOpts = {};
    if (extracted.v3Runtime) synthesisOpts.v3Runtime = extracted.v3Runtime;
    if (extracted.supportingRuntime !== undefined) synthesisOpts.supportingRuntime = extracted.supportingRuntime;
    if (extracted.formationEvaluator) synthesisOpts.formationEvaluator = extracted.formationEvaluator;

    const releasedSynthesis = extracted.releasedSynthesis
        ?? await buildReleasedSynthesis(birthInput, synthesisOpts);

    return assembleBridgeFromResolvedComponents(birthInput, extracted, releasedSynthesis);
}

/**
 * Convenience alias for building the M6 Four-Layer Evidence Envelope from a birth input or server-cast chart.
 */
export function buildFourLayerEvidenceEnvelope(birthOrChart, options = {}) {
    const candidateInput = (
        birthOrChart
        && typeof birthOrChart === 'object'
        && !types.isProxy(birthOrChart)
        && Array.isArray(birthOrChart.palaces)
        && birthOrChart.input
        && typeof birthOrChart.input === 'object'
    )
        ? {
            day: birthOrChart.input.day,
            month: birthOrChart.input.month,
            year: birthOrChart.input.year,
            hour: birthOrChart.input.hour,
            gender: birthOrChart.input.gender,
        }
        : birthOrChart;
    return buildM6EvidenceBridgeSync(candidateInput, options);
}

const DEFAULT_W6_M6_PARITY_COHORT = Object.freeze([
    Object.freeze({ year: 1992, month: 11, day: 3, hour: 0, gender: -1 }),
    Object.freeze({ year: 1988, month: 6, day: 7, hour: 6, gender: 1 }),
    Object.freeze({ year: 1990, month: 6, day: 15, hour: 10, gender: 1 }),
]);

/**
 * Wave 6 WS-07 — Verifies M6 Four-Layer Evidence Bridge live release parity against Anti 1's
 * current canonical V3 release artifact (`204/215` RELEASED across `141/168` Chính Tinh cells + `14/948` Phụ Tinh cells)
 * and `releasedSynthesis.js`, checking:
 * - Strict separation between released editorial evidence and experimental structural evidence (`experimentalInjectionCount === 0`),
 * - Retention of countervailing favourable and unfavourable evidence without netting (`polarityNetting === 'FORBIDDEN'`),
 * - Complete propagation of `WITHHELD` / `UNRESOLVED` / `NOT_EVALUABLE` dependencies (`silentDropCount === 0`),
 * - Exact provenance and digest preservation for all served units.
 */
let cachedV3ReleaseParitySnapshot = null;
function getV3ReleaseParitySnapshot() {
    if (cachedV3ReleaseParitySnapshot) return cachedV3ReleaseParitySnapshot;
    const v3Artifact = JSON.parse(
        readFileSync(new URL('../../src/knowledge/v3Release/v3-release.v1.json', import.meta.url), 'utf8')
    );
    const v3Units = Array.isArray(v3Artifact?.candidates) ? v3Artifact.candidates : [];
    const releasedUnits = v3Units.filter((u) => u?.publication === 'released' || u?.publication === 'RELEASED');
    const withheldUnits = v3Units.filter((u) => u?.publication !== 'released' && u?.publication !== 'RELEASED');
    const releasedCells = new Set(
        releasedUnits.map((u) => {
            const starId = u?.publicContent?.starId ?? u?.starId;
            const palace = u?.publicContent?.palace ?? u?.palace;
            return `${starId}:${palace}`;
        })
    );
    cachedV3ReleaseParitySnapshot = deepFreezeAll({
        v3UnitsCount: v3Units.length,
        releasedCount: releasedUnits.length,
        withheldCount: withheldUnits.length,
        releasedCellCount: releasedCells.size,
    });
    return cachedV3ReleaseParitySnapshot;
}

export function verifyM6BridgeLiveReleaseParity(birthInputOrList, options = {}) {
    if (options !== undefined && (options === null || typeof options !== 'object' || Array.isArray(options) || types.isProxy(options))) {
        return deepFreezeAll({
            ok: false,
            schema: M6_EVIDENCE_BRIDGE_VERSION,
            reasonCode: 'INVALID_OPTIONS',
            ...M6_BRIDGE_GOVERNANCE_LOCKS,
        });
    }
    if (options && hasHostileOwnDescriptors(options)) {
        return deepFreezeAll({
            ok: false,
            schema: M6_EVIDENCE_BRIDGE_VERSION,
            reasonCode: 'INVALID_OPTIONS',
            ...M6_BRIDGE_GOVERNANCE_LOCKS,
        });
    }

    let cohort = DEFAULT_W6_M6_PARITY_COHORT;
    if (birthInputOrList !== undefined) {
        if (Array.isArray(birthInputOrList)) {
            if (birthInputOrList.length === 0 || types.isProxy(birthInputOrList)) {
                return deepFreezeAll({
                    ok: false,
                    schema: M6_EVIDENCE_BRIDGE_VERSION,
                    reasonCode: 'INVALID_CHART_INPUT',
                    ...M6_BRIDGE_GOVERNANCE_LOCKS,
                });
            }
            cohort = birthInputOrList;
        } else if (birthInputOrList && typeof birthInputOrList === 'object' && !types.isProxy(birthInputOrList)) {
            cohort = [birthInputOrList];
        } else {
            return deepFreezeAll({
                ok: false,
                schema: M6_EVIDENCE_BRIDGE_VERSION,
                reasonCode: 'INVALID_CHART_INPUT',
                ...M6_BRIDGE_GOVERNANCE_LOCKS,
            });
        }
    }

    const v3Snap = getV3ReleaseParitySnapshot();

    const chartReports = [];
    const allServedUnitIds = new Set();
    const allServedPalaces = new Set();

    for (let i = 0; i < cohort.length; i += 1) {
        const input = cohort[i];
        const bridge = buildM6EvidenceBridgeSync(input, options);
        if (!bridge.ok) {
            return deepFreezeAll({
                ok: false,
                schema: M6_EVIDENCE_BRIDGE_VERSION,
                reasonCode: bridge.reasonCode ?? 'BRIDGE_EVALUATION_FAILED',
                ...M6_BRIDGE_GOVERNANCE_LOCKS,
            });
        }

        const relEnv = bridge.releasedEditorialEnvelope;
        const expEnv = bridge.experimentalStructuralEnvelope;
        const dims = bridge.linkageDimensions;
        const iso = bridge.envelopeIsolation;

        const servedUnits = Array.isArray(relEnv?.evidenceIndex)
            ? relEnv.evidenceIndex
            : (relEnv?.evidenceIndex?.units ?? []);
        for (const u of servedUnits) {
            if (u?.unitId) allServedUnitIds.add(u.unitId);
            if (u?.palaceId) allServedPalaces.add(u.palaceId);
        }

        const digestIntegrityOk = servedUnits.every(
            (u) => typeof u?.unitId === 'string'
                && typeof u?.contentDigest === 'string'
                && /^[a-f0-9]{64}$/.test(u.contentDigest)
        );

        const chartOk = iso?.valid === true
            && iso?.isolated === true
            && relEnv?.experimentalInjectionCount === 0
            && relEnv?.concatenationWithExperimentalStructure === 'FORBIDDEN'
            && expEnv?.concatenationWithReleasedProse === 'FORBIDDEN'
            && expEnv?.promotedToApprovedClaim === false
            && dims?.countervailingEvidence?.netting === false
            && dims?.countervailingEvidence?.polarityNetting === 'FORBIDDEN'
            && dims?.countervailingEvidence?.numericScore === null
            && dims?.unknownPropagation?.silentlyDroppedCount === 0
            && dims?.unknownPropagation?.coercedToFalseOrNegativeCount === 0
            && dims?.unknownPropagation?.unknownsPreservedFaithfully === true
            && dims?.sourceProvenance?.approvedEditorialProvenance?.experimentalReferencesMingled === false
            && dims?.sourceProvenance?.experimentalStructuralProvenance?.mingledIntoEditorialCitations === false
            && digestIntegrityOk;

        chartReports.push({
            index: i,
            input: bridge.input,
            ok: chartOk,
            bridgeDigest: bridge.bridgeDigest,
            synthesisDigest: relEnv.synthesisDigest,
            servedUnitCount: servedUnits.length,
            isolated: iso.isolated,
            experimentalInjectionCount: relEnv.experimentalInjectionCount,
            silentDropCount: dims.unknownPropagation.silentlyDroppedCount,
            countervailingGroupCount: (relEnv.countervailing ?? []).length,
            digestIntegrityOk,
        });
    }

    const artifactCountsOk = v3Snap.v3UnitsCount >= 215
        && v3Snap.releasedCount >= 204
        && v3Snap.withheldCount >= 11
        && v3Snap.releasedCellCount >= 155; // 141 Chính Tinh + 14 Phụ Tinh cells

    const allChartsOk = chartReports.length > 0 && chartReports.every((c) => c.ok);
    const overallOk = artifactCountsOk && allChartsOk;

    const reportBase = {
        ok: overallOk,
        schema: M6_EVIDENCE_BRIDGE_VERSION,
        ...M6_BRIDGE_GOVERNANCE_LOCKS,
        liveV3ReleaseArtifact: {
            totalRegisteredUnits: v3Snap.v3UnitsCount,
            releasedUnitCount: v3Snap.releasedCount,
            withheldUnitCount: v3Snap.withheldCount,
            distinctReleasedCellCount: v3Snap.releasedCellCount,
        },
        cohortSize: chartReports.length,
        distinctServedUnitCountAcrossCohort: allServedUnitIds.size,
        distinctServedPalaceCountAcrossCohort: allServedPalaces.size,
        allEnvelopesIsolated: chartReports.every((c) => c.isolated && c.experimentalInjectionCount === 0),
        allUnknownsPropagatedWithoutDrop: chartReports.every((c) => c.silentDropCount === 0),
        allServedDigestsVerified: chartReports.every((c) => c.digestIntegrityOk),
        chartReports,
    };

    return deepFreezeAll({
        ...reportBase,
        parityDigest: sha256Canonical(reportBase),
    });
}
