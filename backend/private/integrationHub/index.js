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
    resolveExtGates,
    guardSafePlainData,
} from '../formationsV3Ext/index.js';

import {
    prepareFormationChartV3Ext,
    evaluateFormationBatchV3Ext,
} from '../formationsV3Ext/index.js';

import {
    TRUNG_CHAU_GOVERNANCE_LOCKS,
    evaluateAll12PalaceStarSystems,
    identifyChartOrbit,
    compareAll12PalacesVcdVirtual,
} from '../trungChau60/index.js';

import {
    PHI_TINH_GOVERNANCE_LOCKS,
    PHI_TINH_MODES,
    resolvePalaceStems,
    identifyLaiNhanCung,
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

// ---- M5/M6 & Domain Authority infrastructure imports ----
import { TRUSTED_FORMATION_DEFINITIONS } from '../../src/knowledge/semantics/formationsV3/catalogV1.js';
import {
    activeDecisions,
    decisionLanes,
    DECISION_LANES,
    inspectAuthority,
} from '../../src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../../src/knowledge/semantics/domainContracts/contracts.js';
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
    'editorialApproved', 'editorialRelease', 'expertVerified', 'httpRoutes',
    'interpretationAllowed', 'overrideDefaultProfile', 'overrideNamPhai',
    'promotedToCatalog', 'proseAllowed', 'publicExposure', 'publication',
    'publicationAllowed', 'released', 'rights', 'rightsCleared',
    'runtimeActivated', 'simulated', 'sourceAuthentication', 'temporalRuntimeActivated',
    'defaultProfileOverrideAllowed',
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
    d2Struct: 'NOT_ADOPTED',
    d2Digest: 'NOT_ADOPTED',
    d2Unit: 'NOT_ADOPTED',
    d3: 'NOT_ADOPTED',
    d3Natal: 'NOT_ADOPTED',
    d3NonNatal: 'NOT_ADOPTED',
    d4: 'NOT_ADOPTED',
    d5: 'NOT_ADOPTED',
    d6: 'NOT_ADOPTED',
    d7: 'NOT_ADOPTED',
    d8: 'NOT_ADOPTED',
    d8a: 'NOT_ADOPTED',
    sp01: 'NOT_ADOPTED',
});

const VALID_DOMAIN_KEYS = Object.freeze(new Set(Object.keys(AUTHORITY_CONTEXT)));

const DOMAIN_ALIAS_MAP = Object.freeze({
    d1: 'd1',
    D1: 'd1',
    'D-1': 'd1',
    [DK.D1]: 'd1',
    d2: 'd2',
    D2: 'd2',
    'D-2': 'd2',
    d2Struct: 'd2Struct',
    D2_STRUCT: 'd2Struct',
    'D2-STRUCT': 'd2Struct',
    [DK.D2_STRUCT]: 'd2Struct',
    d2Digest: 'd2Digest',
    D2_DIGEST: 'd2Digest',
    'D2-DIGEST': 'd2Digest',
    [DK.D2_DIGEST]: 'd2Digest',
    d2Unit: 'd2Unit',
    D2_UNIT: 'd2Unit',
    'D2-UNIT': 'd2Unit',
    [DK.D2_UNIT]: 'd2Unit',
    d3: 'd3',
    D3: 'd3',
    'D-3': 'd3',
    d3Natal: 'd3Natal',
    D3_NATAL: 'd3Natal',
    'D3-NATAL': 'd3Natal',
    L10: 'd3Natal',
    'L-10': 'd3Natal',
    [DK.L10]: 'd3Natal',
    d3NonNatal: 'd3NonNatal',
    D3_NON_NATAL: 'd3NonNatal',
    'D3-NON-NATAL': 'd3NonNatal',
    d4: 'd4',
    D4: 'd4',
    'D-4': 'd4',
    D4_A: 'd4',
    'D4-A': 'd4',
    D4_SYN: 'd4',
    'D4-SYN': 'd4',
    [DK.D4_A]: 'd4',
    'MDC-D4/1#D4-SYN': 'd4',
    d5: 'd5',
    D5: 'd5',
    'D-5': 'd5',
    D5_VCD: 'd5',
    'D5-VCD': 'd5',
    'MDC-D5/1#D5-VCD': 'd5',
    d6: 'd6',
    D6: 'd6',
    'D-6': 'd6',
    [DK.D6]: 'd6',
    [DK.P2_D6_LABELS]: 'd6',
    d7: 'd7',
    D7: 'd7',
    'D-7': 'd7',
    D7_LN1: 'd7',
    'D7-LN1': 'd7',
    [DK.D7_LN1]: 'd7',
    d8: 'd8',
    D8: 'd8',
    'D-8': 'd8',
    D8_REG: 'd8',
    'D8-REG': 'd8',
    [DK.D8_REG]: 'd8',
    [DK.D8_L_AGREE]: 'd8',
    d8a: 'd8a',
    D8A: 'd8a',
    'D-8A': 'd8a',
    'D-8a': 'd8a',
    [DK.D8A]: 'd8a',
    sp01: 'sp01',
    SP01: 'sp01',
    'SP-01': 'sp01',
});

