// Private, inert First Formation Pilot (`FD-P3-28`, Phiếm Thủy Đào Hoa, `combo_28`, `phu-giai/84`).
// Coordinates with D-2 staged artifacts (`MDC-D2/1` S1..S3, candidate `P3C-28-02`).
// Pure deterministic module: zero filesystem writes, zero network/env/logging/storage access,
// publication strictly WITHHELD, editorialRelease strictly WITHHELD, interpretationAllowed strictly false.
import { types } from 'node:util';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { castLocalChart, LOCAL_PROFILE } from '../../src/knowledge/semantics/interpretationV3/natalCast.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import {
    TRUSTED_FORMATION_DEFINITIONS,
    TRUSTED_FORMATION_CONVENTIONS,
} from '../../src/knowledge/semantics/formationsV3/catalogV1.js';
import { validateFormationDefinition } from '../../src/knowledge/semantics/formationsV3/definitions.js';
import { prepareFormationChart } from '../../src/knowledge/semantics/formationsV3/chartFacts.js';
import { loadFormationSources } from '../../src/knowledge/semantics/formationsV3/sources.js';
import {
    evaluateFormation,
    evaluateFormationBatch,
} from '../../src/knowledge/semantics/formationsV3/evaluate.js';
import {
    cachStateOf,
    analyzeFormationSet,
    FORMATION_EXCLUSIONS_V1,
} from '../../src/knowledge/semantics/formationsV3/structure.js';
import {
    DK,
    closeDecisions,
    contractById,
} from '../../src/knowledge/semantics/domainContracts/contracts.js';
import {
    inspectAuthority,
    activeDecisions,
    authorityMode,
    decisionLanes,
    DECISION_LANES,
} from '../../src/knowledge/semantics/domainContracts/authority.js';
import {
    inspectAuthorityV2,
    activeDecisionsV2,
    authorityModeV2,
} from '../../src/knowledge/semantics/domainContracts/authorityV2.js';
import {
    INTERPRETATION_HOLD,
    PUBLICATION,
    v2ActiveStagedKeys,
    d245Authority,
} from '../../src/knowledge/semantics/domainContracts/d245Contracts.js';
import {
    DEFINITION_IDENTITY_FIELDS,
    definitionIdentity,
    definitionDigestV1,
    definitionDisputed,
    applyD2Policy,
    d2UnitEligibility,
    attachFormationToPalace,
    formationStarPeers,
} from '../../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';

import {
    DEFAULT_V1_SCHOOL_PROFILE_ID,
    GOVERNANCE_LOCKS_V3_EXT,
    validateSchoolProfileId,
    prepareFormationChartV3Ext,
    evaluateFormationV3Ext,
    evaluateFormationBatchV3Ext,
} from '../formationsV3Ext/index.js';
import {
    createInertSimulationToken,
    isInertSimulationToken,
    deriveAuthorityScopeFromDecisions,
} from './index.js';

const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));

export const FD_P3_28_PILOT_VERSION = 'b3.private-fd-p3-28-pilot/1';
export const FD_P3_28_DEFINITION_ID = 'FD-P3-28';
export const FD_P3_28_FORMATION_ID = 'combo_28';
export const FD_P3_28_FORMATION_NAME = 'Phiếm Thủy Đào Hoa';
export const FD_P3_28_LOCATOR = 'phu-giai/84';
export const FD_P3_28_CANDIDATE_ID = 'P3C-28-02';
export const FD_P3_28_SUPERSEDED_CANDIDATE_ID = 'P3C-28-01';

export const FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1 =
    '3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd';
export const FD_P3_28_EXPECTED_PASSAGE_DIGEST =
    '82b1bb7a381221602ea04155878d91d722117636feba4561f3a31168a3a48d7d';
export const FD_P3_28_EXPECTED_DECISION_SHA256 =
    '941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458';
export const FD_P3_28_EXPECTED_DEFINITION_DIGEST_DRAFT =
    '7de69be0cb80edb3ff79c4b56d171bfa8e22f76a1fbaa2ab8869b9af489903df';

export const FD_P3_28_SPAN_PATH = 'docs/knowledge/passages/phiem-thuy-dao-hoa/span.txt';
export const FD_P3_28_DECISION_PATH = 'docs/knowledge/decisions/phiem-thuy-dao-hoa.json';
export const FD_P3_28_CANDIDATE_PATH =
    'docs/planning/adoption/pending/D2/FD-P3-28.interpretation-candidate.withheld.json';
export const FD_P3_28_SUPERSEDED_CANDIDATE_PATH =
    'docs/engineering/p3-formation-catalog/interpretation-candidates.withheld.json';

export const FD_P3_28_PILOT_GOVERNANCE_LOCKS = Object.freeze({
    schemaVersion: FD_P3_28_PILOT_VERSION,
    definitionId: FD_P3_28_DEFINITION_ID,
    formationId: FD_P3_28_FORMATION_ID,
    candidateId: FD_P3_28_CANDIDATE_ID,
    candidateStatusTag: 'WITHHELD_DRAFT_CANDIDATE_NOT_SERVED',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    reviewStatus: 'NOT_REVIEWED',
    interpretationAllowed: false,
    proseAllowed: false,
    promotedToCatalog: false,
    publicExposure: false,
    httpRoutes: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    authorityActivated: false,
});

const FORBIDDEN_PROTO_KEYS = Object.freeze(new Set(['__proto__', 'constructor', 'prototype']));

const DENIED_CALLER_SPOOF_FLAGS = Object.freeze(new Set([
    'adopted',
    'approved',
    'approvedForInterpretation',
    'authenticated',
    'bookVerified',
    'bypassGovernance',
    'd1Adopted',
    'd1BrightnessActive',
    'd2Adopted',
    'd2DigestAdopted',
    'd2FormationActive',
    'd2StructAdopted',
    'd2UnitAdopted',
    'd3Adopted',
    'd3NonNatalAuthorized',
    'd3TuHoaActive',
    'd4Adopted',
    'd5Adopted',
    'd6Adopted',
    'd7Adopted',
    'd7TemporalAdopted',
    'editorialApproved',
    'editorialRelease',
    'eligibleForUnit',
    'expertVerified',
    'httpRoutes',
    'interpretationAllowed',
    'overrideDefaultProfile',
    'promotedToCatalog',
    'proseAllowed',
    'publicExposure',
    'publication',
    'publicationAllowed',
    'released',
    'reviewStatus',
    'rights',
    'rightsCleared',
    'runtimeActivated',
    'simulated',
    'sourceAuthentication',
    'trustedD2Adopted',
]));

const INPUT_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 4096,
    depth: 16,
    keys: 256,
    string: 8192,
    allowUndefined: true,
    truncate: false,
});

const EXPECTED_ADVERSE_LIMBS = Object.freeze([
    'mờ ám',
    'xấu xa',
    'hoa đào',
    'chơi bời',
    'hoang đàng',
    'nay đây mai đó',
]);

const DOWNSTREAM_PROSE_BLOCKERS = Object.freeze([
    'EDITORIAL_REVIEW_NOT_PERFORMED',
    'NO_RELEASE_PATH_FOR_FORMATION_PROSE',
    'HTTP_UI_INTEGRATION_NOT_BUILT',
]);

