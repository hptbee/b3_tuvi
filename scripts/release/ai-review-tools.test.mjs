// Tests for prepare-ai-review.mjs and record-ai-review.mjs (release policy V2, docs/tuvi/RELEASE_GOVERNANCE_V2.md
// section 6). Run from the repository root: node --test scripts/release/ai-review-tools.test.mjs
// Everything runs in a TEMPORARY COPY of the release files: the AI profile registered there and every report recorded
// there are SYNTHETIC TEST FIXTURES. The repository's own registry, ledgers and reports are never written.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { LIBRARIES, PATHS, SUPPORTING_PATHS, readLibraryInputs, serialize, syncAiLedger } from '../../backend/scripts/buildStarRelease.mjs';
import { REVISIONS_DIR, fixtureRevision, revisionsFile } from '../../backend/test/fixtures/revisionFixtures.mjs';
import { DIMENSIONS, REASONS, aiReportPath, decisionFromReport, readAiReviewers } from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
import { PROVENANCE_NOTE_VI } from '../../backend/src/knowledge/stars/starContent.js';
import { DELEGATED_PROFILE, FIXTURE_PROFILE, aiReviewersText, withRegistration } from '../../backend/test/fixtures/aiReleaseFixtures.mjs';
import { CONTEXTUAL_LIBRARY, CONTEXTUAL_PATHS } from '../../backend/scripts/buildContextualRelease.mjs';
import { OUTPUT_DIRECTORY, buildBundle, runPrepare } from './prepare-ai-review.mjs';
import { runRecord } from './record-ai-review.mjs';
import {SUPPORTING_ADDITION_FILES} from '../../backend/src/knowledge/stars/supportingRegistrations.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const lf = (t) => t.replace(/\r\n/g, '\n');
const readRepo = (rel) => lf(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const NOW = Date.parse('2026-10-01T00:00:00Z');

/** A temporary copy holding the release inputs of both libraries and every source file their packets cite. */
function scratch(t) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-ai-review-tools-'));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    const put = (rel, text) => { fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true }); fs.writeFileSync(path.join(tmp, rel), text); };
    for (const rel of new Set([...Object.values(PATHS), ...Object.values(SUPPORTING_PATHS)])) put(rel, readRepo(rel));
    for (const rel of [PATHS.packet, SUPPORTING_PATHS.packet]) for (const def of Object.values(JSON.parse(readRepo(rel)).sourceFiles ?? {})) if (def?.path && fs.existsSync(path.join(ROOT, def.path))) put(def.path, readRepo(def.path));
    // Canonical supporting inputs compose additive registrations beyond the frozen twelve-record packet.
    for (const rel of SUPPORTING_ADDITION_FILES) put(rel, readRepo(rel));
    // The committed review reports and per-record revisions, so the copy derives exactly the committed artifacts.
    for (const lib of Object.values(LIBRARIES)) for (const dir of [lib.reviewsDir, lib.revisionsDir].filter(Boolean)) {
        if (!fs.existsSync(path.join(ROOT, dir))) continue;
        for (const name of fs.readdirSync(path.join(ROOT, dir))) if (name.endsWith('.json')) put(`${dir}/${name}`, readRepo(`${dir}/${name}`));
    }
    // TEST FIXTURE: a profile registered in the temporary copy only.
    put(PATHS.aiReviewers, aiReviewersText([FIXTURE_PROFILE]));
    return { tmp, put, read: (rel) => lf(fs.readFileSync(path.join(tmp, rel), 'utf8')), exists: (rel) => fs.existsSync(path.join(tmp, rel)) };
}

/** Strip one star's aiVerification ledger decisions and its current-digest report file in the temporary copy only (prior-digest reports remain for REVISIONS). */
function stripStarReviews({ tmp, read, put }, starId) {
    const ledger = JSON.parse(read(PATHS.aiLedger));
    const entry = ledger.entries.find((e) => e.starId === starId);
    if (!entry) return;
    const currentReport = aiReportPath('star-library-v2', starId, entry.contentDigest);
    fs.rmSync(path.join(tmp, currentReport), { force: true });
    entry.aiVerification = [];
    put(PATHS.aiLedger, serialize(ledger));
}

