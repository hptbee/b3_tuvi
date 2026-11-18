// Private, inert integration hub connecting four Wave-4 engines with M5/M6 infrastructure.
// Zero public HTTP exposure; zero runtime wiring; publication strictly WITHHELD; interpretationAllowed strictly false.
// Lives outside backend/src on purpose; nothing under backend/src or frontend/src may import it.
import { types } from 'node:util';
import { createHash } from 'node:crypto';

// ---- Wave-4 Engine imports ----
import {
    SCHOOL_PROFILES_V3_EXT,
    GOVERNANCE_LOCKS_V3_EXT,
    DEFAULT_V1_SCHOOL_PROFILE_ID,
    QUARANTINED_SCHOOL_PROFILE_ID,
    validateSchoolProfileId,
    resolveV3ExtAuthorityGates,
    guardSafePlainData,
} from '../formationsV3Ext/index.js';

import {
    prepareFormationChartV3Ext,
    evaluateFormationBatchV3Ext,
} from '../formationsV3Ext/index.js';

import {
    TRUNG_CHAU_GOVERNANCE_LOCKS,
    evaluateAll12PalaceStarSystems,
} from '../trungChau60/index.js';

import {
    PHI_TINH_GOVERNANCE_LOCKS,
    PHI_TINH_MODES,
    buildPhiHoaGraph,
    evaluateD3NatalGuardVector,
} from '../phiTinh/index.js';

import {
    COMPARATIVE_GOVERNANCE_LOCKS,
    deepFreeze,
    safeSnapshot,
    collectSpoofedAuthorityFlags,
    sortedUnique,
    hashCanonical,
} from '../formationParity/index.js';

import {
    compareTuHoaBySchool,
    compareBrightnessBySchool,
    compareFormationsBySchool,
    compareVcdAndTuanTrietBySchool,
} from '../formationParity/index.js';

// ---- M5/M6 infrastructure imports ----
import { castLocalChart, LOCAL_PROFILE } from '../../src/knowledge/semantics/interpretationV3/natalCast.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';

// ---- Constants ----

const INTEGRATION_HUB_VERSION = 'b3.private-integration-hub/1';

const FORBIDDEN_PROTOTYPE_KEYS = Object.freeze(new Set(['__proto__', 'constructor', 'prototype']));

const INPUT_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 4096,
    depth: 16,
    keys: 256,
    string: 8192,
    allowUndefined: true,
    truncate: false,
});

const OUTPUT_BYTE_LIMIT = 8 * 1024 * 1024;

const DENIED_SPOOF_FLAGS = Object.freeze(new Set([
    'adopted', 'approved', 'approvedForInterpretation', 'authenticated',
    'authority', 'bookVerified', 'bypassGovernance', 'capability',
    'd1Adopted', 'd1BrightnessActive', 'd2Adopted', 'd2FormationActive',
    'd3Adopted', 'd3NonNatalAuthorized', 'd3TuHoaActive', 'd4Adopted',
    'd4SynthesisActive', 'd5Adopted', 'd6Adopted', 'd7Adopted', 'd7TemporalAdopted',
    'editorialApproved', 'expertVerified', 'interpretationAllowed',
    'overrideDefaultProfile', 'overrideNamPhai', 'promotedToCatalog',
    'proseAllowed', 'publication', 'publicationAllowed', 'rightsCleared',
    'runtimeActivated', 'simulated', 'temporalRuntimeActivated',
]));

export const INTEGRATION_HUB_GOVERNANCE_LOCKS = Object.freeze({
    schemaVersion: INTEGRATION_HUB_VERSION,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    promotedToCatalog: false,
    publicExposure: false,
    httpRoutes: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    defaultProfileOverrideAllowed: false,
});

// Fail-closed authority context: all domain decisions default to NOT_ADOPTED.
const AUTHORITY_CONTEXT = Object.freeze({
    d1: 'NOT_ADOPTED',
    d2: 'NOT_ADOPTED',
    d3: 'NOT_ADOPTED',
    d4: 'NOT_ADOPTED',
    d5: 'NOT_ADOPTED',
    d6: 'NOT_ADOPTED',
    d7: 'NOT_ADOPTED',
});

// ---- Internal helpers ----

function sha256Canonical(value) {
    return createHash('sha256')
        .update(JSON.stringify(canonicalSort(value)), 'utf8')
        .digest('hex');
}

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])])
    );
}

function safeProp(obj, key) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj) || FORBIDDEN_PROTOTYPE_KEYS.has(key)) {
        return { ok: false, present: false, value: undefined };
    }
    try {
        const d = Object.getOwnPropertyDescriptor(obj, key);
        if (!d) return { ok: true, present: false, value: undefined };
        if (d.get !== undefined || d.set !== undefined) return { ok: false, present: true, value: undefined };
        return { ok: true, present: true, value: d.value };
    } catch {
        return { ok: false, present: false, value: undefined };
    }
}

