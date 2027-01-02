// Live frozen corpus and CLI integration; documentary fidelity is not formula approval.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { buildResearchProjection } from '../src/knowledge/projection/buildProjection.js';
import { WAVE3_FILES } from '../src/knowledge/projection/wave3Formation.js';
import { digestOf, readProjectionArtifact, publicEligibleEntries, serializeProjection, validateProjection } from '../src/knowledge/projection/projectionArtifact.js';
import { makeFormationRepo } from './fixtures/wave3FormationRepo.mjs';
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const backendRoot = path.join(repoRoot, 'backend');
const read = file => JSON.parse(fs.readFileSync(path.join(repoRoot, file), 'utf8'));
const v1 = buildResearchProjection({ trustBase: 'HEAD' });
const { projection: p, reads } = buildResearchProjection({ version: 2, trustBase: 'HEAD' });
assert.deepEqual(validateProjection(p), { ok: true, errors: [] });
assert.deepEqual(reads, [...v1.reads, ...WAVE3_FILES].sort());
assert.equal(serializeProjection(p), serializeProjection(buildResearchProjection({ version: 2, trustBase: 'HEAD' }).projection));
assert.deepEqual(p.records, v1.projection.records);
assert.deepEqual(p.claims, v1.projection.claims);
assert.deepEqual(p.counts, v1.projection.counts);
const [adjudication, triage, specifications] = WAVE3_FILES.map(read);
assert.equal(p.formationEvidence.formations.length, adjudication.entries.length);
assert.equal(p.formationEvidence.observations.length, triage.entries.length);
assert.equal(p.formationEvidence.proposals.length, specifications.specs.length);
for (const raw of adjudication.entries) {
    const row = p.formationEvidence.formations.find(row => row.formationId === raw.combinationId);
    assert.deepEqual(row.evidenceClass, raw.evidenceClass);
    assert.deepEqual(row.profileComparison, raw.profileComparison);
    assert.deepEqual(row.governingPassages, raw.governingPassages);
    assert.deepEqual(row.sourceSupport, raw.sourceSupport);
    assert.deepEqual(row.semanticGaps, raw.semanticGaps);
    assert.deepEqual(row.observationIds, raw.observationIds);
    assert.deepEqual(row.proposalIds, raw.predicateSpecIds);
}
for (const raw of triage.entries) {
    const row = p.formationEvidence.observations.find(row => row.observationId === raw.id);
    assert.equal(row.formationId, raw.formation);
    assert.equal(row.category, raw.category);
    assert.equal(row.disposition, raw.disposition);
    assert.deepEqual(row.evidence, raw.evidence);
}
for (const raw of specifications.specs) {
    const row = p.formationEvidence.proposals.find(row => row.proposalId === raw.specId);
    assert.equal(row.formationLabel, raw.formation);
    assert.equal(row.sourceProfile, raw.profile);
    assert.equal(row.status, raw.status);
    assert.deepEqual(row.evidence, raw.evidence);
    assert.equal(row.executableConditions, null);
    assert.ok(!Object.hasOwn(row, 'conditions'));
    for (const key of ['note', 'profileNote', 'titleNote', 'structuralNote']) if (Object.hasOwn(raw, key)) assert.equal(row.annotations[key], raw[key]);
}
assert.deepEqual(publicEligibleEntries(p), { records: [], claims: [] });

const fixture = makeFormationRepo();
const output = fs.mkdtempSync(path.join(os.tmpdir(), 'projection-v2-cli-'));
const out1 = path.join(output, 'v1.json');
const out2 = path.join(output, 'v2.json');
// These CLI tests exercise self-attested non-Git fixture roots, not the outer CI checkout.
const fixtureEnv = { ...process.env };
delete fixtureEnv.RESEARCH_CI_BASE;
const cli = (...args) => spawnSync(process.execPath, ['scripts/knowledgeProject.mjs', '--repo-root', fixture.root, ...args], { cwd: backendRoot, encoding: 'utf8', env: fixtureEnv });
try {
    assert.equal(cli('--out', out1).status, 0);
    const v1Bytes = fs.readFileSync(out1);
    const built = cli('--version', '2', '--out', out2);
    assert.equal(built.status, 0, built.stderr);
    const bytes = fs.readFileSync(out2);
    const artifact = readProjectionArtifact(out2);
    assert.deepEqual(artifact.formationEvidence.counts, { formations: 1, observations: 1, proposals: 2, overlaps: 0 });
    const check = cli('--version', '2', '--out', out2, '--check');
    assert.equal(check.status, 0, check.stderr);
    assert.equal(JSON.parse(check.stdout).artifact, 'current');
    assert.equal(cli('--version', '2', '--out', out2).status, 0);
    assert.ok(fs.readFileSync(out2).equals(bytes));
    assert.ok(fs.readFileSync(out1).equals(v1Bytes), 'V2 must not overwrite the V1 artifact');
    fixture.docs[2].specs[0].profile = 'different but frozen research profile';
    fixture.write(WAVE3_FILES[2], JSON.stringify(fixture.docs[2])); fixture.refreeze(WAVE3_FILES[2]);
    const drift = cli('--version', '2', '--out', out2, '--check');
    assert.equal(drift.status, 1);
    assert.equal(JSON.parse(drift.stdout).status, 'drift');
    assert.ok(fs.readFileSync(out2).equals(bytes));
    const forged = structuredClone(artifact); forged.formationEvidence.proposals[0].status = 'APPROVED'; forged.contentDigest = digestOf(forged);
    fs.writeFileSync(out2, JSON.stringify(forged));
    assert.equal(cli('--version', '2', '--out', out2, '--check').status, 1);
    fs.writeFileSync(out2, bytes);
    fixture.write(WAVE3_FILES[0], JSON.stringify({ injected: true }));
    const failed = cli('--version', '2', '--out', out2);
    assert.equal(failed.status, 1);
    assert.match(failed.stderr, /UNTRUSTED_FILE/);
    assert.ok(fs.readFileSync(out2).equals(bytes));
    assert.deepEqual(fs.readdirSync(output).sort(), ['v1.json', 'v2.json']);
    assert.equal(cli('--version', '3', '--out', out2).status, 1);
    assert.equal(cli('--version').status, 1);
} finally { fixture.cleanup(); fs.rmSync(output, { recursive: true, force: true }); }
console.log(`V2 live/CLI: ${p.formationEvidence.formations.length} formations, ${p.formationEvidence.observations.length} observations, ${p.formationEvidence.proposals.length} research proposals; no public release; atomic deterministic integration passed`);