/** A completed report from the bundle's template (all PASS, approved) with optional edits. */
function completed(bundle, edit) {
    const report = structuredClone(bundle.reportTemplate);
    Object.assign(report, { profileId: FIXTURE_PROFILE.profileId, model: FIXTURE_PROFILE.model, reviewedAt: '2026-09-01T00:00:00Z', decision: 'approved', summary: 'TEST FIXTURE: synthetic review, not a real review.',
        provenanceEvidence: 'TEST FIXTURE: no real session; a real report names its session or transcript and API request id.' });
    for (const key of DIMENSIONS) report.dimensions[key] = { verdict: 'PASS', findings: [] };
    // The template is for the default tier: it names the tier and has no escalationReason key (L3).
    assert.equal(Object.hasOwn(report, 'escalationReason'), false);
    assert.match(bundle.reportTemplate.profileId, /default-tier profileId/);
    if (edit) edit(report);
    return report;
}
const writeReport = (dir, name, report) => { const file = path.join(dir, name); fs.writeFileSync(file, serialize(report)); return file; };
const tree = (dir) => fs.readdirSync(dir, { recursive: true }).map((p) => p.split(path.sep).join('/')).filter((p) => !p.startsWith('.b3')).sort();

test('prepare: writes only the local bundle, with exact content, digest, cited source lines, rubric and template', (t) => {
    const { tmp, read, exists } = scratch(t);
    const before = tree(tmp);
    const written = runPrepare(['--library', 'main', '--star', 'tu_vi'], { root: tmp });
    assert.equal(written, `${OUTPUT_DIRECTORY}/main/tu_vi.json`);
    assert.deepEqual(tree(tmp), before, 'nothing outside .b3/ai-review is written');
    const bundle = JSON.parse(read(written));
    // The bundle carries the EFFECTIVE record (the committed tu_vi.r1 and tu_vi.r2 apply in the copy).
    const record = JSON.parse(readLibraryInputs(LIBRARIES.starLibraryV2, tmp).packet).records.find((r) => r.starId === 'tu_vi');
    assert.equal(record.editorialVersion, 'skv2-editorial-3+tu_vi.r1+tu_vi.r2');
    assert.equal(bundle.schema, 'b3.ai-review-bundle/1');
    assert.equal(bundle.policy, 'b3-release-policy/3');
    assert.deepEqual(bundle.publicContent, record.publicContent);
    assert.equal(bundle.contentDigest, record.contentDigest);
    assert.equal(bundle.reportPath, aiReportPath('star-library-v2', 'tu_vi', record.contentDigest));
    assert.deepEqual(bundle.claims.themes, record.themes);
    assert.deepEqual(bundle.disputes, record.disputedReadings);
    assert(bundle.citations.length > 0);
    for (const c of bundle.citations) {
        assert(Array.isArray(c.lines) && c.lines.length > 0, c.key);
        assert.equal(c.lfSha256Matches, true, `${c.key}: the cited lines hash as the packet records`);
        assert(c.citedAt.length > 0);
    }
    assert.deepEqual(bundle.rubric.dimensions.map((d) => d.key), DIMENSIONS);
    assert.equal(bundle.rubric.version, 'b3-ai-editorial-rubric/1');
    assert.equal(bundle.reportTemplate.reviewedDigest, record.contentDigest);
    assert.deepEqual(bundle.reportTemplate.unresolved, { sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' });
    assert.match(bundle.notice, /NOT PUBLICLY RELEASED/);
    // Supporting library, and a re-run overwrites only its own regular file.
    assert.equal(runPrepare(['--library', 'supporting', '--star', 'kinh_duong'], { root: tmp }), `${OUTPUT_DIRECTORY}/supporting/kinh_duong.json`);
    const supporting = JSON.parse(read(`${OUTPUT_DIRECTORY}/supporting/kinh_duong.json`));
    assert(supporting.disputes.length > 0, 'supporting disputes are carried');
    assert(supporting.citations.every((c) => c.lfSha256Matches === true));
    runPrepare(['--library', 'main', '--star', 'tu_vi'], { root: tmp });
    assert(exists(written));
    // The CLI entry point (STAR_RELEASE_ROOT) writes the same bundle path.
    const out = spawnSync(process.execPath, [path.join(ROOT, 'scripts/release/prepare-ai-review.mjs'), '--library', 'supporting', '--star', 'loc_ton'], { env: { ...process.env, STAR_RELEASE_ROOT: tmp }, encoding: 'utf8' });
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /wrote \.b3\/ai-review\/supporting\/loc_ton\.json/);
    assert.deepEqual(tree(tmp), before);
});

test('prepare: strict selection and refusal of symlinked or non-regular output paths', (t) => {
    const { tmp } = scratch(t);
    for (const args of [[], ['--library', 'main'], ['--library', 'main', '--star', 'loc_ton'], ['--library', 'supporting', '--star', 'tu_vi'], ['--library', 'all', '--star', 'tu_vi'],
        ['--library', 'main', '--star', '../tu_vi'], ['--library', 'main', '--library', 'main', '--star', 'tu_vi'], ['--star', 'tu_vi', '--star', 'thien_co'], ['--library', 'main', '--star', 'tu_vi', '--out', 'x']]) {
        assert.throws(() => runPrepare(args, { root: tmp }), /Usage|Invalid selection/, args.join(' '));
    }
    assert.equal(fs.existsSync(path.join(tmp, '.b3')), false, 'nothing written on a refused selection');
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-ai-review-outside-'));
    t.after(() => fs.rmSync(outside, { recursive: true, force: true }));
    fs.symlinkSync(outside, path.join(tmp, '.b3'), process.platform === 'win32' ? 'junction' : 'dir');
    assert.throws(() => runPrepare(['--library', 'main', '--star', 'tu_vi'], { root: tmp }), /Refusing unsafe review output directory/);
    assert.deepEqual(fs.readdirSync(outside), [], 'the symlink target is untouched');
    fs.unlinkSync(path.join(tmp, '.b3'));
    fs.mkdirSync(path.join(tmp, OUTPUT_DIRECTORY, 'main'), { recursive: true });
    fs.mkdirSync(path.join(tmp, OUTPUT_DIRECTORY, 'main', 'tu_vi.json'));
    assert.throws(() => runPrepare(['--library', 'main', '--star', 'tu_vi'], { root: tmp }), /Refusing unsafe review output file/);
    assert.throws(() => buildBundle('main', 'loc_ton', { root: tmp }), /Unknown star/);
});

test('record: validates against the current digest and profile, copies the report, appends one decision; the build then releases', (t) => {
    const s = scratch(t);
    stripStarReviews(s, 'cu_mon');
    const { tmp, read, exists } = s;
    const bundle = buildBundle('main', 'cu_mon', { root: tmp });
    const report = completed(bundle);
    const file = writeReport(tmp, 'report.json', report);
    const ledgerBefore = read(PATHS.aiLedger);
    const result = runRecord(['--library', 'main', file], { root: tmp, now: NOW });
    assert.deepEqual(result, { status: 'recorded', reportPath: bundle.reportPath, starId: 'cu_mon' });
    assert.equal(read(bundle.reportPath), serialize(report), 'the report is copied verbatim (LF)');
    const ledger = JSON.parse(read(PATHS.aiLedger));
    const entry = ledger.entries.find((e) => e.starId === 'cu_mon');
    assert.deepEqual(entry.aiVerification, [decisionFromReport(report, serialize(report), { libraryId: 'star-library-v2' })]);
    assert.deepEqual([entry.sourceAuthentication, entry.rights], [{ status: 'UNRESOLVED' }, { status: 'UNRESOLVED' }], 'statuses untouched');
    const others = JSON.parse(ledgerBefore).entries.filter((e) => e.starId !== 'cu_mon');
    assert.deepEqual(ledger.entries.filter((e) => e.starId !== 'cu_mon'), others, 'other entries untouched');
    assert.equal(read(PATHS.aiReviewers), aiReviewersText([FIXTURE_PROFILE]), 'the registry is untouched');
    assert.equal(read(PATHS.ledger), readRepo(PATHS.ledger), 'the legacy ledger is untouched');
    // Idempotent: the same report again changes nothing.
    const recorded = read(PATHS.aiLedger);
    assert.equal(runRecord(['--library', 'main', file], { root: tmp, now: NOW }).status, 'already-recorded');
    assert.equal(read(PATHS.aiLedger), recorded);
    // A different report for the same record and digest is refused; nothing is rewritten.
    const other = writeReport(tmp, 'other.json', completed(bundle, (r) => { r.summary = 'TEST FIXTURE: a second opinion.'; r.reviewedAt = '2026-09-02T00:00:00Z'; }));
    assert.throws(() => runRecord(['--library', 'main', other], { root: tmp, now: NOW }), /A different report is already recorded/);
    assert.equal(read(PATHS.aiLedger), recorded);
    assert.equal(read(bundle.reportPath), serialize(report));
    // The build in the copy releases cu_mon with the unverified disclosure; --check passes.
    const script = path.join(ROOT, 'backend/scripts/buildStarRelease.mjs');
    const build = (...args) => spawnSync(process.execPath, [script, ...args], { env: { ...process.env, STAR_RELEASE_ROOT: tmp }, encoding: 'utf8' });
    let out = build('--write');
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /cu_mon\s+RELEASED\s+provenance=unverified/);
    const artifact = JSON.parse(read(PATHS.artifact));
    const item = artifact.stars.find((s) => s.starId === 'cu_mon');
    assert.deepEqual(item.provenance, { sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI });
    assert.deepEqual(artifact.stars.filter((s) => s.publication === 'released').map((s) => s.starId), ['cu_mon']);
    const warning = new RegExp(`WARNING star-library-v2\\.cu_mon is RELEASED \\(public\\) on the AI approval of profile fixture-ai-reviewer \\(model claude-opus-5-5\\), report ${bundle.reportPath.replace(/[./]/g, '\\$&')}`);
    assert.match(out.stderr, warning, '--write warns about every released record');
    out = build('--check');
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stderr, warning, '--check warns too, without failing');
    assert(exists(bundle.reportPath));
    // The CLI entry point (STAR_RELEASE_ROOT), for the same report: already recorded.
    out = spawnSync(process.execPath, [path.join(ROOT, 'scripts/release/record-ai-review.mjs'), '--library', 'main', file], { env: { ...process.env, STAR_RELEASE_ROOT: tmp }, encoding: 'utf8' });
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /already recorded/);
});

