import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {SUPPORTING_ADDITION_FILES} from '../src/knowledge/stars/supportingRegistrations.js';
// Supporting Star Knowledge V1 release: the legacy V1 gate evaluator under the supporting library profile
// (starReleaseGates.js createReleaseEvaluator, kept as history), the artifact build under release policy V2
// (buildStarRelease.mjs, aiReleasePolicy.js) and the runtime (supportingStarRelease.js). Packet, ledgers, reviewers,
// AI profiles and reports are SYNTHETIC, IN-MEMORY TEST FIXTURES (test/fixtures/supportingStarFixtures.mjs and
// aiReleaseFixtures.mjs); nothing here writes a decision. The committed artifact must match canonical derivation.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { getStarById } from '../src/engine/starCatalog.js';
import { STAR_IDS } from '../src/knowledge/stars/starContent.js';
import { CANONICAL_SUPPORTING_STAR_IDS as SUPPORTING_STAR_IDS, SUPPORTING_STAR_PROFILE, contentDigestOf, supportingPublicContentProblems } from '../src/knowledge/stars/supportingStarContent.js';
import {
    GATES, REASONS, STAR_LIBRARY_V2_PROFILE, createReleaseEvaluator, evaluateStarRelease, readLedger, starLibraryV2Evaluator, supportingStarEvaluator
} from '../src/knowledge/stars/starReleaseGates.js';
import {
    SUPPORTING_ENTRY_SCHEMA, SUPPORTING_INDEX_SCHEMA, createSupportingStarReleaseRuntime, defaultSupportingStarRelease, loadSupportingStarReleaseArtifact
} from '../src/knowledge/stars/supportingStarRelease.js';
import {
    LIBRARIES, PATHS, REPO_ROOT, SUPPORTING_PATHS, deriveSupportingStarRelease, futureTimestamps, readInputs, readLibraryInputs, readSupportingInputs, serialize,
    legacyLedgerProblems, supportingLedgerDrift, syncMainAiLedger, syncSupportingLedger, aiLedgerDrift, servedResultOf
} from '../scripts/buildStarRelease.mjs';
import { PROVENANCE_NOTE_VI } from '../src/knowledge/stars/starContent.js';
import { FIXTURE_PROFILE, aiFixtureTexts } from './fixtures/aiReleaseFixtures.mjs';
import { copyReleaseDirs } from './fixtures/revisionFixtures.mjs';
import { ADDED, FIXTURE_REVIEWERS, approval, approveAll, ledgerText, packetText, reviewersText, syntheticPacket, syntheticRecord, withDerived } from './fixtures/supportingStarFixtures.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const PACKET = packetText();
const evaluate = (texts) => supportingStarEvaluator.evaluate({ packet: PACKET, reviewers: reviewersText(), ...texts });
const resultFor = (evaluation, starId) => evaluation.records.find((r) => r.starId === starId);
const clone = (value) => JSON.parse(JSON.stringify(value));
// Released fixture artifacts come from fixture AI approvals (policy V2): the build no longer consults the V1 ledger.
const fixtureArtifact = (starIds, packet = PACKET) => deriveSupportingStarRelease(aiFixtureTexts(LIBRARIES.supportingStarsV1, packet, { approve: starIds })).artifact;

test('library profiles: one shared evaluator; the V2 exports keep their V2 behaviour', () => {
    assert.equal(supportingStarEvaluator.libraryId, 'supporting-stars-v1');
    assert.deepEqual(supportingStarEvaluator.starIds, SUPPORTING_STAR_IDS);
    assert.deepEqual(starLibraryV2Evaluator.starIds, STAR_IDS);
    const committed = readInputs();
    assert.deepEqual(evaluateStarRelease(committed), starLibraryV2Evaluator.evaluate(committed));
    assert.deepEqual(evaluateStarRelease(committed), createReleaseEvaluator(STAR_LIBRARY_V2_PROFILE).evaluate(committed));
    assert.deepEqual(readLedger(committed.ledger).value.size, 14);
    // A V2 ledger is not a supporting ledger and the reverse; a V2 packet is not a supporting packet.
    assert.equal(supportingStarEvaluator.readLedger(committed.ledger).reason, REASONS.LEDGER_MALFORMED);
    assert.equal(readLedger(ledgerText(PACKET)).reason, REASONS.LEDGER_MALFORMED);
    assert(supportingStarEvaluator.evaluate({ ...committed }).fileReasons.includes(REASONS.PACKET_MALFORMED));
    assert(evaluateStarRelease({ ...committed, packet: PACKET }).fileReasons.includes(REASONS.PACKET_MALFORMED));
    for (const bad of [null, {}, { ...SUPPORTING_STAR_PROFILE, starIds: [] }, { ...SUPPORTING_STAR_PROFILE, starIds: ['A'] }, { ...SUPPORTING_STAR_PROFILE, starIds: ['x', 'x'] },
        { ...SUPPORTING_STAR_PROFILE, buildPublicContent: null }, { ...SUPPORTING_STAR_PROFILE, libraryId: 'bad id' }]) {
        assert.throws(() => createReleaseEvaluator(bad), /invalid library profile/);
    }
});

