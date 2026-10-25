import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { loadMigrationInputs, buildMigration, validateMigration, digest, MIGRATION_INPUTS } from '../src/knowledge/semantics/interpretationV3/migration.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const inputs = loadMigrationInputs(root);
const output = buildMigration(inputs);
const copy = value => JSON.parse(JSON.stringify(value));

test('offline inventory accounts for all 348 original records without manufacturing 348 executable units', () => {
    assert.deepEqual(output.report.counts.byFamily, { contextual: 242, duplicate: 3, claim: 14, 'star-library-v2': 14, 'supporting-stars-v1': 12, formation: 63 });
    assert.equal(output.archives.length, 348);
    assert.equal(output.units.length, 0, 'No adapter is a blocker, never an implicit successful IU conversion');
    assert.equal(new Set(output.report.rows.map(r => r.sourceId)).size, 348);
    assert.equal(output.report.rows.filter(r => r.disposition === 'DUPLICATE_PROVENANCE').length, 3);
    assert.equal(output.report.rows.filter(r => r.disposition === 'BLOCKED_SOURCE_OR_DOMAIN').length, 345);
});

test('entire original documents and every source field remain unchanged and recoverable', () => {
    assert.deepEqual(output.sourceDocuments, inputs.documents);
    for (const archive of output.archives) {
        assert.equal(digest(archive.sourceRecord), archive.sourceDigest);
        assert.deepEqual(archive.registerRow, inputs.documents.register.rows.find(row => row.unit === archive.sourceId));
    }
    for (const [name, path] of Object.entries(MIGRATION_INPUTS)) assert.deepEqual(output.sourceDocuments[name], JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')));
    assert.equal(validateMigration(output, inputs).valid, true);
});

test('migration is byte reproducible and does not mutate inputs', () => {
    const before = JSON.stringify(inputs);
    assert.equal(JSON.stringify(buildMigration(inputs)), JSON.stringify(output));
    assert.equal(JSON.stringify(inputs), before);
    assert.equal(JSON.stringify(buildMigration(loadMigrationInputs(root))), JSON.stringify(output));
});

test('every contextual condition and exclusion preserves precedence, operands, palace identity and unresolved data exactly', () => {
    for (const candidate of inputs.documents.specs.candidates) {
        const row = output.report.rows.find(row => row.sourceId === candidate.id);
        assert.deepEqual(row.mapped.condition, candidate.condition);
        assert.deepEqual(row.mapped.exclusion, candidate.exclusion);
        assert.equal(row.mapped.anchors.functionPalaceId, candidate.palaceRole);
        assert.equal(row.mapped.anchors.host, candidate.starId);
        assert.deepEqual(row.mapped.reviewedOrigins, inputs.documents.nodeOrigins.units.find(unit => unit.unit === candidate.id));
    }
    assert.equal(output.report.rows.filter(row => row.mapped).reduce((n, row) => n + row.mapped.reviewedOrigins.nodes.length, 0), 4690);
});

test('reviewed source spans and complete source files are hash checked without implying authentication', () => {
    assert.equal(output.report.sourceAudit.checkedEvidenceRecords, 804);
    assert.equal(output.report.sourceAudit.checkedSourceFiles, 6);
    const bad = copy(inputs);
    bad.materials[0].text += '\nmutation';
    assert.throws(() => buildMigration(bad), /SOURCE_HASH_MISMATCH/);
    const wrongSpan = copy(inputs);
    Object.values(wrongSpan.documents.nodeOrigins.units[0].evidence)[0].lfSha256 = '0'.repeat(64);
    assert.throws(() => buildMigration(wrongSpan), /SOURCE_HASH_MISMATCH/);
});

test('unknown domains, missing source mappings, duplicate rows and broken anchors fail closed', () => {
    for (const [mutate, error] of [
        [i => { i.documents.specs.candidates[0].statement.domain = 'GUESSED_DOMAIN'; }, /UNKNOWN_OR_MISMATCHED_DOMAIN/],
        [i => { i.documents.specs.candidates[0].id = 'missing'; }, /MISSING_OR_DUPLICATE_SOURCE_MAPPING/],
        [i => { i.documents.register.rows[1] = i.documents.register.rows[0]; }, /MISSING_OR_DUPLICATE_SOURCE_MAPPING/],
        [i => { i.documents.register.rows[0].anchors.functionPalaceId = 'quan_loc'; }, /ANCHOR_MAPPING_MISMATCH/],
        [i => { i.documents.nodeOrigins.units.shift(); }, /MISSING_NODE_MAPPING/],
    ]) {
        const bad = copy(inputs); mutate(bad); assert.throws(() => buildMigration(bad), error);
    }
});

test('archived confidence, governs, disputes, historical releases and relation registries are never remapped into guessed strength or occupancy', () => {
    assert.deepEqual(output.sourceDocuments.relations, inputs.documents.relations);
    assert.deepEqual(output.sourceDocuments.conventions, inputs.documents.conventions);
    assert.deepEqual(output.report.cellDisputes, inputs.documents.relations.cellDisputes);
    assert.equal(output.report.relationCount, 170);
    assert.ok(output.report.externalRelationEndpoints.length > 0);
    for (const row of output.report.rows.filter(row => row.family.includes('stars') || row.family === 'star-library-v2')) {
        assert.equal(row.mapped, null);
        assert.equal(row.outputId, null);
    }
    assert.ok(!JSON.stringify(output.report.rows.map(r => r.mapped)).includes('"sourceStrength"'));
});

test('information loss, output status promotion, invented output fields and missing archives are rejected by independent regeneration', () => {
    for (const mutate of [
        o => { delete o.archives[0].sourceRecord.scope; },
        o => { o.archives.pop(); },
        o => { o.report.rows[0].disposition = 'MIGRATED_VALIDATED'; },
        o => { o.units.push({ unitId: 'fake', status: { editorialRelease: { state: 'RELEASED' } } }); },
        o => { o.sourceDocuments.relations.relations[0].peerEffect = 'NONE'; },
    ]) {
        const bad = copy(output); mutate(bad); assert.equal(validateMigration(bad, inputs).valid, false);
    }
});

test('a supplied adapter cannot promote releases, bypass validation or create ambiguous executable identities', () => {
    const fake = state => (row => ({ unit: { unitId: row.unit, status: { editorialRelease: { state } } }, validation: { valid: true, errors: [] }, blockers: [], unresolvedFields: [] }));
    assert.throws(() => buildMigration(inputs, { compileUnit: fake('RELEASED') }), /STATUS_PROMOTION/);
    assert.throws(() => buildMigration(inputs, { compileUnit: row => ({ ...fake('WITHHELD')(row), validation: { valid: false, errors: [] } }) }), /OUTPUT_VALIDATION_FAILED/);
    assert.throws(() => buildMigration(inputs, { compileUnit: row => ({ ...fake('WITHHELD')(row), unit: { unitId: 'invented', status: { editorialRelease: { state: 'WITHHELD' } } } }) }), /OUTPUT_IDENTITY_MISMATCH/);
});
