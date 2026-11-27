// Private, inert First Formation Pilot (`FD-P3-28`, Phiếm Thủy Đào Hoa, `combo_28`, `phu-giai/84`).
// Coordinates with D-2 staged artifacts (`MDC-D2/1` S1..S3, candidate `P3C-28-02`).
// Pure deterministic module: zero filesystem writes, zero network/env/logging/storage access,
// publication strictly WITHHELD, editorialRelease strictly WITHHELD, interpretationAllowed strictly false.
import { types } from 'node:util';
import { loadTrustRoots, covered } from '../../../scripts/trust/trust-roots.mjs';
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

import {
    P3_PILOT_READINESS_SCHEMA,
    P3_PILOT_REVIEW_BUNDLE_SCHEMA,
    P3_PILOT_CANDIDATE_SCHEMA,
    PILOT_DEFINITION_ID,
    PILOT_FORMATION_ID,
    PILOT_CANDIDATE_ID,
    PILOT_UNIT_ID,
    PILOT_FORMATION_NAME,
    PILOT_CANDIDATE_AUTHORED_PATH,
    PILOT_WITHHELD_CANDIDATE_PATH,
    EXPECTED_FD_P3_28_DEFINITION_DIGEST_V1,
    EXPECTED_PHIEM_THUY_PASSAGE_DIGEST,
    EXPECTED_J1_145_SHA256,
    EXPECTED_J2_278_SHA256,
    EXPECTED_D2_RECORD_SHA256,
    EXPECTED_D8A_ADOPTION_SHA256,
    REQUIRED_PILOT_SERVED_UNDER_KEYS,
    REQUIRED_CANONICAL_D2_KEYS,
    REQUIRED_ADVERSE_LIMBS,
    PILOT_WITNESS_SPECS,
    RUBRIC_CHECKLIST_Q1_Q8,
    verifyP3PilotCandidatePackage,
    buildP3PilotReviewBundle,
    verifyP3PilotStructuralWitnesses,
    evaluateP3PilotRuntimeGate,
    simulateP3PilotReleaseEligibility,
} from '../../src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js';

const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));

export const FD_P3_28_PILOT_VERSION = 'b3.private-fd-p3-28-pilot/1';
export const FD_P3_28_PARITY_SCHEMA = 'b3.private-fd-p3-28-parity/1';
export const FD_P3_28_DEFINITION_ID = 'FD-P3-28';
export const FD_P3_28_FORMATION_ID = 'combo_28';
export const FD_P3_28_FORMATION_NAME = 'Phiếm Thủy Đào Hoa';
export const FD_P3_28_LOCATOR = 'phu-giai/84';
export const FD_P3_28_CANDIDATE_ID = 'P3C-28-02';
export const FD_P3_28_UNIT_ID = 'P3:formation:phiem_thuy_dao_hoa:1';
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
export const FD_P3_28_AUTHORED_PACKAGE_PATH =
    'docs/engineering/release-preparation/p3-pilot-fd-p3-28/candidate.authored.json';
export const FD_P3_28_SUPERSEDED_CANDIDATE_PATH =
    'docs/engineering/p3-formation-catalog/interpretation-candidates.withheld.json';
export const FD_P3_28_V3_RELEASE_PATH =
    'backend/src/knowledge/v3Release/v3-release.v1.json';
export const FD_P3_28_TRUST_ROOTS_PATH =
    'scripts/trust/trust-roots.json';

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
            catalogId: 'P1_TY_SOLO_THAM_KINH',
            role: 'POSITIVE_TY_KINH_DUONG',
            description: 'Mệnh at Tý (Tí) with tham_lang + kinh_duong co-hosted (Nhâm Dần year stem places Lộc Tồn at Hợi and Kình Dương at Tý)',
            input: Object.freeze({ year: 1962, month: 2, day: 11, hour: 4, gender: 1 }),
            expectedStatus: 'APPLIES',
            expectedMenhBranch: 'Tí',
            expectedActiveBranch: 'B1',
            expectedBranchIdLabelPrivate: 'B1_TY_SOLO_THAM_LANG',
            expectedBranchIdLabelPublic: 'B1_TY_SOLO_THAM_LANG_WITH_KINH_OR_DA',
            expectedCoHostedMalefic: 'kinh_duong',
            expectedMatchedStarIds: Object.freeze(['kinh_duong', 'tham_lang']),
        }),
        Object.freeze({
            witnessId: 'P2_HOI_THAM_DA',
            catalogId: 'P2_HOI_LIEM_THAM_DA',
            role: 'POSITIVE_HOI_DA_LA',
            description: 'Mệnh at Hợi with tham_lang + da_la co-hosted (Quý Sửu year stem places Lộc Tồn at Tý and Đà La at Hợi; 1,152-cohort witness)',
            input: Object.freeze({ year: 1973, month: 4, day: 15, hour: 9, gender: 1 }),
            expectedStatus: 'APPLIES',
            expectedMenhBranch: 'Hợi',
            expectedActiveBranch: 'B2',
            expectedBranchIdLabelPrivate: 'B2_HOI_LIEM_THAM_COHOST',
            expectedBranchIdLabelPublic: 'B2_HOI_LIEM_THAM_WITH_KINH_OR_DA',
            expectedCoHostedMalefic: 'da_la',
            expectedMatchedStarIds: Object.freeze(['da_la', 'tham_lang']),
        }),
    ]),
    negative: Object.freeze([
        Object.freeze({
            witnessId: 'N1_TY_THAM_NO_KINH_DA',
            catalogId: 'N1_TY_SOLO_THAM_NO_KINH_DA',
            role: 'NEGATIVE_MISSING_KINH_DA',
            description: 'Mệnh at Tý (Tí) with tham_lang seated, but without kinh_duong or da_la (condition removal)',
            input: Object.freeze({ year: 1974, month: 1, day: 15, hour: 1, gender: 1 }),
            expectedStatus: 'DOES_NOT_APPLY',
            expectedMenhBranch: 'Tí',
            violationKind: 'MISSING_CO_HOSTED_KINH_OR_DA',
        }),
        Object.freeze({
            witnessId: 'N2_OUTSIDE_HOI_TY_THAM_KINH',
            catalogId: 'N3_DAN_THAM_LANG_WITH_KINH',
            role: 'NEGATIVE_BRANCH_OUTSIDE_HOI_TY',
            description: 'Mệnh at Sửu (outside Hợi/Tý) with tham_lang + kinh_duong co-hosted',
            input: Object.freeze({ year: 1963, month: 7, day: 15, hour: 9, gender: 1 }),
            expectedStatus: 'DOES_NOT_APPLY',
            expectedMenhBranch: 'Sửu',
            violationKind: 'BRANCH_NOT_HOI_OR_TY',
        }),
        Object.freeze({
            witnessId: 'N3_TY_KINH_NO_THAM',
            catalogId: 'N4_HOI_WRONG_MAJOR_STAR',
            role: 'NEGATIVE_MISSING_THAM_LANG',
            description: 'Mệnh at Tý (Tí) with kinh_duong seated, but without tham_lang (cu_mon seated instead)',
            input: Object.freeze({ year: 1963, month: 1, day: 15, hour: 1, gender: 1 }),
            expectedStatus: 'DOES_NOT_APPLY',
            expectedMenhBranch: 'Tí',
            violationKind: 'MISSING_THAM_LANG_AT_MENH',
        }),
        Object.freeze({
            witnessId: 'N4_FX02_CU_HOA_KINH_DUONG_EXCLUSION',
            catalogId: 'N2_HOI_LIEM_THAM_NO_KINH_DA',
            role: 'NEGATIVE_FX02_MUTUAL_EXCLUSION',
            description: 'FX-02 mutual exclusion witness: Mệnh at Tý (Tí) with cu_mon seated and Hỏa/Kình/Đà in tam phương tứ chính (FD-P3-27 Cự Hỏa Kình Dương vs FD-P3-28 Phiếm Thủy Đào Hoa never co-occur at Mệnh)',
            input: Object.freeze({ year: 1966, month: 2, day: 25, hour: 6, gender: 1 }),
            expectedStatus: 'DOES_NOT_APPLY',
            expectedMenhBranch: 'Tí',
            violationKind: 'FX_02_CU_MON_EXCLUDES_THAM_LANG_AT_MENH',
        }),
    ]),
});

