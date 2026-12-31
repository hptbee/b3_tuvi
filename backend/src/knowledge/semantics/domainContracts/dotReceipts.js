// Public commitments only. The acceptance boundary is an independently reviewed,
// append-only register on trusted main. A supplied Markdown header cannot mint a receipt.
import { sha256Hex } from '../../stars/starContent.js';
import { lf } from '../../stars/aiReleasePolicy.js';
import { isIsoTimestamp, parseStrictJson } from '../../stars/starReleaseGates.js';

export const DOT_REGISTER = 'docs/planning/adoption/dot-receipts.v1.json';
export const DOT_HOST = 'ChatGPT Dot';
export const DOT_MODELS = Object.freeze(['gpt-6.3-astra', 'gpt-6.2-astra', 'gpt-6-astra']);
const digest = x => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x) && !/^0+$/.test(x);
const fields = ['taskSha256', 'turnSha256', 'receiptSha256', 'resultSha256', 'recordSha256', 'commitSha256'];
const keys = [...fields, 'model', 'executionHost', 'provider', 'status', 'role', 'completedAt', 'reviewedCommit', 'recordPath'];
const unique = ['taskSha256', 'turnSha256', 'receiptSha256'];
const approvedAt = Date.parse('2026-12-31T02:01:16.869Z');

export function parseDotRegister(text) {
    const rows = parseStrictJson(lf(text));
    if (!Array.isArray(rows)) throw Error('DOT_REGISTER_SHAPE');
    const seen = new Set();
    for (const row of rows) {
        if (!row || typeof row !== 'object' || Object.keys(row).length !== keys.length
            || !keys.every(k => Object.hasOwn(row, k)) || !fields.every(k => digest(row[k]))
            || row.executionHost !== DOT_HOST || row.provider !== null || !DOT_MODELS.includes(row.model)
            || row.status !== 'completed' || !['PRIMARY_ANALYSIS', 'INDEPENDENT_ADVERSARIAL_REVIEW'].includes(row.role)
            || !isIsoTimestamp(row.completedAt) || Date.parse(row.completedAt) < approvedAt
            || typeof row.reviewedCommit !== 'string' || !/^[a-f0-9]{40}$/.test(row.reviewedCommit)
            || typeof row.recordPath !== 'string'
            || !/^docs\/planning\/adoption\/(?:v2\/)?[A-Za-z0-9_-]+\.ai-delegated(?:\.v2)?\.json$/.test(row.recordPath)) {
            throw Error('DOT_REGISTER_INVALID');
        }
        for (const key of unique) {
            if (seen.has(row[key])) throw Error('DOT_RECEIPT_REUSED');
            seen.add(row[key]);
        }
    }
    return rows;
}

export function matchesDotReceipt(a, r, text, analysis, ctx) {
    try {
        if (a.executionHost !== DOT_HOST || a.provider !== null || !DOT_MODELS.includes(a.model)
            || !digest(a.receiptSha256) || typeof ctx.baseReadText !== 'function') return false;
        const trusted = parseDotRegister(ctx.baseReadText(DOT_REGISTER));
        const head = parseDotRegister(ctx.readText(DOT_REGISTER));
        // A future registration may append rows but cannot authorize this decision until trusted.
        if (!trusted.every((x, i) => JSON.stringify(x) === JSON.stringify(head[i]))) return false;
        const row = trusted.find(x => x.receiptSha256 === a.receiptSha256);
        return !!row && a.agentId === 'dot-' + row.taskSha256 && row.turnSha256 === a.turnSha256 && row.role === a.role && row.model === a.model
            && row.recordPath === ctx.recordPath && row.recordSha256 === sha256Hex(lf(text))
            && row.resultSha256 === sha256Hex(analysis) && row.reviewedCommit === r.reviewedCommit
            && Date.parse(row.completedAt) <= Date.parse(r.recordedAt)
            && ctx.verifyDotHistory(row, head) === true;
    } catch { return false; }
}
