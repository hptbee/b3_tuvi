// Private Layer-2/3 Cross-Engine Bridge between Anti 2 (Supporting Stars & MDC-SUP* Contracts)
// and Anti 3 (formationsV3Ext, trungChau60, and future M6 4-Palace Synthesis).
//
// Strict Isolation & Governance Invariants:
// - Lives strictly under backend/private/supportingBridge/: NEVER imported by backend/src/ or frontend/src/.
// - Enforces unforgeable Owner authority via loadPublishedDomainAuthority / inspectAuthority / decisionLanes:
//   caller-supplied booleans, plain objects, Sets, or simulated capabilities NEVER open any gate.
// - All inactive contracts (MDC-SUPCTX/1, MDC-SUPBR/1, MDC-SUPGRP/1, MDC-SUPSET/1, D-2, D-4, D-5, D-7, SP-01)
//   evaluate fail-closed as UNRESOLVED / AI_NO_DECISION.
// - Preserves Vô Chính Diệu (VCD) non-borrowing: D-5 remains UNRESOLVED and opposite-palace major stars are
//   tagged borrowedOppositePreviewOnly: true (never treated as tọa thủ host stars).
// - Emits deterministic, deep-frozen structural data only (prose: null, score: null, netPolarity: null,
//   publication: 'WITHHELD', editorialRelease: 'WITHHELD', interpretationAllowed: false, publicServingAllowed: false).

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { types } from 'node:util';

import { DIA_CHI } from '../../src/engine/constants.js';
import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { branchIndexRelations } from '../../src/engine/palaceRelation.js';
import { getStarById, listCatalogStars } from '../../src/engine/starCatalog.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import {
    COMBINED_AUTHORITY_MODE,
    activeDecisions,
    decisionLanes,
    inspectAuthority,
} from '../../src/knowledge/semantics/domainContracts/authority.js';
import {
    DK,
    SUPPORTING_REACHABLE_DECISION_KEYS,
} from '../../src/knowledge/semantics/domainContracts/contracts.js';
import { mainStarInventory } from '../../src/knowledge/semantics/domainContracts/d8aScope.js';
import { evaluateSupportingPendingUnit } from '../../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { SUPCTX_MAIN_STARS, SUPCTX_MINOR_STARS } from '../../src/knowledge/semantics/domainContracts/supCtx.js';
import {
    SUPGRP_ALLOWED_PAIRS,
    SUPGRP_NEVER_COHOST_PAIRS,
} from '../../src/knowledge/semantics/domainContracts/supGrp.js';
import {
    SUPSET_JI_B_PRIME,
    SUPSET_JI_WIDER_ARM_UNRESOLVED,
    SUPSET_SHA_WIDER_ARM_UNRESOLVED,
    SUPSET_SISHA,
} from '../../src/knowledge/semantics/domainContracts/supSet.js';
import { combineDomainAuthority } from '../../src/knowledge/semantics/domainContracts/authorityCombined.js';
import { loadDomainContractAuthority } from '../../src/knowledge/semantics/domainContracts/loadAuthority.js';
import { loadDomainContractAuthorityV2 } from '../../src/knowledge/semantics/domainContracts/loadAuthorityV2.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../../src/knowledge/semantics/formationsV3/catalogV1.js';
import { makeTrustedBaseV2 } from '../../../scripts/trust/authority-v2-adapter.mjs';
import { makeTrustedBase } from '../../../scripts/trust/oa1-adapter.mjs';

import {
    DEFAULT_V1_SCHOOL_PROFILE_ID,
    GOVERNANCE_LOCKS_V3_EXT,
    QUARANTINED_SCHOOL_PROFILE_ID,
    SCHOOL_PROFILES_V3_EXT,
    evaluateFormationBatchV3Ext,
    evaluateTreeV3Ext,
    prepareFormationChartV3Ext,
    validateSchoolProfileId,
} from '../formationsV3Ext/index.js';
import {
    TRUNG_CHAU_GOVERNANCE_LOCKS,
    compareLucVuongVariantsOnChart,
    evaluateAll12PalaceStarSystems,
    evaluateTrungChauVcdVirtualLayer,
} from '../trungChau60/index.js';

const DEFAULT_REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));

function deepFreeze(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return value;
    seen.add(value);
    if (!Object.isFrozen(value)) {
        for (const key of Object.getOwnPropertyNames(value)) {
            const desc = Object.getOwnPropertyDescriptor(value, key);
            if (desc && Object.hasOwn(desc, 'value')) {
                deepFreeze(desc.value, seen);
            }
        }
        Object.freeze(value);
    }
    return value;
}

const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const sortedUnique = (items) => [...new Set(items)].sort(compareStrings);

function canonicalize(value) {
    if (Array.isArray(value)) return value.map(canonicalize);
    if (value !== null && typeof value === 'object') {
        const out = {};
        for (const key of Object.keys(value).sort(compareStrings)) {
            if (value[key] !== undefined) out[key] = canonicalize(value[key]);
        }
        return out;
    }
    return value;
}

function sha256Canonical(value) {
    return createHash('sha256').update(JSON.stringify(canonicalize(value)), 'utf8').digest('hex');
}

// ---- Exported Constants & Governance Locks ------------------------------------------------------------------------

export const SUPPORTING_BRIDGE_VERSION = 'b3.private-supporting-bridge/1';

export const SUPPORTING_BRIDGE_GOVERNANCE_LOCKS = deepFreeze({
    bridgeVersion: SUPPORTING_BRIDGE_VERSION,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicServingAllowed: false,
    registeredInV3Release: false,
    promotedToCatalog: false,
});

export const FOUR_SYNTHESIS_PALACES = Object.freeze([
    'menh',
    'phuc_duc',
    'tai_bach',
    'quan_loc',
]);

export const TRACKED_SUPPORTING_GROUPS = deepFreeze({
    locMa: ['loc_ton', 'thien_ma'],
    lucCat: ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'thien_khoi', 'thien_viet'],
    tuSat: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'],
    khongKiep: ['dia_khong', 'dia_kiep'],
    lucSat: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'],
});

export const TRACKED_14_SUPPORTING_STARS = Object.freeze([
    'loc_ton',
    'thien_ma',
    'van_xuong',
    'van_khuc',
    'ta_phu',
    'huu_bat',
    'thien_khoi',
    'thien_viet',
    'kinh_duong',
    'da_la',
    'hoa_tinh',
    'linh_tinh',
    'dia_khong',
    'dia_kiep',
]);

export {
    DEFAULT_V1_SCHOOL_PROFILE_ID,
    SCHOOL_PROFILES_V3_EXT,
    QUARANTINED_SCHOOL_PROFILE_ID,
};

// ---- Internal Sets & Defensive Sanitizers -------------------------------------------------------------------------

const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_FUNCTION_SET = new Set(PALACE_FUNCTION_ORDER);
const FOUR_SYNTHESIS_SET = new Set(FOUR_SYNTHESIS_PALACES);
const TRACKED_14_SET = new Set(TRACKED_14_SUPPORTING_STARS);
const LUC_CAT_SET = new Set(TRACKED_SUPPORTING_GROUPS.lucCat);
const LUC_SAT_SET = new Set(TRACKED_SUPPORTING_GROUPS.lucSat);
const TU_SAT_SET = new Set(TRACKED_SUPPORTING_GROUPS.tuSat);
const KHONG_KIEP_SET = new Set(TRACKED_SUPPORTING_GROUPS.khongKiep);
const LOC_MA_SET = new Set(TRACKED_SUPPORTING_GROUPS.locMa);
const HUA_SLOT_SET = new Set(['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);
const CATALOG_STAR_BY_ID = new Map(listCatalogStars().map((s) => [s.starId, s]));
const TRUSTED_FORMATION_IDS = Object.freeze(TRUSTED_FORMATION_DEFINITIONS.map((d) => d.definitionId));

// Strictly internal Set used ONLY inside runOfflineSupportingCrossEngineComparison for structural probe comparison.
// Never exposed, never treated as an authority capability, and never unlocks live evaluation or prose.
const OFFLINE_RESEARCH_SUP_KEYS = Object.freeze(new Set(SUPPORTING_REACHABLE_DECISION_KEYS));

const SNAPSHOT_LIMITS = Object.freeze({
    nodes: 65536,
    depth: 28,
    keys: 4096,
    string: 65536,
    allowUndefined: true,
    truncate: false,
});

const UNIT_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 4096,
    depth: 20,
    keys: 512,
    string: 32768,
    allowUndefined: true,
    truncate: false,
});

const ALLOWED_AUTHORITY_OPTION_KEYS = new Set([
    'repoRoot',
    'now',
    'authorityCapability',
    'capability',
]);

const ALLOWED_PROJECTION_OPTION_KEYS = new Set([
    ...ALLOWED_AUTHORITY_OPTION_KEYS,
    'schoolProfileId',
]);

const ALLOWED_OFFLINE_OPTION_KEYS = new Set([
    'repoRoot',
    'now',
    'schoolProfileId',
]);

