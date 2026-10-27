import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareTemporalClauseDefinition, validateTemporalClauseDefinition } from '../src/knowledge/semantics/interpretationV3/temporalClauseContract.js';

test('source-bound clause definitions retain the narrow claims and complete trees', () => {
    const t01 = prepareTemporalClauseDefinition('P7-T01');
    assert.equal(t01.statement.valence, 'MIXED');
    assert.equal(t01.statement.claimKind, 'EMPHASIS_ONLY');
    assert.equal(t01.condition.op, 'same_branch');
    assert.equal(t01.condition.left.kind, 'PERIOD_POINTER_BRANCH');
    assert.equal(t01.condition.right.kind, 'NATAL_MENH_BRANCH');
    assert.equal(t01.exclusion.op, 'none_stated');
    const t05 = prepareTemporalClauseDefinition('P7-T05');
    assert.equal(t05.statement.valence, 'NEUTRAL');
    assert.equal(t05.statement.claimKind, 'MOVEMENT_DOMAIN_ONLY');
    assert.deepEqual(t05.condition.items.map(n => n.op), ['annual_star_at', 'function_mapping']);
    assert.equal(t05.condition.items[0].star.kind, 'ANNUAL_STAR_BRANCH');
    assert.equal(t05.condition.items[0].star.placementDriver, 'VIEWING_YEAR_BRANCH');
    assert.equal(t05.condition.items[1].origin, 'PROJECT_CONVENTION');
    assert.deepEqual(t05.counterfactuals.map(c => [c.alternative, c.alternativeMissing, c.neutralizedTruth]), [['NEUTRALIZE', true, 'MATCH']]);
    for (const clause of [t01, t05]) {
        assert.equal(validateTemporalClauseDefinition(clause).valid, true);
        assert.equal(clause.executionAuthorization, 'NONE');
        assert.equal(clause.interpretation, null);
        assert.equal(clause.publicRelease, 'WITHHELD');
        assert.equal(clause.method, 'NONE');
    }
});

test('mutated source, origins, operands, polarities and gates cannot pass rederivation', () => {
    const original = prepareTemporalClauseDefinition('P7-T01');
    for (const edit of [x => x.statement.valence = 'FAVOURABLE', x => x.condition.origin = 'PROJECT_CONVENTION',
        x => x.condition.right.kind = 'NATAL_SELECTED_BRANCH', x => x.condition.evidence = [],
        x => x.sourcePins[Object.keys(x.sourcePins)[0]] = '0'.repeat(64), x => x.publicRelease = 'RELEASED',
        x => x.interpretation = {}, x => x.condition.left.contextId = 'forged']) {
        const copy = structuredClone(original); edit(copy); assert.equal(validateTemporalClauseDefinition(copy).valid, false);
    }
    const annual = prepareTemporalClauseDefinition('P7-T05');
    for (const edit of [x => x.condition.items[1].origin = 'SOURCE_STATED',
        x => x.counterfactuals[0].neutralizedTruth = 'NO_MATCH',
        x => x.counterfactuals[0].alternativeMissing = false,
        x => x.condition.items[0].star.originLayer = 'NATAL',
        x => x.condition.items[0].star.placementDriver = 'BIRTH_YEAR_BRANCH',
        x => x.condition.items[0].star.starId = 'thien_ma']) {
        const copy = structuredClone(annual); edit(copy); assert.equal(validateTemporalClauseDefinition(copy).valid, false);
    }
    assert.equal(validateTemporalClauseDefinition(new Proxy({}, {})).valid, false);
    assert.throws(() => prepareTemporalClauseDefinition('P7-T02'), /UNSUPPORTED/);
});

test('selected source spans are rechecked for mutation and removal on every preparation', async () => {
    const { mkdtempSync, mkdirSync, readFileSync, writeFileSync, unlinkSync, rmSync } = await import('node:fs');
    const { tmpdir } = await import('node:os');
    const { join, dirname } = await import('node:path');
    const { fileURLToPath, pathToFileURL } = await import('node:url');
    const root = fileURLToPath(new URL('../../', import.meta.url));
    const tmp = mkdtempSync(join(tmpdir(), 'b3-clause-source-'));
    try {
        const modulePath = 'backend/src/knowledge/semantics/interpretationV3/temporalClauseContract.js';
        const originalUrl = pathToFileURL(join(root, modulePath));
        mkdirSync(dirname(join(tmp, modulePath)), { recursive: true });
        writeFileSync(join(tmp, 'package.json'), '{"type":"module"}');
        const source = readFileSync(originalUrl, 'utf8').replace("from '../plainSnapshot.js'", `from '${new URL('../plainSnapshot.js', originalUrl).href}'`);
        writeFileSync(join(tmp, modulePath), source);
        const isolated = await import(pathToFileURL(join(tmp, modulePath)).href);
        const clause = prepareTemporalClauseDefinition('P7-T01');
        const paths = Object.keys(clause.sourcePins);
        const records = JSON.parse(readFileSync(join(root, 'docs/knowledge/research/v3-p7-temporal-domain/sources.authored.json')));
        paths.push(...records.filter(r => ['Q-TAISUI', 'W1-TAISUI', 'T1-ANNUAL'].includes(r.id)).map(r => r.path));
        for (const path of paths) { mkdirSync(dirname(join(tmp, path)), { recursive: true }); writeFileSync(join(tmp, path), readFileSync(join(root, path))); }
        for (const [id, candidate] of [['Q-TAISUI', 'P7-T01'], ['W1-TAISUI', 'P7-T01'], ['T1-ANNUAL', 'P7-T05']]) {
            const record = records.find(r => r.id === id), path = join(tmp, record.path), original = readFileSync(path, 'utf8');
            assert.equal(isolated.validateTemporalClauseDefinition(isolated.prepareTemporalClauseDefinition(candidate)).valid, true);
            const lines = original.split('\n'); lines[record.startLine - 1] += ' altered'; writeFileSync(path, lines.join('\n'));
            assert.throws(() => isolated.prepareTemporalClauseDefinition(candidate), /TEMPORAL_SOURCE_PIN_MISMATCH/);
            unlinkSync(path); assert.throws(() => isolated.prepareTemporalClauseDefinition(candidate));
            writeFileSync(path, original);
        }
    } finally { rmSync(tmp, { recursive: true, force: true }); }
});