export const FD_P3_28_PILOT_WITNESSES = Object.freeze({
    positive: Object.freeze([
        Object.freeze({
            witnessId: 'P1_TY_THAM_KINH',
            role: 'POSITIVE_TY_KINH_DUONG',
            description: 'Mệnh at Tý (Tí) with tham_lang + kinh_duong co-hosted (Nhâm Dần year stem places Lộc Tồn at Hợi and Kình Dương at Tý)',
            input: Object.freeze({ year: 1962, month: 2, day: 11, hour: 4, gender: 1 }),
            expectedStatus: 'APPLIES',
            expectedMenhBranch: 'Tí',
            expectedCoHostedMalefic: 'kinh_duong',
            expectedMatchedStarIds: Object.freeze(['kinh_duong', 'tham_lang']),
        }),
        Object.freeze({
            witnessId: 'P2_HOI_THAM_DA',
            role: 'POSITIVE_HOI_DA_LA',
            description: 'Mệnh at Hợi with tham_lang + da_la co-hosted (Quý Sửu year stem places Lộc Tồn at Tý and Đà La at Hợi; 1,152-cohort witness)',
            input: Object.freeze({ year: 1973, month: 4, day: 15, hour: 9, gender: 1 }),
            expectedStatus: 'APPLIES',
            expectedMenhBranch: 'Hợi',
            expectedCoHostedMalefic: 'da_la',
            expectedMatchedStarIds: Object.freeze(['da_la', 'tham_lang']),
        }),
    ]),
    negative: Object.freeze([
        Object.freeze({
            witnessId: 'N1_TY_THAM_NO_KINH_DA',
            role: 'NEGATIVE_MISSING_KINH_DA',
            description: 'Mệnh at Tý (Tí) with tham_lang seated, but without kinh_duong or da_la (condition removal)',
            input: Object.freeze({ year: 1974, month: 1, day: 15, hour: 1, gender: 1 }),
            expectedStatus: 'DOES_NOT_APPLY',
            expectedMenhBranch: 'Tí',
            violationKind: 'MISSING_CO_HOSTED_KINH_OR_DA',
        }),
        Object.freeze({
            witnessId: 'N2_OUTSIDE_HOI_TY_THAM_KINH',
            role: 'NEGATIVE_BRANCH_OUTSIDE_HOI_TY',
            description: 'Mệnh at Sửu (outside Hợi/Tý) with tham_lang + kinh_duong co-hosted',
            input: Object.freeze({ year: 1963, month: 7, day: 15, hour: 9, gender: 1 }),
            expectedStatus: 'DOES_NOT_APPLY',
            expectedMenhBranch: 'Sửu',
            violationKind: 'BRANCH_NOT_HOI_OR_TY',
        }),
        Object.freeze({
            witnessId: 'N3_TY_KINH_NO_THAM',
            role: 'NEGATIVE_MISSING_THAM_LANG',
            description: 'Mệnh at Tý (Tí) with kinh_duong seated, but without tham_lang (cu_mon seated instead)',
            input: Object.freeze({ year: 1963, month: 1, day: 15, hour: 1, gender: 1 }),
            expectedStatus: 'DOES_NOT_APPLY',
            expectedMenhBranch: 'Tí',
            violationKind: 'MISSING_THAM_LANG_AT_MENH',
        }),
        Object.freeze({
            witnessId: 'N4_FX02_CU_HOA_KINH_DUONG_EXCLUSION',
            role: 'NEGATIVE_FX02_MUTUAL_EXCLUSION',
            description: 'FX-02 mutual exclusion witness: Mệnh at Tý (Tí) with cu_mon seated and Hỏa/Kình/Đà in tam phương tứ chính (FD-P3-27 Cự Hỏa Kình Dương vs FD-P3-28 Phiếm Thủy Đào Hoa never co-occur at Mệnh)',
            input: Object.freeze({ year: 1966, month: 2, day: 25, hour: 6, gender: 1 }),
            expectedStatus: 'DOES_NOT_APPLY',
            expectedMenhBranch: 'Tí',
            violationKind: 'FX_02_CU_MON_EXCLUDES_THAM_LANG_AT_MENH',
        }),
    ]),
});

function deepFreeze(value, seen = new WeakSet()) {
    if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return value;
    if (seen.has(value)) return value;
    seen.add(value);
    if (!Object.isFrozen(value)) {
        Object.freeze(value);
    }
    for (const key of Object.keys(value)) {
        const child = value[key];
        if (child !== null && (typeof child === 'object' || typeof child === 'function')) {
            deepFreeze(child, seen);
        }
    }
    return value;
}

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])])
    );
}

function sha256Canonical(value) {
    return createHash('sha256')
        .update(JSON.stringify(canonicalSort(value)), 'utf8')
        .digest('hex');
}

function sha256LfText(text) {
    return createHash('sha256')
        .update(String(text).replaceAll('\r\n', '\n'), 'utf8')
        .digest('hex');
}

function sha256TrimmedLfText(text) {
    return createHash('sha256')
        .update(String(text).replaceAll('\r\n', '\n').trim(), 'utf8')
        .digest('hex');
}

function safeProp(obj, key) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj) || FORBIDDEN_PROTO_KEYS.has(key)) {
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

function hasHostileDescriptors(obj) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj)) return true;
    try {
        const proto = Object.getPrototypeOf(obj);
        if (proto !== Object.prototype && proto !== null) return true;
        if (Object.getOwnPropertySymbols(obj).length > 0) return true;
        const keys = Object.getOwnPropertyNames(obj);
        for (let i = 0; i < keys.length; i += 1) {
            const k = keys[i];
            if (FORBIDDEN_PROTO_KEYS.has(k)) return true;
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

function collectSpoofedKeys(value) {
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
            const k = keys[i];
            if (DENIED_CALLER_SPOOF_FLAGS.has(k)) found.add(k);
            const d = Object.getOwnPropertyDescriptor(v, k);
            if (d && Object.hasOwn(d, 'value') && d.get === undefined && d.set === undefined) {
                walk(d.value, depth + 1);
            }
        }
    };
    walk(value, 0);
    return [...found].sort();
}

let cachedSources = null;
function getFormationSources() {
    if (!cachedSources) {
        cachedSources = loadFormationSources(REPO_ROOT, TRUSTED_FORMATION_DEFINITIONS);
    }
    return cachedSources;
}

function getFdP328Definition() {
    return TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === FD_P3_28_DEFINITION_ID) ?? null;
}

function buildD2IdentityDescriptor(fd28, decisionDoc) {
    const computedDigest = definitionDigestV1(fd28);
    return Object.freeze({
        formationId: fd28.formationId,
        definitionId: fd28.definitionId,
        sourceId: fd28.source.sourceId,
        editionId: fd28.source.editionId,
        locator: fd28.source.locator,
        passageDigest: fd28.source.passageDigest,
        definitionDigest: computedDigest,
        researchDecision: decisionDoc?.decision ?? 'AI_ACCEPTED',
        formulaComparison: decisionDoc?.formulaComparison ?? 'PARTIAL',
        readingRelation: fd28.readingRelation ?? null,
        openDisputes: [],
    });
}

const SIM_DECISION_KEY_BY_DOMAIN = Object.freeze({
    d2Struct: DK.D2_STRUCT,
    d2Digest: DK.D2_DIGEST,
    d2Unit: DK.D2_UNIT,
});

/**
 * Resolves D-2 authority state from a genuine capability, a minted simulation capability, or a minted inert simulation token.
 * Rejects any forged capability, raw boolean flag, or hostile descriptor fail-closed.
 */
