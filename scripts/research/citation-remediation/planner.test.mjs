import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { buildCitationPlan, STRATEGIES, INVENTORY } from './planner.mjs';
import { fixture } from './fixture.mjs';
import { sha } from '../../../docs/knowledge/research/source-reproducibility-v3/quotation-rights/counts.mjs';

test('deterministic plan diagnoses dependencies and withholds every authorization', () => {
    const r = fixture();
    try {
        const p = buildCitationPlan({ repoRoot: r.root });
        assert.equal(JSON.stringify(p), JSON.stringify(buildCitationPlan({ repoRoot: r.root })));
        const row = p.rows[0];
        assert.equal(row.frozen.inProtectedScope, true);
        assert.equal(row.frozen.overrideAuthorizedByPlanner, false);
        assert.ok(row.blockers.includes('MISSING_SOURCE_OFFSETS'));
        assert.ok(row.blockers.includes('COPYRIGHT_DECISION_REQUIRED'));
        assert.ok(row.blockers.includes('SCHEMA_CHANGE_REQUIRED'));
        assert.equal(row.reconstruction.independentlyReconstructed, false);
        assert.equal(row.dependents.length, 1);
        assert.ok(row.engineeringDependents.some(d => d.kind === 'HASH_PIN_LITERAL'));
        assert.ok(row.engineeringDependents.some(d => d.kind === 'HASH_PIN_BINDING'));
        assert.equal(row.transformationAuthorized, false);
        assert.equal(row.publicReleaseAuthorized, false);
        assert.equal(p.summary.readyForProposal, 0);
        assert.ok(!JSON.stringify(p).includes('SYNTHETIC evidence'));
        for (const strategy of STRATEGIES) assert.equal(buildCitationPlan({ repoRoot: r.root, strategy }).rows[0].proposedStrategy, strategy);
    } finally { r.cleanup(); }
});

test('ambiguous source positions, source absence and local override claims remain blockers', () => {
    const r = fixture();
    try {
        r.row.sourceLocator.exactMatchesInSource = 2; r.save();
        const cfgPath = path.join(r.root, 'scripts/research/research-ci.config.json');
        const cfg = JSON.parse(fs.readFileSync(cfgPath));
        cfg.frozenOverrides = { [r.file]: { sha256: r.row.sha256, authorizedBy: 'self-declared owner', reason: 'synthetic override label only' } };
        fs.writeFileSync(cfgPath, JSON.stringify(cfg));
        const p = buildCitationPlan({ repoRoot: r.root });
        assert.equal(p.rows[0].readiness, 'AMBIGUOUS_LOCATOR');
        assert.equal(p.rows[0].frozen.overrideDeclared, true);
        assert.equal(p.rows[0].frozen.overrideAuthorizedByPlanner, false);
        assert.equal(p.rows[0].sourceVerified, false); // A matching SHA is not authentication.
        r.row.sourceLocator = null; r.save();
        assert.equal(buildCitationPlan({ repoRoot: r.root }).rows[0].reconstruction.locatorIsLeadOnly, true);
    } finally { r.cleanup(); }
});

test('projection input changes are identified without changing production trust', () => {
    const r = fixture();
    try {
        const indexPath = path.join(r.root, 'docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json');
        const index = JSON.parse(fs.readFileSync(indexPath));
        index.recordFiles.push(r.file); fs.writeFileSync(indexPath, JSON.stringify(index));
        const p = buildCitationPlan({ repoRoot: r.root });
        assert.equal(p.rows[0].readiness, 'PROJECTION_TRUST_BLOCKED');
        assert.equal(p.summary.projectionInputFiles, 1);
    } finally { r.cleanup(); }
});

test('duplicate groups retain exact hashes separately from normalized-core matches', () => {
    const r = fixture();
    try {
        const second = structuredClone(r.row); second.loc = '$.repeated'; second.line = 3;
        second.id = 'QR-' + sha(`${r.file}|${second.loc}|0|${second.range[1]}|T1`).slice(0, 12);
        r.inventory.occurrences.push(second); r.inventory.totals.occurrences++;
        r.inventory.byFile[r.file].occurrences++;
        r.row.duplicates = { sameTextElsewhere: 1, inOtherFiles: 0, otherIds: [second.id] };
        second.duplicates = { sameTextElsewhere: 1, inOtherFiles: 0, otherIds: [r.row.id] }; r.save();
        const p = buildCitationPlan({ repoRoot: r.root });
        assert.ok(p.rows.every(row => row.proposedStrategy === 'canonical_reference'));
        assert.ok(p.rows.every(row => row.exactDuplicateIds.length === 1 && row.canonicalEvidenceReference === null));
    } finally { r.cleanup(); }
});

const mutations = [
    ['duplicate quotation IDs', r => r.inventory.occurrences.push(structuredClone(r.row))],
    ['invalid source', r => { r.row.source = '__proto__'; }],
    ['unexpected root field', r => { r.inventory.trust = 'base_anchored'; }],
    ['unexpected occurrence field', r => { r.row.authenticated = true; }],
    ['unexpected locator field', r => { r.row.sourceLocator.authenticated = true; }],
    ['stale JSON path', r => { r.row.loc = '$.missing'; r.row.id = 'QR-' + sha(`${r.file}|${r.row.loc}|0|${r.row.range[1]}|T1`).slice(0, 12); }],
    ['stale range', r => { r.row.range[1]++; }],
    ['stale quotation hash', r => { r.row.sha256 = 'f'.repeat(64); }],
    ['stale file hash', r => { r.inventory.byFile[r.file].fileSha256Lf = 'f'.repeat(64); }],
    ['invalid dependent', r => { r.row.dependents = []; }],
    ['unsafe file path', r => { r.inventory.byFile['docs/knowledge/research/../../../outside.json'] = r.inventory.byFile[r.file]; }],
    ['inconsistent source locator', r => { r.row.sourceLocator.contiguousInSource = false; }],
    ['unexpected duplicate field', r => { r.row.duplicates.trust = true; }],
    ['fake source text hash', r => { r.inventory.sources.T1.sha256 = 'f'.repeat(64); }]
];
for (const [name, mutate] of mutations) test(`reject ${name}`, () => {
    const r = fixture();
    try { mutate(r); r.save(); assert.throws(() => buildCitationPlan({ repoRoot: r.root })); }
    finally { r.cleanup(); }
});
test('missing files, unsupported strategies, inventory traversal and external symlinks fail closed', () => {
    const r = fixture();
    try {
        assert.throws(() => buildCitationPlan({ repoRoot: r.root, strategy: 'delete' }));
        assert.throws(() => buildCitationPlan({ repoRoot: r.root, inventoryPath: '../outside.json' }));
        assert.throws(() => buildCitationPlan({ repoRoot: r.root, source: 'UNKNOWN' }));
        fs.unlinkSync(path.join(r.root, r.file));
        assert.throws(() => buildCitationPlan({ repoRoot: r.root }));
        if (process.platform !== 'win32') {
            fs.symlinkSync(path.join(r.root, 'scripts/research/research-ci.config.json'), path.join(r.root, r.file));
            assert.throws(() => buildCitationPlan({ repoRoot: r.root }));
        }
        assert.ok(fs.existsSync(path.join(r.root, INVENTORY)));
    } finally { r.cleanup(); }
});
