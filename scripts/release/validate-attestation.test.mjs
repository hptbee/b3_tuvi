// Tests T01-T53 of the inert attestation validator (docs/engineering/M1_ATTESTATION_IMPLEMENTATION_SPEC.md section 8).
// Run: node --test scripts/release/validate-attestation.test.mjs
// Everything is SYNTHETIC (TEST FIXTURE): no real transcript, request id, session id or agent id is read, copied or committed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { aiReportPath } from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
import {
    ATTEST_REASONS as R, ATTEST_WARNINGS as W, attestationPath, attestationSetProblems, attestationsDir, compareAttestations, readAttestation, validateAttestation
} from '../../backend/src/knowledge/attestation/reviewAttestation.js';
import { summarizeTranscript } from '../../backend/src/knowledge/attestation/hostTranscript.js';
import {
    FIXTURE_AGENT, FIXTURE_DIGEST, FIXTURE_LIBRARY, FIXTURE_SESSION, FIXTURE_STAR, NOW, attestationText, fixtureAssistantLine, fixtureAttestation,
    fixtureReport, fixtureRequestIds, fixtureTranscript, ledgerDecisionFor, reportText, writeBlock
} from './validate-attestation.fixtures.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const CLI = path.join(HERE, 'validate-attestation.mjs');
const VALID_LINE = 'attestation VALID (host-recorded, not provider-confirmed; validation publishes nothing)';
const OTHER_DIGEST = 'e'.repeat(64);
const OTHER_AGENT = 'a0000000000000009';
const OTHER_SESSION = '00000000-0000-4000-8000-000000000009';
const BIN = (rel) => path.join(ROOT, rel);

/** A consistent report + transcript + attestation. `tx` edits the transcript, `att` deep-merges into the attestation. */
function scene({ report = fixtureReport(), tx = {}, att = {} } = {}) {
    const rtext = reportText(report);
    const buf = fixtureTranscript({ report, ...tx });
    const attestation = fixtureAttestation(report, buf, att);
    const summary = summarizeTranscript(buf, { reviewedDigest: report.reviewedDigest, reviewedAt: report.reviewedAt });
    return { report, rtext, buf, attestation, summary, path: attestationPath(attestation.libraryId, attestation.starId, attestation.reviewedDigest) };
}
function check(sc, { mutate, ctx = {}, text } = {}) {
    const att = structuredClone(sc.attestation);
    if (mutate) mutate(att);
    return validateAttestation(text ?? attestationText(att), {
        path: sc.path, reportText: sc.rtext, mode: 'recorded', ledgerDecision: ledgerDecisionFor(sc.report, sc.rtext), contentDigest: null, transcript: sc.summary, now: NOW, ...ctx
    });
}
const codes = (r) => r.problems.map((p) => p.code);
const has = (r, code, detail) => r.problems.some((p) => p.code === code && (detail === undefined || (detail instanceof RegExp ? detail.test(p.detail) : p.detail === detail)));
const summaryOf = (buf, report = fixtureReport()) => summarizeTranscript(buf, { reviewedDigest: report.reviewedDigest, reviewedAt: report.reviewedAt });
const lineAt = (requestId, timestamp, block, extra = {}) => fixtureAssistantLine({ requestId, timestamp, block, ...extra });
const IDS = fixtureRequestIds(2);

test('T01 valid recorded approval, with transcript and ledger decision', () => {
    const r = check(scene());
    assert.deepEqual(r.problems, []);
    assert.deepEqual(r.warnings, []);
    assert.equal(r.ok, true);
});

test('T02 valid recorded rejection', () => {
    const r = check(scene({ report: fixtureReport({ decision: 'rejected' }) }));
    assert.equal(r.ok, true, JSON.stringify(r.problems));
    assert.equal(r.attestation.decision, 'rejected');
});

test('T03 valid pre-record (no ledger decision, contentDigest equals the digest)', () => {
    const r = check(scene(), { ctx: { mode: 'pre-record', path: null, ledgerDecision: null, contentDigest: FIXTURE_DIGEST } });
    assert.equal(r.ok, true, JSON.stringify(r.problems));
});

test('T04 valid with transcript null warns ATTEST_TRANSCRIPT_NOT_VERIFIED', () => {
    const r = check(scene(), { ctx: { transcript: null } });
    assert.equal(r.ok, true);
    assert.deepEqual(r.warnings.map((w) => w.code), [W.ATTEST_TRANSCRIPT_NOT_VERIFIED]);
});

test('T05 not JSON and a duplicate key are ATTEST_MALFORMED only', () => {
    const sc = scene();
    assert.deepEqual(codes(check(sc, { text: 'not json' })), [R.ATTEST_MALFORMED]);
    const dup = attestationText(sc.attestation).replace('{\n', '{\n  "schema": "b3.ai-review-attestation/1",\n');
    assert.deepEqual(codes(check(sc, { text: dup })), [R.ATTEST_MALFORMED]);
    assert.equal(readAttestation(dup).reason, R.ATTEST_MALFORMED);
});

test('T06 unknown or missing keys at every depth are ATTEST_MALFORMED', () => {
    const sc = scene();
    const cases = {
        'unknown top-level key': (a) => { a.extra = 1; },
        'missing key': (a) => { delete a.baseCommit; },
        'unknown reviewer key': (a) => { a.reviewer.extra = 1; },
        'unknown window key': (a) => { a.transcript.window.extra = 1; },
        'unknown capturedBy key': (a) => { a.capturedBy.extra = 1; },
        'unknown host key': (a) => { a.host.extra = 1; },
        'unknown transcript key': (a) => { a.transcript.extra = 1; }
    };
    for (const [name, mutate] of Object.entries(cases)) assert.deepEqual(codes(check(sc, { mutate })), [R.ATTEST_MALFORMED], name);
});

test('T07 an unknown schema string is ATTEST_SCHEMA_UNKNOWN', () => {
    assert.deepEqual(codes(check(scene(), { mutate: (a) => { a.schema = 'b3.ai-review-attestation/2'; } })), [R.ATTEST_SCHEMA_UNKNOWN]);
});

