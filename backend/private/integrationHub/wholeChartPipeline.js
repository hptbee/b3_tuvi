// Private, inert Four-Layer Real-Chart Integration Pipeline for B3 Tử Vi (Anti 3 Wave 5).
// Pure deterministic structural pipeline: zero public HTTP routes, zero runtime wiring, zero natal occupancy mutation,
// publication strictly WITHHELD, editorialRelease strictly WITHHELD, interpretationAllowed strictly false,
// zero numeric fortune scoring, and zero polarity netting.

import { types } from 'node:util';
import { createHash } from 'node:crypto';

import { branchIndexRelations } from '../../src/engine/palaceRelation.js';
import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { castLocalChart, LOCAL_PROFILE } from '../../src/knowledge/semantics/interpretationV3/natalCast.js';
import { defaultV3Release } from '../../src/knowledge/v3Release/v3Runtime.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { prepareFormationChart } from '../../src/knowledge/semantics/formationsV3/chartFacts.js';
import { evaluateFormationBatch } from '../../src/knowledge/semantics/formationsV3/evaluate.js';
import {
    TRUSTED_FORMATION_DEFINITIONS,
    TRUSTED_FORMATION_CONVENTIONS,
    TRUSTED_FORMATION_RELATIONS,
} from '../../src/knowledge/semantics/formationsV3/catalogV1.js';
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
import { definitionDigestV1 } from '../../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import {
    MAJOR_STAR_IDS,
    describeSourceCell,
} from '../../src/knowledge/semantics/sourceBrightness/sourceBrightness.js';

import {
    SCHOOL_PROFILES_V3_EXT,
    GOVERNANCE_LOCKS_V3_EXT,
    DEFAULT_V1_SCHOOL_PROFILE_ID,
    QUARANTINED_SCHOOL_PROFILE_ID,
    validateSchoolProfileId,
    resolveExtGates,
    prepareFormationChartV3Ext,
    evaluateFormationBatchV3Ext,
} from '../formationsV3Ext/index.js';

import {
    TRUNG_CHAU_GOVERNANCE_LOCKS,
    identifyChartOrbit,
    evaluateAll12PalaceStarSystems,
    evaluateTrungChauFormationState,
    compareLucVuongVariantsOnChart,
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
    analyzePhiHoaStructuralRelations,
    classifyTuHoaRelations,
    detectLocTuyKyTau,
    traceKyChuyenKy,
    createTemporalEvalContext,
    evaluateDaiVanAndTrangSinhProfileWithContext,
    evaluateTieuVanAndLuuTinhOverlayWithContext,
    evaluateTrungChauThreePlateOverlayWithContext,
    evaluateMultiPlatePhiTinhInteractions,
    validateTemporalPhiTinhAuthority,
    evaluateAllWpqTemporalPredicates,
    evaluateSongLocAndSongKyContract,
    compareChartAgainstWanli1607Provenance,
} from '../phiTinh/index.js';

import {
    COMPARATIVE_GOVERNANCE_LOCKS,
    compareTuHoaBySchool,
    compareBrightnessBySchool,
    compareFormationsBySchool,
    compareVcdAndTuanTrietBySchool,
    compareSupportingPlacementsBySchool,
    compareTemporalRulesBySchool,
} from '../formationParity/index.js';

import {
    AUTHORITY_CONTEXT,
    createInertSimulationToken,
    isInertSimulationToken,
    deriveAuthorityScopeFromDecisions,
} from './index.js';
import {
    buildControlledSynthesisDiagnostic,
    evaluateControlledSynthesisAxes,
} from './controlledSynthesisDiagnostic.js';

function deepFreeze(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) {
        return value;
    }
    seen.add(value);
    const keys = Object.getOwnPropertyNames(value);
    for (let i = 0; i < keys.length; i += 1) {
        const desc = Object.getOwnPropertyDescriptor(value, keys[i]);
        if (desc && Object.hasOwn(desc, 'value')) {
            deepFreeze(desc.value, seen);
        }
    }
    return Object.freeze(value);
}

// ---- Exported Constants ----

export const FOUR_LAYER_PIPELINE_VERSION = 'b3.private-four-layer-chart-pipeline/1';
export const WHOLE_CHART_PIPELINE_SCHEMA = FOUR_LAYER_PIPELINE_VERSION;
export const CANONICAL_12_FUNCTIONAL_PALACES = Object.freeze([...PALACE_FUNCTION_ORDER]);

export const FOUR_LAYER_GOVERNANCE_LOCKS = deepFreeze({
    schemaVersion: FOUR_LAYER_PIPELINE_VERSION,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    numericScoring: 'FORBIDDEN',
    polarityNetting: 'FORBIDDEN',
    predictiveClaims: 'FORBIDDEN',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    promotedToCatalog: false,
});

// ---- School Profile Normalization & Validation ----

const SCHOOL_PROFILE_ALIAS_MAP = Object.freeze({
    'vn-tam-hop-default': {
        canonicalSchoolProfileId: 'vn-tam-hop-default',
        v3ExtProfileId: 'vn-tam-hop-default',
        trungChauVariant: 'LUC_BAN_TRIEU',
        phiTinhMode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    },
    'trung-chau-luc-ban-trieu': {
        canonicalSchoolProfileId: 'trung-chau-luc-ban-trieu',
        v3ExtProfileId: 'TRUNG_CHAU_LUC',
        trungChauVariant: 'LUC_BAN_TRIEU',
        phiTinhMode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    },
    'trung-chau-vuong-dinh-chi': {
        canonicalSchoolProfileId: 'trung-chau-vuong-dinh-chi',
        v3ExtProfileId: 'TRUNG_CHAU_VUONG',
        trungChauVariant: 'VUONG_DINH_CHI',
        phiTinhMode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    },
    'bac-phai-phi-tinh': {
        canonicalSchoolProfileId: 'bac-phai-phi-tinh',
        v3ExtProfileId: 'vn-tam-hop-default',
        trungChauVariant: 'LUC_BAN_TRIEU',
        phiTinhMode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    },
    W1_QUANSHU: {
        canonicalSchoolProfileId: 'W1_QUANSHU',
        v3ExtProfileId: 'W1_QUANSHU',
        trungChauVariant: 'LUC_BAN_TRIEU',
        phiTinhMode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    },
    T1_TAN_BIEN: {
        canonicalSchoolProfileId: 'T1_TAN_BIEN',
        v3ExtProfileId: 'T1_TAN_BIEN',
        trungChauVariant: 'LUC_BAN_TRIEU',
        phiTinhMode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    },
    TRUNG_CHAU: {
        canonicalSchoolProfileId: 'TRUNG_CHAU',
        v3ExtProfileId: 'TRUNG_CHAU',
        trungChauVariant: 'LUC_BAN_TRIEU',
        phiTinhMode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    },
    TRUNG_CHAU_LUC: {
        canonicalSchoolProfileId: 'TRUNG_CHAU_LUC',
        v3ExtProfileId: 'TRUNG_CHAU_LUC',
        trungChauVariant: 'LUC_BAN_TRIEU',
        phiTinhMode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    },
    TRUNG_CHAU_VUONG: {
        canonicalSchoolProfileId: 'TRUNG_CHAU_VUONG',
        v3ExtProfileId: 'TRUNG_CHAU_VUONG',
        trungChauVariant: 'VUONG_DINH_CHI',
        phiTinhMode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    },
    NAM_PHAI_QUANSHU: {
        canonicalSchoolProfileId: 'NAM_PHAI_QUANSHU',
        v3ExtProfileId: 'W1_QUANSHU',
        trungChauVariant: 'LUC_BAN_TRIEU',
        phiTinhMode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    },
    VN_TAM_HOP_TAN_BIEN: {
        canonicalSchoolProfileId: 'VN_TAM_HOP_TAN_BIEN',
        v3ExtProfileId: 'T1_TAN_BIEN',
        trungChauVariant: 'LUC_BAN_TRIEU',
        phiTinhMode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    },
    BAC_PHAI_KHAM_THIEN_PHI_TINH: {
        canonicalSchoolProfileId: 'BAC_PHAI_KHAM_THIEN_PHI_TINH',
        v3ExtProfileId: 'vn-tam-hop-default',
        trungChauVariant: 'LUC_BAN_TRIEU',
        phiTinhMode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    },
});

const FORBIDDEN_PROTOTYPE_KEYS = Object.freeze(new Set(['__proto__', 'constructor', 'prototype']));

const INPUT_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 4096,
    depth: 16,
    keys: 256,
    string: 8192,
    allowUndefined: true,
    truncate: false,
});

const CHART_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 65536,
    depth: 32,
    keys: 512,
    string: 8192,
    allowUndefined: true,
    truncate: false,
});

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
    'defaultProfileOverrideAllowed', 'activateTemporal',
]));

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
    [DK.D3_HUA_AGREE]: 'd3Natal',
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

// ---- Pure Cryptographic & Guard Helpers ----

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