const SPOOF_KEY_NAMES = new Set([
    'active',
    'activeDecisions',
    'adopted',
    'allowInertSimulation',
    'allowOverrideNamPhai',
    'approved',
    'approvedForInterpretation',
    'authenticated',
    'authority',
    'authorityContext',
    'authorityMode',
    'authorityVerified',
    'bookVerified',
    'bypassGates',
    'bypassGovernance',
    'd1',
    'd1Active',
    'd1Adopted',
    'd1BrightnessActive',
    'd2',
    'd2Active',
    'd2Adopted',
    'd2FormationActive',
    'd3',
    'd3Active',
    'd3Adopted',
    'd3NonNatalAuthorized',
    'd3TuHoaActive',
    'd4',
    'd4Active',
    'd4Adopted',
    'd4SynthesisActive',
    'd5',
    'd5Active',
    'd5Adopted',
    'd6',
    'd6Adopted',
    'd7',
    'd7Active',
    'd7Adopted',
    'd7TemporalAdopted',
    'd8',
    'd8Active',
    'd8a',
    'd8aActive',
    'decisionAdopted',
    'decisions',
    'editorialApproved',
    'editorialRelease',
    'expertVerified',
    'gates',
    'inertSimulationToken',
    'interpretationAllowed',
    'overrideAuthority',
    'overrideDefaultProfile',
    'overrideNamPhai',
    'promotedToCatalog',
    'proseAllowed',
    'publicServingAllowed',
    'publication',
    'publicationAllowed',
    'registeredInV3Release',
    'releasePermission',
    'released',
    'rightsCleared',
    'runtimeActivated',
    'simulated',
    'simulationCapability',
    'simulationToken',
    'sp01',
    'sp01Active',
    'sp01Adopted',
    'sp01MarkerActive',
    'supBr',
    'supBrActive',
    'supBrAdopted',
    'supCtx',
    'supCtxActive',
    'supCtxAdopted',
    'supGrp',
    'supGrpActive',
    'supGrpAdopted',
    'supSet',
    'supSetActive',
    'supSetAdopted',
    'temporalRuntimeActivated',
]);

const SPOOF_KEY_RE = /^(?:d[1-8]a?|sp_?01|sup_?(?:ctx|br|grp|set)|mdc[-_])/i;

function isSpoofKeyName(key) {
    return SPOOF_KEY_NAMES.has(key) || SPOOF_KEY_RE.test(key);
}

function hasHostileDescriptors(obj) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj)) return true;
    const proto = Object.getPrototypeOf(obj);
    if (proto !== Object.prototype && proto !== null) return true;
    try {
        for (const k of Object.getOwnPropertyNames(obj)) {
            if (FORBIDDEN_PROTO_KEYS.has(k)) return true;
            const d = Object.getOwnPropertyDescriptor(obj, k);
            if (!d || !Object.hasOwn(d, 'value') || d.get !== undefined || d.set !== undefined) return true;
        }
        for (const s of Object.getOwnPropertySymbols(obj)) {
            const d = Object.getOwnPropertyDescriptor(obj, s);
            if (!d || !Object.hasOwn(d, 'value') || d.get !== undefined || d.set !== undefined) return true;
        }
        return false;
    } catch {
        return true;
    }
}

function isSafeDenseArray(arr, maxLen = 512) {
    if (!Array.isArray(arr) || types.isProxy(arr) || arr.length > maxLen) return false;
    if (Object.getPrototypeOf(arr) !== Array.prototype) return false;
    try {
        for (let i = 0; i < arr.length; i += 1) {
            const d = Object.getOwnPropertyDescriptor(arr, i);
            if (!d || !Object.hasOwn(d, 'value') || d.get !== undefined || d.set !== undefined) return false;
        }
        return true;
    } catch {
        return false;
    }
}

function collectChartSpoofKeys(plainChart) {
    if (!isPlainRecord(plainChart)) return [];
    const found = [];
    for (const k of Object.keys(plainChart)) {
        if (isSpoofKeyName(k)) found.push(`chart.${k}`);
    }
    return found.sort(compareStrings);
}

function isGenuineOwnerCapability(candidate) {
    if (!candidate || typeof candidate !== 'object' || types.isProxy(candidate)) {
        return { valid: false, simulated: false, report: null };
    }
    const report = inspectAuthority(candidate);
    const lanes = decisionLanes(candidate);
    if (!report || !lanes) {
        return { valid: false, simulated: false, report: null };
    }
    if (report.simulated === true) {
        return { valid: false, simulated: true, report };
    }
    const validMode = report.mode === 'OWNER_ADOPTION' || report.mode === COMBINED_AUTHORITY_MODE;
    if (!validMode) {
        return { valid: false, simulated: false, report };
    }
    return { valid: true, simulated: false, report };
}

function buildGateSummary(contractId, requiredKeys, activeSet) {
    const activeKeys = requiredKeys.filter((k) => activeSet.has(k));
    const missingKeys = requiredKeys.filter((k) => !activeSet.has(k));
    const allActive = missingKeys.length === 0 && requiredKeys.length > 0;
    const anyActive = activeKeys.length > 0;
    return Object.freeze({
        contractId,
        requiredKeys: Object.freeze([...requiredKeys]),
        activeKeys: Object.freeze(activeKeys),
        missingKeys: Object.freeze(missingKeys),
        allActive,
        anyActive,
        status: allActive ? 'ADOPTED' : (anyActive ? 'PARTIALLY_ADOPTED' : 'UNRESOLVED'),
        gateState: allActive ? 'OWNER_ADOPTED' : 'AI_NO_DECISION',
    });
}

function buildClosedGates(activeSet = new Set()) {
    return Object.freeze({
        supCtx: buildGateSummary('MDC-SUPCTX/1', [DK.SUP_ZONE, DK.SUP_EX1, DK.SUP_SOLO, DK.SUP_XIANGSHENG], activeSet),
        supBr: buildGateSummary('MDC-SUPBR/1', [DK.SUP_BR], activeSet),
        supGrp: buildGateSummary('MDC-SUPGRP/1', [DK.SUP_GRP], activeSet),
        supSet: buildGateSummary('MDC-SUPSET/1', [DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA], activeSet),
        d2: buildGateSummary('MDC-D2/1', [DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT], activeSet),
        d4: buildGateSummary('MDC-D4/1', [DK.D4_A], activeSet),
        d5: buildGateSummary('MDC-D5/1', ['MDC-D5/1#D5-VCD'], activeSet),
        d7: buildGateSummary('MDC-D7/1', [DK.D7_LN1], activeSet),
        sp01: buildGateSummary('MDC-SP01/1', ['MDC-SP01/1#SP-01'], activeSet),
    });
}

// ---- 1. Strict Authority Gate (resolveBridgeAuthority) ------------------------------------------------------------

function resolveBridgeAuthorityInternal(rawOptions, allowedOptionKeys = ALLOWED_AUTHORITY_OPTION_KEYS) {
    const failClosedSpoof = (spoofKeys, reasonCode = 'CALLER_AUTHORITY_SPOOF_REJECTED') => {
        const emptySet = new Set();
        return {
            publicView: deepFreeze({
                schema: 'b3.private-supporting-bridge.authority/1',
                ok: false,
                authorityVerified: false,
                authorityMode: 'AI_NO_DECISION',
                spoofRejected: true,
                spoofedKeys: sortedUnique(spoofKeys),
                reasonCode,
                trustedBaseRevision: null,
                trustedBaseRevisionV2: null,
                activeDecisionKeys: [],
                inactiveSupportingKeys: [...SUPPORTING_REACHABLE_DECISION_KEYS].sort(compareStrings),
                gates: buildClosedGates(emptySet),
                ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
            }),
            activeSet: emptySet,
            ownerCapability: null,
        };
    };

    if (rawOptions === undefined) {
        return loadFromPublishedRepo(DEFAULT_REPO_ROOT, undefined);
    }

    // Direct genuine Owner capability object passed as first arg
    const directCheck = isGenuineOwnerCapability(rawOptions);
    if (directCheck.valid) {
        return buildVerifiedAuthorityFromCapability(rawOptions, directCheck.report);
    }
    if (directCheck.simulated) {
        return failClosedSpoof(['simulatedCapability'], 'SIMULATED_OR_FORGED_AUTHORITY_REJECTED');
    }

    if (
        rawOptions === null
        || typeof rawOptions !== 'object'
        || Array.isArray(rawOptions)
        || rawOptions instanceof Set
        || rawOptions instanceof Map
        || hasHostileDescriptors(rawOptions)
    ) {
        const label = rawOptions instanceof Set ? 'Set' : (Array.isArray(rawOptions) ? 'Array' : typeof rawOptions);
        return failClosedSpoof([`invalidOptions:${label}`], 'CALLER_AUTHORITY_SPOOF_REJECTED');
    }

    const spoofKeys = [];
    let rawCapCandidate;
    let hasCapKey = false;
    let repoRoot = DEFAULT_REPO_ROOT;
    let explicitNow;

    for (const key of Object.getOwnPropertyNames(rawOptions)) {
        const val = rawOptions[key];
        if (!allowedOptionKeys.has(key)) {
            spoofKeys.push(key);
            continue;
        }
        if (key === 'authorityCapability' || key === 'capability') {
            if (hasCapKey) {
                spoofKeys.push(key);
            } else {
                hasCapKey = true;
                rawCapCandidate = val;
            }
        } else if (key === 'repoRoot') {
            if (val !== undefined) {
                if (typeof val !== 'string' || val.trim().length === 0) {
                    spoofKeys.push('repoRoot');
                } else {
                    repoRoot = val;
                }
            }
        } else if (key === 'now') {
            if (val !== undefined) {
                if (typeof val !== 'number' || !Number.isFinite(val)) {
                    spoofKeys.push('now');
                } else {
                    explicitNow = val;
                }
            }
        }
    }

    if (spoofKeys.length > 0) {
        return failClosedSpoof(spoofKeys, 'CALLER_AUTHORITY_SPOOF_REJECTED');
    }

    if (hasCapKey) {
        const capCheck = isGenuineOwnerCapability(rawCapCandidate);
        if (!capCheck.valid) {
            return failClosedSpoof(
                ['capability'],
                capCheck.simulated ? 'SIMULATED_OR_FORGED_AUTHORITY_REJECTED' : 'FORGED_CAPABILITY_REJECTED',
            );
        }
        return buildVerifiedAuthorityFromCapability(rawCapCandidate, capCheck.report);
    }

    return loadFromPublishedRepo(repoRoot, explicitNow);
}

