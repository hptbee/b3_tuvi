/**
 * Builder projection nghiên cứu: chỉ đọc, xác định (deterministic), không timestamp trong nội dung có digest.
 * Research (A, frozen) → kiểm tra trust/hợp đồng → chuẩn hóa (B) → đánh giá quyền (C) → projection (D).
 */
import fs from 'node:fs';
import path from 'node:path';
import { verifyInterpretationBinding } from '../interpretationBinding.js';
import { createReader, DEFAULT_REPO_ROOT, loadFrozenTrust, lfDigest, assertFrozen, ProjectionError, RESEARCH_CI_CONFIG } from './researchInputs.js';
import { PACKET_REGISTRY, PACKET_REGISTRY_V2, PACKET_REGISTRY_V2_SUPPORTING, RECOGNIZED_UNADAPTED, validateRegistry } from './packetRegistry.js';
import { PROJECTION_FORMAT, PROJECTION_FORMAT_V2, PROJECTION_FORMAT_V2_SUPPORTING, countsOf, digestOf } from './projectionArtifact.js';
import { SUPPORTING_CROSS_CHECK_FILES, SUPPORTING_PACKETS, assertSupportingEvidence, supportingInputManifest } from './wave3Supporting.js';
import { RELEASE_POLICY_VERSION } from './releasePolicy.js';

export const BUILDER = Object.freeze({ name: 'b3-knowledge-projection', version: 1 });

function loadConfig(repoRoot) {
    const file = path.join(repoRoot, ...RESEARCH_CI_CONFIG.split('/'));
    try {
        return { config: JSON.parse(fs.readFileSync(file, 'utf8')), bytes: fs.readFileSync(file) };
    } catch (error) {
        throw new ProjectionError('INVALID_CONFIG', error.message, { path: RESEARCH_CI_CONFIG });
    }
}

function loadSources(reader, trust, config) {
    const { bytes, value } = reader.json(config.sourceRegistry, 'docs/knowledge');
    assertFrozen(trust, config.sourceRegistry, bytes);
    if (!Array.isArray(value?.sources) || !Array.isArray(value?.editions)) throw new ProjectionError('INVALID_SOURCES', 'sources[] and editions[] are required');
    return {
        input: { path: config.sourceRegistry, sha256: lfDigest(bytes) },
        sourceIds: new Set(value.sources.map((s) => s.sourceId)),
        editionSource: new Map(value.editions.map((e) => [e.editionId, e.sourceId]))
    };
}

function cellsOf(records) {
    const byCell = new Map();
    for (const r of records) {
        if (!r.subject.starId || !r.subject.palaceId) continue;
        const cellId = `${r.subject.palaceId}:${r.subject.starId}`;
        if (!byCell.has(cellId)) byCell.set(cellId, []);
        byCell.get(cellId).push(r);
    }
    const uniq = (values) => [...new Set(values)].sort();
    return [...byCell.keys()].sort().map((cellId) => {
        const rs = byCell.get(cellId);
        const researchStates = uniq(rs.map((r) => r.verification.research));
        const conflictKinds = [];
        if (researchStates.includes('CONFLICTING')) conflictKinds.push('research_status_conflicting');
        if (researchStates.length > 1) conflictKinds.push('multiple_research_states');
        if (rs.some((r) => r.relations.contradicts.length)) conflictKinds.push('declared_contradiction');
        return {
            cellId,
            recordIds: rs.map((r) => r.recordId).sort(),
            researchStates,
            // Each school/profile stays separate; records are never merged into one opinion.
            schoolIds: uniq(rs.map((r) => r.schoolProfile.schoolId ?? 'unattributed')),
            sourceIds: uniq(rs.flatMap((r) => r.sources.map((s) => s.sourceId ?? `provisional:${s.provisionalWitnessId}`))),
            conflictKinds
        };
    });
}

/**
 * @param {{ repoRoot?: string, version?: 1 | 2, withSupportingEvidence?: boolean, registry?: object[], verifyBinding?: (claim) => {ok, reason?} }} [options]
 * `withSupportingEvidence` (V2 only) opts into the Phase B extension format `b3.research-projection/2+supporting/1`.
 * @returns {{ projection: object, reads: string[] }}
 */