test('T08 providerConfirmed true is a claim; any other non-false value is malformed', () => {
    const sc = scene();
    assert.deepEqual(codes(check(sc, { mutate: (a) => { a.providerConfirmed = true; } })), [R.ATTEST_PROVIDER_CONFIRMED_CLAIM]);
    assert.deepEqual(codes(check(sc, { mutate: (a) => { a.providerConfirmed = 'false'; } })), [R.ATTEST_MALFORMED]);
    assert.deepEqual(codes(check(sc, { mutate: (a) => { delete a.providerConfirmed; } })), [R.ATTEST_MALFORMED]);
});

test('T09 placeholders in disclosures are ATTEST_PLACEHOLDER', () => {
    const sc = scene();
    for (const value of ['<fill in>', 'LEAD_TO_FILL_REAL_SESSION_REFERENCE', 'TODO']) {
        const r = check(sc, { mutate: (a) => { a.disclosures = [value]; } });
        assert(has(r, R.ATTEST_PLACEHOLDER, 'disclosures[0]'), value);
        assert.equal(r.ok, false);
    }
});

test('T10 empty requestIds', () => {
    assert(has(check(scene(), { mutate: (a) => { a.transcript.requestIds = []; } }), R.ATTEST_REQUEST_IDS_MISSING));
});

test('T11 malformed request ids are ATTEST_REQUEST_ID_INVALID and the detail never holds the value', () => {
    for (const bad of ['request-1', 'req_short', 'REQ_TESTFIXTURE000000000001']) {
        const r = check(scene(), { mutate: (a) => { a.transcript.requestIds = [bad]; } });
        assert(has(r, R.ATTEST_REQUEST_ID_INVALID), bad);
        for (const p of r.problems) assert(!p.detail.includes(bad), `${p.code} leaks the id`);
    }
});

test('T12 a duplicate or out-of-order request id is ATTEST_REQUEST_IDS_NOT_CANONICAL', () => {
    const sc = scene();
    assert(has(check(sc, { mutate: (a) => { a.transcript.requestIds = [IDS[0], IDS[0]]; } }), R.ATTEST_REQUEST_IDS_NOT_CANONICAL));
    assert(has(check(sc, { mutate: (a) => { a.transcript.requestIds = [IDS[1], IDS[0]]; } }), R.ATTEST_REQUEST_IDS_NOT_CANONICAL));
});

test('T13 a fabricated request id the transcript does not hold is ATTEST_TRANSCRIPT_MISMATCH (requestIds)', () => {
    const r = check(scene(), { mutate: (a) => { a.transcript.requestIds = [...IDS, ...fixtureRequestIds(1, 50)].sort(); } });
    assert(has(r, R.ATTEST_TRANSCRIPT_MISMATCH, 'requestIds'));
    assert.equal(r.ok, false);
});

test('T14 an assistant entry without requestId makes the transcript malformed', () => {
    const sc = scene();
    const bad = fixtureTranscript({ extra: [lineAt(undefined, '2026-09-01T00:06:00Z', { type: 'text', text: 'TEST FIXTURE' })] });
    const summary = summaryOf(bad);
    assert.equal(summary.problem, R.ATTEST_TRANSCRIPT_MALFORMED);
    assert(has(check(sc, { ctx: { transcript: summary } }), R.ATTEST_TRANSCRIPT_MALFORMED));
});

test('T15 a changed report byte is ATTEST_REPORT_HASH_MISMATCH', () => {
    const sc = scene();
    const r = check(sc, { ctx: { reportText: sc.rtext.replace('synthetic review summary', 'synthetic review summarz') } });
    assert(has(r, R.ATTEST_REPORT_HASH_MISMATCH));
});

test('T16 CRLF report text still binds (LF sha256)', () => {
    const sc = scene();
    const r = check(sc, { ctx: { reportText: sc.rtext.replace(/\n/g, '\r\n') } });
    assert.equal(r.ok, true, JSON.stringify(r.problems));
});

test('T17 a changed transcript byte is ATTEST_TRANSCRIPT_HASH_MISMATCH', () => {
    const sc = scene();
    const changed = Buffer.from(sc.buf.toString('utf8').replace('synthetic reviewer prompt', 'synthetic reviewer promps'), 'utf8');
    const r = check(sc, { ctx: { transcript: summaryOf(changed) } });
    assert.deepEqual(codes(r), [R.ATTEST_TRANSCRIPT_HASH_MISMATCH]);
    for (const p of r.problems) assert(!p.detail.includes(sc.summary.sha256), 'only an 8 character prefix may appear');
});

test('T18 report path and attestation path rules', () => {
    const sc = scene();
    assert(has(check(sc, { mutate: (a) => { a.reportPath = aiReportPath(FIXTURE_LIBRARY, FIXTURE_STAR, OTHER_DIGEST); } }), R.ATTEST_REPORT_PATH_INVALID));
    assert(has(check(sc, { ctx: { path: aiReportPath(FIXTURE_LIBRARY, FIXTURE_STAR, FIXTURE_DIGEST) } }), R.ATTEST_PATH_INVALID));
    assert(has(check(sc, { ctx: { path: `${attestationsDir(FIXTURE_LIBRARY)}/${FIXTURE_STAR}-ffffffffffff.json` } }), R.ATTEST_PATH_INVALID));
    assert(has(check(sc, { ctx: { path: `${attestationsDir(FIXTURE_LIBRARY)}/${FIXTURE_STAR}-eeeeeeeeeeee.attestation.json` } }), R.ATTEST_PATH_INVALID));
    assert(has(check(sc, { ctx: { path: null } }), R.ATTEST_PATH_INVALID));
    assert(has(check(sc, { ctx: { mode: 'pre-record', path: sc.path, ledgerDecision: null, contentDigest: FIXTURE_DIGEST } }), R.ATTEST_PATH_INVALID));
});

test('T19 reviewer profile or model differing from the report is ATTEST_REVIEWER_MISMATCH', () => {
    const sc = scene();
    assert(has(check(sc, { mutate: (a) => { a.reviewer.profileId = 'other-profile'; } }), R.ATTEST_REVIEWER_MISMATCH));
    assert(has(check(sc, { mutate: (a) => { a.reviewer.model = 'claude-sonnet-5-5'; } }), R.ATTEST_REVIEWER_MISMATCH));
});