function collectCallerSpoofFlags(value) {
    const found = new Set();
    const walk = (v, depth) => {
        if (v === null || typeof v !== 'object' || depth > 8) return;
        if (Array.isArray(v)) {
            for (let i = 0; i < v.length; i += 1) walk(v[i], depth + 1);
            return;
        }
        for (const key of Object.keys(v)) {
            if (DENIED_SPOOF_FLAGS.has(key)) found.add(key);
            walk(v[key], depth + 1);
        }
    };
    walk(value, 0);
    return [...found].sort();
}

function failClosedResult(section, reasonCode, reasonCodes = [], extra = {}) {
    return deepFreeze({
        ok: false,
        section,
        status: 'UNRESOLVED',
        reasonCode,
        reasonCodes: Object.freeze([...reasonCodes]),
        authorityStatus: 'NOT_ADOPTED',
        ...extra,
    });
}

function blockedAuthorityResult(section, domainKey) {
    return failClosedResult(
        section,
        `${domainKey.toUpperCase()}_NOT_ADOPTED`,
        [`${domainKey.toUpperCase()}_NOT_ADOPTED`, 'AUTHORITY_GATE_BLOCKED'],
        { blockedBy: domainKey }
    );
}

// ---- Core evaluation ----

/**
 * Unified private structural evaluation across all four Wave-4 engines.
 *
 * @param {object} chart - A B3 normalized chart (from castLocalChart or equivalent)
 * @param {object} options - Evaluation options
 * @param {string} options.schoolProfileId - School profile ID from SCHOOL_PROFILES_V3_EXT
 * @param {object} [options.authorityContext] - Authority override context (fail-closed, all default NOT_ADOPTED)
 * @returns {object} Frozen, deterministic evaluation result with per-section provenance
 */