export function buildResearchProjection({
    repoRoot = DEFAULT_REPO_ROOT, version = 1, withSupportingEvidence = false, registry, verifyBinding = verifyInterpretationBinding,
    trustBase = process.env.RESEARCH_CI_BASE || null
} = {}) {
    if (![1, 2].includes(version)) throw new ProjectionError('UNSUPPORTED_SCHEMA', 'projection version must be 1 or 2');
    if (typeof withSupportingEvidence !== 'boolean' || (withSupportingEvidence && version !== 2)) throw new ProjectionError('UNSUPPORTED_SCHEMA', 'the supporting-evidence extension requires projection V2');
    registry ??= withSupportingEvidence ? PACKET_REGISTRY_V2_SUPPORTING : version === 2 ? PACKET_REGISTRY_V2 : PACKET_REGISTRY;
    const registryErrors = validateRegistry(registry);
    if (registryErrors.length) throw new ProjectionError('INVALID_REGISTRY', registryErrors.join('; '));
    const { config, bytes: configBytes } = loadConfig(repoRoot);
    const reader = createReader(repoRoot);
    const { trust, mode: trustMode } = loadFrozenTrust(repoRoot, config, { base: trustBase });
    const sources = loadSources(reader, trust, config);

    const byType = Object.fromEntries(registry.map((p) => [p.packetType, p]));
    const indexPacket = byType['canonical-record-index'];
    const claimsPacket = byType['interpretation-claims-registry'];
    if (!indexPacket || !claimsPacket) throw new ProjectionError('INVALID_REGISTRY', 'canonical index and claims registry adapters are required');
    if (claimsPacket.entry !== config.claimPins?.registry?.file) throw new ProjectionError('UNTRUSTED_MANIFEST', 'claims registry entry differs from the research CI pin');

    const index = indexPacket.ingest({ reader, trust, config, entry: indexPacket.entry, sources });
    const claims = claimsPacket.ingest({ reader, trust, entry: claimsPacket.entry, version: claimsPacket.version, verifyBinding });
    // The claims registry must equal the research CI content pin, not merely carry any frozen-looking hash.
    if (claims.input.sha256 !== config.claimPins?.registry?.sha256LF) throw new ProjectionError('UNTRUSTED_MANIFEST', 'claims registry differs from the research CI sha256LF pin');

    const formationPacket = byType['wave3-formation-evidence'];
    if ((version === 2 && !formationPacket) || (version === 1 && formationPacket)) throw new ProjectionError('INVALID_REGISTRY', 'formation adapter requires projection V2');
    const formationEvidence = formationPacket?.ingest({ reader, trust, entry: formationPacket.entry, version: formationPacket.version });
    // Extension only: all three supporting adapters, or none.
    const supportingPackets = SUPPORTING_PACKETS.map((p) => byType[p.packetType]);
    if (withSupportingEvidence ? supportingPackets.some((p) => !p) : supportingPackets.some(Boolean)) throw new ProjectionError('INVALID_REGISTRY', 'supporting adapters require the supporting-evidence extension');
    // A registry row may not substitute its own adapter function for a supporting packet.
    if (supportingPackets.some((p, i) => p && p.ingest !== SUPPORTING_PACKETS[i].ingest)) throw new ProjectionError('INVALID_REGISTRY', 'supporting packets must use their canonical adapters');
    const supportingEvidence = withSupportingEvidence
        ? assertSupportingEvidence(Object.fromEntries(SUPPORTING_PACKETS.map((p, i) => [p.section,
            p.ingest({ reader, trust, entry: supportingPackets[i].entry, version: supportingPackets[i].version })])))
        : null;

    const records = [...index.accepted].sort((a, b) => a.recordId.localeCompare(b.recordId));
    const rejected = [...index.rejected].sort((a, b) => `${a.file}\n${a.recordId}`.localeCompare(`${b.file}\n${b.recordId}`));
    const cells = cellsOf(records);

    const projection = {
        formatVersion: withSupportingEvidence ? PROJECTION_FORMAT_V2_SUPPORTING : version === 2 ? PROJECTION_FORMAT_V2 : PROJECTION_FORMAT,
        usage: 'research_only',
        publicApiExposure: 'none',
        builder: { ...BUILDER, version },
        releasePolicyVersion: RELEASE_POLICY_VERSION,
        inputs: {
            researchCiConfig: { path: RESEARCH_CI_CONFIG, sha256: lfDigest(configBytes) },
            sourceRegistry: sources.input,
            index: index.input,
            recordFiles: index.recordFiles,
            claimsRegistry: claims.input,
            ...(formationEvidence ? { formationEvidence: formationEvidence.inputs.map(({ path, sha256 }) => ({ path, sha256 })) } : {}),
            ...(supportingEvidence ? { supportingEvidence: supportingInputManifest(supportingEvidence) } : {}),
            trust: trustMode
        },
        packets: {
            ingested: registry.map((p) => ({ packetType: p.packetType, version: p.version, category: p.category, entry: p.entry }))
                .sort((a, b) => a.packetType.localeCompare(b.packetType)),
            // The extension reads two Wave 2 files as cross-check inputs, so they are no longer "not ingested" there.
            recognizedNotIngested: RECOGNIZED_UNADAPTED.filter((p) => !supportingEvidence || !SUPPORTING_CROSS_CHECK_FILES.includes(p.path)).map((p) => ({ ...p }))
        },
        counts: countsOf({ index: index.metrics, records, rejected, cells, claims: claims.claims }),
        records,
        rejected,
        cells,
        claims: claims.claims,
        ...(formationEvidence ? { formationEvidence } : {}),
        ...(supportingEvidence ? { supportingEvidence } : {})
    };
    projection.contentDigest = digestOf(projection);
    return { projection, reads: [...reader.reads].sort() };
}