test('T20 more than one model is refused in the attestation and in the transcript', () => {
    const sc = scene();
    assert(has(check(sc, { mutate: (a) => { a.transcript.assistantModels = ['claude-opus-5-5', 'claude-sonnet-5-5']; } }), R.ATTEST_MODEL_MISMATCH));
    const twoModels = fixtureTranscript({ extra: [lineAt(IDS[0], '2026-09-01T00:06:00Z', { type: 'text', text: 'TEST FIXTURE second model' }, { model: 'claude-sonnet-5-5' })] });
    assert(has(check(sc, { ctx: { transcript: summaryOf(twoModels) } }), R.ATTEST_TRANSCRIPT_MISMATCH, 'assistantModels'));
});

test('T21 transcript agent id or session id differing from the attestation is ATTEST_TRANSCRIPT_MISMATCH', () => {
    const sc = scene();
    assert(has(check(sc, { mutate: (a) => { a.reviewer.agentRef = OTHER_AGENT; } }), R.ATTEST_TRANSCRIPT_MISMATCH, 'agentRef'));
    assert(has(check(sc, { mutate: (a) => { a.reviewer.sessionRef = OTHER_SESSION; } }), R.ATTEST_TRANSCRIPT_MISMATCH, 'sessionRef'));
});

test('T22 a transcript with two agent ids is ATTEST_TRANSCRIPT_MULTI_AGENT', () => {
    const sc = scene();
    const multi = fixtureTranscript({ extra: [lineAt(IDS[0], '2026-09-01T00:06:00Z', { type: 'text', text: 'TEST FIXTURE other agent' }, { agentId: OTHER_AGENT })] });
    assert(has(check(sc, { ctx: { transcript: summaryOf(multi) } }), R.ATTEST_TRANSCRIPT_MULTI_AGENT));
});

test('T23 capturer rules', () => {
    const sc = scene();
    const subagent = (agentRef) => ({ kind: 'ai-agent', agent: 'claude-code', role: 'subagent', agentRef, model: 'claude-opus-5-5' });
    assert(has(check(sc, { mutate: (a) => { a.capturedBy = subagent(FIXTURE_AGENT); } }), R.ATTEST_SELF_ATTESTED, /reviewer\.agentRef/));
    assert(has(check(sc, { mutate: (a) => { a.reviewer.agentRef = OTHER_AGENT; a.capturedBy = subagent(FIXTURE_AGENT); } }), R.ATTEST_SELF_ATTESTED, /transcript/));
    assert(has(check(sc, { mutate: (a) => { a.capturedBy.agent = 'claude-opus-editorial'; } }), R.ATTEST_CAPTURER_INVALID));
    assert(has(check(sc, { mutate: (a) => { a.capturedBy = { kind: 'owner', login: 'someone-else' }; } }), R.ATTEST_CAPTURER_INVALID));
    assert.equal(check(sc, { mutate: (a) => { a.capturedBy = { kind: 'owner', login: 'HPTBEE' }; } }).ok, true);
    assert.deepEqual(codes(check(sc, { mutate: (a) => { a.capturedBy.agentRef = FIXTURE_AGENT; } })), [R.ATTEST_MALFORMED]);
    assert.deepEqual(codes(check(sc, { mutate: (a) => { a.capturedBy = { kind: 'robot' }; } })), [R.ATTEST_MALFORMED]);
});

test('T24 attestation digest differing from the report digest', () => {
    const sc = scene();
    const r = check(sc, {
        mutate: (a) => { a.reviewedDigest = OTHER_DIGEST; a.reportPath = aiReportPath(FIXTURE_LIBRARY, FIXTURE_STAR, OTHER_DIGEST); },
        ctx: { path: attestationPath(FIXTURE_LIBRARY, FIXTURE_STAR, OTHER_DIGEST) }
    });
    assert(has(r, R.ATTEST_DIGEST_MISMATCH));
});

test('T25 pre-record with stale content is ATTEST_DIGEST_MISMATCH', () => {
    const r = check(scene(), { ctx: { mode: 'pre-record', path: null, ledgerDecision: null, contentDigest: OTHER_DIGEST } });
    assert(has(r, R.ATTEST_DIGEST_MISMATCH, 'contentDigest'));
    assert(has(check(scene(), { ctx: { mode: 'pre-record', path: null, ledgerDecision: null, contentDigest: null } }), R.ATTEST_DIGEST_MISMATCH, 'contentDigest'));
});

test('T26 attestation decision differing from the report is ATTEST_IDENTITY_MISMATCH', () => {
    const sc = scene({ report: fixtureReport({ decision: 'rejected' }) });
    assert(has(check(sc, { mutate: (a) => { a.decision = 'approved'; } }), R.ATTEST_IDENTITY_MISMATCH));
});

test('T27 report reviewedAt outside the transcript window', () => {
    assert(has(check(scene({ report: fixtureReport({ reviewedAt: '2026-08-31T23:59:59Z' }) })), R.ATTEST_WINDOW_EXCLUDES_REVIEW));
    assert(has(check(scene({ report: fixtureReport({ reviewedAt: '2026-09-01T00:10:01Z' }) })), R.ATTEST_WINDOW_EXCLUDES_REVIEW));
    assert.equal(check(scene({ report: fixtureReport({ reviewedAt: '2026-09-01T00:10:00Z' }) })).ok, true, 'the window is inclusive');
});

test('T28 window.first after window.last is ATTEST_WINDOW_INVALID', () => {
    assert(has(check(scene(), { mutate: (a) => { a.transcript.window.first = '2026-09-01T00:20:00Z'; } }), R.ATTEST_WINDOW_INVALID));
    assert(has(check(scene(), { mutate: (a) => { a.transcript.window.first = 'yesterday'; } }), R.ATTEST_WINDOW_INVALID));
});

test('T29 capturedAt before the review ended, or in the future', () => {
    const sc = scene();
    assert(has(check(sc, { mutate: (a) => { a.capturedAt = '2026-09-01T00:09:59Z'; } }), R.ATTEST_CAPTURED_BEFORE_REVIEW_END));
    assert(has(check(sc, { mutate: (a) => { a.capturedAt = '2026-10-01T00:00:01Z'; } }), R.ATTEST_TIMESTAMP_IN_FUTURE));
});