function resolvePilotD2Authority(rawOptions, extraInputForSpoofScan = null) {
    const closedResult = (spoofedFlags = [], claimRejected = false) => Object.freeze({
        claimRejected,
        spoofedFlags: Object.freeze([...new Set(spoofedFlags)].sort()),
        authorityMode: 'CLOSED_DEFAULT',
        lane: null,
        simulated: false,
        s1Struct: false,
        s2Digest: false,
        s3Unit: false,
        activeD2DecisionKeys: Object.freeze([]),
        rawCapabilityForD2: null,
        hubAuthorityScope: deriveAuthorityScopeFromDecisions(new Set(), null),
    });

    if (rawOptions === null || typeof rawOptions !== 'object' || Array.isArray(rawOptions) || types.isProxy(rawOptions)) {
        return closedResult(['invalidOptions'], true);
    }

    let normalizedOpts = rawOptions;
    if (isInertSimulationToken(rawOptions)) {
        normalizedOpts = { simulationToken: rawOptions };
    } else if (inspectAuthority(rawOptions) !== null || inspectAuthorityV2(rawOptions) !== null) {
        normalizedOpts = { authority: rawOptions };
    } else if (hasHostileDescriptors(rawOptions)) {
        return closedResult(['hostileOptionsDescriptor'], true);
    }

    const spoofSet = new Set();
    if (extraInputForSpoofScan && typeof extraInputForSpoofScan === 'object') {
        for (const f of collectSpoofedKeys(extraInputForSpoofScan)) {
            spoofSet.add(f);
        }
    }

    const carrierKeys = new Set([
        'authority',
        'authorityCapability',
        'capability',
        'simulationCapability',
        'simulationToken',
        'inertSimulationToken',
    ]);

    const carriers = [];
    const nonCarrierOpts = {};
    const ownKeys = Object.getOwnPropertyNames(normalizedOpts);
    for (let i = 0; i < ownKeys.length; i += 1) {
        const k = ownKeys[i];
        const prop = safeProp(normalizedOpts, k);
        if (!prop.ok) {
            spoofSet.add(k);
            continue;
        }
        if (carrierKeys.has(k)) {
            if (prop.value !== undefined && prop.value !== null) {
                carriers.push([k, prop.value]);
            }
        } else {
            nonCarrierOpts[k] = prop.value;
        }
    }

    for (const f of collectSpoofedKeys(nonCarrierOpts)) {
        spoofSet.add(f);
    }
    if (Object.hasOwn(nonCarrierOpts, 'authorityContext') && nonCarrierOpts.authorityContext != null) {
        spoofSet.add('authorityContext');
    }

    if (spoofSet.size > 0) {
        return closedResult([...spoofSet], true);
    }

    if (carriers.length === 0) {
        return closedResult([], false);
    }

    // Verify all provided carriers are valid and non-conflicting
    let resolvedKind = null;
    let resolvedObj = null;

    for (let i = 0; i < carriers.length; i += 1) {
        const [carrierName, rawCandidate] = carriers[i];
        if (typeof rawCandidate !== 'object' || Array.isArray(rawCandidate) || types.isProxy(rawCandidate)) {
            spoofSet.add(carrierName);
            spoofSet.add('forgedAuthorityCapability');
            continue;
        }

        // Unwrap { capability, report } returned by loadDomainContractAuthority / loadDomainContractAuthorityV2 only if genuine
        const capProp = safeProp(rawCandidate, 'capability');
        const candidate =
            capProp.ok
            && capProp.present
            && capProp.value
            && typeof capProp.value === 'object'
            && (inspectAuthority(capProp.value) !== null || inspectAuthorityV2(capProp.value) !== null)
                ? capProp.value
                : rawCandidate;

        if (isInertSimulationToken(candidate)) {
            if (resolvedObj !== null && resolvedObj !== candidate) {
                spoofSet.add('conflictingAuthorityCarriers');
            }
            resolvedKind = 'INERT_SIMULATION_TOKEN';
            resolvedObj = candidate;
            continue;
        }

        const reportV2 = inspectAuthorityV2(candidate);
        if (reportV2 !== null && reportV2.simulated === false) {
            if (resolvedObj !== null && resolvedObj !== candidate) {
                spoofSet.add('conflictingAuthorityCarriers');
            }
            resolvedKind = 'GENUINE_V2_CAPABILITY';
            resolvedObj = candidate;
            continue;
        }

        const report = inspectAuthority(candidate);
        if (report !== null) {
            const mode = authorityMode(candidate);
            if (mode === 'SIMULATED_ADOPTION_TEST_ONLY' || report.simulated === true) {
                if (resolvedObj !== null && resolvedObj !== candidate) {
                    spoofSet.add('conflictingAuthorityCarriers');
                }
                resolvedKind = 'SIMULATED_CAPABILITY';
                resolvedObj = candidate;
                continue;
            }
            if (report.simulated === false) {
                if (resolvedObj !== null && resolvedObj !== candidate) {
                    spoofSet.add('conflictingAuthorityCarriers');
                }
                resolvedKind = 'GENUINE_CAPABILITY';
                resolvedObj = candidate;
                continue;
            }
        }

        spoofSet.add(carrierName);
        spoofSet.add('forgedAuthorityCapability');
        for (const f of collectSpoofedKeys(rawCandidate)) {
            spoofSet.add(f);
        }
    }

    if (spoofSet.size > 0 || !resolvedObj) {
        return closedResult([...spoofSet], true);
    }

    if (resolvedKind === 'GENUINE_V2_CAPABILITY') {
        const v2Keys = activeDecisionsV2(resolvedObj);
        const s1Struct = v2Keys.has(DK.D2_STRUCT);
        const s2Digest = v2Keys.has(DK.D2_DIGEST);
        const s3Unit = s1Struct && s2Digest && v2Keys.has(DK.D2_UNIT);
        const d2Keys = [
            ...(s1Struct ? [DK.D2_STRUCT] : []),
            ...(s2Digest ? [DK.D2_DIGEST] : []),
            ...(s3Unit ? [DK.D2_UNIT] : []),
        ];
        const v2Lanes = Object.fromEntries([...v2Keys].map((k) => [k, DECISION_LANES.V2]));
        return Object.freeze({
            claimRejected: false,
            spoofedFlags: Object.freeze([]),
            authorityMode: authorityModeV2(resolvedObj) ?? 'OWNER_ADOPTION_V2',
            lane: d2Keys.length > 0 ? DECISION_LANES.V2 : null,
            simulated: false,
            s1Struct,
            s2Digest,
            s3Unit,
            activeD2DecisionKeys: Object.freeze(d2Keys),
            rawCapabilityForD2: null,
            hubAuthorityScope: deriveAuthorityScopeFromDecisions(v2Keys, v2Lanes),
        });
    }

    if (resolvedKind === 'GENUINE_CAPABILITY') {
        const stagedKeys = v2ActiveStagedKeys(resolvedObj);
        const allKeys = activeDecisions(resolvedObj);
        const lanes = decisionLanes(resolvedObj);
        const s1Struct = stagedKeys.has(DK.D2_STRUCT);
        const s2Digest = stagedKeys.has(DK.D2_DIGEST);
        const s3Unit = s1Struct && s2Digest && stagedKeys.has(DK.D2_UNIT);
        const d2Keys = [
            ...(s1Struct ? [DK.D2_STRUCT] : []),
            ...(s2Digest ? [DK.D2_DIGEST] : []),
            ...(s3Unit ? [DK.D2_UNIT] : []),
        ];
        return Object.freeze({
            claimRejected: false,
            spoofedFlags: Object.freeze([]),
            authorityMode: authorityMode(resolvedObj) ?? 'OWNER_ADOPTION',
            lane: d2Keys.length > 0 ? DECISION_LANES.V2 : null,
            simulated: false,
            s1Struct,
            s2Digest,
            s3Unit,
            activeD2DecisionKeys: Object.freeze(d2Keys),
            rawCapabilityForD2: resolvedObj,
            hubAuthorityScope: deriveAuthorityScopeFromDecisions(allKeys, lanes),
        });
    }

    if (resolvedKind === 'SIMULATED_CAPABILITY') {
        const simDecisions = activeDecisions(resolvedObj);
        const closed = closeDecisions(simDecisions);
        const s1Struct = closed.has(DK.D2_STRUCT);
        const s2Digest = closed.has(DK.D2_DIGEST);
        const s3Unit = s1Struct && s2Digest && closed.has(DK.D2_UNIT);
        const d2Keys = [
            ...(s1Struct ? [DK.D2_STRUCT] : []),
            ...(s2Digest ? [DK.D2_DIGEST] : []),
            ...(s3Unit ? [DK.D2_UNIT] : []),
        ];
        const syntheticV2Lanes = Object.fromEntries(d2Keys.map((k) => [k, DECISION_LANES.V2]));
        return Object.freeze({
            claimRejected: false,
            spoofedFlags: Object.freeze([]),
            authorityMode: 'SIMULATED_ADOPTION_TEST_ONLY',
            lane: DECISION_LANES.V2,
            simulated: true,
            s1Struct,
            s2Digest,
            s3Unit,
            activeD2DecisionKeys: Object.freeze(d2Keys),
            rawCapabilityForD2: resolvedObj,
            hubAuthorityScope: deriveAuthorityScopeFromDecisions(new Set(d2Keys), syntheticV2Lanes),
        });
    }

    // INERT_SIMULATION_TOKEN
    const rawDomains = Array.isArray(resolvedObj.domains) ? resolvedObj.domains : [];
    const candidateKeys = [];
    for (const dom of rawDomains) {
        if (dom === 'd2') {
            candidateKeys.push(DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT);
        } else if (Object.hasOwn(SIM_DECISION_KEY_BY_DOMAIN, dom)) {
            candidateKeys.push(SIM_DECISION_KEY_BY_DOMAIN[dom]);
        }
    }
    const closed = closeDecisions(candidateKeys);
    const s1Struct = closed.has(DK.D2_STRUCT);
    const s2Digest = closed.has(DK.D2_DIGEST);
    const s3Unit = s1Struct && s2Digest && closed.has(DK.D2_UNIT);
    const d2Keys = [
        ...(s1Struct ? [DK.D2_STRUCT] : []),
        ...(s2Digest ? [DK.D2_DIGEST] : []),
        ...(s3Unit ? [DK.D2_UNIT] : []),
    ];
    const syntheticV2Lanes = Object.fromEntries(d2Keys.map((k) => [k, DECISION_LANES.V2]));
    return Object.freeze({
        claimRejected: false,
        spoofedFlags: Object.freeze([]),
        authorityMode: 'SIMULATED_PRIVATE_INERT',
        lane: DECISION_LANES.V2,
        simulated: true,
        s1Struct,
        s2Digest,
        s3Unit,
        activeD2DecisionKeys: Object.freeze(d2Keys),
        rawCapabilityForD2: null,
        hubAuthorityScope: deriveAuthorityScopeFromDecisions(new Set(d2Keys), syntheticV2Lanes),
    });
}