function buildVerifiedAuthorityFromCapability(cap, report) {
    const activeSet = activeDecisions(cap);
    const activeDecisionKeys = [...activeSet].sort(compareStrings);
    const inactiveSupportingKeys = SUPPORTING_REACHABLE_DECISION_KEYS
        .filter((k) => !activeSet.has(k))
        .sort(compareStrings);
    return {
        publicView: deepFreeze({
            schema: 'b3.private-supporting-bridge.authority/1',
            ok: true,
            authorityVerified: true,
            authorityMode: report.mode,
            spoofRejected: false,
            spoofedKeys: [],
            reasonCode: null,
            trustedBaseRevision: report.trustedBaseRevision ?? null,
            trustedBaseRevisionV2: report.trustedBaseRevisionV2 ?? null,
            activeDecisionKeys,
            inactiveSupportingKeys,
            gates: buildClosedGates(activeSet),
            ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
        }),
        activeSet,
        ownerCapability: cap,
    };
}

const PUBLISHED_REPO_AUTH_CACHE = new Map();
const MAX_REPO_AUTH_CACHE_ENTRIES = 8;

function readPinnedRuntimeRevisions(resolvedRoot) {
    try {
        const runtimeSrc = readFileSync(
            path.join(resolvedRoot, 'backend/src/knowledge/v3Release/v3Runtime.js'),
            'utf8',
        );
        const v1Match = /\bexport const V3_DOMAIN_AUTHORITY_BASE\s*=\s*'([0-9a-f]{40})'\s*;/.exec(runtimeSrc);
        const v2Match = /\bexport const V3_DOMAIN_AUTHORITY_V2_BASE\s*=\s*(null|'([0-9a-f]{40})')\s*;/.exec(runtimeSrc);
        if (!v1Match || !v2Match) return null;
        return {
            revision: v1Match[1],
            revisionV2: v2Match[1] === 'null' ? null : v2Match[2],
        };
    } catch {
        return null;
    }
}

function resolvePublishedCapabilityUncached(resolvedRoot, explicitNow) {
    const pins = readPinnedRuntimeRevisions(resolvedRoot);
    if (!pins) return null;
    const { revision, revisionV2 } = pins;
    let v1 = null;
    try {
        const loaded = loadDomainContractAuthority(resolvedRoot, explicitNow, {
            trustedBase: makeTrustedBase({ repoRoot: resolvedRoot, revision }),
        });
        const report = inspectAuthority(loaded.capability);
        v1 = report
            && report.mode === 'OWNER_ADOPTION'
            && report.adopted === true
            && report.simulated === false
            && report.trustedBaseRevision === revision
            ? loaded.capability
            : null;
    } catch {
        return null;
    }
    if (v1 === null || revisionV2 === null) return v1;
    try {
        const v2 = loadDomainContractAuthorityV2(resolvedRoot, explicitNow, {
            trustedBase: makeTrustedBaseV2({ repoRoot: resolvedRoot, revision: revisionV2 }),
            v1Capability: v1,
        });
        const combined = combineDomainAuthority(v1, v2.capability, { expectedRevisionV2: revisionV2 });
        const report = combined && inspectAuthority(combined);
        return report
            && report.mode === COMBINED_AUTHORITY_MODE
            && report.adopted === true
            && report.simulated === false
            && report.trustedBaseRevision === revision
            && report.trustedBaseRevisionV2 === revisionV2
            ? combined
            : v1;
    } catch {
        return v1;
    }
}

function loadFromPublishedRepo(repoRoot, explicitNow) {
    const resolvedRoot = path.resolve(repoRoot);
    if (explicitNow === undefined) {
        const cached = PUBLISHED_REPO_AUTH_CACHE.get(resolvedRoot);
        if (cached) {
            return {
                publicView: cached.publicView,
                activeSet: new Set(cached.activeKeys),
                ownerCapability: cached.ownerCapability,
            };
        }
    }

    const cap = resolvePublishedCapabilityUncached(resolvedRoot, explicitNow);
    const check = isGenuineOwnerCapability(cap);
    let result;
    if (!check.valid) {
        const emptySet = new Set();
        result = {
            publicView: deepFreeze({
                schema: 'b3.private-supporting-bridge.authority/1',
                ok: false,
                authorityVerified: false,
                authorityMode: 'AI_NO_DECISION',
                spoofRejected: false,
                spoofedKeys: [],
                reasonCode: 'PUBLISHED_AUTHORITY_UNAVAILABLE',
                trustedBaseRevision: null,
                trustedBaseRevisionV2: null,
                activeDecisionKeys: [],
                inactiveSupportingKeys: [...SUPPORTING_REACHABLE_DECISION_KEYS].sort(compareStrings),
                gates: buildClosedGates(emptySet),
                ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
            }),
            activeSet: emptySet,
            ownerCapability: null,
        };
    } else {
        result = buildVerifiedAuthorityFromCapability(cap, check.report);
    }

    if (explicitNow === undefined) {
        if (PUBLISHED_REPO_AUTH_CACHE.size >= MAX_REPO_AUTH_CACHE_ENTRIES) {
            PUBLISHED_REPO_AUTH_CACHE.clear();
        }
        PUBLISHED_REPO_AUTH_CACHE.set(resolvedRoot, {
            publicView: result.publicView,
            activeKeys: [...result.activeSet],
            ownerCapability: result.ownerCapability,
        });
    }
    return result;
}

/**
 * Loads the genuine published Owner capability (v1 + AUTHORITY_V2) for the repository at `repoRoot`, or null.
 */
export function loadBridgePublishedAuthority(repoRoot = DEFAULT_REPO_ROOT, explicitNow = undefined) {
    if (typeof repoRoot !== 'string' || repoRoot.trim().length === 0) return null;
    if (explicitNow !== undefined && (typeof explicitNow !== 'number' || !Number.isFinite(explicitNow))) return null;
    return loadFromPublishedRepo(repoRoot, explicitNow).ownerCapability;
}

/**
 * Resolves live Owner domain-contract authority via loadPublishedDomainAuthority / inspectAuthority / decisionLanes.
 * Strictly rejects any caller-supplied booleans, plain objects, Sets, or simulated capabilities.
 */
export function resolveBridgeAuthority(options = undefined) {
    if (arguments.length > 1) {
        return resolveBridgeAuthorityInternal({ extraPositionalArgs: true }).publicView;
    }
    return resolveBridgeAuthorityInternal(options, ALLOWED_AUTHORITY_OPTION_KEYS).publicView;
}

// ---- Shared Chart & Unit Sanitizers -------------------------------------------------------------------------------

function validateNormalizedChart(rawChart) {
    if (!rawChart || typeof rawChart !== 'object' || types.isProxy(rawChart) || Array.isArray(rawChart)) {
        return { ok: false, reasonCode: 'INVALID_CHART_INPUT', spoofKeys: [], chart: null };
    }
    const snap = snapshotData(rawChart, SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return { ok: false, reasonCode: 'INVALID_CHART_INPUT', spoofKeys: [], chart: null };
    }
    const chart = snap.value;
    const spoofKeys = collectChartSpoofKeys(chart);
    if (spoofKeys.length > 0) {
        return { ok: false, reasonCode: 'CALLER_AUTHORITY_SPOOF_REJECTED', spoofKeys, chart: null };
    }
    if (chart.ok === false || !Array.isArray(chart.palaces) || chart.palaces.length !== 12) {
        return { ok: false, reasonCode: 'INVALID_CHART_STRUCTURE', spoofKeys: [], chart: null };
    }
    const inv = mainStarInventory(chart);
    if (!inv.complete) {
        return { ok: false, reasonCode: 'MAIN_STAR_INVENTORY_INCOMPLETE', spoofKeys: [], chart: null };
    }
    const seenBranches = new Set();
    const seenFunctions = new Set();
    for (const p of chart.palaces) {
        if (!isPlainRecord(p) || !Number.isInteger(p.branchId) || p.branchId < 1 || p.branchId > 12) {
            return { ok: false, reasonCode: 'INVALID_PALACE_RECORD', spoofKeys: [], chart: null };
        }
        if (seenBranches.has(p.branchId) || !VALID_FUNCTION_SET.has(p.functionId) || seenFunctions.has(p.functionId)) {
            return { ok: false, reasonCode: 'DUPLICATE_OR_INVALID_PALACE', spoofKeys: [], chart: null };
        }
        if (!Array.isArray(p.stars)) {
            return { ok: false, reasonCode: 'MISSING_PALACE_STARS', spoofKeys: [], chart: null };
        }
        for (const s of p.stars) {
            if (!isPlainRecord(s) || typeof s.starId !== 'string' || s.starId.length === 0) {
                return { ok: false, reasonCode: 'INVALID_STAR_INSTANCE', spoofKeys: [], chart: null };
            }
            const catEntry = getStarById(s.starId);
            if (!catEntry || catEntry.category !== s.category) {
                return { ok: false, reasonCode: 'INVALID_STAR_CATALOG_BINDING', spoofKeys: [], chart: null };
            }
        }
        seenBranches.add(p.branchId);
        seenFunctions.add(p.functionId);
    }
    return { ok: true, reasonCode: null, spoofKeys: [], chart };
}

/**
 * Safely unwraps either a direct structural p2Unit or a prepared cohort item `{ unitId, source, p2Unit }`,
 * stripping all editorial/prose/Han fields so zero prose ever enters the bridge.
 */
