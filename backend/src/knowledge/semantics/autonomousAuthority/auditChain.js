// Pure structural verification of checked audit receipt bytes; not authentication.
import { AUTONOMOUS_AUDIT_RECEIPT_SCHEMA, SHA256_RE, STAGES, canonicalDigest, deepFreeze } from './schema.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

export function verifyAuditReceiptBytes(files, expectedDelegationId = null) {
    const entries = [];
    const problems = [];
    const genesis = '0'.repeat(64);
    const byDigest = new Map();
    const byPredecessor = new Map();
    let observedDelegationId = null;
    for (const { name: file, bytes } of files) {
        try {
            const parsed = JSON.parse(bytes.toString('utf8'));
            if (!isObj(parsed)) {
                problems.push(`INVALID_AUDIT_SCHEMA:${file}`);
                continue;
            }
            const entry = { file, parsed };
            entries.push(entry);
            if (parsed.schema !== AUTONOMOUS_AUDIT_RECEIPT_SCHEMA) problems.push(`INVALID_AUDIT_SCHEMA:${file}`);
            if (expectedDelegationId !== null) {
                if (typeof expectedDelegationId !== 'string' || !expectedDelegationId.trim() ||
                    typeof parsed.delegationId !== 'string' || !parsed.delegationId.trim() ||
                    parsed.delegationId !== expectedDelegationId) {
                    problems.push(`CROSS_DELEGATION_AUDIT_REPLAY:${file}:expected=${expectedDelegationId}:actual=${String(parsed.delegationId)}`);
                }
            } else if (typeof parsed.delegationId !== 'string' || !parsed.delegationId.trim()) {
                problems.push(`INVALID_AUDIT_SCHEMA:${file}`);
            } else if (observedDelegationId === null) {
                observedDelegationId = parsed.delegationId;
            } else if (parsed.delegationId !== observedDelegationId) {
                problems.push(`CROSS_DELEGATION_AUDIT_REPLAY:${file}:expected=${observedDelegationId}:actual=${String(parsed.delegationId)}`);
            }
            const { receiptDigest: recorded, ...payload } = parsed;
            if (typeof recorded !== 'string' || !SHA256_RE.test(recorded) || recorded !== canonicalDigest(payload)) {
                problems.push(`AUDIT_DIGEST_TAMPERED:${file}`);
                continue;
            }
            if (recorded === genesis || byDigest.has(recorded)) {
                problems.push(`AUDIT_CHAIN_BROKEN:${file}:duplicate receipt digest`);
                continue;
            }
            const previous = parsed.previousAuditDigest;
            if (typeof previous !== 'string' || !SHA256_RE.test(previous)) {
                problems.push(`AUDIT_CHAIN_BROKEN:${file}:invalid predecessor`);
                continue;
            }
            byDigest.set(recorded, entry);
            if (byPredecessor.has(previous)) problems.push(`AUDIT_CHAIN_BROKEN:${file}:multiple successors`);
            else byPredecessor.set(previous, entry);
        } catch {
            problems.push(`INVALID_AUDIT_SCHEMA:${file}`);
        }
    }

    // The digest links, not timestamp spelling or file names, determine order.
    // This only checks internal consistency; it does not authenticate a receipt.
    const ordered = [];
    const visited = new Set();
    let head = genesis;
    while (byPredecessor.has(head)) {
        const entry = byPredecessor.get(head);
        const digest = entry.parsed.receiptDigest;
        if (visited.has(digest)) {
            problems.push(`AUDIT_CHAIN_BROKEN:${entry.file}:cycle`);
            break;
        }
        visited.add(digest);
        ordered.push(entry);
        head = digest;
    }
    if (visited.size !== files.length) problems.push('AUDIT_CHAIN_BROKEN:disconnected or missing predecessor');
    // Never advertise an invalid chain as a valid predecessor or as completed work.
    const completedStages = [];
    if (problems.length === 0) {
        for (const { file, parsed } of ordered) {
            if (parsed.allowed !== true || parsed.mode !== 'execute') continue;
            const stageIndex = STAGES.indexOf(parsed.stage);
            if (stageIndex < 0 || stageIndex > completedStages.length) {
                problems.push(`AUDIT_STAGE_SEQUENCE_INVALID:${file}`);
                break;
            }
            if (stageIndex === completedStages.length) completedStages.push(parsed.stage);
        }
    }
    const valid = problems.length === 0;
    if (!valid) completedStages.length = 0;
    return deepFreeze({
        valid,
        count: files.length,
        headAuditDigest: valid ? head : genesis,
        completedStages,
        entries: (valid ? ordered : entries).map((e) => ({
            file: e.file,
            stage: e.parsed.stage,
            mode: e.parsed.mode,
            delegationId: e.parsed.delegationId ?? null,
            decisionClass: e.parsed.decisionClass,
            receiptDigest: e.parsed.receiptDigest,
            previousAuditDigest: e.parsed.previousAuditDigest,
        })),
        problems,
    });
}
