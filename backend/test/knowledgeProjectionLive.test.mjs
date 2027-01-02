// Live corpus regression: the projection over the repository's actual frozen research inputs.
// Counts are derived from the canonical index at test time, never hardcoded, so additive batches pass unchanged.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildResearchProjection } from '../src/knowledge/projection/buildProjection.js';
import { publicEligibleEntries, serializeProjection, validateProjection } from '../src/knowledge/projection/projectionArtifact.js';
import { evaluateClaimRelease } from '../src/knowledge/projection/releasePolicy.js';
import { RECOGNIZED_UNADAPTED } from '../src/knowledge/projection/packetRegistry.js';
import { verifyInterpretationBinding } from '../src/knowledge/interpretationBinding.js';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(repoRoot, rel), 'utf8'));
const index = readJson('docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json');
const claimsDoc = readJson('docs/knowledge/interpretation-claims.json');

// Exercise the unanchored release refusal independently of the CI environment.
const first = buildResearchProjection({ trustBase: null });
const second = buildResearchProjection({ trustBase: null });
const p = first.projection;

// Deterministic and valid.
assert.equal(serializeProjection(p), serializeProjection(second.projection));
assert.deepEqual(validateProjection(p), { ok: true, errors: [] });

// Every indexed record is accounted for, and none is rejected.
assert.equal(p.counts.indexedRecords, index.records.length);
assert.equal(p.counts.acceptedRecords + p.counts.rejectedRecords, index.records.length);
assert.deepEqual(p.rejected, []);
assert.deepEqual(p.records.map((r) => r.recordId), index.records.map((r) => r.recordId).sort());
assert.equal(p.counts.contextualCellsInIndex, index.metrics.contextualCells);
assert.equal(p.counts.cellsInProjection, index.cells.length);
assert.equal(p.counts.indexedCells, index.metrics.indexedCells);
assert.deepEqual(p.inputs.recordFiles.map((f) => f.path), [...index.recordFiles].sort());

// The builder reads only its declared inputs (plus unindexed record files, to confirm they are empty as research CI
// requires): no Wave 2 supplementary artifact, no other JSON.
const unindexed = fs.readdirSync(path.join(repoRoot, 'docs/knowledge/research'))
    .map((d) => `docs/knowledge/research/${d}/knowledge-records.json`)
    .filter((f) => fs.existsSync(path.join(repoRoot, f)) && !index.recordFiles.includes(f));
for (const f of unindexed) assert.equal(readJson(f).records.length, 0, f);
assert.deepEqual(first.reads, [
    'docs/knowledge/interpretation-claims.json',
    'docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json',
    ...index.recordFiles,
    ...unindexed,
    'docs/knowledge/sources.json'
].sort());
assert.ok(!first.reads.some((r) => r.includes('knowledge-wave-2')));
// Recognized-but-unadapted artifacts are real paths (the status report must not list phantoms).
for (const item of RECOGNIZED_UNADAPTED) assert.ok(fs.existsSync(path.join(repoRoot, item.path)), item.path);

// Provenance and profile are retained per record.
const rawById = new Map(index.recordFiles.flatMap((f) => readJson(f).records.map((r) => [r.recordId, r])));
for (const record of p.records) {
    const raw = rawById.get(record.recordId);
    assert.deepEqual(record.sources.map((s) => [s.sourceId, s.editionId]), raw.sourceReferences.map((s) => [s.sourceId ?? null, s.editionId ?? null]), record.recordId);
    assert.equal(record.schoolProfile.schoolId, raw.schoolId ?? null);
    assert.equal(record.verification.research, raw.status.research);
    assert.deepEqual(record.relations.contradicts, raw.contradicts);
    // Research prose is never copied.
    assert.ok(!JSON.stringify(record).includes(raw.meaningVi));
}
// Every CONFLICTING research state remains visible in its cell.
for (const r of p.records.filter((x) => x.verification.research === 'CONFLICTING')) {
    const cell = p.cells.find((c) => c.recordIds.includes(r.recordId));
    assert.ok(cell.conflictKinds.includes('research_status_conflicting'), r.recordId);
}

// Release boundary: nothing in the current corpus is internally or publicly released through the projection.
assert.equal(p.counts.release.records.publicInterpretation, 0);
assert.equal(p.counts.release.records.internalInterpretation, 0);
assert.equal(p.counts.release.records.withStatusAnomalies, 0);
assert.equal(p.counts.release.records.researchStaging, p.records.length);
for (const r of p.records) assert.equal(r.verification.releaseInput.publicRelease, 'withheld_closed', r.recordId);

// Withheld claims stay withheld (research CI pins the registry); the projected ceiling equals the existing gates;
// no wording is projected. Counts come from the registry, not constants.
assert.equal(p.claims.length, claimsDoc.claims.length);
for (const claim of claimsDoc.claims) {
    const projected = p.claims.find((c) => c.claimId === claim.claimId);
    assert.deepEqual(projected.release, evaluateClaimRelease(claim, verifyInterpretationBinding(claim)), claim.claimId);
    if (claim.releasePermission !== 'owner_released') {
        assert.equal(projected.release.publicAllowed, false, claim.claimId);
        assert.ok(projected.release.uses.public_interpretation.reasons.includes('PUBLIC_RELEASE_WITHHELD'));
    }
    assert.equal(projected.expertVerified, claim.expertVerified === true);
    assert.ok(!serializeProjection(p).includes(claim.approvedWording));
}
assert.equal(p.counts.release.claims.publicInterpretation, 0);
assert.equal(p.inputs.trust.mode, 'working_tree_self_attested');
assert.deepEqual(publicEligibleEntries(p), { records: [], claims: [], refused: 'trust_not_base_anchored' });
// Base-anchored trust (as research CI): same content, and the policy still releases nothing.
const anchored = buildResearchProjection({ trustBase: 'HEAD' }).projection;
assert.deepEqual(anchored.inputs.trust, { mode: 'base_anchored', base: 'HEAD' });
assert.deepEqual(anchored.records, p.records);
assert.deepEqual(publicEligibleEntries(anchored), { records: [], claims: [] });

// No runtime route consumes the research projection (Sprint 2 adds no public exposure).
const srcRoot = path.join(repoRoot, 'backend', 'src');
for (const dir of ['routes', 'interpretation', 'ai', 'engine', 'db']) {
    for (const file of fs.readdirSync(path.join(srcRoot, dir))) {
        if (!file.endsWith('.js') && !file.endsWith('.mjs')) continue;
        const text = fs.readFileSync(path.join(srcRoot, dir, file), 'utf8');
        assert.ok(!text.includes('knowledge/projection'), `${dir}/${file} must not import the research projection`);
    }
}

console.log(`knowledge projection live: ${p.records.length} records, ${p.cells.length} cells, ${p.claims.length} claims; 0 public; deterministic`);
