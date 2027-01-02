// Research projection: ingestion contract, explicit expected transformation, determinism and fail-closed release.
// Inputs are synthetic fixture repositories (fixtures/knowledgeProjectionRepo.mjs), not research data.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildResearchProjection } from '../src/knowledge/projection/buildProjection.js';
import { normalizeRecord } from '../src/knowledge/projection/normalizeRecord.js';
import { evaluateClaimRelease, evaluateRecordRelease, RECORD_STATUS_POLICY } from '../src/knowledge/projection/releasePolicy.js';
import { digestOf, publicEligibleEntries, serializeProjection, validateProjection } from '../src/knowledge/projection/projectionArtifact.js';
import { PACKET_REGISTRY, validateRegistry } from '../src/knowledge/projection/packetRegistry.js';
import { buildIndex, fixtureRecord, makeRepo, sha } from './fixtures/knowledgeProjectionRepo.mjs';

const B1 = 'docs/knowledge/research/batch-1/knowledge-records.json';
const B2 = 'docs/knowledge/research/batch-2/knowledge-records.json';
const unbound = () => ({ ok: false, reason: 'fixture_unbound' });
const build = (repo, options = {}) => buildResearchProjection({ repoRoot: repo.root, trustBase: null, verifyBinding: unbound, ...options });
const expectFail = (repo, code, options) => assert.throws(() => build(repo, options), (e) => e.code === code, code);
const deepFreeze = (v) => { if (v && typeof v === 'object') { Object.values(v).forEach(deepFreeze); Object.freeze(v); } return v; };
const repos = [];
const repoOf = (opts) => { const r = makeRepo(opts); repos.push(r); return r; };

