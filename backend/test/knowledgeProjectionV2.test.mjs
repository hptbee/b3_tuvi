import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { buildResearchProjection } from '../src/knowledge/projection/buildProjection.js';
import { PACKET_REGISTRY_V2 } from '../src/knowledge/projection/packetRegistry.js';
import { WAVE3_FILES } from '../src/knowledge/projection/wave3Formation.js';
import { digestOf, publicEligibleEntries, serializeProjection, validateProjection } from '../src/knowledge/projection/projectionArtifact.js';
import { makeFormationRepo } from './fixtures/wave3FormationRepo.mjs';
const repos = [];
const fixture = mutate => { const repo = makeFormationRepo(mutate); repos.push(repo); return repo; };
const build = (repo, extra = {}) => buildResearchProjection({ repoRoot: repo.root, trustBase: null, version: 2, verifyBinding: () => ({ ok: false }), ...extra });
try {
    const repo = fixture();
    const { projection: p, reads } = build(repo);
    assert.deepEqual(validateProjection(p), { ok: true, errors: [] });
    assert.equal(p.formatVersion, 'b3.research-projection/2');
    assert.deepEqual(p.formationEvidence.counts, { formations: 1, observations: 1, proposals: 2, overlaps: 0 });
    assert.deepEqual(reads.filter(file => file.includes('knowledge-wave-3')), WAVE3_FILES);
    assert.equal(serializeProjection(p), serializeProjection(build(repo).projection));
    const evidence = p.formationEvidence;
    assert.deepEqual(evidence.formations[0].evidenceClass, repo.docs[0].entries[0].evidenceClass);
    assert.deepEqual(evidence.formations[0].profileComparison, { qing: 'one witness', t1: 'different scope' });
    assert.deepEqual(evidence.formations[0].semanticGaps, ['Unresolved operand']);
    assert.deepEqual(evidence.observations[0].evidence, ['S:1']);
    assert.equal(evidence.proposals[1].formationLabel, 'combo_01 (separately named: fixture)');
    assert.equal(evidence.proposals[1].formationId, 'combo_01');
    assert.equal(evidence.proposals[1].completeness, 'PARTIAL');
    assert.equal(evidence.proposals[0].annotations.note, 'Polarity conflicts with another named formation; unresolved');
    assert.deepEqual(evidence.proposals.map(row => row.sourceProfile), ['Fixture Qing', 'Fixture modern']);
    assert.ok(evidence.proposals.every(row => row.status === 'PROPOSAL' && row.notRuntimeAuthorization && row.executableConditions === null));
    assert.ok(!serializeProjection(p).includes('RAW-PREDICATE-MUST-NOT-LEAK'));
    assert.ok(!serializeProjection(p).includes('INTERPRETIVE-PROSE-MUST-NOT-LEAK'));
    assert.deepEqual(publicEligibleEntries(p), { records: [], claims: [], refused: 'trust_not_base_anchored' });
    const v1 = build(repo, { version: 1 });
    assert.ok(!v1.reads.some(file => file.includes('knowledge-wave-3')));
    assert.equal(v1.projection.formationEvidence, undefined);
    assert.deepEqual(p.records, v1.projection.records);
    assert.deepEqual(p.claims, v1.projection.claims);
    assert.deepEqual(p.counts, v1.projection.counts);
    repo.write('docs/knowledge/research/knowledge-wave-3.1/formation/FORMATION_ADJUDICATION.json', '{unregistered, unread');
    assert.equal(serializeProjection(build(repo).projection), serializeProjection(p));

    const cases = [
        ['duplicate formation', docs => { docs[0].entries.push(docs[0].entries[0]); docs[0].counts.entries++; }],
        ['duplicate observation', docs => { docs[1].entries.push(docs[1].entries[0]); docs[1].counts.total++; }],
        ['duplicate proposal', docs => { docs[2].specs.push(docs[2].specs[0]); docs[2].counts.specs++; }],
        ['unknown stable ID', docs => docs[0].entries[0].combinationId = 'combo_99'],
        ['broken observation', docs => docs[0].entries[0].observationIds = ['combo_01-o9']],
        ['duplicate observation ref', docs => docs[0].entries[0].observationIds.push('combo_01-o1')],
        ['orphan proposal', docs => docs[0].entries[0].predicateSpecIds = []],
        ['cross-formation proposal', docs => docs[2].specs[0].formation = 'combo_02'],
        ['unrecognized source class', docs => docs[0].entries[0].evidenceClass.title = 'APPROVED'],
        ['broken overlap', docs => docs[1].overlaps = [{ a: 'combo_01-o1', b: 'combo_01-o9', why: 'not real' }]],
        ['invalid duplicate target', docs => docs[1].entries[0].duplicateOf = 'combo_02-o1'],
        ['runtime authorization', docs => docs[2].specs[0].notRuntimeAuthorization = false],
        ['approved proposal', docs => docs[2].specs[0].status = 'APPROVED'],
        ['metadata bound', docs => docs[2].specs[0].profile = 'x'.repeat(10001)],
        ['false counts', docs => docs[1].counts.total = 99]
    ];
    for (const [label, mutate] of cases) assert.throws(() => build(fixture(mutate)), error => error.code === 'INVALID_FORMATION_EVIDENCE', label);
    assert.throws(() => build(fixture(docs => docs[0].schemaVersion = 999)), error => error.code === 'UNSUPPORTED_SCHEMA');
    assert.throws(() => build(repo, { version: 3 }), error => error.code === 'UNSUPPORTED_SCHEMA');
    assert.throws(() => build(repo, { registry: PACKET_REGISTRY_V2.map(packet => packet.packetType === 'wave3-formation-evidence' ? { ...packet, entry: '../secret.json' } : packet) }), error => error.code === 'UNSAFE_PATH');
    assert.throws(() => build(repo, { registry: PACKET_REGISTRY_V2.map(packet => packet.packetType === 'wave3-formation-evidence' ? { ...packet, version: 2 } : packet) }), error => error.code === 'UNSUPPORTED_SCHEMA');

    const missing = fixture(); fs.unlinkSync(path.join(missing.root, WAVE3_FILES[0]));
    assert.throws(() => build(missing), error => error.code === 'MISSING_FILE');
    const modified = fixture(); modified.write(WAVE3_FILES[0], JSON.stringify({ ...modified.docs[0], added: true }));
    assert.throws(() => build(modified), error => error.code === 'UNTRUSTED_FILE');
    const malformed = fixture(); malformed.write(WAVE3_FILES[0], '{');
    assert.throws(() => build(malformed), error => error.code === 'INVALID_JSON');
    const symlink = fixture(); const external = fixture();
    const directory = path.join(symlink.root, 'docs/knowledge/research/knowledge-wave-3/formation');
    fs.rmSync(directory, { recursive: true });
    fs.symlinkSync(path.join(external.root, 'docs/knowledge/research/knowledge-wave-3/formation'), directory, process.platform === 'win32' ? 'junction' : 'dir');
    assert.throws(() => build(symlink), error => error.code === 'PATH_OUTSIDE_ROOT');
    // A planted working-tree manifest cannot override base-anchored frozen bytes.
    const anchored = fixture();
    execFileSync('git', ['init', '-q'], { cwd: anchored.root });
    execFileSync('git', ['add', '.'], { cwd: anchored.root });
    execFileSync('git', ['-c', 'commit.gpgsign=false', '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'fixture baseline'], { cwd: anchored.root });
    anchored.docs[2].specs[0].profile = 'forged profile';
    anchored.write(WAVE3_FILES[2], JSON.stringify(anchored.docs[2])); anchored.refreeze(WAVE3_FILES[2]);
    assert.throws(() => build(anchored, { trustBase: 'HEAD' }), error => error.code === 'UNTRUSTED_FILE');

    for (const mutate of [
        section => section.runtimeEligible = true,
        section => section.publicApiExposure = 'public',
        section => section.sourceReview = 'AI_CROSS_REVIEWED',
        section => section.inputs[0].path = '../../secrets',
        section => section.proposals[0].status = 'APPROVED',
        section => section.proposals[0].executableConditions = { stars: ['Tử Vi'] },
        section => section.proposals[0].conditions = [],
        section => section.formations[0].observationIds = [],
        section => section.counts.proposals++,
        section => section.proposals.reverse()
    ]) {
        const forged = structuredClone(p); mutate(forged.formationEvidence); forged.contentDigest = digestOf(forged);
        assert.equal(validateProjection(forged).ok, false);
        assert.throws(() => publicEligibleEntries(forged), /invalid research projection/);
    }
    const disguised = structuredClone(p); disguised.formatVersion = 'b3.research-projection/1'; disguised.contentDigest = digestOf(disguised);
    assert.equal(validateProjection(disguised).ok, false);
    console.log('V2 formation adapter: deterministic metadata, V1 isolation, reference/hash/path integrity and research-only negative security cases passed');
} finally { repos.forEach(repo => repo.cleanup()); }
