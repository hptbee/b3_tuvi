/**
 * Danh sách tường minh các loại packet nghiên cứu được phép nạp, kèm phiên bản và adapter đã kiểm.
 * Không quét JSON tùy ý trong thư mục nghiên cứu. Đợt nghiên cứu mới (Wave 3…) chỉ được nạp khi:
 *  - hồ sơ của nó đi vào KNOWLEDGE_RECORD_INDEX.json qua cơ chế index/freeze hiện có (tự động, không sửa code), hoặc
 *  - một adapter mới cho định dạng của nó được thêm ở đây kèm test.
 */
import { ingestCanonicalIndex, ingestClaimsRegistry } from './adapters.js';
import { ingestWave3Formation, WAVE3_FILES } from './wave3Formation.js';
import { SUPPORTING_PACKETS } from './wave3Supporting.js';

export const PACKET_REGISTRY = Object.freeze([
    Object.freeze({
        packetType: 'canonical-record-index',
        version: 1,
        category: 'canonical_indexed_records',
        entry: 'docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json',
        ingest: ingestCanonicalIndex
    }),
    Object.freeze({
        packetType: 'interpretation-claims-registry',
        version: 3,
        category: 'release_policy_registry',
        entry: 'docs/knowledge/interpretation-claims.json',
        ingest: ingestClaimsRegistry
    })
]);

/** Opt-in V2: exactly one new adapter; V1's registry remains unchanged. */
export const PACKET_REGISTRY_V2 = Object.freeze([
    ...PACKET_REGISTRY,
    Object.freeze({ packetType: 'wave3-formation-evidence', version: 1,
        category: 'structured_supplementary_evidence', entry: WAVE3_FILES[0], ingest: ingestWave3Formation })
]);

/** Opt-in V2 supporting-evidence extension: V2 plus exactly the three Wave 3 supporting adapters; V1 and V2 registries are unchanged. */
export const PACKET_REGISTRY_V2_SUPPORTING = Object.freeze([
    ...PACKET_REGISTRY_V2,
    ...SUPPORTING_PACKETS.map(({ section, ...packet }) => Object.freeze(packet))
]);

/**
 * Artifact đã nhận diện nhưng CHƯA có adapter: không được đọc. Ghi lại để báo cáo trạng thái tích hợp.
 * Phân loại: structured_supplementary_evidence | source_transcription | research_proposal | engineering_handoff.
 */
export const RECOGNIZED_UNADAPTED = Object.freeze([
    { path: 'docs/knowledge/research/knowledge-wave-2/FORMATION_EVIDENCE_DELTA.json', category: 'structured_supplementary_evidence' },
    { path: 'docs/knowledge/research/knowledge-wave-2/SUPPORTING_STAR_INVENTORY.json', category: 'structured_supplementary_evidence' },
    { path: 'docs/knowledge/research/knowledge-wave-2/OPERAND_TERMINOLOGY_COLLATION.json', category: 'structured_supplementary_evidence' },
    { path: 'docs/knowledge/research/knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.json', category: 'structured_supplementary_evidence' },
    { path: 'docs/knowledge/research/knowledge-wave-2/TU_HOA_STEM_TABLE.json', category: 'structured_supplementary_evidence' },
    { path: 'docs/knowledge/research/knowledge-wave-2/GAP_CLOSURE_DELTA.json', category: 'structured_supplementary_evidence' },
    { path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions', category: 'source_transcription' },
    { path: 'docs/knowledge/research/knowledge-wave-2/SUPPORTING_STAR_COVERAGE_CONTRACT.md', category: 'research_proposal' },
    { path: 'docs/knowledge/research/knowledge-wave-2/TEMPORAL_INTERPRETATION_RESEARCH.md', category: 'research_proposal' },
    { path: 'docs/knowledge/research/knowledge-wave-2/CODEX_ENGINEERING_HANDOFF.md', category: 'engineering_handoff' }
].map(Object.freeze));

/** Registry phải nhất quán: (packetType, version) duy nhất, có adapter, entry không trùng. */
export function validateRegistry(registry = PACKET_REGISTRY) {
    const errors = [];
    const keys = new Set();
    const entries = new Set();
    for (const packet of registry) {
        const key = `${packet.packetType}@${packet.version}`;
        if (keys.has(key)) errors.push(`duplicate packet ${key}`);
        if (entries.has(packet.entry)) errors.push(`duplicate entry ${packet.entry}`);
        if (typeof packet.ingest !== 'function') errors.push(`packet ${key} has no adapter`);
        if (!Number.isInteger(packet.version) || packet.version < 1) errors.push(`packet ${key} has an invalid version`);
        keys.add(key);
        entries.add(packet.entry);
    }
    return errors;
}
