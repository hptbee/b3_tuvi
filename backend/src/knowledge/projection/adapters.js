/**
 * Adapter cho từng loại packet đáng tin cậy. Mỗi adapter chỉ đọc đúng các tệp trong hợp đồng của nó.
 * Lỗi toàn vẹn đầu vào (đường dẫn, trust, JSON, trùng ID, chỉ mục lệch) là lỗi chặn: ném ProjectionError.
 * Lỗi từng hồ sơ (nguồn lạ, tham chiếu hỏng...) được ghi vào `rejected`, không làm mất hồ sơ khác.
 */
import fs from 'node:fs';
import path from 'node:path';
import { ProjectionError, assertFrozen, lfDigest } from './researchInputs.js';
import { normalizeRecord } from './normalizeRecord.js';
import { evaluateClaimRelease } from './releasePolicy.js';

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const RECORD_FILE = /\/knowledge-records\.json$/;

function requireShape(condition, code, message, detail) {
    if (!condition) throw new ProjectionError(code, message, detail);
}

/** Packet "canonical-record-index" v1: KNOWLEDGE_RECORD_INDEX.json và các knowledge-records.json nó liệt kê. */
export function ingestCanonicalIndex({ reader, trust, config, entry, sources }) {
    const root = config.researchRoot;
    requireShape(config.mutablePaths.includes(entry), 'UNTRUSTED_MANIFEST', 'index is not the declared canonical navigation file', { entry });
    const { bytes: indexBytes, value: index } = reader.json(entry, root);
    requireShape(isObject(index), 'INVALID_INDEX', 'index must be an object');
    // Chỉ mục hiện tại không khai báo schemaVersion: đó là hợp đồng v1 ngầm định. Phiên bản khai báo khác bị từ chối.
    requireShape(index.schemaVersion === undefined, 'UNSUPPORTED_SCHEMA', `index schemaVersion ${JSON.stringify(index.schemaVersion)}`);
    requireShape(Array.isArray(index.recordFiles) && index.recordFiles.length > 0, 'INVALID_INDEX', 'recordFiles must be a non-empty array');
    requireShape(Array.isArray(index.records) && Array.isArray(index.cells) && isObject(index.metrics), 'INVALID_INDEX', 'records, cells and metrics are required');
    requireShape(new Set(index.recordFiles).size === index.recordFiles.length, 'INVALID_INDEX', 'duplicate record file in index');

    const inputs = [];
    const loaded = [];
    const seen = new Map();
    for (const file of [...index.recordFiles].sort()) {
        requireShape(typeof file === 'string' && RECORD_FILE.test(file), 'UNSAFE_PATH', 'record file must be a knowledge-records.json', { path: file });
        const { bytes, value } = reader.json(file, root);
        assertFrozen(trust, file, bytes);
        requireShape(isObject(value) && Array.isArray(value.records), 'INVALID_RECORD_FILE', 'record file must contain records[]', { path: file });
        requireShape(value.schemaVersion === undefined, 'UNSUPPORTED_SCHEMA', `record file schemaVersion ${JSON.stringify(value.schemaVersion)}`, { path: file });
        requireShape(typeof value.batchId === 'string' && value.batchId.length > 0, 'INVALID_RECORD_FILE', 'batchId is required', { path: file });
        inputs.push({ path: file, sha256: lfDigest(bytes), trust: 'frozen' });
        for (const record of value.records) {
            const id = record?.recordId;
            if (typeof id === 'string') {
                // Hai hồ sơ cùng ID không bao giờ được âm thầm thay nhau.
                requireShape(!seen.has(id), 'DUPLICATE_RECORD', `record ${id} appears in ${seen.get(id)} and ${file}`, { recordId: id });
                seen.set(id, file);
            }
            loaded.push({ file, batchId: value.batchId, record });
        }
    }

    // Chỉ mục phải khớp chính xác các hồ sơ frozen nó trỏ tới.
    const indexed = new Map();
    for (const row of index.records) {
        requireShape(isObject(row) && typeof row.recordId === 'string', 'INVALID_INDEX', 'index record row without recordId');
        requireShape(!indexed.has(row.recordId), 'DUPLICATE_RECORD', `index lists ${row.recordId} twice`, { recordId: row.recordId });
        indexed.set(row.recordId, row);
        requireShape(seen.get(row.recordId) === row.file, 'INDEX_MISMATCH', `index row ${row.recordId} does not match its record file`, { recordId: row.recordId });
    }
    for (const { record } of loaded) {
        const row = indexed.get(record?.recordId);
        requireShape(row, 'INDEX_MISMATCH', `record ${record?.recordId} is not in the index`, { recordId: record?.recordId });
        requireShape(row.subject?.starId === record.subject?.starId && row.subject?.palaceId === record.subject?.palaceId
            && row.researchStatus === record.status?.research, 'INDEX_MISMATCH', `index row ${row.recordId} disagrees with its record`, { recordId: row.recordId });
    }
    for (const cell of index.cells) {
        requireShape(isObject(cell) && typeof cell.cellId === 'string' && Array.isArray(cell.recordIds), 'INVALID_INDEX', 'invalid cell row');
        for (const id of cell.recordIds) {
            const row = indexed.get(id);
            requireShape(row && `${row.subject?.palaceId}:${row.subject?.starId}` === cell.cellId, 'INDEX_MISMATCH', `cell ${cell.cellId} references ${id}`, { cellId: cell.cellId });
        }
    }
    requireShape(index.metrics.persistedRecords === loaded.length, 'INDEX_MISMATCH', `metrics.persistedRecords=${index.metrics.persistedRecords} but ${loaded.length} records loaded`);
    requireShape(index.metrics.contextualCells === index.cells.length, 'INDEX_MISMATCH', `metrics.contextualCells=${index.metrics.contextualCells} but ${index.cells.length} cells listed`);
    // The mutable index may not silently drop packets: research CI floors and full record-file coverage apply here too.
    for (const [metric, min] of Object.entries(config.metricFloors || {})) {
        requireShape(index.metrics[metric] >= min, 'INDEX_BELOW_FLOOR', `metrics.${metric}=${index.metrics[metric]} below research CI floor ${min}`);
    }
    for (const dir of fs.readdirSync(path.join(reader.repoRoot, ...root.split('/'))).sort()) {
        const file = `${root}/${dir}/knowledge-records.json`;
        if (index.recordFiles.includes(file) || !reader.exists(file, root)) continue;
        const { value } = reader.json(file, root);
        requireShape(!(Array.isArray(value?.records) && value.records.length), 'UNINDEXED_RECORD_FILE', 'non-empty record file is missing from the index', { path: file });
    }

    const refExists = (relPath, scope) => reader.exists(relPath, scope === 'research' ? root : 'docs/knowledge');
    const accepted = [];
    const rejected = [];
    for (const { file, batchId, record } of loaded) {
        const result = normalizeRecord(record, file, { batchId, sources, refExists });
        if (result.ok) accepted.push(result.value);
        else rejected.push({ recordId: result.recordId, file, reasons: result.reasons });
    }
    return {
        input: { path: entry, sha256: lfDigest(indexBytes), recordFileCount: index.recordFiles.length },
        recordFiles: inputs,
        metrics: {
            indexedRecords: index.records.length,
            indexedCells: index.metrics.indexedCells ?? null,
            contextualCells: index.metrics.contextualCells
        },
        accepted,
        rejected
    };
}

