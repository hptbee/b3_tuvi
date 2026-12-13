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
    evaluateAllPrivateExtendedFormations,
    evaluateAllWave24ReconciledFormations,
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
import {
    DK,
    SUPPORTING_REACHABLE_DECISION_KEYS,
} from '../../src/knowledge/semantics/domainContracts/contracts.js';
import { castLocalChart, LOCAL_PROFILE } from '../../src/knowledge/semantics/interpretationV3/natalCast.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';

// ---- Wave 5 / Wave 6 Integration Hub submodule imports ----
import * as wholeChartPipelineMod from './wholeChartPipeline.js';
import * as crossSchoolVerifierMod from './crossSchoolVerifier.js';
import * as fdP328PilotMod from './fdP328Pilot.js';
import * as temporalPilotMod from './temporalPilot.js';
import * as m6EvidenceBridgeMod from './m6EvidenceBridge.js';
import * as goldenChartCorpusMod from './goldenChartCorpus.js';
import {
    MULTI_LEVEL_SYNTHESIS_V26_SCHEMA,
    SIX_PAIRED_AXES_V26_SCHEMA,
    D4_CONFLICT_NARROWING_V26_SCHEMA,
    MULTI_LEVEL_SYNTHESIS_V26_GOVERNANCE_LOCKS,
    TEN_SYNTHESIS_LEVEL_IDS,
    D4_UNKNOWN_PREMISE_TRIGGERS,
    WAVE24_1001_DISCREPANCY_RESOLUTIONS,
    evaluateTenLevelControlledSynthesis,
    evaluateSixPairedAxesV26,
    propagateSynthesisConflictsAndAbstentions,
} from './multiLevelSynthesisV26.js';
import {
    GOLDEN_CORPUS_PHASE2_SCHEMA,
    GOLDEN_CORPUS_PHASE2_GOVERNANCE_LOCKS,
    PHASE2_GOLDEN_DIMENSIONS,
    PHASE2_TWELVE_ORBIT_FIXTURES,
    evaluatePhase2GoldenCorpus,
} from './goldenChartCorpusPhase2.js';
import {
    PHASE4_WHOLE_CHART_CONTROLLED_SYNTHESIS_SCHEMA,
    PHASE4_WHOLE_CHART_GOVERNANCE_LOCKS,
    buildPhase4WholeChartControlledSynthesis,
    auditPhase4WholeChartControlledSynthesis,
} from './phase4WholeChartIntelligence.js';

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

export const INACTIVE_CONTRACTS = Object.freeze([
    'D-1', 'D-2', 'D-3', 'D-4', 'D-5', 'D-7', 'SP-01',
]);

export const INACTIVE_SUPPORTING_CONTRACTS = Object.freeze([
    'MDC-SUPCTX', 'MDC-SUPBR', 'MDC-SUPGRP', 'MDC-SUPSET',
]);

const SUPPORTING_DECISION_KEYS_BY_DOMAIN = Object.freeze({
    'MDC-SUPCTX': Object.freeze(SUPPORTING_REACHABLE_DECISION_KEYS.filter((k) => k.startsWith('MDC-SUPCTX/'))),
    'MDC-SUPBR': Object.freeze(SUPPORTING_REACHABLE_DECISION_KEYS.filter((k) => k.startsWith('MDC-SUPBR/'))),
    'MDC-SUPGRP': Object.freeze(SUPPORTING_REACHABLE_DECISION_KEYS.filter((k) => k.startsWith('MDC-SUPGRP/'))),
    'MDC-SUPSET': Object.freeze(SUPPORTING_REACHABLE_DECISION_KEYS.filter((k) => k.startsWith('MDC-SUPSET/'))),
    'MDC-SUP': Object.freeze([...SUPPORTING_REACHABLE_DECISION_KEYS]),
});

const SUPPORTING_REACHABLE_DECISION_KEY_SET = Object.freeze(new Set(SUPPORTING_REACHABLE_DECISION_KEYS));

function attachAuthorityContextMetadata(target, extraNonEnumerable = {}) {
    const descriptors = {
        inactiveContracts: {
            value: INACTIVE_CONTRACTS,
            writable: false,
            enumerable: false,
            configurable: false,
        },
        inactiveSupportingContracts: {
            value: INACTIVE_SUPPORTING_CONTRACTS,
            writable: false,
            enumerable: false,
            configurable: false,
        },
    };
    const extraKeys = Object.keys(extraNonEnumerable);
    for (let i = 0; i < extraKeys.length; i += 1) {
        const k = extraKeys[i];
        descriptors[k] = {
            value: extraNonEnumerable[k],
            writable: false,
            enumerable: false,
            configurable: false,
        };
    }
    Object.defineProperties(target, descriptors);
    return Object.freeze(target);
}

// Fail-closed authority context: all domain decisions default to NOT_ADOPTED.
const AUTHORITY_CONTEXT = attachAuthorityContextMetadata({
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
}, {
    mdcSupCtx: 'NOT_ADOPTED',
    mdcSupBr: 'NOT_ADOPTED',
    mdcSupGrp: 'NOT_ADOPTED',
    mdcSupSet: 'NOT_ADOPTED',
    unlockedSupportingDecisionKeys: Object.freeze([]),
});

export const DOMAIN_ALIAS_MAP = Object.freeze({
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
    'MDC-SUPCTX': 'MDC-SUPCTX',
    'MDC-SUPCTX/1': 'MDC-SUPCTX',
    MDC_SUPCTX: 'MDC-SUPCTX',
    mdcSupCtx: 'MDC-SUPCTX',
    SUPCTX: 'MDC-SUPCTX',
    [DK.SUP_EX1]: 'MDC-SUPCTX',
    [DK.SUP_ZONE]: 'MDC-SUPCTX',
    [DK.SUP_SOLO]: 'MDC-SUPCTX',
    [DK.SUP_XIANGSHENG]: 'MDC-SUPCTX',
    'MDC-SUPBR': 'MDC-SUPBR',
    'MDC-SUPBR/1': 'MDC-SUPBR',
    MDC_SUPBR: 'MDC-SUPBR',
    mdcSupBr: 'MDC-SUPBR',
    SUPBR: 'MDC-SUPBR',
    [DK.SUP_BR]: 'MDC-SUPBR',
    'MDC-SUPGRP': 'MDC-SUPGRP',
    'MDC-SUPGRP/1': 'MDC-SUPGRP',
    MDC_SUPGRP: 'MDC-SUPGRP',
    mdcSupGrp: 'MDC-SUPGRP',
    SUPGRP: 'MDC-SUPGRP',
    [DK.SUP_GRP]: 'MDC-SUPGRP',
    'MDC-SUPSET': 'MDC-SUPSET',
    'MDC-SUPSET/1': 'MDC-SUPSET',
    MDC_SUPSET: 'MDC-SUPSET',
    mdcSupSet: 'MDC-SUPSET',
    SUPSET: 'MDC-SUPSET',
    [DK.SUP_JI]: 'MDC-SUPSET',
    [DK.SUP_SISHA]: 'MDC-SUPSET',
    [DK.SUP_SHA]: 'MDC-SUPSET',
    'MDC-SUP': 'MDC-SUP',
    'MDC-SUP*': 'MDC-SUP',
    MDC_SUP: 'MDC-SUP',
    mdcSup: 'MDC-SUP',
    SUP: 'MDC-SUP',
});