const CARRIER_OPTION_KEYS = Object.freeze([
    'authorityCapability',
    'authority',
    'capability',
    'simulationCapability',
    'simulationToken',
    'inertSimulationToken',
    'allowInertSimulation',
    'authorityContext',
]);

const MINTED_SIMULATION_TOKENS = new WeakSet();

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

/**
 * Mints an immutable, WeakSet-tracked inert simulation token for private testing.
 * Rejects any simSpec containing spoofed authority flags, accessors, or proxies.
 */
export function createInertSimulationToken(simSpec = {}) {
    if (simSpec === null || typeof simSpec !== 'object' || types.isProxy(simSpec) || Array.isArray(simSpec)) {
        throw new TypeError('INVALID_SIMULATION_SPEC');
    }
    if (hasHostileOwnDescriptors(simSpec)) {
        throw new RangeError('SPOOFED_AUTHORITY_FORBIDDEN');
    }

    const domainSet = new Set();
    const ownKeys = Object.getOwnPropertyNames(simSpec);

    for (let i = 0; i < ownKeys.length; i += 1) {
        const key = ownKeys[i];
        if (DENIED_SPOOF_FLAGS.has(key)) {
            throw new RangeError(`SPOOFED_AUTHORITY_FORBIDDEN:${key}`);
        }
        const prop = safeProp(simSpec, key);
        if (!prop.ok) {
            throw new RangeError(`SPOOFED_AUTHORITY_FORBIDDEN:${key}`);
        }
        if (key === 'domains' || key === 'decisions') {
            const list = prop.value;
            if (!Array.isArray(list) || types.isProxy(list) || Object.getPrototypeOf(list) !== Array.prototype) {
                throw new RangeError('INVALID_SIMULATION_DOMAINS');
            }
            for (let j = 0; j < list.length; j += 1) {
                const elemDesc = Object.getOwnPropertyDescriptor(list, j);
                if (!elemDesc || !Object.hasOwn(elemDesc, 'value') || elemDesc.get !== undefined || elemDesc.set !== undefined) {
                    throw new RangeError('INVALID_SIMULATION_DOMAINS');
                }
                const rawItem = elemDesc.value;
                if (typeof rawItem !== 'string' || !Object.hasOwn(DOMAIN_ALIAS_MAP, rawItem)) {
                    throw new RangeError(`INVALID_SIMULATION_DOMAIN:${String(rawItem)}`);
                }
                domainSet.add(DOMAIN_ALIAS_MAP[rawItem]);
            }
            continue;
        }
        if (VALID_DOMAIN_KEYS.has(key)) {
            if (typeof prop.value !== 'boolean') {
                throw new RangeError(`INVALID_SIMULATION_DOMAIN_VALUE:${key}`);
            }
            if (prop.value === true) {
                domainSet.add(key);
            }
            continue;
        }
        throw new RangeError(`SPOOFED_AUTHORITY_FORBIDDEN:${key}`);
    }

    const token = deepFreeze({
        __inertSimulationToken: true,
        domains: Object.freeze([...domainSet].sort()),
        authorityMode: 'SIMULATED_PRIVATE_INERT',
        simulated: true,
        publication: 'WITHHELD',
        interpretationAllowed: false,
    });
    MINTED_SIMULATION_TOKENS.add(token);
    return token;
}

export function isInertSimulationToken(token) {
    return token !== null && typeof token === 'object' && !types.isProxy(token) && MINTED_SIMULATION_TOKENS.has(token);
}

/**
 * Pure helper mapping verified active B3 decision keys and lane provenance to the 15-key hub authority context.
 * Distinguishes partial approvals (e.g. D2-STRUCT vs D2-UNIT, D-3 natal L-10 vs non-natal, D-7 LN-1).
 */