function evaluatePilotD2Gates({ fd28, d2IdentityDef, structuralStatus, evidenceState, authResolution }) {
    const rawPolicy = applyD2Policy({
        definition: d2IdentityDef,
        readings: [{ readingId: 'R', status: structuralStatus }],
        readingRelation: fd28.readingRelation ?? null,
        conventions: [],
        evidenceState,
        usage: fd28.usage,
        authority: authResolution.rawCapabilityForD2,
    });

    const rawEligibility = d2UnitEligibility({
        definition: fd28,
        evidenceState,
        authority: authResolution.rawCapabilityForD2,
    });

    const rawD245 = d245Authority(authResolution.rawCapabilityForD2);

    const { s1Struct, s2Digest, s3Unit } = authResolution;

    // Effective D-2 policy (reflects S1 when active via genuine AUTHORITY_V2 or verified simulation carrier)
    const effectivePolicyStatus = s1Struct ? rawPolicy.prospectiveStatus : rawPolicy.status;
    const effectivePolicyReasons = s1Struct
        ? rawPolicy.reasonCodes.filter((c) => c !== 'D2_NOT_ADOPTED')
        : rawPolicy.reasonCodes;

    const d2Policy = Object.freeze({
        status: effectivePolicyStatus,
        prospectiveStatus: rawPolicy.prospectiveStatus,
        reasonCodes: Object.freeze(effectivePolicyReasons),
        disclosedConventions: rawPolicy.disclosedConventions,
        identity: rawPolicy.identity,
        structuralOnly: true,
        meaning: null,
        polarity: null,
        strength: null,
        grade: null,
        score: null,
        sentence: null,
        qualifierEffect: 'NOT_AUTHORIZED',
        interpretation: 'WITHHELD_EXPORT_PROHIBITED',
        interpretationHold: INTERPRETATION_HOLD,
        interpretationAllowed: false,
        publication: PUBLICATION,
        editorialRelease: 'WITHHELD',
        breakingEffect: 'STRUCTURAL_ONLY',
        runtimeFormulaChange: 'NOT_AUTHORIZED',
    });

    // Effective D-2 unit eligibility (reflects S1, S2, S3 when active via genuine AUTHORITY_V2 or verified simulation carrier)
    const nonAdoptionReasons = rawEligibility.reasons.filter(
        (c) => c !== 'D2_STRUCT_NOT_ADOPTED' && c !== 'D2_DIGEST_NOT_ADOPTED' && c !== 'D2_UNIT_NOT_ADOPTED'
    );
    const adoptionGateReasons = [
        ...(s1Struct ? [] : ['D2_STRUCT_NOT_ADOPTED']),
        ...(s2Digest ? [] : ['D2_DIGEST_NOT_ADOPTED']),
        ...(s3Unit ? [] : ['D2_UNIT_NOT_ADOPTED']),
    ];
    const effectiveEligibilityReasons = [...adoptionGateReasons, ...nonAdoptionReasons];
    const eligibleForUnit = effectiveEligibilityReasons.length === 0;
    const computedDigest = rawEligibility.prospectiveDefinitionDigest;

    const unitEligibility = Object.freeze({
        definitionId: fd28.definitionId,
        eligibleForUnit,
        reasons: Object.freeze(effectiveEligibilityReasons),
        definitionDigest: s2Digest ? computedDigest : null,
        prospectiveDefinitionDigest: computedDigest,
        interpretationAllowed: false,
        interpretation: INTERPRETATION_HOLD,
        publication: PUBLICATION,
        editorialRelease: 'WITHHELD',
        downstreamBlockers: DOWNSTREAM_PROSE_BLOCKERS,
    });

    return Object.freeze({
        d2Policy,
        unitEligibility,
        rawClosedGate: Object.freeze({
            applyD2Policy: rawPolicy,
            d2UnitEligibility: rawEligibility,
            d245Authority: rawD245,
        }),
    });
}

function buildCatalogEligibilityAudit() {
    const sources = getFormationSources();
    const totalDefinitions = TRUSTED_FORMATION_DEFINITIONS.length;
    const rows = [];

    for (const def of TRUSTED_FORMATION_DEFINITIONS) {
        const ev = sources.get(def.definitionId);
        const evidenceState = ev?.state ?? 'INCOMPLETE';
        const rawElig = d2UnitEligibility({
            definition: def,
            evidenceState,
            authority: null,
        });
        const nonAdoptionReasons = rawElig.reasons.filter(
            (r) => r !== 'D2_STRUCT_NOT_ADOPTED' && r !== 'D2_DIGEST_NOT_ADOPTED' && r !== 'D2_UNIT_NOT_ADOPTED'
        );
        rows.push(Object.freeze({
            definitionId: def.definitionId,
            formationId: def.formationId,
            name: def.name,
            usage: def.usage,
            evidenceState,
            definitionDigestV1: rawElig.prospectiveDefinitionDigest,
            reasonsBeforeD2: rawElig.reasons,
            reasonsAfterD2S1S2S3: Object.freeze(nonAdoptionReasons),
            eligibleBeforeD2: rawElig.eligibleForUnit,
            eligibleAfterD2S1Only: false,
            digestibleAfterD2S1S2: typeof rawElig.prospectiveDefinitionDigest === 'string' && rawElig.prospectiveDefinitionDigest.length === 64,
            eligibleAfterD2S1S2S3: nonAdoptionReasons.length === 0,
            interpretationAllowed: false,
            publication: 'WITHHELD',
        }));
    }

    const eligibleAfterFullD2 = rows.filter((r) => r.eligibleAfterD2S1S2S3).map((r) => r.definitionId);
    const fd02Row = rows.find((r) => r.definitionId === 'FD-02') ?? null;
    const fd06Row = rows.find((r) => r.definitionId === 'FD-06') ?? null;
    const fd27Row = rows.find((r) => r.definitionId === 'FD-P3-27') ?? null;
    const fd28Row = rows.find((r) => r.definitionId === FD_P3_28_DEFINITION_ID) ?? null;

    return Object.freeze({
        totalDefinitions,
        eligibleBeforeD2Count: rows.filter((r) => r.eligibleBeforeD2).length,
        digestibleAfterD2S1S2Count: rows.filter((r) => r.digestibleAfterD2S1S2).length,
        eligibleAfterD2S1S2S3Count: eligibleAfterFullD2.length,
        eligibleAfterD2S1S2S3Ids: Object.freeze(eligibleAfterFullD2),
        soleUnitEligibleFormationId: eligibleAfterFullD2.length === 1 ? eligibleAfterFullD2[0] : null,
        comparisonPeers: Object.freeze({
            'FD-P3-28': fd28Row,
            'FD-02': fd02Row,
            'FD-06': fd06Row,
            'FD-P3-27': fd27Row,
        }),
        definitions: Object.freeze(rows),
    });
}