test('registering an AI profile makes both artifacts stale through derivedFrom: --check says so, --write in the same change fixes it', (t) => {
    // The scratch copy registers the fixture profile in ai-reviewers.json, exactly like a registration change.
    const { tmp } = scratch(t);
    const script = path.join(ROOT, 'backend/scripts/buildStarRelease.mjs');
    const build = (...args) => spawnSync(process.execPath, [script, ...args], { env: { ...process.env, STAR_RELEASE_ROOT: tmp }, encoding: 'utf8' });
    let out = build('--check');
    assert.equal(out.status, 1);
    for (const artifact of [PATHS.artifact, SUPPORTING_PATHS.artifact]) {
        assert.match(out.stderr, new RegExp(`${artifact.replace(/[./]/g, '\\$&')} is stale \\(derivedFrom changed: ai-reviewers\\.json \\(an AI profile was registered or changed\\)\\): run scripts/buildStarRelease\\.mjs --write in this same change`));
    }
    out = build('--write');
    assert.equal(out.status, 0, out.stderr);
    out = build('--check');
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /0 released, 14 withheld/, 'registration alone releases nothing');
});

test('record (revision 3): an escalation-tier report needs escalationReason; the reason is copied with the report', (t) => {
    const s = scratch(t);
    stripStarReviews(s, 'thien_luong');
    const { tmp, read, put } = s;
    const escalation = { ...FIXTURE_PROFILE, profileId: 'fixture-escalation-reviewer', model: 'claude-fable-5-1', tier: 'escalation' };
    put(PATHS.aiReviewers, aiReviewersText([FIXTURE_PROFILE, escalation]));
    const bundle = buildBundle('main', 'thien_luong', { root: tmp });
    assert.match(bundle.rubric.rules.join('\n'), /escalation-tier profile only on a documented criterion/);
    assert.match(bundle.rubric.rules.join('\n'), /The template is for the default tier and has no escalationReason key/);
    assert.equal(Object.hasOwn(bundle.reportTemplate, 'escalationReason'), false);
    const report = (edit) => completed(bundle, (r) => { r.profileId = escalation.profileId; r.model = escalation.model; if (edit) edit(r); });
    const before = read(PATHS.aiLedger);
    assert.throws(() => runRecord(['--library', 'main', writeReport(tmp, 'esc.json', report())], { root: tmp, now: NOW }), /AI_ESCALATION_REASON_MISSING/);
    assert.throws(() => runRecord(['--library', 'main', writeReport(tmp, 'esc.json', report((r) => { r.escalationReason = '<escalation criterion and disputed spans>'; }))], { root: tmp, now: NOW }), /AI_REPORT_PLACEHOLDER/);
    assert.equal(read(PATHS.aiLedger), before, 'nothing written');
    const good = report((r) => { r.escalationReason = 'TEST FIXTURE: conflicting traditions on the disputed span.'; });
    assert.equal(runRecord(['--library', 'main', writeReport(tmp, 'esc.json', good)], { root: tmp, now: NOW }).status, 'recorded');
    assert.equal(JSON.parse(read(bundle.reportPath)).escalationReason, good.escalationReason);
});