const VALID_DOMAIN_KEYS = Object.freeze(new Set([
    ...Object.keys(AUTHORITY_CONTEXT),
    'MDC-SUPCTX',
    'MDC-SUPBR',
    'MDC-SUPGRP',
    'MDC-SUPSET',
    'MDC-SUP',
    'mdcSupCtx',
    'mdcSupBr',
    'mdcSupGrp',
    'mdcSupSet',
    'mdcSup',
]));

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

function recordSimulatedDomainAndDecisions(rawItem, domainSet, supportingDecisionKeySet) {
    const mapped = DOMAIN_ALIAS_MAP[rawItem];
    if (!mapped) return;
    if (mapped === 'MDC-SUP') {
        domainSet.add('MDC-SUP');
        domainSet.add('MDC-SUPCTX');
        domainSet.add('MDC-SUPBR');
        domainSet.add('MDC-SUPGRP');
        domainSet.add('MDC-SUPSET');
        for (let i = 0; i < SUPPORTING_REACHABLE_DECISION_KEYS.length; i += 1) {
            supportingDecisionKeySet.add(SUPPORTING_REACHABLE_DECISION_KEYS[i]);
        }
        return;
    }
    domainSet.add(mapped);
    if (SUPPORTING_REACHABLE_DECISION_KEY_SET.has(rawItem)) {
        supportingDecisionKeySet.add(rawItem);
    } else if (Object.hasOwn(SUPPORTING_DECISION_KEYS_BY_DOMAIN, mapped)) {
        const keys = SUPPORTING_DECISION_KEYS_BY_DOMAIN[mapped];
        for (let i = 0; i < keys.length; i += 1) {
            supportingDecisionKeySet.add(keys[i]);
        }
    }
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
    const supportingDecisionKeySet = new Set();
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
        if (key === 'domains' || key === 'decisions' || key === 'unlockedDomains' || key === 'unlockedDecisions') {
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
                recordSimulatedDomainAndDecisions(rawItem, domainSet, supportingDecisionKeySet);
            }
            continue;
        }
        if (VALID_DOMAIN_KEYS.has(key)) {
            if (typeof prop.value !== 'boolean') {
                throw new RangeError(`INVALID_SIMULATION_DOMAIN_VALUE:${key}`);
            }
            if (prop.value === true) {
                recordSimulatedDomainAndDecisions(key, domainSet, supportingDecisionKeySet);
            }
            continue;
        }
        throw new RangeError(`SPOOFED_AUTHORITY_FORBIDDEN:${key}`);
    }

    const sortedDomains = Object.freeze([...domainSet].sort());
    const sortedSupportingDecisionKeys = Object.freeze([...supportingDecisionKeySet].sort());

    const token = deepFreeze({
        __inertSimulationToken: true,
        domains: sortedDomains,
        unlockedDomains: sortedDomains,
        unlockedDecisionKeys: sortedSupportingDecisionKeys,
        supportingDecisionKeys: sortedSupportingDecisionKeys,
        decisions: sortedSupportingDecisionKeys,
        authorityMode: 'SIMULATED_PRIVATE_INERT',
        simulated: true,
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        publicExposure: false,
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

    return attachAuthorityContextMetadata({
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
    }, {
        mdcSupCtx: 'NOT_ADOPTED',
        mdcSupBr: 'NOT_ADOPTED',
        mdcSupGrp: 'NOT_ADOPTED',
        mdcSupSet: 'NOT_ADOPTED',
        unlockedSupportingDecisionKeys: Object.freeze([]),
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

    const mdcSupCtx = (has('MDC-SUPCTX') || has('MDC-SUP')) ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const mdcSupBr = (has('MDC-SUPBR') || has('MDC-SUP')) ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const mdcSupGrp = (has('MDC-SUPGRP') || has('MDC-SUP')) ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const mdcSupSet = (has('MDC-SUPSET') || has('MDC-SUP')) ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const unlockedSupSet = new Set();
    if (mdcSupCtx === 'SIMULATED_INERT') {
        for (const k of SUPPORTING_DECISION_KEYS_BY_DOMAIN['MDC-SUPCTX']) unlockedSupSet.add(k);
    }
    if (mdcSupBr === 'SIMULATED_INERT') {
        for (const k of SUPPORTING_DECISION_KEYS_BY_DOMAIN['MDC-SUPBR']) unlockedSupSet.add(k);
    }
    if (mdcSupGrp === 'SIMULATED_INERT') {
        for (const k of SUPPORTING_DECISION_KEYS_BY_DOMAIN['MDC-SUPGRP']) unlockedSupSet.add(k);
    }
    if (mdcSupSet === 'SIMULATED_INERT') {
        for (const k of SUPPORTING_DECISION_KEYS_BY_DOMAIN['MDC-SUPSET']) unlockedSupSet.add(k);
    }

    return attachAuthorityContextMetadata({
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
    }, {
        mdcSupCtx,
        mdcSupBr,
        mdcSupGrp,
        mdcSupSet,
        unlockedSupportingDecisionKeys: Object.freeze([...unlockedSupSet].sort()),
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

    // Validate optional Wave 24 opt-in flag (default-off preserves exact pre-Wave-24 digests)
    const incW24Prop = safeProp(opts, 'includeWave24Reconciliation');
    if (incW24Prop.present && incW24Prop.value !== undefined && typeof incW24Prop.value !== 'boolean') {
        return invalidOptionsReturn();
    }
    const includeWave24Reconciliation = incW24Prop.ok && incW24Prop.present && incW24Prop.value === true;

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
    sections.trungChau60 = evaluateTrungChauSection(safeChart, resolvedAuthority, includeWave24Reconciliation);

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

function evaluateTrungChauSection(chart, authority, includeWave24Reconciliation = false) {
    // 60-star-system host geometry and chart orbit are pure structural geometry independent of D-5 VCD borrowing!
    try {
        const starSystems = evaluateAll12PalaceStarSystems(chart);
        const orbit = identifyChartOrbit(chart);
        const rawExtendedFormations = evaluateAllPrivateExtendedFormations(chart);
        const { wave24SplitSubFormations: _w24SplitSubFormations, ...legacyExtendedFormations } = rawExtendedFormations;
        const extendedFormations = includeWave24Reconciliation
            ? rawExtendedFormations
            : deepFreeze(legacyExtendedFormations);
        const wave24Reconciliation = includeWave24Reconciliation
            ? evaluateAllWave24ReconciledFormations(chart)
            : undefined;
        const d5Active = authority.d5 === 'ADOPTED' || authority.d5 === 'SIMULATED_INERT';

        if (!d5Active) {
            const data = Object.freeze({
                starSystems,
                orbit,
                extendedFormations,
                ...(includeWave24Reconciliation ? { wave24Reconciliation } : {}),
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
            extendedFormations,
            ...(includeWave24Reconciliation ? { wave24Reconciliation } : {}),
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

export {
    SUPPORTING_REACHABLE_DECISION_KEYS,
};

// ---- Wave 5 / Wave 6 Integration Hub Barrel Exports ----

// 1. wholeChartPipeline.js
export {
    WHOLE_CHART_PIPELINE_SCHEMA,
    CANONICAL_12_FUNCTIONAL_PALACES,
    evaluateWholeChartPipeline,
    verifyWholeChartPipelineCompleteness,
    derivePipelineLiveV3AuthoritySync,
    FOUR_LAYER_PIPELINE_VERSION,
    FOUR_LAYER_GOVERNANCE_LOCKS,
    evaluateFourLayerNormalizedChart,
    runFourLayerChartPipeline,
} from './wholeChartPipeline.js';

// 2. crossSchoolVerifier.js
export {
    CROSS_SCHOOL_VERIFIER_VERSION,
    CROSS_SCHOOL_VERIFIER_VERSION as CROSS_SCHOOL_VERIFIER_SCHEMA,
    FOUR_SCHOOL_IDS,
    FOUR_SCHOOL_IDS as SUPPORTED_SCHOOL_IDS,
    DIFFERENCE_TAXONOMY,
    DIFFERENCE_TAXONOMY as DISPUTED_CROSS_SCHOOL_DIMENSIONS,
    LEGITIMATE_SCHOOL_SCOPES,
    verifyCrossSchoolChart,
    verifyCrossSchoolChart as evaluateCrossSchoolComparison,
    auditCrossSchoolCatalogDisputes,
    auditCrossSchoolCatalogDisputes as verifySchoolIsolationAndQuarantine,
    verifyImplementationParityWithProbe,
} from './crossSchoolVerifier.js';

// 3. fdP328Pilot.js
export {
    FD_P3_28_PILOT_VERSION,
    FD_P3_28_PILOT_VERSION as FD_P3_28_PILOT_SCHEMA,
    FD_P3_28_DEFINITION_ID,
    FD_P3_28_DEFINITION_ID as FD_P3_28_PILOT_ID,
    FD_P3_28_FORMATION_ID,
    FD_P3_28_FORMATION_NAME,
    FD_P3_28_LOCATOR,
    FD_P3_28_CANDIDATE_ID,
    FD_P3_28_SUPERSEDED_CANDIDATE_ID,
    FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1,
    FD_P3_28_EXPECTED_PASSAGE_DIGEST,
    FD_P3_28_EXPECTED_DECISION_SHA256,
    FD_P3_28_EXPECTED_DEFINITION_DIGEST_DRAFT,
    FD_P3_28_SPAN_PATH,
    FD_P3_28_DECISION_PATH,
    FD_P3_28_CANDIDATE_PATH,
    FD_P3_28_SUPERSEDED_CANDIDATE_PATH,
    FD_P3_28_PILOT_GOVERNANCE_LOCKS,
    FD_P3_28_PILOT_WITNESSES,
    FD_P3_28_PILOT_WITNESSES as FD_P3_28_WITNESS_CATALOG,
    inspectFdP328PilotArtifacts,
    evaluateFdP328OnChart,
    runFdP328PilotDemonstration,
    verifyFdP328PublicPrivateParity,
    verifyFdP328PilotReadiness,
} from './fdP328Pilot.js';
export const FD_P3_28_UNIT_ID = 'P3:formation:phiem_thuy_dao_hoa:1';
export const FD_P3_28_PINNED_DIGESTS = Object.freeze({
    definitionDigestV1: '3bfde274f7fa7a02ab8aa5e61e992978d8e878015ed7bfccbb78c05f9be27a0b',
    passageDigest: '82b1bb7aa7a05543e069d5ba053ed8972c38f861175be356108b2cd2284c0435',
    decisionSha256: 'f50e46fc166c55c927d03ed886b68115f0b3dd931838d9ff7048cc23965f2b63',
});

// 4. temporalPilot.js
export {
    TEMPORAL_PILOT_VERSION,
    TEMPORAL_PILOT_VERSION as TEMPORAL_PILOT_SCHEMA,
    TEMPORAL_VECTORS_SCHEMA,
    TEMPORAL_PILOT_GOVERNANCE_LOCKS,
    TEMPORAL_PILOT_GOVERNANCE_LOCKS as TEMPORAL_AUTHORITY_KEYS,
    CALENDAR_UNCERTAINTY_VOCABULARY_BRIDGE,
    deriveSelectedBranchId,
    deriveCanonicalCalculationStatus,
    evaluateTemporalPilotOnChart,
    evaluateTemporalPilotOnChart as evaluateFiveStageTemporalPilot,
    runTemporalPilotVectorVerification,
    runTemporalPilotVectorVerification as verifyTemporalBoundaryScenarios,
    runTemporalVectorSuite,
    verifyM7TemporalAuthorityAndConventions,
    evaluateM7TemporalVerification,
} from './temporalPilot.js';
export const TEMPORAL_FORBIDDEN_CLAIMS = Object.freeze([
    'datedEvents',
    'exactTimestampPrediction',
    'fatalisticCertainty',
    'numericalScoring',
]);

// 5. m6EvidenceBridge.js
export {
    M6_EVIDENCE_BRIDGE_VERSION,
    M6_EVIDENCE_BRIDGE_VERSION as M6_EVIDENCE_BRIDGE_SCHEMA,
    M6_BRIDGE_GOVERNANCE_LOCKS,
    REQUIRED_LINKAGE_DIMENSIONS,
    deriveVerifiedLiveV3AuthoritySync,
    propagateUnknowns,
    verifyM6EnvelopeIsolation,
    verifyM6EnvelopeIsolation as verifyM6BridgeIsolationInvariants,
    buildM6EvidenceBridgeSync,
    buildM6EvidenceBridgeSync as evaluateM6ControlledBridge,
    buildM6EvidenceBridge,
    buildFourLayerEvidenceEnvelope,
    verifyM6BridgeLiveReleaseParity,
} from './m6EvidenceBridge.js';
export const M6_ENVELOPE_KINDS = Object.freeze({
    RELEASED_EDITORIAL_ENVELOPE: 'RELEASED_EDITORIAL_ENVELOPE',
    EXPERIMENTAL_STRUCTURAL_ENVELOPE: 'EXPERIMENTAL_STRUCTURAL_ENVELOPE',
});

// 6. goldenChartCorpus.js
export {
    GOLDEN_CORPUS_VERSION,
    GOLDEN_CORPUS_VERSION as GOLDEN_CORPUS_SCHEMA,
    GOLDEN_CORPUS_GOVERNANCE_LOCKS,
    GOLDEN_CORPUS_DIMENSIONS,
    GOLDEN_CORPUS_DIMENSIONS as GOLDEN_CORPUS_CATEGORIES,
    getGoldenChartCorpus,
    getGoldenChartCorpus as GOLDEN_CHART_CORPUS_V1,
    evaluateGoldenCorpusEntry,
    verifyGoldenChartCorpus,
} from './goldenChartCorpus.js';

// 7. supportingStructuralWitnesses.js (Wave 6 WS-06)
export {
    SUPPORTING_WITNESS_SUITE_SCHEMA,
    WAVE5_14_BATCH_PATHS,
    SUPPORTING_INTERACTION_FAMILIES,
    buildSupportingInteractionWitnessCatalog,
    verifySupportingStructuralWitnessCatalog,
    verifySupportingWave5BatchesStructuralParity,
} from './supportingStructuralWitnesses.js';

// 8. controlledSynthesisDiagnostic.js (Workstream H & Wave 24 Workstream G — single canonical private synthesis diagnostic entrypoint)
export {
    CONTROLLED_SYNTHESIS_DIAGNOSTIC_SCHEMA,
    CONTROLLED_SYNTHESIS_AXES_CONTRACT_SCHEMA,
    WAVE23_D03_HANDOFF_PIN,
    CONTROLLED_SYNTHESIS_POLICY_INVARIANTS,
    CONTROLLED_SYNTHESIS_PAIRED_AXES,
    CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORY_SPECS,
    CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES,
    CONTROLLED_SYNTHESIS_PROVENANCE_TIERS,
    CONTROLLED_SYNTHESIS_RULE_IMPLEMENTATION_STATUSES,
    CONTROLLED_SYNTHESIS_EPISTEMIC_STATES,
    CONTROLLED_SYNTHESIS_AXIS_CONTRACTS,
    CONTROLLED_SYNTHESIS_RULE_CONTRACTS,
    buildCanonicalSynthesisClaimIdentity,
    deduplicateSynthesisClaims,
    evaluateControlledSynthesisAxes,
    evaluateControlledSynthesisRule,
    buildControlledSynthesisDiagnostic,
    auditControlledSynthesisDiagnostic,
    evaluateWave25ControlledSynthesisCorrectness,
    evaluateWave25PartialRuleStructuralPortion,
    runWave25AdversarialClaimDedupChecks,
    auditWave25ControlledSynthesisCorrectness,
    WAVE25_CONTROLLED_SYNTHESIS_CORRECTNESS_SCHEMA,
    WAVE24_EVIDENCE_1001_PIN,
    CONTROLLED_SYNTHESIS_DISPOSITION_TYPES,
    PARTIAL_AND_BLOCKED_REMAINING_GATES,
} from './controlledSynthesisDiagnostic.js';

// 9. Wave 24 Cohort 1 — Private Formations Gaps, Duplicate Consolidation & Parity (trungChau60)
export {
    WAVE24_RECONCILIATION_SCHEMA,
    WAVE23_HANDOFF_RELATIVE_PATH,
    WAVE23_HANDOFF_PACKAGE_SHA256,
    WAVE23_D01_PROOF_RECEIPT_SHA256,
    FROZEN_COMBO41_REVIEW_B_RELATIVE_PATH,
    WAVE24_GOVERNANCE_LOCKS,
    WAVE24_GAP_RECONCILIATION_MATRIX_24,
    WAVE24_COMBO41_SPLIT_CATALOG,
    loadPinnedWave23D01Handoff,
    verifyWave23FormationHandoffPin,
    verifyCombo01LocTonKinhDaInvariant,
    evaluateWm22Combo01TuPhu,
    evaluateWm22Combo03CoNguyetDongLuong,
    verifyCombo10MaoCoHostInvariant,
    evaluateWm22Combo10NhatChieuLoiMon,
    verifyCombo09HoiSoleMajorInvariant,
    evaluateWm22Combo09NguyetLangThienMon,
    verifyCombo18NhiHopInvariant,
    evaluateWm22CoexistenceCombo18And25,
    verifyVcdZeroDoubleEmptyInvariant,
    evaluateWm22VoChinhDieuCanonical,
    verifyCombo41MathematicalProofs,
    evaluateCombo41SplitFormations,
    verifyCombo46OppositeTrineAlgebraicTheorem,
    evaluateCombo46ParityAudit,
    verifyCombo13And14ThinTuatSoleInvariant,
    evaluateWm22HoaLinhThamCanonical,
    verifyCombo22PhuRingWrapAroundInvariant,
    evaluateWm22Combo22ThienTuongFlankCanonical,
    verifyTuongSatZeroOverlapInvariant,
    evaluateWm22ThatSatVsSatPhaThamCanonical,
    verifyTaPhuThanImpossibleConjunction,
    evaluateWm22MenhThanPhucDiExt,
    evaluateWm22Combo41bTemporalCoexistence,
    evaluateWave24Combo21Consumption,
    verifyWave24Implemented11AndDeprecated4,
    verifyAllWave24MathematicalInvariants,
    evaluateAllWave24ReconciledFormations,
    evaluatePrivateExtendedAndWave24Formations,
} from '../trungChau60/index.js';
export {
    WAVE25_COMBO01_BREAKER_AST,
    evaluateWave25Combo01TuPhu,
} from '../trungChau60/wave24FormationsReconciliation.js';

// 10. Wave 24 Cohort 2 — Tứ Hóa, Phi Tinh, Song Lộc/Song Kỵ, Wanli 1607 & Temporal WPQ-01..08 Contracts (phiTinh)
export {
    TEMPORAL_WPQ_CONTRACT_ID,
    TEMPORAL_WPQ_SCHEMA,
    TEMPORAL_WPQ_GOVERNANCE_LOCKS,
    WPQ_PREDICATE_CONTRACT_REGISTRY,
    NAM_BAC_DAU_STAR_CLASSIFICATION,
    NHAT_LUC_VS_KHI_SO_VI_12,
    D3_OWNER_DECISION_OPTIONS_4,
    UNATTESTED_FOLK_TU_HOA_SWAPS,
    WAVE25_TEMPORAL_PREDICATE_BOUNDARIES_997_1001,
    auditUnattestedFolkTuHoaVariants,
    inspectWpqTemporalContractMapping,
    evaluateClassicalFiveYearNamBacDauSplit,
    evaluateDauQuanAndLeapBoundaryContract,
    evaluateAllWpqTemporalPredicates,
    evaluateWave25TemporalTransitBoundaries,
    SONG_LOC_SONG_KY_CONTRACT_ID,
    SONG_LOC_SONG_KY_SCHEMA,
    NHI_HOP_BRANCH_PARTNERS,
    SONG_LOC_SONG_KY_GOVERNANCE_LOCKS,
    evaluateNatalStaticSongLocAndKyAntecedents,
    evaluateSongLocAndSongKyContract,
    WANLI_1607_COMPARISON_SCHEMA,
    WANLI_1607_SOURCE_ID,
    WANLI_1607_UPSTREAM_SCHEMA,
    WANLI_1607_PACKAGE_SHA256,
    WANLI_1607_DISPOSITION_COUNTS,
    WANLI_1607_GOVERNANCE_LOCKS,
    loadWanli1607ComparisonCorpus,
    computeWanli1607StarAndMenhPositions,
    inspectWanli1607HistoricalMatrix,
    lookupWanli1607RecordByCell,
    compareChartAgainstWanli1607Provenance,
    MULTI_PLATE_PHI_TINH_SCHEMA,
    MULTI_PLATE_SCHOOL_IDS,
    MULTI_PLATE_GOVERNANCE_LOCKS,
    evaluateMultiPlatePhiTinhInteractions,
    evaluateMultiPlatePhiTinhInteractionsWithContext,
    getContextNatalRecord,
    chartDigestLocal,
} from '../phiTinh/index.js';

// ---- 11. Phase 2 (Wave 26 PRs 1-5) Consolidated Barrel & Strictly Opt-In Wrappers ----

export const PHASE2_INTEGRATION_BARREL_SCHEMA = 'b3.private.integration-hub-phase2-barrel/1';

export const PHASE2_INTEGRATION_GOVERNANCE_LOCKS = Object.freeze({
    schema: PHASE2_INTEGRATION_BARREL_SCHEMA,
    status: 'INERT',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    httpRoutes: false,
    scoring: 'NONE',
    netting: false,
    winner: null,
    winnerProfileId: null,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    consolidatedIntoIntegrationHubIndex: true,
});

// Phase 2 PR 1 (Phases A + C): Trung Chau 60 Semantics, Palace Applicability & VCD D-5
export {
    SIXTY_SYSTEMS_SEMANTICS_SCHEMA,
    SIXTY_SYSTEMS_SEMANTICS_GOVERNANCE_LOCKS,
    SIXTY_SYSTEMS_SEMANTIC_CATALOG,
    evaluateSixtySystemSemanticsOnPalace,
    evaluateAll12PalacesSixtySemantics,
    reconcile60TinhHeVs63Formations,
} from '../trungChau60/sixtySystemsSemanticsEngine.js';

export {
    PALACE_APPLICABILITY_SCHEMA,
    PALACE_APPLICABILITY_GOVERNANCE_LOCKS,
    PRIORITIZED_PALACES,
    PALACE_APPLICABILITY_PROFILES,
    evaluatePalaceSpecificTinhHeApplicability,
    summarizeTinhHeCoverageMatrix,
} from '../trungChau60/palaceApplicability60.js';

export {
    D5_SHARED_PREDICATE_SCHEMA,
    D5_SHARED_PREDICATE_GOVERNANCE_LOCKS,
    D5_BIJECTION_PROOF_RLITERAL_ZERO_REACHABLE,
    D5_SHARED_PREDICATE_CONTRACT_SPEC,
    evaluateD5SharedPredicate,
    evaluateD5All12PalacesBijectionAudit,
    verifyD5NegativeControls,
} from '../trungChau60/d5SharedPredicateSpec.js';

// Phase 2 PR 2 (Phase B): 63-Entry Formation Lifecycle & Declarative AST Phase Catalog
export {
    CANONICAL_LIFECYCLE_SCHEMA,
    CATALOG_63_LIFECYCLE_SCHEMA,
    CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
    CANONICAL_FORMATION_LIFECYCLE_STATES,
    CATALOG_LIFECYCLE_CLASSIFICATIONS,
    SOURCE_TAXONOMY_IDS,
    TAXONOMY_UNIFICATION_MAP,
    computeCanonicalLifecycleState,
    adaptLegacyTaxonomyState,
    reconcile63FormationCatalogLifecycle,
} from '../formationsV3Ext/canonicalLifecycleEngine.js';

export {
    DECLARATIVE_PHASE_CATALOG_SCHEMA,
    DECLARATIVE_PHASE_CATALOG,
    getDeclarativePhaseSpec,
    evaluateFormationLifecycleDeclarative,
    evaluateAllDeclarativeLifecycles,
} from '../formationsV3Ext/declarativePhaseCatalog.js';

// Phase 2 PR 3 (Phases D + E): Tu Hoa Semantic Catalog, Visualizable Phi Tinh & 3-School Lai Nhan
export {
    TU_HOA_SEMANTIC_CATALOG_SCHEMA,
    TU_HOA_SEMANTIC_CATALOG_GOVERNANCE_LOCKS,
    TU_HOA_CARRIER_SEMANTIC_CATALOG,
    reconcileCrossSchool400Matrix,
    evaluateChartTuHoaSemantics,
} from '../phiTinh/tuHoaSemanticCatalog.js';

export {
    PHI_TINH_VISUAL_GRAPH_SCHEMA,
    PHI_TINH_VISUAL_GRAPH_GOVERNANCE_LOCKS,
    buildVisualizablePhiTinhGraph,
    detectLocChuyenKy,
    detectPhapTuong,
    detectXuyenLien,
    evaluateCompletePhiTinhPatterns,
} from '../phiTinh/phiTinhVisualGraphAndPatterns.js';

export {
    LAI_NHAN_THREE_SCHOOL_SCHEMA,
    LAI_NHAN_120_CORPUS_SCHEMA,
    LAI_NHAN_COMPARATOR_GOVERNANCE_LOCKS,
    THREE_SCHOOL_LAI_NHAN_APPLICABILITY,
    compareLaiNhanAcrossThreeSchools,
    buildCommitted120LaiNhanReferenceCorpus,
} from '../phiTinh/laiNhanThreeSchoolComparator.js';

// Phase 2 PR 4 (Phase F): Multi-Plate Temporal Overlay & Temporal Formation Dynamics
export {
    TEMPORAL_MULTIPLATE_SCHEMA,
    TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS,
    evaluateHourAndCalendarUncertaintyDegradation,
    evaluateNatalVsTemporalContradictions,
    evaluateMultiPlateTemporalOverlay,
} from '../phiTinh/temporalMultiPlateOverlay.js';

export {
    TEMPORAL_FORMATION_DYNAMICS_SCHEMA,
    TEMPORAL_FORMATION_INTERACTION_STATES,
    TEMPORAL_FORMATION_DYNAMICS_GOVERNANCE_LOCKS,
    FORMATION_VALENCE_MAP_V3,
    FORMATION_VALENCE_MAP_W12,
    FORMATION_VALENCE_MAP_W16,
    resolveFormationValence,
    evaluateTemporalFormationDynamics,
} from '../trungChau60/temporalFormationDynamics.js';

// Phase 2 PR 5 (Phases G + H): 10-Level Controlled Synthesis & Phase 2 Golden Corpus
export {
    MULTI_LEVEL_SYNTHESIS_V26_SCHEMA,
    SIX_PAIRED_AXES_V26_SCHEMA,
    D4_CONFLICT_NARROWING_V26_SCHEMA,
    MULTI_LEVEL_SYNTHESIS_V26_GOVERNANCE_LOCKS,
    TEN_SYNTHESIS_LEVEL_IDS,
    D4_UNKNOWN_PREMISE_TRIGGERS,
    WAVE24_1001_DISCREPANCY_RESOLUTIONS,
    evaluateTenLevelControlledSynthesis,
    evaluateSixPairedAxesV26,
    propagateSynthesisConflictsAndAbstentions,
    GOLDEN_CORPUS_PHASE2_SCHEMA,
    GOLDEN_CORPUS_PHASE2_GOVERNANCE_LOCKS,
    PHASE2_GOLDEN_DIMENSIONS,
    PHASE2_TWELVE_ORBIT_FIXTURES,
    evaluatePhase2GoldenCorpus,
};

const PHASE2_FORBIDDEN_PROTO_KEYS = Object.freeze(new Set(['__proto__', 'constructor', 'prototype']));

function extractPhase2OptInFlag(rawOptions) {
    if (rawOptions === undefined) {
        return { ok: true, includePhase2Synthesis: false, forwardedOptions: undefined };
    }
    if (rawOptions === null || typeof rawOptions !== 'object' || Array.isArray(rawOptions) || types.isProxy(rawOptions)) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    const proto = Object.getPrototypeOf(rawOptions);
    if (proto !== Object.prototype && proto !== null) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    if (Object.getOwnPropertySymbols(rawOptions).length > 0) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    const ownKeys = Object.getOwnPropertyNames(rawOptions);
    if (ownKeys.length > 64) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    let includePhase2Synthesis = false;
    const forwarded = {};
    for (let i = 0; i < ownKeys.length; i += 1) {
        const k = ownKeys[i];
        if (PHASE2_FORBIDDEN_PROTO_KEYS.has(k)) {
            return { ok: false, reasonCode: 'INVALID_OPTIONS' };
        }
        const desc = Object.getOwnPropertyDescriptor(rawOptions, k);
        if (!desc || !Object.hasOwn(desc, 'value') || desc.get !== undefined || desc.set !== undefined || !desc.enumerable) {
            return { ok: false, reasonCode: 'INVALID_OPTIONS' };
        }
        if (k === 'includePhase2Synthesis') {
            if (desc.value !== undefined && typeof desc.value !== 'boolean') {
                return { ok: false, reasonCode: 'INVALID_OPTIONS' };
            }
            includePhase2Synthesis = desc.value === true;
            continue;
        }
        forwarded[k] = desc.value;
    }
    return {
        ok: true,
        includePhase2Synthesis,
        forwardedOptions: Object.keys(forwarded).length > 0 ? forwarded : undefined,
    };
}

function unwrapPipelineInputForPhase2Synthesis(rawInput) {
    if (rawInput === null || typeof rawInput !== 'object' || Array.isArray(rawInput) || types.isProxy(rawInput)) {
        return rawInput;
    }
    const normDesc = Object.getOwnPropertyDescriptor(rawInput, 'normalizedChart');
    if (normDesc && Object.hasOwn(normDesc, 'value') && normDesc.get === undefined && normDesc.set === undefined && normDesc.value && typeof normDesc.value === 'object') {
        return normDesc.value;
    }
    const birthDesc = Object.getOwnPropertyDescriptor(rawInput, 'birthInput');
    if (birthDesc && Object.hasOwn(birthDesc, 'value') && birthDesc.get === undefined && birthDesc.set === undefined && birthDesc.value && typeof birthDesc.value === 'object') {
        return birthDesc.value;
    }
    return rawInput;
}

/**
 * Strictly opt-in wrapper over evaluateWholeChartPipeline:
 * - Default-off (`includePhase2Synthesis` omitted or `false`) returns the EXACT bit-identical
 *   frozen output of evaluateWholeChartPipeline.
 * - Non-boolean `includePhase2Synthesis` fails closed with `reasonCode: 'INVALID_OPTIONS'`.
 * - Opt-in `includePhase2Synthesis: true` attaches `phase2MultiLevelSynthesis` inside `layers.layer4`.
 */
export function evaluateWholeChartPipelineWithPhase2(chartOrBirth, rawOptions = undefined) {
    const ext = extractPhase2OptInFlag(rawOptions);
    if (!ext.ok) {
        return deepFreeze({
            ok: false,
            reasonCode: ext.reasonCode,
            ...PHASE2_INTEGRATION_GOVERNANCE_LOCKS,
        });
    }
    const base = ext.forwardedOptions === undefined
        ? wholeChartPipelineMod.evaluateWholeChartPipeline(chartOrBirth)
        : wholeChartPipelineMod.evaluateWholeChartPipeline(chartOrBirth, ext.forwardedOptions);
    if (!ext.includePhase2Synthesis || !base?.ok) {
        return base;
    }
    const synOpts = {};
    if (ext.forwardedOptions?.viewDate !== undefined) synOpts.viewDate = ext.forwardedOptions.viewDate;
    const authCap = ext.forwardedOptions?.authorityCapability ?? ext.forwardedOptions?.authority ?? ext.forwardedOptions?.capability;
    if (authCap !== undefined) synOpts.authority = authCap;
    if (ext.forwardedOptions?.v3Runtime !== undefined) synOpts.v3Runtime = ext.forwardedOptions.v3Runtime;
    const unwrappedTarget = unwrapPipelineInputForPhase2Synthesis(chartOrBirth);
    const phase2MultiLevelSynthesis = evaluateTenLevelControlledSynthesis(unwrappedTarget, synOpts);

    const layer4 = deepFreeze({
        ...base.layers.layer4,
        phase2MultiLevelSynthesis,
    });
    const layers = Object.freeze({
        ...base.layers,
        layer4,
    });
    return deepFreeze({
        ...base,
        ok: Boolean(base.ok && phase2MultiLevelSynthesis.ok),
        layers,
        phase2SynthesisDigestSha256: phase2MultiLevelSynthesis.synthesisV26DigestSha256 ?? null,
    });
}

/**
 * Strictly opt-in wrapper over buildM6EvidenceBridgeSync:
 * - Default-off (`includePhase2Synthesis` omitted or `false`) returns the EXACT bit-identical
 *   frozen output of buildM6EvidenceBridgeSync.
 * - Opt-in `includePhase2Synthesis: true` attaches `phase2MultiLevelSynthesis` strictly inside
 *   `experimentalStructuralEnvelope`, preserving `verifyM6EnvelopeIsolation().isolated === true`.
 */
export function buildM6EvidenceBridgeWithPhase2(birthInput, rawOptions = undefined) {
    const ext = extractPhase2OptInFlag(rawOptions);
    if (!ext.ok) {
        return deepFreeze({
            ok: false,
            reasonCode: ext.reasonCode,
            ...PHASE2_INTEGRATION_GOVERNANCE_LOCKS,
        });
    }
    const base = ext.forwardedOptions === undefined
        ? m6EvidenceBridgeMod.buildM6EvidenceBridgeSync(birthInput)
        : m6EvidenceBridgeMod.buildM6EvidenceBridgeSync(birthInput, ext.forwardedOptions);
    if (!ext.includePhase2Synthesis || !base?.ok) {
        return base;
    }
    const synOpts = {};
    if (ext.forwardedOptions?.multiPlateObservation?.viewDate !== undefined) {
        synOpts.viewDate = ext.forwardedOptions.multiPlateObservation.viewDate;
    }
    if (ext.forwardedOptions?.v3Runtime !== undefined) {
        synOpts.v3Runtime = ext.forwardedOptions.v3Runtime;
    }
    const synRes = evaluateTenLevelControlledSynthesis(birthInput, synOpts);
    const phase2MultiLevelSynthesis = {
        schema: synRes.schema,
        ok: synRes.ok,
        outcome: synRes.outcome,
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        publicExposure: false,
        promotedToApprovedClaim: false,
        concatenationWithReleasedProse: 'FORBIDDEN',
        netting: false,
        winner: null,
        winnerProfileId: null,
        levelOrder: synRes.levelOrder,
        synthesisV26DigestSha256: synRes.synthesisV26DigestSha256,
        wholeChartSummary: synRes.levels?.L10_WHOLE_CHART_SYNTHESIS ?? null,
    };
    const { envelopeDigest: _oldDigest, ...expRest } = base.experimentalStructuralEnvelope;
    const nextExpCore = {
        ...expRest,
        phase2MultiLevelSynthesis,
    };
    const experimentalStructuralEnvelope = deepFreeze({
        ...nextExpCore,
        envelopeDigest: sha256Canonical(nextExpCore),
    });
    const combined = deepFreeze({
        ...base,
        ok: Boolean(base.ok && synRes.ok),
        experimentalStructuralEnvelope,
    });
    const iso = m6EvidenceBridgeMod.verifyM6EnvelopeIsolation(combined);
    if (!iso.isolated) {
        return deepFreeze({
            ok: false,
            reasonCode: 'ENVELOPE_ISOLATION_BREACH',
            violations: iso.violations,
            ...PHASE2_INTEGRATION_GOVERNANCE_LOCKS,
        });
    }
    return combined;
}

export {
    PHASE4_WHOLE_CHART_CONTROLLED_SYNTHESIS_SCHEMA,
    PHASE4_WHOLE_CHART_GOVERNANCE_LOCKS,
    buildPhase4WholeChartControlledSynthesis,
    auditPhase4WholeChartControlledSynthesis,
};

export function extractPhase4OptInFlag(rawOptions) {
    if (rawOptions === undefined) {
        return Object.freeze({ ok: true, includePhase4WholeChartIntelligence: false, forwardedOptions: undefined });
    }
    if (rawOptions === null || typeof rawOptions !== 'object' || Array.isArray(rawOptions) || types.isProxy(rawOptions)) {
        return Object.freeze({ ok: false, reasonCode: 'INVALID_OPTIONS' });
    }
    const proto = Object.getPrototypeOf(rawOptions);
    if (proto !== Object.prototype && proto !== null) {
        return Object.freeze({ ok: false, reasonCode: 'INVALID_OPTIONS' });
    }
    if (Object.getOwnPropertySymbols(rawOptions).length > 0) {
        return Object.freeze({ ok: false, reasonCode: 'INVALID_OPTIONS' });
    }
    const ownKeys = Object.getOwnPropertyNames(rawOptions);
    if (ownKeys.length > 64) {
        return Object.freeze({ ok: false, reasonCode: 'INVALID_OPTIONS' });
    }
    let includePhase4WholeChartIntelligence = false;
    const forwarded = {};
    for (let i = 0; i < ownKeys.length; i += 1) {
        const k = ownKeys[i];
        if (PHASE2_FORBIDDEN_PROTO_KEYS.has(k)) {
            return Object.freeze({ ok: false, reasonCode: 'INVALID_OPTIONS' });
        }
        const desc = Object.getOwnPropertyDescriptor(rawOptions, k);
        if (!desc || !Object.hasOwn(desc, 'value') || desc.get !== undefined || desc.set !== undefined || !desc.enumerable) {
            return Object.freeze({ ok: false, reasonCode: 'INVALID_OPTIONS' });
        }
        if (k === 'includePhase4WholeChartIntelligence') {
            if (desc.value !== undefined && typeof desc.value !== 'boolean') {
                return Object.freeze({ ok: false, reasonCode: 'INVALID_OPTIONS' });
            }
            includePhase4WholeChartIntelligence = desc.value === true;
            continue;
        }
        forwarded[k] = desc.value;
    }
    return Object.freeze({
        ok: true,
        includePhase4WholeChartIntelligence,
        forwardedOptions: Object.keys(forwarded).length > 0 ? Object.freeze(forwarded) : undefined,
    });
}

/**
 * Opt-in wrapper over evaluateWholeChartPipeline attaching Phase 4 Whole-Chart Intelligence
 * only when `includePhase4WholeChartIntelligence: true`. Default-off returns bit-identical output.
 */
export function evaluateWholeChartPipelineWithPhase4(chartOrBirth, rawOptions = undefined) {
    const ext = extractPhase4OptInFlag(rawOptions);
    if (!ext.ok) {
        return deepFreeze({
            ok: false,
            reasonCode: ext.reasonCode,
            ...PHASE4_WHOLE_CHART_GOVERNANCE_LOCKS,
        });
    }
    const base = ext.forwardedOptions === undefined
        ? wholeChartPipelineMod.evaluateWholeChartPipeline(chartOrBirth)
        : wholeChartPipelineMod.evaluateWholeChartPipeline(chartOrBirth, ext.forwardedOptions);
    if (!ext.includePhase4WholeChartIntelligence || !base?.ok) {
        return base;
    }
    const synOpts = {};
    if (ext.forwardedOptions?.viewDate !== undefined) synOpts.viewDate = ext.forwardedOptions.viewDate;
    const authCap = ext.forwardedOptions?.authorityCapability ?? ext.forwardedOptions?.authority ?? ext.forwardedOptions?.capability;
    if (authCap !== undefined) synOpts.authority = authCap;
    if (ext.forwardedOptions?.v3Runtime !== undefined) synOpts.v3Runtime = ext.forwardedOptions.v3Runtime;
    const unwrappedTarget = unwrapPipelineInputForPhase2Synthesis(chartOrBirth);
    const phase4WholeChartIntelligence = buildPhase4WholeChartControlledSynthesis(unwrappedTarget, synOpts);

    const layer4 = deepFreeze({
        ...base.layers.layer4,
        phase4WholeChartIntelligence,
    });
    const layers = Object.freeze({
        ...base.layers,
        layer4,
    });
    return deepFreeze({
        ...base,
        ok: Boolean(base.ok && phase4WholeChartIntelligence.ok),
        layers,
        phase4SynthesisDigestSha256: phase4WholeChartIntelligence.synthesisDigestSha256 ?? null,
    });
}

/**
 * Opt-in wrapper over buildM6EvidenceBridgeSync attaching Phase 4 Whole-Chart Intelligence
 * strictly inside `experimentalStructuralEnvelope` when `includePhase4WholeChartIntelligence: true`.
 * Default-off returns bit-identical output and `verifyM6EnvelopeIsolation().isolated === true`.
 */
export function buildM6EvidenceBridgeWithPhase4(birthInput, rawOptions = undefined) {
    const ext = extractPhase4OptInFlag(rawOptions);
    if (!ext.ok) {
        return deepFreeze({
            ok: false,
            reasonCode: ext.reasonCode,
            ...PHASE4_WHOLE_CHART_GOVERNANCE_LOCKS,
        });
    }
    const base = ext.forwardedOptions === undefined
        ? m6EvidenceBridgeMod.buildM6EvidenceBridgeSync(birthInput)
        : m6EvidenceBridgeMod.buildM6EvidenceBridgeSync(birthInput, ext.forwardedOptions);
    if (!ext.includePhase4WholeChartIntelligence || !base?.ok) {
        return base;
    }
    const synOpts = {};
    if (ext.forwardedOptions?.multiPlateObservation?.viewDate !== undefined) {
        synOpts.viewDate = ext.forwardedOptions.multiPlateObservation.viewDate;
    }
    if (ext.forwardedOptions?.v3Runtime !== undefined) {
        synOpts.v3Runtime = ext.forwardedOptions.v3Runtime;
    }
    if (ext.forwardedOptions?.authority !== undefined) {
        synOpts.authority = ext.forwardedOptions.authority;
    }
    const synRes = buildPhase4WholeChartControlledSynthesis(birthInput, synOpts);
    const { envelopeDigest: _oldDigest, ...expRest } = base.experimentalStructuralEnvelope;
    const nextExpCore = {
        ...expRest,
        phase4WholeChartIntelligence: {
            schema: synRes.schema,
            ok: synRes.ok,
            status: synRes.status,
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            interpretationAllowed: false,
            publicExposure: false,
            promotedToApprovedClaim: false,
            concatenationWithReleasedProse: 'FORBIDDEN',
            scoring: 'NONE',
            netting: false,
            winner: null,
            winnerProfileId: null,
            synthesisDigestSha256: synRes.synthesisDigestSha256,
            layer2TinhHe60: synRes.layer2TinhHe60,
            layer3FormationsAndTuHoa: synRes.layer3FormationsAndTuHoa,
            layer4ControlledSynthesisAndTemporal: synRes.layer4ControlledSynthesisAndTemporal,
            selfAudit: synRes.selfAudit,
        },
    };
    const experimentalStructuralEnvelope = deepFreeze({
        ...nextExpCore,
        envelopeDigest: sha256Canonical(nextExpCore),
    });
    const combined = deepFreeze({
        ...base,
        ok: Boolean(base.ok && synRes.ok),
        experimentalStructuralEnvelope,
    });
    const iso = m6EvidenceBridgeMod.verifyM6EnvelopeIsolation(combined);
    if (!iso.isolated) {
        return deepFreeze({
            ok: false,
            reasonCode: 'ENVELOPE_ISOLATION_BREACH',
            violations: iso.violations,
            ...PHASE4_WHOLE_CHART_GOVERNANCE_LOCKS,
        });
    }
    return combined;
}