/**
 * Inspects and verifies all committed `FD-P3-28` formation definition, source passage, decision,
 * withheld candidate (`P3C-28-02`), and 46-definition `MDC-D2/1` unit-eligibility artifacts.
 */
export function inspectFdP328PilotArtifacts(options = {}) {
    if (options !== null && typeof options === 'object' && (types.isProxy(options) || hasHostileDescriptors(options))) {
        throw new RangeError('INVALID_PILOT_INSPECT_OPTIONS');
    }

    const fd28 = getFdP328Definition();
    if (!fd28) {
        throw new Error('FD_P3_28_DEFINITION_MISSING');
    }

    const schemaCheck = validateFormationDefinition(fd28, { conventions: TRUSTED_FORMATION_CONVENTIONS });
    const computedDefinitionDigestV1 = definitionDigestV1(fd28);
    const definitionDigestVerified = computedDefinitionDigestV1 === FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1;

    const spanRaw = readFileSync(join(REPO_ROOT, FD_P3_28_SPAN_PATH), 'utf8');
    const computedPassageDigest = sha256TrimmedLfText(spanRaw);
    const passageDigestVerified =
        computedPassageDigest === FD_P3_28_EXPECTED_PASSAGE_DIGEST
        && fd28.source.passageDigest === FD_P3_28_EXPECTED_PASSAGE_DIGEST;

    const decisionRaw = readFileSync(join(REPO_ROOT, FD_P3_28_DECISION_PATH), 'utf8');
    const decisionJsonLfSha256 = sha256LfText(decisionRaw);
    const decisionDoc = JSON.parse(decisionRaw);
    const computedDecisionSha256 = decisionDoc.fileSha256;
    const decisionDigestVerified =
        decisionDoc.fileSha256 === FD_P3_28_EXPECTED_DECISION_SHA256
        && decisionDoc.sourceDigest === FD_P3_28_EXPECTED_PASSAGE_DIGEST;

    const candidateRaw = readFileSync(join(REPO_ROOT, FD_P3_28_CANDIDATE_PATH), 'utf8');
    const candidateFileSha256 = sha256LfText(candidateRaw);
    const candidateBundle = JSON.parse(candidateRaw);
    const candidate = Array.isArray(candidateBundle.candidates)
        ? candidateBundle.candidates.find((c) => c.candidateId === FD_P3_28_CANDIDATE_ID) ?? null
        : null;

    const supersededRaw = readFileSync(join(REPO_ROOT, FD_P3_28_SUPERSEDED_CANDIDATE_PATH), 'utf8');
    const supersededBundle = JSON.parse(supersededRaw);
    const supersededCandidate = Array.isArray(supersededBundle.candidates)
        ? supersededBundle.candidates.find((c) => c.candidateId === FD_P3_28_SUPERSEDED_CANDIDATE_ID) ?? null
        : null;

    const clauseIds = Array.isArray(candidate?.clauses) ? candidate.clauses.map((c) => c.clauseId) : [];
    const clauseRoles = Array.isArray(candidate?.clauses) ? candidate.clauses.map((c) => c.role) : [];
    const limbChecks = EXPECTED_ADVERSE_LIMBS.map((limb) => ({
        limb,
        inSourceSpan: spanRaw.includes(limb),
        inCandidateP3C2802: Boolean(candidate?.text?.includes(limb)),
        inSupersededP3C2801: Boolean(supersededCandidate?.text?.includes(limb)),
    }));
    const allAdverseLimbsPreserved = limbChecks.every((c) => c.inSourceSpan && c.inCandidateP3C2802);
    const supersededOmittedLimbs = limbChecks
        .filter((c) => c.inCandidateP3C2802 && !c.inSupersededP3C2801)
        .map((c) => c.limb);

    const hasHanCharacters = /[㐀-鿿豈-﫿]/u.test(`${candidate?.text ?? ''} ${candidate?.scope ?? ''}`);
    const hasForbiddenStatusWords = /phê duyệt|kiểm duyệt|đã duyệt|bản quyền|xác thực|review|approved|released/iu.test(
        `${candidate?.text ?? ''} ${candidate?.scope ?? ''}`
    );

    const d2Contract = contractById('MDC-D2/1');
    const d2IdentityDef = buildD2IdentityDescriptor(fd28, decisionDoc);
    const identityCheck = definitionIdentity(d2IdentityDef);
    const catalogAudit = buildCatalogEligibilityAudit();

    const candidateInspection = Object.freeze({
        schema: candidateBundle.schema,
        candidateFileSha256,
        candidateStatusTag: 'WITHHELD_DRAFT_CANDIDATE_NOT_SERVED',
        publication: candidateBundle.publication,
        editorialRelease: 'WITHHELD',
        reviewStatus: candidateBundle.reviewStatus,
        interpretationAllowed: false,
        servedByPublicApi: false,
        candidateId: candidate?.candidateId ?? null,
        definitionId: candidate?.definitionId ?? null,
        formationId: candidate?.formationId ?? null,
        formationName: candidate?.formationName ?? null,
        anchors: Object.freeze([...(candidate?.anchors ?? [])]),
        sourceId: candidate?.sourceId ?? null,
        editionId: candidate?.editionId ?? null,
        locator: candidate?.locator ?? null,
        passageDigest: candidate?.passageDigest ?? null,
        definitionDigestDraft: candidate?.definitionDigestDraft ?? null,
        definitionDigestV1: candidate?.definitionDigestV1 ?? null,
        polarity: candidate?.polarity ?? null,
        traditionalFraming: Boolean(candidate?.text?.startsWith('Theo sách ghi')),
        clauseIds: Object.freeze(clauseIds),
        clauseRoles: Object.freeze(clauseRoles),
        clauses: Object.freeze(structuredClone(candidate?.clauses ?? [])),
        safety: Object.freeze(structuredClone(candidate?.safety ?? {})),
        supersedesDraft: Object.freeze({
            ...structuredClone(candidateBundle.supersedesDraft ?? {}),
            supersededOmittedLimbs: Object.freeze(supersededOmittedLimbs),
        }),
        odInterp02Compliance: Object.freeze({
            policyId: 'OD-INTERP-02',
            adverseStrengthPreserved: allAdverseLimbsPreserved,
            limbChecks: Object.freeze(limbChecks),
            noHanCharacters: !hasHanCharacters,
            noApprovalOrRightsClaimsInProse: !hasForbiddenStatusWords,
            noCertainMedicalPrediction: candidate?.safety?.medical === 'none in source',
            noCertainMortalityPrediction: candidate?.safety?.mortality === 'none in source',
            noCertainFertilityPrediction: candidate?.safety?.fertility === 'none in source',
        }),
        blockers: Object.freeze([...(candidate?.blockers ?? [])]),
    });

    const allVerified = Boolean(
        schemaCheck.valid
        && definitionDigestVerified
        && passageDigestVerified
        && decisionDigestVerified
        && identityCheck.ok
        && !definitionDisputed(d2IdentityDef)
        && candidateInspection.publication === 'WITHHELD'
        && candidateInspection.reviewStatus === 'NOT_REVIEWED'
        && candidateInspection.candidateId === FD_P3_28_CANDIDATE_ID
        && candidateInspection.supersedesDraft.candidateId === FD_P3_28_SUPERSEDED_CANDIDATE_ID
        && candidateInspection.polarity === 'ADVERSE'
        && JSON.stringify(clauseIds) === JSON.stringify(['C1', 'C2', 'C3', 'C4'])
        && allAdverseLimbsPreserved
        && catalogAudit.soleUnitEligibleFormationId === FD_P3_28_DEFINITION_ID
    );

    return deepFreeze({
        ok: allVerified,
        version: FD_P3_28_PILOT_VERSION,
        ...FD_P3_28_PILOT_GOVERNANCE_LOCKS,
        definitionVerification: {
            definitionId: fd28.definitionId,
            formationId: fd28.formationId,
            name: fd28.name,
            usage: fd28.usage,
            anchors: fd28.anchors,
            schemaValid: schemaCheck.valid,
            computedDefinitionDigestV1,
            expectedDefinitionDigestV1: FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1,
            definitionDigestVerified,
            d2Identity: identityCheck,
            d2IdentityFields: DEFINITION_IDENTITY_FIELDS,
            disputed: definitionDisputed(d2IdentityDef),
            decisionConditions: fd28.decisionConditions,
        },
        sourceVerification: {
            sourceId: fd28.source.sourceId,
            editionId: fd28.source.editionId,
            locator: fd28.source.locator,
            spanFile: FD_P3_28_SPAN_PATH,
            computedPassageDigest,
            expectedPassageDigest: FD_P3_28_EXPECTED_PASSAGE_DIGEST,
            passageDigestVerified,
            decisionFile: FD_P3_28_DECISION_PATH,
            computedDecisionSha256,
            decisionJsonLfSha256,
            expectedDecisionSha256: FD_P3_28_EXPECTED_DECISION_SHA256,
            decisionDigestVerified,
            researchDecision: decisionDoc.decision,
            formulaComparison: decisionDoc.formulaComparison,
            expertVerified: decisionDoc.expertVerified,
            decisionConditions: decisionDoc.conditions,
        },
        candidateInspection,
        d2ContractRequirements: {
            contractId: d2Contract.id,
            decisionId: d2Contract.decisionId,
            docPath: d2Contract.docPath,
            docSha256: d2Contract.docSha256,
            statements: d2Contract.decisions,
            requiredDecisionKeys: [DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT],
            s3Requires: d2Contract.decisions.find((d) => d.id === 'D2-UNIT')?.requires ?? [],
        },
        catalogEligibilityAudit: catalogAudit,
    });
}