test('per-record revision: prepare bundles the EFFECTIVE content; record validates against the revised digest (temporary copy)', (t) => {
    const { tmp, read, put } = scratch(t);
    const original = JSON.parse(read(PATHS.packet)).records.find((r) => r.starId === 'tu_vi');
    // Premise built in the copy: the committed revisions (tu_vi.r1, tu_vi.r2) are replaced by one fixture revision of
    // the raw record; the committed decisions (two rejections and the approval of the r2 digest) stay as history.
    for (const name of fs.readdirSync(path.join(tmp, REVISIONS_DIR))) fs.rmSync(path.join(tmp, REVISIONS_DIR, name));
    put(`${REVISIONS_DIR}/REVISIONS-1.json`, revisionsFile([fixtureRevision(original)]));
    const effective = JSON.parse(readLibraryInputs(LIBRARIES.starLibraryV2, tmp).packet).records.find((r) => r.starId === 'tu_vi');
    assert.notEqual(effective.contentDigest, original.contentDigest);
    // Workflow: --sync-ledger moves tu_vi to the revised identity first (prepare refuses a stale ledger entry).
    const oldLedger = read(PATHS.aiLedger);
    assert.throws(() => buildBundle('main', 'tu_vi', { root: tmp }), /AI_LEDGER_ENTRY_STALE/);
    const synced = serialize(syncAiLedger(LIBRARIES.starLibraryV2, readLibraryInputs(LIBRARIES.starLibraryV2, tmp).packet, oldLedger));
    put(PATHS.aiLedger, synced);
    const bundle = buildBundle('main', 'tu_vi', { root: tmp });
    assert.equal(bundle.contentDigest, effective.contentDigest);
    assert.deepEqual(bundle.publicContent, effective.publicContent);
    assert.equal(bundle.editorialVersion, 'skv2-editorial-3+tu_vi.r1');
    assert.equal(bundle.reportTemplate.reviewedDigest, effective.contentDigest);
    assert.match(JSON.stringify(bundle.publicContent), /TEST FIXTURE: đoạn tóm tắt thay thế/);
    // record validates against the revised digest, and refuses while the ledger is not synced.
    // One minute after the latest committed decision of tu_vi (the approval of the r2 digest, 2026-10-24T18:44:41Z).
    const latest = JSON.parse(synced).entries.find((e) => e.starId === 'tu_vi').aiVerification.at(-1).reviewedAt;
    const report = completed(bundle, (r) => { r.reviewedAt = new Date(Date.parse(latest) + 60e3).toISOString().replace(/\.\d{3}Z$/, 'Z'); });
    assert(Date.parse(report.reviewedAt) > Date.parse(latest));
    const file = writeReport(tmp, 'revised.json', report);
    put(PATHS.aiLedger, oldLedger);
    assert.throws(() => runRecord(['--library', 'main', file], { root: tmp, now: NOW + 30 * 86400000 }), /AI ledger refused: .*out of sync/);
    put(PATHS.aiLedger, synced);
    assert.equal(runRecord(['--library', 'main', file], { root: tmp, now: NOW + 30 * 86400000 }).status, 'recorded');
    const entry = JSON.parse(read(PATHS.aiLedger)).entries.find((e) => e.starId === 'tu_vi');
    assert.equal(entry.contentDigest, effective.contentDigest);
    assert.deepEqual(entry.aiVerification.map((d) => d.decision), [...JSON.parse(oldLedger).entries.find((e) => e.starId === 'tu_vi').aiVerification.map((d) => d.decision), 'approved'],
        'the rejections of earlier digests stay as history');
});

