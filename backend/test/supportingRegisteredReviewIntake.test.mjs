// Actual registered canonical meaning inputs, not a review or a new meaning.
// Includes the missing boundary: generated private review files do not authorize
// or become fetchable through the actual public API.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {buildBundle, writeBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {canonicalJson} from '../src/knowledge/stars/starContent.js';
import {createApp} from '../src/app.js';
import {readSupportingInputs,deriveSupportingStarRelease} from '../scripts/buildStarRelease.mjs';
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {defaultSupportingStarRelease} from '../src/knowledge/stars/supportingStarRelease.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = p => JSON.parse(fs.readFileSync(root + p, 'utf8'));
const intake = read('docs/engineering/release-preparation/supporting-xuong-khuc-b1/registered-review-intake.json');
const hash = s => createHash('sha256').update(s).digest('hex');
const bundles = intake.records.map(r => buildBundle('supporting', r.starId, {root}));
const inputs = readSupportingInputs(root);
const readText = p => fs.readFileSync(root + p, 'utf8').replace(/\r\n/g, '\n');
// The intake was prepared against the pre-revision records; committed per-record revisions may have changed them since.
const rawRecords = JSON.parse(composeSupportingPacket(inputs.rawPacket, readText)).records;
const effectiveRecords = JSON.parse(inputs.packet).records;
const identityOf = r => ({recordId: r.recordId, contentDigest: r.contentDigest, sourceRevision: r.sourceRevision, editorialVersion: r.editorialVersion});
const revisionChain = id => Object.values(inputs.revisions).flatMap(t => JSON.parse(t).revisions).filter(r => r.starId === id);
const {evaluation} = deriveSupportingStarRelease(inputs);
// A historical bundle hash can only match the current bundle when neither the record nor its evaluation changed since.
const unchangedSinceIntake = (row, b) => JSON.stringify(identityOf(row)) === JSON.stringify(identityOf(b)) && JSON.stringify(row.currentEvaluation) === JSON.stringify(b.currentEvaluation);

test('intake binds the two actual registered base records; current bundles bind the current records and the evaluator', () => {
    assert.equal(intake.libraryId, 'supporting-stars-v1');
    assert.deepEqual(intake.records.map(r => r.starId), ['van_xuong', 'van_khuc']);
    assert.deepEqual(intake.records.map(r => r.contentDigest), [
        '3373bf190a4ef073fd17becb41ec1dd491e7ca3e54172cc09182ee7adf8910b3',
        'bc69d9fa93e58425856e7fa46571b53ca8b536e1224e83d431021fd79b1a8263'
    ]);
    for (const [i, b] of bundles.entries()) {
        const row = intake.records[i], raw = rawRecords.find(r => r.starId === row.starId), current = effectiveRecords.find(r => r.starId === row.starId);
        // The intake row is exactly the pre-revision record, and the start of any committed revision chain.
        assert.deepEqual(identityOf(row), identityOf(raw));
        const chain = revisionChain(row.starId);
        if (chain.length) assert.deepEqual(chain[0].base, identityOf(raw)); else assert.deepEqual(identityOf(current), identityOf(raw));
        assert.equal(b.starId, row.starId);
        assert.deepEqual(identityOf(b), identityOf(current));
        assert.equal(row.scope, 'general');
        const same = unchangedSinceIntake(row, b);
        assert.equal(row.canonicalBundle.canonicalJsonSha256 === hash(canonicalJson(b)), same);
        assert.equal(row.canonicalBundle.lfFileSha256 === hash(JSON.stringify(b, null, 2) + '\n'), same);
        assert.equal(b.currentEvaluation.checks.integrity, true);
        assert.equal(b.currentEvaluation.checks.regression, true);
        const ev = evaluation.records.find(r => r.starId === row.starId);
        assert.deepEqual(b.currentEvaluation, {reasons: ev.reasons, checks: ev.checks});
        assert.equal(row.registeredReview, 'NOT_PERFORMED');
    }
});

test('all 112 citation spans and source limitations remain; technical readiness never becomes editorial approval', () => {
    assert.deepEqual(bundles.map(b => b.citations.length), [57, 55]);
    assert.equal(intake.reviewAuthority, 'NONE');
    assert.equal(intake.interpretationVerification, 'NOT_GRANTED_BY_ENGINEERING_CHECKS');
    for (const [i, b] of bundles.entries()) {
        assert.ok(b.citations.every(c => c.lfSha256Matches === true && !c.unavailable));
        assert.ok(b.publicContent.sections.find(s => s.key === 'unfavourable').paragraphs.length);
        assert.ok(b.disputes.length);
        assert.equal(b.claims.classification.groupAttested, false);
        assert.equal(intake.records[i].classificationReview.groupAttested, false);
        assert.equal(intake.records[i].sourceAuthentication, 'UNRESOLVED');
        assert.equal(intake.records[i].rights, 'UNRESOLVED');
        assert.match(b.reportTemplate.profileId, /^</);
        assert.match(b.reportTemplate.decision, /^</);
    }
    assert.doesNotMatch(JSON.stringify(intake), /"reportTemplate"|"publicContent"|"paragraphs"|"lines"/);
});