export function deriveAuthorityScopeFromDecisions(keysInput, lanesInput) {
    const keys = keysInput instanceof Set
        ? keysInput
        : Array.isArray(keysInput)
            ? new Set(keysInput)
            : new Set();
    const lanes = lanesInput && typeof lanesInput === 'object' && !types.isProxy(lanesInput)
        ? lanesInput
        : null;

    const hasValidLane = (k) => Boolean(
        k
        && keys.has(k)
        && lanes
        && (lanes[k] === DECISION_LANES.V1 || lanes[k] === DECISION_LANES.V2)
    );

    const d1 = hasValidLane(DK.D1) ? 'ADOPTED' : 'NOT_ADOPTED';
    const d2Struct = hasValidLane(DK.D2_STRUCT) ? 'ADOPTED' : 'NOT_ADOPTED';
    const d2Digest = hasValidLane(DK.D2_DIGEST) ? 'ADOPTED' : 'NOT_ADOPTED';
    const d2Unit = hasValidLane(DK.D2_UNIT) ? 'ADOPTED' : 'NOT_ADOPTED';
    const d2 = (d2Struct === 'ADOPTED' && d2Digest === 'ADOPTED' && d2Unit === 'ADOPTED')
        ? 'ADOPTED'
        : (d2Struct === 'ADOPTED' || d2Digest === 'ADOPTED' || d2Unit === 'ADOPTED')
            ? 'PARTIALLY_ADOPTED'
            : 'NOT_ADOPTED';

    // D-3 natal L-10 never authorizes non-natal Tứ Hóa
    const d3Natal = hasValidLane(DK.L10) ? 'ADOPTED' : 'NOT_ADOPTED';
    const d3NonNatal = 'NOT_ADOPTED';
    const d3 = d3Natal;

    const d4 = (hasValidLane(DK.D4_A) || hasValidLane('MDC-D4/1#D4-SYN')) ? 'ADOPTED' : 'NOT_ADOPTED';
    const d5 = hasValidLane(DK.D5_VCD ?? 'MDC-D5/1#D5-VCD') ? 'ADOPTED' : 'NOT_ADOPTED';
    const d6 = (hasValidLane(DK.D6) || hasValidLane(DK.P2_D6_LABELS)) ? 'ADOPTED' : 'NOT_ADOPTED';
    const d7 = hasValidLane('MDC-D7/1#D7-LN1') ? 'PARTIALLY_ADOPTED' : 'NOT_ADOPTED';

    const d8Full = hasValidLane(DK.D8_REG) || (hasValidLane('MDC-D8/1#D8-S1') && hasValidLane('MDC-D8/1#D8-S2'));
    const d8Partial = hasValidLane(DK.D8_L_AGREE) || hasValidLane('MDC-D8/1#D8-S1') || hasValidLane('MDC-D8/1#D8-S2');
    const d8 = d8Full ? 'ADOPTED' : d8Partial ? 'PARTIALLY_ADOPTED' : 'NOT_ADOPTED';

    const d8aFull = hasValidLane(DK.D8A) || (
        hasValidLane('MDC-D8A/1#D8A-S1')
        && hasValidLane('MDC-D8A/1#D8A-S2')
        && hasValidLane('MDC-D8A/1#D8A-S3')
    );
    const d8aPartial = hasValidLane('MDC-D8A/1#D8A-S1')
        || hasValidLane('MDC-D8A/1#D8A-S2')
        || hasValidLane('MDC-D8A/1#D8A-S3');
    const d8a = d8aFull ? 'ADOPTED' : d8aPartial ? 'PARTIALLY_ADOPTED' : 'NOT_ADOPTED';

    const sp01 = 'NOT_ADOPTED';

    return Object.freeze({
        d1,
        d2,
        d2Struct,
        d2Digest,
        d2Unit,
        d3,
        d3Natal,
        d3NonNatal,
        d4,
        d5,
        d6,
        d7,
        d8,
        d8a,
        sp01,
    });
}

function buildSimulatedAuthorityContext(domainSet) {
    const has = (k) => domainSet.has(k);
    const d1 = has('d1') ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const d2Struct = (has('d2') || has('d2Struct')) ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const d2Digest = (has('d2') || has('d2Digest')) ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const d2Unit = (has('d2') || has('d2Unit')) ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const d2 = (d2Struct === 'SIMULATED_INERT' || d2Digest === 'SIMULATED_INERT' || d2Unit === 'SIMULATED_INERT')
        ? 'SIMULATED_INERT'
        : 'NOT_ADOPTED';

    // Even in simulation, d3 / d3Natal must NOT activate d3NonNatal unless both d3NonNatal and d7 are explicitly simulated
    const d3Natal = (has('d3') || has('d3Natal')) ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const d3NonNatal = (has('d3NonNatal') && has('d7')) ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const d3 = d3Natal;

    const d4 = has('d4') ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const d5 = has('d5') ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const d6 = has('d6') ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const d7 = has('d7') ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const d8 = has('d8') ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const d8a = has('d8a') ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const sp01 = has('sp01') ? 'SIMULATED_INERT' : 'NOT_ADOPTED';

    return Object.freeze({
        d1,
        d2,
        d2Struct,
        d2Digest,
        d2Unit,
        d3,
        d3Natal,
        d3NonNatal,
        d4,
        d5,
        d6,
        d7,
        d8,
        d8a,
        sp01,
    });
}