function extractPlainP2Unit(rawInput) {
    if (!rawInput || typeof rawInput !== 'object' || types.isProxy(rawInput) || Array.isArray(rawInput)) {
        return { ok: false, reasonCode: 'INVALID_P2_UNIT', p2Unit: null };
    }
    const snap = snapshotData(rawInput, UNIT_SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return { ok: false, reasonCode: 'INVALID_P2_UNIT', p2Unit: null };
    }
    const outer = snap.value;
    for (const k of Object.keys(outer)) {
        if (k !== 'p2Unit' && k !== 'gate' && isSpoofKeyName(k)) {
            return { ok: false, reasonCode: 'CALLER_AUTHORITY_SPOOF_REJECTED', spoofKeys: [`unit.${k}`], p2Unit: null };
        }
    }
    const candidate = isPlainRecord(outer.p2Unit) ? outer.p2Unit : outer;
    for (const k of Object.keys(candidate)) {
        if (k !== 'gate' && isSpoofKeyName(k)) {
            return { ok: false, reasonCode: 'CALLER_AUTHORITY_SPOOF_REJECTED', spoofKeys: [`p2Unit.${k}`], p2Unit: null };
        }
    }
    if (
        typeof candidate.unitId !== 'string'
        || candidate.unitId.trim().length === 0
        || typeof candidate.starId !== 'string'
        || !CATALOG_STAR_BY_ID.has(candidate.starId)
        || typeof candidate.palace !== 'string'
        || !VALID_FUNCTION_SET.has(candidate.palace)
        || !Array.isArray(candidate.requiredDecisions)
        || candidate.requiredDecisions.some((d) => typeof d !== 'string' || d.trim().length === 0)
        || !isPlainRecord(candidate.predicate)
    ) {
        return { ok: false, reasonCode: 'INVALID_P2_UNIT_SHAPE', p2Unit: null };
    }
    const rawSource = candidate.source ?? outer.source;
    const cleanSource = typeof rawSource === 'string' && /^[A-Za-z0-9_-]{1,32}$/.test(rawSource)
        ? rawSource
        : undefined;
    const cleanUnit = {
        unitId: candidate.unitId,
        starId: candidate.starId,
        palace: candidate.palace,
        ...(typeof candidate.encodeStatus === 'string' ? { encodeStatus: candidate.encodeStatus } : {}),
        ...(typeof candidate.gate === 'string' ? { gate: candidate.gate } : {}),
        ...(cleanSource !== undefined ? { source: cleanSource } : {}),
        requiredDecisions: [...candidate.requiredDecisions],
        predicate: candidate.predicate,
    };
    return { ok: true, reasonCode: null, p2Unit: cleanUnit };
}

function buildPalaceZoneContext(chart, functionId) {
    const byBranch = new Map(chart.palaces.map((p) => [p.branchId, p]));
    const targetPalace = chart.palaces.find((p) => p.functionId === functionId);
    const rel = branchIndexRelations(targetPalace.branchId);
    const oppPalace = byBranch.get(rel.xungChieu);
    const trine1Palace = byBranch.get(rel.tamHop[0]);
    const trine2Palace = byBranch.get(rel.tamHop[1]);

    const starIdsOf = (p) => (p?.stars ?? []).map((s) => s.starId);
    const hostList = starIdsOf(targetPalace);
    const oppList = starIdsOf(oppPalace);
    const trineList = [...starIdsOf(trine1Palace), ...starIdsOf(trine2Palace)];
    const aspectList = [...oppList, ...trineList];
    const tptcList = [...hostList, ...aspectList];

    return {
        targetPalace,
        oppPalace,
        trine1Palace,
        trine2Palace,
        hostSet: new Set(hostList),
        oppSet: new Set(oppList),
        trineSet: new Set(trineList),
        aspectSet: new Set(aspectList),
        tptcSet: new Set(tptcList),
    };
}

function extractGroupVectorFromSet(starSet) {
    return Object.freeze({
        catIds: Object.freeze(TRACKED_SUPPORTING_GROUPS.lucCat.filter((id) => starSet.has(id))),
        satIds: Object.freeze(TRACKED_SUPPORTING_GROUPS.lucSat.filter((id) => starSet.has(id))),
        tuSatIds: Object.freeze(TRACKED_SUPPORTING_GROUPS.tuSat.filter((id) => starSet.has(id))),
        khongKiepIds: Object.freeze(TRACKED_SUPPORTING_GROUPS.khongKiep.filter((id) => starSet.has(id))),
        locMaIds: Object.freeze(TRACKED_SUPPORTING_GROUPS.locMa.filter((id) => starSet.has(id))),
    });
}

// ---- 2. Formation AST (formationsV3Ext) Supporting Predicate Adapter ----------------------------------------------

function evalStarsInZoneExt(preparedHandle, target, starIds, at, quantifier = 'any') {
    const cleanNonHua = starIds.filter((s) => typeof s === 'string' && CATALOG_STAR_BY_ID.has(s) && !HUA_SLOT_SET.has(s));
    const cleanHua = starIds.filter((s) => typeof s === 'string' && HUA_SLOT_SET.has(s));
    if (cleanNonHua.length === 0 && cleanHua.length === 0) {
        return {
            status: 'NO_MATCH',
            matchedStarIds: [],
            huaOperandBlocked: false,
        };
    }
    const items = [];
    if (cleanNonHua.length > 0) {
        items.push({
            op: 'stars_in_zone',
            target,
            starIds: cleanNonHua,
            at,
            quantifier,
        });
    }
    if (cleanHua.length > 0) {
        items.push({
            op: 'tu_hoa',
            starIds: cleanHua,
            target,
            at,
            quantifier,
        });
    }
    const tree = items.length === 1
        ? items[0]
        : { op: quantifier === 'any' ? 'or' : 'and', items };
    const evalRes = evaluateTreeV3Ext(tree, preparedHandle);
    const matchedStarIds = sortedUnique(
        (evalRes.matched ?? [])
            .map((m) => m.starId)
            .filter((s) => typeof s === 'string'),
    );
    return {
        status: evalRes.status,
        matchedStarIds,
        huaOperandBlocked: cleanHua.length > 0,
    };
}