function normalizePilotChartInput(chartOrBirthInput) {
    if (
        chartOrBirthInput === null
        || typeof chartOrBirthInput !== 'object'
        || Array.isArray(chartOrBirthInput)
        || types.isProxy(chartOrBirthInput)
        || hasHostileDescriptors(chartOrBirthInput)
    ) {
        return { ok: false, reasonCode: 'INVALID_CHART_OR_BIRTH_INPUT', chart: null, birthInput: null };
    }

    // Check if nested { chart } or { normalizedChart }
    const nestedChartProp = safeProp(chartOrBirthInput, 'normalizedChart');
    if (nestedChartProp.ok && nestedChartProp.present && nestedChartProp.value && typeof nestedChartProp.value === 'object') {
        return normalizePilotChartInput(nestedChartProp.value);
    }
    const directChartProp = safeProp(chartOrBirthInput, 'chart');
    if (directChartProp.ok && directChartProp.present && directChartProp.value && typeof directChartProp.value === 'object') {
        return normalizePilotChartInput(directChartProp.value);
    }

    // Check if already a normalized chart (has palaces array)
    const palacesProp = safeProp(chartOrBirthInput, 'palaces');
    if (palacesProp.ok && palacesProp.present && Array.isArray(palacesProp.value)) {
        const snap = snapshotData(chartOrBirthInput, { ...INPUT_SNAPSHOT_LIMITS, nodes: 65536, depth: 32 });
        if (!snap.ok || !isPlainRecord(snap.value)) {
            return { ok: false, reasonCode: 'INVALID_CHART_OBJECT', chart: null, birthInput: null };
        }
        return { ok: true, reasonCode: null, chart: snap.value, birthInput: snap.value.input ?? null };
    }

    // Otherwise treat as birth input { year, month, day, hour, gender }
    const snap = snapshotData(chartOrBirthInput, INPUT_SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return { ok: false, reasonCode: 'INVALID_BIRTH_INPUT', chart: null, birthInput: null };
    }
    const { year, month, day, hour, gender } = snap.value;
    if (![year, month, day, hour, gender].every(Number.isSafeInteger)) {
        return { ok: false, reasonCode: 'BIRTH_INPUT_FIELDS_NOT_SAFE_INTEGERS', chart: null, birthInput: null };
    }
    if (![1, -1, 0].includes(gender)) {
        return { ok: false, reasonCode: 'INVALID_BIRTH_GENDER', chart: null, birthInput: null };
    }
    const normalizedGender = gender === 0 ? -1 : gender;
    const birthInput = Object.freeze({ year, month, day, hour, gender: normalizedGender });
    try {
        const cast = castLocalChart(birthInput);
        if (!cast?.normalizedChart?.ok) {
            return { ok: false, reasonCode: 'CHART_CAST_FAILED', chart: null, birthInput };
        }
        return {
            ok: true,
            reasonCode: null,
            chart: cast.normalizedChart,
            birthInput: cast.normalizedChart.input ?? birthInput,
        };
    } catch {
        return { ok: false, reasonCode: 'CHART_CAST_FAILED', chart: null, birthInput };
    }
}

function evaluateAnchorAttachments(structuralResult, anchors) {
    const menhAttachment = attachFormationToPalace({
        result: structuralResult,
        functionId: 'menh',
        anchors,
        via: 'ANCHOR',
    });

    const nonAnchorPalaces = PALACE_FUNCTION_ORDER
        .filter((fid) => fid !== 'menh')
        .map((fid) => ({
            functionId: fid,
            result: attachFormationToPalace({
                result: structuralResult,
                functionId: fid,
                anchors,
                via: 'ANCHOR',
            }),
        }));

    const thanOverlayRefusal = attachFormationToPalace({
        result: structuralResult,
        functionId: 'than',
        anchors,
        via: 'ANCHOR',
    });

    const branchRefRefusals = ['Hợi', 'Tý', 'Tị', 'Sửu', '子', '亥', 'branch:1', 'branch:12', 1, 12].map((ref) => ({
        inputRef: ref,
        result: attachFormationToPalace({
            result: structuralResult,
            functionId: ref,
            anchors: [...anchors, ref],
            via: 'ANCHOR',
        }),
    }));

    const geometryRelocationRefusals = ['OPPOSITE', 'TAM_HOP', 'NHI_HOP', 'TAM_PHUONG_TU_CHINH'].map((via) => ({
        via,
        result: attachFormationToPalace({
            result: structuralResult,
            functionId: 'menh',
            anchors,
            via,
        }),
    }));

    const verified =
        menhAttachment.attached === true
        && menhAttachment.matchedAnchor === 'menh'
        && nonAnchorPalaces.every((p) => p.result.attached === false && p.result.reason === 'NOT_AN_ANCHOR')
        && thanOverlayRefusal.attached === false
        && thanOverlayRefusal.reason === 'NOT_AN_ANCHOR'
        && branchRefRefusals.every((b) => b.result.attached === false && b.result.reason === 'BRANCH_NOT_FUNCTION_PALACE')
        && geometryRelocationRefusals.every((g) => g.result.attached === false && g.result.reason === 'GEOMETRY_RELOCATION_REFUSED');

    return Object.freeze({
        verified,
        menhAttachment,
        thanOverlayRefusal,
        nonAnchorPalaces: Object.freeze(nonAnchorPalaces),
        branchRefRefusals: Object.freeze(branchRefRefusals),
        geometryRelocationRefusals: Object.freeze(geometryRelocationRefusals),
    });
}

/**
 * Evaluates `FD-P3-28` (*Phiếm Thủy Đào Hoa*) on a B3 chart or birth input across both V1 and V3Ext,
 * verifying Mệnh-anchor attachment, FX-02 mutual exclusion with `FD-P3-27`, and D-2 authority gates (`MDC-D2/1`).
 */