function resolveHubAuthority(carriers, sanitizedOpts, safeChart) {
    const spoofSet = new Set([
        ...collectCallerSpoofFlags(sanitizedOpts),
        ...collectCallerSpoofFlags(safeChart),
    ]);
    let claimRejected = spoofSet.size > 0;

    // 1. Inspect caller-supplied authorityContext (never accepted as authority; any domain key is a spoof attempt)
    if (carriers.hasAuthorityContext && carriers.authorityContext !== undefined && carriers.authorityContext !== null) {
        const rawCtx = carriers.authorityContext;
        if (typeof rawCtx !== 'object' || Array.isArray(rawCtx) || types.isProxy(rawCtx) || hasHostileOwnDescriptors(rawCtx)) {
            spoofSet.add('authorityContext');
            claimRejected = true;
        } else {
            const ctxKeys = Object.getOwnPropertyNames(rawCtx);
            if (ctxKeys.length > 0) {
                claimRejected = true;
                for (let i = 0; i < ctxKeys.length; i += 1) {
                    const k = ctxKeys[i];
                    spoofSet.add(`authorityContext.${k}`);
                    if (DENIED_SPOOF_FLAGS.has(k)) spoofSet.add(k);
                }
            }
        }
    }

    // 2. Validate allowInertSimulation if provided
    let allowInertSimulation = undefined;
    if (carriers.hasAllowInertSimulation && carriers.allowInertSimulation !== undefined) {
        if (typeof carriers.allowInertSimulation !== 'boolean') {
            spoofSet.add('allowInertSimulation');
            claimRejected = true;
        } else {
            allowInertSimulation = carriers.allowInertSimulation;
        }
    }

    // 3. Inspect capability / simulation token carriers
    let validOwnerCap = null;
    let validSimCap = null;
    let validSimToken = null;

    const carrierEntries = [
        ['authorityCapability', carriers.authorityCapability, carriers.hasAuthorityCapability],
        ['authority', carriers.authority, carriers.hasAuthority],
        ['capability', carriers.capability, carriers.hasCapability],
        ['simulationCapability', carriers.simulationCapability, carriers.hasSimulationCapability],
        ['simulationToken', carriers.simulationToken, carriers.hasSimulationToken],
        ['inertSimulationToken', carriers.inertSimulationToken, carriers.hasInertSimulationToken],
    ];

    for (let i = 0; i < carrierEntries.length; i += 1) {
        const [keyName, val, present] = carrierEntries[i];
        if (!present || val === undefined || val === null) continue;

        if (typeof val !== 'object' || types.isProxy(val) || Array.isArray(val)) {
            spoofSet.add(keyName);
            spoofSet.add('forgedAuthorityCapability');
            claimRejected = true;
            continue;
        }

        if (MINTED_SIMULATION_TOKENS.has(val)) {
            if (allowInertSimulation === false) {
                spoofSet.add(keyName);
                spoofSet.add('simulationTokenRejected');
                claimRejected = true;
            } else if (validSimToken !== null && validSimToken !== val) {
                spoofSet.add('conflictingSimulationTokens');
                claimRejected = true;
            } else {
                validSimToken = val;
            }
            continue;
        }

        const authInfo = inspectAuthority(val);
        if (authInfo !== null) {
            if (authInfo.mode === 'SIMULATED_ADOPTION_TEST_ONLY' || authInfo.simulated === true) {
                if (allowInertSimulation === false || keyName === 'simulationToken' || keyName === 'inertSimulationToken') {
                    spoofSet.add(keyName);
                    spoofSet.add('simulatedCapabilityRejected');
                    claimRejected = true;
                } else if (validSimCap !== null && validSimCap !== val) {
                    spoofSet.add('conflictingSimulationCapabilities');
                    claimRejected = true;
                } else {
                    validSimCap = val;
                }
                continue;
            }

            const lanes = decisionLanes(val);
            if (lanes !== null && authInfo.simulated === false && keyName !== 'simulationToken' && keyName !== 'inertSimulationToken' && keyName !== 'simulationCapability') {
                if (validOwnerCap !== null && validOwnerCap !== val) {
                    spoofSet.add('conflictingAuthorityCapabilities');
                    claimRejected = true;
                } else {
                    validOwnerCap = val;
                }
                continue;
            }

            spoofSet.add(keyName);
            spoofSet.add('forgedAuthorityCapability');
            claimRejected = true;
            continue;
        }

        // Unminted / forged object passed as capability or simulation token
        spoofSet.add(keyName);
        spoofSet.add('forgedAuthorityCapability');
        const simFlag = safeProp(val, '__inertSimulationToken');
        if (simFlag.present) {
            spoofSet.add('forgedSimulationToken');
        }
        for (const subFlag of collectCallerSpoofFlags(val)) {
            spoofSet.add(subFlag);
        }
        claimRejected = true;
    }

    // Cannot mix real capability with simulation token/capability
    const activeCarrierKinds = (validOwnerCap ? 1 : 0) + (validSimCap ? 1 : 0) + (validSimToken ? 1 : 0);
    if (activeCarrierKinds > 1) {
        spoofSet.add('conflictingAuthorityModes');
        claimRejected = true;
    }

    const spoofedFlags = Object.freeze([...spoofSet].sort());

    if (claimRejected) {
        return {
            authorityContext: AUTHORITY_CONTEXT,
            authorityMode: 'CLOSED_DEFAULT',
            simulated: false,
            claimRejected: true,
            spoofedFlags,
            rawCapability: null,
        };
    }

    if (validOwnerCap !== null) {
        const info = inspectAuthority(validOwnerCap);
        const lanes = decisionLanes(validOwnerCap);
        const keys = activeDecisions(validOwnerCap);
        return {
            authorityContext: deriveAuthorityScopeFromDecisions(keys, lanes),
            authorityMode: info?.mode ?? 'OWNER_ADOPTION',
            simulated: false,
            claimRejected: false,
            spoofedFlags,
            rawCapability: validOwnerCap,
        };
    }

    if (validSimToken !== null) {
        const domainSet = new Set(validSimToken.domains);
        return {
            authorityContext: buildSimulatedAuthorityContext(domainSet),
            authorityMode: 'SIMULATED_PRIVATE_INERT',
            simulated: true,
            claimRejected: false,
            spoofedFlags,
            rawCapability: null,
        };
    }

    if (validSimCap !== null) {
        const simKeys = activeDecisions(validSimCap);
        const domainSet = new Set();
        for (const k of simKeys) {
            if (Object.hasOwn(DOMAIN_ALIAS_MAP, k)) {
                domainSet.add(DOMAIN_ALIAS_MAP[k]);
            }
        }
        return {
            authorityContext: buildSimulatedAuthorityContext(domainSet),
            authorityMode: 'SIMULATED_PRIVATE_INERT',
            simulated: true,
            claimRejected: false,
            spoofedFlags,
            rawCapability: null,
        };
    }

    return {
        authorityContext: AUTHORITY_CONTEXT,
        authorityMode: 'CLOSED_DEFAULT',
        simulated: false,
        claimRejected: false,
        spoofedFlags,
        rawCapability: null,
    };
}