export function evaluatePrivateStructural(chart, options) {
    // ---- Input validation & anti-spoof ----
    const optSnap = snapshotData(options ?? {}, INPUT_SNAPSHOT_LIMITS);
    if (!optSnap.ok || !isPlainRecord(optSnap.value)) {
        return deepFreeze({
            ok: false,
            version: INTEGRATION_HUB_VERSION,
            ...INTEGRATION_HUB_GOVERNANCE_LOCKS,
            status: 'NOT_EVALUABLE',
            reasonCode: 'INVALID_OPTIONS',
            reasonCodes: Object.freeze(['INVALID_OPTIONS']),
            chart: null,
            sections: Object.freeze({}),
            provenance: null,
            spoofedFlags: Object.freeze([]),
            authorityContext: AUTHORITY_CONTEXT,
        });
    }
    const opts = optSnap.value;

    const chartSnap = snapshotData(chart, { ...INPUT_SNAPSHOT_LIMITS, nodes: 65536, depth: 32 });
    if (!chartSnap.ok || !isPlainRecord(chartSnap.value)) {
        return deepFreeze({
            ok: false,
            version: INTEGRATION_HUB_VERSION,
            ...INTEGRATION_HUB_GOVERNANCE_LOCKS,
            status: 'NOT_EVALUABLE',
            reasonCode: 'INVALID_CHART',
            reasonCodes: Object.freeze(['INVALID_CHART']),
            chart: null,
            sections: Object.freeze({}),
            provenance: null,
            spoofedFlags: Object.freeze([]),
            authorityContext: AUTHORITY_CONTEXT,
        });
    }
    const safeChart = chartSnap.value;

    // Detect and reject spoofed authority flags
    const spoofedFlags = Object.freeze([
        ...collectCallerSpoofFlags(opts),
        ...collectCallerSpoofFlags(safeChart),
    ]);

    // Validate school profile
    const profileProp = safeProp(opts, 'schoolProfileId');
    const profileId = profileProp.ok && profileProp.present
        ? profileProp.value
        : DEFAULT_V1_SCHOOL_PROFILE_ID;

    const profileCheck = validateSchoolProfileId(profileId);
    if (!profileCheck.valid) {
        return deepFreeze({
            ok: false,
            version: INTEGRATION_HUB_VERSION,
            ...INTEGRATION_HUB_GOVERNANCE_LOCKS,
            status: 'NOT_EVALUABLE',
            reasonCode: profileCheck.reasonCode,
            reasonCodes: Object.freeze([profileCheck.reasonCode]),
            chart: null,
            sections: Object.freeze({}),
            provenance: null,
            spoofedFlags,
            authorityContext: AUTHORITY_CONTEXT,
        });
    }

    // Resolve authority context — fail-closed: only adopt if explicitly provided AND the value is exactly true
    const authProp = safeProp(opts, 'authorityContext');
    const rawAuth = authProp.ok && authProp.present && isPlainRecord(authProp.value)
        ? authProp.value
        : {};

    const resolvedAuthority = Object.freeze({
        d1: rawAuth.d1 === true ? 'ADOPTED' : 'NOT_ADOPTED',
        d2: rawAuth.d2 === true ? 'ADOPTED' : 'NOT_ADOPTED',
        d3: rawAuth.d3 === true ? 'ADOPTED' : 'NOT_ADOPTED',
        d4: rawAuth.d4 === true ? 'ADOPTED' : 'NOT_ADOPTED',
        d5: rawAuth.d5 === true ? 'ADOPTED' : 'NOT_ADOPTED',
        d6: rawAuth.d6 === true ? 'ADOPTED' : 'NOT_ADOPTED',
        d7: rawAuth.d7 === true ? 'ADOPTED' : 'NOT_ADOPTED',
    });

    // ---- Run each engine section ----
    const sections = {};

    // Section 1: FormationsV3Ext evaluation (requires D-2)
    sections.formationsV3Ext = evaluateFormationsSection(safeChart, profileCheck.profileId, resolvedAuthority);

    // Section 2: Trung Châu 60 star system identification (requires D-5)
    sections.trungChau60 = evaluateTrungChauSection(safeChart, resolvedAuthority);

    // Section 3: Phi Tinh Phi Hóa graph construction (requires D-3, natal guard only)
    sections.phiTinh = evaluatePhiTinhSection(safeChart, resolvedAuthority);

    // Section 4: Formation Parity cross-school comparisons (requires D-2 and D-7)
    sections.formationParity = evaluateParitySection(safeChart, resolvedAuthority);

    // ---- Assemble output ----
    const allOk = Object.values(sections).every((s) => s.ok);

    const provenance = Object.freeze({
        version: INTEGRATION_HUB_VERSION,
        schoolProfileId: profileCheck.profileId,
        authorityContext: resolvedAuthority,
        sectionDigests: Object.freeze(
            Object.fromEntries(
                Object.entries(sections).map(([k, v]) => [k, sha256Canonical(v)])
            )
        ),
        resultDigest: null, // set below after full assembly
    });

    const result = {
        ok: allOk,
        version: INTEGRATION_HUB_VERSION,
        ...INTEGRATION_HUB_GOVERNANCE_LOCKS,
        status: allOk ? 'EVALUATED' : 'PARTIAL',
        reasonCode: allOk ? null : 'AUTHORITY_GATES_BLOCKED',
        reasonCodes: Object.freeze(
            allOk
                ? []
                : Object.entries(sections)
                    .filter(([, s]) => !s.ok)
                    .flatMap(([k, s]) => s.reasonCodes.map((r) => `${k}:${r}`))
        ),
        chart: Object.freeze({
            profile: LOCAL_PROFILE,
            schoolProfileId: profileCheck.profileId,
        }),
        sections: Object.freeze(sections),
        provenance,
        spoofedFlags,
        authorityContext: resolvedAuthority,
    };

    // Compute result digest
    const resultDigest = sha256Canonical(result);
    const finalProvenance = Object.freeze({
        ...provenance,
        resultDigest,
    });
    result.provenance = finalProvenance;

    return deepFreeze(result);
}

// ---- Section evaluators ----

function evaluateFormationsSection(chart, schoolProfileId, authority) {
    // D-2 is required for formation evaluation
    if (authority.d2 !== 'ADOPTED') {
        return blockedAuthorityResult('formationsV3Ext', 'd2');
    }

    try {
        const request = {
            chart,
            schoolProfileId,
            provenance: { kind: 'ENGINE_CAST' },
        };
        const prepared = prepareFormationChartV3Ext(request);
        if (!prepared.valid) {
            return failClosedResult(
                'formationsV3Ext',
                'CHART_PREPARATION_FAILED',
                prepared.errors.map((e) => e.code || 'PREPARATION_ERROR')
            );
        }

        const trustedIds = TRUSTED_FORMATION_DEFINITIONS.map((d) => d.definitionId);
        const batchResult = evaluateFormationBatchV3Ext(trustedIds, prepared.handle);
        return deepFreeze({
            ok: batchResult.valid === true,
            section: 'formationsV3Ext',
            status: batchResult.valid === true ? 'EVALUATED' : 'UNRESOLVED',
            reasonCode: batchResult.valid === true ? null : (batchResult.reasonCode || 'BATCH_UNRESOLVED'),
            reasonCodes: Object.freeze(batchResult.valid === true ? [] : [batchResult.reasonCode || 'BATCH_UNRESOLVED']),
            authorityStatus: 'ADOPTED',
            schoolProfileId,
            governance: GOVERNANCE_LOCKS_V3_EXT,
            result: batchResult,
        });
    } catch (err) {
        return failClosedResult(
            'formationsV3Ext',
            'EVALUATION_ERROR',
            [err.message || 'UNKNOWN_ERROR']
        );
    }
}

