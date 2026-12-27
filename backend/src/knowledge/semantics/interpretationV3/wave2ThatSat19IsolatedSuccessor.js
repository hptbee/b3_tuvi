// Standalone, strictly non-mutating isolated successor loader & evaluator for M3:menh:that_sat:19 (PR #931 PATH_A).
// Never edits frozen Wave 2 files, wave2-relation-successors.v1.json, or v3-release.v1.json, and is never imported by public routes.
// Imports only non-authority interpretationV3 / tuHoa / condition helpers so trust-roots.test.mjs passes without touching trust-roots.json.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { reviewedDigest } from './reviewedPacket.js';
import { resolveRuleE } from './peers.js';
import { prepareV3Chart } from './applicability.js';
import { castLocalChart, LOCAL_PROFILE } from './natalCast.js';
import { evaluateSemanticCondition, factsForChart } from '../condition.js';
import { makeLeafContext, chartContextOf } from '../contextualLeaves.js';
import { TU_HOA_PROFILE_IDS, TU_HOA_SLOTS, tuHoaCarrier } from '../../tuHoa/tuHoaProfiles.js';
import { hourBranchIndex } from '../../../engine/hourBranch.js';

export const THAT_SAT_19_ISOLATED_SUCCESSOR_SCHEMA = 'b3.wave2-that-sat-19-isolated-successor/1';

const freeze = (value) => {
    if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
        Object.values(value).forEach(freeze);
        Object.freeze(value);
    }
    return value;
};

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const sha256Lf = (text) => createHash('sha256').update(lf(text), 'utf8').digest('hex');
const failMismatch = (key, detail) => {
    throw new Error(`ISOLATED_SUCCESSOR_DIGEST_MISMATCH:${key}${detail ? `:${detail}` : ''}`);
};

export const THAT_SAT_19_ISOLATED_SUCCESSOR_PINS = freeze({
    unitId: 'M3:menh:that_sat:19',
    starId: 'v3u-TTM6bWVuaDp0aGF0X3NhdDoxOQ',
    peerUnitId: 'M3:menh:that_sat:09a',
    relationId: 'W2B-TS19-TS09A',
    pr931Artifacts: {
        unit09aSuccessor: {
            path: 'docs/engineering/release-preparation/chinhtinh-wave15-that-sat-19/that-sat-09a-successor.v1.json',
            lfSha256: '4229e5ac1301d18124f01169ae24bf38293c41c0e0f84a144fadf19a39197b3e',
        },
        relationSuccessor: {
            path: 'docs/engineering/release-preparation/chinhtinh-wave15-that-sat-19/that-sat-19-09a-relation.v1.json',
            lfSha256: 'd0453daa11ae2ff742888f4013a05c25d53b1c1546ea78329a3376a2ba2db4cd',
        },
        revisions32Candidate: {
            path: 'docs/engineering/release-preparation/chinhtinh-wave15-that-sat-19/that-sat-19-revisions-32-candidate.v1.json',
            lfSha256: '20e3b2853f343b3864a979fcffd93c197a7603482b4f7c9cad8e73d5439f0e8e',
        },
        disposition: {
            path: 'docs/engineering/release-preparation/chinhtinh-wave15-that-sat-19/wave15-that-sat-19-disposition.v1.json',
            lfSha256: 'f43a854e55d06f722fac89949aaf64361216d8c5430077e311ee7d49b0ec18da',
        },
    },
    frozenPredecessors: {
        wave2bUnits: {
            path: 'docs/knowledge/research/v3-m3-menh-wave2b-units/wave2b-units.json',
            lfSha256: '93a2103caee3f203f0ff8958e99ca42a700bada9e3cab169b101c6efb376c230',
        },
        wave2RelationSuccessors: {
            path: 'backend/src/knowledge/semantics/interpretationV3/wave2-relation-successors.v1.json',
            lfSha256: 'c9a4583c61740cfd0da6d0485cbbcc9510d44353345a68176c9d258fe9b99332',
        },
        wave2UnitSuccessors: {
            path: 'backend/src/knowledge/semantics/interpretationV3/wave2-unit-successors.v1.json',
            lfSha256: '81a75069c4248b7a87040f557e5f64f67cef3d86529356ef50f809a014da6177',
        },
        wave2RemainingMenhRelations: {
            path: 'backend/src/knowledge/semantics/interpretationV3/wave2-remaining-menh-relations.v1.json',
            lfSha256: 'e005d8e52e03d4441c4b73c9c64d4b59e4ca856c0f68a3324bb10e1563916a53',
        },
        wave2RegistryPins: {
            path: 'backend/src/knowledge/semantics/interpretationV3/wave2-registry-pins.v1.json',
            lfSha256: '263ffd73fb8b6a97d0b0281c7db1ba5a90c3555c40daca3bfe0dea6e5048abcb',
        },
        v3Release: {
            path: 'backend/src/knowledge/v3Release/v3-release.v1.json',
            lfSha256: 'd5488e8815143350df1ba66727da3d55f0dc73bade3a3c66d16d1b8d23fd685e',
        },
    },
    expectedDigests: {
        revisions32CandidateContentDigest: '2fff637ebaad0e170834cdc7e5b3f2f9d83a97766d3490ae8ee3b1e5900b6616',
        revisions32CandidateEditorialVersion: 'e4553217d4b540908d23514945c5bca47ad489c63a50883b469cb8831ac9923f',
        liemTrinh09StarId: 'v3u-TTM6bWVuaDpsaWVtX3RyaW5oOjA5',
        liemTrinh09BaseContentDigest: '18991308b0b8648931ee1171340e8495dee2d497ce0f0e6e62c167eccfcd4e9b',
        liemTrinh09AllowedContentDigests: [
            '18991308b0b8648931ee1171340e8495dee2d497ce0f0e6e62c167eccfcd4e9b',
            '4a3873704c67807dd0e6ffa0b0adf192bed38f8af3b1cde4f7dca55b07ccdc08',
        ],
        thatSat19BaseContentDigest: 'cc85b0998da8b498b01246377c51e2530836478a7da28531ef550eb53dd7453e',
        tamPhuongPalaces: ['menh', 'thien_di', 'tai_bach', 'quan_loc'],
    },
});

