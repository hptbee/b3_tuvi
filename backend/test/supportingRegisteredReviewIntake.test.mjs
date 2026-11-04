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
import {readSupportingInputs} from '../scripts/buildStarRelease.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = p => JSON.parse(fs.readFileSync(root + p, 'utf8'));
const intake = read('docs/engineering/release-preparation/supporting-xuong-khuc-b1/registered-review-intake.json');
const hash = s => createHash('sha256').update(s).digest('hex');
const bundles = intake.records.map(r => buildBundle('supporting', r.starId, {root}));

test('intake binds the two actual registered records, exact canonical bundles and existing source revisions', () => {
    assert.equal(intake.libraryId, 'supporting-stars-v1');
    assert.deepEqual(intake.records.map(r => r.starId), ['van_xuong', 'van_khuc']);
    assert.deepEqual(bundles.map(b => b.contentDigest), [
        '3373bf190a4ef073fd17becb41ec1dd491e7ca3e54172cc09182ee7adf8910b3',
        'bc69d9fa93e58425856e7fa46571b53ca8b536e1224e83d431021fd79b1a8263'
    ]);
    for (const [i, b] of bundles.entries()) {
        const row = intake.records[i];
        for (const key of ['starId', 'recordId', 'contentDigest', 'sourceRevision', 'editorialVersion']) assert.equal(row[key], b[key]);
        assert.equal(row.scope, 'general');
        assert.equal(row.canonicalBundle.canonicalJsonSha256, hash(canonicalJson(b)));
        assert.equal(row.canonicalBundle.lfFileSha256, hash(JSON.stringify(b, null, 2) + '\n'));
        assert.equal(b.currentEvaluation.checks.integrity, true);
        assert.equal(b.currentEvaluation.checks.regression, true);
        assert.deepEqual(b.currentEvaluation.reasons, ['AI_NO_DECISION']);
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
    assert.equal(proposal.original.contentDigest, b.contentDigest);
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
        assert.equal(hash(fs.readFileSync(file)), intake.records[i].canonicalBundle.lfFileSha256);
    }
    const ledger = JSON.parse(readSupportingInputs().aiLedger);
    for (const b of bundles) assert.deepEqual(ledger.entries.find(e => e.starId === b.starId).aiVerification, []);
    const server = createApp({publicRateLimit: {maxRequests: 1000}}).listen(0, '127.0.0.1');
    await new Promise((resolve, reject) => {server.once('listening', resolve); server.once('error', reject);});
    t.after(() => new Promise(resolve => server.close(resolve)));
    const base = `http://127.0.0.1:${server.address().port}`;
    for (const [i, b] of bundles.entries()) {
        for (const path of [`/api/supporting-stars/${b.starId}`, `/api/supporting-stars/${b.starId}?approved=true&includeDraft=1`]) {
            const response = await fetch(base + path), body = await response.json();
            assert.equal(response.status, 200);
            assert.equal(response.headers.get('cache-control'), 'no-store');
            assert.equal(body.publication.state, 'withheld');
            assert.deepEqual(Object.keys(body).sort(), ['displayName', 'publication', 'schema', 'scope', 'starId']);
            assert.doesNotMatch(JSON.stringify(body), /reviewer|reviewedDigest|sourceRevision|sourceDefinition|reportTemplate|[㐀-鿿]/u);
        }
        const response = await fetch(base + '/' + intake.records[i].canonicalBundle.localPath);
        assert.equal(response.status, 404);
        const text = await response.text();
        assert.ok(!text.includes(b.contentDigest));
        assert.doesNotMatch(text, /reportTemplate|sourceDefinition|reviewedDigest/u);
    }
});