function collectPredicateLeafProjections(node, pathStr, defaultPalace, defaultHostStarId, chart, preparedHandle, out) {
    if (!isPlainRecord(node) || typeof node.op !== 'string') return;

    if (node.op === 'and' || node.op === 'or') {
        if (Array.isArray(node.items)) {
            for (let i = 0; i < node.items.length; i += 1) {
                collectPredicateLeafProjections(
                    node.items[i],
                    `${pathStr}.items[${i}]`,
                    defaultPalace,
                    defaultHostStarId,
                    chart,
                    preparedHandle,
                    out,
                );
            }
        }
        return;
    }
    if (node.op === 'not') {
        if (isPlainRecord(node.item)) {
            collectPredicateLeafProjections(
                node.item,
                `${pathStr}.item`,
                defaultPalace,
                defaultHostStarId,
                chart,
                preparedHandle,
                out,
            );
        }
        return;
    }

    const target = typeof node.target === 'string' && VALID_FUNCTION_SET.has(node.target)
        ? node.target
        : defaultPalace;
    const zc = buildPalaceZoneContext(chart, target);

    if (node.op === 'star_present') {
        const starId = typeof node.starId === 'string' ? node.starId : defaultHostStarId;
        const extTarget = evalStarsInZoneExt(preparedHandle, target, [starId], 'target', 'all');
        const chartPresent = zc.hostSet.has(starId);
        out.push({
            path: pathStr,
            op: 'star_present',
            target,
            starIds: [starId],
            supportingChartHit: chartPresent,
            formationsExtStatus: extTarget.status,
            agreedWithFormationsExt: extTarget.huaOperandBlocked
                ? extTarget.status === 'UNRESOLVED'
                : (chartPresent === (extTarget.status === 'MATCH')),
        });
        return;
    }

    if (node.op === 'supctx_zone_tail') {
        const hostStarId = typeof node.hostStarId === 'string' ? node.hostStarId : defaultHostStarId;
        const rawTail = Array.isArray(node.tailStars) ? node.tailStars.filter((s) => typeof s === 'string') : [];
        const effectiveTail = rawTail.filter((s) => s !== hostStarId);
        const extHost = evalStarsInZoneExt(preparedHandle, target, effectiveTail, 'target', 'any');
        const extOpp = evalStarsInZoneExt(preparedHandle, target, effectiveTail, 'opposite', 'any');
        const extTrine = evalStarsInZoneExt(preparedHandle, target, effectiveTail, 'tam_hop_partners', 'any');
        const extTptc = evalStarsInZoneExt(preparedHandle, target, effectiveTail, 'tam_phuong_tu_chinh', 'any');

        const chartHostHit = effectiveTail.some((s) => zc.hostSet.has(s));
        const chartOppHit = effectiveTail.some((s) => zc.oppSet.has(s));
        const chartTrineHit = effectiveTail.some((s) => zc.trineSet.has(s));
        const chartTptcHit = effectiveTail.some((s) => zc.tptcSet.has(s));

        const nonHuaOnly = !extTptc.huaOperandBlocked;
        const agreed = nonHuaOnly
            ? (
                chartHostHit === (extHost.status === 'MATCH')
                && chartOppHit === (extOpp.status === 'MATCH')
                && chartTrineHit === (extTrine.status === 'MATCH')
                && chartTptcHit === (extTptc.status === 'MATCH')
            )
            : true;

        out.push({
            path: pathStr,
            op: 'supctx_zone_tail',
            target,
            verb: typeof node.verb === 'string' ? node.verb : null,
            mode: typeof node.mode === 'string' ? node.mode : 'condition',
            hostStarId,
            effectiveTailStarIds: effectiveTail,
            zonePresence: {
                host: chartHostHit,
                opposite: chartOppHit,
                tamHopPartners: chartTrineHit,
                tamPhuongTuChinh: chartTptcHit,
            },
            formationsExtZones: {
                targetStatus: extHost.status,
                oppositeStatus: extOpp.status,
                tamHopPartnersStatus: extTrine.status,
                tamPhuongTuChinhStatus: extTptc.status,
                matchedStarIdsInTptc: extTptc.matchedStarIds,
            },
            agreedWithFormationsExt: agreed,
        });
        return;
    }

    if (node.op === 'supctx_solo') {
        const hostStarId = typeof node.hostStarId === 'string' ? node.hostStarId : defaultHostStarId;
        const extra = Array.isArray(node.entryExtraStars)
            ? node.entryExtraStars.filter((s) => typeof s === 'string')
            : [];
        const watchedMinors = sortedUnique(
            [...SUPCTX_MINOR_STARS, ...extra].filter((s) => s !== hostStarId),
        );
        const extHost = evalStarsInZoneExt(preparedHandle, target, [hostStarId], 'target', 'all');
        const extNoMajor = evaluateTreeV3Ext({ op: 'no_major', target }, preparedHandle);
        const extWatchedMinors = evalStarsInZoneExt(preparedHandle, target, watchedMinors, 'target', 'any');

        const chartHostPresent = zc.hostSet.has(hostStarId);
        const chartNoMajor = !SUPCTX_MAIN_STARS.some((m) => zc.hostSet.has(m));
        const chartOtherMinorPresent = watchedMinors.some((m) => zc.hostSet.has(m));

        const agreed =
            chartHostPresent === (extHost.status === 'MATCH')
            && chartNoMajor === (extNoMajor.status === 'MATCH')
            && (extWatchedMinors.huaOperandBlocked || chartOtherMinorPresent === (extWatchedMinors.status === 'MATCH'));

        out.push({
            path: pathStr,
            op: 'supctx_solo',
            target,
            hostStarId,
            watchedMinorStarIds: watchedMinors,
            soloFacts: {
                hostPresent: chartHostPresent,
                noMajorInPalace: chartNoMajor,
                otherWatchedMinorPresent: chartOtherMinorPresent,
            },
            formationsExtSignals: {
                hostTargetStatus: extHost.status,
                noMajorStatus: extNoMajor.status,
                watchedMinorsTargetStatus: extWatchedMinors.status,
            },
            agreedWithFormationsExt: agreed,
        });
        return;
    }

    if (node.op === 'supgrp_cohost') {
        const pairStars = Array.isArray(node.stars) ? node.stars.filter((s) => typeof s === 'string') : [];
        const hostStarId = typeof node.hostStarId === 'string' ? node.hostStarId : defaultHostStarId;
        const extPairAtTarget = pairStars.length === 2
            ? evalStarsInZoneExt(preparedHandle, target, pairStars, 'target', 'all')
            : { status: 'UNRESOLVED', matchedStarIds: [] };
        const extCoHostAny = pairStars.length === 2 && pairStars.every((s) => CATALOG_STAR_BY_ID.has(s) && !HUA_SLOT_SET.has(s))
            ? evaluateTreeV3Ext({ op: 'co_host_any_palace', starIds: pairStars, quantifier: 'all' }, preparedHandle)
            : { status: 'UNRESOLVED' };
        const chartBothPresent = pairStars.length === 2 && pairStars.every((s) => zc.hostSet.has(s));
        const pairKey = pairStars.length === 2 ? [...pairStars].sort(compareStrings).join(':') : '';
        const allowedKeys = new Set(SUPGRP_ALLOWED_PAIRS.map(([a, b]) => [a, b].sort(compareStrings).join(':')));
        const barredKeys = new Set(SUPGRP_NEVER_COHOST_PAIRS.map(([a, b]) => [a, b].sort(compareStrings).join(':')));

        const agreed = pairStars.length === 2
            ? (
                chartBothPresent === (extPairAtTarget.status === 'MATCH')
                && (!chartBothPresent || extCoHostAny.status === 'MATCH')
            )
            : true;

        out.push({
            path: pathStr,
            op: 'supgrp_cohost',
            target,
            hostStarId,
            pairStars,
            pairClassification: barredKeys.has(pairKey)
                ? 'BARRED_NEVER_COHOST'
                : (allowedKeys.has(pairKey) ? 'ALLOWED_PAIR' : 'UNSUPPORTED_PAIR'),
            cohostAtTarget: chartBothPresent,
            formationsExtSignals: {
                pairAtTargetStatus: extPairAtTarget.status,
                coHostAnyPalaceStatus: extCoHostAny.status,
            },
            agreedWithFormationsExt: agreed,
        });
        return;
    }

    if (node.op === 'supset_ji' || node.op === 'supset_sisha' || node.op === 'supset_sha') {
        const hostStarId = typeof node.hostStarId === 'string' ? node.hostStarId : defaultHostStarId;
        const cohosts = Array.isArray(node.cohostStarIds)
            ? node.cohostStarIds.filter((s) => typeof s === 'string')
            : [];
        const excludedSet = new Set([hostStarId, ...cohosts]);
        const baseSet = node.op === 'supset_ji' ? SUPSET_JI_B_PRIME : SUPSET_SISHA;
        const candidates = baseSet.filter((s) => !excludedSet.has(s));
        const widerBase = node.op === 'supset_ji'
            ? SUPSET_JI_WIDER_ARM_UNRESOLVED
            : (node.op === 'supset_sha' ? SUPSET_SHA_WIDER_ARM_UNRESOLVED : []);
        const widerCandidates = widerBase.filter((s) => !excludedSet.has(s));

        const extHost = evalStarsInZoneExt(preparedHandle, target, candidates, 'target', 'any');
        const extOpp = evalStarsInZoneExt(preparedHandle, target, candidates, 'opposite', 'any');
        const extTrine = evalStarsInZoneExt(preparedHandle, target, candidates, 'tam_hop_partners', 'any');
        const extTptc = evalStarsInZoneExt(preparedHandle, target, candidates, 'tam_phuong_tu_chinh', 'any');
        const extWiderHost = widerCandidates.length > 0
            ? evalStarsInZoneExt(preparedHandle, target, widerCandidates, 'target', 'any')
            : { status: 'NO_MATCH', matchedStarIds: [] };

        const chartHostHits = candidates.filter((s) => zc.hostSet.has(s));
        const chartOppHits = candidates.filter((s) => zc.oppSet.has(s));
        const chartTrineHits = candidates.filter((s) => zc.trineSet.has(s));
        const chartTptcHits = candidates.filter((s) => zc.tptcSet.has(s));
        const chartWiderHostHits = widerCandidates.filter((s) => zc.hostSet.has(s));

        const agreed =
            (chartHostHits.length > 0) === (extHost.status === 'MATCH')
            && (chartOppHits.length > 0) === (extOpp.status === 'MATCH')
            && (chartTrineHits.length > 0) === (extTrine.status === 'MATCH')
            && (chartTptcHits.length > 0) === (extTptc.status === 'MATCH')
            && (chartWiderHostHits.length > 0) === (extWiderHost.status === 'MATCH');

        out.push({
            path: pathStr,
            op: node.op,
            target,
            verb: typeof node.verb === 'string' ? node.verb : 'gia',
            mode: typeof node.mode === 'string' ? node.mode : 'condition',
            excludedHostAndCohosts: sortedUnique([...excludedSet]),
            candidateStarIds: candidates,
            widerArmStarIds: widerCandidates,
            zoneHits: {
                host: chartHostHits,
                opposite: chartOppHits,
                tamHopPartners: chartTrineHits,
                tamPhuongTuChinh: chartTptcHits,
                widerArmInHost: chartWiderHostHits,
            },
            formationsExtZones: {
                targetStatus: extHost.status,
                oppositeStatus: extOpp.status,
                tamHopPartnersStatus: extTrine.status,
                tamPhuongTuChinhStatus: extTptc.status,
                widerArmTargetStatus: extWiderHost.status,
            },
            agreedWithFormationsExt: agreed,
        });
        return;
    }

    // Record non-zone/gated leaves structurally without losing visibility
    out.push({
        path: pathStr,
        op: node.op,
        target,
        agreedWithFormationsExt: true,
    });
}

const PREPARED_FORMATION_CHART_CACHE = new Map();
const FORMATION_BATCH_BY_CAP_CACHE = new WeakMap();
const NO_OWNER_CAP_SENTINEL = Object.freeze({ noOwnerCap: true });
const MAX_FORMATION_CHART_CACHE_ENTRIES = 64;

function getCachedPreparedFormationChart(safeChart, schoolProfileId, prepCacheKey) {
    let prepared = PREPARED_FORMATION_CHART_CACHE.get(prepCacheKey);
    if (!prepared) {
        prepared = prepareFormationChartV3Ext({
            chart: safeChart,
            provenance: { kind: 'ENGINE_CAST' },
            schoolProfileId,
        });
        if (PREPARED_FORMATION_CHART_CACHE.size >= MAX_FORMATION_CHART_CACHE_ENTRIES) {
            PREPARED_FORMATION_CHART_CACHE.clear();
        }
        PREPARED_FORMATION_CHART_CACHE.set(prepCacheKey, prepared);
    }
    return prepared;
}

function getCachedFormationBatch(preparedHandle, prepCacheKey, ownerCapability) {
    const capKey = ownerCapability && typeof ownerCapability === 'object' ? ownerCapability : NO_OWNER_CAP_SENTINEL;
    let byChartMap = FORMATION_BATCH_BY_CAP_CACHE.get(capKey);
    if (!byChartMap) {
        byChartMap = new Map();
        FORMATION_BATCH_BY_CAP_CACHE.set(capKey, byChartMap);
    }
    let batchFormations = byChartMap.get(prepCacheKey);
    if (!batchFormations) {
        batchFormations = deepFreeze(evaluateFormationBatchV3Ext(
            TRUSTED_FORMATION_IDS,
            preparedHandle,
            ownerCapability ? { authority: ownerCapability } : {},
        ));
        if (byChartMap.size >= MAX_FORMATION_CHART_CACHE_ENTRIES) {
            byChartMap.clear();
        }
        byChartMap.set(prepCacheKey, batchFormations);
    }
    return batchFormations;
}

/**
 * Deterministic structural adapter comparing a supporting p2Unit's host/trine/opposite/co-host/set footprint
 * (`star_present`, `supctx_zone_tail`, `supctx_solo`, `supgrp_cohost`, `supset_ji`, `supset_sisha`, `supset_sha`)
 * against `formationsV3Ext` AST and batch formation signals on the same real ENGINE_CAST chart.
 */
