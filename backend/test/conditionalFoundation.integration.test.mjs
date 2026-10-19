import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { buildResearchProjection } from '../src/knowledge/projection/buildProjection.js';
import { writeProjectionAtomic, digestOf, validateProjection } from '../src/knowledge/projection/projectionArtifact.js';
import { loadConditionalEvidence } from '../src/knowledge/conditional/evidence.js';
import { adaptChartFacts } from '../src/knowledge/conditional/chartFacts.js';
import { evaluateInternalCondition } from '../src/knowledge/conditional/evaluate.js';
import { syntheticChart, condition, profile } from './fixtures/conditionalChart.mjs';
import { makeAnchoredProjectionRepo } from './fixtures/anchoredProjectionRepo.mjs';

const r = makeAnchoredProjectionRepo();
const file = path.join(r.root, 'artifact.json');
const facts = adaptChartFacts(syntheticChart());
const load = () => loadConditionalEvidence({ repoRoot: r.root, artifactPath: file, trustBase: r.base });
const build = () => buildResearchProjection({ repoRoot: r.root, trustBase: r.base }).projection;
try {
    assert.throws(load, /CONDITIONAL_EVIDENCE_LOAD_FAILED/);
    const p = build(); writeProjectionAtomic(file, p);
    assert.throws(() => loadConditionalEvidence({ repoRoot: r.root, artifactPath: file }), /CONDITIONAL_EVIDENCE_LOAD_FAILED/);
    const handle = load();
    for (const intendedUse of ['public_interpretation', 'internal_interpretation', 'structural_match']) {
        const result = evaluateInternalCondition(condition(), facts, { profile, intendedUse, evidence: handle });
        assert.equal(result.evaluation, 'MATCH'); assert.equal(result.release.allowed, false);
        assert.equal(result.evidence.sourceConsistency, 'source_consistent');
        assert.ok(result.reasonCodes.includes('CONDITION_EVIDENCE_BINDING_MISSING'));
        assert.ok(!JSON.stringify(result).includes('PROSE-MUST-NOT-LEAK'));
        assert.ok(!JSON.stringify(result).includes(r.root));
    }
    const staging = evaluateInternalCondition(condition(), facts, { profile, intendedUse: 'research_staging', evidence: handle });
    assert.equal(staging.release.allowed, true); assert.equal(staging.evidence.publicRelease, 'withheld');
    assert.equal(evaluateInternalCondition(condition(), facts, { profile, evidence: { ...handle, mode: 'base_anchored', approved: true } }).release.allowed, false);
    assert.equal(evaluateInternalCondition(condition(), facts, { profile, evidence: handle, grants: { publicRelease: ['withheld_closed'] } }).release.allowed, false);
    const wrong = condition(); wrong.evidenceRefs = ['unknown-record'];
    assert.ok(evaluateInternalCondition(wrong, facts, { profile, evidence: handle }).reasonCodes.includes('MISSING_TRUSTED_EVIDENCE'));
    const wrongSource = { ...profile, sourceId: 'src-b', editionId: 'ed-b' };
    const other = condition(); other.profile = wrongSource;
    assert.ok(evaluateInternalCondition(other, facts, { profile: wrongSource, evidence: handle }).reasonCodes.includes('PROFILE_MISMATCH'));

    const forged = structuredClone(p); forged.records[0].verification.releaseInput.publicRelease = 'owner_released';
    // A forged artifact is denied whether structural validation or full source comparison catches it.
    forged.contentDigest = digestOf(forged); fs.writeFileSync(file, JSON.stringify(forged));
    assert.throws(load, /CONDITIONAL_EVIDENCE_LOAD_FAILED/);
    const redigested = structuredClone(p); redigested.records[0].schoolProfile.scopeStatement = 'forged-metadata'; redigested.contentDigest = digestOf(redigested);
    assert.equal(validateProjection(redigested).ok, true);
    fs.writeFileSync(file, JSON.stringify(redigested)); assert.throws(load, /CONDITIONAL_EVIDENCE_LOAD_FAILED/);
    const self = buildResearchProjection({ repoRoot: r.root, trustBase: null }).projection; writeProjectionAtomic(file, self);
    assert.throws(load, /CONDITIONAL_EVIDENCE_LOAD_FAILED/);
    // Loading is the only I/O boundary: an established snapshot is independent of subsequent artifact deletion.
    fs.unlinkSync(file);
    assert.deepEqual(evaluateInternalCondition(condition(), facts, { profile, intendedUse: 'research_staging', evidence: handle }), staging);
} finally { r.cleanup(); }