test('record: refuses every invalid report and writes nothing', (t) => {
    const registryBefore = readRepo(PATHS.aiReviewers);
    const repoReviews = (rel) => (fs.existsSync(path.join(ROOT, rel)) ? fs.readdirSync(path.join(ROOT, rel)).sort() : []);
    const repoBefore = { main: readRepo(PATHS.aiLedger), supporting: readRepo(SUPPORTING_PATHS.aiLedger), reviews: repoReviews('docs/knowledge/releases/star-library-v2/ai-reviews') };
    const s = scratch(t);
    stripStarReviews(s, 'thien_co');
    const { tmp, read, put } = s;
    const bundle = buildBundle('main', 'thien_co', { root: tmp });
    const snapshot = () => [read(PATHS.aiLedger), fs.existsSync(path.join(tmp, 'docs/knowledge/releases/star-library-v2/ai-reviews'))];
    const before = snapshot();
    const refuse = (label, edit, pattern, { library = 'main', now = NOW } = {}) => {
        const file = writeReport(tmp, 'bad.json', typeof edit === 'function' || edit === undefined ? completed(bundle, edit) : edit);
        assert.throws(() => runRecord(['--library', library, file], { root: tmp, now }), pattern, label);
        assert.deepEqual(snapshot(), before, `${label}: nothing written`);
    };
    refuse('unfilled template', bundle.reportTemplate, /AI_REPORT_MALFORMED/);
    refuse('unknown profile', (r) => { r.profileId = 'fixture-unregistered'; }, /AI_PROFILE_UNKNOWN/);
    refuse('model mismatch', (r) => { r.model = 'fixture-model-2'; }, /AI_MODEL_MISMATCH/);
    refuse('stale digest', (r) => { r.reviewedDigest = 'f'.repeat(64); }, /AI_DIGEST_MISMATCH/);
    refuse('claims clearance', (r) => { r.unresolved.rights = 'CLEARED'; }, /AI_REPORT_CLAIMS_STATUS/);
    refuse('HIGH finding under PASS', (r) => { r.dimensions.source_fidelity.findings.push({ severity: 'HIGH', text: 'Invented claim.' }); }, /AI_REPORT_INCONSISTENT/);
    refuse('approved with a failed dimension', (r) => { r.dimensions.source_fidelity = { verdict: 'FAIL', findings: [{ severity: 'HIGH', text: 'x' }] }; }, /AI_DIMENSION_FAILED/);
    refuse('future review time', (r) => { r.reviewedAt = '2026-12-01T00:00:00Z'; }, /AI_TIMESTAMP_IN_FUTURE/);
    refuse('before the profile was added', (r) => { r.reviewedAt = '2025-06-01T00:00:00Z'; }, /AI_TIMESTAMP_BEFORE_PROFILE/);
    refuse('approval without provenance evidence', (r) => { delete r.provenanceEvidence; }, /AI_PROVENANCE_EVIDENCE_MISSING/);
    refuse('approval with blank provenance evidence', (r) => { r.provenanceEvidence = ' '; }, /AI_PROVENANCE_EVIDENCE_MISSING/);
    refuse('non-string provenance evidence', (r) => { r.provenanceEvidence = 7; }, /AI_REPORT_MALFORMED/);
    refuse('summary still the template text', (r) => { r.summary = bundle.reportTemplate.summary; }, /AI_REPORT_PLACEHOLDER/);
    refuse('provenance evidence still the template text', (r) => { r.provenanceEvidence = bundle.reportTemplate.provenanceEvidence; }, /AI_REPORT_PLACEHOLDER/);
    refuse('a rejection with a placeholder summary', (r) => { r.decision = 'rejected'; r.dimensions.source_fidelity = { verdict: 'FAIL', findings: [] }; r.summary = '<todo>'; }, /AI_REPORT_PLACEHOLDER/);
    refuse('another library', (r) => { r.libraryId = 'supporting-stars-v1'; }, /libraryId is not star-library-v2/);
    refuse('a main report recorded as supporting', undefined, /libraryId is not supporting-stars-v1/, { library: 'supporting' });
    refuse('not JSON', null, /AI_REPORT_MALFORMED/);
    fs.writeFileSync(path.join(tmp, 'bad.json'), '{ not json');
    assert.throws(() => runRecord(['--library', 'main', path.join(tmp, 'bad.json')], { root: tmp, now: NOW }), /AI_REPORT_MALFORMED/);
    assert.throws(() => runRecord(['--library', 'main'], { root: tmp }), /Usage/);
    assert.throws(() => runRecord(['--library', 'main', path.join(tmp, 'missing.json')], { root: tmp }), /regular file/);
    // A registry without the report's profile refuses every report.
    const good = writeReport(tmp, 'good.json', completed(bundle));
    put(PATHS.aiReviewers, aiReviewersText([]));
    assert.throws(() => runRecord(['--library', 'main', good], { root: tmp, now: NOW }), /AI_PROFILE_UNKNOWN/);
    put(PATHS.aiReviewers, aiReviewersText([withRegistration(FIXTURE_PROFILE, { addedBy: 'stranger' })]));
    assert.throws(() => runRecord(['--library', 'main', good], { root: tmp, now: NOW }), /AI_PROFILE_NOT_AUTHORIZED/);
    put(PATHS.aiReviewers, aiReviewersText([FIXTURE_PROFILE]));
    // An AI ledger out of sync with the packet is refused until --sync-ledger.
    const ledgerText = read(PATHS.aiLedger);
    const drifted = JSON.parse(ledgerText); drifted.entries[1].editorialVersion = 'other';
    put(PATHS.aiLedger, serialize(drifted));
    assert.throws(() => runRecord(['--library', 'main', good], { root: tmp, now: NOW }), /AI ledger refused: .*out of sync/);
    put(PATHS.aiLedger, ledgerText);
    // A symlinked ai-reviews directory is refused before anything is written.
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-ai-reviews-outside-'));
    t.after(() => fs.rmSync(outside, { recursive: true, force: true }));
    // The copy carries the committed reports: move them aside, then put the directory back after the symlink case.
    const reviewsDir = path.join(tmp, 'docs/knowledge/releases/star-library-v2/ai-reviews');
    const keptReports = fs.existsSync(reviewsDir) ? Object.fromEntries(fs.readdirSync(reviewsDir).map((n) => [n, fs.readFileSync(path.join(reviewsDir, n), 'utf8')])) : {};
    fs.rmSync(reviewsDir, { recursive: true, force: true });
    fs.symlinkSync(outside, reviewsDir, process.platform === 'win32' ? 'junction' : 'dir');
    assert.throws(() => runRecord(['--library', 'main', good], { root: tmp, now: NOW }), /Refusing symlinked path/);
    assert.deepEqual(fs.readdirSync(outside), []);
    assert.equal(read(PATHS.aiLedger), ledgerText);
    fs.unlinkSync(reviewsDir);
    fs.mkdirSync(reviewsDir);
    for (const [name, text] of Object.entries(keptReports)) fs.writeFileSync(path.join(reviewsDir, name), text);
    // A ledger reached through a symlinked directory is refused (read as missing), and nothing is written.
    const libDir = path.join(tmp, 'docs/knowledge/releases/star-library-v2');
    const moved = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-ai-ledger-moved-'));
    t.after(() => fs.rmSync(moved, { recursive: true, force: true }));
    fs.cpSync(libDir, moved, { recursive: true });
    fs.rmSync(libDir, { recursive: true, force: true });
    fs.symlinkSync(moved, libDir, process.platform === 'win32' ? 'junction' : 'dir');
    assert.throws(() => runRecord(['--library', 'main', good], { root: tmp, now: NOW }), /Refusing symlinked path docs.knowledge.releases.star-library-v2/, "the symlinked release directory is refused before anything is read through it");
    assert.equal(lf(fs.readFileSync(path.join(moved, 'ai-release-ledger.json'), 'utf8')), ledgerText, 'the symlink target is untouched');
    fs.unlinkSync(libDir);
    fs.cpSync(moved, libDir, { recursive: true });
    // A valid rejection is recorded (and withholds).
    const rejection = writeReport(tmp, 'rejection.json', completed(bundle, (r) => { r.decision = 'rejected'; r.dimensions.polarity_preservation = { verdict: 'FAIL', findings: [{ severity: 'HIGH', text: 'Softened unfavourable reading.' }] }; }));
    assert.equal(runRecord(['--library', 'main', rejection], { root: tmp, now: NOW }).status, 'recorded');
    assert.equal(JSON.parse(read(PATHS.aiLedger)).entries.find((e) => e.starId === 'thien_co').aiVerification[0].decision, 'rejected');
    // The repository files were never written by any of this.
    assert.equal(readRepo(PATHS.aiReviewers), registryBefore, 'the repository registry is unchanged');
    assert.equal(readRepo(PATHS.aiLedger), repoBefore.main, 'the repository AI ledger is unchanged');
    assert.equal(readRepo(SUPPORTING_PATHS.aiLedger), repoBefore.supporting);
    assert.deepEqual(repoReviews('docs/knowledge/releases/star-library-v2/ai-reviews'), repoBefore.reviews, 'no report written to the repository');
    assert.equal(LIBRARIES.starLibraryV2.paths.aiLedger, PATHS.aiLedger);
});