function failClosedResult(section, reasonCode, reasonCodes = [], extra = {}) {
    return deepFreeze({
        ok: false,
        section,
        status: 'UNRESOLVED',
        reasonCode,
        reasonCodes: Object.freeze([...reasonCodes]),
        authorityStatus: 'NOT_ADOPTED',
        simulated: false,
        ...extra,
    });
}

function blockedAuthorityResult(section, domainKey, extra = {}) {
    return failClosedResult(
        section,
        `${domainKey.toUpperCase()}_NOT_ADOPTED`,
        [`${domainKey.toUpperCase()}_NOT_ADOPTED`, 'AUTHORITY_GATE_BLOCKED'],
        { blockedBy: domainKey, ...extra }
    );
}

// ---- Core evaluation ----

/**
 * Unified private structural evaluation across all four Wave-4 engines.
 *
 * @param {object} chart - A B3 normalized chart (from castLocalChart or equivalent)
 * @param {object} [options] - Evaluation options
 * @param {string} [options.schoolProfileId] - School profile ID from SCHOOL_PROFILES_V3_EXT
 * @param {object} [options.authorityCapability] - Verified B3 domain-contract capability
 * @param {object} [options.simulationToken] - WeakSet-minted inert simulation token
 * @param {object} [options.simulationCapability] - B3 simulated capability (SIMULATED_ADOPTION_TEST_ONLY)
 * @returns {object} Frozen, deterministic evaluation result with per-section provenance
 */
