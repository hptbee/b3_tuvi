// TEST FIXTURE builders for the inert attestation validator (docs/engineering/M1_ATTESTATION_IMPLEMENTATION_SPEC.md section 7).
// Every id, hash-like value and text here is SYNTHETIC. No real transcript, request id, session id or agent id is read or copied.
import { DIMENSIONS, aiReportPath, decisionFromReport, reportSha256Of } from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
import { ATTESTATION_SCHEMA } from '../../backend/src/knowledge/attestation/reviewAttestation.js';
import { summarizeTranscript } from '../../backend/src/knowledge/attestation/hostTranscript.js';

export const FIXTURE_LIBRARY = 'star-library-v2';
export const FIXTURE_STAR = 'fixture_star';
export const FIXTURE_DIGEST = 'f'.repeat(64);
export const FIXTURE_SESSION = '00000000-0000-4000-8000-000000000001';
export const FIXTURE_AGENT = 'a0000000000000001';
export const FIXTURE_LEAD_AGENT = 'a0000000000000002';
export const NOW = Date.parse('2026-10-01T00:00:00Z');

/** `req_TESTFIXTURE` + a zero-padded 12-digit counter: 23 characters after `req_`. Ascending by construction. */
export const fixtureRequestIds = (n, offset = 0) => Array.from({ length: n }, (_, i) => `req_TESTFIXTURE${String(offset + i + 1).padStart(12, '0')}`);

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
export function deepMerge(target, patch) {
    if (!isObject(target) || !isObject(patch)) return structuredClone(patch);
    const out = { ...structuredClone(target) };
    for (const [key, value] of Object.entries(patch)) out[key] = isObject(value) && isObject(out[key]) ? deepMerge(out[key], value) : structuredClone(value);
    return out;
}

/** A valid b3.ai-review-report/1 for the fixture record (all PASS, approved). */
export function fixtureReport(overrides = {}) {
    const base = {
        schema: 'b3.ai-review-report/1', libraryId: FIXTURE_LIBRARY, starId: FIXTURE_STAR, reviewedDigest: FIXTURE_DIGEST,
        profileId: 'claude-opus-editorial', model: 'claude-opus-5-5', rubricVersion: 'b3-ai-editorial-rubric/1', reviewedAt: '2026-09-01T00:05:00Z',
        decision: 'approved',
        dimensions: Object.fromEntries(DIMENSIONS.map((key) => [key, { verdict: 'PASS', findings: [] }])),
        summary: 'TEST FIXTURE: synthetic review summary, not a real review.',
        unresolved: { sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' },
        provenanceEvidence: 'TEST FIXTURE: synthetic provenance, no real session.'
    };
    return deepMerge(base, overrides);
}
export const reportText = (report) => `${JSON.stringify(report, null, 2)}\n`;
export const attestationText = (attestation) => `${JSON.stringify(attestation, null, 2)}\n`;

const iso = (ms) => new Date(ms).toISOString().replace('.000Z', 'Z');
const blockLine = (ctx, requestId, timestamp, block) => ({
    type: 'assistant', agentId: ctx.agentId, sessionId: ctx.sessionId, version: ctx.version, timestamp, requestId,
    message: { role: 'assistant', model: ctx.model, content: [block] }
});

/** One synthetic assistant JSONL entry (an object); tests use it for `extra` lines. */
export function fixtureAssistantLine({ agentId = FIXTURE_AGENT, sessionId = FIXTURE_SESSION, version = '2.1.308', model = 'claude-opus-5-5', requestId, timestamp, block }) {
    return blockLine({ agentId, sessionId, version, model }, requestId, timestamp, block);
}

/** A tool_use Write block that writes `report` as the report file. */
export const writeBlock = (report) => ({ type: 'tool_use', id: 'toolu_TESTFIXTURE', name: 'Write', input: { file_path: 'TEST_FIXTURE_REPORT.json', content: reportText(report) } });

/**
 * A Buffer of synthetic JSONL: one user line, then per request id a text entry (mentions digest and reviewedAt) and, when
 * `emit` is not null, a Write tool_use entry carrying `emit`; then `extra` lines verbatim. `times` (ISO strings, one per
 * line before `extra`) may be non-monotonic. Default times spread 00:00:00..00:10:00 on 2026-09-01.
 */
export function fixtureTranscript({ agentId = FIXTURE_AGENT, sessionId = FIXTURE_SESSION, version = '2.1.308', model = 'claude-opus-5-5',
    requestIds = fixtureRequestIds(2), times, report = fixtureReport(), emit = report, extra = [], userText = 'TEST FIXTURE: synthetic reviewer prompt.' } = {}) {
    const ctx = { agentId, sessionId, version, model };
    const bodies = [];
    for (const id of requestIds) {
        bodies.push([id, { type: 'text', text: `TEST FIXTURE: reviewing digest ${report.reviewedDigest} at ${report.reviewedAt}.` }]);
        if (emit !== null) bodies.push([id, writeBlock(emit)]);
    }
    const count = bodies.length + 1;
    const start = Date.parse('2026-09-01T00:00:00Z');
    const stamps = times ?? Array.from({ length: count }, (_, i) => iso(start + (count === 1 ? 0 : Math.floor((600000 * i) / (count - 1)))));
    const lines = [{ type: 'user', agentId, sessionId, version, timestamp: stamps[0], message: { role: 'user', content: userText } }];
    bodies.forEach(([id, block], i) => lines.push(blockLine(ctx, id, stamps[i + 1], block)));
    const all = [...lines.map((line) => JSON.stringify(line)), ...extra.map((line) => (typeof line === 'string' ? line : JSON.stringify(line)))];
    return Buffer.from(`${all.join('\n')}\n`, 'utf8');
}

/** A valid attestation built from the transcript summary; `overrides` are deep-merged (arrays and scalars replace). */
export function fixtureAttestation(report, transcriptBuf, overrides = {}) {
    const s = summarizeTranscript(transcriptBuf, { reviewedDigest: report.reviewedDigest, reviewedAt: report.reviewedAt });
    const attestation = {
        schema: ATTESTATION_SCHEMA, libraryId: report.libraryId, starId: report.starId, reviewedDigest: report.reviewedDigest, decision: report.decision,
        reportPath: aiReportPath(report.libraryId, report.starId, report.reviewedDigest), reportSha256: reportSha256Of(reportText(report)),
        reviewer: { profileId: report.profileId, model: report.model, sessionRef: s.sessionIds[0], agentRef: s.agentIds[0] },
        host: { kind: 'claude-code', cliVersion: s.cliVersions[0] },
        transcript: { sha256: s.sha256, assistantModels: s.assistantModels, requestIds: s.requestIds, window: s.window },
        baseCommit: '0'.repeat(40),
        capturedBy: { kind: 'ai-agent', agent: 'claude-code', role: 'main-session', agentRef: null, model: 'claude-opus-5-5' },
        capturedAt: iso(Date.parse(s.window?.last ?? '2026-09-01T00:10:00Z') + 60000),
        providerConfirmed: false,
        disclosures: ['TEST FIXTURE: synthetic attestation, not a real review.']
    };
    return deepMerge(attestation, overrides);
}

export const ledgerDecisionFor = (report, text) => decisionFromReport(report, text, { libraryId: FIXTURE_LIBRARY });