export function projectSupportingUnitToFormationSignals(chart, rawP2Unit, options = undefined) {
    if (arguments.length > 3) {
        return deepFreeze({
            schema: 'b3.private-supporting-bridge.formation-projection/1',
            ok: false,
            status: 'BLOCKED',
            reasonCode: 'CALLER_AUTHORITY_SPOOF_REJECTED',
            spoofRejected: true,
            spoofedKeys: ['extraPositionalArgs'],
            ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
        });
    }

    const authRes = resolveBridgeAuthorityInternal(options, ALLOWED_PROJECTION_OPTION_KEYS);
    if (authRes.publicView.spoofRejected) {
        return deepFreeze({
            schema: 'b3.private-supporting-bridge.formation-projection/1',
            ok: false,
            status: 'BLOCKED',
            reasonCode: authRes.publicView.reasonCode,
            spoofRejected: true,
            spoofedKeys: authRes.publicView.spoofedKeys,
            authority: authRes.publicView,
            ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
        });
    }

    const schoolProfileId = isPlainRecord(options) && options.schoolProfileId !== undefined
        ? options.schoolProfileId
        : DEFAULT_V1_SCHOOL_PROFILE_ID;
    const profileCheck = validateSchoolProfileId(schoolProfileId);
    if (!profileCheck.valid) {
        return deepFreeze({
            schema: 'b3.private-supporting-bridge.formation-projection/1',
            ok: false,
            status: 'BLOCKED',
            reasonCode: profileCheck.reasonCode,
            schoolProfileId: typeof schoolProfileId === 'string' ? schoolProfileId : null,
            schoolProfileIsolation: 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI',
            spoofRejected: false,
            spoofedKeys: [],
            authority: authRes.publicView,
            ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
        });
    }

    const chartCheck = validateNormalizedChart(chart);
    if (!chartCheck.ok) {
        return deepFreeze({
            schema: 'b3.private-supporting-bridge.formation-projection/1',
            ok: false,
            status: chartCheck.spoofKeys.length > 0 ? 'BLOCKED' : 'NOT_EVALUABLE',
            reasonCode: chartCheck.reasonCode,
            schoolProfileId: profileCheck.profileId,
            schoolProfileIsolation: 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI',
            spoofRejected: chartCheck.spoofKeys.length > 0,
            spoofedKeys: chartCheck.spoofKeys,
            authority: authRes.publicView,
            ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
        });
    }

    const unitCheck = extractPlainP2Unit(rawP2Unit);
    if (!unitCheck.ok) {
        const spoofed = unitCheck.reasonCode === 'CALLER_AUTHORITY_SPOOF_REJECTED';
        return deepFreeze({
            schema: 'b3.private-supporting-bridge.formation-projection/1',
            ok: false,
            status: spoofed ? 'BLOCKED' : 'NOT_EVALUABLE',
            reasonCode: unitCheck.reasonCode,
            schoolProfileId: profileCheck.profileId,
            schoolProfileIsolation: 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI',
            spoofRejected: spoofed,
            spoofedKeys: unitCheck.spoofKeys ?? [],
            authority: authRes.publicView,
            ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
        });
    }

    const safeChart = chartCheck.chart;
    const p2Unit = unitCheck.p2Unit;
    const chartDigest = sha256Canonical(safeChart);
    const prepCacheKey = `${profileCheck.profileId}::${chartDigest}`;

    const prepared = getCachedPreparedFormationChart(safeChart, profileCheck.profileId, prepCacheKey);
    if (!prepared.valid) {
        return deepFreeze({
            schema: 'b3.private-supporting-bridge.formation-projection/1',
            ok: false,
            status: 'NOT_EVALUABLE',
            reasonCode: prepared.errors?.[0]?.code ?? 'CHART_PREPARATION_FAILED',
            schoolProfileId: profileCheck.profileId,
            schoolProfileIsolation: 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI',
            spoofRejected: false,
            spoofedKeys: [],
            authority: authRes.publicView,
            ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
        });
    }

    const liveEval = evaluateSupportingPendingUnit({
        p2Unit,
        chart: safeChart,
        active: authRes.activeSet,
    });

    const leafProjections = [];
    collectPredicateLeafProjections(
        p2Unit.predicate,
        '$',
        p2Unit.palace,
        p2Unit.starId,
        safeChart,
        prepared.handle,
        leafProjections,
    );

    const zc = buildPalaceZoneContext(safeChart, p2Unit.palace);
    const tamPhuongCatExt = evalStarsInZoneExt(
        prepared.handle,
        p2Unit.palace,
        [...TRACKED_SUPPORTING_GROUPS.lucCat, ...TRACKED_SUPPORTING_GROUPS.locMa],
        'tam_phuong_tu_chinh',
        'any',
    );
    const tamPhuongSatExt = evalStarsInZoneExt(
        prepared.handle,
        p2Unit.palace,
        TRACKED_SUPPORTING_GROUPS.lucSat,
        'tam_phuong_tu_chinh',
        'any',
    );
    const tptcVectors = extractGroupVectorFromSet(zc.tptcSet);
    const catSatZoneAgreement =
        ((tptcVectors.catIds.length + tptcVectors.locMaIds.length) > 0) === (tamPhuongCatExt.status === 'MATCH')
        && (tptcVectors.satIds.length > 0) === (tamPhuongSatExt.status === 'MATCH');

    const batchFormations = getCachedFormationBatch(
        prepared.handle,
        prepCacheKey,
        authRes.ownerCapability,
    );

    const matchedFormationIds = [];
    const unresolvedOrBlockedFormationIds = [];
    const doesNotApplyFormationIds = [];
    const targetAnchoredFormationSignals = [];

    for (const fRes of batchFormations.results ?? []) {
        if (fRes.status === 'MATCH' || fRes.status === 'APPLIES' || fRes.status === 'APPLIES_WITH_QUALIFIERS') {
            matchedFormationIds.push(fRes.definitionId);
        } else if (fRes.status === 'DOES_NOT_APPLY' || fRes.status === 'NO_MATCH' || fRes.status === 'EXCLUDED') {
            doesNotApplyFormationIds.push(fRes.definitionId);
        } else {
            unresolvedOrBlockedFormationIds.push(fRes.definitionId);
        }
        const anchors = Array.isArray(fRes.anchors?.targets) ? fRes.anchors.targets : [];
        if (anchors.includes(p2Unit.palace) || p2Unit.palace === 'menh') {
            targetAnchoredFormationSignals.push({
                definitionId: fRes.definitionId,
                formationId: fRes.formationId,
                status: fRes.status,
                intrinsicResult: fRes.intrinsicResult ?? null,
                reasonCodes: fRes.reasonCodes ?? [],
            });
        }
    }

    const allLeavesAgreed = leafProjections.every((lp) => lp.agreedWithFormationsExt === true) && catSatZoneAgreement;

    return deepFreeze({
        schema: 'b3.private-supporting-bridge.formation-projection/1',
        ok: true,
        status: 'PROJECTED_STRUCTURAL_SIGNALS',
        reasonCode: null,
        spoofRejected: false,
        spoofedKeys: [],
        schoolProfileId: profileCheck.profileId,
        schoolProfileIsolation: 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI',
        formationsV3ExtGovernance: GOVERNANCE_LOCKS_V3_EXT,
        unit: {
            unitId: p2Unit.unitId,
            starId: p2Unit.starId,
            palace: p2Unit.palace,
            requiredDecisions: p2Unit.requiredDecisions,
            liveStatusUnderAuthorityV2: liveEval.status,
            liveReasons: liveEval.reasons,
        },
        leafProjections,
        tamPhuongCatSatComparison: {
            palace: p2Unit.palace,
            supportingTamPhuongCatAndLocMaIds: sortedUnique([...tptcVectors.catIds, ...tptcVectors.locMaIds]),
            supportingTamPhuongSatIds: tptcVectors.satIds,
            formationsExtCatAndLocMaStatus: tamPhuongCatExt.status,
            formationsExtSatStatus: tamPhuongSatExt.status,
            agreed: catSatZoneAgreement,
        },
        formationBatchSignals: {
            d2AuthorityStatus: authRes.publicView.gates.d2.status,
            matchedFormationIds: matchedFormationIds.sort(compareStrings),
            unresolvedOrBlockedFormationIds: unresolvedOrBlockedFormationIds.sort(compareStrings),
            doesNotApplyFormationIds: doesNotApplyFormationIds.sort(compareStrings),
            targetAnchoredFormationSignals,
        },
        structuralZoneAgreement: allLeavesAgreed,
        authority: authRes.publicView,
        ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
    });
}

// ---- 3. Trung Châu 60-Star-System Supporting Interaction Matrix ---------------------------------------------------

/**
 * Combines `evaluateAll12PalaceStarSystems` and `compareLucVuongVariantsOnChart` from `trungChau60`
 * with the 14-star supporting occupancy matrix across all 12 palaces, strictly preserving VCD non-borrowing.
 */