// Synthetic source changes are separately committed in disposable repositories, never in real research.
for (const variant of ['conflicting', 'unknown_release']) {
    const fixture = makeAnchoredProjectionRepo();
    try {
        const recordFile = 'docs/knowledge/research/batch-1/knowledge-records.json';
        const doc = JSON.parse(fs.readFileSync(path.join(fixture.root, recordFile)));
        if (variant === 'conflicting') doc.records[0].contradicts = ['synthetic-open-conflict'];
        else doc.records[0].status.publicRelease = 'synthetic_unknown_grant';
        fixture.write(recordFile, JSON.stringify(doc)); fixture.refreeze(recordFile);
        fixture.git(['add', '.']); fixture.git(['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'synthetic unapproved evidence']);
        const trustBase = fixture.git(['rev-parse', 'HEAD']);
        const artifactPath = path.join(fixture.root, 'variant.json');
        writeProjectionAtomic(artifactPath, buildResearchProjection({ repoRoot: fixture.root, trustBase }).projection);
        const evidence = loadConditionalEvidence({ repoRoot: fixture.root, artifactPath, trustBase });
        const result = evaluateInternalCondition(condition(), facts, { profile, intendedUse: variant === 'conflicting' ? 'research_staging' : 'public_interpretation', evidence });
        assert.equal(result.release.allowed, false); assert.equal(result.evaluation, 'MATCH');
        assert.ok(result.reasonCodes.includes(variant === 'conflicting' ? 'SOURCE_CONFLICT' : 'UNKNOWN_STATUS'));
        assert.ok(!JSON.stringify(result).includes('synthetic_unknown_grant'));
    } finally { fixture.cleanup(); }
}

// Real current research remains withheld for every record and both interpretation uses.
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'conditional-live-'));
try {
    const { execFileSync } = await import('node:child_process');
    const trustBase = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repoRoot, encoding: 'utf8' }).trim();
    const artifactPath = path.join(tmp, 'live.json');
    const projection = buildResearchProjection({ repoRoot, trustBase, version: 2, withSupportingEvidence: true }).projection;
    writeProjectionAtomic(artifactPath, projection);
    const evidence = loadConditionalEvidence({ repoRoot, artifactPath, trustBase, version: 2, withSupportingEvidence: true });
    let evaluated = 0, profilesUnavailable = 0;
    const fallback = projection.records.flatMap(r => r.sources).find(s => s.sourceId && s.editionId);
    for (const record of projection.records) {
        const src = record.sources.find(s => s.sourceId && s.editionId);
        // A missing edition cannot be filled from another record. Use a known diagnostic candidate but select no profile.
        const scoped = { sourceId: (src ?? fallback).sourceId, editionId: (src ?? fallback).editionId, schoolId: record.schoolProfile.schoolId };
        if (!src) profilesUnavailable++;
        const c = condition(); c.profile = scoped; c.evidenceRefs = [record.recordId];
        for (const intendedUse of ['internal_interpretation', 'public_interpretation']) {
            const result = evaluateInternalCondition(c, facts, { profile: src ? scoped : null, intendedUse, evidence });
            assert.equal(result.evaluation, 'MATCH'); assert.equal(result.release.allowed, false);
            assert.equal(result.evidence.sourceConsistency, 'source_consistent');
            assert.equal(result.evidence.conditionBinding, 'not_established');
            assert.ok(!JSON.stringify(result).includes('docs/knowledge'));
            if (!src) assert.ok(result.reasonCodes.includes('PROFILE_AMBIGUOUS'));
            evaluated++;
        }
    }
    assert.equal(evaluated, projection.records.length * 2);
    // Reachable engine chart: expected predicates come from direct adapter identity observations, not source claims.
    for (const args of [[0, 1, 20, 4, 11, 1, false], [2, 3, 1, 1, 1, 1, false], [9, 12, 30, 12, 12, 0, false]]) {
        const raw = { tuviInfo: calculateTuVi(...args) }, before = JSON.stringify(raw);
        const actual = adaptChartFacts(raw); assert.equal(actual.ok, true);
        const host = actual.palaces.find(p => p.functionId === 'menh');
        const c = condition({ op: 'branch', target: 'menh', branchIds: [host.branchId] });
        assert.equal(evaluateInternalCondition(c, actual, { profile }).evaluation, 'MATCH');
        assert.equal(JSON.stringify(raw), before);
    }
    console.log(`conditional integration: ${projection.records.length} trusted research records/${evaluated} withheld evaluations (${profilesUnavailable} without selectable source/edition), real chart facts, strict loader and no public consumer`);
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