export const FD_P3_28_WITNESS_CATALOG = Object.freeze([
    Object.freeze({
        witnessId: 'P1_TY_SOLO_THAM_KINH',
        legacyWitnessId: 'P1_TY_THAM_KINH',
        role: 'POSITIVE_TY_KINH_DUONG',
        description: 'Mệnh at Tý (Tí) with solo tham_lang + kinh_duong co-hosted (Arm B1)',
        input: Object.freeze({ year: 1962, month: 2, day: 11, hour: 4, gender: 1 }),
        expectedMatched: true,
        expectedStatus: 'APPLIES',
        expectedActiveBranch: 'B1',
        expectedMenhBranch: 'Tí',
        expectedFailureReason: null,
    }),
    Object.freeze({
        witnessId: 'P2_HOI_LIEM_THAM_DA',
        legacyWitnessId: 'P2_HOI_THAM_DA',
        role: 'POSITIVE_HOI_DA_LA',
        description: 'Mệnh at Hợi with liem_trinh + tham_lang + da_la co-hosted (Arm B2)',
        input: Object.freeze({ year: 1973, month: 4, day: 15, hour: 9, gender: 1 }),
        expectedMatched: true,
        expectedStatus: 'APPLIES',
        expectedActiveBranch: 'B2',
        expectedMenhBranch: 'Hợi',
        expectedFailureReason: null,
    }),
    Object.freeze({
        witnessId: 'N1_TY_SOLO_THAM_NO_KINH_DA',
        legacyWitnessId: 'N1_TY_THAM_NO_KINH_DA',
        role: 'NEGATIVE_TY_MISSING_KINH_DA',
        description: 'Mệnh at Tý (Tí) with solo tham_lang seated, without kinh_duong or da_la',
        input: Object.freeze({ year: 1974, month: 1, day: 15, hour: 1, gender: 1 }),
        expectedMatched: false,
        expectedStatus: 'DOES_NOT_APPLY',
        expectedActiveBranch: null,
        expectedMenhBranch: 'Tí',
        expectedFailureReason: 'MISSING_CO_HOSTED_KINH_OR_DA',
    }),
    Object.freeze({
        witnessId: 'N2_HOI_LIEM_THAM_NO_KINH_DA',
        legacyWitnessId: 'NEG-1-HOI-LIEM-THAM-NO-DA-KINH',
        role: 'NEGATIVE_HOI_MISSING_KINH_DA',
        description: 'Mệnh at Hợi with liem_trinh + tham_lang seated, without kinh_duong or da_la',
        input: Object.freeze({ year: 1960, month: 3, day: 15, hour: 8, gender: 1 }),
        expectedMatched: false,
        expectedStatus: 'DOES_NOT_APPLY',
        expectedActiveBranch: null,
        expectedMenhBranch: 'Hợi',
        expectedFailureReason: 'MISSING_CO_HOSTED_KINH_OR_DA',
    }),
    Object.freeze({
        witnessId: 'N3_DAN_THAM_LANG_WITH_KINH',
        legacyWitnessId: 'N2_OUTSIDE_HOI_TY_THAM_KINH',
        role: 'NEGATIVE_BRANCH_OUTSIDE_HOI_TY',
        description: 'Mệnh outside Hợi/Tý (at Sửu/Dần) with tham_lang seated',
        input: Object.freeze({ year: 1963, month: 7, day: 15, hour: 9, gender: 1 }),
        expectedMatched: false,
        expectedStatus: 'DOES_NOT_APPLY',
        expectedActiveBranch: null,
        expectedMenhBranch: 'Sửu',
        expectedFailureReason: 'BRANCH_NOT_HOI_OR_TY',
    }),
    Object.freeze({
        witnessId: 'N4_HOI_WRONG_MAJOR_STAR',
        legacyWitnessId: 'N3_TY_KINH_NO_THAM',
        role: 'NEGATIVE_MISSING_THAM_LANG',
        description: 'Mệnh at Hợi/Tý with wrong major star (missing tham_lang at Mệnh)',
        input: Object.freeze({ year: 1963, month: 1, day: 15, hour: 1, gender: 1 }),
        expectedMatched: false,
        expectedStatus: 'DOES_NOT_APPLY',
        expectedActiveBranch: null,
        expectedMenhBranch: 'Tí',
        expectedFailureReason: 'MISSING_THAM_LANG_AT_MENH',
    }),
]);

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
    const menhBranchName = menhPalace?.branchName ?? null;
    const isMatched = v1Single.status === 'APPLIES';
    const activeBranch = isMatched
        ? (menhBranchName === 'Tí' || menhBranchName === 'Tý' ? 'B1' : menhBranchName === 'Hợi' ? 'B2' : null)
        : null;
    const activeBranchLabelPrivate =
        activeBranch === 'B1'
            ? 'B1_TY_SOLO_THAM_LANG'
            : activeBranch === 'B2'
              ? 'B2_HOI_LIEM_THAM_COHOST'
              : null;
    const activeBranchLabelPublic =
        activeBranch === 'B1'
            ? 'B1_TY_SOLO_THAM_LANG_WITH_KINH_OR_DA'
            : activeBranch === 'B2'
              ? 'B2_HOI_LIEM_THAM_WITH_KINH_OR_DA'
              : null;
    const isHoiOrTy = menhBranchName === 'Tí' || menhBranchName === 'Tý' || menhBranchName === 'Hợi';
    const hasThamLang = menhStarIds.includes('tham_lang');
    const hasKinhOrDa = menhStarIds.includes('kinh_duong') || menhStarIds.includes('da_la');
    const failureReason = isMatched
        ? null
        : !isHoiOrTy
          ? 'BRANCH_NOT_HOI_OR_TY'
          : !hasThamLang
            ? 'MISSING_THAM_LANG_AT_MENH'
            : !hasKinhOrDa
              ? 'MISSING_CO_HOSTED_KINH_OR_DA'
              : 'CONDITION_NOT_MET';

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

    const isFullD2Unlocked = Boolean(
        authResolution.s1Struct && authResolution.s2Digest && authResolution.s3Unit
    );
    const gateState = authResolution.claimRejected
        ? 'REJECTED_FAIL_CLOSED'
        : isFullD2Unlocked
          ? (authResolution.simulated ? 'SIMULATED_D2_UNLOCKED' : 'OWNER_D2_UNLOCKED')
          : (authResolution.s1Struct || authResolution.s2Digest)
            ? 'PARTIAL_D2_STAGED'
            : 'BLOCKED_PENDING_ADOPTION';

    const result = {
        ok: !authResolution.claimRejected && enginesAgree && anchoring.verified,
        version: FD_P3_28_PILOT_VERSION,
        ...FD_P3_28_PILOT_GOVERNANCE_LOCKS,
        status: d2Gates.d2Policy.status,
        structuralStatus: v1Single.status,
        matched: isMatched,
        activeBranch,
        activeBranchLabelPrivate,
        activeBranchLabelPublic,
        failureReason,
        gateState,
        releaseState: 'WITHHELD',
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
            menhBranch: menhBranchName,
            menhStarIds: Object.freeze(menhStarIds),
            hasThamLangAtMenh: hasThamLang,
            hasKinhDuongAtMenh: menhStarIds.includes('kinh_duong'),
            hasDaLaAtMenh: menhStarIds.includes('da_la'),
            hasCuMonAtMenh: menhStarIds.includes('cu_mon'),
            hasThienLuongAtMenh: menhStarIds.includes('thien_luong'),
        }),
        structural: Object.freeze({
            enginesAgree,
            matched: isMatched,
            activeBranch,
            activeBranchLabelPrivate,
            activeBranchLabelPublic,
            failureReason,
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

const MAJOR_STAR_SET_FOR_PARITY = Object.freeze(new Set([
    'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh',
    'thien_phu', 'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong',
    'that_sat', 'pha_quan',
]));

/**
 * Evaluates a chart or birthInput using Anti 1's public-side structural evaluation logic
 * (`prepareFormationChart` + `evaluateFormation` + `applyD2Policy` with `TRUSTED_FORMATION_DEFINITIONS`
 * and `TRUSTED_FORMATION_CONVENTIONS`), deriving `matched`, `activeBranch` (`B1` vs `B2`), and `failureReason`.
 */
export function evaluateP3PilotStructuralMatch(chartOrBirthInput, options = {}) {
    if (options !== null && typeof options === 'object' && (types.isProxy(options) || hasHostileDescriptors(options))) {
        return deepFreeze({
            ok: false,
            status: 'NOT_EVALUABLE',
            matched: false,
            activeBranch: null,
            failureReason: 'INVALID_CALLER_OPTIONS',
            interpretationAllowed: false,
            publication: 'WITHHELD',
            publicExposure: false,
        });
    }
    const norm = normalizePilotChartInput(chartOrBirthInput);
    if (!norm.ok) {
        return deepFreeze({
            ok: false,
            status: 'NOT_EVALUABLE',
            matched: false,
            activeBranch: null,
            failureReason: norm.reasonCode,
            interpretationAllowed: false,
            publication: 'WITHHELD',
            publicExposure: false,
        });
    }

    const fd28 = getFdP328Definition();
    const sources = getFormationSources();
    const chart = norm.chart;
    const prepared = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
    const evalRes = evaluateFormation(PILOT_DEFINITION_ID, prepared.handle, {
        definitions: [fd28],
        conventions: TRUSTED_FORMATION_CONVENTIONS,
        sources,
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
            openDisputes: [],
        },
        readings: [{ status: evalRes.status }],
        evidenceState: evalRes.evidence?.state ?? 'INCOMPLETE',
        usage: fd28.usage,
        authority: null,
    });

    const menhPalace = chart.palaces.find((p) => p.functionId === 'menh') ?? null;
    const menhBranchId = menhPalace?.branchId ?? null;
    const menhBranchName = menhPalace?.branchName ?? null;
    const starIds = menhPalace ? menhPalace.stars.map((s) => s.starId) : [];
    const majorStarIds = starIds.filter((id) => MAJOR_STAR_SET_FOR_PARITY.has(id));
    const maleficStarIds = starIds.filter((id) => id === 'kinh_duong' || id === 'da_la');

    const matched = evalRes.status === 'APPLIES';
    const activeBranch = matched
        ? (menhBranchId === 1 || menhBranchName === 'Tí' || menhBranchName === 'Tý'
            ? 'B1'
            : menhBranchId === 12 || menhBranchName === 'Hợi'
              ? 'B2'
              : null)
        : null;
    const activeBranchLabel =
        activeBranch === 'B1'
            ? 'B1_TY_SOLO_THAM_LANG_WITH_KINH_OR_DA'
            : activeBranch === 'B2'
              ? 'B2_HOI_LIEM_THAM_WITH_KINH_OR_DA'
              : null;

    const isHoiOrTy = menhBranchId === 1 || menhBranchId === 12 || menhBranchName === 'Tí' || menhBranchName === 'Tý' || menhBranchName === 'Hợi';
    const hasThamLang = starIds.includes('tham_lang');
    const hasKinhOrDa = maleficStarIds.length > 0;
    const failureReason = matched
        ? null
        : !isHoiOrTy
          ? 'BRANCH_NOT_HOI_OR_TY'
          : !hasThamLang
            ? 'MISSING_THAM_LANG_AT_MENH'
            : !hasKinhOrDa
              ? 'MISSING_CO_HOSTED_KINH_OR_DA'
              : 'CONDITION_NOT_MET';

    return deepFreeze({
        ok: prepared.valid === true,
        matched,
        formationStatus: evalRes.status,
        conditionStatus: evalRes.readings?.[0]?.condition?.status ?? null,
        activeBranch,
        activeBranchLabel,
        failureReason,
        menhBranchId,
        menhBranchName,
        majorStarIds,
        maleficStarIds,
        starIds,
        d2InertStatus: d2Res.status,
        d2ProspectiveStatus: d2Res.prospectiveStatus,
        interpretationAllowed: evalRes.interpretationAllowed,
        publication: d2Res.publication,
        publicExposure: false,
    });
}

/**
 * Independently compares Anti 1's public-side pilot (`p3FormationPilotReadiness.js` + `candidate.authored.json`)
 * against Anti 3's private verifier (`fdP328Pilot.js` + `FD-P3-28.interpretation-candidate.withheld.json`)
 * across 7 exact parity dimensions.
 */
// Diagnostic only: this reads a working-tree manifest and grants no authority.
export function inspectFdP328TrustRootCoverage(manifestText) {
    try {
        const manifest = loadTrustRoots(manifestText);
        return Object.freeze({
            manifestValid: true,
            trustRootsRegistersPilotReadiness: covered('backend/src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js', manifest),
            trustRootsRegistersAuthoredCandidate: covered(FD_P3_28_AUTHORED_PACKAGE_PATH, manifest),
        });
    } catch {
        return Object.freeze({ manifestValid: false, trustRootsRegistersPilotReadiness: false, trustRootsRegistersAuthoredCandidate: false });
    }
}

export function verifyFdP328PublicPrivateParity(options = {}) {
    if (
        options === null
        || typeof options !== 'object'
        || Array.isArray(options)
        || types.isProxy(options)
        || hasHostileDescriptors(options)
    ) {
        return deepFreeze({
            schema: FD_P3_28_PARITY_SCHEMA,
            version: FD_P3_28_PILOT_VERSION,
            ok: false,
            parityVerified: false,
            status: 'INVALID_CALLER_OPTIONS',
            reasonCodes: ['INVALID_CALLER_OPTIONS'],
            ...FD_P3_28_PILOT_GOVERNANCE_LOCKS,
        });
    }

    const spoofKeys = collectSpoofedKeys(options);
    if (spoofKeys.length > 0) {
        return deepFreeze({
            schema: FD_P3_28_PARITY_SCHEMA,
            version: FD_P3_28_PILOT_VERSION,
            ok: false,
            parityVerified: false,
            status: 'CALLER_AUTHORITY_CLAIM_REJECTED',
            claimRejected: true,
            spoofedFlags: spoofKeys,
            reasonCodes: ['CALLER_AUTHORITY_CLAIM_REJECTED'],
            ...FD_P3_28_PILOT_GOVERNANCE_LOCKS,
        });
    }

    const repoRoot =
        typeof safeProp(options, 'repoRoot').value === 'string' && safeProp(options, 'repoRoot').value.length > 0
            ? safeProp(options, 'repoRoot').value
            : REPO_ROOT;

    const privateArtifacts = inspectFdP328PilotArtifacts();
    const publicPackageCheck = verifyP3PilotCandidatePackage({ repoRoot });
    const publicWitnessCheck = verifyP3PilotStructuralWitnesses({ repoRoot });
    const publicReviewBundle = buildP3PilotReviewBundle({ repoRoot });

    const authoredRaw = readFileSync(join(repoRoot, FD_P3_28_AUTHORED_PACKAGE_PATH), 'utf8').replaceAll('\r\n', '\n');
    const authoredPkg = JSON.parse(authoredRaw);
    const authoredCandidate = authoredPkg?.candidates?.[0] ?? null;

    const withheldRaw = readFileSync(join(repoRoot, FD_P3_28_CANDIDATE_PATH), 'utf8').replaceAll('\r\n', '\n');
    const withheldFileSha256 = sha256LfText(withheldRaw);
    const withheldPkg = JSON.parse(withheldRaw);
    const withheldCandidate = Array.isArray(withheldPkg?.candidates)
        ? withheldPkg.candidates.find((c) => c.candidateId === FD_P3_28_CANDIDATE_ID) ?? null
        : null;

    const fd28Catalog = getFdP328Definition();

    // -------------------------------------------------------------------------
    // Dimension 1: Formation & Candidate Identity Parity
    // -------------------------------------------------------------------------
    const publicIdentity = Object.freeze({
        formationId: PILOT_DEFINITION_ID,
        internalFormationId: authoredCandidate?.formationId ?? PILOT_FORMATION_ID,
        definitionId: authoredCandidate?.definitionId ?? PILOT_DEFINITION_ID,
        candidateId: authoredCandidate?.candidateId ?? PILOT_CANDIDATE_ID,
        unitId: authoredCandidate?.unitId ?? PILOT_UNIT_ID,
        canonicalNameVi: authoredCandidate?.formationName ?? PILOT_FORMATION_NAME,
        palaceId: authoredCandidate?.anchors?.functionPalaceId ?? null,
    });
    const privateIdentity = Object.freeze({
        formationId: FD_P3_28_DEFINITION_ID,
        internalFormationId: withheldCandidate?.formationId ?? FD_P3_28_FORMATION_ID,
        definitionId: withheldCandidate?.definitionId ?? FD_P3_28_DEFINITION_ID,
        candidateId: withheldCandidate?.candidateId ?? FD_P3_28_CANDIDATE_ID,
        unitId: FD_P3_28_UNIT_ID,
        canonicalNameVi: withheldCandidate?.formationName ?? FD_P3_28_FORMATION_NAME,
        palaceId: withheldCandidate?.anchors?.[0] ?? null,
    });
    const dim1Ok = Boolean(
        publicIdentity.formationId === 'FD-P3-28'
        && privateIdentity.formationId === 'FD-P3-28'
        && publicIdentity.definitionId === 'FD-P3-28'
        && privateIdentity.definitionId === 'FD-P3-28'
        && publicIdentity.internalFormationId === 'combo_28'
        && privateIdentity.internalFormationId === 'combo_28'
        && publicIdentity.candidateId === 'P3C-28-02'
        && privateIdentity.candidateId === 'P3C-28-02'
        && publicIdentity.unitId === 'P3:formation:phiem_thuy_dao_hoa:1'
        && privateIdentity.unitId === 'P3:formation:phiem_thuy_dao_hoa:1'
        && publicIdentity.canonicalNameVi === 'Phiếm Thủy Đào Hoa'
        && privateIdentity.canonicalNameVi === 'Phiếm Thủy Đào Hoa'
        && publicIdentity.palaceId === 'menh'
        && privateIdentity.palaceId === 'menh'
    );
    const identityParity = Object.freeze({
        dimensionId: 'DIM_1_IDENTITY_PARITY',
        ok: dim1Ok,
        formationId: 'FD-P3-28',
        definitionId: 'FD-P3-28',
        internalFormationId: 'combo_28',
        candidateId: 'P3C-28-02',
        unitId: 'P3:formation:phiem_thuy_dao_hoa:1',
        canonicalNameVi: 'Phiếm Thủy Đào Hoa',
        palaceId: 'menh',
        public: publicIdentity,
        private: privateIdentity,
    });

    // -------------------------------------------------------------------------
    // Dimension 2: Definition & Source Digest Parity
    // -------------------------------------------------------------------------
    const j1Source = authoredPkg?.sources?.find((s) => s.id === 'J1:145') ?? null;
    const j2Source = authoredPkg?.sources?.find((s) => s.id === 'J2:278') ?? null;
    const d2Source = authoredPkg?.sources?.find((s) => s.id === 'D2-CONTRACT') ?? null;
    const t1Source = authoredPkg?.sources?.find((s) => s.id === 'T1-PHU-GIAI-84') ?? null;

    const j1Raw = readFileSync(join(repoRoot, j1Source.path), 'utf8').replaceAll('\r\n', '\n');
    const j1Lines = j1Raw.split('\n');
    const j1Span = j1Lines.slice(j1Source.startLine - 1, j1Source.endLine).join('\n');
    const computedJ1SpanSha256 = sha256LfText(j1Span);
    const computedJ1FullFileSha256 = sha256LfText(j1Raw);

    const j2Raw = readFileSync(join(repoRoot, j2Source.path), 'utf8').replaceAll('\r\n', '\n');
    const j2Lines = j2Raw.split('\n');
    const j2Span = j2Lines.slice(j2Source.startLine - 1, j2Source.endLine).join('\n');
    const computedJ2SpanSha256 = sha256LfText(j2Span);
    const computedJ2FullFileSha256 = sha256LfText(j2Raw);

    const d2DocRaw = readFileSync(join(repoRoot, d2Source.path), 'utf8').replaceAll('\r\n', '\n');
    const computedD2RecordSha256 = sha256LfText(d2DocRaw);

    const defDigestMatch =
        privateArtifacts.definitionVerification.computedDefinitionDigestV1 === FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1
        && EXPECTED_FD_P3_28_DEFINITION_DIGEST_V1 === FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1
        && authoredCandidate?.definitionDigestV1 === FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1
        && withheldCandidate?.definitionDigestV1 === FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1
        && authoredPkg?.definitionRef?.definitionDigestV1 === FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1;

    const passageDigestMatch =
        privateArtifacts.sourceVerification.computedPassageDigest === FD_P3_28_EXPECTED_PASSAGE_DIGEST
        && EXPECTED_PHIEM_THUY_PASSAGE_DIGEST === FD_P3_28_EXPECTED_PASSAGE_DIGEST
        && authoredCandidate?.passageDigest === FD_P3_28_EXPECTED_PASSAGE_DIGEST
        && withheldCandidate?.passageDigest === FD_P3_28_EXPECTED_PASSAGE_DIGEST
        && t1Source?.sha256 === FD_P3_28_EXPECTED_PASSAGE_DIGEST;

    const j1DigestMatch =
        computedJ1SpanSha256 === EXPECTED_J1_145_SHA256
        && j1Source?.sha256 === EXPECTED_J1_145_SHA256
        && computedJ1FullFileSha256 === j1Source?.fullFileSha256
        && publicReviewBundle.passageDigests?.['J1:145'] === EXPECTED_J1_145_SHA256;

    const j2DigestMatch =
        computedJ2SpanSha256 === EXPECTED_J2_278_SHA256
        && j2Source?.sha256 === EXPECTED_J2_278_SHA256
        && computedJ2FullFileSha256 === j2Source?.fullFileSha256
        && publicReviewBundle.passageDigests?.['J2:278'] === EXPECTED_J2_278_SHA256;

    const d2RecordDigestMatch =
        computedD2RecordSha256 === EXPECTED_D2_RECORD_SHA256
        && d2Source?.sha256 === EXPECTED_D2_RECORD_SHA256
        && authoredCandidate?.servedUnder?.d2DecisionRecordSha256 === EXPECTED_D2_RECORD_SHA256
        && privateArtifacts.d2ContractRequirements.docSha256 === EXPECTED_D2_RECORD_SHA256;

    const withheldPointerMatch =
        authoredPkg?.definitionRef?.withheldCandidatePath === FD_P3_28_CANDIDATE_PATH
        && authoredPkg?.definitionRef?.withheldCandidateSha256 === withheldFileSha256;

    const dim2Ok = Boolean(
        defDigestMatch
        && passageDigestMatch
        && j1DigestMatch
        && j2DigestMatch
        && d2RecordDigestMatch
        && withheldPointerMatch
    );

    const digestParity = Object.freeze({
        dimensionId: 'DIM_2_DEFINITION_AND_SOURCE_DIGEST_PARITY',
        ok: dim2Ok,
        definitionDigestV1: Object.freeze({
            matched: defDigestMatch,
            expected: FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1,
            publicAuthored: authoredCandidate?.definitionDigestV1 ?? null,
            privateWithheld: withheldCandidate?.definitionDigestV1 ?? null,
            computedFromCatalog: privateArtifacts.definitionVerification.computedDefinitionDigestV1,
        }),
        passageDigest: Object.freeze({
            matched: passageDigestMatch,
            expected: FD_P3_28_EXPECTED_PASSAGE_DIGEST,
            publicAuthored: authoredCandidate?.passageDigest ?? null,
            privateWithheld: withheldCandidate?.passageDigest ?? null,
            computedFromSpan: privateArtifacts.sourceVerification.computedPassageDigest,
        }),
        j1_145: Object.freeze({
            matched: j1DigestMatch,
            spanSha256: computedJ1SpanSha256,
            expectedSpanSha256: EXPECTED_J1_145_SHA256,
            fullFileSha256: computedJ1FullFileSha256,
            expectedFullFileSha256: j1Source?.fullFileSha256 ?? null,
        }),
        j2_278: Object.freeze({
            matched: j2DigestMatch,
            spanSha256: computedJ2SpanSha256,
            expectedSpanSha256: EXPECTED_J2_278_SHA256,
            fullFileSha256: computedJ2FullFileSha256,
            expectedFullFileSha256: j2Source?.fullFileSha256 ?? null,
        }),
        d2DecisionRecord: Object.freeze({
            matched: d2RecordDigestMatch,
            sha256: computedD2RecordSha256,
            expectedSha256: EXPECTED_D2_RECORD_SHA256,
            publicServedUnderSha256: authoredCandidate?.servedUnder?.d2DecisionRecordSha256 ?? null,
            privateContractDocSha256: privateArtifacts.d2ContractRequirements.docSha256,
        }),
        withheldCandidateCrossRef: Object.freeze({
            matched: withheldPointerMatch,
            path: FD_P3_28_CANDIDATE_PATH,
            computedSha256: withheldFileSha256,
            authoredRefSha256: authoredPkg?.definitionRef?.withheldCandidateSha256 ?? null,
        }),
    });

    // -------------------------------------------------------------------------
    // Dimension 3: Cross-Verification of All Witness Charts (Anti 1's 4 × Anti 3's 6 = 10 runs)
    // -------------------------------------------------------------------------
    const anti1WitnessesCrossEvaluated = PILOT_WITNESS_SPECS.map((spec) => {
        const publicEval = evaluateP3PilotStructuralMatch(spec.birthInput);
        const privateEval = evaluateFdP328OnChart(spec.birthInput);
        const expectedMatched = spec.expectedFormationStatus === 'APPLIES';
        const expectedBranch = expectedMatched
            ? (spec.expectedMenhBranchId === 1 ? 'B1' : 'B2')
            : null;
        const agree =
            publicEval.matched === expectedMatched
            && privateEval.matched === expectedMatched
            && publicEval.matched === privateEval.matched
            && publicEval.formationStatus === privateEval.structuralStatus
            && publicEval.activeBranch === expectedBranch
            && privateEval.activeBranch === expectedBranch
            && publicEval.activeBranch === privateEval.activeBranch
            && publicEval.failureReason === privateEval.failureReason
            && publicEval.interpretationAllowed === false
            && privateEval.interpretationAllowed === false;

        return Object.freeze({
            witnessId: spec.witnessId,
            origin: 'ANTI_1_PILOT_WITNESS_SPECS',
            birthInput: spec.birthInput,
            expectedMatched,
            expectedActiveBranch: expectedBranch,
            publicMatched: publicEval.matched,
            privateMatched: privateEval.matched,
            publicStatus: publicEval.formationStatus,
            privateStatus: privateEval.structuralStatus,
            publicActiveBranch: publicEval.activeBranch,
            privateActiveBranch: privateEval.activeBranch,
            publicFailureReason: publicEval.failureReason,
            privateFailureReason: privateEval.failureReason,
            menhBranchName: privateEval.chartSummary.menhBranch,
            agree,
        });
    });

    const anti3WitnessesCrossEvaluated = FD_P3_28_WITNESS_CATALOG.map((w) => {
        const publicEval = evaluateP3PilotStructuralMatch(w.input);
        const privateEval = evaluateFdP328OnChart(w.input);
        const agree =
            publicEval.matched === w.expectedMatched
            && privateEval.matched === w.expectedMatched
            && publicEval.matched === privateEval.matched
            && publicEval.formationStatus === privateEval.structuralStatus
            && publicEval.activeBranch === w.expectedActiveBranch
            && privateEval.activeBranch === w.expectedActiveBranch
            && publicEval.activeBranch === privateEval.activeBranch
            && publicEval.failureReason === w.expectedFailureReason
            && privateEval.failureReason === w.expectedFailureReason
            && publicEval.failureReason === privateEval.failureReason
            && publicEval.interpretationAllowed === false
            && privateEval.interpretationAllowed === false;

        return Object.freeze({
            witnessId: w.witnessId,
            legacyWitnessId: w.legacyWitnessId,
            origin: 'ANTI_3_FD_P3_28_WITNESS_CATALOG',
            birthInput: w.input,
            expectedMatched: w.expectedMatched,
            expectedActiveBranch: w.expectedActiveBranch,
            expectedFailureReason: w.expectedFailureReason,
            publicMatched: publicEval.matched,
            privateMatched: privateEval.matched,
            publicStatus: publicEval.formationStatus,
            privateStatus: privateEval.structuralStatus,
            publicActiveBranch: publicEval.activeBranch,
            privateActiveBranch: privateEval.activeBranch,
            publicFailureReason: publicEval.failureReason,
            privateFailureReason: privateEval.failureReason,
            menhBranchName: privateEval.chartSummary.menhBranch,
            agree,
        });
    });

    const allCrossRuns = [...anti1WitnessesCrossEvaluated, ...anti3WitnessesCrossEvaluated];
    const agreedCount = allCrossRuns.filter((r) => r.agree).length;
    const dim3Ok = Boolean(
        publicWitnessCheck.ok
        && allCrossRuns.length === 10
        && agreedCount === 10
    );

    const witnessCrossVerification = Object.freeze({
        dimensionId: 'DIM_3_WITNESS_CROSS_VERIFICATION',
        ok: dim3Ok,
        totalRuns: allCrossRuns.length,
        agreedRuns: agreedCount,
        agreementRatio: `${agreedCount}/${allCrossRuns.length}`,
        anti1WitnessesEvaluatedByBoth: Object.freeze(anti1WitnessesCrossEvaluated),
        anti3WitnessesEvaluatedByBoth: Object.freeze(anti3WitnessesCrossEvaluated),
        allRuns: Object.freeze(allCrossRuns),
    });

    // -------------------------------------------------------------------------
    // Dimension 4: FX-02 Mutual Exclusion with FD-P3-27 & Explicit Thiên Lương at Mệnh Exclusion Witness
    // -------------------------------------------------------------------------
    const fx02Rule = FORMATION_EXCLUSIONS_V1.find((r) => r.exclusionId === 'FX-02') ?? null;
    const cuMonFx02WitnessInput = FD_P3_28_PILOT_WITNESSES.negative[3].input;
    const cuMonPrivateEval = evaluateFdP328OnChart(cuMonFx02WitnessInput);
    const cuMonPublicEval = evaluateP3PilotStructuralMatch(cuMonFx02WitnessInput);

    // Explicit negative witness where Thiên Lương is seated at Mệnh (Tý) with Kình Dương co-hosted, so FD-P3-28 is excluded
    const thienLuongAtMenhInput = Object.freeze({ year: 1962, month: 8, day: 15, hour: 15, gender: 1 });
    const thienLuongPrivateEval = evaluateFdP328OnChart(thienLuongAtMenhInput);
    const thienLuongPublicEval = evaluateP3PilotStructuralMatch(thienLuongAtMenhInput);

    const syntheticFx02Violation = analyzeFormationSet([
        { definitionId: 'FD-P3-27', status: 'APPLIES', reasonCodes: [], matchedAnchors: ['menh'] },
        { definitionId: FD_P3_28_DEFINITION_ID, status: 'APPLIES', reasonCodes: [], matchedAnchors: ['menh'] },
    ]);
    const syntheticFx02Check = syntheticFx02Violation.exclusionChecks.find((c) => c.exclusionId === 'FX-02') ?? null;

    const dim4Ok = Boolean(
        fx02Rule !== null
        && fx02Rule.left === 'FD-P3-27'
        && fx02Rule.right === 'FD-P3-28'
        && cuMonPrivateEval.structuralStatus === 'DOES_NOT_APPLY'
        && cuMonPublicEval.formationStatus === 'DOES_NOT_APPLY'
        && cuMonPrivateEval.fx02Exclusion.exclusionCheck?.state === 'CONSISTENT'
        && thienLuongPrivateEval.chartSummary.hasThienLuongAtMenh === true
        && thienLuongPrivateEval.chartSummary.hasThamLangAtMenh === false
        && thienLuongPrivateEval.structuralStatus === 'DOES_NOT_APPLY'
        && thienLuongPublicEval.formationStatus === 'DOES_NOT_APPLY'
        && thienLuongPrivateEval.failureReason === 'MISSING_THAM_LANG_AT_MENH'
        && thienLuongPublicEval.failureReason === 'MISSING_THAM_LANG_AT_MENH'
        && thienLuongPrivateEval.fx02Exclusion.exclusionCheck?.state === 'CONSISTENT'
        && syntheticFx02Check?.state === 'VIOLATED'
    );

    const fx02MutualExclusionParity = Object.freeze({
        dimensionId: 'DIM_4_FX02_MUTUAL_EXCLUSION_PARITY',
        ok: dim4Ok,
        exclusionId: 'FX-02',
        peerDefinitionId: 'FD-P3-27',
        rule: fx02Rule,
        cuMonWitness: Object.freeze({
            birthInput: cuMonFx02WitnessInput,
            menhBranch: cuMonPrivateEval.chartSummary.menhBranch,
            hasCuMonAtMenh: cuMonPrivateEval.chartSummary.hasCuMonAtMenh,
            hasThamLangAtMenh: cuMonPrivateEval.chartSummary.hasThamLangAtMenh,
            publicStatus: cuMonPublicEval.formationStatus,
            privateStatus: cuMonPrivateEval.structuralStatus,
            fx02State: cuMonPrivateEval.fx02Exclusion.exclusionCheck?.state ?? null,
        }),
        thienLuongAtMenhWitness: Object.freeze({
            witnessId: 'NEG_FX02_THIEN_LUONG_AT_MENH',
            birthInput: thienLuongAtMenhInput,
            menhBranch: thienLuongPrivateEval.chartSummary.menhBranch,
            menhStarIds: thienLuongPrivateEval.chartSummary.menhStarIds,
            hasThienLuongAtMenh: thienLuongPrivateEval.chartSummary.hasThienLuongAtMenh,
            hasThamLangAtMenh: thienLuongPrivateEval.chartSummary.hasThamLangAtMenh,
            publicMatched: thienLuongPublicEval.matched,
            privateMatched: thienLuongPrivateEval.matched,
            publicStatus: thienLuongPublicEval.formationStatus,
            privateStatus: thienLuongPrivateEval.structuralStatus,
            failureReason: thienLuongPrivateEval.failureReason,
            fx02State: thienLuongPrivateEval.fx02Exclusion.exclusionCheck?.state ?? null,
        }),
        syntheticDoubleAppliesCheck: Object.freeze({
            exclusionId: syntheticFx02Check?.exclusionId ?? null,
            state: syntheticFx02Check?.state ?? null,
        }),
    });

    // -------------------------------------------------------------------------
    // Dimension 5: D-2 Authority Gate Parity (Live Fail-Closed vs Inert Simulation)
    // -------------------------------------------------------------------------
    const p1BirthInput = FD_P3_28_WITNESS_CATALOG[0].input;
    const livePublicGate = evaluateP3PilotRuntimeGate();
    const livePrivateEval = evaluateFdP328OnChart(p1BirthInput);

    const v3ReleaseRaw = readFileSync(join(repoRoot, FD_P3_28_V3_RELEASE_PATH), 'utf8');
    const zeroV3ReleaseLeak = Boolean(
        !v3ReleaseRaw.includes('FD-P3-28')
        && !v3ReleaseRaw.includes('P3C-28-02')
        && !v3ReleaseRaw.includes('P3C-28-01')
        && !v3ReleaseRaw.includes('phiem_thuy_dao_hoa')
        && !v3ReleaseRaw.includes('Phiếm Thủy Đào Hoa')
    );

    const canonicalD2Keys = Object.freeze([DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT]);
    const specD2StatementAliases = Object.freeze(['MDC-D2/1#D2-1', 'MDC-D2/1#D2-3', 'MDC-D2/1#D2-4']);
    const d2KeyCorrespondence = Object.freeze({
        'MDC-D2/1#D2-1': DK.D2_STRUCT,
        'MDC-D2/1#D2-3': DK.D2_DIGEST,
        'MDC-D2/1#D2-4': DK.D2_UNIT,
    });

    const simTokenD2 = createInertSimulationToken({ domains: ['D-2'] });
    const simulatedPrivateEval = evaluateFdP328OnChart(p1BirthInput, { simulationToken: simTokenD2 });

    const liveFailClosedParity = Boolean(
        livePublicGate.status === 'BLOCKED_PENDING_ADOPTION'
        && livePublicGate.d2Adopted === false
        && livePublicGate.eligibleForUnit === false
        && livePublicGate.interpretationAllowed === false
        && livePublicGate.publication === 'WITHHELD'
        && livePublicGate.publicProse === null
        && livePrivateEval.gateState === 'BLOCKED_PENDING_ADOPTION'
        && livePrivateEval.releaseState === 'WITHHELD'
        && livePrivateEval.d2Policy.status === 'UNRESOLVED'
        && livePrivateEval.unitEligibility.eligibleForUnit === false
        && livePrivateEval.interpretationAllowed === false
        && livePrivateEval.publicExposure === false
        && livePrivateEval.publication === 'WITHHELD'
        && JSON.stringify([...REQUIRED_CANONICAL_D2_KEYS].sort())
            === JSON.stringify([...privateArtifacts.d2ContractRequirements.requiredDecisionKeys].sort())
        && zeroV3ReleaseLeak
    );

    const inertSimulationParity = Boolean(
        simulatedPrivateEval.simulated === true
        && simulatedPrivateEval.gateState === 'SIMULATED_D2_UNLOCKED'
        && simulatedPrivateEval.releaseState === 'WITHHELD'
        && simulatedPrivateEval.d2Policy.status === 'APPLIES'
        && simulatedPrivateEval.unitEligibility.eligibleForUnit === true
        && simulatedPrivateEval.unitEligibility.definitionDigest === FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1
        && simulatedPrivateEval.interpretationAllowed === false
        && simulatedPrivateEval.publicExposure === false
        && simulatedPrivateEval.publication === 'WITHHELD'
        && simulatedPrivateEval.candidateStatus.servedProse === null
    );

    const dim5Ok = Boolean(liveFailClosedParity && inertSimulationParity);

    const authorityGateParity = Object.freeze({
        dimensionId: 'DIM_5_D2_AUTHORITY_GATE_PARITY',
        ok: dim5Ok,
        requiredCanonicalD2DecisionKeys: canonicalD2Keys,
        requiredD2StatementKeys: specD2StatementAliases,
        d2KeyCorrespondence,
        pilotServedUnderAliases: REQUIRED_PILOT_SERVED_UNDER_KEYS,
        zeroV3ReleaseLeak,
        liveMode: Object.freeze({
            ok: liveFailClosedParity,
            releaseState: 'WITHHELD',
            interpretationAllowed: false,
            publicExposure: false,
            publicGate: livePublicGate,
            privateGateState: livePrivateEval.gateState,
            privateD2PolicyStatus: livePrivateEval.d2Policy.status,
            privateEligibleForUnit: livePrivateEval.unitEligibility.eligibleForUnit,
            privateReasons: livePrivateEval.unitEligibility.reasons,
        }),
        simulatedUnlockMode: Object.freeze({
            ok: inertSimulationParity,
            gateState: simulatedPrivateEval.gateState,
            releaseState: simulatedPrivateEval.releaseState,
            d2PolicyStatus: simulatedPrivateEval.d2Policy.status,
            eligibleForUnit: simulatedPrivateEval.unitEligibility.eligibleForUnit,
            definitionDigest: simulatedPrivateEval.unitEligibility.definitionDigest,
            interpretationAllowed: simulatedPrivateEval.interpretationAllowed,
            publicExposure: simulatedPrivateEval.publicExposure,
            publication: simulatedPrivateEval.publication,
            servedProse: simulatedPrivateEval.candidateStatus.servedProse,
        }),
    });

    // -------------------------------------------------------------------------
    // Dimension 6: Classical Polarity & Editorial Integrity Parity
    // -------------------------------------------------------------------------
    const publicMainParagraph = authoredCandidate?.editorial?.paragraphs?.[0] ?? '';
    const privateMainText = withheldCandidate?.text ?? '';
    const verbatimProseMatch = publicMainParagraph.length > 0 && publicMainParagraph === privateMainText;

    const simPendingReview = simulateP3PilotReleaseEligibility({
        repoRoot,
        simulatedActiveKeys: REQUIRED_PILOT_SERVED_UNDER_KEYS,
        simulatedReview: null,
    });
    const aiNoDecisionPreserved = Boolean(
        authoredPkg?.reviewStatus === 'NOT_REVIEWED'
        && withheldPkg?.reviewStatus === 'NOT_REVIEWED'
        && publicReviewBundle.reviewStatus === 'NOT_REVIEWED'
        && simPendingReview.status === 'WITHHELD_PENDING_EDITORIAL_REVIEW'
        && Array.isArray(simPendingReview.reasonCodes)
        && simPendingReview.reasonCodes.includes('AI_NO_DECISION')
    );

    const allSentenceMapCiteJ1J2 = Array.isArray(authoredCandidate?.sentenceMap)
        && authoredCandidate.sentenceMap.length === 8
        && authoredCandidate.sentenceMap.every(
            (m) =>
                Array.isArray(m.sourceIds)
                && m.sourceIds.includes('T1-PHU-GIAI-84')
                && m.sourceIds.includes('J1:145')
                && m.sourceIds.includes('J2:278')
        );

    const allAdverseLimbsInBoth = EXPECTED_ADVERSE_LIMBS.every(
        (limb) => publicMainParagraph.includes(limb) && privateMainText.includes(limb)
    );

    const dim6Ok = Boolean(
        authoredCandidate?.polarity === 'ADVERSE'
        && authoredCandidate?.valence === 'UNFAVOURABLE'
        && withheldCandidate?.polarity === 'ADVERSE'
        && Array.isArray(withheldCandidate?.favourableLimbs)
        && withheldCandidate.favourableLimbs.length === 0
        && verbatimProseMatch
        && allAdverseLimbsInBoth
        && allSentenceMapCiteJ1J2
        && aiNoDecisionPreserved
        && privateArtifacts.candidateInspection.odInterp02Compliance.adverseStrengthPreserved === true
        && privateArtifacts.candidateInspection.odInterp02Compliance.noHanCharacters === true
    );

    const polarityAndEditorialParity = Object.freeze({
        dimensionId: 'DIM_6_CLASSICAL_POLARITY_AND_EDITORIAL_INTEGRITY_PARITY',
        ok: dim6Ok,
        normalizedPolarity: 'adverse_only',
        publicPolarity: authoredCandidate?.polarity ?? null,
        publicValence: authoredCandidate?.valence ?? null,
        privatePolarity: withheldCandidate?.polarity ?? null,
        privateFavourableLimbsCount: withheldCandidate?.favourableLimbs?.length ?? null,
        verbatimPrimaryParagraphMatch: verbatimProseMatch,
        allAdverseLimbsPreservedInBoth: allAdverseLimbsInBoth,
        comparativeCitationsJ1J2Verified: allSentenceMapCiteJ1J2,
        aiNoDecisionReviewPlaceholderVerified: aiNoDecisionPreserved,
        publicReviewStatus: authoredPkg?.reviewStatus ?? null,
        privateReviewStatus: withheldPkg?.reviewStatus ?? null,
        simulatedMissingReviewReasonCodes: simPendingReview.reasonCodes,
    });

    // -------------------------------------------------------------------------
    // Dimension 7: Governance Audit Observation Tracking (handoffObservations)
    // -------------------------------------------------------------------------
    let trustRootsRaw = '';
    try {
        trustRootsRaw = readFileSync(join(repoRoot, FD_P3_28_TRUST_ROOTS_PATH), 'utf8');
    } catch {
        trustRootsRaw = '';
    }
    const { manifestValid, trustRootsRegistersPilotReadiness, trustRootsRegistersAuthoredCandidate } = inspectFdP328TrustRootCoverage(trustRootsRaw);

    const handoffObservations = Object.freeze([
        Object.freeze({
            observationId: 'OBS-FD-P3-28-01',
            category: 'BRANCH_ARM_ID_LABEL_CONVENTION',
            severity: 'INFO_NON_BLOCKING',
            targetOwner: 'Anti 1',
            summary:
                'Branch arm identifier labels differ between private and public pilot conventions (`B1_TY_SOLO_THAM_LANG` vs `B1_TY_SOLO_THAM_LANG_WITH_KINH_OR_DA`, and `B2_HOI_LIEM_THAM_COHOST` vs `B2_HOI_LIEM_THAM_WITH_KINH_OR_DA` / `POSITIVE_ARM_1` vs `POSITIVE_TY_KINH_DUONG`), while structural evaluation semantics are 100% identical across all 10 cross-evaluated witness runs.',
            privateRepresentation: Object.freeze({
                arm1: 'B1_TY_SOLO_THAM_LANG',
                arm2: 'B2_HOI_LIEM_THAM_COHOST',
                witnessRoles: Object.freeze(['POSITIVE_TY_KINH_DUONG', 'POSITIVE_HOI_DA_LA']),
            }),
            publicRepresentation: Object.freeze({
                arm1: 'B1_TY_SOLO_THAM_LANG_WITH_KINH_OR_DA',
                arm2: 'B2_HOI_LIEM_THAM_WITH_KINH_OR_DA',
                witnessKinds: Object.freeze(['POSITIVE_ARM_1', 'POSITIVE_ARM_2']),
            }),
            recommendedAction:
                'Maintain canonical B1/B2 arm mapping in parity bridge or align descriptive arm labels during post-adoption release packaging.',
        }),
        Object.freeze({
            observationId: 'OBS-FD-P3-28-02',
            category: 'TRUST_ROOTS_REGISTRATION_READINESS',
            severity: 'INFO_PRE_ADOPTION_GATE',
            targetOwner: 'Anti 1',
            summary:
                'Working-tree trust-root coverage is a protection observation only; it neither authenticates the manifest nor grants D-2 adoption or publication authority.',
            trustRootsPath: FD_P3_28_TRUST_ROOTS_PATH,
            p3FormationPilotReadinessRegistered: trustRootsRegistersPilotReadiness,
            candidateAuthoredJsonRegistered: trustRootsRegistersAuthoredCandidate,
            recommendedAction:
                'Verify trusted-base protection independently and retain the existing adoption and editorial gates.',
        }),
        Object.freeze({
            observationId: 'OBS-FD-P3-28-03',
            category: 'ANCHOR_AND_D2_KEY_SCHEMA_REPRESENTATION',
            severity: 'INFO_NON_BLOCKING',
            targetOwner: 'Anti 1',
            summary:
                'FD-P3-28.interpretation-candidate.withheld.json encodes anchors as ["menh"] and polarity as "ADVERSE" with single text/scope fields, whereas candidate.authored.json encodes structured anchors ({ functionPalaceId: "menh", hostStarId: "tham_lang", ... }), polarity: "ADVERSE" + valence: "UNFAVOURABLE", 8 EDITORIAL_FIELDS with sentenceMap, and maps pilotDecisionKeys (MDC-D2/1#D2-CAT, MDC-D2/1#D2-ELIG, MDC-D8A/1#D8A-SOLO) to canonical D-2 keys (MDC-D2/1#D2-STRUCT, MDC-D2/1#D2-DIGEST, MDC-D2/1#D2-UNIT).',
            privateWithheldAnchors: withheldCandidate?.anchors ?? null,
            publicAuthoredAnchors: authoredCandidate?.anchors ?? null,
            keyMapping: authoredCandidate?.servedUnder?.keyMapping ?? null,
            recommendedAction:
                'Preserve both representations: withheld candidate serves as the D-2 contract draft witness while candidate.authored.json serves as the V3 editorial review bundle input.',
        }),
    ]);

    const dim7Ok = Boolean(
        handoffObservations.length === 3
        && handoffObservations.every((o) => typeof o.observationId === 'string' && o.summary.length > 0)
        && manifestValid
        && trustRootsRegistersPilotReadiness
    );

    const governanceObservationTracking = Object.freeze({
        dimensionId: 'DIM_7_GOVERNANCE_OBSERVATION_TRACKING',
        ok: dim7Ok,
        trustRootsPath: FD_P3_28_TRUST_ROOTS_PATH,
        manifestValid,
        trustRootsRegistersPilotReadiness,
        trustRootsRegistersAuthoredCandidate,
        observationCount: handoffObservations.length,
        handoffObservations,
    });

    const allDimensionsOk = Boolean(
        publicPackageCheck.ok
        && privateArtifacts.ok
        && dim1Ok
        && dim2Ok
        && dim3Ok
        && dim4Ok
        && dim5Ok
        && dim6Ok
        && dim7Ok
    );

    const reportCore = {
        schema: FD_P3_28_PARITY_SCHEMA,
        version: FD_P3_28_PILOT_VERSION,
        ok: allDimensionsOk,
        parityVerified: allDimensionsOk,
        status: allDimensionsOk ? 'PARITY_VERIFIED_INERT_WITHHELD' : 'PARITY_MISMATCH',
        ...FD_P3_28_PILOT_GOVERNANCE_LOCKS,
        defaultSchoolProfileId: DEFAULT_V1_SCHOOL_PROFILE_ID,
        authoredPackagePath: FD_P3_28_AUTHORED_PACKAGE_PATH,
        withheldCandidatePath: FD_P3_28_CANDIDATE_PATH,
        dimensions: Object.freeze({
            identityParity,
            digestParity,
            witnessCrossVerification,
            fx02MutualExclusionParity,
            authorityGateParity,
            polarityAndEditorialParity,
            governanceObservationTracking,
        }),
        handoffObservations,
    };

    const parityDigest = sha256Canonical(reportCore);
    return deepFreeze({
        ...reportCore,
        parityDigest,
    });
}

/**
 * Verifies complete private `FD-P3-28` pilot readiness, combining `runFdP328PilotDemonstration`
 * with `publicPrivateParity` from `verifyFdP328PublicPrivateParity` while keeping all existing fields
 * 100% backward-compatible.
 */
export function verifyFdP328PilotReadiness(options = {}) {
    if (options !== null && typeof options === 'object' && (types.isProxy(options) || hasHostileDescriptors(options))) {
        throw new RangeError('INVALID_PILOT_READINESS_OPTIONS');
    }
    const demo = runFdP328PilotDemonstration(options);
    const publicPrivateParity = verifyFdP328PublicPrivateParity(options);
    return deepFreeze({
        ...demo,
        ok: Boolean(demo.ok && publicPrivateParity.ok),
        publicPrivateParity,
    });
}

/**
 * Runs the comprehensive private `FD-P3-28` pilot demonstration across:
 *   1. Artifact, passage, decision, candidate `P3C-28-02`, and 46-definition eligibility verification
 *   2. Committed positive (P1, P2) and negative (N1, N2, N3, N4) B3 chart witnesses
 *   3. Staged D-2 authority progression: Before Approval (`null`), S1-only, S1+S2, and S1+S2+S3
 *   4. FX-02 mutual exclusion verification and fail-closed spoof rejection checks
 *   5. Independent public-vs-private parity verification summary (`publicPrivateParity`)
 */
export function runFdP328PilotDemonstration(options = {}) {
    if (options !== null && typeof options === 'object' && (types.isProxy(options) || hasHostileDescriptors(options))) {
        throw new RangeError('INVALID_PILOT_DEMO_OPTIONS');
    }

    const artifacts = inspectFdP328PilotArtifacts();
    const publicPrivateParity = verifyFdP328PublicPrivateParity(options);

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
        ok: artifacts.ok && allPositiveVerified && allNegativeVerified && allSpoofsRejected && publicPrivateParity.ok,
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
        publicPrivateParity,
    };

    const reportDigest = sha256Canonical(summary);
    return deepFreeze({
        ...summary,
        reportDigest,
    });
}