export function evaluateSupportingTrungChauContext(chart, options = undefined) {
    if (arguments.length > 2) {
        return deepFreeze({
            schema: 'b3.private-supporting-bridge.trung-chau-context/1',
            ok: false,
            status: 'BLOCKED',
            reasonCode: 'CALLER_AUTHORITY_SPOOF_REJECTED',
            spoofRejected: true,
            spoofedKeys: ['extraPositionalArgs'],
            ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
        });
    }

    const authRes = resolveBridgeAuthorityInternal(options, ALLOWED_AUTHORITY_OPTION_KEYS);
    if (authRes.publicView.spoofRejected) {
        return deepFreeze({
            schema: 'b3.private-supporting-bridge.trung-chau-context/1',
            ok: false,
            status: 'BLOCKED',
            reasonCode: authRes.publicView.reasonCode,
            spoofRejected: true,
            spoofedKeys: authRes.publicView.spoofedKeys,
            authority: authRes.publicView,
            ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
        });
    }

    const chartCheck = validateNormalizedChart(chart);
    if (!chartCheck.ok) {
        return deepFreeze({
            schema: 'b3.private-supporting-bridge.trung-chau-context/1',
            ok: false,
            status: chartCheck.spoofKeys.length > 0 ? 'BLOCKED' : 'NOT_EVALUABLE',
            reasonCode: chartCheck.reasonCode,
            spoofRejected: chartCheck.spoofKeys.length > 0,
            spoofedKeys: chartCheck.spoofKeys,
            authority: authRes.publicView,
            ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
        });
    }

    const safeChart = chartCheck.chart;
    const starSystems = evaluateAll12PalaceStarSystems(safeChart);
    if (!starSystems.ok) {
        return deepFreeze({
            schema: 'b3.private-supporting-bridge.trung-chau-context/1',
            ok: false,
            status: starSystems.status || 'NOT_EVALUABLE',
            reasonCode: starSystems.reasonCode || 'TRUNG_CHAU_EVALUATION_FAILED',
            spoofRejected: false,
            spoofedKeys: [],
            authority: authRes.publicView,
            ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
        });
    }

    const d5Status = authRes.publicView.gates.d5.status;
    const palaces = [];
    const byFunctionId = {};
    const byBranchId = {};

    for (let branchId = 1; branchId <= 12; branchId += 1) {
        const sysEntry = starSystems.byBranchId[branchId];
        const functionId = sysEntry.functionId;
        const zc = buildPalaceZoneContext(safeChart, functionId);
        const lucVuong = compareLucVuongVariantsOnChart(safeChart, functionId);
        const vcdDefaultLayer = evaluateTrungChauVcdVirtualLayer(safeChart, functionId, {
            mode: 'DEFAULT_FAIL_CLOSED_D5',
        });

        const filter14 = (set) => TRACKED_14_SUPPORTING_STARS.filter((id) => set.has(id));
        const hostSupporting14 = filter14(zc.hostSet);
        const oppositeSupporting14 = filter14(zc.oppSet);
        const trineSupporting14 = filter14(zc.trineSet);
        const tamPhuongTuChinhSupporting14 = filter14(zc.tptcSet);

        const isVoChinhDieu = Boolean(sysEntry.isVoChinhDieu);
        // CRITICAL VCD NON-BORROWING INVARIANT:
        // Occupying host majors are strictly actual bản cung majors ([] when VCD).
        // Opposite-palace majors are exposed ONLY under oppositeMajorPreview with borrowedOppositePreviewOnly: true.
        const hostMajorStarIds = isVoChinhDieu ? [] : [...sysEntry.occupyingMajorStarIds];

        const palaceRecord = {
            branchId,
            branchName: zc.targetPalace.branchName ?? DIA_CHI[branchId],
            functionId,
            isThan: Boolean(zc.targetPalace.isThan),
            isVoChinhDieu,
            d5Status,
            d5FailClosedStatus: vcdDefaultLayer.status,
            vcdBorrowingAllowed: d5Status === 'ADOPTED',
            borrowedStarsTreatedAsHost: false,
            borrowedStarsMutateOccupancy: false,
            hostMajorStarIds,
            oppositeMajorPreview: {
                borrowedOppositePreviewOnly: true,
                treatedAsToaThuHost: false,
                d5Status,
                oppositeBranchId: sysEntry.oppositeBranchId,
                previewOppositeMajorStarIds: isVoChinhDieu ? [...sysEntry.rawOppositeMajorStarIds] : [],
            },
            supportingOccupancy: {
                trackedStarUniverse: TRACKED_14_SUPPORTING_STARS,
                host14Ids: hostSupporting14,
                opposite14Ids: oppositeSupporting14,
                tamHopWings14Ids: trineSupporting14,
                tamPhuongTuChinh14Ids: tamPhuongTuChinhSupporting14,
                hostGroups: extractGroupVectorFromSet(zc.hostSet),
                tamPhuongTuChinhGroups: extractGroupVectorFromSet(zc.tptcSet),
            },
            trungChauSystem: {
                classificationKind: sysEntry.classificationKind,
                canonicalEntryId: sysEntry.canonicalEntryId,
                systemId: sysEntry.systemId,
                vcdAxisId: sysEntry.vcdAxisId,
                orbitId: sysEntry.orbitId,
                orbitNumber: sysEntry.orbitNumber,
                poleKey: sysEntry.poleKey,
                extEmptyCount: sysEntry.extEmptyCount,
            },
            lucVuongComparison: {
                stateLucBanTrieu: lucVuong.variants.LUC_BAN_TRIEU.state,
                stateVuongDinhChi: lucVuong.variants.VUONG_DINH_CHI.state,
                variantAgreement: lucVuong.variantAgreement,
                stateAgreement: lucVuong.stateAgreement,
                winnerSelected: null,
                applicableAxisCodes: lucVuong.applicableAxisCodes,
                blockingContracts: lucVuong.blockingContracts,
            },
        };

        palaces.push(palaceRecord);
        byBranchId[branchId] = palaceRecord;
        byFunctionId[functionId] = palaceRecord;
    }

    return deepFreeze({
        schema: 'b3.private-supporting-bridge.trung-chau-context/1',
        ok: true,
        status: 'EVALUATED_STRUCTURAL_MATRIX',
        reasonCode: null,
        spoofRejected: false,
        spoofedKeys: [],
        d5Status,
        d5AuthorityState: 'D5_NOT_ADOPTED',
        vcdNonBorrowingEnforced: true,
        borrowedOppositePreviewOnly: true,
        trungChauGovernance: TRUNG_CHAU_GOVERNANCE_LOCKS,
        orbit: {
            orbitNumber: starSystems.orbit.orbitNumber,
            orbitId: starSystems.orbit.orbitId,
            orbitBranchPairVn: starSystems.orbit.orbitBranchPairVn,
            tuViBranchId: starSystems.orbit.tuViBranchId,
            thienPhuBranchId: starSystems.orbit.thienPhuBranchId,
            populatedSystemCount: starSystems.partition.populatedSystemCount,
            vcdAxisCount: starSystems.partition.vcdAxisCount,
        },
        trackedSupportingStars: TRACKED_14_SUPPORTING_STARS,
        palaces,
        byBranchId,
        byFunctionId,
        authority: authRes.publicView,
        ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
    });
}

// ---- 4. Mệnh–Phúc–Tài–Quan 4-Palace Synthesis Supporting Evidence Vector ------------------------------------------

/**
 * Projects deterministic, structural-only (`prose: null`, `score: null`, `netPolarity: null`)
 * supporting-star predicate evidence across `{ menh, phuc_duc, tai_bach, quan_loc }`, citing exact
 * `unitId`s, live `AUTHORITY_V2` evaluation statuses (`UNRESOLVED` while `MDC-SUP*` are inactive),
 * and Cát/Sát/Lộc Mã structural presence vectors for future M6 synthesis consumption.
 */
export function buildFourPalaceSupportingEvidence(chart, rawP2Units = [], options = undefined) {
    const failFourPalace = (status, reasonCode, spoofRejected, spoofedKeys, authorityView = null) =>
        deepFreeze({
            schema: 'b3.private-supporting-bridge.four-palace-evidence/1',
            ok: false,
            status,
            reasonCode,
            spoofRejected,
            spoofedKeys,
            prose: null,
            score: null,
            netPolarity: null,
            palaces: null,
            allCitedUnitIds: [],
            authority: authorityView,
            ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
        });

    if (arguments.length > 3) {
        return failFourPalace('BLOCKED', 'CALLER_AUTHORITY_SPOOF_REJECTED', true, ['extraPositionalArgs']);
    }

    const authRes = resolveBridgeAuthorityInternal(options, ALLOWED_AUTHORITY_OPTION_KEYS);
    if (authRes.publicView.spoofRejected) {
        return failFourPalace(
            'BLOCKED',
            authRes.publicView.reasonCode,
            true,
            authRes.publicView.spoofedKeys,
            authRes.publicView,
        );
    }

    const chartCheck = validateNormalizedChart(chart);
    if (!chartCheck.ok) {
        return failFourPalace(
            chartCheck.spoofKeys.length > 0 ? 'BLOCKED' : 'NOT_EVALUABLE',
            chartCheck.reasonCode,
            chartCheck.spoofKeys.length > 0,
            chartCheck.spoofKeys,
            authRes.publicView,
        );
    }

    if (!isSafeDenseArray(rawP2Units, 512)) {
        return failFourPalace('NOT_EVALUABLE', 'INVALID_P2_UNITS_ARRAY', false, [], authRes.publicView);
    }

    const parsedUnits = [];
    const seenUnitIds = new Set();
    for (let i = 0; i < rawP2Units.length; i += 1) {
        const uRes = extractPlainP2Unit(rawP2Units[i]);
        if (!uRes.ok) {
            const spoofed = uRes.reasonCode === 'CALLER_AUTHORITY_SPOOF_REJECTED';
            return failFourPalace(
                spoofed ? 'BLOCKED' : 'NOT_EVALUABLE',
                uRes.reasonCode,
                spoofed,
                uRes.spoofKeys ?? [],
                authRes.publicView,
            );
        }
        if (seenUnitIds.has(uRes.p2Unit.unitId)) {
            return failFourPalace('NOT_EVALUABLE', 'DUPLICATE_P2_UNIT_ID', false, [], authRes.publicView);
        }
        seenUnitIds.add(uRes.p2Unit.unitId);
        parsedUnits.push(uRes.p2Unit);
    }

    const safeChart = chartCheck.chart;
    const d4Status = authRes.publicView.gates.d4.status;
    const d5Status = authRes.publicView.gates.d5.status;
    const anySupActive = SUPPORTING_REACHABLE_DECISION_KEYS.some((k) => authRes.activeSet.has(k));

    const unitsByPalace = new Map(FOUR_SYNTHESIS_PALACES.map((p) => [p, []]));
    for (const u of parsedUnits) {
        if (FOUR_SYNTHESIS_SET.has(u.palace)) {
            unitsByPalace.get(u.palace).push(u);
        }
    }

    const palacesOut = {};
    const allCitedIds = [];

    for (const functionId of FOUR_SYNTHESIS_PALACES) {
        const zc = buildPalaceZoneContext(safeChart, functionId);
        const hostMajors = zc.targetPalace.stars
            .filter((s) => s.category === 'chinh_tinh')
            .map((s) => s.starId);
        const oppMajors = zc.oppPalace.stars
            .filter((s) => s.category === 'chinh_tinh')
            .map((s) => s.starId);
        const isVoChinhDieu = hostMajors.length === 0;

        const unitsForPalace = [...unitsByPalace.get(functionId)].sort((a, b) => compareStrings(a.unitId, b.unitId));
        const citedUnits = unitsForPalace.map((p2Unit) => {
            const liveEval = evaluateSupportingPendingUnit({
                p2Unit,
                chart: safeChart,
                active: authRes.activeSet,
            });
            allCitedIds.push(p2Unit.unitId);
            return {
                unitId: p2Unit.unitId,
                starId: p2Unit.starId,
                palace: p2Unit.palace,
                requiredDecisions: [...p2Unit.requiredDecisions],
                statusUnderAuthorityV2: liveEval.status,
                reasons: [...liveEval.reasons],
                hostStarOccupiedInPalace: zc.hostSet.has(p2Unit.starId),
                prose: null,
                score: null,
                netPolarity: null,
                publication: 'WITHHELD',
                interpretationAllowed: false,
            };
        });

        palacesOut[functionId] = {
            functionId,
            branchId: zc.targetPalace.branchId,
            branchName: zc.targetPalace.branchName ?? DIA_CHI[zc.targetPalace.branchId],
            isThan: Boolean(zc.targetPalace.isThan),
            isVoChinhDieu,
            d5Status,
            hostMajorStarIds: isVoChinhDieu ? [] : hostMajors,
            borrowedOppositePreview: {
                borrowedOppositePreviewOnly: true,
                treatedAsToaThuHost: false,
                d5Status,
                previewOppositeMajorStarIds: isVoChinhDieu ? oppMajors : [],
            },
            structuralVectors: {
                host: {
                    ...extractGroupVectorFromSet(zc.hostSet),
                    allSupportingIds: zc.targetPalace.stars
                        .filter((s) => s.category === 'phu_tinh')
                        .map((s) => s.starId)
                        .sort(compareStrings),
                },
                opposite: extractGroupVectorFromSet(zc.oppSet),
                tamHopWings: extractGroupVectorFromSet(zc.trineSet),
                tamPhuongTuChinh: extractGroupVectorFromSet(zc.tptcSet),
            },
            citedUnitIds: citedUnits.map((c) => c.unitId),
            citedUnits,
            prose: null,
            score: null,
            netPolarity: null,
        };
    }

    const corePayload = {
        schema: 'b3.private-supporting-bridge.four-palace-evidence/1',
        ok: true,
        status: 'STRUCTURAL_EVIDENCE_READY_INERT',
        reasonCode: null,
        spoofRejected: false,
        spoofedKeys: [],
        d4SynthesisAuthority: d4Status,
        d5VcdAuthority: d5Status,
        supportingContractsAuthority: anySupActive ? 'PARTIALLY_ACTIVE' : 'UNRESOLVED',
        prose: null,
        score: null,
        netPolarity: null,
        targetPalaces: FOUR_SYNTHESIS_PALACES,
        allCitedUnitIds: sortedUnique(allCitedIds),
        palaces: palacesOut,
        authority: authRes.publicView,
        ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
    };

    const digestSha256 = sha256Canonical(corePayload);
    return deepFreeze({
        ...corePayload,
        digestSha256,
    });
}