export function evaluatePrivateStructural(chart, options) {
    const invalidOptionsReturn = () => deepFreeze({
        ok: false,
        version: INTEGRATION_HUB_VERSION,
        ...INTEGRATION_HUB_GOVERNANCE_LOCKS,
        status: 'NOT_EVALUABLE',
        reasonCode: 'INVALID_OPTIONS',
        reasonCodes: Object.freeze(['INVALID_OPTIONS']),
        simulated: false,
        authorityMode: 'CLOSED_DEFAULT',
        chart: null,
        sections: Object.freeze({}),
        provenance: null,
        spoofedFlags: Object.freeze([]),
        authorityContext: AUTHORITY_CONTEXT,
    });

    // ---- Extract capability & simulation carriers BEFORE snapshotData ----
    let rawOptions = options ?? {};
    if (rawOptions === null || typeof rawOptions !== 'object' || Array.isArray(rawOptions) || types.isProxy(rawOptions)) {
        return invalidOptionsReturn();
    }

    // Support passing a minted capability or simulation token directly as `options`
    if (MINTED_SIMULATION_TOKENS.has(rawOptions)) {
        rawOptions = { simulationToken: rawOptions };
    } else if (inspectAuthority(rawOptions) !== null) {
        rawOptions = { authorityCapability: rawOptions };
    } else {
        if (hasHostileOwnDescriptors(rawOptions)) {
            return invalidOptionsReturn();
        }
        const kindProp = safeProp(rawOptions, 'kind');
        const simFlagProp = safeProp(rawOptions, '__inertSimulationToken');
        if (
            (kindProp.present && typeof kindProp.value === 'string' && kindProp.value.startsWith('b3-domain-contract-authority'))
            || simFlagProp.present
        ) {
            rawOptions = { authorityCapability: rawOptions };
        }
    }

    const carriers = {
        hasAuthorityCapability: false,
        authorityCapability: undefined,
        hasAuthority: false,
        authority: undefined,
        hasCapability: false,
        capability: undefined,
        hasSimulationCapability: false,
        simulationCapability: undefined,
        hasSimulationToken: false,
        simulationToken: undefined,
        hasInertSimulationToken: false,
        inertSimulationToken: undefined,
        hasAllowInertSimulation: false,
        allowInertSimulation: undefined,
        hasAuthorityContext: false,
        authorityContext: undefined,
    };

    const restOptions = {};
    const ownOptionKeys = Object.getOwnPropertyNames(rawOptions);
    for (let i = 0; i < ownOptionKeys.length; i += 1) {
        const key = ownOptionKeys[i];
        const prop = safeProp(rawOptions, key);
        if (!prop.ok) {
            return invalidOptionsReturn();
        }
        if (key === 'authorityCapability') {
            carriers.hasAuthorityCapability = true;
            carriers.authorityCapability = prop.value;
        } else if (key === 'authority') {
            carriers.hasAuthority = true;
            carriers.authority = prop.value;
        } else if (key === 'capability') {
            carriers.hasCapability = true;
            carriers.capability = prop.value;
        } else if (key === 'simulationCapability') {
            carriers.hasSimulationCapability = true;
            carriers.simulationCapability = prop.value;
        } else if (key === 'simulationToken') {
            carriers.hasSimulationToken = true;
            carriers.simulationToken = prop.value;
        } else if (key === 'inertSimulationToken') {
            carriers.hasInertSimulationToken = true;
            carriers.inertSimulationToken = prop.value;
        } else if (key === 'allowInertSimulation') {
            carriers.hasAllowInertSimulation = true;
            carriers.allowInertSimulation = prop.value;
        } else if (key === 'authorityContext') {
            carriers.hasAuthorityContext = true;
            carriers.authorityContext = prop.value;
        } else {
            restOptions[key] = prop.value;
        }
    }

    const optSnap = snapshotData(restOptions, INPUT_SNAPSHOT_LIMITS);
    if (!optSnap.ok || !isPlainRecord(optSnap.value)) {
        return invalidOptionsReturn();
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
            simulated: false,
            authorityMode: 'CLOSED_DEFAULT',
            chart: null,
            sections: Object.freeze({}),
            provenance: null,
            spoofedFlags: Object.freeze([]),
            authorityContext: AUTHORITY_CONTEXT,
        });
    }
    const safeChart = chartSnap.value;

    // Resolve authority & detect spoof attempts
    const authResolution = resolveHubAuthority(carriers, opts, safeChart);
    const {
        authorityContext: resolvedAuthority,
        authorityMode,
        simulated,
        claimRejected,
        spoofedFlags,
        rawCapability,
    } = authResolution;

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
            reasonCodes: Object.freeze([
                ...(claimRejected ? ['CALLER_AUTHORITY_CLAIM_REJECTED'] : []),
                profileCheck.reasonCode,
            ]),
            simulated: false,
            authorityMode: 'CLOSED_DEFAULT',
            chart: null,
            sections: Object.freeze({}),
            provenance: null,
            spoofedFlags,
            authorityContext: AUTHORITY_CONTEXT,
        });
    }

    // ---- Run each engine section ----
    const sections = {};

    // Section 1: FormationsV3Ext evaluation (requires D-2 structural authority)
    sections.formationsV3Ext = evaluateFormationsSection(
        safeChart,
        profileCheck.profileId,
        resolvedAuthority,
        rawCapability
    );

    // Section 2: Trung Châu 60 star system geometry (unconditional) + VCD borrowing (requires D-5)
    sections.trungChau60 = evaluateTrungChauSection(safeChart, resolvedAuthority);

    // Section 3: Phi Tinh Phi Hóa graph construction (requires natal D-3; non-natal D-3 stays blocked)
    sections.phiTinh = evaluatePhiTinhSection(safeChart, resolvedAuthority);

    // Section 4: Formation Parity cross-school comparisons (requires D-2 structural authority)
    sections.formationParity = evaluateParitySection(safeChart, resolvedAuthority);

    // ---- Assemble output ----
    const sectionReasonCodes = Object.entries(sections)
        .filter(([, s]) => !s.ok)
        .flatMap(([k, s]) => s.reasonCodes.map((r) => `${k}:${r}`));

    const combinedReasonCodes = [
        ...(claimRejected ? ['CALLER_AUTHORITY_CLAIM_REJECTED'] : []),
        ...sectionReasonCodes,
    ];

    const allOk = !claimRejected && Object.values(sections).every((s) => s.ok);

    const provenance = Object.freeze({
        version: INTEGRATION_HUB_VERSION,
        schoolProfileId: profileCheck.profileId,
        authorityMode,
        simulated,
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
        reasonCode: allOk
            ? null
            : claimRejected
                ? 'CALLER_AUTHORITY_CLAIM_REJECTED'
                : 'AUTHORITY_GATES_BLOCKED',
        reasonCodes: Object.freeze(allOk ? [] : combinedReasonCodes),
        simulated,
        authorityMode,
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

function evaluateFormationsSection(chart, schoolProfileId, authority, rawCapability) {
    // D-2 structural authority is required for formation AST evaluation
    if (authority.d2Struct !== 'ADOPTED' && authority.d2Struct !== 'SIMULATED_INERT') {
        return blockedAuthorityResult('formationsV3Ext', 'd2');
    }

    const sectionAuthStatus = authority.d2 === 'SIMULATED_INERT' || authority.d2Struct === 'SIMULATED_INERT'
        ? 'SIMULATED_INERT'
        : authority.d2 === 'ADOPTED'
            ? 'ADOPTED'
            : 'PARTIALLY_ADOPTED';
    const isSimulated = sectionAuthStatus === 'SIMULATED_INERT';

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
                prepared.errors.map((e) => e.code || 'PREPARATION_ERROR'),
                {
                    authorityStatus: sectionAuthStatus,
                    simulated: isSimulated,
                    governance: GOVERNANCE_LOCKS_V3_EXT,
                }
            );
        }

        const extGates = resolveExtGates(rawCapability ? { capability: rawCapability } : undefined);
        const trustedIds = TRUSTED_FORMATION_DEFINITIONS.map((d) => d.definitionId);
        const batchResult = evaluateFormationBatchV3Ext(
            trustedIds,
            prepared.handle,
            rawCapability ? { capability: rawCapability } : {}
        );
        return deepFreeze({
            ok: batchResult.valid === true,
            section: 'formationsV3Ext',
            status: batchResult.valid === true ? 'EVALUATED' : 'UNRESOLVED',
            reasonCode: batchResult.valid === true ? null : (batchResult.reasonCode || 'BATCH_UNRESOLVED'),
            reasonCodes: Object.freeze(batchResult.valid === true ? [] : [batchResult.reasonCode || 'BATCH_UNRESOLVED']),
            authorityStatus: sectionAuthStatus,
            d2StructStatus: authority.d2Struct,
            d2DigestStatus: authority.d2Digest,
            d2UnitStatus: authority.d2Unit,
            unitReleaseAuthorized: false,
            simulated: isSimulated,
            schoolProfileId,
            governance: GOVERNANCE_LOCKS_V3_EXT,
            extGates,
            result: batchResult,
        });
    } catch (err) {
        return failClosedResult(
            'formationsV3Ext',
            'EVALUATION_ERROR',
            [err.message || 'UNKNOWN_ERROR'],
            {
                authorityStatus: sectionAuthStatus,
                simulated: isSimulated,
                governance: GOVERNANCE_LOCKS_V3_EXT,
            }
        );
    }
}