// ---------------------------------------------------------------- contextual publication V1 (--library contextual)

/** A temporary copy with the contextual release inputs, the files their locators cite and the fixture profile. */
function contextualScratch(t) {
    const s = scratch(t);
    for (const key of ['profile', 'editorial', 'aiLedger', 'artifact']) s.put(CONTEXTUAL_PATHS[key], readRepo(CONTEXTUAL_PATHS[key]));
    for (const e of JSON.parse(readRepo(CONTEXTUAL_PATHS.profile)).entries) for (const l of e.locators) if (!s.exists(l.file)) s.put(l.file, readRepo(l.file));
    return s;
}

test('contextual: prepare bundles the release unit, record appends one decision, the build releases it with the disclosure; nothing in the repository is written', (t) => {
    const { tmp, read, exists } = contextualScratch(t);
    const ID = 'CSI-v1-tu_vi-menh-01';
    const before = tree(tmp);
    assert.equal(runPrepare(['--library', 'contextual', '--star', ID], { root: tmp }), `${OUTPUT_DIRECTORY}/contextual/${ID}.json`);
    assert.deepEqual(tree(tmp), before, 'nothing outside .b3/ai-review is written');
    const bundle = JSON.parse(read(`${OUTPUT_DIRECTORY}/contextual/${ID}.json`));
    const record = CONTEXTUAL_LIBRARY.readInputs(CONTEXTUAL_LIBRARY, tmp).derivation.packet.records.find((r) => r.starId === ID);
    assert.equal(bundle.libraryId, 'contextual-stars-v2');
    assert.equal(bundle.contentDigest, record.contentDigest);
    assert.deepEqual(bundle.publicContent, record.publicContent);
    assert.equal(bundle.releaseUnit.entry.entryId, ID);
    assert.equal(Object.hasOwn(bundle.releaseUnit.entry, 'enabled'), false, 'the unit is the definition without the enabled default');
    assert.equal(bundle.releaseUnit.editorial.candidateId, ID);
    assert.ok(bundle.citations.length > 0 && bundle.citations.every((c) => c.lfLineSha256Matches === true && typeof c.text === 'string'), 'every cited line hashes as the locator records');
    assert.ok(bundle.servingRules.length > 0);
    assert.equal(bundle.reportPath, aiReportPath('contextual-stars-v2', ID, record.contentDigest));
    assert.match(bundle.next, /--library contextual/);
    assert.throws(() => buildBundle('contextual', 'tu_vi', { root: tmp }), /Unknown star/);
    assert.throws(() => runPrepare(['--library', 'contextual', '--star', '../x'], { root: tmp }), /Invalid selection/);

    const report = completed(bundle);
    const file = writeReport(tmp, 'contextual-report.json', report);
    assert.deepEqual(runRecord(['--library', 'contextual', file], { root: tmp, now: NOW }), { status: 'recorded', reportPath: bundle.reportPath, starId: ID });
    const entry = JSON.parse(read(CONTEXTUAL_PATHS.aiLedger)).entries.find((e) => e.starId === ID);
    assert.deepEqual(entry.aiVerification, [decisionFromReport(report, serialize(report), { libraryId: 'contextual-stars-v2' })]);
    assert.deepEqual([entry.sourceAuthentication, entry.rights], [{ status: 'UNRESOLVED' }, { status: 'UNRESOLVED' }]);
    // A main-star report is refused by the contextual library and the reverse.
    assert.throws(() => runRecord(['--library', 'main', file], { root: tmp, now: NOW }), /libraryId is not star-library-v2/);

    const script = path.join(ROOT, 'backend/scripts/buildContextualRelease.mjs');
    const build = (...args) => spawnSync(process.execPath, [script, ...args], { env: { ...process.env, STAR_RELEASE_ROOT: tmp }, encoding: 'utf8' });
    let out = build('--check');
    assert.equal(out.status, 1, 'the artifact is stale after a recorded review');
    assert.match(out.stderr, /contextual-release\.v1\.json is stale \(derivedFrom changed: .*the AI release ledger.*: run scripts\/buildContextualRelease\.mjs --write/);
    out = build('--write');
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, new RegExp(`${ID}\\s+RELEASED\\s+provenance=unverified`));
    assert.match(out.stderr, new RegExp(`WARNING contextual-stars-v2\\.${ID} is RELEASED \\(public\\) on the AI approval of profile fixture-ai-reviewer`));
    const artifact = JSON.parse(read(CONTEXTUAL_PATHS.artifact));
    assert.deepEqual(artifact.candidates.filter((c) => c.publication === 'released').map((c) => c.candidateId), [ID]);
    assert.deepEqual(artifact.candidates.find((c) => c.candidateId === ID).provenance, { sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI });
    out = build('--check');
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /1 released, 160 withheld/);
    assert(exists(bundle.reportPath));
    // The repository's own contextual files were never written.
    for (const e of JSON.parse(readRepo(CONTEXTUAL_PATHS.aiLedger)).entries) assert.deepEqual(e.aiVerification, []);
    assert.equal(fs.existsSync(path.join(ROOT, CONTEXTUAL_LIBRARY.reviewsDir)), false);
    assert.ok(JSON.parse(readRepo(CONTEXTUAL_PATHS.artifact)).candidates.every((c) => c.publication === 'withheld'));
});

