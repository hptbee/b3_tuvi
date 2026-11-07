import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildResearchProjection } from '../src/knowledge/projection/buildProjection.js';
import { digestOf, serializeProjection, validateProjection, writeProjectionAtomic } from '../src/knowledge/projection/projectionArtifact.js';
import { verifyExistingProjection } from '../src/knowledge/projection/verifyProjection.js';
import { SUPPORTING_FILES } from '../src/knowledge/projection/wave3Supporting.js';
import { makeAnchoredProjectionRepo } from './fixtures/anchoredProjectionRepo.mjs';
const repo = makeAnchoredProjectionRepo();
const other = makeAnchoredProjectionRepo();
const out = path.join(repo.root, 'artifact.json');
const verify = extra => verifyExistingProjection({ repoRoot: repo.root, artifactPath: out, version: 2, withSupportingEvidence: true, trustBase: repo.base, ...extra });
const build = options => buildResearchProjection({ repoRoot: repo.root, version: 2, withSupportingEvidence: true, trustBase: repo.base, ...options }).projection;
try {
    const projection = build();
    writeProjectionAtomic(out, projection);
    const before = fs.readFileSync(out);
    const receipt = verify();
    assert.equal(receipt.status, 'source_consistent');
    assert.equal(receipt.trustBase, repo.base);
    assert.equal(receipt.publicReleaseAuthorized, false);
    assert.ok(fs.readFileSync(out).equals(before));
    assert.equal(serializeProjection(projection), serializeProjection(build()));
    const oldEnv = process.env.RESEARCH_CI_BASE;
    try {
        process.env.RESEARCH_CI_BASE = repo.base;
        for (const trustBase of [undefined, null, '', 'HEAD', 'main', repo.base.slice(0, 8), 'f'.repeat(39)]) assert.throws(() => verify({ trustBase }), /explicit.*trust-base/);
        process.env.RESEARCH_CI_BASE = 'invalid-environment-base';
        assert.equal(verify().status, 'source_consistent', 'explicit selected base overrides environment');
    } finally { if (oldEnv === undefined) delete process.env.RESEARCH_CI_BASE; else process.env.RESEARCH_CI_BASE = oldEnv; }
    assert.throws(() => verify({ artifactPath: `${out}.missing` }));
    assert.throws(() => verify({ version: 1, withSupportingEvidence: false }), /artifact format/);
    assert.throws(() => verify({ trustBase: 'f'.repeat(40) }), /not an available Git commit/);
    const tree = repo.git(['rev-parse', `${repo.base}^{tree}`]);
    assert.throws(() => verify({ trustBase: tree }), /not an available Git commit/);
    for (const text of ['{', JSON.stringify({ formatVersion: 'unknown' }), JSON.stringify({ ...projection, contentDigest: 'f'.repeat(64) })]) {
        fs.writeFileSync(out, text); assert.throws(() => verify());
    }
    // Essential adversarial case: these coherent redigested edits pass standalone schema/digest validation.
    const undetectable = [
        ['forged profile attribution', p => { p.supportingEvidence.tuHoa.profiles[0].description = 'human verified'; }],
        ['brightness provenance', p => { p.supportingEvidence.brightness.supportingRows[0].runtimeWave2Check = 'differs_from_wave2'; }],
        ['consistent input hash', p => { p.supportingEvidence.tuHoa.inputs[0].sha256 = 'a'.repeat(64); p.inputs.supportingEvidence[4].sha256 = 'a'.repeat(64); }]
    ];
    for (const [label, mutate] of undetectable) {
        const forged = structuredClone(projection); mutate(forged); forged.contentDigest = digestOf(forged);
        assert.equal(validateProjection(forged).ok, true, label);
        fs.writeFileSync(out, serializeProjection(forged));
        assert.throws(() => verify(), /artifact differs from fresh source-backed rebuild/, label);
        assert.equal(fs.readFileSync(out, 'utf8'), serializeProjection(forged), 'verification never rewrites the evidence');
    }
    for (const mutate of [
        p => { p.records[0].release.publicAllowed = true; },
        p => { p.supportingEvidence.stars.supportingStars[0].starId = 'unknown_identity'; },
        p => { p.supportingEvidence.stars.supportingStars[0].zh = '地空'; },
        p => { p.supportingEvidence.stars.supportingStars[0].vi = 'forged name'; },
        p => { p.supportingEvidence.tuHoa.profiles[0].profile = 'forged school'; },
        p => { p.inputs.supportingEvidence[0].sha256 = 'a'.repeat(64); },
        p => { p.unexpected = true; },
        p => { p.records[0].subject.unexpected = true; },
        p => { p.formatVersion = 'unsupported'; }
    ]) {
        const forged = structuredClone(projection); mutate(forged); forged.contentDigest = digestOf(forged);
        fs.writeFileSync(out, serializeProjection(forged)); assert.throws(() => verify());
    }
    const fakeAnchor = buildResearchProjection({ repoRoot: repo.root, version: 2, withSupportingEvidence: true, trustBase: null }).projection;
    fakeAnchor.inputs.trust = { mode: 'base_anchored', base: repo.base };
    fakeAnchor.supportingEvidence.tuHoa.profiles[0].description = 'attacker attribution';
    fakeAnchor.contentDigest = digestOf(fakeAnchor);
    assert.equal(validateProjection(fakeAnchor).ok, true);
    fs.writeFileSync(out, serializeProjection(fakeAnchor));
    assert.throws(() => verify(), /artifact differs/);
    fs.writeFileSync(out, before);
    // A different valid input set, with its own internally consistent digest and trust metadata, is not this set.
    other.supportingDocs.stars[0].stars[0].unresolved.push('a different research input');
    other.write(SUPPORTING_FILES.stars[0], JSON.stringify(other.supportingDocs.stars[0])); other.refreeze(SUPPORTING_FILES.stars[0]);
    const otherProjection = buildResearchProjection({ repoRoot: other.root, version: 2, withSupportingEvidence: true, trustBase: null }).projection;
    otherProjection.inputs.trust = { mode: 'base_anchored', base: repo.base }; otherProjection.contentDigest = digestOf(otherProjection);
    fs.writeFileSync(out, serializeProjection(otherProjection)); assert.throws(() => verify(), /artifact differs/);
    fs.writeFileSync(out, before);
    // A locally available but different commit is not automatically the operator's chosen anchor.
    repo.git(['config', 'commit.gpgsign', 'true']); // synthetic fixture ignores inherited signing, not real trust checks
    repo.git(['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '--allow-empty', '-qm', 'another revision']);
    assert.throws(() => verify({ trustBase: repo.git(['rev-parse', 'HEAD']) }), /artifact differs/);
    const cfg = 'scripts/research/research-ci.config.json';
    const configBytes = fs.readFileSync(path.join(repo.root, cfg));
    repo.write(cfg, `${configBytes.toString()} `);
    assert.throws(() => verify(), /config differs/); repo.write(cfg, configBytes);
    const file = SUPPORTING_FILES.stars[0];
    repo.write(file, JSON.stringify({ changed: true })); repo.refreeze(file);
    assert.throws(() => verify(), /UNTRUSTED_FILE/);
    console.log('source-backed verification: explicit bases, complete-content comparison, redigested forgeries, source/config tampering and read-only failures passed');
} finally { repo.cleanup(); other.cleanup(); }