try {
    // ---- 1. Valid ingestion with an explicit, hand-written expected transformation ----
    const base = { [B1]: { batchId: 'B-1', records: [fixtureRecord('R-1')] } };
    const repo = repoOf({ files: base });
    // These fixtures deliberately have no Git base. The research CI environment
    // must not silently turn a self-attested fixture into an anchored one, but
    // the production default must still fail closed if that base is unavailable.
    const oldBase = process.env.RESEARCH_CI_BASE;
    try {
        process.env.RESEARCH_CI_BASE = 'unavailable-projection-fixture-base';
        assert.throws(() => buildResearchProjection({ repoRoot: repo.root, verifyBinding: unbound }));
        const selfAttested = build(repo).projection;
        assert.deepEqual(selfAttested.inputs.trust, { mode: 'working_tree_self_attested', base: null });
        assert.deepEqual(publicEligibleEntries(selfAttested), { records: [], claims: [], refused: 'trust_not_base_anchored' });
    } finally {
        if (oldBase === undefined) delete process.env.RESEARCH_CI_BASE;
        else process.env.RESEARCH_CI_BASE = oldBase;
    }
    const { projection, reads } = build(repo);
    assert.deepEqual(reads, ['docs/knowledge/interpretation-claims.json', 'docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json', B1, 'docs/knowledge/sources.json']);
    assert.equal(projection.counts.acceptedRecords, 1);
    assert.equal(projection.counts.rejectedRecords, 0);
    assert.deepEqual(projection.records[0], {
        recordId: 'R-1',
        recordFile: B1,
        batchId: 'B-1',
        subject: { starId: 'tu_vi', palaceId: 'menh' },
        recordScope: null,
        schoolProfile: { schoolId: null, scopeStatement: 'Fixture source only' },
        sources: [{
            sourceId: 'src-a', editionId: 'ed-a', provisionalWitnessId: null, identity: 'registered', section: 'S1', page: null,
            language: 'zh-Hant', sourceLayer: null, locatorKind: 'repository_span',
            locator: { endLine: 2, hashMethod: 'fixture', path: 'docs/knowledge/passages/span.txt', sha256: 'f'.repeat(64), startLine: 1 }
        }],
        sourceFamilyDependencies: ['fixture family'],
        knowledge: {
            type: 'interpretation', structuredConditions: null,
            conditions: { representation: 'unstructured_source_prose', count: 1 },
            modifiers: { representation: 'unstructured_source_prose', count: 2 },
            exceptions: { representation: 'unstructured_source_prose', count: 0 },
            exclusions: { representation: 'unstructured_source_prose', count: 1 },
            uncertainties: { representation: 'unstructured_source_prose', count: 1 }
        },
        relations: { contradicts: [], comparisonIds: ['C1', 'C2'], extendsRecordIds: [] },
        verification: {
            research: 'CONTEXT_MAPPED', collection: 'COLLECTED', contextMapping: 'CONTEXT_MAPPED', comparison: 'not_performed',
            layers: { implementationStatus: 'not_executable', formulaStatus: 'undocumented', bibliographicStatus: 'secondary', interpretationStatus: 'unreviewed' },
            releaseInput: {
                researchStorage: 'accepted_for_bounded_research_with_uncertainty', sourceReview: 'not_executed',
                runtimeApproval: 'not_requested', publicRelease: 'withheld_closed', interpretationStatus: 'unreviewed'
            }
        },
        release: {
            policyVersion: 'b3.release-policy/1',
            uses: {
                research_staging: { allowed: true, reasons: [] },
                internal_interpretation: { allowed: false, reasons: ['SOURCE_REVIEW_NOT_GRANTED', 'RUNTIME_APPROVAL_NOT_GRANTED', 'INTERPRETATION_NOT_SOURCED'] },
                public_interpretation: { allowed: false, reasons: ['SOURCE_REVIEW_NOT_GRANTED', 'RUNTIME_APPROVAL_NOT_GRANTED', 'INTERPRETATION_NOT_SOURCED', 'PUBLIC_RELEASE_NOT_GRANTED'] },
                structural_match: { allowed: false, reasons: ['NOT_APPLICABLE_RECORD_TYPE'] }
            },
            internalAllowed: false,
            publicAllowed: false,
            anomalies: []
        },
        refs: { dossierRef: 'docs/knowledge/research/batch-1/DOSSIER.md#x', evidenceRef: null }
    });
    // Interpretive prose never enters the projection.
    assert.ok(!serializeProjection(projection).includes('PROSE-MUST-NOT-LEAK'));
    assert.equal(validateProjection(projection).ok, true);
    assert.equal(projection.contentDigest, digestOf(projection));
    assert.ok(!/20\d\d-\d\d-\d\dT/.test(serializeProjection(projection)), 'no volatile timestamps');

    // ---- 2. Determinism: same inputs → same bytes; input order does not matter ----
    const twoRecords = { [B1]: { batchId: 'B-1', records: [fixtureRecord('R-2', { subject: { starId: 'thien_co', palaceId: 'quan_loc' } }), fixtureRecord('R-1')] } };
    const ordered = repoOf({ files: twoRecords });
    const index = buildIndex(twoRecords);
    const shuffled = repoOf({ files: twoRecords, index: { ...index, records: [...index.records].reverse(), cells: [...index.cells].reverse() } });
    const a = build(ordered).projection;
    assert.equal(serializeProjection(a), serializeProjection(build(ordered).projection));
    // A reordered index is a different input file (its digest is recorded), but the projected content is identical.
    const s = build(shuffled).projection;
    assert.notEqual(s.inputs.index.sha256, a.inputs.index.sha256);
    assert.deepEqual([s.records, s.cells, s.counts, s.claims], [a.records, a.cells, a.counts, a.claims]);
    assert.deepEqual(a.records.map((r) => r.recordId), ['R-1', 'R-2']);

    // ---- 3. No input mutation (frozen inputs, identical after normalization) ----
    const raw = deepFreeze(fixtureRecord('R-9'));
    const before = JSON.stringify(raw);
    const ctx = { batchId: 'B', sources: { sourceIds: new Set(['src-a']), editionSource: new Map([['ed-a', 'src-a']]) }, refExists: () => true };
    assert.equal(normalizeRecord(raw, B1, ctx).ok, true);
    assert.equal(JSON.stringify(raw), before);

    // ---- 4. School/profile separation and conflict retention ----
    const profiles = {
        [B1]: { batchId: 'B-1', records: [
            fixtureRecord('R-A', { schoolId: 'trung-chau' }),
            fixtureRecord('R-B', { schoolId: null, status: { ...fixtureRecord('x').status, research: 'CONFLICTING' }, contradicts: ['R-A: opposite reading'] }),
            fixtureRecord('R-C', { subject: { starId: 'tu_vi', palaceId: 'tai_bach' }, sourceReferences: [{ sourceId: null, editionId: null, provisionalWitnessId: 'web-witness-1', url: 'https://example.invalid/a' }] })
        ] }
    };
    const pp = build(repoOf({ files: profiles })).projection;
    assert.equal(pp.counts.acceptedRecords, 3, 'competing records are all retained');
    const menh = pp.cells.find((c) => c.cellId === 'menh:tu_vi');
    assert.deepEqual(menh.recordIds, ['R-A', 'R-B']);
    assert.deepEqual(menh.schoolIds, ['trung-chau', 'unattributed'], 'profiles are kept apart, not flattened');
    assert.deepEqual(menh.researchStates, ['CONFLICTING', 'CONTEXT_MAPPED']);
    assert.deepEqual(menh.conflictKinds, ['research_status_conflicting', 'multiple_research_states', 'declared_contradiction']);
    assert.deepEqual(pp.records.find((r) => r.recordId === 'R-B').relations.contradicts, ['R-A: opposite reading']);
    const provisional = pp.records.find((r) => r.recordId === 'R-C').sources[0];
    assert.deepEqual([provisional.identity, provisional.provisionalWitnessId, provisional.locatorKind], ['provisional_witness', 'web-witness-1', 'web_locator']);
    assert.equal(pp.counts.recordsBySourceIdentity.withProvisionalWitness, 1);

    // ---- 5. Record-level rejection (other records survive, reasons are explicit) ----
    const mixed = { [B1]: { batchId: 'B-1', records: [
        fixtureRecord('OK-1'),
        fixtureRecord('BAD-SRC', { sourceReferences: [{ ...fixtureRecord('x').sourceReferences[0], sourceId: 'src-unknown' }] }),
        fixtureRecord('BAD-ANON', { sourceReferences: [{ sourceId: null, editionId: null }] }),
        fixtureRecord('BAD-ED', { sourceReferences: [{ ...fixtureRecord('x').sourceReferences[0], editionId: 'ed-b' }] }),
        fixtureRecord('BAD-SPAN', { sourceReferences: [{ ...fixtureRecord('x').sourceReferences[0], location: { path: 'docs/knowledge/passages/missing.txt' } }] }),
        fixtureRecord('BAD-TRAV', { sourceReferences: [{ ...fixtureRecord('x').sourceReferences[0], location: { path: 'docs/knowledge/../../etc/passwd' } }] }),
        fixtureRecord('BAD-DOSSIER', { dossierRef: 'docs/knowledge/research/batch-1/NOPE.md' }),
        fixtureRecord('BAD-STAR', { subject: { starId: 'thien_rieu', palaceId: 'menh' } }),
        fixtureRecord('BAD-PAL', { subject: { starId: 'tu_vi', palaceId: 'than' } }),
        fixtureRecord('BAD-SCHEMA', { schemaVersion: 2 }),
        fixtureRecord('BAD-FILE', { recordFile: B2 })
    ] } };
    const mp = build(repoOf({ files: mixed })).projection;
    assert.deepEqual(mp.records.map((r) => r.recordId), ['OK-1']);
    const why = Object.fromEntries(mp.rejected.map((r) => [r.recordId, r.reasons]));
    assert.deepEqual(why['BAD-SRC'], ['UNKNOWN_SOURCE:src-unknown', 'EDITION_SOURCE_MISMATCH:ed-a']);
    assert.deepEqual(why['BAD-ANON'], ['UNKNOWN_SOURCE_IDENTITY:sourceReferences[0]']);
    assert.deepEqual(why['BAD-ED'], ['EDITION_SOURCE_MISMATCH:ed-b']);
    assert.deepEqual(why['BAD-SPAN'], ['BROKEN_REFERENCE:docs/knowledge/passages/missing.txt']);
    assert.deepEqual(why['BAD-TRAV'], ['UNSAFE_PATH:docs/knowledge/../../etc/passwd']);
    assert.deepEqual(why['BAD-DOSSIER'], ['BROKEN_REFERENCE:dossierRef']);
    assert.deepEqual(why['BAD-STAR'], ['UNKNOWN_STAR_ID:thien_rieu']);
    assert.deepEqual(why['BAD-PAL'], ['UNKNOWN_PALACE_ID:than']);
    assert.deepEqual(why['BAD-SCHEMA'], ['UNSUPPORTED_SCHEMA:2']);
    assert.deepEqual(why['BAD-FILE'], ['BROKEN_REFERENCE:recordFile']);
    assert.equal(mp.counts.rejectedRecords, 10);

    // ---- 6. Fatal integrity failures: nothing is produced ----
    // Duplicate stable IDs across files can never silently replace each other.
    const dup = { [B1]: { batchId: 'B-1', records: [fixtureRecord('R-1')] }, [B2]: { batchId: 'B-2', records: [fixtureRecord('R-1')] } };
    expectFail(repoOf({ files: dup }), 'DUPLICATE_RECORD');
    // Invalid JSON.
    const bad = repoOf({ files: base });
    bad.write(B1, '{ "records": [');
    bad.refreeze(B1);
    expectFail(bad, 'INVALID_JSON');
    // Untrusted: content changed after freezing, or never frozen.
    const tampered = repoOf({ files: base });
    tampered.write(B1, JSON.stringify({ batchId: 'B-1', records: [fixtureRecord('R-1', { status: { ...fixtureRecord('x').status, publicRelease: 'released' } })] }));
    expectFail(tampered, 'UNTRUSTED_FILE');
    expectFail(repoOf({ files: base, unfrozen: [B1] }), 'UNTRUSTED_FILE');
    expectFail(repoOf({ files: base, unfrozen: ['docs/knowledge/sources.json'] }), 'UNTRUSTED_FILE');
    // Missing record file, unsafe or out-of-root record paths.
    const idx = buildIndex(base);
    expectFail(repoOf({ files: base, index: { ...idx, recordFiles: [...idx.recordFiles, B2] } }), 'MISSING_FILE');
    expectFail(repoOf({ files: base, index: { ...idx, recordFiles: ['docs/knowledge/research/../../scripts/x/knowledge-records.json'] } }), 'UNSAFE_PATH');
    expectFail(repoOf({ files: base, index: { ...idx, recordFiles: ['/etc/knowledge-records.json'] } }), 'UNSAFE_PATH');
    expectFail(repoOf({ files: base, index: { ...idx, recordFiles: ['docs/knowledge/passages/knowledge-records.json'] } }), 'PATH_OUTSIDE_ROOT');
    expectFail(repoOf({ files: base, index: { ...idx, recordFiles: ['docs/knowledge/research/batch-1/evidence.json'] } }), 'UNSAFE_PATH');
    // Unsupported schema versions.
    expectFail(repoOf({ files: base, index: { ...idx, schemaVersion: 2 } }), 'UNSUPPORTED_SCHEMA');
    expectFail(repoOf({ files: { [B1]: { ...base[B1], schemaVersion: 9 } } }), 'UNSUPPORTED_SCHEMA');
    // Index that disagrees with the frozen records it points to.
    expectFail(repoOf({ files: base, index: { ...idx, records: [] } }), 'INDEX_MISMATCH');
    expectFail(repoOf({ files: base, index: { ...idx, records: [{ ...idx.records[0], researchStatus: 'COMPARED' }] } }), 'INDEX_MISMATCH');
    expectFail(repoOf({ files: base, index: { ...idx, metrics: { ...idx.metrics, persistedRecords: 2 } } }), 'INDEX_MISMATCH');
    expectFail(repoOf({ files: base, index: { ...idx, cells: [{ cellId: 'tai_bach:tu_vi', recordIds: ['R-1'] }] } }), 'INDEX_MISMATCH');
    // Untrusted manifest: a mismatched claims pin or a corrupted evidence snapshot.
    const pinned = repoOf({ files: base });
    pinned.write('scripts/research/research-ci.config.json', JSON.stringify({ ...JSON.parse(fs.readFileSync(path.join(pinned.root, 'scripts/research/research-ci.config.json'), 'utf8')), claimPins: { registry: { file: 'docs/knowledge/other.json' } } }));
    expectFail(pinned, 'UNTRUSTED_MANIFEST');
    const snap = repoOf({ files: base });
    snap.write('docs/knowledge/research/batch-1/evidence.json', '{ broken');
    expectFail(snap, 'UNTRUSTED_MANIFEST');
    // A planted evidence.json can vouch for an edited record in working-tree mode: it builds, but is labelled
    // self-attested and the public gate refuses it. Base-anchored trust (research CI, --trust-base) is required.
    const planted = repoOf({ files: base });
    planted.write(B1, JSON.stringify({ batchId: 'B-1', records: [fixtureRecord('R-1', { schoolScope: 'INJECTED' })] }));
    planted.write('docs/knowledge/research/zz-evil/evidence.json', JSON.stringify({ historicalSnapshots: { [B1]: sha(fs.readFileSync(path.join(planted.root, B1))) } }));
    const pl = build(planted).projection;
    assert.equal(pl.inputs.trust.mode, 'working_tree_self_attested');
    assert.deepEqual(publicEligibleEntries(pl).records, []);
    // The claims registry must equal the research CI content pin.
    const repinned = repoOf({ files: base });
    repinned.write('docs/knowledge/interpretation-claims.json', JSON.stringify({ version: 3, claims: [] }, null, 2));
    repinned.refreeze('docs/knowledge/interpretation-claims.json');
    expectFail(repinned, 'UNTRUSTED_MANIFEST');
    repinned.repin();
    assert.equal(build(repinned).projection.counts.release.claims.total, 0);
    // The mutable index cannot silently drop packets: research CI floors and full record-file coverage.
    expectFail(repoOf({ files: base, metricFloors: { persistedRecords: 2 } }), 'INDEX_BELOW_FLOOR');
    const dropped = repoOf({ files: base });
    dropped.write(B2, JSON.stringify({ batchId: 'B-2', records: [fixtureRecord('R-HIDDEN')] }));
    expectFail(dropped, 'UNINDEXED_RECORD_FILE');
    dropped.write(B2, JSON.stringify({ batchId: 'B-2', records: [] }));
    assert.equal(build(dropped).projection.counts.acceptedRecords, 1, 'an empty unindexed record file is allowed, as in research CI');
    // Free-text metadata is bounded.
    const longText = build(repoOf({ files: { [B1]: { batchId: 'B-1', records: [fixtureRecord('R-L', { schoolScope: 'x'.repeat(401) })] } } })).projection;
    assert.deepEqual(longText.rejected[0].reasons, ['METADATA_TEXT_TOO_LONG']);
    // Registry hygiene.
    assert.deepEqual(validateRegistry(), []);
    assert.match(validateRegistry([...PACKET_REGISTRY, PACKET_REGISTRY[0]]).join(), /duplicate packet/);
    expectFail(repoOf({ files: base }), 'INVALID_REGISTRY', { registry: [PACKET_REGISTRY[0]] });

    // ---- 7. Additive future batch: picked up through the index, earlier output unchanged ----
    const grown = { ...base, [B2]: { batchId: 'B-2', records: [fixtureRecord('R-NEW', { subject: { starId: 'thai_am', palaceId: 'dien_trach' } })] } };
    const gp = build(repoOf({ files: grown })).projection;
    assert.deepEqual(gp.records.map((r) => r.recordId), ['R-1', 'R-NEW']);
    assert.deepEqual(gp.records[0], projection.records[0]);
    assert.equal(gp.inputs.recordFiles.length, 2);

    // ---- 8. Release safety: no research-to-public escalation ----
    // A record carrying forged permission fields is evaluated only from policy fields.
    const forged = fixtureRecord('R-F', { release: { publicAllowed: true }, publicAllowed: true, approvedForInterpretation: true });
    const forgedOut = normalizeRecord(forged, B1, ctx).value;
    assert.equal(forgedOut.release.publicAllowed, false);
    assert.equal(forgedOut.release.internalAllowed, false);
    // Unknown status values are anomalies and deny every use beyond staging.
    for (const [field, value] of [['publicRelease', 'released'], ['publicRelease', 'public'], ['runtimeApproval', 'approved'], ['sourceReview', 'AI_ACCEPTED']]) {
        const input = { ...forgedOut.verification.releaseInput, [field]: value };
        const res = evaluateRecordRelease(input);
        assert.equal(res.publicAllowed, false, `${field}=${value}`);
        assert.equal(res.internalAllowed, false);
        assert.ok(res.anomalies.includes(`UNKNOWN_STATUS:${field}=${JSON.stringify(value)}`));
    }
    assert.equal(evaluateRecordRelease(undefined).publicAllowed, false);
    assert.equal(evaluateRecordRelease({ ...forgedOut.verification.releaseInput, researchStorage: 'x' }).uses.research_staging.allowed, false);
    // The repo policy has no granting values at all.
    assert.deepEqual(Object.keys(RECORD_STATUS_POLICY.publicRelease), ['withheld_closed']);
    // A hypothetical policy that grants public release while internal gates fail is contradictory, never a partial grant.
    const hypothetical = {
        statusPolicy: { ...RECORD_STATUS_POLICY, publicRelease: { ...RECORD_STATUS_POLICY.publicRelease, test_released: 'released' } },
        grants: { publicRelease: ['test_released'], runtimeApproval: [], sourceReview: [] }
    };
    const contradictory = evaluateRecordRelease({ ...forgedOut.verification.releaseInput, publicRelease: 'test_released' }, hypothetical);
    assert.equal(contradictory.publicAllowed, false);
    assert.ok(contradictory.uses.public_interpretation.reasons.includes('CONTRADICTORY_ELIGIBILITY'));
    // Claims: approval for interpretation and a verified binding still do not release publicly.
    const claim = {
        claimId: 'c1', sourceId: 'src-a', formulaComparisonStatus: 'MATCH', releasePermission: 'withheld',
        approvedForInterpretation: true, interpretationStatus: 'sourced', sourceReviewStatus: 'AI_CROSS_REVIEWED'
    };
    // Static gates mirror claimEligibility (eligibility.js).
    const internalReasons = (c) => evaluateClaimRelease(c, { ok: true }).uses.internal_interpretation.reasons;
    assert.ok(internalReasons({ ...claim, formulaComparisonStatus: 'PARTIAL' }).includes('FORMULA_NOT_MATCHED'));
    assert.ok(internalReasons({ ...claim, sourceId: null }).includes('MISSING_SOURCE'));
    assert.ok(internalReasons({ ...claim, usage: 'synthetic_test_fixture' }).includes('SYNTHETIC_FIXTURE'));
    assert.deepEqual([evaluateClaimRelease(claim, { ok: true }).internalAllowed, evaluateClaimRelease(claim, { ok: true }).publicAllowed], [true, false]);
    assert.equal(evaluateClaimRelease({ ...claim, releasePermission: 'public' }, { ok: true }).publicAllowed, false);
    assert.equal(evaluateClaimRelease({ ...claim, releasePermission: 'public' }, { ok: true }).internalAllowed, false, 'unknown status fails closed');
    assert.ok(evaluateClaimRelease({ ...claim, releasePermission: 'owner_released', approvedForInterpretation: false }, { ok: true })
        .uses.public_interpretation.reasons.includes('CONTRADICTORY_ELIGIBILITY'));
    assert.equal(evaluateClaimRelease({ ...claim, releasePermission: 'owner_released' }, { ok: false, reason: 'x' }).publicAllowed, false);
    // Claims are projected without any wording.
    const withClaims = repoOf({ files: base, claims: [{ ...claim, approvedWording: 'WORDING-MUST-NOT-LEAK' }] });
    const cp = buildResearchProjection({ repoRoot: withClaims.root, trustBase: null, verifyBinding: () => ({ ok: true }) }).projection;
    assert.ok(!serializeProjection(cp).includes('WORDING-MUST-NOT-LEAK'));
    assert.deepEqual(cp.counts.release.claims, { total: 1, internalInterpretation: 1, publicInterpretation: 0 });
    expectFail(repoOf({ files: base, claims: [claim, claim] }), 'DUPLICATE_RECORD');
    const v4 = repoOf({ files: base });
    v4.write('docs/knowledge/interpretation-claims.json', JSON.stringify({ version: 4, claims: [] }));
    v4.refreeze('docs/knowledge/interpretation-claims.json');
    expectFail(v4, 'UNSUPPORTED_SCHEMA');

    // ---- 9. Corrupted or self-attested projections never yield public entries ----
    assert.deepEqual(projection.inputs.trust, { mode: 'working_tree_self_attested', base: null });
    assert.deepEqual(publicEligibleEntries(projection), { records: [], claims: [], refused: 'trust_not_base_anchored' });
    // Forged claim release with a self-asserted binding; release, counts, trust and digest all made self-consistent.
    const forgedClaim = JSON.parse(JSON.stringify(cp));
    forgedClaim.claims[0].releaseInput.releasePermission = 'owner_released';
    forgedClaim.claims[0].release = evaluateClaimRelease(forgedClaim.claims[0].releaseInput, forgedClaim.claims[0].releaseInput.binding);
    assert.equal(forgedClaim.claims[0].release.publicAllowed, true, 'precondition: the forgery is self-consistent');
    forgedClaim.counts.release.claims.publicInterpretation = 1;
    forgedClaim.counts.release.claims.internalInterpretation = 1;
    forgedClaim.inputs.trust = { mode: 'base_anchored', base: 'HEAD' };
    forgedClaim.contentDigest = digestOf(forgedClaim);
    assert.match(validateProjection(forgedClaim).errors.join(), /impossible binding state/);
    assert.throws(() => publicEligibleEntries(forgedClaim), /invalid research projection/);
    // Tampered counts are detected even with a recomputed digest.
    const fakeCounts = JSON.parse(JSON.stringify(projection));
    fakeCounts.counts.cellsWithConflicts = 99;
    fakeCounts.contentDigest = digestOf(fakeCounts);
    assert.match(validateProjection(fakeCounts).errors.join(), /counts do not match/);
    const flipped = JSON.parse(JSON.stringify(projection));
    flipped.records[0].release.publicAllowed = true;
    flipped.records[0].release.uses.public_interpretation = { allowed: true, reasons: [] };
    flipped.contentDigest = digestOf(flipped); // even with a recomputed digest
    assert.equal(validateProjection(flipped).ok, false);
    assert.throws(() => publicEligibleEntries(flipped), /does not match policy/);
    const digestOnly = { ...projection, counts: { ...projection.counts, acceptedRecords: 5 } };
    assert.match(validateProjection(digestOnly).errors.join(), /contentDigest mismatch/);
    assert.match(validateProjection({ ...projection, usage: 'public' }).errors.join(), /usage must be research_only/);
    assert.equal(validateProjection(null).ok, false);

    console.log('knowledge projection: expected transformation, determinism, rejection, integrity and release safety passed');
} finally {
    for (const r of repos) r.cleanup();
}