test('T30 a capture three days late is valid with ATTEST_LATE_CAPTURE', () => {
    const r = check(scene(), { mutate: (a) => { a.capturedAt = '2026-09-04T00:10:00Z'; } });
    assert.equal(r.ok, true);
    assert.deepEqual(r.warnings.map((w) => w.code), [W.ATTEST_LATE_CAPTURE]);
});

test('T31 non-monotonic transcript timestamps use the minimum and maximum', () => {
    const times = ['2026-09-01T00:10:00Z', '2026-09-01T00:00:00Z', '2026-09-01T00:05:00Z', '2026-09-01T00:02:00Z', '2026-09-01T00:07:00Z'];
    const sc = scene({ tx: { times } });
    assert.deepEqual(sc.summary.window, { first: '2026-09-01T00:00:00Z', last: '2026-09-01T00:10:00Z' });
    const r = check(sc);
    assert.equal(r.ok, true, JSON.stringify(r.problems));
});

test('T32 a transcript that never mentions the digest is ATTEST_TRANSCRIPT_UNBOUND', () => {
    const sc = scene();
    const other = fixtureReport({ reviewedDigest: OTHER_DIGEST });
    const buf = fixtureTranscript({ report: other });
    const r = check(sc, { ctx: { transcript: summarizeTranscript(buf, { reviewedDigest: FIXTURE_DIGEST, reviewedAt: sc.report.reviewedAt }) } });
    assert(has(r, R.ATTEST_TRANSCRIPT_UNBOUND, 'reviewedDigest'));
});

test('T33 a transcript that never emitted a report is ATTEST_REPORT_NOT_EMITTED', () => {
    const r = check(scene({ tx: { emit: null } }));
    assert.deepEqual(codes(r), [R.ATTEST_REPORT_NOT_EMITTED]);
});

test('T34 a report edited after the review is ATTEST_REPORT_EDITED_AFTER_REVIEW', () => {
    const edited = fixtureReport({ provenanceEvidence: 'TEST FIXTURE: lead-edited provenance.' });
    const sc = scene({ tx: { emit: edited } });
    const r = check(sc);
    assert.deepEqual(codes(r), [R.ATTEST_REPORT_EDITED_AFTER_REVIEW]);
    assert(has(r, R.ATTEST_REPORT_EDITED_AFTER_REVIEW, 'provenanceEvidence'));
});

test('T35 only the last emitted report must equal the committed one', () => {
    const final = fixtureReport();
    const draft = fixtureReport({ summary: 'TEST FIXTURE: a draft summary.' });
    const draftThenFinal = scene({ tx: { emit: draft, extra: [lineAt(IDS[0], '2026-09-01T00:09:00Z', writeBlock(final))] } });
    assert.equal(draftThenFinal.summary.emittedReports.length, 3);
    assert.equal(check(draftThenFinal).ok, true);
    const finalThenDraft = scene({ tx: { emit: final, extra: [lineAt(IDS[0], '2026-09-01T00:09:00Z', writeBlock(draft))] } });
    const r = check(finalThenDraft);
    assert(has(r, R.ATTEST_REPORT_EDITED_AFTER_REVIEW, 'summary'));
});

test('T36 recorded mode without a ledger decision is ATTEST_ORPHAN', () => {
    assert(has(check(scene(), { ctx: { ledgerDecision: null } }), R.ATTEST_ORPHAN));
});

test('T37 a ledger decision that differs from the attestation is ATTEST_DECISION_MISMATCH', () => {
    const sc = scene();
    const decision = ledgerDecisionFor(sc.report, sc.rtext);
    assert(has(check(sc, { ctx: { ledgerDecision: { ...decision, reportSha256: OTHER_DIGEST } } }), R.ATTEST_DECISION_MISMATCH, /reportSha256/));
    assert(has(check(sc, { ctx: { ledgerDecision: { ...decision, reviewedAt: '2026-09-01T00:06:00Z' } } }), R.ATTEST_DECISION_MISMATCH, /reviewedAt/));
});

test('T38 pre-record with an existing ledger decision is ATTEST_RETROACTIVE', () => {
    const sc = scene();
    const r = check(sc, { ctx: { mode: 'pre-record', path: null, contentDigest: FIXTURE_DIGEST } });
    assert.deepEqual(codes(r), [R.ATTEST_RETROACTIVE]);
});

// ---- set-level scenes: two records with distinct reports, transcripts and agents.
function pair() {
    const a = scene();
    const b = scene({ report: fixtureReport({ starId: 'fixture_star_b' }), tx: { agentId: 'a0000000000000003', requestIds: fixtureRequestIds(2, 10) } });
    return { a, b, headOf: (...scenes) => Object.fromEntries(scenes.map((s) => [s.path, attestationText(s.attestation)])) };
}
const setCodes = (list) => list.map((p) => p.code);

test('T39 two attestations for one report: ATTEST_DUPLICATE_FOR_REPORT and ATTEST_PATH_INVALID', () => {
    const { a } = pair();
    const wrongPath = `${attestationsDir(FIXTURE_LIBRARY)}/copy.attestation.json`;
    const list = attestationSetProblems({ head: { [a.path]: attestationText(a.attestation), [wrongPath]: attestationText(a.attestation) } });
    assert(setCodes(list).includes(R.ATTEST_DUPLICATE_FOR_REPORT));
    assert(list.some((p) => p.code === R.ATTEST_PATH_INVALID && p.path === wrongPath));
    assert.deepEqual(setCodes(attestationSetProblems({ head: pair().headOf(a) })), []);
});

test('T40 a shared request id is ATTEST_REQUEST_ID_REUSED on the second path only', () => {
    const { a, b, headOf } = pair();
    b.attestation.transcript.requestIds = [IDS[1], fixtureRequestIds(1, 10)[0]];
    const list = attestationSetProblems({ head: headOf(a, b) });
    const reused = list.filter((p) => p.code === R.ATTEST_REQUEST_ID_REUSED);
    assert.equal(reused.length, 1);
    assert.equal(reused[0].path, b.path);
    assert(!reused[0].detail.includes('req_'));
});