function evaluateTrungChauSection(chart, authority) {
    // 60-star-system host geometry and chart orbit are pure structural geometry independent of D-5 VCD borrowing!
    try {
        const starSystems = evaluateAll12PalaceStarSystems(chart);
        const orbit = identifyChartOrbit(chart);
        const d5Active = authority.d5 === 'ADOPTED' || authority.d5 === 'SIMULATED_INERT';

        if (!d5Active) {
            const data = Object.freeze({
                starSystems,
                orbit,
                geometryAuthority: 'STRUCTURAL_GEOMETRY_INDEPENDENT_OF_D5',
                vcdComparison: null,
                vcdBorrowingStatus: 'UNRESOLVED_D5_NOT_ADOPTED',
            });
            return deepFreeze({
                ok: false,
                section: 'trungChau60',
                status: 'UNRESOLVED',
                reasonCode: 'D5_NOT_ADOPTED',
                reasonCodes: Object.freeze(['D5_NOT_ADOPTED', 'AUTHORITY_GATE_BLOCKED']),
                authorityStatus: 'NOT_ADOPTED',
                simulated: false,
                blockedBy: 'd5',
                geometryAuthority: 'STRUCTURAL_GEOMETRY_INDEPENDENT_OF_D5',
                governance: TRUNG_CHAU_GOVERNANCE_LOCKS,
                data,
                result: starSystems,
            });
        }

        const isSimulated = authority.d5 === 'SIMULATED_INERT';
        const vcdComparison = compareAll12PalacesVcdVirtual(chart);
        const data = Object.freeze({
            starSystems,
            orbit,
            geometryAuthority: 'STRUCTURAL_GEOMETRY_INDEPENDENT_OF_D5',
            vcdComparison,
            vcdBorrowingAuthority: authority.d5,
            vcdBorrowingStatus: isSimulated ? 'SIMULATED_INERT' : 'EVALUATED',
        });

        const geomOk = Boolean(starSystems.ok && orbit.ok);
        return deepFreeze({
            ok: geomOk,
            section: 'trungChau60',
            status: geomOk ? 'EVALUATED' : (starSystems.status || 'NOT_EVALUABLE'),
            reasonCode: geomOk ? null : (starSystems.reasonCode || 'EVALUATION_INCOMPLETE'),
            reasonCodes: Object.freeze(
                geomOk ? [] : [starSystems.reasonCode || 'EVALUATION_INCOMPLETE']
            ),
            authorityStatus: authority.d5,
            simulated: isSimulated,
            geometryAuthority: 'STRUCTURAL_GEOMETRY_INDEPENDENT_OF_D5',
            vcdBorrowingAuthority: authority.d5,
            governance: TRUNG_CHAU_GOVERNANCE_LOCKS,
            data,
            result: starSystems,
        });
    } catch (err) {
        return failClosedResult(
            'trungChau60',
            'EVALUATION_ERROR',
            [err.message || 'UNKNOWN_ERROR'],
            {
                governance: TRUNG_CHAU_GOVERNANCE_LOCKS,
            }
        );
    }
}