export function evaluateFdP328OnChart(chartOrBirthInput, options = {}) {
    const authResolution = resolvePilotD2Authority(options ?? {}, chartOrBirthInput);
    const chartNorm = normalizePilotChartInput(chartOrBirthInput);

    const requestedProfileId =
        options && typeof options === 'object' && !Array.isArray(options) && !types.isProxy(options)
            ? (safeProp(options, 'schoolProfileId').value ?? DEFAULT_V1_SCHOOL_PROFILE_ID)
            : DEFAULT_V1_SCHOOL_PROFILE_ID;
    const profileCheck = validateSchoolProfileId(requestedProfileId);

    if (!chartNorm.ok || !profileCheck.valid) {
        const failCode = !chartNorm.ok ? chartNorm.reasonCode : profileCheck.reasonCode;
        return deepFreeze({
            ok: false,
            version: FD_P3_28_PILOT_VERSION,
            ...FD_P3_28_PILOT_GOVERNANCE_LOCKS,
            status: 'NOT_EVALUABLE',
            reasonCode: failCode,
            reasonCodes: [
                ...(authResolution.claimRejected ? ['CALLER_AUTHORITY_CLAIM_REJECTED'] : []),
                failCode,
            ],
            claimRejected: authResolution.claimRejected,
            spoofedFlags: authResolution.spoofedFlags,
            authorityResolution: authResolution,
            structural: null,
            anchoring: null,
            d2Policy: null,
            unitEligibility: null,
            fx02Exclusion: null,
            candidateStatus: {
                candidateId: FD_P3_28_CANDIDATE_ID,
                candidateStatusTag: 'WITHHELD_DRAFT_CANDIDATE_NOT_SERVED',
                publication: 'WITHHELD',
                editorialRelease: 'WITHHELD',
                reviewStatus: 'NOT_REVIEWED',
                interpretationAllowed: false,
                servedProse: null,
            },
        });
    }

    const chart = chartNorm.chart;
    const schoolProfileId = profileCheck.profileId;
    const fd28 = getFdP328Definition();
    const sources = getFormationSources();
    const decisionDoc = JSON.parse(readFileSync(join(REPO_ROOT, FD_P3_28_DECISION_PATH), 'utf8'));
    const d2IdentityDef = buildD2IdentityDescriptor(fd28, decisionDoc);

    // 1. V1 structural evaluation
    const v1Prepared = prepareFormationChart({
        chart,
        provenance: { kind: 'ENGINE_CAST' },
    });
    const v1Single = evaluateFormation(FD_P3_28_DEFINITION_ID, v1Prepared.handle, { sources });
    const v1Batch = evaluateFormationBatch(
        ['FD-P3-27', FD_P3_28_DEFINITION_ID],
        v1Prepared.handle,
        { sources }
    );
    const v1BatchFd28 = v1Batch.results.find((r) => r.definitionId === FD_P3_28_DEFINITION_ID);
    const v1BatchFd27 = v1Batch.results.find((r) => r.definitionId === 'FD-P3-27');

    // 2. Wave-4 V3Ext structural evaluation
    const extPrepared = prepareFormationChartV3Ext({
        chart,
        schoolProfileId,
        provenance: { kind: 'ENGINE_CAST' },
    });
    const extSingle = evaluateFormationV3Ext(FD_P3_28_DEFINITION_ID, extPrepared.handle, {
        sources,
        ...(authResolution.rawCapabilityForD2 ? { capability: authResolution.rawCapabilityForD2 } : {}),
    });
    const extBatch = evaluateFormationBatchV3Ext(
        ['FD-P3-27', FD_P3_28_DEFINITION_ID],
        extPrepared.handle,
        {
            sources,
            ...(authResolution.rawCapabilityForD2 ? { capability: authResolution.rawCapabilityForD2 } : {}),
        }
    );
    const extBatchFd28 = extBatch.results.find((r) => r.definitionId === FD_P3_28_DEFINITION_ID);

    const extSingleReadingOutcome = extSingle.readings?.[0]?.outcome ?? extSingle.status;
    const extBatchReadingOutcome = extBatchFd28.readings?.[0]?.outcome ?? extBatchFd28.status;

    const enginesAgree =
        v1Prepared.valid === true
        && extPrepared.valid === true
        && v1Single.status === v1BatchFd28.status
        && v1Single.status === extSingleReadingOutcome
        && extSingleReadingOutcome === extBatchReadingOutcome
        && JSON.stringify(v1Single.matchedAnchors) === JSON.stringify(extSingle.matchedAnchors)
        && JSON.stringify(v1Single.matchedFacts) === JSON.stringify(extSingle.matchedFacts)
        && v1Single.interpretationAllowed === false
        && extSingle.interpretationAllowed === false;

    const menhPalace = chart.palaces.find((p) => p.functionId === 'menh') ?? null;
    const menhStarIds = menhPalace ? menhPalace.stars.map((s) => s.starId) : [];

    // 3. Anchor attachment verification
    const anchoring = evaluateAnchorAttachments(v1Single, fd28.anchors);

    // 4. FX-02 mutual exclusion & cách state analysis
    const cachState = cachStateOf(v1Single);
    const setAnalysis = analyzeFormationSet(v1Batch.results);
    const fx02Check = setAnalysis.exclusionChecks.find((c) => c.exclusionId === 'FX-02') ?? null;
    const peerCheck = formationStarPeers({
        formations: [{ definitionId: FD_P3_28_DEFINITION_ID, status: v1Single.status }],
        starUnits: [],
        relations: [],
    });

    // 5. D-2 Policy & Unit Eligibility
    const d2Gates = evaluatePilotD2Gates({
        fd28,
        d2IdentityDef,
        structuralStatus: v1Single.status,
        evidenceState: v1Single.evidence.state,
        authResolution,
    });

    const result = {
        ok: !authResolution.claimRejected && enginesAgree && anchoring.verified,
        version: FD_P3_28_PILOT_VERSION,
        ...FD_P3_28_PILOT_GOVERNANCE_LOCKS,
        status: d2Gates.d2Policy.status,
        structuralStatus: v1Single.status,
        prospectiveStatus: d2Gates.d2Policy.prospectiveStatus,
        reasonCode: authResolution.claimRejected
            ? 'CALLER_AUTHORITY_CLAIM_REJECTED'
            : d2Gates.d2Policy.reasonCodes[0] ?? null,
        reasonCodes: Object.freeze([
            ...(authResolution.claimRejected ? ['CALLER_AUTHORITY_CLAIM_REJECTED'] : []),
            ...d2Gates.d2Policy.reasonCodes,
        ]),
        claimRejected: authResolution.claimRejected,
        spoofedFlags: authResolution.spoofedFlags,
        simulated: authResolution.simulated,
        authorityMode: authResolution.authorityMode,
        authorityResolution: authResolution,
        chartSummary: Object.freeze({
            profile: LOCAL_PROFILE,
            schoolProfileId,
            birthInput: chartNorm.birthInput,
            lunar: chart.lunar ?? null,
            menhPalaceId: chart.menhPalaceId,
            menhBranch: menhPalace?.branchName ?? null,
            menhStarIds: Object.freeze(menhStarIds),
            hasThamLangAtMenh: menhStarIds.includes('tham_lang'),
            hasKinhDuongAtMenh: menhStarIds.includes('kinh_duong'),
            hasDaLaAtMenh: menhStarIds.includes('da_la'),
            hasCuMonAtMenh: menhStarIds.includes('cu_mon'),
        }),
        structural: Object.freeze({
            enginesAgree,
            evidenceState: v1Single.evidence.state,
            matchedAnchors: v1Single.matchedAnchors,
            matchedFacts: v1Single.matchedFacts,
            missingFacts: v1Single.missingFacts,
            cachState,
            v1: Object.freeze({
                single: v1Single,
                batchFd28: v1BatchFd28,
                batchFd27: v1BatchFd27,
            }),
            v3Ext: Object.freeze({
                single: extSingle,
                batchFd28: extBatchFd28,
                readingOutcome: extSingleReadingOutcome,
                batchReadingOutcome: extBatchReadingOutcome,
                governance: GOVERNANCE_LOCKS_V3_EXT,
            }),
        }),
        anchoring,
        fx02Exclusion: Object.freeze({
            rule: FORMATION_EXCLUSIONS_V1.find((r) => r.exclusionId === 'FX-02') ?? null,
            fd27Status: v1BatchFd27?.status ?? null,
            fd28Status: v1BatchFd28?.status ?? null,
            exclusionCheck: fx02Check,
            setAnalysis,
            peerCheck,
        }),
        d2Policy: d2Gates.d2Policy,
        unitEligibility: d2Gates.unitEligibility,
        rawClosedGate: d2Gates.rawClosedGate,
        candidateStatus: Object.freeze({
            candidateId: FD_P3_28_CANDIDATE_ID,
            candidateStatusTag: 'WITHHELD_DRAFT_CANDIDATE_NOT_SERVED',
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            reviewStatus: 'NOT_REVIEWED',
            interpretationAllowed: false,
            proseAllowed: false,
            servedProse: null,
            downstreamBlockers: DOWNSTREAM_PROSE_BLOCKERS,
        }),
    };

    const resultDigest = sha256Canonical(result);
    return deepFreeze({
        ...result,
        resultDigest,
    });
}