test('T41 a shared transcript hash or agent id', () => {
    const { a, b, headOf } = pair();
    b.attestation.transcript.sha256 = a.attestation.transcript.sha256;
    const first = attestationSetProblems({ head: headOf(a, b) });
    assert(first.some((p) => p.code === R.ATTEST_TRANSCRIPT_REUSED && p.path === b.path));
    const second = pair();
    second.b.attestation.reviewer.agentRef = second.a.attestation.reviewer.agentRef;
    assert(attestationSetProblems({ head: second.headOf(second.a, second.b) }).some((p) => p.code === R.ATTEST_AGENT_REUSED && p.path === second.b.path));
});

test('T42 a head attestation with no ledger decision is ATTEST_ORPHAN', () => {
    const { a, headOf } = pair();
    const head = headOf(a);
    assert(setCodes(attestationSetProblems({ head, headDecisionReportPaths: new Set() })).includes(R.ATTEST_ORPHAN));
    assert.deepEqual(setCodes(attestationSetProblems({ head, headDecisionReportPaths: new Set([a.attestation.reportPath]) })), []);
    assert.deepEqual(setCodes(attestationSetProblems({ head, headDecisionReportPaths: null })), []);
});

test('T43 compareAttestations: a changed character is modified, a CRLF-only change is not', () => {
    const { a } = pair();
    const text = attestationText(a.attestation);
    assert.deepEqual(compareAttestations({ [a.path]: text.replace('fixture_star', 'fixture_stor') }, { [a.path]: text }), [{ path: a.path, code: R.ATTEST_IMMUTABLE_MODIFIED }]);
    assert.deepEqual(compareAttestations({ [a.path]: text.replace(/\n/g, '\r\n') }, { [a.path]: text }), []);
    assert.deepEqual(compareAttestations({ [a.path]: text }, { [a.path]: text.replace(/\n/g, '\r\n') }), []);
});

test('T44 compareAttestations: a removed attestation', () => {
    const { a } = pair();
    const text = attestationText(a.attestation);
    assert.deepEqual(compareAttestations({ [a.path]: text }, {}), [{ path: a.path, code: R.ATTEST_IMMUTABLE_REMOVED }]);
    assert.deepEqual(compareAttestations({ [a.path]: text }, { [a.path]: null }), [{ path: a.path, code: R.ATTEST_IMMUTABLE_REMOVED }]);
});

test('T45 a new attestation for a report already decided on the base is ATTEST_RETROACTIVE', () => {
    const { a, headOf } = pair();
    const baseDecisions = new Set([a.attestation.reportPath]);
    const added = attestationSetProblems({ head: headOf(a), base: {}, baseDecisionReportPaths: baseDecisions });
    assert(added.some((p) => p.code === R.ATTEST_RETROACTIVE && p.path === a.path));
    const text = attestationText(a.attestation);
    assert.deepEqual(setCodes(attestationSetProblems({ head: { [a.path]: text }, base: { [a.path]: text }, baseDecisionReportPaths: baseDecisions })), []);
});

function deepFreeze(value) {
    if (value !== null && typeof value === 'object') { Object.freeze(value); for (const child of Object.values(value)) deepFreeze(child); }
    return value;
}
test('T46 purity: frozen inputs do not throw and two calls agree', () => {
    const sc = scene();
    const ctx = deepFreeze(structuredClone({
        path: sc.path, reportText: sc.rtext, mode: 'recorded', ledgerDecision: ledgerDecisionFor(sc.report, sc.rtext), contentDigest: null, transcript: sc.summary, now: NOW
    }));
    const text = attestationText(sc.attestation);
    assert.deepEqual(validateAttestation(text, ctx), validateAttestation(text, ctx));
    const head = deepFreeze({ [sc.path]: text });
    const base = deepFreeze({});
    assert.deepEqual(attestationSetProblems({ head, base }), attestationSetProblems({ head, base }));
    assert.deepEqual(compareAttestations(base, head), compareAttestations(base, head));
    assert.deepEqual(summarizeTranscript(Buffer.from(sc.buf), { reviewedDigest: FIXTURE_DIGEST, reviewedAt: sc.report.reviewedAt }), sc.summary);
});

