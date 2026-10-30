// Pure summary of one Claude Code subagent transcript (JSONL bytes).
// Spec: docs/engineering/M1_ATTESTATION_IMPLEMENTATION_SPEC.md section 5. INERT: only the validator CLI and tests import it.
// A transcript is host-recorded evidence kept outside the repository; this module reads no file and writes nothing.
import crypto from 'node:crypto';
import { AI_REVIEW_REPORT_SCHEMA } from '../stars/aiReleasePolicy.js';
import { isIsoTimestamp, parseStrictJson } from '../stars/starReleaseGates.js';

const REQUEST_ID = /^req_[A-Za-z0-9]{16,64}$/;
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const byCodeUnit = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const sortedSet = (set) => [...set].sort(byCodeUnit);

function malformed(sha256, detail) {
    return {
        problem: 'ATTEST_TRANSCRIPT_MALFORMED', detail, sha256, agentIds: [], sessionIds: [], cliVersions: [], assistantModels: [], requestIds: [],
        window: null, containsDigest: false, containsReviewedAt: false, emittedReports: []
    };
}

/** A parsed report-shaped object (schema b3.ai-review-report/1) from candidate JSON text, or null. */
function reportFrom(source) {
    if (typeof source !== 'string') return null;
    try {
        const value = parseStrictJson(source);
        return isObject(value) && value.schema === AI_REVIEW_REPORT_SCHEMA ? value : null;
    } catch { return null; }
}

/** Reports a `text` block carries: the whole trimmed text, or any fenced ```json / ``` block inside it. */
function reportsInText(text) {
    const found = [];
    const whole = reportFrom(text.trim());
    if (whole) found.push(whole);
    for (const match of text.matchAll(/```(?:json)?[ \t]*\r?\n([\s\S]*?)```/g)) {
        const inner = reportFrom(match[1].trim());
        if (inner) found.push(inner);
    }
    return found;
}

/**
 * @param {Uint8Array|string} bytes  raw file bytes (a string is hashed as UTF-8)
 * @param {{ reviewedDigest: string, reviewedAt: string }} binding
 */
export function summarizeTranscript(bytes, binding) {
    const buffer = typeof bytes === 'string' ? Buffer.from(bytes, 'utf8') : Buffer.from(bytes ?? []);
    const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
    let source;
    try { source = new TextDecoder('utf-8', { fatal: true }).decode(buffer); } catch { return malformed(sha256, 'not valid UTF-8'); }

    const agentIds = new Set();
    const sessionIds = new Set();
    const cliVersions = new Set();
    const models = new Set();
    const requestIds = new Set();
    const emittedReports = [];
    let firstMs = Infinity;
    let lastMs = -Infinity;
    let first = null;
    let last = null;
    let containsDigest = false;
    let containsReviewedAt = false;
    let assistantEntries = 0;

    const lines = source.split('\n');
    for (let n = 0; n < lines.length; n += 1) {
        let line = lines[n];
        if (line.endsWith('\r')) line = line.slice(0, -1);
        if (line.length === 0) continue;
        let entry;
        try { entry = parseStrictJson(line); } catch { return malformed(sha256, `line ${n + 1}`); }
        if (!isObject(entry)) return malformed(sha256, `line ${n + 1}`);
        for (const [key, set] of [['agentId', agentIds], ['sessionId', sessionIds], ['version', cliVersions]]) {
            if (entry[key] === undefined) continue;
            if (typeof entry[key] !== 'string') return malformed(sha256, `line ${n + 1}: ${key}`);
            set.add(entry[key]);
        }
        if (entry.timestamp !== undefined) {
            if (!isIsoTimestamp(entry.timestamp)) return malformed(sha256, `line ${n + 1}: timestamp`);
            const ms = Date.parse(entry.timestamp);
            if (ms < firstMs) { firstMs = ms; first = entry.timestamp; }
            if (ms > lastMs) { lastMs = ms; last = entry.timestamp; }
        }
        if (entry.type !== 'assistant') continue;
        assistantEntries += 1;
        const message = isObject(entry.message) ? entry.message : null;
        const model = message?.model;
        // ASSUMPTION (spec section 5): a host-generated placeholder turn is skipped; none was observed.
        if (model === '<synthetic>') continue;
        if (typeof model !== 'string' || typeof entry.requestId !== 'string' || !REQUEST_ID.test(entry.requestId)) return malformed(sha256, `assistant entry ${assistantEntries}`);
        models.add(model);
        requestIds.add(entry.requestId);
        for (const block of Array.isArray(message.content) ? message.content : []) {
            if (!isObject(block)) continue;
            let searchable = null;
            if (block.type === 'text' && typeof block.text === 'string') {
                searchable = block.text;
                emittedReports.push(...reportsInText(block.text));
            } else if (block.type === 'tool_use') {
                searchable = JSON.stringify(block.input) ?? '';
                const emitted = reportFrom(isObject(block.input) ? block.input.content : null);
                if (emitted) emittedReports.push(emitted);
            }
            if (searchable === null) continue;
            if (typeof binding?.reviewedDigest === 'string' && binding.reviewedDigest !== '' && searchable.includes(binding.reviewedDigest)) containsDigest = true;
            if (typeof binding?.reviewedAt === 'string' && binding.reviewedAt !== '' && searchable.includes(binding.reviewedAt)) containsReviewedAt = true;
        }
    }
    return {
        problem: null, detail: null, sha256, agentIds: sortedSet(agentIds), sessionIds: sortedSet(sessionIds), cliVersions: sortedSet(cliVersions),
        assistantModels: sortedSet(models), requestIds: sortedSet(requestIds), window: first === null ? null : { first, last },
        containsDigest, containsReviewedAt, emittedReports
    };
}