test('committed state: synchronized ledgers, canonical artifact and content only for eligible supporting stars', () => {
    const committed = readSupportingInputs();
    const artifactText = fs.readFileSync(path.join(root, SUPPORTING_PATHS.artifact), 'utf8').replace(/\r\n/g, '\n');
    const { artifact, evaluation } = deriveSupportingStarRelease(committed);
    assert.equal(artifactText, serialize(artifact), 'artifact is current (buildStarRelease --check)');
    assert.equal(artifact.schema, 'b3.star-release/2');
    assert.equal(artifact.policy, 'b3-release-policy/3');
    assert.deepEqual(evaluation.fileReasons, []);
    assert.deepEqual(aiLedgerDrift(LIBRARIES.supportingStarsV1, committed.packet, committed.aiLedger), [], 'the AI ledger is in sync');
    assert.deepEqual(artifact.stars.map((s) => s.starId), SUPPORTING_STAR_IDS);
    assert.doesNotMatch(artifactText, /"reviewerId"|"decision"|"evidence"|"recordId"|"rights"|docs\//);
    assert.notEqual(committed.packet, null, 'the supporting packet is committed');
    {
        // The historical V1 ledger remains separate from current AI release decisions.
        assert.deepEqual(legacyLedgerProblems(LIBRARIES.supportingStarsV1, committed.ledger), [], 'historical identity drift does not invalidate current AI publication');
        for (const entry of JSON.parse(committed.ledger).entries) for (const gate of GATES) assert.deepEqual(entry.gates[gate], [], `${entry.starId}.${gate}`);
        // A star is served from its only eligible record (its primary record or a declared secondary record, OD-SUP-TQ-01).
        for (const item of artifact.stars) {
            const served = servedResultOf(evaluation.records, item.starId);
            if (!served) assert.deepEqual(item, { starId: item.starId, publication: 'withheld' });
            else {
                const record = JSON.parse(committed.packet).records.find((r) => r.recordId === `${artifact.libraryId}.${served.recordKey}`);
                assert.deepEqual(Object.keys(item), ['starId', 'publication', 'contentDigest', 'publicContent', 'provenance']);
                assert.equal(item.publication, 'released');
                assert.equal(item.contentDigest, record.contentDigest);
                assert.deepEqual(item.publicContent, record.publicContent);
            }
        }
    }
    assert.equal(defaultSupportingStarRelease.artifactValid, true);
    // Released stars in artifact (catalogue) order: each served from its only eligible record.
    assert.deepEqual(defaultSupportingStarRelease.releasedStarIds(), SUPPORTING_STAR_IDS.filter((starId) => servedResultOf(evaluation.records, starId)));
});

test('withheld by default: a synthetic packet with an unapproved ledger withholds every star', () => {
    const evaluation = evaluate({ ledger: ledgerText(PACKET) });
    assert.deepEqual(evaluation.fileReasons, []);
    assert.deepEqual(evaluation.eligibleStarIds, []);
    for (const result of evaluation.records) assert.deepEqual(result.reasons, GATES.map((gate) => `${gate}:${REASONS.GATE_NO_DECISION}`), result.starId);
    assert.deepEqual(evaluation.records.map((r) => r.starId), SUPPORTING_STAR_IDS, 'cohort order');
    // An empty synthetic reviewer list makes every fixture approval unknown.
    const unknown = supportingStarEvaluator.evaluate({ packet: PACKET, ledger: ledgerText(PACKET, approveAll(SUPPORTING_STAR_IDS)), reviewers: reviewersText([]) });
    assert.deepEqual(unknown.eligibleStarIds, []);
    assert(resultFor(unknown, 'loc_ton').reasons.includes(`research_evidence:${REASONS.REVIEWER_UNKNOWN}`));
});

test('a complete, legitimately shaped synthetic approval releases that star only, disputes and unfavourable themes intact', () => {
    const evaluation = evaluate({ ledger: ledgerText(PACKET, approveAll(['kinh_duong'])) });
    assert.deepEqual(evaluation.eligibleStarIds, ['kinh_duong']);
    // The V1 approval above no longer builds anything (policy V2); the same star verified by a fixture AI profile does.
    assert.deepEqual(deriveSupportingStarRelease({ packet: PACKET, ledger: ledgerText(PACKET, approveAll(['kinh_duong'])), reviewers: reviewersText() }).evaluation.eligibleStarIds, []);
    const artifact = fixtureArtifact(['kinh_duong']);
    const item = artifact.stars.find((s) => s.starId === 'kinh_duong');
    assert.deepEqual(Object.keys(item), ['starId', 'publication', 'contentDigest', 'publicContent', 'provenance']);
    assert.equal(item.contentDigest, contentDigestOf(item.publicContent));
    for (const other of artifact.stars.filter((s) => s.starId !== 'kinh_duong')) assert.deepEqual(other, { starId: other.starId, publication: 'withheld' });
    const runtime = createSupportingStarReleaseRuntime(artifact);
    const entry = runtime.entry('kinh_duong');
    assert.deepEqual(Object.keys(entry), ['schema', 'starId', 'displayName', 'scope', 'publication', 'content', 'contentVersion', 'provenance']);
    assert.deepEqual(entry.provenance, { sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI });
    assert.deepEqual(entry.content.sections.map((s) => s.key), ['overview', 'favourable', 'unfavourable', 'conditions', 'disputes', 'limitations']);
    assert.equal(entry.content.facts.classification.disputed, true);
    assert.deepEqual(entry.content.facts.themes.map((t) => [t.polarity, t.disputed]), [['favourable', false], ['unfavourable', true]]);
    assert(entry.content.sections.find((s) => s.key === 'unfavourable').paragraphs.length > 0);
    assert.equal(entry.contentVersion, 'supporting-stars-v1');
    // Every star approved: all twelve released.
    assert.deepEqual(evaluate({ ledger: ledgerText(PACKET, approveAll(SUPPORTING_STAR_IDS)) }).eligibleStarIds, SUPPORTING_STAR_IDS);
});

test('each gate is required, every decision condition applies, separation of duties holds', () => {
    for (const missing of GATES) {
        const ledger = ledgerText(PACKET, ({ entry, digestOf }) => { for (const gate of GATES) if (gate !== missing) entry('da_la').gates[gate].push(approval(gate, digestOf('da_la'))); });
        assert.deepEqual(resultFor(evaluate({ ledger }), 'da_la').reasons, [`${missing}:${REASONS.GATE_NO_DECISION}`], missing);
    }
    const one = (decision, gate = 'research_evidence') => {
        const ledger = ledgerText(PACKET, ({ entry, digestOf }) => {
            for (const g of GATES) entry('da_la').gates[g].push(g === gate ? decision(digestOf('da_la')) : approval(g, digestOf('da_la')));
        });
        return resultFor(evaluate({ ledger }), 'da_la').reasons;
    };
    assert.deepEqual(one((d) => approval('research_evidence', d, { reviewerId: 'fixture-bot' })), [`research_evidence:${REASONS.REVIEWER_NOT_HUMAN}`]);
    assert.deepEqual(one((d) => approval('research_evidence', d, { reviewerId: 'fixture-editor' })), [`research_evidence:${REASONS.REVIEWER_LACKS_ROLE}`]);
    assert.deepEqual(one((d) => approval('research_evidence', d, { reviewerId: 'nobody-known' })), [`research_evidence:${REASONS.REVIEWER_UNKNOWN}`]);
    assert.deepEqual(one(() => approval('research_evidence', 'f'.repeat(64))), [`research_evidence:${REASONS.DIGEST_MISMATCH}`]);
    assert.deepEqual(one((d) => approval('research_evidence', d, { decision: 'rejected' })), [`research_evidence:${REASONS.GATE_REJECTED}`]);
    assert.deepEqual(one((d) => approval('research_evidence', d, { approvedBy: 'x' })), [`research_evidence:${REASONS.DECISION_UNKNOWN_KEY}`]);
    assert.deepEqual(one((d) => approval('research_evidence', d, { reviewedAt: '2026-02-30T00:00:00Z' })), [`research_evidence:${REASONS.TIMESTAMP_INVALID}`]);
    assert.deepEqual(one((d) => approval('research_evidence', d, { reviewedAt: '2025-12-31T00:00:00Z' })), [`research_evidence:${REASONS.REVIEWER_NOT_YET_AUTHORIZED}`]);
    assert.deepEqual(one((d) => approval('owner_publication', d, { reviewerId: 'fixture-research' }), 'owner_publication'), [`owner_publication:${REASONS.REVIEWER_LACKS_ROLE}`]);
    // One person holding every role cannot release; a stranger-added reviewer does not count.
    const solo = [{ ...FIXTURE_REVIEWERS[0], reviewerId: 'solo', githubLogin: 'solo', roles: ['research_evidence', 'vietnamese_editorial', 'rights_clearance', 'product_owner'] }];
    const soloLedger = ledgerText(PACKET, ({ entry, digestOf }) => { for (const gate of GATES) entry('da_la').gates[gate].push(approval(gate, digestOf('da_la'), { reviewerId: 'solo' })); });
    assert.deepEqual(resultFor(evaluate({ ledger: soloLedger, reviewers: reviewersText(solo) }), 'da_la').reasons, [REASONS.SEPARATION_OF_DUTIES]);
    const stranger = FIXTURE_REVIEWERS.map((r) => (r.reviewerId === 'fixture-rights' ? { ...r, addedBy: 'stranger' } : r));
    const all = ledgerText(PACKET, approveAll(['da_la']));
    assert(resultFor(evaluate({ ledger: all, reviewers: reviewersText(stranger) }), 'da_la').reasons.includes(`rights_clearance:${REASONS.REVIEWER_NOT_ADDED_BY_OWNER}`));
    // Decisions later than the build time.
    assert(resultFor(supportingStarEvaluator.evaluate({ packet: PACKET, ledger: all, reviewers: reviewersText(), now: Date.parse(ADDED) }), 'da_la').reasons.includes(`research_evidence:${REASONS.TIMESTAMP_IN_FUTURE}`));
    assert.equal(futureTimestamps({ ledger: all, reviewers: null }, Date.parse(ADDED)).length, 4);
});

test('digest binding: a text change voids every approval until it is re-reviewed', () => {
    const approved = ledgerText(PACKET, approveAll(['van_khuc', 'thien_ma']));
    const packet = syntheticPacket();
    const record = packet.records.find((r) => r.starId === 'van_khuc');
    const oldDigest = record.contentDigest;
    record.editorial.unfavourableVi = [`${record.editorial.unfavourableVi[0]} Câu bổ sung.`];
    withDerived(record);
    assert.notEqual(record.contentDigest, oldDigest);
    const changed = serialize(packet);
    assert(resultFor(evaluate({ packet: changed, ledger: approved }), 'van_khuc').reasons.includes(REASONS.LEDGER_ENTRY_STALE));
    const synced = serialize(syncSupportingLedger(changed, approved));
    assert.deepEqual(resultFor(evaluate({ packet: changed, ledger: synced }), 'van_khuc').reasons, GATES.map((gate) => `${gate}:${REASONS.DIGEST_MISMATCH}`));
    assert.equal(resultFor(evaluate({ packet: changed, ledger: synced }), 'thien_ma').eligible, true, 'other stars keep their approvals');
    const ledger = JSON.parse(synced);
    for (const gate of GATES) ledger.entries.find((e) => e.starId === 'van_khuc').gates[gate].push(approval(gate, record.contentDigest, { reviewedAt: '2026-07-01T00:00:00Z' }));
    assert.deepEqual(evaluate({ packet: changed, ledger: serialize(ledger) }).eligibleStarIds, ['van_khuc', 'thien_ma']);
});

test('fail closed: invalid metadata, wrong identity, malformed or oversized text and unknown keys withhold', () => {
    const approved = ledgerText(PACKET, approveAll(SUPPORTING_STAR_IDS));
    assert.equal(evaluate({ ledger: approved }).eligibleStarIds.length, SUPPORTING_STAR_IDS.length, 'baseline');
    const tamper = (edit, { rederive = false, rehash = false } = {}) => {
        const packet = syntheticPacket(); const r = packet.records[0]; edit(r);
        if (rederive) withDerived(r);
        if (rehash) r.contentDigest = contentDigestOf(r.publicContent);
        return resultFor(evaluate({ packet: serialize(packet), ledger: approved }), 'loc_ton').reasons;
    };
    // Record metadata and identity.
    assert(tamper((r) => { r.recordId = 'star-library-v2.loc_ton'; }).includes(REASONS.RECORD_MALFORMED), 'recordId of another library');
    assert(tamper((r) => { r.recordId = 'supporting-stars-v1.da_la'; }).includes(REASONS.RECORD_MALFORMED), 'recordId of another star');
    assert(tamper((r) => { r.sourceRevision = 'not-a-digest'; }).includes(REASONS.RECORD_MALFORMED));
    assert(tamper((r) => { r.editorialVersion = 'bad version!'; }).includes(REASONS.RECORD_MALFORMED));
    assert(tamper((r) => { r.contentDigest = 'E'.repeat(64); }).includes(REASONS.RECORD_MALFORMED));
    // Content: edited text without rederivation, rehashed but not the derivation, oversized, unsafe, unknown keys.
    assert(tamper((r) => { r.publicContent.sections[0].paragraphs[0] = 'Văn bản bị sửa trực tiếp.'; }).includes(REASONS.CONTENT_DIGEST_INVALID));
    assert(tamper((r) => { r.publicContent.sections[0].paragraphs[0] = 'Văn bản bị sửa trực tiếp.'; }, { rehash: true }).includes(REASONS.CONTENT_DIGEST_INVALID));
    assert(tamper((r) => { r.editorial.overviewVi = 'x'.repeat(4001); }, { rederive: true }).includes(REASONS.RECORD_MALFORMED));
    assert(tamper((r) => { r.editorial.overviewVi = '<script>x</script>'; }, { rederive: true }).includes(REASONS.RECORD_MALFORMED));
    assert(tamper((r) => { r.publicContent.facts.extra = true; }, { rehash: true }).includes(REASONS.RECORD_MALFORMED));
    assert(tamper((r) => { r.publicContent.sections[0].note = 'x'; }, { rehash: true }).includes(REASONS.RECORD_MALFORMED));
    assert(tamper((r) => { r.attributes.brightness = { value: 'mieu' }; }).includes(REASONS.RECORD_MALFORMED), 'a non-derivable record');
    // Dropping the unfavourable section or the dispute flag after review is a content change, caught by the digest.
    assert(tamper((r) => { r.publicContent.sections.splice(2, 1); }).includes(REASONS.RECORD_MALFORMED));
    const pk = syntheticPacket(); const kd = pk.records.find((r) => r.starId === 'kinh_duong'); kd.publicContent.facts.classification.disputed = false; kd.contentDigest = contentDigestOf(kd.publicContent);
    assert(resultFor(evaluate({ packet: serialize(pk), ledger: approved }), 'kinh_duong').reasons.includes(REASONS.CONTENT_DIGEST_INVALID), 'a softened dispute flag');
    // A record missing from the packet withholds that star only.
    const missing = syntheticPacket(); missing.records = missing.records.filter((r) => r.starId !== 'dia_kiep');
    const partial = evaluate({ packet: serialize(missing), ledger: approved });
    assert.equal(partial.eligibleStarIds.length, SUPPORTING_STAR_IDS.length - 1);
    assert(resultFor(partial, 'dia_kiep').reasons.includes(REASONS.RECORD_MISSING));
    // Files.
    const edit = (fn) => { const l = JSON.parse(approved); fn(l); return serialize(l); };
    const cases = [
        [{ packet: null }, REASONS.PACKET_MISSING],
        [{ packet: '{' }, REASONS.PACKET_MALFORMED],
        [{ packet: serialize({ ...syntheticPacket(), schema: 'b3.star-library/2' }) }, REASONS.PACKET_MALFORMED],
        [{ packet: serialize({ ...syntheticPacket(), libraryId: 'star-library-v2' }) }, REASONS.PACKET_MALFORMED],
        [{ packet: serialize((() => { const p = syntheticPacket(); p.records.push(p.records[0]); return p; })()) }, REASONS.PACKET_MALFORMED],
        [{ ledger: null }, REASONS.LEDGER_MISSING],
        [{ ledger: edit((l) => { l.libraryId = 'star-library-v2'; }) }, REASONS.LEDGER_MALFORMED],
        [{ ledger: edit((l) => { l.entries[0].recordId = 'supporting-stars-v1.da_la'; }) }, REASONS.LEDGER_MALFORMED],
        [{ ledger: edit((l) => { l.entries[0].starId = 'tu_vi'; l.entries[0].recordId = 'supporting-stars-v1.tu_vi'; }) }, REASONS.LEDGER_MALFORMED],
        [{ ledger: edit((l) => { l.entries[0].extra = 1; }) }, REASONS.LEDGER_MALFORMED],
        [{ ledger: edit((l) => { l.entries.push(l.entries[0]); }) }, REASONS.LEDGER_DUPLICATE_ENTRY],
        [{ ledger: approved.replace('"libraryId": "supporting-stars-v1",', '"libraryId": "supporting-stars-v1", "libraryId": "supporting-stars-v1",') }, REASONS.LEDGER_MALFORMED],
        [{ ledger: approved, reviewers: null }, REASONS.REVIEWERS_MISSING],
        [{ ledger: approved, reviewers: reviewersText([{ ...FIXTURE_REVIEWERS[0], trusted: true }]) }, REASONS.REVIEWERS_MALFORMED]
    ];
    for (const [texts, reason] of cases) {
        const evaluation = evaluate({ ledger: approved, ...texts });
        assert.deepEqual(evaluation.eligibleStarIds, [], reason);
        assert(evaluation.fileReasons.includes(reason), `${reason}: got ${evaluation.fileReasons}`);
        assert.deepEqual(deriveSupportingStarRelease({ packet: PACKET, ledger: approved, reviewers: reviewersText(), ...texts }).artifact.stars.filter((s) => s.publication !== 'withheld'), [], reason);
    }
});

test('ledger sync: creates entries from the packet, never drops an entry or touches a decision', () => {
    const fresh = syncSupportingLedger(PACKET, null);
    assert.equal(fresh.libraryId, 'supporting-stars-v1');
    assert.deepEqual(fresh.entries.map((e) => e.starId), SUPPORTING_STAR_IDS);
    assert.deepEqual(fresh.entries.flatMap((e) => GATES.flatMap((gate) => e.gates[gate])), [], 'a fresh ledger has no decision');
    assert.match(fresh.policy, /SUPPORTING_STAR_KNOWLEDGE_V1\.md/);
    const approved = ledgerText(PACKET, approveAll(['loc_ton']));
    assert.equal(serialize(syncSupportingLedger(PACKET, approved)), approved, 'idempotent');
    const edit = (fn) => { const l = JSON.parse(approved); fn(l); return serialize(l); };
    assert.throws(() => syncSupportingLedger(PACKET, edit((l) => { l.entries.push(l.entries[0]); })), /duplicate ledger entry for loc_ton/);
    assert.throws(() => syncSupportingLedger(PACKET, edit((l) => { l.entries[0].extra = 1; })), /fails validation/);
    const missingOne = edit((l) => { l.entries = l.entries.filter((e) => e.starId !== 'da_la'); });
    assert.equal(syncSupportingLedger(PACKET, missingOne).entries.length, SUPPORTING_STAR_IDS.length);
    const short = syntheticPacket(); const removed = short.records.pop();
    assert.throws(() => syncSupportingLedger(serialize(short), approved), error => error.message === `packet has no record for ${removed.starId}`);
    assert.deepEqual(supportingLedgerDrift(PACKET, approved), []);
    assert.match(supportingLedgerDrift(PACKET, edit((l) => { l.entries[1].contentDigest = 'f'.repeat(64); })).join('\n'), /out of sync/);
    assert.match(supportingLedgerDrift(PACKET, null).join('\n'), /supporting-stars-v1: packet or ledger missing/);
});

test('runtime fails closed: bad artifact, tampered digest or shape, duplicates, unknown keys, wrong library', () => {
    const good = fixtureArtifact(['loc_ton', 'kinh_duong']);
    assert.deepEqual(createSupportingStarReleaseRuntime(clone(good)).releasedStarIds(), ['loc_ton', 'kinh_duong']);
    const withheldAll = (artifact, label) => assert.deepEqual(createSupportingStarReleaseRuntime(artifact).releasedStarIds(), [], label);
    withheldAll(null, 'null');
    withheldAll(loadSupportingStarReleaseArtifact(new URL('file:///nonexistent/supporting.json')), 'unreadable');
    withheldAll({ ...clone(good), schema: 'b3.star-release/9' }, 'schema');
    withheldAll({ ...clone(good), schema: 'b3.star-release/1' }, 'the V1 artifact schema');
    withheldAll({ ...clone(good), policy: 'b3-release-policy/1' }, 'policy');
    withheldAll({ ...clone(good), policy: 'b3-release-policy/2' }, 'the previous revision (b3-release-policy/2)');
    withheldAll({ ...clone(good), approvedBy: 'x' }, 'an unknown top-level key (exact keys)');
    withheldAll((({ derivedFrom, ...rest }) => rest)(clone(good)), 'a missing top-level key');
    withheldAll((({ policy, ...rest }) => rest)(clone(good)), 'no policy');
    withheldAll({ ...clone(good), libraryId: 'star-library-v2' }, 'library');
    withheldAll({ ...clone(good), contentVersion: 'star-library-v2' }, 'version');
    withheldAll({ ...clone(good), stars: 'all' }, 'stars');
    const edit = (fn) => { const a = clone(good); fn(a.stars[0]); return createSupportingStarReleaseRuntime(a).releasedStarIds(); };
    assert.deepEqual(edit((s) => { s.publicContent.sections[0].paragraphs[0] = 'Văn bản thay thế.'; }), ['kinh_duong']);
    assert.deepEqual(edit((s) => { s.contentDigest = 'a'.repeat(64); }), ['kinh_duong']);
    assert.deepEqual(edit((s) => { s.publicContent.sections[0].paragraphs[0] = '<b>x</b>'; s.contentDigest = contentDigestOf(s.publicContent); }), ['kinh_duong']);
    assert.deepEqual(edit((s) => { s.publicContent.facts.extra = 1; s.contentDigest = contentDigestOf(s.publicContent); }), ['kinh_duong']);
    assert.deepEqual(edit((s) => { s.reviewerId = 'x'; }), ['kinh_duong']);
    assert.deepEqual(edit((s) => { s.publication = 'RELEASED'; }), ['kinh_duong']);
    assert.deepEqual(edit((s) => { delete s.provenance; }), ['kinh_duong'], 'a V1 released item');
    assert.deepEqual(edit((s) => { s.provenance.noteVi = 'x'; }), ['kinh_duong']);
    assert.deepEqual(edit((s) => { s.provenance.rights = 'UNRESOLVED'; }), ['kinh_duong']);
    const dup = clone(good); dup.stars.push(clone(dup.stars[0]));
    assert.deepEqual(createSupportingStarReleaseRuntime(dup).releasedStarIds(), ['kinh_duong']);
    // A V2 artifact item for a main star is never served here.
    const foreign = clone(good); foreign.stars.push({ ...clone(good.stars[0]), starId: 'tu_vi' });
    assert.equal(createSupportingStarReleaseRuntime(foreign).entry('tu_vi'), null);
    // Content verified against the supporting rules, not the V2 ones.
    assert.deepEqual(supportingPublicContentProblems(good.stars[0].publicContent), []);
});

test('runtime envelopes: catalog identity, exact keys, deep freeze, ids outside the cohort are null', () => {
    const runtime = createSupportingStarReleaseRuntime(fixtureArtifact(['loc_ton']));
    const index = runtime.index();
    assert.deepEqual(Object.keys(index), ['schema', 'stars']);
    assert.equal(index.schema, SUPPORTING_INDEX_SCHEMA);
    assert.deepEqual(index.stars.map((e) => e.starId), SUPPORTING_STAR_IDS);
    for (const starId of SUPPORTING_STAR_IDS) {
        const entry = runtime.entry(starId);
        assert.equal(entry.schema, SUPPORTING_ENTRY_SCHEMA);
        assert.equal(entry.displayName, getStarById(starId).displayName);
        assert.equal(entry.scope, 'general');
        if (starId !== 'loc_ton') assert.deepEqual(entry, { schema: SUPPORTING_ENTRY_SCHEMA, starId, displayName: getStarById(starId).displayName, scope: 'general', publication: { state: 'withheld', audience: 'public' } });
    }
    const entry = runtime.entry('loc_ton');
    for (const value of [entry, entry.publication, entry.content, entry.content.sections, entry.content.sections[0], entry.content.sections[0].paragraphs,
        entry.content.facts, entry.content.facts.classification, entry.content.facts.aliases, entry.content.facts.attributes, entry.content.facts.attributes.element,
        entry.content.facts.themes, entry.content.facts.themes[0], entry.provenance, index.stars]) assert(Object.isFrozen(value));
    assert.throws(() => { entry.content.sections[0].paragraphs[0] = 'x'; }, TypeError);
    for (const id of ['tu_vi', 'thien_khoi', 'thien_viet', '__proto__', 'constructor', 'LOC_TON', '', null, undefined, 42]) assert.equal(runtime.entry(id), null, String(id));
});

test('import boundary and packaging: the runtime reads only its artifact; the image carries no supporting packet or ledger', () => {
    const src = path.join(root, 'backend/src');
    const runtimeText = fs.readFileSync(path.join(src, 'knowledge/stars/supportingStarRelease.js'), 'utf8');
    assert(runtimeText.includes("new URL('./supporting-star-release.v1.json', import.meta.url)"));
    assert.doesNotMatch(runtimeText, /docs\/knowledge|review-ledger|authorized-reviewers|SUPPORTING_STARS\.json|starReleaseGates|aiReleasePolicy|semantics\/|starLibrary\.js/);
    for (const file of ['supportingStarContent.js', 'supportingStarRelease.js']) {
        assert.doesNotMatch(fs.readFileSync(path.join(src, 'knowledge/stars', file), 'utf8'), /legacy-stars|meaningLookup|meaningV2|readFileSync\([^)]*docs/, file);
    }
    assert.match(fs.readFileSync(path.join(src, 'routes/starRoutes.js'), 'utf8'), /from '\.\.\/knowledge\/stars\/supportingStarRelease\.js'/);
    const dockerfile = fs.readFileSync(path.join(root, 'deploy/backend.Dockerfile'), 'utf8');
    assert.doesNotMatch(dockerfile, /supporting-stars-v1/);
    // Sprint F copies only shared reviewer registries and V3 governance; the supporting family still ships
    // solely through its artifact. starRuntimePackaging.test.mjs pins the complete permitted COPY source list.
    assert.doesNotMatch(dockerfile, /COPY[^\n]*docs\/knowledge\/releases(?:\s|\/supporting-stars-v1)/i);
    assert.match(dockerfile, /COPY[^\n]*backend\/src/, 'the artifact ships through backend/src');
    assert(fs.existsSync(path.join(root, SUPPORTING_PATHS.artifact)));
    assert.deepEqual(Object.keys(LIBRARIES), ['starLibraryV2', 'supportingStarsV1']);
    assert.equal(SUPPORTING_PATHS.reviewers, PATHS.reviewers, 'one shared reviewer list');
});

test('CLI (policy V2): report, --write, --check and --sync-ledger cover both libraries (temporary copy)', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'supporting-star-release-'));
    const script = path.join(REPO_ROOT, 'backend/scripts/buildStarRelease.mjs');
    const run = (...args) => spawnSync(process.execPath, [script, ...args], { env: { ...process.env, STAR_RELEASE_ROOT: tmp }, encoding: 'utf8' });
    const put = (rel, text) => { fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true }); fs.writeFileSync(path.join(tmp, rel), text); };
    try {
        for (const rel of Object.values(PATHS)) put(rel, fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'));
        copyReleaseDirs(tmp, [LIBRARIES.starLibraryV2]);
        // No supporting file at all: --check checks V2 and skips the supporting library.
        let result = run('--check');
        assert.equal(result.status, 0, result.stderr);
        assert.match(result.stdout, /supporting-stars-v1: not present in this root \(skipped\)/);
        // Report: every supporting star withheld with PACKET_MISSING; the policy is named.
        result = run();
        assert.equal(result.status, 0, result.stderr);
        assert.match(result.stdout, /\[supporting-stars-v1\] b3-release-policy\/3[\s\S]*loc_ton\s+WITHHELD\s+PACKET_MISSING/);
        // --write without the packet writes an all-withheld artifact; --check then fails on the missing packet.
        result = run('--write');
        assert.equal(result.status, 0, result.stderr);
        const written = JSON.parse(fs.readFileSync(path.join(tmp, SUPPORTING_PATHS.artifact), 'utf8'));
        assert.equal(written.schema, 'b3.star-release/2');
        assert.deepEqual(written.stars.map((s) => s.publication), SUPPORTING_STAR_IDS.map(() => 'withheld'));
        result = run('--check');
        assert.equal(result.status, 1);
        assert.match(result.stderr, /supporting-stars-v1: packet or AI ledger missing/);
        result = run('--sync-ledger');
        assert.equal(result.status, 1);
        assert.match(result.stderr, /FAIL missing docs\/knowledge\/research\/supporting-stars-v1\/SUPPORTING_STARS\.json/);
        assert.equal(fs.existsSync(path.join(tmp, SUPPORTING_PATHS.aiLedger)), false, 'nothing written');
        // With a (synthetic) packet: --sync-ledger creates the AI ledger with no decision and UNRESOLVED statuses; no V1 ledger is created.
        const rawSupporting = fs.readFileSync(path.join(REPO_ROOT,SUPPORTING_PATHS.packet),'utf8').replace(/\r\n/g,'\n');
        const CLI_PACKET = composeSupportingPacket(rawSupporting,p=>fs.readFileSync(path.join(REPO_ROOT,p),'utf8'));
        for (const p of SUPPORTING_ADDITION_FILES) put(p,fs.readFileSync(path.join(REPO_ROOT,p),'utf8'));
        put(SUPPORTING_PATHS.packet, rawSupporting);
        const mainAiBefore = fs.readFileSync(path.join(tmp, PATHS.aiLedger), 'utf8');
        result = run('--sync-ledger');
        assert.equal(result.status, 0, result.stderr);
        assert.match(result.stdout, /decisions and statuses untouched/);
        const ledger = JSON.parse(fs.readFileSync(path.join(tmp, SUPPORTING_PATHS.aiLedger), 'utf8'));
        assert.equal(ledger.schema, 'b3.ai-release-ledger/1');
        // One entry per star's primary record, then the one declared secondary record (OD-SUP-TQ-01), last.
        const isPrimaryEntry = (e) => e.recordId === `supporting-stars-v1.${e.starId}`;
        assert.deepEqual(ledger.entries.filter(isPrimaryEntry).map((e) => e.starId), SUPPORTING_STAR_IDS);
        assert.deepEqual(ledger.entries.filter((e) => !isPrimaryEntry(e)).map((e) => [e.recordId, e.starId]), [['supporting-stars-v1.tuong_quan.toan_thu', 'tuong_quan']]);
        assert.equal(ledger.entries.at(-1).recordId, 'supporting-stars-v1.tuong_quan.toan_thu');
        for (const e of ledger.entries) assert.deepEqual([e.aiVerification, e.sourceAuthentication, e.rights], [[], { status: 'UNRESOLVED' }, { status: 'UNRESOLVED' }]);
        assert.equal(fs.existsSync(path.join(tmp, SUPPORTING_PATHS.ledger)), false, 'the legacy V1 ledger is not synced or created');
        assert.equal(fs.readFileSync(path.join(tmp, PATHS.aiLedger), 'utf8').replace(/\r\n/g, '\n'), mainAiBefore.replace(/\r\n/g, '\n'), 'the main AI ledger was already in sync');
        result = run('--check');
        assert.equal(result.status, 1);
        assert.match(result.stderr, /supporting-star-release\.v1\.json is stale/);
        assert.equal(run('--write').status, 0);
        result = run('--check');
        assert.equal(result.status, 0, result.stderr);
        assert.match(result.stdout, new RegExp(`supporting-star-release\\.v1\\.json is up to date \\(0 released, ${SUPPORTING_STAR_IDS.length} withheld; b3-release-policy/3\\)`));
        // A valid fixture AI approval in the copy: --write releases it; the internal rights status appears in the report only.
        const texts = aiFixtureTexts(LIBRARIES.supportingStarsV1, CLI_PACKET, { approve: ['kinh_duong'], profiles: [FIXTURE_PROFILE] });
        put(SUPPORTING_PATHS.aiLedger, texts.aiLedger);
        put(PATHS.aiReviewers, texts.aiReviewers);
        for (const [rel, text] of Object.entries(texts.reports)) put(rel, text);
        // A clean main AI ledger synced to the EFFECTIVE main packet of the copy (the committed per-record revisions apply).
        put(PATHS.aiLedger, serialize(syncMainAiLedger(readLibraryInputs(LIBRARIES.starLibraryV2, tmp).packet, null)));
        result = run('--write');
        assert.equal(result.status, 0, result.stderr);
        assert.match(result.stdout, /kinh_duong\s+RELEASED\s+provenance=unverified\s+\(internal rights: UNRESOLVED\)/);
        const releasedText = fs.readFileSync(path.join(tmp, SUPPORTING_PATHS.artifact), 'utf8');
        assert.deepEqual(JSON.parse(releasedText).stars.filter((s) => s.publication === 'released').map((s) => s.starId), ['kinh_duong']);
        assert.doesNotMatch(releasedText, /rights|UNRESOLVED/);
        assert.equal(run('--check').status, 0);
        // Tampering with the committed report after the build: the star is withheld again, so the artifact is stale.
        const [reportPath] = Object.keys(texts.reports);
        put(reportPath, texts.reports[reportPath].replace('TEST FIXTURE', 'EDITED FIXTURE'));
        result = run('--check');
        assert.equal(result.status, 1);
        assert.match(result.stderr, /supporting-star-release\.v1\.json is stale/);
        result = run();
        assert.match(result.stdout, /kinh_duong\s+WITHHELD\s+AI_REPORT_HASH_MISMATCH/);
        put(reportPath, texts.reports[reportPath]);
        // A duplicated supporting AI entry: --sync-ledger refuses and writes nothing, main included.
        const dup = clone(JSON.parse(texts.aiLedger)); dup.entries.push(dup.entries[0]);
        put(SUPPORTING_PATHS.aiLedger, serialize(dup));
        const mainBefore = fs.readFileSync(path.join(tmp, PATHS.aiLedger), 'utf8');
        result = run('--sync-ledger');
        assert.equal(result.status, 1);
        assert.match(result.stderr, /--sync-ledger refused: duplicate AI ledger entry for loc_ton/);
        assert.equal(fs.readFileSync(path.join(tmp, PATHS.aiLedger), 'utf8'), mainBefore);
        assert.match(run('--check').stderr, /duplicate entry for loc_ton/);
        // A malformed legacy V1 ledger still fails --check (kept and validated, no longer consulted).
        put(SUPPORTING_PATHS.aiLedger, texts.aiLedger);
        put(SUPPORTING_PATHS.ledger, '{ "schema": "b3.star-release-ledger/1" }');
        assert.match(run('--check').stderr, /supporting-stars-v1\/review-ledger\.json fails validation \(LEDGER_MALFORMED\)/);
        // A decision or status time after the build fails --write.
        const future = JSON.parse(texts.aiLedger);
        future.entries[0].rights = { status: 'UNRESOLVED', basis: 'x', recordedBy: 'hptbee', recordedAt: '2999-01-01T00:00:00Z' };
        put(SUPPORTING_PATHS.ledger, fs.readFileSync(path.join(REPO_ROOT, SUPPORTING_PATHS.ledger), 'utf8'));
        put(SUPPORTING_PATHS.aiLedger, serialize(future));
        result = run('--write');
        assert.equal(result.status, 1);
        assert.match(result.stderr, /loc_ton\.rights: recordedAt 2999-01-01T00:00:00Z is later than the build time/);
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

test('Codex handoff: the merged supporting adapter and the additive provenance key (no behaviour change while nothing is released)', async () => {
    const { normalizeSupportingStarKnowledge } = await import('../../frontend/src/tuvi/starKnowledge.js');
    const entry = clone(createSupportingStarReleaseRuntime(fixtureArtifact(['loc_ton'])).entry('loc_ton'));
    const { provenance, ...withoutProvenance } = entry;
    assert.deepEqual(provenance, { sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI });
    assert.equal(normalizeSupportingStarKnowledge(withoutProvenance, 'loc_ton').status, 'invalid_response', 'released V2 content requires provenance');
    // The first-release compatibility check is mandatory even while the
    // committed artifact is withheld: use an isolated synthetic released entry.
    const normalizedFixture = normalizeSupportingStarKnowledge(entry, 'loc_ton');
    assert.equal(normalizedFixture.status, 'available');
    assert.deepEqual(normalizedFixture.record.provenance, provenance);
    // Withheld envelopes are unchanged.
    // Always probed on an isolated synthetic withheld entry (nothing approved), then on every star the committed
    // artifact actually withholds (derived from the artifact, never a literal star).
    assert.equal(normalizeSupportingStarKnowledge(clone(createSupportingStarReleaseRuntime(fixtureArtifact([])).entry('loc_ton')), 'loc_ton').status, 'withheld');
    const released = new Set(defaultSupportingStarRelease.releasedStarIds());
    for (const starId of SUPPORTING_STAR_IDS.filter((id) => !released.has(id))) {
        assert.equal(normalizeSupportingStarKnowledge(clone(defaultSupportingStarRelease.entry(starId)), starId).status, 'withheld', starId);
    }
    // BLOCKER: every RELEASED entry of the committed artifact must be `available` through the merged adapter and must
    // carry the unverified-source disclosure into the normalized record.
    for (const starId of defaultSupportingStarRelease.releasedStarIds()) {
        const served = clone(defaultSupportingStarRelease.entry(starId));
        const normalized = normalizeSupportingStarKnowledge(served, starId);
        assert.equal(normalized.status, 'available', `${starId}: the merged supporting adapter must accept the released envelope (Codex handoff)`);
        if (served.provenance.sourceAuthentication === 'unverified') {
            assert(JSON.stringify(normalized.record).includes(PROVENANCE_NOTE_VI), `${starId}: the merged supporting adapter must surface provenance.noteVi (Codex handoff)`);
        }
    }
});