// ---- CLI
const git = (cwd, ...args) => spawnSync('git', ['-c', 'user.name=TEST FIXTURE', '-c', 'user.email=fixture@example.invalid', '-c', 'commit.gpgsign=false', ...args], { cwd, encoding: 'utf8' });
function makeRoot(t, sc, { attestation = sc.attestation, withGit = false } = {}) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-attest-root-'));
    if (withGit) { git(root, 'init', '-q'); git(root, 'commit', '-q', '--allow-empty', '-m', 'TEST FIXTURE base'); }
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-attest-outside-'));
    t.after(() => { fs.rmSync(root, { recursive: true, force: true }); fs.rmSync(outside, { recursive: true, force: true }); });
    const put = (rel, content) => { fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true }); fs.writeFileSync(path.join(root, rel), content); };
    const decision = ledgerDecisionFor(sc.report, sc.rtext);
    put(`docs/knowledge/releases/${FIXTURE_LIBRARY}/ai-release-ledger.json`, `${JSON.stringify({
        schema: 'b3.ai-release-ledger/1', libraryId: FIXTURE_LIBRARY,
        entries: [{ recordId: `${FIXTURE_LIBRARY}.${FIXTURE_STAR}`, starId: FIXTURE_STAR, contentDigest: FIXTURE_DIGEST, aiVerification: [decision] }]
    }, null, 2)}\n`);
    put(sc.attestation.reportPath, sc.rtext);
    put(sc.path, attestationText(attestation));
    const transcript = path.join(outside, 'TEST_FIXTURE_TRANSCRIPT.jsonl');
    fs.writeFileSync(transcript, sc.buf);
    return { root, outside, put, git: (...args) => git(root, ...args), head: () => git(root, 'rev-parse', 'HEAD').stdout.trim(), attestation: path.join(root, sc.path), report: path.join(root, sc.attestation.reportPath), transcript };
}
function runCli(args, { root, cwd = ROOT, env: extraEnv = {} } = {}) {
    const env = { ...process.env, ...extraEnv };
    delete env.STAR_RELEASE_ROOT;
    if (!('RESEARCH_CI_BASE' in extraEnv)) delete env.RESEARCH_CI_BASE;
    if (root) env.STAR_RELEASE_ROOT = root;
    // Recorded-mode runs against a temporary root skip the base comparison unless the test supplies one.
    if (root && !args.includes('--mode') && !args.includes('--base') && !args.includes('--no-base') && !('RESEARCH_CI_BASE' in extraEnv)) args = [...args, '--no-base'];
    const r = spawnSync(process.execPath, [CLI, ...args], { cwd, env, encoding: 'utf8' });
    return { status: r.status, stdout: r.stdout, stderr: r.stderr, lines: r.stdout.split('\n').filter(Boolean) };
}
function snapshot(dir) {
    const out = [];
    const walk = (current) => {
        for (const entry of fs.readdirSync(current, { withFileTypes: true }).sort((x, y) => (x.name < y.name ? -1 : 1))) {
            const full = path.join(current, entry.name);
            if (entry.isDirectory()) { out.push([path.relative(dir, full), 'dir']); walk(full); continue; }
            const stat = fs.lstatSync(full);
            out.push([path.relative(dir, full), stat.size, stat.mtimeMs, crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex')]);
        }
    };
    walk(dir);
    return out;
}

test('T47 CLI: a valid recorded attestation exits 0 with the VALID line last', (t) => {
    const sc = scene();
    const env = makeRoot(t, sc, { withGit: true });
    const before = snapshot(env.root);
    const r = runCli(['--attestation', env.attestation, '--transcript', env.transcript, '--base', env.head()], { root: env.root });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.equal(r.lines.at(-1), VALID_LINE);
    assert.equal(r.lines[0], `attestation ${sc.path}`);
    assert.deepEqual(snapshot(env.root), before);
    const noTranscript = runCli(['--attestation', env.attestation, '--no-transcript', '--base', env.head()], { root: env.root });
    assert.equal(noTranscript.status, 0);
    assert.match(noTranscript.lines.at(-1), /^attestation VALID \(transcript not verified; host-recorded/);
    assert(noTranscript.lines.includes(`WARN ${W.ATTEST_TRANSCRIPT_NOT_VERIFIED} no transcript supplied`));
    assert(!r.stdout.includes('providerConfirmed: true'));
});

test('T48 CLI: a tampered report exits 1 with the hash mismatch', (t) => {
    const sc = scene();
    const env = makeRoot(t, sc);
    fs.writeFileSync(env.report, sc.rtext.replace('synthetic review summary', 'synthetic review summarz'));
    const before = snapshot(env.root);
    const r = runCli(['--attestation', env.attestation, '--transcript', env.transcript], { root: env.root });
    assert.equal(r.status, 1);
    assert(r.lines.some((line) => line.startsWith(`FAIL ${R.ATTEST_REPORT_HASH_MISMATCH} `)), r.stdout);
    assert.match(r.lines.at(-1), /^attestation INVALID \(\d+ problem\(s\)\)$/);
    assert.deepEqual(snapshot(env.root), before);
});

test('T49 CLI usage errors exit 2 with USAGE', () => {
    const f = path.join(os.tmpdir(), 'TEST_FIXTURE_NOT_READ.json');
    for (const args of [
        ['--attestation', f],
        ['--attestation', f, '--no-transcript', '--report', f],
        ['--attestation', f, '--no-transcript', '--bogus'],
        ['--attestation', f, '--no-transcript', '--mode', 'pre-record'],
        ['--attestation', f, '--no-transcript', '--transcript', f],
        ['--attestation', f, '--no-transcript', '--mode', 'whenever'],
        ['--no-transcript'],
        ['--attestation', f, '--attestation', f, '--no-transcript'],
        ['positional', '--no-transcript'],
        []
    ]) {
        const r = runCli(args);
        assert.equal(r.status, 2, args.join(' '));
        assert(r.stderr.startsWith('USAGE'), `${args.join(' ')}: ${r.stderr}`);
        assert.equal(r.stdout, '');
    }
});

test('T50 CLI refuses a symlinked transcript or attestation with INPUT', (t) => {
    const sc = scene();
    const env = makeRoot(t, sc);
    const link = path.join(env.outside, 'LINK.jsonl');
    try { fs.symlinkSync(env.transcript, link); } catch (error) { if (error.code === 'EPERM' || error.code === 'EACCES') return t.skip('symlinks are not permitted here'); throw error; }
    const viaLink = runCli(['--attestation', env.attestation, '--transcript', link], { root: env.root });
    assert.equal(viaLink.status, 2);
    assert(viaLink.stderr.startsWith('INPUT'), viaLink.stderr);
    const real = fs.readFileSync(env.attestation);
    const target = path.join(env.outside, 'REAL.attestation.json');
    fs.writeFileSync(target, real);
    fs.rmSync(env.attestation);
    fs.symlinkSync(target, env.attestation);
    const attLink = runCli(['--attestation', env.attestation, '--transcript', env.transcript], { root: env.root });
    assert.equal(attLink.status, 2);
    assert(attLink.stderr.startsWith('INPUT'), attLink.stderr);
    return undefined;
});

function invalidAttestation(sc) {
    const att = structuredClone(sc.attestation);
    att.reviewer.agentRef = OTHER_AGENT;
    att.reviewer.sessionRef = OTHER_SESSION;
    att.transcript.requestIds = [...IDS, ...fixtureRequestIds(1, 50)];
    att.transcript.sha256 = OTHER_DIGEST;
    return att;
}

test('T51 CLI never prints a request id, session, agent or full transcript hash', (t) => {
    const sc = scene();
    const env = makeRoot(t, sc, { attestation: invalidAttestation(sc) });
    const r = runCli(['--attestation', env.attestation, '--transcript', env.transcript], { root: env.root });
    assert.equal(r.status, 1);
    assert(r.lines.filter((line) => line.startsWith('FAIL ')).length >= 4, r.stdout);
    const all = r.stdout + r.stderr;
    for (const secret of ['req_', FIXTURE_SESSION, FIXTURE_AGENT, OTHER_AGENT, OTHER_SESSION, sc.summary.sha256, OTHER_DIGEST]) assert(!all.includes(secret), `output leaks ${secret.slice(0, 6)}`);
});

test('T52 CLI is read-only: snapshots are equal and no write API appears in the sources', (t) => {
    const sc = scene();
    const env = makeRoot(t, sc);
    const before = snapshot(env.root);
    runCli(['--attestation', env.attestation, '--transcript', env.transcript], { root: env.root });
    fs.writeFileSync(env.report, sc.rtext.replace('synthetic review summary', 'synthetic review summarz'));
    const tamperedSnapshot = snapshot(env.root);
    runCli(['--attestation', env.attestation, '--transcript', env.transcript], { root: env.root });
    assert.deepEqual(snapshot(env.root), tamperedSnapshot);
    fs.writeFileSync(env.report, sc.rtext);
    fs.writeFileSync(env.attestation, attestationText(invalidAttestation(sc)));
    const invalidSnapshot = snapshot(env.root);
    runCli(['--attestation', env.attestation, '--transcript', env.transcript], { root: env.root });
    assert.deepEqual(snapshot(env.root), invalidSnapshot);
    fs.writeFileSync(env.attestation, attestationText(sc.attestation));
    assert.deepEqual(snapshot(env.root).map((row) => row[0]), before.map((row) => row[0]));
    const writeApi = /\b(?:writeFile|appendFile|mkdir|mkdtemp|rmdir|rm|rename|copyFile|cp|unlink|symlink|link|truncate|createWriteStream|open|chmod|chown|utimes)(?:Sync)?\s*\(/;
    for (const rel of ['scripts/release/validate-attestation.mjs', 'backend/src/knowledge/attestation/reviewAttestation.js', 'backend/src/knowledge/attestation/hostTranscript.js']) {
        const source = fs.readFileSync(BIN(rel), 'utf8');
        assert.doesNotMatch(source, writeApi, rel);
        assert.doesNotMatch(source, /(?:from\s+|import\(\s*)['"][^'"]*(?:record-ai-review|prepare-ai-review|check-star-ledger|build\w*Release)/, rel);
    }
});

test('T53 CLI against the real repository changes nothing', (t) => {
    const git = () => spawnSync('git', ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' }).stdout;
    const sc = scene();
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-attest-real-'));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    const att = path.join(tmp, 'TEST_FIXTURE.attestation.json');
    const rep = path.join(tmp, 'TEST_FIXTURE.report.json');
    fs.writeFileSync(att, attestationText(sc.attestation));
    fs.writeFileSync(rep, sc.rtext);
    const before = git();
    const r = runCli(['--attestation', att, '--no-transcript', '--mode', 'pre-record', '--report', rep]);
    assert.equal(git(), before);
    assert([0, 1].includes(r.status), r.stderr);
    assert.equal(r.lines[0], `attestation expected path ${sc.path}`);
    assert(r.lines.some((line) => line.startsWith(`FAIL ${R.ATTEST_DIGEST_MISMATCH} `)), 'the fixture record is not in the real ledger');
    const releases = path.join(ROOT, 'docs/knowledge/releases');
    for (const name of fs.readdirSync(releases)) assert.equal(fs.existsSync(path.join(releases, name, 'attestations')), false, name);
    assert.equal(path.dirname(sc.path).endsWith('attestations'), true);
});

test('T50b CLI refuses an attestation reached through a directory link with INPUT', (t) => {
    const sc = scene();
    const env = makeRoot(t, sc);
    const dir = path.dirname(env.attestation);
    const moved = path.join(env.outside, 'attestations-real');
    fs.renameSync(dir, moved);
    try { fs.symlinkSync(moved, dir, process.platform === 'win32' ? 'junction' : 'dir'); } catch (error) { if (error.code === 'EPERM' || error.code === 'EACCES') return t.skip('links are not permitted here'); throw error; }
    const r = runCli(['--attestation', env.attestation, '--transcript', env.transcript], { root: env.root });
    assert.equal(r.status, 2, r.stdout);
    assert(r.stderr.startsWith('INPUT'), r.stderr);
    return undefined;
});

// ---- review follow-up: base comparison, strictness and wording
test('T54 CLI: recorded mode with a base returns ATTEST_RETROACTIVE for a decision already on the base', (t) => {
    const sc = scene();
    const env = makeRoot(t, sc, { withGit: true });
    env.git('add', 'docs/knowledge/releases/star-library-v2/ai-release-ledger.json', sc.attestation.reportPath);
    env.git('commit', '-q', '-m', 'TEST FIXTURE decision already on base');
    const r = runCli(['--attestation', env.attestation, '--transcript', env.transcript, '--base', env.head()], { root: env.root });
    assert.equal(r.status, 1, r.stdout);
    assert(r.lines.some((line) => line.startsWith(`FAIL ${R.ATTEST_RETROACTIVE} `)), r.stdout);
    assert.match(r.lines.at(-1), /^attestation INVALID/);
});

test('T55 CLI: recorded mode with a base returns ATTEST_IMMUTABLE_MODIFIED and ATTEST_IMMUTABLE_REMOVED', (t) => {
    const sc = scene();
    const other = scene({ report: fixtureReport({ starId: 'fixture_star_b' }), tx: { agentId: 'a0000000000000003', requestIds: fixtureRequestIds(2, 10) } });
    const env = makeRoot(t, sc, { withGit: true });
    env.put(other.path, attestationText(other.attestation));
    env.put(sc.path, attestationText({ ...sc.attestation, disclosures: ['TEST FIXTURE: earlier committed wording.'] }));
    env.git('add', other.path, sc.path);
    env.git('commit', '-q', '-m', 'TEST FIXTURE attestations on base');
    const base = env.head();
    fs.rmSync(path.join(env.root, other.path));
    fs.writeFileSync(env.attestation, attestationText(sc.attestation));
    const r = runCli(['--attestation', env.attestation, '--transcript', env.transcript, '--base', base], { root: env.root });
    assert.equal(r.status, 1, r.stdout);
    assert(r.lines.some((line) => line.startsWith(`FAIL ${R.ATTEST_IMMUTABLE_MODIFIED} ${sc.path}`)), r.stdout);
    assert(r.lines.some((line) => line.startsWith(`FAIL ${R.ATTEST_IMMUTABLE_REMOVED} ${other.path}`)), r.stdout);
});

test('T56 CLI: recorded mode fails closed without a base; --no-base and RESEARCH_CI_BASE are explicit', (t) => {
    const sc = scene();
    const env = makeRoot(t, sc, { withGit: true });
    const common = ['--attestation', env.attestation, '--transcript', env.transcript];
    const noBase = runCli(common, { root: env.root, env: { RESEARCH_CI_BASE: '' } });
    assert.equal(noBase.status, 2);
    assert(noBase.stderr.startsWith('USAGE'), noBase.stderr);
    const optOut = runCli([...common, '--no-base'], { root: env.root });
    assert.equal(optOut.status, 0, optOut.stdout);
    assert(optOut.lines.some((line) => line.startsWith(`WARN ${W.ATTEST_BASE_NOT_CHECKED} `)));
    assert.match(optOut.lines.at(-1), /^attestation VALID \(base checks not performed; host-recorded/);
    const viaEnv = runCli(common, { root: env.root, env: { RESEARCH_CI_BASE: env.head() } });
    assert.equal(viaEnv.status, 0, viaEnv.stdout);
    assert.equal(viaEnv.lines.at(-1), VALID_LINE);
    const badSha = runCli([...common, '--base', 'abc'], { root: env.root });
    assert.equal(badSha.status, 2);
    const unknown = runCli([...common, '--base', 'c'.repeat(40)], { root: env.root });
    assert.equal(unknown.status, 2);
    assert(unknown.stderr.startsWith('INPUT'), unknown.stderr);
    const both = runCli([...common, '--base', env.head(), '--no-base'], { root: env.root });
    assert.equal(both.status, 2);
});

test('T57 CLI: pre-record also runs the set checks against the committed attestations', (t) => {
    const sc = scene();
    const env = makeRoot(t, sc);
    const candidate = scene({ report: fixtureReport({ starId: 'fixture_star_b' }), tx: { agentId: 'a0000000000000003', requestIds: fixtureRequestIds(2, 1) } });
    const tmp = path.join(env.outside, 'candidate');
    fs.mkdirSync(tmp);
    fs.writeFileSync(path.join(tmp, 'att.json'), attestationText(candidate.attestation));
    fs.writeFileSync(path.join(tmp, 'rep.json'), candidate.rtext);
    const r = runCli(['--attestation', path.join(tmp, 'att.json'), '--no-transcript', '--mode', 'pre-record', '--report', path.join(tmp, 'rep.json')], { root: env.root });
    assert.equal(r.status, 1, r.stdout);
    assert(r.lines.some((line) => line.startsWith(`FAIL ${R.ATTEST_REQUEST_ID_REUSED} ${candidate.path}`)), r.stdout);
    assert(!r.stdout.includes('req_'));
});

test('T58 CLI: an entry under attestations/ that is not a regular *.attestation.json file is an INPUT error', (t) => {
    const sc = scene();
    const env = makeRoot(t, sc);
    const dir = path.dirname(env.attestation);
    for (const make of [() => fs.writeFileSync(path.join(dir, 'notes.txt'), 'TEST FIXTURE'), () => fs.writeFileSync(path.join(dir, 'x.json'), 'TEST FIXTURE'), () => fs.mkdirSync(path.join(dir, 'sub'))]) {
        make();
        const r = runCli(['--attestation', env.attestation, '--transcript', env.transcript], { root: env.root });
        assert.equal(r.status, 2, r.stdout);
        assert(r.stderr.startsWith('INPUT'), r.stderr);
        fs.rmSync(path.join(dir, 'notes.txt'), { force: true });
        fs.rmSync(path.join(dir, 'x.json'), { force: true });
        fs.rmSync(path.join(dir, 'sub'), { recursive: true, force: true });
    }
});

test('T59 host.cliVersion not in the transcript is ATTEST_TRANSCRIPT_MISMATCH', () => {
    assert(has(check(scene(), { mutate: (a) => { a.host.cliVersion = '9.9.9'; } }), R.ATTEST_TRANSCRIPT_MISMATCH, 'host.cliVersion'));
});

test('T60 digest and reviewedAt only in the user prompt are ATTEST_TRANSCRIPT_UNBOUND', () => {
    const report = fixtureReport();
    const stranger = fixtureReport({ reviewedDigest: OTHER_DIGEST, reviewedAt: '2026-09-01T00:06:00Z' });
    const buf = fixtureTranscript({ report: stranger, emit: null, userText: `TEST FIXTURE: ${report.reviewedDigest} ${report.reviewedAt}` });
    const summary = summaryOf(buf, report);
    assert.equal(summary.containsDigest, false);
    assert.equal(summary.containsReviewedAt, false);
    const r = check(scene(), { ctx: { transcript: summary } });
    assert(has(r, R.ATTEST_TRANSCRIPT_UNBOUND, 'reviewedDigest, reviewedAt'));
});

test('T61 a transcript line with a duplicate key is ATTEST_TRANSCRIPT_MALFORMED', () => {
    const buf = fixtureTranscript({ extra: ['{"type":"user","agentId":"a0000000000000001","agentId":"a0000000000000002"}'] });
    const summary = summaryOf(buf);
    assert.equal(summary.problem, R.ATTEST_TRANSCRIPT_MALFORMED);
    assert(has(check(scene(), { ctx: { transcript: summary } }), R.ATTEST_TRANSCRIPT_MALFORMED));
});

test('T62 an upper-case agent reference is malformed', () => {
    assert.deepEqual(codes(check(scene(), { mutate: (a) => { a.reviewer.agentRef = FIXTURE_AGENT.toUpperCase(); } })), [R.ATTEST_MALFORMED]);
});

test('T63 more placeholder spellings in disclosures', () => {
    for (const value of ['xxx', 'XXXX', 'REPLACE_ME', '...', '\u2026', 'n/a', 'N/A', 'FIXME', 'TBD']) {
        assert(has(check(scene(), { mutate: (a) => { a.disclosures = [value]; } }), R.ATTEST_PLACEHOLDER), value);
    }
    assert.equal(check(scene(), { mutate: (a) => { a.disclosures = ['TEST FIXTURE: a sentence about extra review.']; } }).ok, true);
});