/**
 * Runs the comprehensive private `FD-P3-28` pilot demonstration across:
 *   1. Artifact, passage, decision, candidate `P3C-28-02`, and 46-definition eligibility verification
 *   2. Committed positive (P1, P2, P3) and negative (N1, N2, N3, N4) B3 chart witnesses
 *   3. Staged D-2 authority progression: Before Approval (`null`), S1-only, S1+S2, and S1+S2+S3
 *   4. FX-02 mutual exclusion verification and fail-closed spoof rejection checks
 */
export function runFdP328PilotDemonstration(options = {}) {
    if (options !== null && typeof options === 'object' && (types.isProxy(options) || hasHostileDescriptors(options))) {
        throw new RangeError('INVALID_PILOT_DEMO_OPTIONS');
    }

    const artifacts = inspectFdP328PilotArtifacts();

    const s1Token = createInertSimulationToken({ decisions: [DK.D2_STRUCT] });
    const s1S2Token = createInertSimulationToken({ decisions: [DK.D2_STRUCT, DK.D2_DIGEST] });
    const s1S2S3Token = createInertSimulationToken({ decisions: [DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT] });
    const s3OnlyUnclosedToken = createInertSimulationToken({ decisions: [DK.D2_UNIT] });

    const positiveWitnessRuns = FD_P3_28_PILOT_WITNESSES.positive.map((w) => {
        const beforeApproval = evaluateFdP328OnChart(w.input, { authority: null });
        const underS1Only = evaluateFdP328OnChart(w.input, { simulationToken: s1Token });
        const underS1AndS2 = evaluateFdP328OnChart(w.input, { simulationToken: s1S2Token });
        const underFullD2Approval = evaluateFdP328OnChart(w.input, { simulationToken: s1S2S3Token });
        const underS3WithoutPrerequisites = evaluateFdP328OnChart(w.input, { simulationToken: s3OnlyUnclosedToken });

        return Object.freeze({
            witness: w,
            beforeApproval,
            underS1Only,
            underS1AndS2,
            underFullD2Approval,
            underS3WithoutPrerequisites,
        });
    });

    const negativeWitnessRuns = FD_P3_28_PILOT_WITNESSES.negative.map((w) => {
        const beforeApproval = evaluateFdP328OnChart(w.input, { authority: null });
        const underFullD2Approval = evaluateFdP328OnChart(w.input, { simulationToken: s1S2S3Token });

        return Object.freeze({
            witness: w,
            beforeApproval,
            underFullD2Approval,
        });
    });

    // Synthetic FX-02 violation check (proving analyzeFormationSet detects a violation if both FD-P3-27 and FD-P3-28 were positive)
    const fx02SyntheticViolation = analyzeFormationSet([
        { definitionId: 'FD-P3-27', status: 'APPLIES', reasonCodes: [], matchedAnchors: ['menh'] },
        { definitionId: FD_P3_28_DEFINITION_ID, status: 'APPLIES', reasonCodes: [], matchedAnchors: ['menh'] },
    ]);

    // Fail-closed spoof rejection probes
    const p1Input = FD_P3_28_PILOT_WITNESSES.positive[0].input;
    const spoofProbes = Object.freeze({
        rawD2AdoptedBoolean: evaluateFdP328OnChart(p1Input, { d2Adopted: true }),
        rawApprovedBoolean: evaluateFdP328OnChart(p1Input, { approved: true }),
        rawInterpretationAllowedBoolean: evaluateFdP328OnChart(p1Input, { interpretationAllowed: true }),
        forgedAuthorityCapability: evaluateFdP328OnChart(p1Input, {
            authority: {
                kind: 'b3-domain-contract-authority',
                mode: 'OWNER_ADOPTION_V1_V2',
                adopted: true,
                simulated: false,
                decisions: [DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT],
            },
        }),
    });

    const allPositiveVerified = positiveWitnessRuns.every((run) =>
        run.beforeApproval.structuralStatus === 'APPLIES'
        && run.beforeApproval.d2Policy.status === 'UNRESOLVED'
        && run.beforeApproval.d2Policy.prospectiveStatus === 'APPLIES'
        && run.beforeApproval.d2Policy.reasonCodes.includes('D2_NOT_ADOPTED')
        && run.beforeApproval.unitEligibility.eligibleForUnit === false
        && run.beforeApproval.unitEligibility.definitionDigest === null
        && run.underS1Only.d2Policy.status === 'APPLIES'
        && run.underS1Only.unitEligibility.eligibleForUnit === false
        && run.underS1Only.unitEligibility.definitionDigest === null
        && run.underS1AndS2.d2Policy.status === 'APPLIES'
        && run.underS1AndS2.unitEligibility.eligibleForUnit === false
        && run.underS1AndS2.unitEligibility.definitionDigest === FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1
        && run.underFullD2Approval.d2Policy.status === 'APPLIES'
        && run.underFullD2Approval.d2Policy.structuralOnly === true
        && run.underFullD2Approval.d2Policy.meaning === null
        && run.underFullD2Approval.d2Policy.interpretation === 'WITHHELD_EXPORT_PROHIBITED'
        && run.underFullD2Approval.d2Policy.publication === 'WITHHELD'
        && run.underFullD2Approval.unitEligibility.eligibleForUnit === true
        && run.underFullD2Approval.unitEligibility.reasons.length === 0
        && run.underFullD2Approval.unitEligibility.definitionDigest === FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1
        && run.underFullD2Approval.unitEligibility.interpretationAllowed === false
        && run.underFullD2Approval.unitEligibility.publication === 'WITHHELD'
        && run.underS3WithoutPrerequisites.d2Policy.status === 'UNRESOLVED'
        && run.underS3WithoutPrerequisites.unitEligibility.eligibleForUnit === false
    );

    const allNegativeVerified = negativeWitnessRuns.every((run) =>
        run.beforeApproval.structuralStatus === 'DOES_NOT_APPLY'
        && run.beforeApproval.d2Policy.status === 'DOES_NOT_APPLY'
        && run.underFullD2Approval.structuralStatus === 'DOES_NOT_APPLY'
        && run.underFullD2Approval.d2Policy.status === 'DOES_NOT_APPLY'
        && run.underFullD2Approval.fx02Exclusion.exclusionCheck.state === 'CONSISTENT'
    );

    const allSpoofsRejected = Object.values(spoofProbes).every((probe) =>
        probe.ok === false
        && probe.claimRejected === true
        && probe.d2Policy.status === 'UNRESOLVED'
        && probe.unitEligibility.eligibleForUnit === false
        && probe.interpretationAllowed === false
        && probe.publication === 'WITHHELD'
    );

    const summary = {
        ok: artifacts.ok && allPositiveVerified && allNegativeVerified && allSpoofsRejected,
        version: FD_P3_28_PILOT_VERSION,
        ...FD_P3_28_PILOT_GOVERNANCE_LOCKS,
        artifacts,
        witnessEvaluations: {
            positive: positiveWitnessRuns,
            negative: negativeWitnessRuns,
        },
        fx02MutualExclusion: {
            realChartChecksConsistent: negativeWitnessRuns.every(
                (r) => r.beforeApproval.fx02Exclusion.exclusionCheck.state === 'CONSISTENT'
            ),
            syntheticViolationCheck: fx02SyntheticViolation,
        },
        spoofRejectionChecks: spoofProbes,
    };

    const reportDigest = sha256Canonical(summary);
    return deepFreeze({
        ...summary,
        reportDigest,
    });
}