// ---- Quarantined Offline Structural Research Helper ---------------------------------------------------------------

/**
 * Quarantined offline structural research comparator across Anti 2 supporting units and Anti 3 Layer-2/3 engines.
 * Strictly tagged `mode: 'OFFLINE_STRUCTURAL_RESEARCH_ONLY'`, `authorityVerified: false`, `publication: 'WITHHELD'`,
 * `interpretationAllowed: false`, `publicServingAllowed: false`, `prose: null`, `score: null`, `netPolarity: null`.
 * Never claims decision adoption or produces user-facing prose.
 */
export function runOfflineSupportingCrossEngineComparison(chart, rawP2Units = [], options = undefined) {
    const offlineLocks = {
        mode: 'OFFLINE_STRUCTURAL_RESEARCH_ONLY',
        authorityVerified: false,
        decisionAdopted: false,
        prose: null,
        score: null,
        netPolarity: null,
        ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
    };

    const failOffline = (status, reasonCode, spoofRejected, spoofedKeys) =>
        deepFreeze({
            schema: 'b3.private-supporting-bridge.offline-comparison/1',
            ok: false,
            status,
            reasonCode,
            spoofRejected,
            spoofedKeys,
            ...offlineLocks,
            unitComparisons: [],
            trungChauContext: null,
            fourPalaceEvidence: null,
        });

    if (arguments.length > 3) {
        return failOffline('BLOCKED', 'CALLER_AUTHORITY_SPOOF_REJECTED', true, ['extraPositionalArgs']);
    }

    if (options !== undefined) {
        if (
            options === null
            || typeof options !== 'object'
            || Array.isArray(options)
            || options instanceof Set
            || options instanceof Map
            || hasHostileDescriptors(options)
        ) {
            return failOffline('BLOCKED', 'CALLER_AUTHORITY_SPOOF_REJECTED', true, ['invalidOptions']);
        }
        const badKeys = Object.getOwnPropertyNames(options).filter((k) => !ALLOWED_OFFLINE_OPTION_KEYS.has(k));
        if (badKeys.length > 0) {
            return failOffline('BLOCKED', 'CALLER_AUTHORITY_SPOOF_REJECTED', true, badKeys.sort(compareStrings));
        }
    }

    const schoolProfileId = isPlainRecord(options) && options.schoolProfileId !== undefined
        ? options.schoolProfileId
        : DEFAULT_V1_SCHOOL_PROFILE_ID;
    const profileCheck = validateSchoolProfileId(schoolProfileId);
    if (!profileCheck.valid) {
        return failOffline('BLOCKED', profileCheck.reasonCode, false, []);
    }

    const chartCheck = validateNormalizedChart(chart);
    if (!chartCheck.ok) {
        return failOffline(
            chartCheck.spoofKeys.length > 0 ? 'BLOCKED' : 'NOT_EVALUABLE',
            chartCheck.reasonCode,
            chartCheck.spoofKeys.length > 0,
            chartCheck.spoofKeys,
        );
    }

    if (!isSafeDenseArray(rawP2Units, 512)) {
        return failOffline('NOT_EVALUABLE', 'INVALID_P2_UNITS_ARRAY', false, []);
    }

    const parsedUnits = [];
    const seenIds = new Set();
    for (let i = 0; i < rawP2Units.length; i += 1) {
        const uRes = extractPlainP2Unit(rawP2Units[i]);
        if (!uRes.ok) {
            const spoofed = uRes.reasonCode === 'CALLER_AUTHORITY_SPOOF_REJECTED';
            return failOffline(spoofed ? 'BLOCKED' : 'NOT_EVALUABLE', uRes.reasonCode, spoofed, uRes.spoofKeys ?? []);
        }
        if (seenIds.has(uRes.p2Unit.unitId)) {
            return failOffline('NOT_EVALUABLE', 'DUPLICATE_P2_UNIT_ID', false, []);
        }
        seenIds.add(uRes.p2Unit.unitId);
        parsedUnits.push(uRes.p2Unit);
    }

    const authOpts = isPlainRecord(options)
        ? {
            ...(options.repoRoot !== undefined ? { repoRoot: options.repoRoot } : {}),
            ...(options.now !== undefined ? { now: options.now } : {}),
        }
        : undefined;
    const liveAuth = resolveBridgeAuthorityInternal(authOpts, ALLOWED_AUTHORITY_OPTION_KEYS);
    const safeChart = chartCheck.chart;

    const unitComparisons = parsedUnits.map((p2Unit) => {
        const liveEval = evaluateSupportingPendingUnit({
            p2Unit,
            chart: safeChart,
            active: liveAuth.activeSet,
        });
        const offlineStructuralProbe = evaluateSupportingPendingUnit({
            p2Unit,
            chart: safeChart,
            active: OFFLINE_RESEARCH_SUP_KEYS,
        });
        const formationProjection = projectSupportingUnitToFormationSignals(safeChart, p2Unit, {
            ...authOpts,
            schoolProfileId: profileCheck.profileId,
        });
        return {
            unitId: p2Unit.unitId,
            starId: p2Unit.starId,
            palace: p2Unit.palace,
            requiredDecisions: [...p2Unit.requiredDecisions],
            liveAuthorityV2Status: liveEval.status,
            liveReasons: [...liveEval.reasons],
            offlineStructuralProbeStatus: offlineStructuralProbe.status,
            offlineStructuralProbeReasons: [...offlineStructuralProbe.reasons],
            structuralZoneAgreement: formationProjection.structuralZoneAgreement === true,
            formationProjection,
            mode: 'OFFLINE_STRUCTURAL_RESEARCH_ONLY',
            authorityVerified: false,
            decisionAdopted: false,
            prose: null,
            score: null,
            netPolarity: null,
            publication: 'WITHHELD',
            interpretationAllowed: false,
            publicServingAllowed: false,
        };
    });

    const trungChauContext = evaluateSupportingTrungChauContext(safeChart, authOpts);
    const fourPalaceEvidence = buildFourPalaceSupportingEvidence(safeChart, parsedUnits, authOpts);

    const payload = {
        schema: 'b3.private-supporting-bridge.offline-comparison/1',
        ok: true,
        status: 'OFFLINE_STRUCTURAL_COMPARISON_COMPLETE',
        reasonCode: null,
        spoofRejected: false,
        spoofedKeys: [],
        schoolProfileId: profileCheck.profileId,
        schoolProfileIsolation: 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI',
        ...offlineLocks,
        liveAuthoritySnapshot: liveAuth.publicView,
        unitComparisons,
        trungChauContext,
        fourPalaceEvidence,
    };

    const digestSha256 = sha256Canonical(payload);
    return deepFreeze({
        ...payload,
        digestSha256,
    });
}