const METADATA_KEYS = new Set(['origin', 'originRef', 'ruleCode', 'evidence', 'conventions', 'withinConventions', 'unresolvedReason']);
const HOA_MARKERS = new Set(['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);

function readPinnedJson(root, key, pin, readFile, { checkFileHash = true } = {}) {
    let raw;
    try {
        raw = lf(readFile(resolve(root, pin.path)));
    } catch (err) {
        failMismatch(key, err?.code ?? 'READ_ERROR');
    }
    if (checkFileHash && sha256Lf(raw) !== pin.lfSha256) {
        failMismatch(key, 'SHA256_MISMATCH');
    }
    try {
        return JSON.parse(raw);
    } catch {
        failMismatch(key, 'JSON_PARSE_ERROR');
    }
}

const SHA256_HEX_RE = /^[0-9a-f]{64}$/;

function validateV3ReleaseLineage(v3Release) {
    if (!Array.isArray(v3Release?.candidates)) {
        failMismatch('v3Release', 'LINEAGE_INVARIANT');
    }
    const liemMatches = v3Release.candidates.filter(
        (c) => c?.candidateId === THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.expectedDigests.liemTrinh09StarId,
    );
    const ts19Matches = v3Release.candidates.filter(
        (c) => c?.candidateId === THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.starId,
    );
    if (liemMatches.length !== 1 || ts19Matches.length !== 1) {
        failMismatch('v3Release', 'LINEAGE_INVARIANT');
    }
    const liem09 = liemMatches[0];
    const ts19 = ts19Matches[0];
    const liemStatus = liem09.publication ?? liem09.status;
    if (
        liemStatus !== 'released'
        || (liem09.status !== undefined && liem09.status !== 'released')
        || !THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.expectedDigests.liemTrinh09AllowedContentDigests.includes(liem09.contentDigest)
    ) {
        failMismatch('v3Release', 'LINEAGE_INVARIANT');
    }
    const ts19Status = ts19.publication ?? ts19.status;
    const ts19ValidWithheld = ts19Status === 'withheld'
        && (ts19.contentDigest === undefined || SHA256_HEX_RE.test(ts19.contentDigest));
    const ts19ValidReleased = ts19Status === 'released'
        && typeof ts19.contentDigest === 'string'
        && SHA256_HEX_RE.test(ts19.contentDigest);
    if (
        (!ts19ValidWithheld && !ts19ValidReleased)
        || (ts19.status !== undefined && ts19.status !== ts19Status)
    ) {
        failMismatch('v3Release', 'LINEAGE_INVARIANT');
    }
}

function validateLoadedSpecs(pr931, predecessors) {
    const { unit09aSuccessor, relationSuccessor, revisions32Candidate, disposition } = pr931;
    const { wave2bUnits, wave2RelationSuccessors, v3Release } = predecessors;

    if (
        unit09aSuccessor?.schema !== 'b3.wave15-that-sat-09a-successor/1'
        || unit09aSuccessor?.activationAuthorized !== false
        || unit09aSuccessor?.targetUnitId !== THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.peerUnitId
        || unit09aSuccessor?.conventionSelection?.mode !== 'CONJUNCTIVE_ZONE'
        || unit09aSuccessor?.conventionSelection?.adoptedNewConventionsCount !== 0
        || !isDeepStrictEqual(unit09aSuccessor?.delta?.zonePalaces, THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.expectedDigests.tamPhuongPalaces)
        || unit09aSuccessor?.mergedUnitPreview?.unitId !== THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.peerUnitId
        || unit09aSuccessor?.mergedUnitPreview?.clauseSha256 !== unit09aSuccessor?.frozenClauseSha256
    ) {
        failMismatch('unit09aSuccessor', 'SPEC_INVARIANT');
    }

    const rel = relationSuccessor?.relation;
    if (
        relationSuccessor?.schema !== 'b3.wave15-that-sat-19-09a-relation/1'
        || relationSuccessor?.activationAuthorized !== false
        || rel?.id !== THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.relationId
        || rel?.op !== 'add'
        || rel?.left !== THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.unitId
        || rel?.right !== THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.peerUnitId
        || rel?.type !== 'qualifies'
        || rel?.relationStatus !== 'UNRESOLVED'
        || rel?.peerEffect !== 'LIVE_PEER'
    ) {
        failMismatch('relationSuccessor', 'SPEC_INVARIANT');
    }

    if (
        revisions32Candidate?.schema !== 'b3.wave15-that-sat-19-revisions-32-candidate/1'
        || revisions32Candidate?.stagedInRevisionsDir !== false
        || revisions32Candidate?.verification?.candidateContentDigest !== THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.expectedDigests.revisions32CandidateContentDigest
        || revisions32Candidate?.verification?.candidateEditorialVersion !== THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.expectedDigests.revisions32CandidateEditorialVersion
        || revisions32Candidate?.revisions32FilePayload?.revisions?.[0]?.starId !== THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.starId
    ) {
        failMismatch('revisions32Candidate', 'SPEC_INVARIANT');
    }

    if (
        disposition?.schema !== 'b3.wave15-that-sat-19-disposition/1'
        || disposition?.v3ReleaseInvarianceOnHead?.releasedDigestDriftCount !== 0
        || disposition?.v3ReleaseInvarianceOnHead?.thatSat19Publication !== 'withheld'
    ) {
        failMismatch('disposition', 'SPEC_INVARIANT');
    }

    // Confirm frozen predecessors remain untouched and v3-release per-record lineage stays invariant.
    validateV3ReleaseLineage(v3Release);
    if ((wave2RelationSuccessors?.successors ?? []).some((s) => s.id === THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.relationId)) {
        failMismatch('wave2RelationSuccessors', 'CONTAMINATED');
    }
    const base09a = wave2bUnits?.units?.find((u) => u.unitId === THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.peerUnitId);
    const base19 = wave2bUnits?.units?.find((u) => u.unitId === THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.unitId);
    if (!base09a || !base19 || base09a.clauseSha256 !== unit09aSuccessor.frozenClauseSha256) {
        failMismatch('wave2bUnits', 'BASE_UNIT_INVARIANT');
    }
}

/**
 * Loads and verifies the isolated PR #931 successor bundle and frozen predecessor pins.
 * The 5 frozen Wave 2 predecessor files are always whole-file LF SHA-256 pinned.
 * For v3-release.v1.json, per-record lineage invariance is enforced by default so unrelated
 * future V3 release additions do not break the loader; pass { strictV3ReleaseFilePin: true }
 * to additionally enforce the baseline whole-file LF SHA-256 pin.
 * Fails closed with ISOLATED_SUCCESSOR_DIGEST_MISMATCH on any missing, tampered, or inconsistent artifact.
 */
export function loadThatSat19IsolatedSuccessor(root, options = {}) {
    const readFile = options.readFile ?? ((absPath) => readFileSync(absPath, 'utf8'));
    const strictV3ReleaseFilePin = Boolean(options.strictV3ReleaseFilePin ?? false);
    const pr931 = Object.fromEntries(
        Object.entries(THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.pr931Artifacts).map(([k, pin]) => [k, readPinnedJson(root, k, pin, readFile)]),
    );
    const predecessors = Object.fromEntries(
        Object.entries(THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.frozenPredecessors).map(([k, pin]) => [
            k,
            readPinnedJson(root, k, pin, readFile, {
                checkFileHash: k === 'v3Release' ? strictV3ReleaseFilePin : true,
            }),
        ]),
    );
    validateLoadedSpecs(pr931, predecessors);

    const isolatedRelation = {
        id: pr931.relationSuccessor.relation.id,
        left: pr931.relationSuccessor.relation.left,
        right: pr931.relationSuccessor.relation.right,
        type: pr931.relationSuccessor.relation.type,
        relationStatus: pr931.relationSuccessor.relation.relationStatus,
        status: pr931.relationSuccessor.relation.relationStatus,
        peerEffect: pr931.relationSuccessor.relation.peerEffect,
        basis: pr931.relationSuccessor.relation.basis,
        anchors: { functionPalace: 'menh' },
        contextOnly: true,
        isolatedChannel: true,
    };

    const unit19Frozen = predecessors.wave2bUnits.units.find((u) => u.unitId === THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.unitId);

    return freeze({
        schema: THAT_SAT_19_ISOLATED_SUCCESSOR_SCHEMA,
        activationAuthorized: false,
        pins: THAT_SAT_19_ISOLATED_SUCCESSOR_PINS,
        unit09aSuccessor: pr931.unit09aSuccessor,
        unit19Frozen,
        relation: isolatedRelation,
        revisions32Candidate: pr931.revisions32Candidate,
        disposition: pr931.disposition,
        digests: {
            effectiveUnit09aDigest: reviewedDigest(pr931.unit09aSuccessor.mergedUnitPreview),
            isolatedRelationDigest: reviewedDigest(isolatedRelation),
            frozenUnit09aDigest: reviewedDigest(predecessors.wave2bUnits.units.find((u) => u.unitId === THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.peerUnitId)),
            frozenUnit19Digest: reviewedDigest(unit19Frozen),
        },
    });
}

/**
 * Pure in-memory substitution of M3:menh:that_sat:09a in a cloned Wave 2B packet.
 * Never mutates the input packet or any frozen Wave 2 file on disk.
 */
export function applyThatSat19IsolatedUnitSuccessor(wave2bPacket, bundle) {
    if (!bundle || bundle.schema !== THAT_SAT_19_ISOLATED_SUCCESSOR_SCHEMA) {
        throw new Error('ISOLATED_SUCCESSOR_INVALID_BUNDLE');
    }
    const targetId = THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.peerUnitId;
    const units = wave2bPacket?.units;
    if (!Array.isArray(units)) throw new Error('ISOLATED_SUCCESSOR_INVALID_PACKET');
    const idx = units.findIndex((u) => u.unitId === targetId);
    if (idx < 0) throw new Error('ISOLATED_SUCCESSOR_TARGET_MISSING');
    if (units[idx].clauseSha256 !== bundle.unit09aSuccessor.frozenClauseSha256) {
        throw new Error('ISOLATED_SUCCESSOR_BASE_CLAUSE_MISMATCH');
    }
    const nextUnits = units.map((u, i) => (i === idx ? structuredClone(bundle.unit09aSuccessor.mergedUnitPreview) : u));
    return { ...wave2bPacket, units: nextUnits };
}

/**
 * Pure in-memory relation registration appending ONLY W2B-TS19-TS09A (LIVE_PEER / UNRESOLVED).
 * Strictly isolated from wave2-relation-successors.v1.json so M3:menh:liem_trinh:09 keeps 0 digest drift.
 */
export function applyThatSat19IsolatedRelationSuccessor(relationsRegistry, unitIds, bundle) {
    if (!bundle || bundle.schema !== THAT_SAT_19_ISOLATED_SUCCESSOR_SCHEMA) {
        throw new Error('ISOLATED_SUCCESSOR_INVALID_BUNDLE');
    }
    const rel = bundle.relation;
    if (!unitIds?.has(rel.left) || !unitIds?.has(rel.right)) {
        throw new Error('ISOLATED_SUCCESSOR_UNKNOWN_UNIT');
    }
    const existing = relationsRegistry?.relations ?? [];
    const pairKey = [rel.left, rel.right].sort().join('|');
    if (existing.some((r) => r.id === rel.id || [r.left, r.right].sort().join('|') === pairKey)) {
        throw new Error('ISOLATED_SUCCESSOR_PAIR_EXISTS');
    }
    return {
        ...relationsRegistry,
        relations: [...existing.map((r) => ({ ...r })), { ...rel }],
    };
}

function stripMetadata(node) {
    return Object.fromEntries(Object.entries(node).filter(([k]) => !METADATA_KEYS.has(k)));
}

function evaluateLeafWithTuHoaProfile(node, facts, ctx, profileId, stemIndex) {
    const leaf = stripMetadata(node);
    if (leaf.op === 'star_present' && typeof leaf.starId === 'string' && HOA_MARKERS.has(leaf.starId)) {
        const carrier = tuHoaCarrier(profileId, stemIndex, leaf.starId);
        return evaluateSemanticCondition({ ...leaf, starId: carrier }, facts, ctx).status;
    }
    return evaluateSemanticCondition(leaf, facts, ctx).status;
}

function evaluateTreeUnderProfile(node, facts, ctx, profileId, stemIndex) {
    if (node === null) return 'NO_MATCH';
    if (node.op === 'unresolved') return 'UNRESOLVED';
    if (node.op === 'and') {
        let sawUnresolved = false;
        for (const child of node.items) {
            const s = evaluateTreeUnderProfile(child, facts, ctx, profileId, stemIndex);
            if (s === 'NO_MATCH') return 'NO_MATCH';
            if (s === 'UNRESOLVED') sawUnresolved = true;
        }
        return sawUnresolved ? 'UNRESOLVED' : 'MATCH';
    }
    if (node.op === 'or') {
        let sawUnresolved = false;
        for (const child of node.items) {
            const s = evaluateTreeUnderProfile(child, facts, ctx, profileId, stemIndex);
            if (s === 'MATCH') return 'MATCH';
            if (s === 'UNRESOLVED') sawUnresolved = true;
        }
        return sawUnresolved ? 'UNRESOLVED' : 'NO_MATCH';
    }
    if (node.op === 'not') {
        const s = evaluateTreeUnderProfile(node.item, facts, ctx, profileId, stemIndex);
        return s === 'MATCH' ? 'NO_MATCH' : s === 'NO_MATCH' ? 'MATCH' : 'UNRESOLVED';
    }
    return evaluateLeafWithTuHoaProfile(node, facts, ctx, profileId, stemIndex);
}

function runtimeCastingConsistent(normalizedChart) {
    const stemIndex = normalizedChart?.lunar?.canIndex;
    if (!Number.isInteger(stemIndex) || stemIndex < 0 || stemIndex > 9) return false;
    const carriers = normalizedChart.palaces.flatMap((p) => p.stars.filter((s) => s.category === 'tu_hoa'));
    return TU_HOA_SLOTS.every((slot) => {
        const rows = carriers.filter((c) => c?.starId === slot);
        if (rows.length !== 1 || typeof rows[0]?.association?.sourceStarId !== 'string' || rows[0]?.association?.status === 'unresolved') {
            return false;
        }
        return rows[0].association.sourceStarId === tuHoaCarrier('RUNTIME_ENGINE', stemIndex, slot);
    });
}

function toThreeValuedClass(status) {
    if (status === 'MATCH') return 'APPLIES_UNDER_CONVENTION';
    if (status === 'NO_MATCH') return 'DOES_NOT_APPLY';
    return 'UNRESOLVED';
}

function evaluateThatSat19Intrinsic(facts, ctx, unit19Frozen) {
    // M3:menh:that_sat:19 under active D-8a (SCOPE-1):
    //   items[0] = native_sex(female), items[1] = star_present(menh, that_sat), items[2].items[0] = host_stars(menh, [that_sat], exact)
    const cond = unit19Frozen.condition;
    const sexStatus = evaluateSemanticCondition(stripMetadata(cond.items[0]), facts, ctx).status;
    const presentStatus = evaluateSemanticCondition(stripMetadata(cond.items[1]), facts, ctx).status;
    if (sexStatus === 'NO_MATCH' || presentStatus === 'NO_MATCH') return 'DOES_NOT_APPLY';
    if (sexStatus === 'UNRESOLVED' || presentStatus === 'UNRESOLVED') return 'UNRESOLVED';
    const soloStatus = evaluateSemanticCondition(stripMetadata(cond.items[2].items[0]), facts, ctx).status;
    return soloStatus === 'MATCH' ? 'APPLIES_UNDER_CONVENTION' : 'UNRESOLVED';
}

/**
 * Pure isolated-channel evaluation on a real ENGINE_CAST chart (`{ year, month, day, hour, gender }`).
 * Fails closed on non-COMPUTED calendar certainty or inconsistent runtime Tứ Hóa casting.
 */
export function evaluateThatSat19IsolatedChannel(cast, bundle, options = {}) {
    if (!bundle || bundle.schema !== THAT_SAT_19_ISOLATED_SUCCESSOR_SCHEMA) {
        throw new Error('ISOLATED_SUCCESSOR_INVALID_BUNDLE');
    }
    const { normalizedChart, calendar } = castLocalChart(cast);
    const calendarCertainty = options.calendarCertainty ?? calendar.certainty;
    if (calendarCertainty !== 'COMPUTED') {
        return freeze({
            cast,
            calendarCertainty,
            thatSat19Intrinsic: 'NOT_EVALUABLE',
            thatSat09aConjunctiveZone: 'NOT_EVALUABLE',
            thatSat09aByProfile: {},
            ruleEPeer: null,
            thatSat19Effective: 'NOT_EVALUABLE',
            usedIsolatedChannel: true,
            relationId: bundle.relation.id,
        });
    }
    const prep = prepareV3Chart(normalizedChart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(cast.hour) });
    if (!prep.valid) {
        throw new Error('ISOLATED_SUCCESSOR_CHART_INVALID');
    }
    const facts = factsForChart(normalizedChart);
    if (!facts.ok) {
        throw new Error('ISOLATED_SUCCESSOR_FACTS_INVALID');
    }
    const ctx = makeLeafContext(chartContextOf(normalizedChart)).ctx;
    const stemIndex = normalizedChart.lunar?.canIndex;
    const menhPalace = normalizedChart.palaces.find((p) => p.functionId === 'menh');

    const thatSat19Intrinsic = evaluateThatSat19Intrinsic(facts, ctx, bundle.unit19Frozen);

    let thatSat09aConjunctiveZone = 'UNRESOLVED';
    const thatSat09aByProfile = {};
    if (!runtimeCastingConsistent(normalizedChart)) {
        thatSat09aConjunctiveZone = 'UNRESOLVED';
    } else {
        const tree09a = bundle.unit09aSuccessor.delta.updatedSourceBoundAlternative.condition;
        for (const profileId of TU_HOA_PROFILE_IDS) {
            const rawStatus = evaluateTreeUnderProfile(tree09a, facts, ctx, profileId, stemIndex);
            thatSat09aByProfile[profileId] = toThreeValuedClass(rawStatus);
        }
        const uniqueResults = new Set(Object.values(thatSat09aByProfile));
        thatSat09aConjunctiveZone = uniqueResults.size === 1 ? [...uniqueResults][0] : 'UNRESOLVED';
    }

    const peer = {
        relationId: bundle.relation.id,
        unitId: bundle.relation.right,
        result: thatSat09aConjunctiveZone,
        peerEffect: bundle.relation.peerEffect,
        relationStatus: bundle.relation.relationStatus,
        relationType: bundle.relation.type,
        live: bundle.relation.peerEffect === 'LIVE_PEER' && ['APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED'].includes(thatSat09aConjunctiveZone),
    };
    const thatSat19Effective = resolveRuleE(thatSat19Intrinsic, [peer]);

    return freeze({
        cast,
        calendarCertainty,
        menhBranch: menhPalace?.branchName ?? null,
        birthStem: normalizedChart.lunar?.canName ?? null,
        thatSat19Intrinsic,
        thatSat09aConjunctiveZone,
        thatSat09aByProfile,
        ruleEPeer: peer,
        thatSat19Effective,
        usedIsolatedChannel: true,
        relationId: bundle.relation.id,
    });
}