test('the historical corrected Xương proposal cannot masquerade as this canonical review input', () => {
    const proposal = read(intake.historicalProposal.path), b = bundles[0];
    assert.equal(proposal.original.contentDigest, rawRecords.find(r => r.starId === 'van_xuong').contentDigest);
    assert.equal(proposal.original.contentDigest, intake.records[0].contentDigest);
    assert.equal(proposal.canonicalActivation, false);
    assert.equal(intake.historicalProposal.reviewEligibleAsCurrentRecord, false);
    assert.equal(proposal.candidateContentDigest, intake.historicalProposal.proposedDigest);
    assert.notEqual(b.contentDigest, proposal.candidateContentDigest);
    assert.notDeepEqual(b.publicContent, proposal.candidatePublicContent);
    assert.equal(b.reportTemplate.reviewedDigest, b.contentDigest);
    for (const ref of intake.sourceQuestions) {
        assert.ok(b.citations.some(c => c.source === ref.source && c.startLine === ref.startLine && c.endLine === ref.endLine && c.lfSha256 === ref.lfSha256), ref.id);
    }
});

test('generating real private bundles neither releases meanings nor exposes files through public HTTP', async t => {
    for (const [i, b] of bundles.entries()) {
        writeBundle(root, 'supporting', b.starId, b);
        const file = root + intake.records[i].canonicalBundle.localPath;
        // POSIX mode bits are not a Windows ACL verification.
        if (process.platform !== 'win32') assert.equal(fs.statSync(file).mode & 0o777, 0o600);
        assert.equal(hash(fs.readFileSync(file)), hash(JSON.stringify(b, null, 2) + '\n'));
        assert.equal(hash(fs.readFileSync(file)) === intake.records[i].canonicalBundle.lfFileSha256, unchangedSinceIntake(intake.records[i], b));
    }
    // Decisions come only from committed reports whose sha256 matches; a bundle write records none.
    const ledger = JSON.parse(readSupportingInputs().aiLedger);
    for (const b of bundles) {
        const entry = ledger.entries.find(e => e.starId === b.starId);
        assert.deepEqual(entry, JSON.parse(inputs.aiLedger).entries.find(e => e.starId === b.starId));
        for (const d of entry.aiVerification) {
            const text = inputs.reports[d.reportPath];
            assert.equal(typeof text, 'string', d.reportPath);
            assert.equal(hash(text), d.reportSha256, d.reportPath);
            const report = JSON.parse(text);
            assert.equal(report.starId, b.starId);
            for (const k of ['reviewedDigest', 'decision', 'profileId', 'model', 'rubricVersion', 'reviewedAt']) assert.equal(report[k], d[k], k);
        }
        const ev = evaluation.records.find(r => r.starId === b.starId);
        if (ev.eligible) assert.deepEqual([entry.aiVerification.at(-1).decision, entry.aiVerification.at(-1).reviewedDigest], ['approved', b.contentDigest]);
    }
    const server = createApp({publicRateLimit: {maxRequests: 1000}}).listen(0, '127.0.0.1');
    await new Promise((resolve, reject) => {server.once('listening', resolve); server.once('error', reject);});
    t.after(() => new Promise(resolve => server.close(resolve)));
    const base = `http://127.0.0.1:${server.address().port}`;
    for (const [i, b] of bundles.entries()) {
        for (const path of [`/api/supporting-stars/${b.starId}`, `/api/supporting-stars/${b.starId}?approved=true&includeDraft=1`]) {
            const response = await fetch(base + path), body = await response.json();
            assert.equal(response.status, 200);
            assert.equal(response.headers.get('cache-control'), 'no-store');
            // Served state is exactly the committed artifact's entry; query flags and private bundles change nothing.
            const expected = defaultSupportingStarRelease.entry(b.starId);
            assert.deepEqual(body, expected);
            assert.deepEqual(Object.keys(body).sort(), expected.publication.state === 'released'
                ? ['content', 'contentVersion', 'displayName', 'provenance', 'publication', 'schema', 'scope', 'starId']
                : ['displayName', 'publication', 'schema', 'scope', 'starId']);
            const text = JSON.stringify(body);
            assert.doesNotMatch(text, /reviewer|reviewedDigest|sourceRevision|sourceDefinition|reportTemplate|UNRESOLVED|supporting-stars-v1\.|[㐀-鿿]/u);
            assert.ok(!text.includes(b.contentDigest) && !text.includes(b.sourceRevision));
        }
        const response = await fetch(base + '/' + intake.records[i].canonicalBundle.localPath);
        assert.equal(response.status, 404);
        const text = await response.text();
        assert.ok(!text.includes(b.contentDigest));
        assert.doesNotMatch(text, /reportTemplate|sourceDefinition|reviewedDigest/u);
    }
});