// Synthetic in-memory activation boundary: these claims are not owner acts or model identity evidence.
test('proposed GPT tuple is ineligible under each current registration basis and tier', () => {
    const registrations = [
        { basis: 'OWNER_RECORD', addedBy: 'hptbee', registeredAt: '2026-10-24T01:00:00Z' },
        structuredClone(DELEGATED_PROFILE.registration)
    ];
    for (const registration of registrations) for (const tier of ['default', 'escalation']) {
        const profile = { ...DELEGATED_PROFILE, profileId: 'synthetic-gpt-reviewer', provider: 'openai', model: 'gpt-6.1-sol', tier, registration };
        const parsed = readAiReviewers(aiReviewersText([profile]), new Map(), Date.parse('2026-10-25T00:00:00Z'));
        assert.equal(parsed.value.get(profile.profileId).authorized, false);
        assert.match(parsed.value.get(profile.profileId).authorizationProblem, /provider openai/);
    }
});

test('candidate model claims cannot bypass current model policy or strict profile schema', () => {
    const invalidTuples = [
        ['openai', 'claude-opus-5-5', 'default'],
        ['anthropic', 'gpt-6.1-sol', 'default'],
        ['anthropic', 'unknown-model', 'default'],
        ['anthropic', 'claude-fable-5-1', 'default'],
        ['anthropic', 'claude-opus-5-5', 'escalation']
    ];
    for (const [provider, model, tier] of invalidTuples) {
        const p = { ...DELEGATED_PROFILE, provider, model, tier };
        const parsed = readAiReviewers(aiReviewersText([p]), new Map(), Date.parse('2026-10-25T00:00:00Z'));
        assert.equal(parsed.value.get(p.profileId).authorized, false, `${provider}/${model}/${tier}`);
    }
    for (const extra of [{ reasoning: 'medium' }, { reasoning: 'unknown' }, { provenanceEvidence: 'synthetic claim only' }]) {
        const p = { ...DELEGATED_PROFILE, ...extra };
        assert.equal(readAiReviewers(aiReviewersText([p]), new Map()).reason, REASONS.AI_REVIEWERS_MALFORMED);
    }
});