/** Các trường mà evaluateClaimRelease đọc, để consumer có thể đánh giá lại thay vì tin cờ đã lưu. */
export function claimReleaseInput(claim, binding) {
    return {
        releasePermission: claim?.releasePermission ?? null,
        usage: claim?.usage ?? null,
        sourceId: claim?.sourceId ?? null,
        formulaComparisonStatus: claim?.formulaComparisonStatus ?? null,
        approvedForInterpretation: claim?.approvedForInterpretation === true,
        interpretationStatus: claim?.interpretationStatus ?? null,
        sourceReviewStatus: claim?.sourceReviewStatus ?? null,
        binding: { ok: binding?.ok === true, reason: binding?.ok ? null : (binding?.reason || 'unknown') }
    };
}

/**
 * Packet "interpretation-claims-registry" v3: chỉ chiếu trạng thái phát hành của claim.
 * Không chép approvedWording hay văn xuôi nào; câu chữ đã duyệt vẫn chỉ nằm ở registry và pipeline nội bộ.
 */
export function ingestClaimsRegistry({ reader, trust, entry, version, verifyBinding }) {
    const { bytes, value } = reader.json(entry, 'docs/knowledge');
    assertFrozen(trust, entry, bytes);
    requireShape(isObject(value) && value.version === version, 'UNSUPPORTED_SCHEMA', `claims registry version ${JSON.stringify(value?.version)}`);
    requireShape(Array.isArray(value.claims), 'INVALID_CLAIMS', 'claims[] is required');
    const ids = new Set();
    const claims = value.claims.map((claim) => {
        requireShape(isObject(claim) && typeof claim.claimId === 'string', 'INVALID_CLAIMS', 'claim without claimId');
        requireShape(!ids.has(claim.claimId), 'DUPLICATE_RECORD', `claim ${claim.claimId} listed twice`, { claimId: claim.claimId });
        ids.add(claim.claimId);
        let binding;
        try {
            binding = verifyBinding(claim);
        } catch (error) {
            binding = { ok: false, reason: 'binding_error' };
        }
        return {
            claimId: claim.claimId,
            sourceId: claim.sourceId ?? null,
            editionId: claim.editionId ?? null,
            schoolId: claim.schoolId ?? null,
            sourceProfile: claim.sourceProfile ?? null,
            relatedPalaces: Array.isArray(claim.relatedPalaces) ? [...claim.relatedPalaces] : [],
            expertVerified: claim.expertVerified === true,
            releaseInput: claimReleaseInput(claim, binding),
            release: evaluateClaimRelease(claim, binding)
        };
    }).sort((a, b) => a.claimId.localeCompare(b.claimId));
    return { input: { path: entry, sha256: lfDigest(bytes), version }, claims };
}