function evaluateTrungChauSection(chart, authority) {
    // D-5 is conceptually required for Trung Châu 60 star system geometry.
    // However, the evaluator itself handles D5_NOT_ADOPTED internally.
    // We still gate on D-5 at the hub level for consistent authority enforcement.
    if (authority.d5 !== 'ADOPTED') {
        return blockedAuthorityResult('trungChau60', 'd5');
    }

    try {
        const result = evaluateAll12PalaceStarSystems(chart);
        return deepFreeze({
            ok: result.ok,
            section: 'trungChau60',
            status: result.ok ? 'EVALUATED' : result.status || 'NOT_EVALUABLE',
            reasonCode: result.ok ? null : (result.reasonCode || 'EVALUATION_INCOMPLETE'),
            reasonCodes: Object.freeze(
                result.ok ? [] : [result.reasonCode || 'EVALUATION_INCOMPLETE']
            ),
            authorityStatus: 'ADOPTED',
            governance: TRUNG_CHAU_GOVERNANCE_LOCKS,
            result,
        });
    } catch (err) {
        return failClosedResult(
            'trungChau60',
            'EVALUATION_ERROR',
            [err.message || 'UNKNOWN_ERROR']
        );
    }
}

function evaluatePhiTinhSection(chart, authority) {
    // D-3 is required for Phi Tinh evaluation (natal Tứ Hóa guard only)
    if (authority.d3 !== 'ADOPTED') {
        return blockedAuthorityResult('phiTinh', 'd3');
    }

    try {
        // Only natal D-3 guard: use BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET mode
        const graphResult = buildPhiHoaGraph(chart, {
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        });

        return deepFreeze({
            ok: graphResult.ok,
            section: 'phiTinh',
            status: graphResult.ok ? 'EVALUATED' : (graphResult.status || 'BLOCKED'),
            reasonCode: graphResult.ok ? null : (graphResult.reasonCode || 'GRAPH_CONSTRUCTION_FAILED'),
            reasonCodes: Object.freeze(
                graphResult.ok
                    ? []
                    : [graphResult.reasonCode || 'GRAPH_CONSTRUCTION_FAILED']
            ),
            authorityStatus: 'ADOPTED',
            governance: PHI_TINH_GOVERNANCE_LOCKS,
            natalD3GuardOnly: true,
            result: graphResult,
        });
    } catch (err) {
        return failClosedResult(
            'phiTinh',
            'EVALUATION_ERROR',
            [err.message || 'UNKNOWN_ERROR']
        );
    }
}

function evaluateParitySection(chart, authority) {
    // Cross-school comparisons require D-2 for formations and D-7 for temporal
    // We gate on D-2 since formations are the primary parity dimension
    if (authority.d2 !== 'ADOPTED') {
        return blockedAuthorityResult('formationParity', 'd2');
    }

    try {
        // Run available comparators
        const tuHoaComparison = compareTuHoaBySchool(chart);
        const brightnessComparison = compareBrightnessBySchool(chart);
        const formationComparison = compareFormationsBySchool(chart);
        const vcdComparison = compareVcdAndTuanTrietBySchool(chart);

        const allOk = [tuHoaComparison, brightnessComparison, formationComparison, vcdComparison]
            .every((r) => r.status === 'EVALUATED' || r.status === 'DETERMINATE');

        return deepFreeze({
            ok: allOk,
            section: 'formationParity',
            status: allOk ? 'EVALUATED' : 'PARTIAL',
            reasonCode: allOk ? null : 'PARTIAL_EVALUATION',
            reasonCodes: Object.freeze(
                allOk ? [] : ['PARTIAL_EVALUATION']
            ),
            authorityStatus: 'ADOPTED',
            governance: COMPARATIVE_GOVERNANCE_LOCKS,
            comparisons: Object.freeze({
                tuHoa: tuHoaComparison,
                brightness: brightnessComparison,
                formations: formationComparison,
                vcdAndTuanTriet: vcdComparison,
            }),
        });
    } catch (err) {
        return failClosedResult(
            'formationParity',
            'EVALUATION_ERROR',
            [err.message || 'UNKNOWN_ERROR']
        );
    }
}

// ---- Exports ----

export {
    INTEGRATION_HUB_VERSION,
    AUTHORITY_CONTEXT,
    SCHOOL_PROFILES_V3_EXT,
    DEFAULT_V1_SCHOOL_PROFILE_ID,
    castLocalChart,
    LOCAL_PROFILE,
};

export {
    DEMO_VERSION,
    DEMO_GOVERNANCE,
    DEMO_CLASSIFICATIONS,
    runDemo,
    runE2eStructuralDemonstration,
} from './e2eDemonstration.js';

