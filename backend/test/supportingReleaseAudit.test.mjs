import test from 'node:test';
import assert from 'node:assert/strict';
import {auditSupportingRelease, classifyReadiness} from '../../scripts/release/audit-supporting-release.mjs';
import {deriveSupportingStarRelease, readSupportingInputs} from '../scripts/buildStarRelease.mjs';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {recordLocatorIds} from '../src/knowledge/stars/recordRevisions.js';
import {supportingReleaseContentProblems} from '../src/knowledge/stars/supportingStarContent.js';
import {readManifest} from '../../scripts/release/rebuild-supporting-source-context.mjs';

test('live canonical audit includes every record, exact handoff identity and actual independent gate outcomes', () => {
    const matrix = auditSupportingRelease();
    const manifest = readManifest();
    // Independent expectation from the committed inputs (effective packet, ledger, reports) through the real evaluator;
    // never a literal release count.
    const inputs = readSupportingInputs();
    const {evaluation, artifact} = deriveSupportingStarRelease(inputs);
    assert.deepEqual(evaluation.fileReasons, []);
    const packet = JSON.parse(inputs.packet), ledger = JSON.parse(inputs.aiLedger);
    assert.equal(matrix.catalogSupporting, 79);
    assert.equal(matrix.canonical, matrix.records.length);
    // One audit row per packet record: every star's primary record, plus the one declared secondary record
    // (OD-SUP-TQ-01, `supporting-stars-v1.tuong_quan.toan_thu`, last). Rows are keyed by record key, never by starId.
    const keyOf = r => r.recordId.slice(packet.libraryId.length + 1);
    const isPrimary = r => r.recordId === `${packet.libraryId}.${r.starId}`;
    assert.equal(new Set(matrix.records.map(r => r.recordId)).size, matrix.canonical);
    assert.equal(new Set(matrix.records.filter(isPrimary).map(r => r.starId)).size, matrix.records.filter(isPrimary).length);
    assert.deepEqual(matrix.records.filter(r => !isPrimary(r)).map(r => [r.recordId, r.starId]), [['supporting-stars-v1.tuong_quan.toan_thu', 'tuong_quan']]);
    assert.equal(matrix.records.at(-1).recordId, 'supporting-stars-v1.tuong_quan.toan_thu');
    assert.deepEqual(matrix.records.map(r => [r.recordId, r.starId]), packet.records.map(r => [r.recordId, r.starId]));
    assert.equal(matrix.released, evaluation.eligibleRecordKeys.length);
    assert.deepEqual(matrix.records.filter(r => r.release === 'released').map(keyOf), evaluation.eligibleRecordKeys);
    // Han-bearing effective public content is, by design, not releasable (RECORD_MALFORMED, integrity false) and has no
    // review bundle. Such records may only be ones already flagged as needing full original context, and never released.
    const hanBearing = new Set(packet.records.filter(p => supportingReleaseContentProblems(p.publicContent).length > 0).map(keyOf));
    const fullContextIds = new Set(packet.records.filter(p => p.sourceEvidence?.fullOriginalReviewRequired === true).map(keyOf));
    for (const id of hanBearing) assert.ok(fullContextIds.has(id), `${id}: Han-bearing record must be one flagged for full original context`);
    for (const id of evaluation.eligibleRecordKeys) assert.ok(!hanBearing.has(id), `${id}: released record must not carry Han`);
    // Citation total derived independently from each record's actual review bundle (Han-bearing records have none).
    // Source-scoped context requirements survive editorial revisions even when
    // the effective record has no fullOriginalReviewRequired flag of its own.
    const fullContextSources=new Set(Object.entries(packet.sourceFiles).filter(([,source])=>
        ['FULL_ORIGINAL_PDF_SECTION_REQUIRED_FOR_EDITORIAL_REVIEW','FULL_ORIGINAL_SECTION_REQUIRED_FOR_EDITORIAL_REVIEW']
            .includes(source.originalContext?.requirement?.split(';')[0])).map(([id])=>id));
    const requiresSourceContext=record=>[...recordLocatorIds(record)].some(id=>fullContextSources.has(id.slice(0,id.lastIndexOf(':'))));
    const bundles=new Map();
    let citationTotal = 0;
    for (const p of packet.records) {
        if (hanBearing.has(keyOf(p))) { assert.throws(() => buildBundle('supporting', keyOf(p), {}), /RECORD_MALFORMED/, p.recordId); continue; }
        const bundle=buildBundle('supporting', keyOf(p), {});bundles.set(keyOf(p),bundle);
        citationTotal += bundle.citations.length;
    }
    assert.equal(matrix.records.reduce((n, r) => n + r.source.citationCount, 0), citationTotal);
    for (const r of matrix.records) {
        const key = keyOf(r);
        const record = packet.records.find(p => p.recordId === r.recordId);
        const entry = ledger.entries.find(e => e.recordId === r.recordId);
        const result = evaluation.records.find(e => (e.recordKey ?? e.starId) === key);
        const current = entry.aiVerification.filter(d => d.reviewedDigest === record.contentDigest);
        for (const key of ['contentDigest', 'sourceRevision']) { assert.match(r[key], /^[a-f0-9]{64}$/); assert.equal(r[key], record[key], `${r.starId}: ${key}`); }
        assert.equal(r.editorialVersion, record.editorialVersion, r.starId);
        assert.match(r.handoff.canonicalJsonSha256, /^[a-f0-9]{64}$/);
        assert.ok(r.source.spans.every(c => c.checked));
        if (hanBearing.has(key)) {
            assert.deepEqual(result.reasons, ['RECORD_MALFORMED'], r.starId);
            assert.equal(result.checks.integrity, false, r.starId);
            assert.equal(result.eligible, false, r.starId);
            assert.equal(r.source.integrity, false, r.starId);
            assert.equal(r.source.citationCount, 0, r.starId);
            assert.deepEqual(r.source.spans, [], r.starId);
            assert.equal(r.release, 'withheld', r.starId);
            // A record-integrity problem stays visible as such, never relabelled a pure source problem.
            assert.equal(r.classification, 'RECORD_BLOCKED', r.starId);
            assert.equal(r.recordIntegrity, 'NOT_INTACT', r.starId);
        } else {
            assert.equal(r.recordIntegrity, 'INTACT', r.starId);
            assert.equal(r.source.integrity, true, r.starId);
            assert.equal(r.regression, 'PASS', r.starId);
        }
        // A record that requires full original source context has a BLOCKED default bundle. It is SOURCE_BLOCKED only when the
        // tracked source-context manifest cannot rebuild that context for its current digest (derived here from the manifest
        // and the bundle's committed source definitions, not from the audit's own helper).
        const fullContextRequired = record.sourceEvidence?.fullOriginalReviewRequired === true || requiresSourceContext(record);
        if(!hanBearing.has(key))assert.equal(bundles.get(key).reviewInputReadiness,
            fullContextRequired?'BLOCKED_FULL_ORIGINAL_CONTEXT':undefined,r.starId+':source-context readiness');
        const committedHashes = hanBearing.has(key) ? [] : [...new Set(bundles.get(key).citations.map(c => c.sourceDefinition?.originalContext)
            .map(o => o?.sectionLfSha256 ?? o?.parsedSectionLfSha256).filter(Boolean))].sort();
        const serving = manifest.contexts.filter(c => c.records.some(row => row.recordId === record.recordId));
        const reproducible = fullContextRequired && committedHashes.length > 0
            && JSON.stringify(serving.map(c => c.contextSha256).sort()) === JSON.stringify(committedHashes)
            && serving.every(c => c.records.find(row => row.recordId === record.recordId).reviewedDigest === record.contentDigest);
        const fullContextBlocked = fullContextRequired && !reproducible;
        assert.equal(r.source.reproducibility, !fullContextRequired ? 'NOT_REQUIRED' : reproducible ? 'REPRODUCIBLE_WITH_AUTHORIZED_SOURCE' : 'NOT_REPRODUCIBLE', r.recordId);
        if (hanBearing.has(key)) assert.ok(manifest.notReproducible.some(row => row.recordId === record.recordId), r.recordId);
        for(const id of ['thien_tai','giai_than'])if(r.starId===id){
            assert.notEqual(record.sourceEvidence?.fullOriginalReviewRequired,true,id+':source-only regression');
            assert.equal(requiresSourceContext(record),true,id+':retained source requirement');
        }
        assert.deepEqual(r.blockers, [...result.reasons, ...(fullContextBlocked ? ['BLOCKED_FULL_ORIGINAL_CONTEXT'] : [])], r.starId);
        assert.equal(r.handoff.defaultReviewInputReadiness, fullContextRequired ? 'BLOCKED_FULL_ORIGINAL_CONTEXT' : undefined, r.starId);
        assert.equal(Object.hasOwn(r.handoff, 'completeSourceContext'), r.source.reproducibility === 'REPRODUCIBLE_WITH_AUTHORIZED_SOURCE', r.starId);
        assert.deepEqual(r.currentDecisions, current, r.starId);
        assert.equal(r.review, current.length ? 'RECORDED_CURRENT_DIGEST' : 'REVIEW_NOT_PERFORMED', r.starId);
        // A star is served from at most one record: a record is released only when the artifact item carries its digest.
        const item = artifact.stars.find(s => s.starId === r.starId);
        assert.equal(r.release, item.publication === 'released' && item.contentDigest === record.contentDigest ? 'released' : 'withheld', r.recordId);
        // Released iff the evaluator finds the record eligible; otherwise a validated rejection of the current digest
        // requires a revision, and anything else (no decision on the current digest) is ready for review.
        const expected = hanBearing.has(key) ? 'RECORD_BLOCKED' : fullContextBlocked ? 'SOURCE_BLOCKED' : result.eligible ? 'RELEASED' : current.at(-1)?.decision === 'rejected' ? 'REVISION_REQUIRED' : 'REVIEW_READY';
        assert.equal(r.classification, expected, r.starId);
        assert.equal(r.release, result.eligible ? 'released' : 'withheld', r.starId);
        assert.deepEqual(r.source.authentication, 'UNRESOLVED', r.starId);
        assert.deepEqual(r.source.rights, 'UNRESOLVED', r.starId);
    }
    const counts = {};
    for (const r of matrix.records) counts[r.classification] = (counts[r.classification] ?? 0) + 1;
    assert.deepEqual(matrix.classifications, Object.fromEntries(Object.keys(counts).sort().map(k => [k, counts[k]])));
    const ready = matrix.records.filter(r => r.classification === 'REVIEW_READY').map(r => r.starId);
    // The existing preparer balances review-ready records across bounded batches, rather than filling five then one.
    // Verify complete ordered coverage and balance independently; never copy its partition implementation.
    assert.deepEqual(matrix.batches.flat(), ready);
    assert.equal(matrix.batches.length, Math.ceil(ready.length / 5));
    assert.ok(matrix.batches.every(b => b.length >= 1 && b.length <= 5));
    const sizes = matrix.batches.map(b => b.length);
    if (sizes.length) assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1);
    if (ready.length === 6) assert.deepEqual(sizes, [3, 3]);
    // Tracked handoff metadata must never duplicate private content/source prose or pretend to be a review.
    assert.doesNotMatch(JSON.stringify(matrix), /"publicContent"|"paragraphs"|"reportTemplate"|"provenanceEvidence"/);
});