function evaluatePhiTinhSection(chart, authority) {
    // Gate natal/palace-stem structural evaluation strictly on authority.d3Natal.
    // Natal D-3 approval NEVER implies non-natal D-3 approval.
    const d3NatalActive = authority.d3Natal === 'ADOPTED' || authority.d3Natal === 'SIMULATED_INERT';
    if (!d3NatalActive) {
        const blockedData = Object.freeze({
            d3NatalStatus: authority.d3Natal,
            d3NonNatalStatus: authority.d3NonNatal,
            nonNatalTuHoaActivation: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
        });
        return blockedAuthorityResult('phiTinh', 'd3', {
            d3NatalStatus: authority.d3Natal,
            d3NonNatalStatus: authority.d3NonNatal,
            nonNatalTuHoaActivation: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
            governance: PHI_TINH_GOVERNANCE_LOCKS,
            data: blockedData,
        });
    }

    const isSimulated = authority.d3Natal === 'SIMULATED_INERT';
    try {
        const canIndex = chart?.lunar?.canIndex;
        const palaceStems = canIndex != null
            ? resolvePalaceStems(canIndex, chart)
            : Object.freeze({ ok: false, reasonCode: 'MISSING_CAN_INDEX' });
        const laiNhan = canIndex != null
            ? identifyLaiNhanCung(canIndex, chart)
            : Object.freeze({ ok: false, reasonCode: 'MISSING_CAN_INDEX' });
        const natalGuard = evaluateD3NatalGuardVector({
            vectorId: 'hub-d3-natal-guard',
            targetScope: 'GUARDS',
        });
        const graphResult = buildPhiHoaGraph(chart, {
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            tuHoaProfileId: 'RUNTIME_ENGINE',
            activateTemporal: false,
        });

        const data = Object.freeze({
            palaceStems,
            laiNhan,
            natalGuard,
            graph: graphResult,
            d3NatalStatus: authority.d3Natal,
            d3NonNatalStatus: authority.d3NonNatal,
            nonNatalTuHoaActivation: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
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
            authorityStatus: authority.d3Natal,
            simulated: isSimulated,
            d3NatalStatus: authority.d3Natal,
            d3NonNatalStatus: authority.d3NonNatal,
            nonNatalTuHoaActivation: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
            governance: PHI_TINH_GOVERNANCE_LOCKS,
            natalD3GuardOnly: true,
            data,
            result: graphResult,
        });
    } catch (err) {
        return failClosedResult(
            'phiTinh',
            'EVALUATION_ERROR',
            [err.message || 'UNKNOWN_ERROR'],
            {
                authorityStatus: authority.d3Natal,
                simulated: isSimulated,
                d3NatalStatus: authority.d3Natal,
                d3NonNatalStatus: authority.d3NonNatal,
                nonNatalTuHoaActivation: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
                governance: PHI_TINH_GOVERNANCE_LOCKS,
            }
        );
    }
}

function evaluateParitySection(chart, authority) {
    // Cross-school formation comparisons require D-2 structural authority
    if (authority.d2Struct !== 'ADOPTED' && authority.d2Struct !== 'SIMULATED_INERT') {
        return blockedAuthorityResult('formationParity', 'd2');
    }

    const sectionAuthStatus = authority.d2 === 'SIMULATED_INERT' || authority.d2Struct === 'SIMULATED_INERT'
        ? 'SIMULATED_INERT'
        : authority.d2 === 'ADOPTED'
            ? 'ADOPTED'
            : 'PARTIALLY_ADOPTED';
    const isSimulated = sectionAuthStatus === 'SIMULATED_INERT';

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
            authorityStatus: sectionAuthStatus,
            simulated: isSimulated,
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
            [err.message || 'UNKNOWN_ERROR'],
            {
                authorityStatus: sectionAuthStatus,
                simulated: isSimulated,
                governance: COMPARATIVE_GOVERNANCE_LOCKS,
            }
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