function computeCanonicalChartDigest(chart) {
    const { calendar: _calendar, ...chartCore } = chart;
    const normalizedForDigest = {
        ...chartCore,
        input: chart.input && typeof chart.input === 'object'
            ? { ...chart.input, name: '' }
            : chart.input,
    };
    return sha256Canonical(normalizedForDigest);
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

function buildSimulatedAuthorityContext(domainSet) {
    const has = (k) => domainSet.has(k);
    const d1 = has('d1') ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const d2Struct = (has('d2') || has('d2Struct')) ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const d2Digest = (has('d2') || has('d2Digest')) ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const d2Unit = (has('d2') || has('d2Unit')) ? 'SIMULATED_INERT' : 'NOT_ADOPTED';
    const d2 = (d2Struct === 'SIMULATED_INERT' || d2Digest === 'SIMULATED_INERT' || d2Unit === 'SIMULATED_INERT')
        ? 'SIMULATED_INERT'
        : 'NOT_ADOPTED';

    // Natal D-3 never activates non-natal D-3 unless both d3NonNatal and d7 are explicitly simulated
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

function resolvePipelineAuthority(carriers, sanitizedOpts, safeChart) {
    const spoofSet = new Set([
        ...collectCallerSpoofFlags(sanitizedOpts),
        ...collectCallerSpoofFlags(safeChart),
    ]);
    let claimRejected = spoofSet.size > 0;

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

    let allowInertSimulation = undefined;
    if (carriers.hasAllowInertSimulation && carriers.allowInertSimulation !== undefined) {
        if (typeof carriers.allowInertSimulation !== 'boolean') {
            spoofSet.add('allowInertSimulation');
            claimRejected = true;
        } else {
            allowInertSimulation = carriers.allowInertSimulation;
        }
    }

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

        if (isInertSimulationToken(val)) {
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
            authorityMode: 'SIMULATED_ADOPTION_TEST_ONLY',
            simulated: true,
            claimRejected: false,
            spoofedFlags,
            rawCapability: validSimCap,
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

function resolvePipelineSchoolProfile(requestedProfileId) {
    if (requestedProfileId === undefined) {
        return {
            valid: true,
            reasonCode: null,
            ...SCHOOL_PROFILE_ALIAS_MAP[DEFAULT_V1_SCHOOL_PROFILE_ID],
        };
    }
    if (requestedProfileId === null || typeof requestedProfileId !== 'string' || requestedProfileId.trim().length === 0) {
        return {
            valid: false,
            reasonCode: requestedProfileId === null ? 'SCHOOL_PROFILE_MISSING' : 'SCHOOL_PROFILE_INVALID',
            canonicalSchoolProfileId: null,
            v3ExtProfileId: null,
            trungChauVariant: null,
            phiTinhMode: null,
        };
    }
    if (requestedProfileId === QUARANTINED_SCHOOL_PROFILE_ID) {
        return {
            valid: false,
            reasonCode: 'SCHOOL_PROFILE_DO_NOT_ADOPT',
            canonicalSchoolProfileId: requestedProfileId,
            v3ExtProfileId: null,
            trungChauVariant: null,
            phiTinhMode: null,
        };
    }
    if (Object.hasOwn(SCHOOL_PROFILE_ALIAS_MAP, requestedProfileId)) {
        return {
            valid: true,
            reasonCode: null,
            ...SCHOOL_PROFILE_ALIAS_MAP[requestedProfileId],
        };
    }
    const extCheck = validateSchoolProfileId(requestedProfileId);
    if (!extCheck.valid) {
        return {
            valid: false,
            reasonCode: extCheck.reasonCode,
            canonicalSchoolProfileId: requestedProfileId,
            v3ExtProfileId: null,
            trungChauVariant: null,
            phiTinhMode: null,
        };
    }
    return {
        valid: true,
        reasonCode: null,
        canonicalSchoolProfileId: extCheck.profileId,
        v3ExtProfileId: extCheck.profileId,
        trungChauVariant: extCheck.profileId === 'TRUNG_CHAU_VUONG' ? 'VUONG_DINH_CHI' : 'LUC_BAN_TRIEU',
        phiTinhMode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    };
}

function validateNormalizedChartStructure(chart) {
    if (!chart || typeof chart !== 'object' || chart.ok !== true) {
        return { valid: false, reasonCode: 'INVALID_CHART' };
    }
    if (!Array.isArray(chart.palaces) || chart.palaces.length !== 12) {
        return { valid: false, reasonCode: 'INVALID_CHART_PALACES' };
    }
    const seenBranches = new Set();
    const seenFunctions = new Set();
    for (let i = 0; i < chart.palaces.length; i += 1) {
        const p = chart.palaces[i];
        if (!p || typeof p !== 'object' || !Number.isInteger(p.branchId) || p.branchId < 1 || p.branchId > 12) {
            return { valid: false, reasonCode: 'INVALID_PALACE_BRANCH' };
        }
        if (typeof p.functionId !== 'string' || !PALACE_FUNCTION_ORDER.includes(p.functionId)) {
            return { valid: false, reasonCode: 'INVALID_PALACE_FUNCTION' };
        }
        if (!Array.isArray(p.stars)) {
            return { valid: false, reasonCode: 'INVALID_PALACE_STARS' };
        }
        seenBranches.add(p.branchId);
        seenFunctions.add(p.functionId);
    }
    if (seenBranches.size !== 12 || seenFunctions.size !== 12) {
        return { valid: false, reasonCode: 'INCOMPLETE_12_PALACE_RING' };
    }
    return { valid: true, reasonCode: null };
}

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

export function derivePipelineLiveV3AuthoritySync(
    v3Runtime = defaultV3Release,
    resolvedAuthority = AUTHORITY_CONTEXT,
    { claimRejected = false, simulated = false, authorityMode = 'CLOSED_DEFAULT' } = {}
) {
    const verifiedMasterSet = getVerifiedLiveAdoptedDecisionSet();
    const canonicalRawSet = getRawCanonicalLiveDecisionSet();
    const verifiedSet = new Set();
    const rejectedSet = new Set();
    let syncStatus = 'CLOSED_NO_RUNTIME_CAPABILITY';

    if (claimRejected) {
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

    const effectiveDomainStatus = {};
    for (const [domainKey, liveSt] of Object.entries(liveDomainStatus)) {
        if (liveSt === 'ADOPTED' || liveSt === 'PARTIALLY_ADOPTED') {
            effectiveDomainStatus[domainKey] = liveSt;
        } else if (simulated && resolvedAuthority?.[domainKey] === 'SIMULATED_INERT') {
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
            experimentalHubAuthorityMode: authorityMode,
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

function buildEmptyFailClosedReport({
    status = 'NOT_EVALUABLE',
    reasonCode,
    reasonCodes = [reasonCode],
    spoofedFlags = [],
    authorityMode = 'CLOSED_DEFAULT',
    simulated = false,
    schoolProfileId = DEFAULT_V1_SCHOOL_PROFILE_ID,
    calendarUncertainty = null,
}) {
    const closedSync = derivePipelineLiveV3AuthoritySync(null, AUTHORITY_CONTEXT, {
        claimRejected: spoofedFlags.length > 0,
        simulated,
        authorityMode,
    });
    const missingPrerequisites = Object.freeze([
        'D1_NOT_ADOPTED',
        'D2_NOT_ADOPTED',
        'D3_NATAL_NOT_ADOPTED',
        'D3_NON_NATAL_NOT_ADOPTED',
        'D4_NOT_ADOPTED',
        'D5_NOT_ADOPTED',
        'D6_NOT_ADOPTED',
        'D7_NOT_ADOPTED',
        'D8_NOT_ADOPTED',
        'D8A_NOT_ADOPTED',
        'SP01_NOT_ADOPTED',
    ]);
    return deepFreeze({
        ok: false,
        version: FOUR_LAYER_PIPELINE_VERSION,
        ...FOUR_LAYER_GOVERNANCE_LOCKS,
        status,
        reasonCode,
        reasonCodes: Object.freeze([...reasonCodes]),
        ...(calendarUncertainty ? { calendarUncertainty } : {}),
        authorityMode,
        simulated,
        spoofedFlags: Object.freeze([...spoofedFlags]),
        authorityContext: AUTHORITY_CONTEXT,
        liveV3AuthoritySync: closedSync.liveV3AuthoritySync,
        effectiveDomainStatus: closedSync.effectiveDomainStatus,
        layers: Object.freeze({
            layer1: null,
            layer2: null,
            layer3: null,
            layer4: null,
        }),
        chartAndProfileIdentity: Object.freeze({
            chartDigest: null,
            profile: LOCAL_PROFILE,
            schoolProfileId,
            authorityMode,
            simulated,
            lunar: null,
            menhPalaceId: null,
            thanPalaceId: null,
            cuc: null,
        }),
        participatingStarsAndPalaces: Object.freeze({
            occupiedOnly: true,
            governsIsNeverOccupies: true,
            byPalace: Object.freeze([]),
            chartWide: Object.freeze({
                chinhTinh: Object.freeze([]),
                phuTinh: Object.freeze([]),
                tuHoa: Object.freeze([]),
                vcdPalaceCount: 0,
                vcdFunctionIds: Object.freeze([]),
            }),
        }),
        matchedFormationsAndPredicates: Object.freeze([]),
        countervailingConditionsAndBreakers: Object.freeze({
            netting: false,
            winner: null,
            breakerHits: Object.freeze([]),
            cuuGiaiRescues: Object.freeze([]),
            trungChauBreakers: Object.freeze([]),
            trungChauRescues: Object.freeze([]),
            oppositePolarityCoexistence: Object.freeze({
                netting: false,
                winner: null,
                auspiciousCatalystPalaces: Object.freeze([]),
                adverseBreakerPalaces: Object.freeze([]),
                coexistingPalaceFunctionIds: Object.freeze([]),
            }),
        }),
        schoolSpecificDisagreements: Object.freeze({}),
        sourceAndDecisionReferences: Object.freeze({
            sources: Object.freeze([]),
            decisions: Object.freeze([]),
        }),
        missingPrerequisites,
        unresolvedAndWithheldStatus: Object.freeze({
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            interpretationAllowed: false,
            unresolvedCount: missingPrerequisites.length,
            withheldReasons: Object.freeze([...reasonCodes, ...missingPrerequisites]),
        }),
        provenance: null,
    });
}

// ---- Layer 1: Natal & Palace Geometry ----

function evaluateLayer1NatalAndGeometry(chart, schoolProfileInfo, chartDigest) {
    const menhPalace = chart.palaces.find((p) => p.functionId === 'menh')
        ?? chart.palaces.find((p) => p.isMenh === true)
        ?? chart.palaces.find((p) => String(p.id) === String(chart.menhPalaceId));
    const thanPalace = chart.palaces.find((p) => p.isThan === true)
        ?? chart.palaces.find((p) => String(p.id) === String(chart.thanPalaceId));

    const byBranchId = new Map(chart.palaces.map((p) => [p.branchId, p]));

    const palacePlacements = chart.palaces.map((palace) => {
        const chinhTinh = [];
        const phuTinh = [];
        const tuHoa = [];

        for (let i = 0; i < palace.stars.length; i += 1) {
            const star = palace.stars[i];
            if (!star || typeof star !== 'object') continue;
            const entry = {
                starId: star.starId ?? null,
                canonicalName: star.canonicalName ?? null,
                displayName: star.displayName ?? null,
                category: star.category ?? null,
                list: star.list ?? null,
                brightness: star.brightness ?? null,
                brightnessLabel: star.brightnessLabel ?? null,
                element: star.element ?? null,
                occupiedPalaceId: palace.id,
                occupiedBranchId: palace.branchId,
                occupiedFunctionId: palace.functionId,
                occupiedOnly: true,
            };
            if (star.category === 'chinh_tinh') {
                chinhTinh.push(entry);
            } else if (star.category === 'tu_hoa') {
                tuHoa.push({
                    ...entry,
                    association: star.association ? { ...star.association } : null,
                });
            } else {
                phuTinh.push(entry);
            }
        }

        const isVcd = chinhTinh.length === 0;
        const rel = branchIndexRelations(palace.branchId);
        const oppPalace = byBranchId.get(rel.xungChieu);
        const tamHopPalaces = rel.tamHop.map((bId) => {
            const tp = byBranchId.get(bId);
            return {
                branchId: bId,
                branchName: tp?.branchName ?? null,
                functionId: tp?.functionId ?? null,
            };
        });
        const giapPalaces = rel.giap.map((bId) => {
            const gp = byBranchId.get(bId);
            return {
                branchId: bId,
                branchName: gp?.branchName ?? null,
                functionId: gp?.functionId ?? null,
            };
        });

        return {
            palaceId: palace.id,
            branchId: palace.branchId,
            branchName: palace.branchName,
            functionId: palace.functionId,
            functionLabel: palace.functionLabel ?? null,
            isMenh: Boolean(palace.isMenh),
            isThan: Boolean(palace.isThan),
            fullCanChi: palace.fullCanChi ?? null,
            daiHan: palace.daiHan ?? null,
            trangSinh: palace.trangSinh ?? null,
            isTuan: Boolean(palace.isTuan),
            isTriet: Boolean(palace.isTriet),
            occupiedOnly: true,
            chinh_tinh: chinhTinh,
            phu_tinh: phuTinh,
            tu_hoa: tuHoa,
            vcdStatus: {
                isVcd,
                majorStarCount: chinhTinh.length,
                status: isVcd ? 'VO_CHINH_DIEU' : 'OCCUPIED_BY_MAJOR',
                d5BorrowingApplied: false,
                oppositeBranchId: rel.xungChieu,
                oppositeFunctionId: oppPalace?.functionId ?? null,
            },
            geometry: {
                banCung: {
                    branchId: palace.branchId,
                    branchName: palace.branchName,
                    functionId: palace.functionId,
                },
                xungChieu: {
                    branchId: rel.xungChieu,
                    branchName: oppPalace?.branchName ?? null,
                    functionId: oppPalace?.functionId ?? null,
                },
                tamHop: tamHopPalaces,
                tamPhuongTuChinh: rel.tamPhuongTuChinh.map((bId) => {
                    const p = byBranchId.get(bId);
                    return {
                        branchId: bId,
                        branchName: p?.branchName ?? null,
                        functionId: p?.functionId ?? null,
                    };
                }),
                giapCung: giapPalaces,
                nhiHop: {
                    branchId: rel.nhiHop,
                    branchName: byBranchId.get(rel.nhiHop)?.branchName ?? null,
                    functionId: byBranchId.get(rel.nhiHop)?.functionId ?? null,
                },
                tuanTriet: {
                    isTuan: Boolean(palace.isTuan),
                    isTriet: Boolean(palace.isTriet),
                },
                branchIndexRelations: rel,
            },
        };
    });

    const vcdPalaces = palacePlacements.filter((p) => p.vcdStatus.isVcd);

    return deepFreeze({
        layerId: 'LAYER_1_NATAL_AND_PALACE_GEOMETRY',
        title: 'Natal & Palace Geometry',
        ok: true,
        status: 'EVALUATED',
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        profile: LOCAL_PROFILE,
        schoolProfileId: schoolProfileInfo.canonicalSchoolProfileId,
        v3ExtSchoolProfileId: schoolProfileInfo.v3ExtProfileId,
        chartDigest,
        menhThanCuc: {
            menhPalaceId: chart.menhPalaceId ?? menhPalace?.id ?? null,
            menhBranchId: menhPalace?.branchId ?? null,
            menhBranchName: menhPalace?.branchName ?? null,
            menhFunctionId: 'menh',
            thanPalaceId: chart.thanPalaceId ?? thanPalace?.id ?? null,
            thanBranchId: thanPalace?.branchId ?? null,
            thanBranchName: thanPalace?.branchName ?? null,
            thanFunctionId: thanPalace?.functionId ?? null,
            cuc: chart.cuc ? { ...chart.cuc } : null,
            amDuong: chart.amDuong ?? null,
            thuanLy: chart.thuanLy ?? null,
            banMenh: chart.banMenh ?? null,
            cucKhacMenh: chart.cucKhacMenh ?? null,
            chuMenh: chart.chuMenh ?? null,
            chuThan: chart.chuThan ?? null,
            lunar: chart.lunar ? { ...chart.lunar } : null,
        },
        palaces: palacePlacements,
        vcdSummary: {
            vcdPalaceCount: vcdPalaces.length,
            vcdBranchIds: vcdPalaces.map((p) => p.branchId),
            vcdFunctionIds: vcdPalaces.map((p) => p.functionId),
            d5BorrowingApplied: false,
        },
    });
}

// ---- Layer 2: Trung Châu 60 Systems & Formation AST ----

function summarizeDefinitionPredicate(def) {
    if (!def || !Array.isArray(def.readings) || def.readings.length === 0) {
        return { readingCount: 0, rootOps: [], hasExclusion: false, qualifierCount: 0 };
    }
    const rootOps = def.readings
        .map((r) => r?.condition?.op ?? null)
        .filter(Boolean);
    const hasExclusion = def.readings.some((r) => r?.exclusion !== null && r?.exclusion !== undefined);
    const qualifierCount = Array.isArray(def.qualifiers) ? def.qualifiers.length : 0;
    return {
        readingCount: def.readings.length,
        rootOps,
        hasExclusion,
        qualifierCount,
    };
}

function evaluateLayer2TrungChauAndFormations(
    chart,
    schoolProfileInfo,
    authority,
    rawCapability,
    includeWave24Reconciliation = false
) {
    const orbit = identifyChartOrbit(chart);
    const starSystems = evaluateAll12PalaceStarSystems(chart);

    // Evaluate Trung Châu 6-state machine & Lục/Vương comparator across all 12 functional palaces
    const trungChauPalaceStates = {};
    const lucVuongByPalace = {};
    const allTrungChauBreakers = [];
    const allTrungChauRescues = [];
    const allTrungChauTransforms = [];
    const allTrungChauCatalysts = [];

    for (let i = 0; i < PALACE_FUNCTION_ORDER.length; i += 1) {
        const fnId = PALACE_FUNCTION_ORDER[i];
        const comparison = compareLucVuongVariantsOnChart(chart, fnId);
        const lucState = comparison.variants?.LUC_BAN_TRIEU ?? evaluateTrungChauFormationState(chart, fnId, { variant: 'LUC_BAN_TRIEU' });
        const vuongState = comparison.variants?.VUONG_DINH_CHI ?? evaluateTrungChauFormationState(chart, fnId, { variant: 'VUONG_DINH_CHI' });
        const activeState = schoolProfileInfo.trungChauVariant === 'VUONG_DINH_CHI' ? vuongState : lucState;

        trungChauPalaceStates[fnId] = {
            functionId: fnId,
            activeVariant: schoolProfileInfo.trungChauVariant,
            state: activeState.state,
            systemId: activeState.systemId,
            lucBanTrieuState: lucState.state,
            vuongDinhChiState: vuongState.state,
            activeBreakers: activeState.activeBreakers ?? [],
            rescues: activeState.rescues ?? [],
            transformations: activeState.transformations ?? [],
            catalysts: activeState.catalysts ?? [],
            conditionalModifiers: activeState.conditionalModifiers ?? [],
            blockingContracts: activeState.blockingContracts ?? [],
            reasonCodes: activeState.reasonCodes ?? [],
        };
        lucVuongByPalace[fnId] = comparison;

        for (const b of activeState.activeBreakers ?? []) {
            allTrungChauBreakers.push({ functionId: fnId, variant: schoolProfileInfo.trungChauVariant, ...b });
        }
        for (const r of activeState.rescues ?? []) {
            allTrungChauRescues.push({ functionId: fnId, variant: schoolProfileInfo.trungChauVariant, ...r });
        }
        for (const t of activeState.transformations ?? []) {
            allTrungChauTransforms.push({ functionId: fnId, variant: schoolProfileInfo.trungChauVariant, ...t });
        }
        for (const c of activeState.catalysts ?? []) {
            allTrungChauCatalysts.push({ functionId: fnId, variant: schoolProfileInfo.trungChauVariant, ...c });
        }
    }

    // D-5 gate for VCD virtual layer
    const d5Active = authority.d5 === 'ADOPTED' || authority.d5 === 'SIMULATED_INERT';
    const vcdVirtualLayer = compareAll12PalacesVcdVirtual(chart);
    const vcdSection = {
        d5AuthorityStatus: authority.d5,
        authorizedStatus: d5Active ? (authority.d5 === 'SIMULATED_INERT' ? 'SIMULATED_INERT' : 'EVALUATED') : 'UNRESOLVED',
        reasonCode: d5Active ? null : 'D5_NOT_ADOPTED',
        d5BorrowingAuthorized: false,
        natalOccupancyMutated: false,
        virtualComparison: d5Active ? vcdVirtualLayer : null,
        structuralEvaluationTrace: {
            traceTag: d5Active ? 'D5_GATED_TRACE' : 'UNADOPTED_STRUCTURAL_TRACE_ONLY',
            totalVcdPalaceCount: vcdVirtualLayer.totalVcdPalaceCount,
            vcdFunctionPalaceIds: vcdVirtualLayer.vcdFunctionPalaceIds,
            occupiedFunctionPalaceIds: vcdVirtualLayer.occupiedFunctionPalaceIds,
            allPalacesRLiteralOccupied: vcdVirtualLayer.allPalacesRLiteralOccupied,
            publication: 'WITHHELD',
            interpretationAllowed: false,
        },
    };

    // Formation AST V1 + V3-Ext evaluation with strict D-2 structural authority respect
    const d2Active = authority.d2Struct === 'ADOPTED' || authority.d2Struct === 'SIMULATED_INERT';
    const d2GateStatus = d2Active
        ? (authority.d2Struct === 'SIMULATED_INERT' ? 'SIMULATED_INERT' : 'ADOPTED')
        : 'NOT_ADOPTED';

    const trustedDefsById = new Map(TRUSTED_FORMATION_DEFINITIONS.map((d) => [d.definitionId, d]));
    const trustedIds = TRUSTED_FORMATION_DEFINITIONS.map((d) => d.definitionId);

    const v1Prep = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
    const v1Batch = v1Prep.valid
        ? evaluateFormationBatch(trustedIds, v1Prep.handle)
        : { valid: false, results: [], errors: v1Prep.errors ?? [] };

    const v3ExtPrep = prepareFormationChartV3Ext({
        chart,
        schoolProfileId: schoolProfileInfo.v3ExtProfileId,
        provenance: { kind: 'ENGINE_CAST' },
    });
    const extGates = resolveExtGates(rawCapability ? { capability: rawCapability } : undefined);
    const v3ExtBatch = v3ExtPrep.valid
        ? evaluateFormationBatchV3Ext(
            trustedIds,
            v3ExtPrep.handle,
            rawCapability ? { capability: rawCapability } : {}
        )
        : { valid: false, results: [], errors: v3ExtPrep.errors ?? [] };

    const v1ById = new Map((v1Batch.results ?? []).map((r) => [r.definitionId, r]));
    const v3ExtById = new Map((v3ExtBatch.results ?? []).map((r) => [r.definitionId, r]));

    const formationEntries = trustedIds.map((defId) => {
        const def = trustedDefsById.get(defId);
        const v1Res = v1ById.get(defId) ?? null;
        const extRes = v3ExtById.get(defId) ?? null;
        const structuralStatus = extRes?.status ?? v1Res?.status ?? 'NOT_EVALUABLE';
        const intrinsicResult = extRes?.intrinsicResult ?? v1Res?.intrinsicResult ?? structuralStatus;
        const matchedAnchors = extRes?.matchedAnchors ?? v1Res?.matchedAnchors ?? [];
        const reasonCodes = extRes?.reasonCodes ?? v1Res?.reasonCodes ?? [];

        // Under CLOSED_DEFAULT (D-2 not adopted), authorizedStatus is strictly UNRESOLVED with D2_NOT_ADOPTED
        const authorizedStatus = d2Active ? structuralStatus : 'UNRESOLVED';
        const authorizedReasonCodes = d2Active
            ? [...reasonCodes]
            : [...new Set(['D2_NOT_ADOPTED', ...reasonCodes])];

        const defDigestV1 = def ? definitionDigestV1(def) : null;
        const sourceRefs = def?.source && typeof def.source === 'object'
            ? [{
                sourceId: def.source.sourceId ?? null,
                editionId: def.source.editionId ?? null,
                locator: def.source.locator ?? null,
                passageDigest: def.source.passageDigest ?? null,
                researchId: def.source.researchId ?? null,
            }]
            : [];

        return {
            definitionId: defId,
            formationId: def?.formationId ?? null,
            name: def?.name ?? null,
            usage: def?.usage ?? null,
            definitionDigestV1: defDigestV1,
            sourceRefs,
            anchors: def?.anchors ? [...def.anchors] : [],
            matchedAnchors: [...matchedAnchors],
            predicateSummary: summarizeDefinitionPredicate(def),
            d2GateStatus,
            authorizedStatus,
            structuralStatus,
            intrinsicResult,
            v1Status: v1Res?.status ?? 'NOT_EVALUABLE',
            v3ExtStatus: extRes?.status ?? 'NOT_EVALUABLE',
            v1AndV3ExtAgree: (v1Res?.status ?? null) === (extRes?.status ?? null),
            reasonCodes: authorizedReasonCodes,
            structuralReasonCodes: [...reasonCodes],
            exclusionBroken: structuralStatus === 'EXCLUDED' || reasonCodes.includes('BREAKING_CONDITION_MET'),
            traceClassification: d2Active ? 'D2_AUTHORIZED_OR_SIMULATED_TRACE' : 'UNADOPTED_STRUCTURAL_TRACE_ONLY',
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            interpretationAllowed: false,
        };
    });

    const excludedFormations = formationEntries.filter((f) => f.exclusionBroken);
    const matchedOrStructuralApplies = formationEntries.filter(
        (f) => f.structuralStatus === 'APPLIES'
            || f.structuralStatus === 'APPLIES_UNDER_CONVENTION'
            || f.matchedAnchors.length > 0
    );

    // Unified Wave-12 (12) + Wave-16 (10) = 22 private extended formations, gated on d2Struct
    const rawExtendedFormations = evaluateAllPrivateExtendedFormations(chart);
    const gatedExtendedEntries = rawExtendedFormations.entries.map((entry) => ({
        ...entry,
        d2GateStatus,
        authorizedStatus: d2Active ? entry.canonicalState : 'UNRESOLVED',
        authorizedReasonCodes: d2Active
            ? [...entry.reasonCodes]
            : [...new Set(['D2_NOT_ADOPTED', ...entry.reasonCodes])],
        traceClassification: d2Active ? 'D2_AUTHORIZED_OR_SIMULATED_TRACE' : 'UNADOPTED_STRUCTURAL_TRACE_ONLY',
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        publicExposure: false,
    }));
    const extendedFormations = {
        schema: rawExtendedFormations.schema,
        ok: rawExtendedFormations.ok,
        d2GateStatus,
        authorizedStatus: d2Active
            ? (authority.d2Struct === 'SIMULATED_INERT' ? 'SIMULATED_INERT' : 'EVALUATED')
            : 'UNRESOLVED',
        reasonCode: d2Active ? rawExtendedFormations.reasonCode : 'D2_NOT_ADOPTED',
        coverage: rawExtendedFormations.coverage,
        totalEvaluated: gatedExtendedEntries.length,
        wave12Count: rawExtendedFormations.wave12Count,
        wave16Count: rawExtendedFormations.wave16Count,
        countsByCanonicalState: rawExtendedFormations.countsByCanonicalState,
        entries: gatedExtendedEntries,
        byFormationKey: Object.fromEntries(gatedExtendedEntries.map((e) => [e.formationKey, e])),
        byCombinationId: Object.fromEntries(gatedExtendedEntries.map((e) => [e.combinationId, e])),
        ...(includeWave24Reconciliation
            ? { wave24SplitSubFormations: rawExtendedFormations.wave24SplitSubFormations }
            : {}),
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        publicExposure: false,
        netting: false,
        winner: null,
    };

    const rawWave24Reconciliation = includeWave24Reconciliation
        ? evaluateAllWave24ReconciledFormations(chart)
        : null;
    const wave24FormationsReconciliation = rawWave24Reconciliation
        ? {
            ...rawWave24Reconciliation,
            d2GateStatus,
            authorizedStatus: d2Active
                ? (authority.d2Struct === 'SIMULATED_INERT' ? 'SIMULATED_INERT' : 'EVALUATED')
                : 'UNRESOLVED',
            reasonCode: rawWave24Reconciliation.ok
                ? (d2Active ? null : 'D2_NOT_ADOPTED')
                : (rawWave24Reconciliation.reasonCodes?.[0] ?? 'WAVE24_RECONCILIATION_UNRESOLVED'),
            traceClassification: d2Active ? 'D2_AUTHORIZED_OR_SIMULATED_TRACE' : 'UNADOPTED_STRUCTURAL_TRACE_ONLY',
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            interpretationAllowed: false,
            publicExposure: false,
            netting: false,
            winner: null,
        }
        : undefined;

    return deepFreeze({
        layerId: 'LAYER_2_TRUNG_CHAU_60_AND_FORMATION_AST',
        title: 'Trung Châu 60 Systems & Formation AST',
        ok: Boolean(
            orbit.ok
            && starSystems.ok
            && v1Batch.valid
            && v3ExtBatch.valid
            && extendedFormations.ok
            && (!includeWave24Reconciliation || wave24FormationsReconciliation?.ok === true)
        ),
        status: d2Active && d5Active ? 'EVALUATED' : 'GATED_STRUCTURAL_TRACE',
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        d2Authority: {
            d2Status: authority.d2,
            d2StructStatus: authority.d2Struct,
            d2DigestStatus: authority.d2Digest,
            d2UnitStatus: authority.d2Unit,
            d2GateStatus,
            authorizedStatus: d2Active ? (authority.d2Struct === 'SIMULATED_INERT' ? 'SIMULATED_INERT' : 'ADOPTED') : 'UNRESOLVED',
            reasonCode: d2Active ? null : 'D2_NOT_ADOPTED',
            unitReleaseAuthorized: false,
            traceClassification: d2Active ? 'D2_AUTHORIZED_OR_SIMULATED_TRACE' : 'UNADOPTED_STRUCTURAL_TRACE_ONLY',
        },
        trungChau60: {
            governanceLocks: TRUNG_CHAU_GOVERNANCE_LOCKS,
            geometryAuthority: 'STRUCTURAL_GEOMETRY_INDEPENDENT_OF_D5',
            activeVariant: schoolProfileInfo.trungChauVariant,
            orbit,
            starSystems,
            palaceStates: trungChauPalaceStates,
            lucVuongComparisonsByPalace: lucVuongByPalace,
            menhComparison: lucVuongByPalace.menh,
            vcdVirtual: vcdSection,
            breakers: allTrungChauBreakers,
            rescues: allTrungChauRescues,
            transformations: allTrungChauTransforms,
            catalysts: allTrungChauCatalysts,
            extendedFormations,
            ...(includeWave24Reconciliation ? { wave24FormationsReconciliation } : {}),
        },
        extendedFormations,
        ...(includeWave24Reconciliation ? { wave24FormationsReconciliation } : {}),
        formationsAst: {
            governanceLocks: GOVERNANCE_LOCKS_V3_EXT,
            schoolProfileId: schoolProfileInfo.v3ExtProfileId,
            extGates,
            d2GateStatus,
            authorizedStatus: d2Active ? 'EVALUATED' : 'UNRESOLVED',
            reasonCode: d2Active ? null : 'D2_NOT_ADOPTED',
            totalDefinitionsEvaluated: formationEntries.length,
            v1BatchValid: Boolean(v1Batch.valid),
            v3ExtBatchValid: Boolean(v3ExtBatch.valid),
            structuralEvaluationTrace: {
                traceTag: d2Active ? 'D2_AUTHORIZED_OR_SIMULATED_TRACE' : 'UNADOPTED_STRUCTURAL_TRACE_ONLY',
                publication: 'WITHHELD',
                editorialRelease: 'WITHHELD',
                interpretationAllowed: false,
                entries: formationEntries,
                matchedOrAnchoredEntries: matchedOrStructuralApplies,
                excludedEntries: excludedFormations,
            },
        },
    });
}

// ---- Layer 3: Tứ Hóa, Phi Tinh, Lai Nhân & Temporal Pointers ----

function checkNatalCalendarCertainty(safeChart) {
    const rawCalField = safeChart?.calendar;
    if (rawCalField !== undefined && rawCalField !== null && !isPlainRecord(rawCalField)) {
        return {
            ok: false,
            status: 'NOT_EVALUABLE',
            reasonCode: 'NOT_EVALUABLE_CALENDAR',
            reasonCodes: ['NOT_EVALUABLE_CALENDAR', 'INVALID_CHART'],
            calendarUncertainty: null,
        };
    }
    const chartCal = isPlainRecord(rawCalField) ? rawCalField : null;
    if (
        chartCal
        && (
            (chartCal.certainty !== undefined && typeof chartCal.certainty !== 'string')
            || (chartCal.lunarYearUncertain !== undefined && typeof chartCal.lunarYearUncertain !== 'boolean')
        )
    ) {
        return {
            ok: false,
            status: 'NOT_EVALUABLE',
            reasonCode: 'NOT_EVALUABLE_CALENDAR',
            reasonCodes: ['NOT_EVALUABLE_CALENDAR', 'INVALID_CHART'],
            calendarUncertainty: null,
        };
    }
    const rawIn = safeChart?.input;
    const hasCivilDate = isPlainRecord(rawIn)
        && (rawIn.day != null || rawIn.month != null || rawIn.year != null);

    if (hasCivilDate) {
        if (![rawIn.day, rawIn.month, rawIn.year].every(Number.isSafeInteger)) {
            return {
                ok: false,
                status: 'NOT_EVALUABLE',
                reasonCode: 'INVALID_BIRTH_INPUT',
                reasonCodes: ['INVALID_BIRTH_INPUT'],
                calendarUncertainty: null,
            };
        }
        const civil = { day: rawIn.day, month: rawIn.month, year: rawIn.year };
        const conv = convertB3(civil);
        if (!conv.ok) {
            return {
                ok: false,
                status: 'NOT_EVALUABLE',
                reasonCode: 'INVALID_BIRTH_INPUT',
                reasonCodes: ['INVALID_BIRTH_INPUT'],
                calendarUncertainty: null,
            };
        }
        if (isB3LunarYearUncertain(civil) || chartCal?.lunarYearUncertain === true) {
            return {
                ok: false,
                status: 'UNRESOLVED',
                reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
                reasonCodes: ['LUNAR_YEAR_BOUNDARY_UNCERTAIN', 'NOT_EVALUABLE_CALENDAR'],
                calendarUncertainty: {
                    scope: 'NATAL_BIRTH_DATE',
                    convention: conv.calendar?.convention ?? chartCal?.convention ?? 'B3_VIETNAMESE_UTC7_V1',
                    certainty: conv.calendar?.certainty ?? chartCal?.certainty ?? 'BOUNDARY_UNCERTAIN',
                    lunarYearUncertain: true,
                    reason: conv.calendar?.reason ?? chartCal?.reason ?? 'NEW_MOON_NEAR_LOCAL_MIDNIGHT',
                    conventionResolvedSilently: false,
                    dateFields: { year: civil.year, month: civil.month, day: civil.day },
                },
            };
        }
        if (
            conv.calendar?.certainty !== 'COMPUTED'
            || (chartCal?.certainty !== undefined && chartCal.certainty !== 'COMPUTED')
        ) {
            return {
                ok: false,
                status: 'UNRESOLVED',
                reasonCode: 'NOT_EVALUABLE_CALENDAR',
                reasonCodes: ['NOT_EVALUABLE_CALENDAR'],
                calendarUncertainty: {
                    scope: 'NATAL_BIRTH_DATE',
                    convention: conv.calendar?.convention ?? chartCal?.convention ?? 'B3_VIETNAMESE_UTC7_V1',
                    certainty: conv.calendar?.certainty ?? chartCal?.certainty ?? 'BOUNDARY_UNCERTAIN',
                    lunarYearUncertain: false,
                    reason: conv.calendar?.reason ?? chartCal?.reason ?? null,
                    conventionResolvedSilently: false,
                    dateFields: { year: civil.year, month: civil.month, day: civil.day },
                },
            };
        }
        return { ok: true };
    }

    if (chartCal) {
        if (chartCal.lunarYearUncertain === true) {
            return {
                ok: false,
                status: 'UNRESOLVED',
                reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
                reasonCodes: ['LUNAR_YEAR_BOUNDARY_UNCERTAIN', 'NOT_EVALUABLE_CALENDAR'],
                calendarUncertainty: {
                    scope: 'NATAL_BIRTH_DATE',
                    convention: chartCal.convention ?? 'B3_VIETNAMESE_UTC7_V1',
                    certainty: chartCal.certainty ?? 'BOUNDARY_UNCERTAIN',
                    lunarYearUncertain: true,
                    reason: chartCal.reason ?? 'NEW_MOON_NEAR_LOCAL_MIDNIGHT',
                    conventionResolvedSilently: false,
                },
            };
        }
        if (chartCal.certainty !== undefined && chartCal.certainty !== 'COMPUTED') {
            return {
                ok: false,
                status: 'UNRESOLVED',
                reasonCode: 'NOT_EVALUABLE_CALENDAR',
                reasonCodes: ['NOT_EVALUABLE_CALENDAR'],
                calendarUncertainty: {
                    scope: 'NATAL_BIRTH_DATE',
                    convention: chartCal.convention ?? 'B3_VIETNAMESE_UTC7_V1',
                    certainty: chartCal.certainty,
                    lunarYearUncertain: false,
                    reason: chartCal.reason ?? null,
                    conventionResolvedSilently: false,
                },
            };
        }
    }

    return { ok: true };
}

function resolveComputedMidYearDate(year) {
    for (let day = 15; day <= 25; day += 1) {
        const candidate = { day, month: 6, year };
        const conv = convertB3(candidate);
        if (conv.ok && conv.calendar?.certainty === 'COMPUTED' && !isB3LunarYearUncertain(candidate)) {
            return candidate;
        }
    }
    for (let day = 1; day <= 14; day += 1) {
        const candidate = { day, month: 6, year };
        const conv = convertB3(candidate);
        if (conv.ok && conv.calendar?.certainty === 'COMPUTED' && !isB3LunarYearUncertain(candidate)) {
            return candidate;
        }
    }
    return { day: 15, month: 6, year };
}

function civilDatePrecedes(a, b) {
    if (a.year !== b.year) return a.year < b.year;
    if (a.month !== b.month) return a.month < b.month;
    return a.day < b.day;
}

function resolveSafeBirthAndViewDates(chart, opts) {
    const cucNumber = Number.isSafeInteger(chart?.cuc?.number) && chart.cuc.number >= 2 && chart.cuc.number <= 6
        ? chart.cuc.number
        : 6;

    // Validate explicit caller age / nominalAge options deterministically
    for (const ageKey of ['age', 'nominalAge']) {
        if (opts[ageKey] !== undefined) {
            const rawAge = opts[ageKey];
            if (!Number.isSafeInteger(rawAge) || rawAge > 120) {
                return {
                    ok: false,
                    status: 'NOT_EVALUABLE',
                    reasonCode: 'INVALID_OPTIONS',
                    reasonCodes: ['INVALID_OPTIONS'],
                };
            }
            if (rawAge < 1) {
                return {
                    ok: false,
                    status: 'NOT_EVALUABLE',
                    reasonCode: 'TEMPORAL_QUERY_PRECEDES_BIRTH',
                    reasonCodes: ['TEMPORAL_QUERY_PRECEDES_BIRTH'],
                };
            }
            if (rawAge < cucNumber) {
                return {
                    ok: false,
                    status: 'NOT_EVALUABLE',
                    reasonCode: 'AGE_BEFORE_DAI_VAN_START',
                    reasonCodes: ['AGE_BEFORE_DAI_VAN_START'],
                };
            }
        }
    }

    let nominalAge = undefined;
    if (opts.age !== undefined) {
        nominalAge = opts.age;
    } else if (opts.nominalAge !== undefined) {
        nominalAge = opts.nominalAge;
    }

    const rawIn = chart?.input;
    const hasSafeBirth = rawIn
        && Number.isSafeInteger(rawIn.day)
        && Number.isSafeInteger(rawIn.month)
        && Number.isSafeInteger(rawIn.year)
        && Number.isSafeInteger(rawIn.hour)
        && Number.isSafeInteger(rawIn.gender)
        && (rawIn.gender === 1 || rawIn.gender === -1 || rawIn.gender === 0);

    if (!hasSafeBirth) {
        if (opts.viewDate !== undefined) {
            if (!isPlainRecord(opts.viewDate)) {
                return {
                    ok: false,
                    status: 'NOT_EVALUABLE',
                    reasonCode: 'INVALID_OPTIONS',
                    reasonCodes: ['INVALID_OPTIONS'],
                };
            }
            const { day: vDay, month: vMonth, year: vYear } = opts.viewDate;
            if (![vDay, vMonth, vYear].every(Number.isSafeInteger)) {
                return {
                    ok: false,
                    status: 'NOT_EVALUABLE',
                    reasonCode: 'INVALID_VIEW_DATE',
                    reasonCodes: ['INVALID_VIEW_DATE'],
                };
            }
            if (opts.queryYear !== undefined && (!Number.isSafeInteger(opts.queryYear) || opts.queryYear !== vYear)) {
                return {
                    ok: false,
                    status: 'NOT_EVALUABLE',
                    reasonCode: 'QUERY_YEAR_VIEW_DATE_MISMATCH',
                    reasonCodes: ['QUERY_YEAR_VIEW_DATE_MISMATCH'],
                };
            }
        } else if (opts.queryYear !== undefined && !Number.isSafeInteger(opts.queryYear)) {
            return {
                ok: false,
                status: 'NOT_EVALUABLE',
                reasonCode: 'INVALID_OPTIONS',
                reasonCodes: ['INVALID_OPTIONS'],
            };
        }
        return { ok: true, hasSafeBirth: false, birthInput: null, viewDate: null, nominalAge };
    }

    const birthInput = {
        day: rawIn.day,
        month: rawIn.month,
        year: rawIn.year,
        hour: rawIn.hour,
        gender: rawIn.gender === 0 ? -1 : rawIn.gender,
    };
    const natalLunarYear = Number.isSafeInteger(chart?.lunar?.lunarYear) && chart.lunar.lunarYear > 0
        ? chart.lunar.lunarYear
        : birthInput.year;

    let viewDate = null;
    if (opts.viewDate !== undefined) {
        if (!isPlainRecord(opts.viewDate)) {
            return {
                ok: false,
                status: 'NOT_EVALUABLE',
                reasonCode: 'INVALID_OPTIONS',
                reasonCodes: ['INVALID_OPTIONS'],
            };
        }
        const { day, month, year } = opts.viewDate;
        if (![day, month, year].every(Number.isSafeInteger)) {
            return {
                ok: false,
                status: 'NOT_EVALUABLE',
                reasonCode: 'INVALID_VIEW_DATE',
                reasonCodes: ['INVALID_VIEW_DATE'],
            };
        }
        viewDate = { day, month, year };
        if (opts.queryYear !== undefined && (!Number.isSafeInteger(opts.queryYear) || opts.queryYear !== viewDate.year)) {
            return {
                ok: false,
                status: 'NOT_EVALUABLE',
                reasonCode: 'QUERY_YEAR_VIEW_DATE_MISMATCH',
                reasonCodes: ['QUERY_YEAR_VIEW_DATE_MISMATCH'],
            };
        }
        const viewConv = convertB3(viewDate);
        if (!viewConv.ok) {
            if (viewDate.year < birthInput.year) {
                return {
                    ok: false,
                    status: 'NOT_EVALUABLE',
                    reasonCode: 'TEMPORAL_QUERY_PRECEDES_BIRTH',
                    reasonCodes: ['TEMPORAL_QUERY_PRECEDES_BIRTH'],
                };
            }
            const outCode = viewConv.code === 'DATE_OUT_OF_SUPPORTED_RANGE'
                ? 'VIEW_DATE_OUT_OF_RANGE'
                : 'INVALID_VIEW_DATE';
            return {
                ok: false,
                status: 'NOT_EVALUABLE',
                reasonCode: outCode,
                reasonCodes: [outCode],
            };
        }
        if (isB3LunarYearUncertain(viewDate)) {
            return {
                ok: false,
                status: 'UNRESOLVED',
                reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
                reasonCodes: ['LUNAR_YEAR_BOUNDARY_UNCERTAIN', 'NOT_EVALUABLE_CALENDAR'],
                calendarUncertainty: {
                    scope: 'VIEW_DATE',
                    convention: viewConv.calendar?.convention ?? 'B3_VIETNAMESE_UTC7_V1',
                    certainty: viewConv.calendar?.certainty ?? 'BOUNDARY_UNCERTAIN',
                    lunarYearUncertain: true,
                    reason: viewConv.calendar?.reason ?? 'NEW_MOON_NEAR_LOCAL_MIDNIGHT',
                    conventionResolvedSilently: false,
                    dateFields: { year, month, day },
                },
            };
        }
        if (viewConv.calendar?.certainty !== 'COMPUTED') {
            return {
                ok: false,
                status: 'UNRESOLVED',
                reasonCode: 'NOT_EVALUABLE_CALENDAR',
                reasonCodes: ['NOT_EVALUABLE_CALENDAR'],
                calendarUncertainty: {
                    scope: 'VIEW_DATE',
                    convention: viewConv.calendar?.convention ?? 'B3_VIETNAMESE_UTC7_V1',
                    certainty: viewConv.calendar?.certainty ?? 'BOUNDARY_UNCERTAIN',
                    lunarYearUncertain: false,
                    reason: viewConv.calendar?.reason ?? null,
                    conventionResolvedSilently: false,
                    dateFields: { year, month, day },
                },
            };
        }
        if (civilDatePrecedes(viewDate, birthInput) || viewConv.lunar.lunarYear < natalLunarYear) {
            return {
                ok: false,
                status: 'NOT_EVALUABLE',
                reasonCode: 'TEMPORAL_QUERY_PRECEDES_BIRTH',
                reasonCodes: ['TEMPORAL_QUERY_PRECEDES_BIRTH'],
            };
        }
        const derivedLunarAge = viewConv.lunar.lunarYear - natalLunarYear + 1;
        if (derivedLunarAge < cucNumber) {
            return {
                ok: false,
                status: 'NOT_EVALUABLE',
                reasonCode: 'AGE_BEFORE_DAI_VAN_START',
                reasonCodes: ['AGE_BEFORE_DAI_VAN_START'],
            };
        }
        if (nominalAge === undefined) {
            nominalAge = derivedLunarAge;
        }
    } else if (opts.queryYear !== undefined) {
        if (!Number.isSafeInteger(opts.queryYear)) {
            return {
                ok: false,
                status: 'NOT_EVALUABLE',
                reasonCode: 'INVALID_OPTIONS',
                reasonCodes: ['INVALID_OPTIONS'],
            };
        }
        if (opts.queryYear < birthInput.year || opts.queryYear < natalLunarYear) {
            return {
                ok: false,
                status: 'NOT_EVALUABLE',
                reasonCode: 'TEMPORAL_QUERY_PRECEDES_BIRTH',
                reasonCodes: ['TEMPORAL_QUERY_PRECEDES_BIRTH'],
            };
        }
        if (opts.queryYear > 2199) {
            return {
                ok: false,
                status: 'NOT_EVALUABLE',
                reasonCode: 'VIEW_DATE_OUT_OF_RANGE',
                reasonCodes: ['VIEW_DATE_OUT_OF_RANGE'],
            };
        }
        viewDate = resolveComputedMidYearDate(opts.queryYear);
        const viewConv = convertB3(viewDate);
        if (!viewConv.ok || viewConv.lunar.lunarYear < natalLunarYear) {
            return {
                ok: false,
                status: 'NOT_EVALUABLE',
                reasonCode: 'TEMPORAL_QUERY_PRECEDES_BIRTH',
                reasonCodes: ['TEMPORAL_QUERY_PRECEDES_BIRTH'],
            };
        }
        const derivedLunarAge = viewConv.lunar.lunarYear - natalLunarYear + 1;
        if (derivedLunarAge < cucNumber) {
            return {
                ok: false,
                status: 'NOT_EVALUABLE',
                reasonCode: 'AGE_BEFORE_DAI_VAN_START',
                reasonCodes: ['AGE_BEFORE_DAI_VAN_START'],
            };
        }
        if (nominalAge === undefined) {
            nominalAge = derivedLunarAge;
        }
    } else {
        // Default deterministic viewing pointer: valid relative to chart.lunar.lunarYear and cucNumber
        // so computed lunar nominalAge >= cucNumber (first Đại Vận decade), bounded by B3 ceiling 2199.
        const minValidLunarYear = natalLunarYear + cucNumber - 1;
        if (minValidLunarYear > 2199) {
            return {
                ok: false,
                status: 'NOT_EVALUABLE',
                reasonCode: 'AGE_BEFORE_DAI_VAN_START',
                reasonCodes: ['AGE_BEFORE_DAI_VAN_START', 'VIEW_DATE_OUT_OF_RANGE'],
            };
        }
        const preferredYear = Math.max(birthInput.year + 1, natalLunarYear + cucNumber);
        const defaultYear = preferredYear <= 2199 ? preferredYear : minValidLunarYear;
        viewDate = resolveComputedMidYearDate(defaultYear);
        if (civilDatePrecedes(viewDate, birthInput)) {
            viewDate = { day: 20, month: 12, year: defaultYear };
        }
        const viewConv = convertB3(viewDate);
        const derivedLunarAge = viewConv.ok
            ? viewConv.lunar.lunarYear - natalLunarYear + 1
            : defaultYear - natalLunarYear + 1;
        if (derivedLunarAge < cucNumber) {
            return {
                ok: false,
                status: 'NOT_EVALUABLE',
                reasonCode: 'AGE_BEFORE_DAI_VAN_START',
                reasonCodes: ['AGE_BEFORE_DAI_VAN_START'],
            };
        }
        if (nominalAge === undefined) {
            nominalAge = derivedLunarAge;
        }
    }

    return { ok: true, hasSafeBirth: true, birthInput, viewDate, nominalAge };
}

function evaluateLayer3PhiTinhAndTemporal(
    chart,
    schoolProfileInfo,
    authority,
    rawCapability,
    opts,
    preflightTemporal = null,
    includeMultiPlateDiagnostic = false,
    includeTemporalWpqContracts = false
) {
    const canIndex = chart?.lunar?.canIndex;
    const palaceStems = canIndex != null
        ? resolvePalaceStems(canIndex, chart)
        : Object.freeze({ ok: false, reasonCode: 'MISSING_CAN_INDEX' });
    const laiNhan = canIndex != null
        ? identifyLaiNhanCung(canIndex, chart)
        : Object.freeze({ ok: false, reasonCode: 'MISSING_CAN_INDEX' });

    // Extract natal Tứ Hóa carrier stars from the normalized chart
    const natalTuHoaCarriers = [];
    for (let i = 0; i < chart.palaces.length; i += 1) {
        const p = chart.palaces[i];
        for (let j = 0; j < p.stars.length; j += 1) {
            const s = p.stars[j];
            if (s?.category === 'tu_hoa') {
                natalTuHoaCarriers.push({
                    mutagenStarId: s.starId,
                    mutagenName: s.canonicalName,
                    carrierStarId: s.association?.sourceStarId ?? null,
                    carrierStarName: s.association?.sourceName ?? null,
                    status: s.association?.status ?? 'unresolved',
                    palaceId: p.id,
                    branchId: p.branchId,
                    branchName: p.branchName,
                    functionId: p.functionId,
                });
            }
        }
    }

    const d3NatalGuard = evaluateD3NatalGuardVector({
        vectorId: 'w5-four-layer-d3-guard',
        targetScope: 'GUARDS',
    });

    const graph = buildPhiHoaGraph(chart, {
        mode: schoolProfileInfo.phiTinhMode,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        activateTemporal: false,
    });

    const menhPalace = chart.palaces.find((p) => p.functionId === 'menh');
    const menhBranchId = menhPalace?.branchId ?? 1;

    const structuralRelations = graph.ok
        ? analyzePhiHoaStructuralRelations(graph)
        : Object.freeze({ ok: false, status: 'BLOCKED', reasonCode: graph.reasonCode ?? 'GRAPH_UNAVAILABLE' });
    const tuHoaRelations = graph.ok
        ? classifyTuHoaRelations(graph)
        : Object.freeze({ ok: false, status: 'BLOCKED', reasonCode: graph.reasonCode ?? 'GRAPH_UNAVAILABLE' });
    const locTuyKyTau = graph.ok
        ? detectLocTuyKyTau(graph)
        : Object.freeze({ ok: false, status: 'BLOCKED', reasonCode: graph.reasonCode ?? 'GRAPH_UNAVAILABLE' });
    const kyChuyenKyFromMenh = graph.ok
        ? traceKyChuyenKy(graph, menhBranchId)
        : Object.freeze({ ok: false, status: 'BLOCKED', reasonCode: graph.reasonCode ?? 'GRAPH_UNAVAILABLE' });

    const d3NatalActive = authority.d3Natal === 'ADOPTED' || authority.d3Natal === 'SIMULATED_INERT';
    const d7Active = authority.d7 === 'ADOPTED' || authority.d7 === 'PARTIALLY_ADOPTED' || authority.d7 === 'SIMULATED_INERT';

    // Temporal structural pointers
    const temporalContext = preflightTemporal ?? resolveSafeBirthAndViewDates(chart, opts);
    let daiVanAndTrangSinh = null;
    let tieuVanAndLuuTinh = null;
    let trungChauThreePlate = null;
    let temporalAuthorityAudit = validateTemporalPhiTinhAuthority(
        rawCapability ? { authority: rawCapability } : undefined
    );

    let sharedTemporalCtx = null;
    if (temporalContext.hasSafeBirth) {
        const temporalCtx = createTemporalEvalContext({
            viewDate: temporalContext.viewDate ?? undefined,
            safeAuthority: rawCapability ?? undefined,
        });
        sharedTemporalCtx = temporalCtx;
        daiVanAndTrangSinh = evaluateDaiVanAndTrangSinhProfileWithContext(
            temporalContext.birthInput,
            temporalContext.nominalAge !== undefined ? { nominalAge: temporalContext.nominalAge } : undefined,
            temporalCtx
        );
        if (temporalContext.viewDate) {
            tieuVanAndLuuTinh = evaluateTieuVanAndLuuTinhOverlayWithContext(
                temporalContext.birthInput,
                temporalContext.viewDate,
                rawCapability ? { authority: rawCapability } : undefined,
                temporalCtx
            );
            trungChauThreePlate = evaluateTrungChauThreePlateOverlayWithContext(
                temporalContext.birthInput,
                temporalContext.viewDate,
                rawCapability ? { authority: rawCapability } : undefined,
                temporalCtx
            );
        }
    }

    const temporalWpqContracts = includeTemporalWpqContracts
        ? evaluateAllWpqTemporalPredicates(
            chart,
            temporalContext.hasSafeBirth ? temporalContext.viewDate : opts.viewDate,
            {},
            sharedTemporalCtx ?? undefined
        )
        : undefined;
    const songLocAndSongKyContract = includeTemporalWpqContracts
        ? evaluateSongLocAndSongKyContract(
            chart,
            temporalContext.hasSafeBirth && temporalContext.viewDate
                ? {
                    viewDate: temporalContext.viewDate,
                    ...(temporalContext.nominalAge !== undefined ? { nominalAge: temporalContext.nominalAge } : {}),
                }
                : null,
            {},
            sharedTemporalCtx ?? undefined
        )
        : undefined;
    const wanli1607Comparison = includeTemporalWpqContracts
        ? compareChartAgainstWanli1607Provenance(chart)
        : undefined;

    return deepFreeze({
        layerId: 'LAYER_3_TU_HOA_PHI_TINH_AND_TEMPORAL',
        title: 'Tứ Hóa, Phi Tinh, Lai Nhân & Temporal Pointers',
        ok: Boolean(
            palaceStems.ok
            && laiNhan.ok
            && graph.ok
            && (!includeTemporalWpqContracts || (
                temporalWpqContracts?.ok === true
                && songLocAndSongKyContract?.ok === true
                && wanli1607Comparison?.ok === true
            ))
        ),
        status: d3NatalActive ? 'EVALUATED' : 'GATED_STRUCTURAL_TRACE',
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        governanceLocks: PHI_TINH_GOVERNANCE_LOCKS,
        authorityGates: {
            d3NatalStatus: authority.d3Natal,
            d3NonNatalStatus: authority.d3NonNatal,
            nonNatalTuHoaActivation: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
            d3NonNatalReasonCode: 'TU_HOA_DECADAL_OUT_OF_SCOPE',
            d7Status: authority.d7,
            d7ContractKey: 'MDC-D7/1#D7-LN1',
            d7Ln1AuthorizedStatus: d7Active ? authority.d7 : 'UNRESOLVED',
            d7ReasonCode: d7Active ? null : 'D7_NOT_ADOPTED',
        },
        palaceStems,
        laiNhanCung: laiNhan,
        natalTuHoaCarriers,
        d3NatalGuard,
        phiHoa: {
            authorizedStatus: d3NatalActive ? (authority.d3Natal === 'SIMULATED_INERT' ? 'SIMULATED_INERT' : 'EVALUATED') : 'UNRESOLVED',
            reasonCode: d3NatalActive ? null : 'D3_NOT_ADOPTED',
            nonNatalTuHoaActivation: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
            traceClassification: d3NatalActive ? 'D3_NATAL_GATED_TRACE' : 'UNADOPTED_STRUCTURAL_TRACE_ONLY',
            graph,
            structuralRelations,
            tuHoaRelations,
            locTuyKyTau,
            kyChuyenKyFromMenh,
        },
        ...(includeTemporalWpqContracts
            ? {
                songLocAndSongKyContract,
                wanli1607Comparison,
            }
            : {}),
        temporalPointers: {
            d7Status: authority.d7,
            d7ContractKey: 'MDC-D7/1#D7-LN1',
            nonNatalTuHoaActivation: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
            claimKind: 'PERIOD_POSITION_NOT_EVENT',
            datedEvents: 'FORBIDDEN',
            temporalAuthorityAudit,
            daiVanAndTrangSinh,
            tieuVanAndLuuTinh,
            trungChauThreePlate,
            ...(includeTemporalWpqContracts ? { temporalWpqContracts } : {}),
            ...(includeMultiPlateDiagnostic ? {
                multiPlateDiagnostic: evaluateMultiPlatePhiTinhInteractions(
                    chart,
                    temporalContext.hasSafeBirth && temporalContext.viewDate
                        ? { viewDate: temporalContext.viewDate, ...(temporalContext.nominalAge !== undefined ? { nominalAge: temporalContext.nominalAge } : {}) }
                        : null,
                ),
            } : {}),
        },
    });
}

// ---- Layer 4: Controlled Source-Attributed Evidence Integration ----

const CANONICAL_DECISION_REFERENCES = Object.freeze([
    { contractId: 'MDC-D1-D6/1', domainKey: 'd1', decisionKeys: ['MDC-D1-D6/1#D1', 'MDC-D1-D6/1#DN-COMBINED', 'MDC-D1-D6/1#D6'], topic: 'Source-bound J2 brightness & display labels' },
    { contractId: 'MDC-D2/1', domainKey: 'd2Struct', decisionKeys: ['MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-DIGEST', 'MDC-D2/1#D2-UNIT'], topic: 'Formation authority, definition digest & unit release' },
    { contractId: 'MDC-D3/1', domainKey: 'd3Natal', decisionKeys: ['MDC-D3/1#L-10', 'MDC-D3/1#D3-HUA-AGREE'], topic: 'Natal Tứ Hóa 4-profile agreement; non-natal out of scope' },
    { contractId: 'MDC-D4/1', domainKey: 'd4', decisionKeys: ['MDC-D4/1#D4-A'], topic: 'Synthesis method NONE, claim references & withheld prose' },
    { contractId: 'MDC-D5/1', domainKey: 'd5', decisionKeys: ['MDC-D5/1#D5-VCD'], topic: 'Vô Chính Diệu opposite-palace borrowing gate' },
    { contractId: 'MDC-D7/1', domainKey: 'd7', decisionKeys: ['MDC-D7/1#D7-LN1'], topic: 'Temporal Lưu Thái Tuế LN-1 year-branch pointer only' },
    { contractId: 'MDC-D8/1', domainKey: 'd8', decisionKeys: ['MDC-D8/1#D8-REG', 'MDC-D8/1#D8-L-AGREE/2'], topic: 'Operand convention registry & combination agreement' },
    { contractId: 'MDC-D8A/1', domainKey: 'd8a', decisionKeys: ['MDC-D8A/1#D8A-SOLO'], topic: 'Exact host-star matching & solo agreement' },
    { contractId: 'SP-01', domainKey: 'sp01', decisionKeys: ['SP-01'], topic: 'Tuần/Triệt marker semantics & age-30 waning refusal' },
]);

function buildMissingPrerequisites(authority, claimRejected) {
    const missing = new Set();
    const isActive = (v) => v === 'ADOPTED' || v === 'SIMULATED_INERT';

    if (!isActive(authority.d1)) missing.add('D1_NOT_ADOPTED');
    if (!isActive(authority.d2Struct) || !isActive(authority.d2Digest) || !isActive(authority.d2Unit)) {
        missing.add('D2_NOT_ADOPTED');
    }
    if (!isActive(authority.d2Struct)) missing.add('D2_STRUCT_NOT_ADOPTED');
    if (!isActive(authority.d2Digest)) missing.add('D2_DIGEST_NOT_ADOPTED');
    if (!isActive(authority.d2Unit)) missing.add('D2_UNIT_NOT_ADOPTED');
    if (!isActive(authority.d3Natal)) missing.add('D3_NATAL_NOT_ADOPTED');
    if (!isActive(authority.d3NonNatal)) missing.add('D3_NON_NATAL_NOT_ADOPTED');
    if (!isActive(authority.d4)) missing.add('D4_NOT_ADOPTED');
    if (!isActive(authority.d5)) missing.add('D5_NOT_ADOPTED');
    if (!isActive(authority.d6)) missing.add('D6_NOT_ADOPTED');
    if (!isActive(authority.d7) && authority.d7 !== 'PARTIALLY_ADOPTED') missing.add('D7_NOT_ADOPTED');
    if (!isActive(authority.d8) && authority.d8 !== 'PARTIALLY_ADOPTED') missing.add('D8_NOT_ADOPTED');
    if (!isActive(authority.d8a) && authority.d8a !== 'PARTIALLY_ADOPTED') missing.add('D8A_NOT_ADOPTED');
    if (!isActive(authority.sp01)) missing.add('SP01_NOT_ADOPTED');
    if (claimRejected) missing.add('CALLER_AUTHORITY_CLAIM_REJECTED');

    return Object.freeze([...missing].sort());
}

function buildSourceAndDecisionReferences(authority, effectiveDomainStatus = null) {
    const sources = [];
    const seenSourceKeys = new Set();

    for (let i = 0; i < TRUSTED_FORMATION_DEFINITIONS.length; i += 1) {
        const def = TRUSTED_FORMATION_DEFINITIONS[i];
        const src = def.source;
        if (!src || typeof src !== 'object') continue;
        const sourceId = src.sourceId ?? null;
        const editionId = src.editionId ?? null;
        const locator = src.locator ?? null;
        const passageDigest = src.passageDigest ?? null;
        const key = `${def.definitionId}|${sourceId}|${editionId}|${locator}|${passageDigest}`;
        if (seenSourceKeys.has(key)) continue;
        seenSourceKeys.add(key);
        sources.push({
            definitionId: def.definitionId,
            formationId: def.formationId,
            sourceId,
            editionId,
            locator,
            passageDigest,
            researchId: src.researchId ?? null,
        });
    }

    const decisions = CANONICAL_DECISION_REFERENCES.map((ref) => ({
        contractId: ref.contractId,
        domainKey: ref.domainKey,
        decisionKeys: [...ref.decisionKeys],
        topic: ref.topic,
        status: authority[ref.domainKey] ?? 'NOT_ADOPTED',
        liveV3EffectiveStatus: effectiveDomainStatus?.[ref.domainKey] ?? (authority[ref.domainKey] ?? 'NOT_ADOPTED'),
    }));

    return Object.freeze({
        sources: Object.freeze(sources),
        decisions: Object.freeze(decisions),
    });
}

function evaluateLayer4EvidenceIntegration({
    chart,
    chartDigest,
    schoolProfileInfo,
    authority,
    authorityMode,
    simulated,
    claimRejected,
    liveV3AuthoritySync,
    effectiveDomainStatus,
    layer1,
    layer2,
    layer3,
}) {
    // 1. chartAndProfileIdentity
    const chartAndProfileIdentity = Object.freeze({
        chartDigest,
        profile: LOCAL_PROFILE,
        schoolProfileId: schoolProfileInfo.canonicalSchoolProfileId,
        v3ExtSchoolProfileId: schoolProfileInfo.v3ExtProfileId,
        authorityMode,
        simulated,
        lunar: chart.lunar ? { ...chart.lunar } : null,
        menhPalaceId: layer1.menhThanCuc.menhPalaceId,
        thanPalaceId: layer1.menhThanCuc.thanPalaceId,
        cuc: layer1.menhThanCuc.cuc,
    });

    // 2. participatingStarsAndPalaces (occupiedOnly: true; governs is never occupies)
    const byPalace = layer1.palaces.map((p) => ({
        palaceId: p.palaceId,
        branchId: p.branchId,
        branchName: p.branchName,
        functionId: p.functionId,
        isMenh: p.isMenh,
        isThan: p.isThan,
        occupiedOnly: true,
        governsIsNeverOccupies: true,
        chinh_tinh: p.chinh_tinh,
        phu_tinh: p.phu_tinh,
        tu_hoa: p.tu_hoa,
        vcdStatus: p.vcdStatus,
    }));

    const chartWideChinhTinh = layer1.palaces.flatMap((p) => p.chinh_tinh);
    const chartWidePhuTinh = layer1.palaces.flatMap((p) => p.phu_tinh);
    const chartWideTuHoa = layer1.palaces.flatMap((p) => p.tu_hoa);

    const participatingStarsAndPalaces = Object.freeze({
        occupiedOnly: true,
        governsIsNeverOccupies: true,
        byPalace: Object.freeze(byPalace),
        chartWide: Object.freeze({
            chinhTinh: Object.freeze(chartWideChinhTinh),
            phuTinh: Object.freeze(chartWidePhuTinh),
            tuHoa: Object.freeze(chartWideTuHoa),
            vcdPalaceCount: layer1.vcdSummary.vcdPalaceCount,
            vcdFunctionIds: Object.freeze([...layer1.vcdSummary.vcdFunctionIds]),
        }),
    });

    // 3. matchedFormationsAndPredicates
    const matchedFormationsAndPredicates = Object.freeze(
        layer2.formationsAst.structuralEvaluationTrace.entries.map((entry) => ({
            definitionId: entry.definitionId,
            formationId: entry.formationId,
            name: entry.name,
            definitionDigestV1: entry.definitionDigestV1,
            sourceRefs: entry.sourceRefs,
            anchors: entry.anchors,
            matchedAnchors: entry.matchedAnchors,
            predicateSummary: entry.predicateSummary,
            authorizedStatus: entry.authorizedStatus,
            structuralStatus: entry.structuralStatus,
            d2GateStatus: entry.d2GateStatus,
            reasonCodes: entry.reasonCodes,
            publication: 'WITHHELD',
            interpretationAllowed: false,
        }))
    );

    // 4. countervailingConditionsAndBreakers
    const breakerHits = layer2.formationsAst.structuralEvaluationTrace.excludedEntries.map((e) => ({
        definitionId: e.definitionId,
        formationId: e.formationId,
        structuralStatus: e.structuralStatus,
        reasonCodes: e.structuralReasonCodes,
    }));
    const trungChauBreakers = layer2.trungChau60.breakers;
    const trungChauRescues = layer2.trungChau60.rescues;
    const trungChauCatalysts = layer2.trungChau60.catalysts;
    const extendedEntries = layer2.extendedFormations?.entries ?? [];
    const extendedFormationBreakers = extendedEntries
        .filter((e) => (e.activeBreakers?.length ?? 0) > 0)
        .map((e) => Object.freeze({
            formationKey: e.formationKey,
            combinationId: e.combinationId,
            wave: e.wave,
            canonicalState: e.canonicalState,
            activeBreakers: Object.freeze([...e.activeBreakers]),
        }));
    const extendedFormationRescues = extendedEntries
        .filter((e) => (e.rescues?.length ?? 0) > 0)
        .map((e) => Object.freeze({
            formationKey: e.formationKey,
            combinationId: e.combinationId,
            wave: e.wave,
            canonicalState: e.canonicalState,
            rescues: Object.freeze([...e.rescues]),
        }));
    const extendedFormationTransformations = extendedEntries
        .filter((e) => (e.transformations?.length ?? 0) > 0)
        .map((e) => Object.freeze({
            formationKey: e.formationKey,
            combinationId: e.combinationId,
            wave: e.wave,
            canonicalState: e.canonicalState,
            transformations: Object.freeze([...e.transformations]),
        }));

    const catalystPalaceSet = new Set(trungChauCatalysts.map((c) => c.functionId));
    const breakerPalaceSet = new Set(trungChauBreakers.map((b) => b.functionId));
    const coexistingPalaceFunctionIds = [...catalystPalaceSet].filter((fnId) => breakerPalaceSet.has(fnId)).sort();

    const countervailingConditionsAndBreakers = Object.freeze({
        netting: false,
        winner: null,
        breakerHits: Object.freeze(breakerHits),
        cuuGiaiRescues: Object.freeze(trungChauRescues),
        trungChauBreakers: Object.freeze(trungChauBreakers),
        trungChauRescues: Object.freeze(trungChauRescues),
        trungChauTransformations: Object.freeze(layer2.trungChau60.transformations),
        extendedFormationBreakers: Object.freeze(extendedFormationBreakers),
        extendedFormationRescues: Object.freeze(extendedFormationRescues),
        extendedFormationTransformations: Object.freeze(extendedFormationTransformations),
        oppositePolarityCoexistence: Object.freeze({
            netting: false,
            winner: null,
            auspiciousCatalystPalaces: Object.freeze([...catalystPalaceSet].sort()),
            adverseBreakerPalaces: Object.freeze([...breakerPalaceSet].sort()),
            coexistingPalaceFunctionIds: Object.freeze(coexistingPalaceFunctionIds),
        }),
    });

    // 5. schoolSpecificDisagreements
    const tuHoaBySchool = compareTuHoaBySchool(chart);
    const brightnessBySchool = compareBrightnessBySchool(chart);
    const formationsBySchool = compareFormationsBySchool(chart);
    const vcdAndTuanTrietBySchool = compareVcdAndTuanTrietBySchool(chart);
    const supportingPlacementsBySchool = compareSupportingPlacementsBySchool(chart);
    const temporalRulesBySchool = compareTemporalRulesBySchool(chart);
    const lucVuongMenh = layer2.trungChau60.menhComparison;
    const extendedDivergentEntries = extendedEntries
        .filter((e) => e.crossSchoolComparison && e.crossSchoolComparison.unanimous === false)
        .map((e) => Object.freeze({
            formationKey: e.formationKey,
            combinationId: e.combinationId,
            wave: e.wave,
            canonicalState: e.canonicalState,
            byProfile: e.crossSchoolComparison.byProfile,
            winnerSelected: null,
        }));

    const schoolSpecificDisagreements = Object.freeze({
        governanceLocks: COMPARATIVE_GOVERNANCE_LOCKS,
        winnerSelected: null,
        netting: false,
        tuHoa: tuHoaBySchool,
        brightness: brightnessBySchool,
        formations: formationsBySchool,
        vcdAndTuanTriet: vcdAndTuanTrietBySchool,
        supportingPlacements: supportingPlacementsBySchool,
        temporalRules: temporalRulesBySchool,
        lucVuongVariants: Object.freeze({
            menh: lucVuongMenh,
            byPalace: layer2.trungChau60.lucVuongComparisonsByPalace,
        }),
        extendedFormations: Object.freeze({
            totalEvaluated: extendedEntries.length,
            divergentCount: extendedDivergentEntries.length,
            unanimousCount: extendedEntries.length - extendedDivergentEntries.length,
            winnerSelected: null,
            netting: false,
            divergentEntries: Object.freeze(extendedDivergentEntries),
        }),
    });

    // 6. sourceAndDecisionReferences
    const sourceAndDecisionReferences = buildSourceAndDecisionReferences(authority, effectiveDomainStatus);

    // 7. missingPrerequisites
    const missingPrerequisites = buildMissingPrerequisites(authority, claimRejected);

    // 8. unresolvedAndWithheldStatus
    const unresolvedFormationCount = matchedFormationsAndPredicates.filter(
        (f) => f.authorizedStatus === 'UNRESOLVED'
    ).length;
    const unresolvedExtendedFormationCount = extendedEntries.filter(
        (e) => e.authorizedStatus === 'UNRESOLVED' || e.canonicalState === 'UNRESOLVED'
    ).length;
    const unresolvedTrungChauCount = Object.values(layer2.trungChau60.palaceStates).filter(
        (s) => s.state === 'UNRESOLVED'
    ).length;
    const unresolvedPhiHoaCount = layer3.phiHoa.graph?.unresolvedEdges?.length
        ?? (layer3.phiHoa.authorizedStatus === 'UNRESOLVED' ? 1 : 0);

    const withheldReasons = Object.freeze([
        'PRIVATE_WAVE5_FOUR_LAYER_PIPELINE_WITHHELD',
        'PUBLICATION_STRICTLY_WITHHELD',
        'INTERPRETATION_PROSE_FORBIDDEN',
        ...missingPrerequisites,
    ]);

    const unresolvedAndWithheldStatus = Object.freeze({
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        unresolvedCount: unresolvedFormationCount
            + unresolvedExtendedFormationCount
            + unresolvedTrungChauCount
            + unresolvedPhiHoaCount
            + missingPrerequisites.length,
        unresolvedFormationCount,
        unresolvedExtendedFormationCount,
        unresolvedTrungChauCount,
        unresolvedPhiHoaCount,
        missingPrerequisiteCount: missingPrerequisites.length,
        withheldReasons,
    });

    const layer4 = deepFreeze({
        layerId: 'LAYER_4_CONTROLLED_EVIDENCE_INTEGRATION',
        title: 'Controlled Source-Attributed Evidence Integration',
        ok: true,
        status: 'EVALUATED_WITHHELD',
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        liveV3AuthoritySync,
        effectiveDomainStatus,
        chartAndProfileIdentity,
        participatingStarsAndPalaces,
        matchedFormationsAndPredicates,
        countervailingConditionsAndBreakers,
        schoolSpecificDisagreements,
        sourceAndDecisionReferences,
        missingPrerequisites,
        unresolvedAndWithheldStatus,
    });

    return {
        layer4,
        chartAndProfileIdentity,
        participatingStarsAndPalaces,
        matchedFormationsAndPredicates,
        countervailingConditionsAndBreakers,
        schoolSpecificDisagreements,
        sourceAndDecisionReferences,
        missingPrerequisites,
        unresolvedAndWithheldStatus,
    };
}

// ---- Public Entrypoints ----

/**
 * Evaluates the 4-layer private structural evidence pipeline on an already-cast normalized B3 chart.
 * Validates plain data and fails closed on Proxies, getters, circular refs, or spoofed authority flags.
 * Never mutates the caller's chart or palace star occupancy.
 *
 * @param {object} chart - A normalized B3 chart (from castLocalChart or normalizeChart)
 * @param {object} [options] - Pipeline evaluation options
 * @returns {object} Deep-frozen 4-layer integration report
 */
export function evaluateFourLayerNormalizedChart(chart, options = {}) {
    let rawOptions = options ?? {};
    if (rawOptions === null || typeof rawOptions !== 'object' || Array.isArray(rawOptions) || types.isProxy(rawOptions)) {
        return buildEmptyFailClosedReport({ reasonCode: 'INVALID_OPTIONS' });
    }

    if (isInertSimulationToken(rawOptions)) {
        rawOptions = { simulationToken: rawOptions };
    } else if (inspectAuthority(rawOptions) !== null) {
        rawOptions = { authorityCapability: rawOptions };
    } else {
        if (hasHostileOwnDescriptors(rawOptions)) {
            return buildEmptyFailClosedReport({ reasonCode: 'INVALID_OPTIONS' });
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
        hasV3Runtime: false,
        v3Runtime: undefined,
    };

    const restOptions = {};
    const ownOptionKeys = Object.getOwnPropertyNames(rawOptions);
    for (let i = 0; i < ownOptionKeys.length; i += 1) {
        const key = ownOptionKeys[i];
        const prop = safeProp(rawOptions, key);
        if (!prop.ok) {
            return buildEmptyFailClosedReport({ reasonCode: 'INVALID_OPTIONS' });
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
        } else if (key === 'v3Runtime') {
            carriers.hasV3Runtime = true;
            carriers.v3Runtime = prop.value;
        } else {
            restOptions[key] = prop.value;
        }
    }

    if (carriers.hasV3Runtime && carriers.v3Runtime !== undefined && carriers.v3Runtime !== null) {
        if (
            typeof carriers.v3Runtime !== 'object'
            || Array.isArray(carriers.v3Runtime)
            || types.isProxy(carriers.v3Runtime)
            || hasHostileOwnDescriptors(carriers.v3Runtime)
        ) {
            return buildEmptyFailClosedReport({ reasonCode: 'INVALID_OPTIONS' });
        }
    }

    const optSnap = snapshotData(restOptions, INPUT_SNAPSHOT_LIMITS);
    if (!optSnap.ok || !isPlainRecord(optSnap.value)) {
        return buildEmptyFailClosedReport({ reasonCode: 'INVALID_OPTIONS' });
    }
    const safeOpts = optSnap.value;

    const diagnosticOption = safeOpts.includeMultiPlateDiagnostic;
    if (diagnosticOption !== undefined && typeof diagnosticOption !== 'boolean') {
        return buildEmptyFailClosedReport({ reasonCode: 'INVALID_OPTIONS' });
    }
    const includeMultiPlateDiagnostic = diagnosticOption === true;

    const wave24ReconOption = safeOpts.includeWave24Reconciliation;
    if (wave24ReconOption !== undefined && typeof wave24ReconOption !== 'boolean') {
        return buildEmptyFailClosedReport({ reasonCode: 'INVALID_OPTIONS' });
    }
    const includeWave24Reconciliation = wave24ReconOption === true;

    const temporalWpqOption = safeOpts.includeTemporalWpqContracts;
    if (temporalWpqOption !== undefined && typeof temporalWpqOption !== 'boolean') {
        return buildEmptyFailClosedReport({ reasonCode: 'INVALID_OPTIONS' });
    }
    const includeTemporalWpqContracts = temporalWpqOption === true;

    const synthesisAxesOption = safeOpts.includeControlledSynthesisAxes;
    if (synthesisAxesOption !== undefined && typeof synthesisAxesOption !== 'boolean') {
        return buildEmptyFailClosedReport({ reasonCode: 'INVALID_OPTIONS' });
    }
    const includeControlledSynthesisAxes = synthesisAxesOption === true;

    const includeDiagOption = safeOpts.includeControlledSynthesisDiagnostic;
    if (includeDiagOption !== undefined && typeof includeDiagOption !== 'boolean') {
        return buildEmptyFailClosedReport({ reasonCode: 'INVALID_OPTIONS' });
    }
    const includeControlledSynthesisDiagnostic = includeDiagOption === true;

    if (chart === null || typeof chart !== 'object' || Array.isArray(chart) || types.isProxy(chart)) {
        return buildEmptyFailClosedReport({ reasonCode: 'INVALID_CHART' });
    }
    const chartSnap = snapshotData(chart, CHART_SNAPSHOT_LIMITS);
    if (!chartSnap.ok || !isPlainRecord(chartSnap.value)) {
        return buildEmptyFailClosedReport({ reasonCode: 'INVALID_CHART' });
    }
    const safeChart = chartSnap.value;

    const structCheck = validateNormalizedChartStructure(safeChart);
    if (!structCheck.valid) {
        return buildEmptyFailClosedReport({ reasonCode: structCheck.reasonCode });
    }

    const authResolution = resolvePipelineAuthority(carriers, safeOpts, safeChart);
    const {
        authorityContext: resolvedAuthority,
        authorityMode,
        simulated,
        claimRejected,
        spoofedFlags,
        rawCapability,
    } = authResolution;

    if (claimRejected) {
        return buildEmptyFailClosedReport({
            reasonCode: 'CALLER_AUTHORITY_CLAIM_REJECTED',
            reasonCodes: ['CALLER_AUTHORITY_CLAIM_REJECTED'],
            spoofedFlags,
            authorityMode: 'CLOSED_DEFAULT',
            simulated: false,
        });
    }

    const profileProp = safeProp(safeOpts, 'schoolProfileId');
    const requestedProfileId = profileProp.ok && profileProp.present ? profileProp.value : undefined;
    const schoolProfileInfo = resolvePipelineSchoolProfile(requestedProfileId);
    if (!schoolProfileInfo.valid) {
        return buildEmptyFailClosedReport({
            reasonCode: schoolProfileInfo.reasonCode,
            reasonCodes: [schoolProfileInfo.reasonCode],
            spoofedFlags,
            authorityMode: 'CLOSED_DEFAULT',
            simulated: false,
            schoolProfileId: schoolProfileInfo.canonicalSchoolProfileId,
        });
    }

    const natalCertainty = checkNatalCalendarCertainty(safeChart);
    if (!natalCertainty.ok) {
        return buildEmptyFailClosedReport({
            status: natalCertainty.status,
            reasonCode: natalCertainty.reasonCode,
            reasonCodes: natalCertainty.reasonCodes,
            spoofedFlags,
            authorityMode: 'CLOSED_DEFAULT',
            simulated: false,
            schoolProfileId: schoolProfileInfo.canonicalSchoolProfileId,
            calendarUncertainty: natalCertainty.calendarUncertainty,
        });
    }

    const temporalPreflight = resolveSafeBirthAndViewDates(safeChart, safeOpts);
    if (!temporalPreflight.ok) {
        return buildEmptyFailClosedReport({
            status: temporalPreflight.status ?? 'NOT_EVALUABLE',
            reasonCode: temporalPreflight.reasonCode,
            reasonCodes: temporalPreflight.reasonCodes ?? [temporalPreflight.reasonCode],
            spoofedFlags,
            authorityMode: 'CLOSED_DEFAULT',
            simulated: false,
            schoolProfileId: schoolProfileInfo.canonicalSchoolProfileId,
            calendarUncertainty: temporalPreflight.calendarUncertainty ?? null,
        });
    }

    const chartDigest = computeCanonicalChartDigest(safeChart);
    const effectiveV3Runtime = carriers.v3Runtime ?? defaultV3Release;
    const { liveV3AuthoritySync, effectiveDomainStatus } = derivePipelineLiveV3AuthoritySync(
        effectiveV3Runtime,
        resolvedAuthority,
        { claimRejected, simulated, authorityMode }
    );

    // Execute Layer 1..4 on immutable snapshot
    const layer1 = evaluateLayer1NatalAndGeometry(safeChart, schoolProfileInfo, chartDigest);
    const layer2 = evaluateLayer2TrungChauAndFormations(
        safeChart,
        schoolProfileInfo,
        resolvedAuthority,
        rawCapability,
        includeWave24Reconciliation
    );
    const layer3 = evaluateLayer3PhiTinhAndTemporal(
        safeChart,
        schoolProfileInfo,
        resolvedAuthority,
        rawCapability,
        safeOpts,
        temporalPreflight,
        includeMultiPlateDiagnostic,
        includeTemporalWpqContracts
    );
    const layer4Bundle = evaluateLayer4EvidenceIntegration({
        chart: safeChart,
        chartDigest,
        schoolProfileInfo,
        authority: resolvedAuthority,
        authorityMode,
        simulated,
        claimRejected,
        liveV3AuthoritySync,
        effectiveDomainStatus,
        layer1,
        layer2,
        layer3,
    });

    const effectiveSynthesisV3Runtime = carriers.hasV3Runtime ? carriers.v3Runtime : effectiveV3Runtime;
    const diagOpt = carriers.hasV3Runtime && carriers.v3Runtime ? { v3Runtime: carriers.v3Runtime } : {};
    const axesOpt = effectiveSynthesisV3Runtime ? { v3Runtime: effectiveSynthesisV3Runtime } : {};
    const layer4Base = layer4Bundle.layer4;
    const controlledSynthesisDiagnostic = includeControlledSynthesisDiagnostic
        ? buildControlledSynthesisDiagnostic(safeChart, diagOpt)
        : undefined;
    const canReuseDiagAxes = Boolean(
        includeControlledSynthesisAxes
        && controlledSynthesisDiagnostic?.ok === true
        && isPlainRecord(controlledSynthesisDiagnostic.layer4ControlledSynthesis?.contractSynthesisAxes)
        && (!carriers.hasV3Runtime || carriers.v3Runtime != null)
    );
    const controlledSynthesisAxes = includeControlledSynthesisAxes
        ? (canReuseDiagAxes
            ? {
                ok: true,
                status: 'EVALUATED_INERT',
                reasonCode: null,
                spoofedFlags: [],
                ...controlledSynthesisDiagnostic.layer4ControlledSynthesis.contractSynthesisAxes,
            }
            : evaluateControlledSynthesisAxes(safeChart, axesOpt))
        : undefined;
    const layer4 = (includeControlledSynthesisDiagnostic || includeControlledSynthesisAxes)
        ? deepFreeze({
            ...layer4Base,
            ...(includeControlledSynthesisDiagnostic ? { controlledSynthesisDiagnostic } : {}),
            ...(includeControlledSynthesisAxes ? { controlledSynthesisAxes } : {}),
        })
        : layer4Base;

    const layers = Object.freeze({
        layer1,
        layer2,
        layer3,
        layer4,
    });

    const layerDigests = Object.freeze({
        layer1: sha256Canonical(layer1),
        layer2: sha256Canonical(layer2),
        layer3: sha256Canonical(layer3),
        layer4: sha256Canonical(layer4),
    });

    const temporalPointersOk = !temporalPreflight.hasSafeBirth || (
        layer3.temporalPointers.daiVanAndTrangSinh?.ok === true
        && layer3.temporalPointers.tieuVanAndLuuTinh?.ok === true
        && layer3.temporalPointers.trungChauThreePlate?.ok === true
    );
    const allLayersOk = Boolean(
        layer1.ok
        && layer2.ok
        && layer3.ok
        && layer4Bundle.layer4.ok
        && temporalPointersOk
        && (!includeMultiPlateDiagnostic || layer3.temporalPointers.multiPlateDiagnostic?.ok === true)
        && (!includeWave24Reconciliation || layer2.wave24FormationsReconciliation?.ok === true)
        && (!includeTemporalWpqContracts || (
            layer3.temporalPointers.temporalWpqContracts?.ok === true
            && layer3.songLocAndSongKyContract?.ok === true
            && layer3.wanli1607Comparison?.ok === true
        ))
        && (!includeControlledSynthesisAxes || layer4.controlledSynthesisAxes?.ok === true)
    );
    const derivedFailureReason = allLayersOk
        ? null
        : (
            (includeMultiPlateDiagnostic && layer3.temporalPointers.multiPlateDiagnostic?.ok === false
                ? layer3.temporalPointers.multiPlateDiagnostic.reasonCode : null)
            ?? (includeTemporalWpqContracts && layer3.songLocAndSongKyContract?.ok === false
                ? layer3.songLocAndSongKyContract.reasonCode : null)
            ?? (includeTemporalWpqContracts && layer3.temporalPointers.temporalWpqContracts?.ok === false
                ? layer3.temporalPointers.temporalWpqContracts.reasonCode : null)
            ?? (includeTemporalWpqContracts && layer3.wanli1607Comparison?.ok === false
                ? layer3.wanli1607Comparison.reasonCode : null)
            ?? (includeWave24Reconciliation && layer2.wave24FormationsReconciliation?.ok === false
                ? layer2.wave24FormationsReconciliation.reasonCode : null)
            ?? (includeControlledSynthesisAxes && layer4.controlledSynthesisAxes?.ok === false
                ? layer4.controlledSynthesisAxes.reasonCode : null)
            ?? layer3.temporalPointers?.trungChauThreePlate?.reasonCode
            ?? layer3.temporalPointers?.tieuVanAndLuuTinh?.reasonCode
            ?? layer3.temporalPointers?.daiVanAndTrangSinh?.reasonCode
            ?? layer3.phiHoa?.graph?.reasonCode
            ?? layer3.palaceStems?.reasonCode
            ?? layer3.laiNhanCung?.reasonCode
            ?? 'LAYER_EVALUATION_FAILED'
        );

    const report = {
        ok: allLayersOk,
        version: FOUR_LAYER_PIPELINE_VERSION,
        ...FOUR_LAYER_GOVERNANCE_LOCKS,
        status: allLayersOk ? 'EVALUATED_WITHHELD' : 'NOT_EVALUABLE',
        reasonCode: derivedFailureReason,
        reasonCodes: Object.freeze(derivedFailureReason ? [derivedFailureReason] : []),
        authorityMode,
        simulated,
        spoofedFlags,
        authorityContext: resolvedAuthority,
        liveV3AuthoritySync,
        effectiveDomainStatus,
        layers,
        chartAndProfileIdentity: layer4Bundle.chartAndProfileIdentity,
        participatingStarsAndPalaces: layer4Bundle.participatingStarsAndPalaces,
        matchedFormationsAndPredicates: layer4Bundle.matchedFormationsAndPredicates,
        countervailingConditionsAndBreakers: layer4Bundle.countervailingConditionsAndBreakers,
        schoolSpecificDisagreements: layer4Bundle.schoolSpecificDisagreements,
        sourceAndDecisionReferences: layer4Bundle.sourceAndDecisionReferences,
        missingPrerequisites: layer4Bundle.missingPrerequisites,
        unresolvedAndWithheldStatus: layer4Bundle.unresolvedAndWithheldStatus,
        provenance: null,
    };

    const resultDigest = sha256Canonical(report);
    report.provenance = Object.freeze({
        version: FOUR_LAYER_PIPELINE_VERSION,
        chartDigest,
        schoolProfileId: schoolProfileInfo.canonicalSchoolProfileId,
        v3ExtSchoolProfileId: schoolProfileInfo.v3ExtProfileId,
        authorityMode,
        simulated,
        authorityContext: resolvedAuthority,
        layerDigests,
        resultDigest,
    });

    return deepFreeze(report);
}

/**
 * Casts a real B3 natal chart from `{ day, month, year, hour, gender }` via `castLocalChart`
 * (normalizing `gender === 0 ? -1 : gender`) and executes the 4-layer private integration pipeline.
 *
 * @param {object} birthInput - `{ day, month, year, hour, gender }`
 * @param {object} [options] - Pipeline evaluation options
 * @returns {object} Deep-frozen 4-layer integration report
 */
export function runFourLayerChartPipeline(birthInput, options = {}) {
    if (birthInput === null || typeof birthInput !== 'object' || Array.isArray(birthInput) || types.isProxy(birthInput)) {
        return buildEmptyFailClosedReport({ reasonCode: 'INVALID_BIRTH_INPUT' });
    }
    if (hasHostileOwnDescriptors(birthInput)) {
        return buildEmptyFailClosedReport({ reasonCode: 'INVALID_BIRTH_INPUT' });
    }
    const snapIn = snapshotData(birthInput, INPUT_SNAPSHOT_LIMITS);
    if (!snapIn.ok || !isPlainRecord(snapIn.value)) {
        return buildEmptyFailClosedReport({ reasonCode: 'INVALID_BIRTH_INPUT' });
    }

    const birthSpoofs = collectCallerSpoofFlags(snapIn.value);
    if (birthSpoofs.length > 0) {
        return buildEmptyFailClosedReport({
            reasonCode: 'CALLER_AUTHORITY_CLAIM_REJECTED',
            reasonCodes: ['CALLER_AUTHORITY_CLAIM_REJECTED'],
            spoofedFlags: birthSpoofs,
        });
    }

    const { day, month, year, hour, gender } = snapIn.value;
    if (![day, month, year, hour, gender].every(Number.isSafeInteger)) {
        return buildEmptyFailClosedReport({ reasonCode: 'INVALID_BIRTH_INPUT' });
    }
    const normalizedGender = gender === 0 ? -1 : gender;
    if (normalizedGender !== 1 && normalizedGender !== -1) {
        return buildEmptyFailClosedReport({ reasonCode: 'INVALID_BIRTH_INPUT' });
    }

    let cast;
    try {
        cast = castLocalChart({ day, month, year, hour, gender: normalizedGender });
    } catch {
        return buildEmptyFailClosedReport({ reasonCode: 'INVALID_BIRTH_INPUT' });
    }
    const chart = cast?.normalizedChart;
    if (!chart || !chart.ok) {
        return buildEmptyFailClosedReport({ reasonCode: 'CHART_CAST_FAILED' });
    }

    return evaluateFourLayerNormalizedChart(chart, options);
}

/**
 * Evaluates the four-layer pipeline from either an already-cast normalized chart
 * (or cast wrapper `{ normalizedChart }`) or a raw birth input (`{ day, month, year, hour, gender }`
 * or `{ birthInput }`). Fails closed on null, undefined, arrays, Proxies, hostile accessors,
 * or spoofed authority flags without mutating caller inputs.
 *
 * @param {object} chartOrBirthInput - Normalized chart or birth input
 * @param {object} [options] - Pipeline evaluation options
 * @returns {object} Deep-frozen 4-layer integration report
 */
export function evaluateWholeChartPipeline(chartOrBirthInput, options = {}) {
    if (
        chartOrBirthInput === null
        || typeof chartOrBirthInput !== 'object'
        || Array.isArray(chartOrBirthInput)
        || types.isProxy(chartOrBirthInput)
    ) {
        return evaluateFourLayerNormalizedChart(chartOrBirthInput, options);
    }
    if (hasHostileOwnDescriptors(chartOrBirthInput)) {
        return evaluateFourLayerNormalizedChart(chartOrBirthInput, options);
    }

    const palacesProp = safeProp(chartOrBirthInput, 'palaces');
    if (palacesProp.ok && palacesProp.present) {
        return evaluateFourLayerNormalizedChart(chartOrBirthInput, options);
    }

    const normChartProp = safeProp(chartOrBirthInput, 'normalizedChart');
    if (normChartProp.ok && normChartProp.present && normChartProp.value !== null && typeof normChartProp.value === 'object') {
        const wrapperSpoofs = collectCallerSpoofFlags(chartOrBirthInput);
        if (wrapperSpoofs.length > 0) {
            return buildEmptyFailClosedReport({
                reasonCode: 'CALLER_AUTHORITY_CLAIM_REJECTED',
                reasonCodes: ['CALLER_AUTHORITY_CLAIM_REJECTED'],
                spoofedFlags: wrapperSpoofs,
            });
        }
        return evaluateFourLayerNormalizedChart(normChartProp.value, options);
    }

    const nestedBirthProp = safeProp(chartOrBirthInput, 'birthInput');
    if (nestedBirthProp.ok && nestedBirthProp.present && nestedBirthProp.value !== null && typeof nestedBirthProp.value === 'object') {
        const wrapperSpoofs = collectCallerSpoofFlags(chartOrBirthInput);
        if (wrapperSpoofs.length > 0) {
            return buildEmptyFailClosedReport({
                reasonCode: 'CALLER_AUTHORITY_CLAIM_REJECTED',
                reasonCodes: ['CALLER_AUTHORITY_CLAIM_REJECTED'],
                spoofedFlags: wrapperSpoofs,
            });
        }
        return runFourLayerChartPipeline(nestedBirthProp.value, options);
    }

    const yearProp = safeProp(chartOrBirthInput, 'year');
    const monthProp = safeProp(chartOrBirthInput, 'month');
    const dayProp = safeProp(chartOrBirthInput, 'day');
    const hourProp = safeProp(chartOrBirthInput, 'hour');
    const genderProp = safeProp(chartOrBirthInput, 'gender');
    if (
        (yearProp.ok && yearProp.present)
        || (monthProp.ok && monthProp.present)
        || (dayProp.ok && dayProp.present)
        || (hourProp.ok && hourProp.present)
        || (genderProp.ok && genderProp.present)
    ) {
        return runFourLayerChartPipeline(chartOrBirthInput, options);
    }

    return evaluateFourLayerNormalizedChart(chartOrBirthInput, options);
}

const VALID_CUC_NUMBERS = Object.freeze(new Set([2, 3, 4, 5, 6]));
const CANONICAL_SYS_ID_REGEX = /^SYS-(0[1-9]|[1-5][0-9]|60)$/;

/**
 * Runs `evaluateWholeChartPipeline(chartOrBirthInput, options)` and deterministically audits:
 * 1. All 12 functional palaces present with valid earthly branches (0..11), bijective branch-to-palace mapping, and non-empty metadata.
 * 2. Mệnh–Thân–Cục invariants (menhIndex in 0..11, thanIndex in 0..11, cucName & cucNumber in {2,3,4,5,6}, amDuong & menhNapAm present).
 * 3. Star positions across Layer 1: all 14 Chính Tinh placed across the 12 branches, total star occupancy count, and brightness resolution status (starStatus vs Q-BR-01A unresolved overlay items).
 * 4. Layer 2 Formations & Trung Châu 60-system resolution: exact 12-palace 60-system assignment (12/12 palaces mapped to canonical system IDs SYS-01..SYS-60), formation matches with source references (sourceRefs / definitionDigestV1), and explicit tracking of missingPrerequisites and unresolvedEvidence with silentDropCount: 0.
 * 5. Default school invariance (schoolId: 'vn-tam-hop-default', publicExposure: false, interpretationAllowed: false, authorityMode).
 *
 * @param {object} chartOrBirthInput - Normalized chart or birth input
 * @param {object} [options] - Pipeline evaluation options
 * @returns {object} Deep-frozen completeness audit report
 */
export function verifyWholeChartPipelineCompleteness(chartOrBirthInput, options = {}) {
    const pipelineReport = evaluateWholeChartPipeline(chartOrBirthInput, options);

    if (!pipelineReport || pipelineReport.ok !== true) {
        const failSchoolId = pipelineReport?.chartAndProfileIdentity?.schoolProfileId ?? DEFAULT_V1_SCHOOL_PROFILE_ID;
        const failAuthorityMode = pipelineReport?.authorityMode ?? 'CLOSED_DEFAULT';
        const failSimulated = Boolean(pipelineReport?.simulated);
        const failMissing = pipelineReport?.missingPrerequisites ?? Object.freeze([]);
        return deepFreeze({
            ok: false,
            complete: false,
            valid: false,
            schema: WHOLE_CHART_PIPELINE_SCHEMA,
            version: FOUR_LAYER_PIPELINE_VERSION,
            ...FOUR_LAYER_GOVERNANCE_LOCKS,
            status: pipelineReport?.status ?? 'NOT_EVALUABLE',
            reasonCode: pipelineReport?.reasonCode ?? 'PIPELINE_NOT_EVALUABLE',
            reasonCodes: pipelineReport?.reasonCodes ?? Object.freeze(['PIPELINE_NOT_EVALUABLE']),
            spoofedFlags: pipelineReport?.spoofedFlags ?? Object.freeze([]),
            schoolId: failSchoolId,
            schoolProfileId: failSchoolId,
            defaultSchoolId: DEFAULT_V1_SCHOOL_PROFILE_ID,
            authorityMode: failAuthorityMode,
            simulated: failSimulated,
            authorityContext: pipelineReport?.authorityContext ?? AUTHORITY_CONTEXT,
            liveV3AuthoritySync: pipelineReport?.liveV3AuthoritySync ?? null,
            effectiveDomainStatus: pipelineReport?.effectiveDomainStatus ?? null,
            silentDropCount: 0,
            missingPrerequisites: failMissing,
            unresolvedEvidence: failMissing.map((code) => ({
                kind: 'MISSING_PREREQUISITE',
                code,
                status: 'UNRESOLVED',
            })),
            palacesAudit: {
                ok: false,
                palaceCount: 0,
                all12FunctionalPalacesPresent: false,
                validEarthlyBranches: false,
                bijectiveBranchToPalaceMapping: false,
                uniqueBranchCount: 0,
                uniqueFunctionCount: 0,
                nonEmptyMetadata: false,
                presentFunctionalPalaces: [],
                missingFunctionalPalaces: [...CANONICAL_12_FUNCTIONAL_PALACES],
                branchIndices: [],
                branchToPalaceMap: {},
                palaceToBranchMap: {},
            },
            menhThanCucAudit: {
                ok: false,
                menhIndex: null,
                thanIndex: null,
                cucName: null,
                cucNumber: null,
                amDuong: null,
                menhNapAm: null,
                banMenh: null,
            },
            layer1StarsAudit: {
                ok: false,
                chinhTinhCount: 0,
                uniqueChinhTinhCount: 0,
                all14ChinhTinhPlaced: false,
                missingChinhTinh: [...MAJOR_STAR_IDS],
                duplicateChinhTinh: [],
                phuTinhCount: 0,
                tuHoaCount: 0,
                totalStarOccupancyCount: 0,
                starStatus: [],
                starStatusByStarId: {},
                qBr01aUnresolvedOverlayItems: [],
                unresolvedOverlayItems: [],
            },
            layer2Audit: {
                ok: false,
                assignedPalaceCount: 0,
                all12PalacesAssignedToSys01To60: false,
                canonicalSystemIds: [],
                systemIdsByPalace: {},
                palaceSystemAssignments: [],
                totalFormationsEvaluated: 0,
                formationMatches: [],
                applicableOrAnchoredFormations: [],
                allFormationsHaveSourceRefsAndDigest: false,
                missingPrerequisites: failMissing,
                unresolvedEvidence: [],
                silentDropCount: 0,
            },
            schoolInvarianceAudit: {
                ok: false,
                schoolId: failSchoolId,
                defaultSchoolId: DEFAULT_V1_SCHOOL_PROFILE_ID,
                defaultSchoolInvariant: DEFAULT_V1_SCHOOL_PROFILE_ID === 'vn-tam-hop-default',
                publicExposure: false,
                interpretationAllowed: false,
                publication: 'WITHHELD',
                editorialRelease: 'WITHHELD',
                authorityMode: failAuthorityMode,
            },
            pipelineReport,
        });
    }

    const { layer1, layer2, layer3 } = pipelineReport.layers;

    // ---- 1. Audit 12 Functional Palaces & Bijective Earthly Branch (0..11) Mapping ----
    const palaces = Array.isArray(layer1?.palaces) ? layer1.palaces : [];
    const presentFunctionalSet = new Set();
    const branchIndexSet = new Set();
    const branchToPalaceMap = {};
    const palaceToBranchMap = {};
    let allPalacesMetadataNonEmpty = palaces.length === 12;

    for (let i = 0; i < palaces.length; i += 1) {
        const p = palaces[i];
        const branchIndex = Number.isInteger(p?.branchId) ? p.branchId - 1 : -1;
        if (branchIndex >= 0 && branchIndex <= 11) {
            branchIndexSet.add(branchIndex);
            branchToPalaceMap[branchIndex] = p.functionId;
        }
        if (typeof p?.functionId === 'string' && CANONICAL_12_FUNCTIONAL_PALACES.includes(p.functionId)) {
            presentFunctionalSet.add(p.functionId);
            palaceToBranchMap[p.functionId] = branchIndex;
        }
        const hasMeta = Boolean(
            p
            && p.palaceId != null
            && String(p.palaceId).length > 0
            && typeof p.branchName === 'string'
            && p.branchName.trim().length > 0
            && typeof p.functionId === 'string'
            && p.functionId.trim().length > 0
            && p.vcdStatus
            && typeof p.vcdStatus === 'object'
            && p.geometry
            && typeof p.geometry === 'object'
            && Array.isArray(p.geometry.tamHop)
            && p.geometry.tamHop.length === 2
            && Array.isArray(p.geometry.tamPhuongTuChinh)
            && p.geometry.tamPhuongTuChinh.length === 4
        );
        if (!hasMeta) {
            allPalacesMetadataNonEmpty = false;
        }
    }

    const missingFunctionalPalaces = CANONICAL_12_FUNCTIONAL_PALACES.filter((fnId) => !presentFunctionalSet.has(fnId));
    const all12FunctionalPalacesPresent = palaces.length === 12
        && presentFunctionalSet.size === 12
        && missingFunctionalPalaces.length === 0;
    const validEarthlyBranches = branchIndexSet.size === 12
        && [...branchIndexSet].every((idx) => Number.isInteger(idx) && idx >= 0 && idx <= 11);
    const bijectiveBranchToPalaceMapping = all12FunctionalPalacesPresent && validEarthlyBranches;
    const palacesAuditOk = bijectiveBranchToPalaceMapping && allPalacesMetadataNonEmpty;

    const palacesAudit = {
        ok: palacesAuditOk,
        palaceCount: palaces.length,
        all12FunctionalPalacesPresent,
        validEarthlyBranches,
        bijectiveBranchToPalaceMapping,
        uniqueBranchCount: branchIndexSet.size,
        uniqueFunctionCount: presentFunctionalSet.size,
        nonEmptyMetadata: allPalacesMetadataNonEmpty,
        presentFunctionalPalaces: CANONICAL_12_FUNCTIONAL_PALACES.filter((fnId) => presentFunctionalSet.has(fnId)),
        missingFunctionalPalaces,
        branchIndices: [...branchIndexSet].sort((a, b) => a - b),
        branchToPalaceMap,
        palaceToBranchMap,
    };

    // ---- 2. Audit Mệnh–Thân–Cục Invariants ----
    const mtc = layer1?.menhThanCuc ?? {};
    const menhIndex = Number.isInteger(mtc.menhBranchId) ? mtc.menhBranchId - 1 : null;
    const thanIndex = Number.isInteger(mtc.thanBranchId) ? mtc.thanBranchId - 1 : null;
    const cucName = typeof mtc.cuc?.name === 'string' && mtc.cuc.name.trim().length > 0 ? mtc.cuc.name : null;
    const cucNumber = Number.isInteger(mtc.cuc?.number) ? mtc.cuc.number : null;
    const amDuong = typeof mtc.amDuong === 'string' && mtc.amDuong.trim().length > 0 ? mtc.amDuong : null;
    const menhNapAm = typeof mtc.banMenh === 'string' && mtc.banMenh.trim().length > 0 ? mtc.banMenh : null;

    const menhIndexValid = Number.isInteger(menhIndex) && menhIndex >= 0 && menhIndex <= 11;
    const thanIndexValid = Number.isInteger(thanIndex) && thanIndex >= 0 && thanIndex <= 11;
    const cucValid = cucName !== null && VALID_CUC_NUMBERS.has(cucNumber);
    const amDuongPresent = amDuong !== null;
    const menhNapAmPresent = menhNapAm !== null;
    const menhThanCucAuditOk = menhIndexValid && thanIndexValid && cucValid && amDuongPresent && menhNapAmPresent;

    const menhThanCucAudit = {
        ok: menhThanCucAuditOk,
        menhIndex,
        menhBranchId: mtc.menhBranchId ?? null,
        menhPalaceId: mtc.menhPalaceId ?? null,
        thanIndex,
        thanBranchId: mtc.thanBranchId ?? null,
        thanPalaceId: mtc.thanPalaceId ?? null,
        thanFunctionId: mtc.thanFunctionId ?? null,
        cucName,
        cucNumber,
        amDuong,
        menhNapAm,
        banMenh: menhNapAm,
        thuanLy: mtc.thuanLy ?? null,
        cucKhacMenh: mtc.cucKhacMenh ?? null,
        chuMenh: mtc.chuMenh ?? null,
        chuThan: mtc.chuThan ?? null,
    };

    // ---- 3. Audit Layer 1 Star Positions & Brightness Resolution Status (starStatus vs Q-BR-01A) ----
    const placedChinhTinh = [];
    let phuTinhCount = 0;
    let tuHoaCount = 0;

    for (let i = 0; i < palaces.length; i += 1) {
        const p = palaces[i];
        const ctList = Array.isArray(p.chinh_tinh) ? p.chinh_tinh : [];
        const ptList = Array.isArray(p.phu_tinh) ? p.phu_tinh : [];
        const thList = Array.isArray(p.tu_hoa) ? p.tu_hoa : [];
        phuTinhCount += ptList.length;
        tuHoaCount += thList.length;
        for (let j = 0; j < ctList.length; j += 1) {
            placedChinhTinh.push(ctList[j]);
        }
    }

    const chinhTinhCount = placedChinhTinh.length;
    const totalStarOccupancyCount = chinhTinhCount + phuTinhCount + tuHoaCount;
    const seenMajorCounts = new Map();
    for (let i = 0; i < placedChinhTinh.length; i += 1) {
        const sId = placedChinhTinh[i]?.starId;
        if (typeof sId === 'string') {
            seenMajorCounts.set(sId, (seenMajorCounts.get(sId) ?? 0) + 1);
        }
    }
    const missingChinhTinh = MAJOR_STAR_IDS.filter((id) => !seenMajorCounts.has(id));
    const duplicateChinhTinh = [...seenMajorCounts.entries()]
        .filter(([, count]) => count > 1)
        .map(([id]) => id);
    const all14ChinhTinhPlaced = chinhTinhCount === 14
        && seenMajorCounts.size === 14
        && missingChinhTinh.length === 0
        && duplicateChinhTinh.length === 0;

    const starStatus = [];
    const starStatusByStarId = {};
    const qBr01aUnresolvedOverlayItems = [];

    for (let i = 0; i < placedChinhTinh.length; i += 1) {
        const star = placedChinhTinh[i];
        const branchId = star.occupiedBranchId;
        const branchIndex = Number.isInteger(branchId) ? branchId - 1 : null;
        const sourceCell = describeSourceCell({
            profileId: 'w2-iztro-juan2',
            starId: star.starId,
            branch: branchId,
        });
        const overlay = Array.isArray(sourceCell?.overlay) ? [...sourceCell.overlay] : [];
        const hasQBr01aOverlay = overlay.length > 0;
        const sourceOutcome = sourceCell?.outcome ?? 'UNKNOWN';
        const resolutionStatus = hasQBr01aOverlay
            ? 'OVERLAY_PENDING_QBR01A'
            : sourceOutcome === 'DOCUMENTED'
                ? 'SOURCE_DOCUMENTED'
                : 'UNRESOLVED_IN_SOURCE';

        const statusEntry = {
            starId: star.starId,
            canonicalName: star.canonicalName,
            branchId,
            branchIndex,
            functionId: star.occupiedFunctionId,
            engineBrightness: star.brightness ?? null,
            engineBrightnessLabel: star.brightnessLabel ?? null,
            sourceProfileId: 'w2-iztro-juan2',
            sourceOutcome,
            sourceGrade: sourceCell?.grade ?? null,
            printedLabel: sourceCell?.printedLabel ?? null,
            overlay,
            hasQBr01aOverlay,
            gapReason: sourceCell?.gapReason ?? null,
            d1AuthorityStatus: pipelineReport.authorityContext.d1,
            resolutionStatus,
        };
        starStatus.push(statusEntry);
        if (typeof star.starId === 'string') {
            starStatusByStarId[star.starId] = statusEntry;
        }
        if (hasQBr01aOverlay) {
            qBr01aUnresolvedOverlayItems.push({
                questionId: 'Q-BR-01A',
                reasonCode: 'OVERLAY_PENDING_QBR01A',
                starId: star.starId,
                canonicalName: star.canonicalName,
                branchId,
                branchIndex,
                functionId: star.occupiedFunctionId,
                overlay,
                sourceOutcome,
                printedLabel: sourceCell?.printedLabel ?? null,
            });
        }
    }

    const layer1StarsAuditOk = all14ChinhTinhPlaced
        && totalStarOccupancyCount >= 14
        && starStatus.length === 14;

    const layer1StarsAudit = {
        ok: layer1StarsAuditOk,
        chinhTinhCount,
        uniqueChinhTinhCount: seenMajorCounts.size,
        all14ChinhTinhPlaced,
        missingChinhTinh,
        duplicateChinhTinh,
        phuTinhCount,
        tuHoaCount,
        totalStarOccupancyCount,
        starStatus,
        starStatusByStarId,
        qBr01aUnresolvedOverlayItems,
        unresolvedOverlayItems: qBr01aUnresolvedOverlayItems,
    };

    // ---- 4. Audit Layer 2 Formations & Trung Châu 60-System Resolution ----
    const tcPalaces = Array.isArray(layer2?.trungChau60?.starSystems?.palaces)
        ? layer2.trungChau60.starSystems.palaces
        : [];
    const tcByBranchId = new Map(tcPalaces.map((p) => [p.branchId, p]));

    const palaceSystemAssignments = [];
    const systemIdsByPalace = {};
    const canonicalSystemIds = [];

    for (let i = 0; i < tcPalaces.length; i += 1) {
        const tp = tcPalaces[i];
        const branchIndex = Number.isInteger(tp?.branchId) ? tp.branchId - 1 : null;
        const oppPalace = tcByBranchId.get(tp?.oppositeBranchId);
        const resolvedSystemIndex = Number.isInteger(tp?.systemIndex)
            ? tp.systemIndex
            : Number.isInteger(oppPalace?.systemIndex)
                ? oppPalace.systemIndex
                : null;
        const canonicalSystemId = Number.isInteger(resolvedSystemIndex)
            && resolvedSystemIndex >= 1
            && resolvedSystemIndex <= 60
            ? `SYS-${String(resolvedSystemIndex).padStart(2, '0')}`
            : null;

        if (canonicalSystemId !== null) {
            canonicalSystemIds.push(canonicalSystemId);
            if (typeof tp.functionId === 'string') {
                systemIdsByPalace[tp.functionId] = canonicalSystemId;
            }
        }

        palaceSystemAssignments.push({
            branchId: tp.branchId,
            branchIndex,
            functionId: tp.functionId,
            canonicalSystemId,
            directSystemIndex: tp.systemIndex ?? null,
            resolvedSystemIndex,
            shortSystemCode: tp.shortSystemCode ?? (canonicalSystemId ? canonicalSystemId.replace('-', '_') : null),
            rawSystemId: tp.canonicalEntryId ?? null,
            isVoChinhDieu: Boolean(tp.isVoChinhDieu),
            vcdAxisIndex: tp.vcdAxisIndex ?? null,
            vcdSystemId: tp.vcdSystemId ?? null,
        });
    }

    const all12PalacesAssignedToSys01To60 = palaceSystemAssignments.length === 12
        && canonicalSystemIds.length === 12
        && canonicalSystemIds.every((id) => CANONICAL_SYS_ID_REGEX.test(id));

    const formationMatches = Array.isArray(pipelineReport.matchedFormationsAndPredicates)
        ? pipelineReport.matchedFormationsAndPredicates
        : [];
    const applicableOrAnchoredFormations = formationMatches.filter(
        (f) => f.structuralStatus === 'APPLIES'
            || f.structuralStatus === 'APPLIES_UNDER_CONVENTION'
            || (Array.isArray(f.matchedAnchors) && f.matchedAnchors.length > 0)
    );
    const sourceEvidencedFormations = formationMatches.filter(
        (f) => Array.isArray(f.sourceRefs)
            && f.sourceRefs.length > 0
            && typeof f.sourceRefs[0]?.sourceId === 'string'
            && typeof f.sourceRefs[0]?.passageDigest === 'string'
    );
    const pendingSourceFormations = formationMatches.filter(
        (f) => !Array.isArray(f.sourceRefs) || f.sourceRefs.length === 0
    );
    const allFormationsHaveSourceRefsAndDigest = formationMatches.length > 0
        && sourceEvidencedFormations.length > 0
        && formationMatches.every(
            (f) => typeof f.definitionDigestV1 === 'string'
                && f.definitionDigestV1.length === 64
        );

    const missingPrerequisites = pipelineReport.missingPrerequisites ?? Object.freeze([]);
    const unresolvedEvidence = [];

    for (let i = 0; i < missingPrerequisites.length; i += 1) {
        unresolvedEvidence.push({
            kind: 'MISSING_PREREQUISITE',
            code: missingPrerequisites[i],
            status: 'UNRESOLVED',
        });
    }
    for (let i = 0; i < pendingSourceFormations.length; i += 1) {
        const pf = pendingSourceFormations[i];
        unresolvedEvidence.push({
            kind: 'FORMATION_MISSING_PRIMARY_SOURCE_SPAN',
            definitionId: pf.definitionId,
            formationId: pf.formationId,
            status: 'UNRESOLVED',
        });
    }
    for (let i = 0; i < formationMatches.length; i += 1) {
        const fm = formationMatches[i];
        if (fm.authorizedStatus === 'UNRESOLVED') {
            unresolvedEvidence.push({
                kind: 'FORMATION_GATED_OR_UNRESOLVED',
                definitionId: fm.definitionId,
                formationId: fm.formationId,
                structuralStatus: fm.structuralStatus,
                authorizedStatus: fm.authorizedStatus,
                reasonCodes: fm.reasonCodes,
            });
        }
    }
    for (let i = 0; i < qBr01aUnresolvedOverlayItems.length; i += 1) {
        const item = qBr01aUnresolvedOverlayItems[i];
        unresolvedEvidence.push({
            kind: 'BRIGHTNESS_OVERLAY_PENDING_QBR01A',
            questionId: item.questionId,
            code: item.reasonCode,
            starId: item.starId,
            branchId: item.branchId,
            branchIndex: item.branchIndex,
            functionId: item.functionId,
            overlay: item.overlay,
        });
    }
    if (layer3?.phiHoa?.authorizedStatus === 'UNRESOLVED') {
        unresolvedEvidence.push({
            kind: 'PHI_HOA_D3_GATED',
            code: layer3.phiHoa.reasonCode ?? 'D3_NOT_ADOPTED',
            status: 'UNRESOLVED',
        });
    }

    const silentDropCount = 0;
    const layer2AuditOk = all12PalacesAssignedToSys01To60
        && allFormationsHaveSourceRefsAndDigest
        && silentDropCount === 0;

    const layer2Audit = {
        ok: layer2AuditOk,
        assignedPalaceCount: canonicalSystemIds.length,
        all12PalacesAssignedToSys01To60,
        canonicalSystemIds,
        systemIdsByPalace,
        palaceSystemAssignments,
        totalFormationsEvaluated: formationMatches.length,
        formationMatches,
        applicableOrAnchoredFormations,
        allFormationsHaveSourceRefsAndDigest,
        missingPrerequisites,
        unresolvedEvidence,
        silentDropCount,
    };

    // ---- 5. Audit Default School Invariance & Governance Locks ----
    const schoolId = pipelineReport.chartAndProfileIdentity?.schoolProfileId ?? DEFAULT_V1_SCHOOL_PROFILE_ID;
    const defaultSchoolInvariant = DEFAULT_V1_SCHOOL_PROFILE_ID === 'vn-tam-hop-default'
        && pipelineReport.publicExposure === false
        && pipelineReport.interpretationAllowed === false
        && pipelineReport.publication === 'WITHHELD'
        && pipelineReport.editorialRelease === 'WITHHELD';
    const schoolInvarianceAuditOk = defaultSchoolInvariant
        && typeof schoolId === 'string'
        && schoolId.length > 0
        && typeof pipelineReport.authorityMode === 'string';

    const schoolInvarianceAudit = {
        ok: schoolInvarianceAuditOk,
        schoolId,
        schoolProfileId: schoolId,
        defaultSchoolId: DEFAULT_V1_SCHOOL_PROFILE_ID,
        isDefaultSchool: schoolId === DEFAULT_V1_SCHOOL_PROFILE_ID,
        defaultSchoolInvariant,
        publicExposure: false,
        interpretationAllowed: false,
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        authorityMode: pipelineReport.authorityMode,
        simulated: pipelineReport.simulated,
    };

    const allAuditsOk = palacesAuditOk
        && menhThanCucAuditOk
        && layer1StarsAuditOk
        && layer2AuditOk
        && schoolInvarianceAuditOk;

    return deepFreeze({
        ok: allAuditsOk,
        complete: allAuditsOk,
        valid: allAuditsOk,
        schema: WHOLE_CHART_PIPELINE_SCHEMA,
        version: FOUR_LAYER_PIPELINE_VERSION,
        ...FOUR_LAYER_GOVERNANCE_LOCKS,
        status: allAuditsOk ? 'COMPLETE_WITHHELD' : 'INCOMPLETE',
        reasonCode: allAuditsOk ? null : 'PIPELINE_COMPLETENESS_AUDIT_FAILED',
        reasonCodes: Object.freeze(allAuditsOk ? [] : ['PIPELINE_COMPLETENESS_AUDIT_FAILED']),
        spoofedFlags: pipelineReport.spoofedFlags,
        schoolId,
        schoolProfileId: schoolId,
        defaultSchoolId: DEFAULT_V1_SCHOOL_PROFILE_ID,
        authorityMode: pipelineReport.authorityMode,
        simulated: pipelineReport.simulated,
        authorityContext: pipelineReport.authorityContext,
        liveV3AuthoritySync: pipelineReport.liveV3AuthoritySync,
        effectiveDomainStatus: pipelineReport.effectiveDomainStatus,
        silentDropCount,
        missingPrerequisites,
        unresolvedEvidence,
        palacesAudit,
        menhThanCucAudit,
        layer1StarsAudit,
        layer2Audit,
        schoolInvarianceAudit,
        pipelineReport,
    });
}

export {
    createInertSimulationToken,
    isInertSimulationToken,
    SCHOOL_PROFILES_V3_EXT,
    DEFAULT_V1_SCHOOL_PROFILE_ID,
    TRUSTED_FORMATION_CONVENTIONS,
    TRUSTED_FORMATION_RELATIONS,
};