test('readiness classification refuses source gaps, stale approvals and forged reviewer states', () => {
    const ready = {result: {checks: {integrity: true, regression: true}, eligible: false, reasons: ['AI_NO_DECISION']}, citations: [{lfSha256Matches: true}], decisions: [], publication: 'withheld'};
    assert.equal(classifyReadiness(ready), 'REVIEW_READY');
    assert.equal(classifyReadiness({...ready,sourceReproducibility:'NOT_REPRODUCIBLE'}), 'SOURCE_BLOCKED');
    assert.equal(classifyReadiness({...ready,sourceReproducibility:'REPRODUCIBLE_WITH_AUTHORIZED_SOURCE'}), 'REVIEW_READY');
    assert.throws(() => classifyReadiness({...ready,sourceReproducibility:'AVAILABLE_ON_THIS_HOST'}), /Unknown source reproducibility/);
    // Record integrity is its own blocker and takes precedence over (and is never folded into) source reproducibility.
    assert.equal(classifyReadiness({...ready,result:{...ready.result,checks:{integrity:false,regression:false}},sourceReproducibility:'NOT_REPRODUCIBLE'}), 'RECORD_BLOCKED');
    assert.equal(classifyReadiness({...ready, citations: [{unavailable: 'missing'}]}), 'SOURCE_BLOCKED');
    assert.equal(classifyReadiness({...ready, result: {...ready.result, checks: {integrity: true, regression: false}}}), 'REGRESSION_BLOCKED');
    assert.throws(() => classifyReadiness({...ready, decisions: [{decision: 'rejected'}]}), /rejection not independently validated/);
    const rejected = {...ready, decisions: [{decision: 'rejected'}], rejectionValidated: true, result: {...ready.result, reasons: ['AI_REJECTED']}};
    assert.equal(classifyReadiness(rejected), 'REVISION_REQUIRED');
    assert.throws(() => classifyReadiness({...rejected, result: {...rejected.result, reasons: ['AI_REJECTED', 'AI_DECISION_DUPLICATE']}}), /Unclassified/);
    for (const reason of ['AI_DIGEST_MISMATCH', 'AI_REVIEWER_UNKNOWN', 'AI_REPORT_MISSING']) assert.throws(() => classifyReadiness({...ready, result: {...ready.result, reasons: [reason]}}), /Unclassified release gate/);
    const eligible = {...ready, result: {...ready.result, eligible: true, reasons: []}};
    assert.equal(classifyReadiness(eligible), 'REVIEWED_RELEASE_ELIGIBLE');
    assert.equal(classifyReadiness({...eligible, publication: 'released'}), 'RELEASED');
    assert.equal(classifyReadiness({...eligible, publication: 'released', sourceReproducibility: 'REPRODUCIBLE_WITH_AUTHORIZED_SOURCE'}), 'RELEASED');
    assert.equal(classifyReadiness({...eligible, publication: 'released', sourceReproducibility: 'NOT_REPRODUCIBLE'}), 'SOURCE_BLOCKED');
});

test('a decision on an older digest that a revision superseded leaves the new digest REVIEW_READY, never other stale states', () => {
    const base = {result: {checks: {integrity: true, regression: true}, eligible: false, reasons: ['AI_DIGEST_MISMATCH']}, citations: [], decisions: [], publication: 'withheld'};
    assert.equal(classifyReadiness({...base, supersededByRevision: true}), 'REVIEW_READY');
    assert.throws(() => classifyReadiness(base), /Unclassified release gate/);
    assert.throws(() => classifyReadiness({...base, supersededByRevision: true, result: {...base.result, reasons: ['AI_DIGEST_MISMATCH', 'AI_REPORT_MISSING']}}), /Unclassified release gate/);
});
