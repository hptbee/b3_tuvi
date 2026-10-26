import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadP2EncodingInputs, compileP2Placement, validateP2EncodedUnit, buildP2Staging } from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { prepareV3Unit } from '../src/knowledge/semantics/interpretationV3/applicability.js';
const root = fileURLToPath(new URL('../../', import.meta.url));
const { packet, ...base } = loadP2EncodingInputs(root);
const rawBy = id => packet.units.find(u => u.unitId === id);
const raw = rawBy('P2:pha_quan:phu_the:2');
const ctx = r => ({ ...base, raw: r });

test('all119 research rows accounted:65 staged/15 archived blockers/39 existing links; zero execution grants', () => {
    const report = buildP2Staging(root);
    assert.equal(report.executionStatus, 'STAGED_NOT_EXECUTABLE');
    assert.equal(report.records.length, 80); assert.equal(report.specsLinks.length, 39);
    const staged = report.records.filter(r => r.valid), blocked = report.records.filter(r => !r.valid);
    assert.equal(staged.length, 65); assert.equal(blocked.length, 15);
    assert.equal(blocked.filter(r => r.errors[0].code === 'SECTION_ANCHOR_NOT_DEFINED').length, 13);
    assert.equal(blocked.filter(r => r.errors[0].code === 'RB607_RESEARCH_BLOCKED').length, 2);
    for (const row of report.records) assert.deepEqual(row.sourceArchive, rawBy(row.unitId));
    for (const row of staged) {
        assert.equal(validateP2EncodedUnit(row.unit, ctx(row.sourceArchive)).valid, true);
        assert.equal(row.unit.status.editorialRelease.state, 'WITHHELD');
        assert.equal(prepareV3Unit(row.unit, {}).valid, false, '/3 staging cannot enter /2 executor');
    }
    assert.deepEqual(report.witnesses, { total: 78, byKind: { SYNTHETIC_MUTATION: 72, ENGINE_CAST: 6 }, status: 'NOT_EXECUTED_BY_STAGING' });
});

test('literal clause, polarity, natal layer and full archive retained; hashes use span convention', () => {
    const result = compileP2Placement(ctx(raw)); assert.equal(result.valid, true);
    assert.equal(result.unit.statement.clause, '武曲同克三');
    assert.equal(result.unit.statement.valence, 'UNFAVOURABLE');
    assert.equal(result.unit.statement.timing, 'UNSPECIFIED');
    assert.equal(result.unit.calculationLayer, 'NATAL');
    assert.deepEqual(result.unit.binding.school, null);
    assert.equal(result.unit.binding.sources[0].locator.hashMethod, 'LF_SPAN_SHA256');
    assert.equal(result.unit.binding.sources[0].locator.hash, raw.locator.lfLineSha256);
    assert.deepEqual(result.sourceArchive.alternatives, raw.alternatives);
    assert.equal(result.unit.provenance.alternativePlanStatus, 'NOT_IMPLEMENTED');
    const period = compileP2Placement(ctx(rawBy('P2:tham_lang:phuc_duc:3')));
    assert.equal(period.unit.statement.timing, 'PERIOD_BOUND');
    for (const role of ['CHILDREN', 'PARENTS']) {
        const r = packet.units.find(u => u.source !== 'SPECS' && u.starId && u.encodeStatus !== 'BLOCKED_RESEARCH' && u.kinRole === role);
        assert.equal(compileP2Placement(ctx(r)).unit.statement.kinRole, role);
    }
});

test('all65 encodings preserve each raw node origin, direct conventions and inherited conventions exactly (C002)', () => {
    const eligible = packet.units.filter(unit => unit.source !== 'SPECS' && unit.starId && unit.encodeStatus !== 'BLOCKED_RESEARCH');
    assert.equal(eligible.length, 65);
    const known = new Set([...base.p1Conventions.conventions, ...base.p2Conventions.conventions].map(c => c.id));
    let nodes = 0, inherited = 0;
    for (const source of eligible) {
        const result = compileP2Placement(ctx(source)); assert.equal(result.valid, true);
        let visited = 0;
        function walk(node, side, path = '$') {
            if (!node) return;
            const records = source.nodes.filter(record => record.side === side && record.path === path);
            assert.equal(records.length, 1, `${source.unitId}/${side}/${path}`);
            const record = records[0];
            assert.equal(node.op, record.op); assert.equal(node.origin, record.origin);
            assert.deepEqual(node.originRef, { unit: source.unitId, side, path });
            assert.deepEqual(node.conventions, record.conventions);
            assert.deepEqual(node.withinConventions, record.withinConventions ?? []);
            assert.ok([...node.conventions, ...node.withinConventions].every(id => known.has(id)));
            visited++; nodes++; if (record.withinConventions?.length) inherited++;
            node.items?.forEach((child, i) => walk(child, side, `${path}.items[${i}]`));
            if (node.item) walk(node.item, side, `${path}.item`);
        }
        walk(result.unit.condition, 'condition'); walk(result.unit.exclusion, 'exclusion');
        assert.equal(visited, source.nodes.length);
    }
    assert.equal(nodes, 446); assert.equal(inherited, 230);
    const source = rawBy('P2:pha_quan:phu_the:1');
    const compiled = compileP2Placement(ctx(source));
    const row = compiled.unit.condition.items[1].items[1];
    assert.equal(row.origin, 'PROJECT_CONVENTION'); assert.deepEqual(row.conventions, []);
    assert.deepEqual(row.withinConventions, ['SCOPE-1']);
    const changed = structuredClone(compiled.unit); changed.condition.items[1].items[1].withinConventions = [];
    assert.equal(validateP2EncodedUnit(changed, ctx(source)).valid, false);
    changed.condition.items[1].items[1].withinConventions = ['UNKNOWN'];
    assert.equal(validateP2EncodedUnit(changed, ctx(source)).valid, false);
});

test('C001 four original transformed-star operands have separately pinned unknown dependencies, no guessed carrier', () => {
    const expected = [
        ['P2:thai_duong:tat_ach:3', 'condition', '$.items[2].items[0]'],
        ['P2S:ta_phu:tai_bach:1', 'exclusion', '$.items[0].items[6]'],
        ['P2S:ta_phu:tai_bach:3', 'exclusion', '$.items[0].items[6]'],
        ['P2S:ta_phu:tai_bach:2', 'condition', '$.items[1].items[0].items[6]'],
    ];
    const all = buildP2Staging(root).records.filter(r => r.valid).flatMap(r => r.dependencies);
    assert.deepEqual(all.filter(d => d.alternativeOrdinal === null).map(d => [d.unitId, d.side, d.path]).sort(), expected.sort());
    assert.ok(all.some(d => d.alternativeOrdinal !== null), 'counterfactual operands also inspected');
    for (const d of all) {
        assert.equal(d.carrier, null); assert.equal(d.blocker, 'TU_HOA_BINDING_UNRESOLVED');
        assert.equal(d.schoolBindingStatus, 'UNSPECIFIED_IN_PACKET');
        assert.ok(d.identities.every(id => ['hoa_loc','hoa_quyen','hoa_khoa','hoa_ky'].includes(id)));
    }
    const ordinary = compileP2Placement(ctx(rawBy('P2:liem_trinh:phuc_duc:2')));
    assert.equal(ordinary.dependencies.some(d => d.identities.includes('hoa_tinh')), false);
    assert.equal(Object.isFrozen(ordinary.sourceArchive.alternatives), true);
});

test('source integrity binds the complete LF-normalized witness, including uncited lines and terminal LF (C003)', () => {
    const original = compileP2Placement(ctx(raw)); assert.equal(original.valid, true);
    const lines = base.sourceText.replace(/\r\n/g, '\n').split('\n');
    lines[0] += 'UNREFERENCED_TEXT_MUTATION';
    const changed = { ...ctx(raw), sourceText: lines.join('\n') };
    assert.equal(changed.sourceText.split('\n')[raw.locator.line - 1], base.sourceText.replace(/\r\n/g, '\n').split('\n')[raw.locator.line - 1]);
    const rejected = compileP2Placement(changed);
    assert.equal(rejected.valid, false); assert.equal(rejected.errors[0].code, 'SOURCE_INTEGRITY_FAILURE');
    assert.equal(validateP2EncodedUnit(original.unit, changed).valid, false);
    const lf = base.sourceText.replace(/\r\n/g, '\n');
    const crlf = { ...ctx(raw), sourceText: lf.replace(/\n/g, '\r\n') };
    assert.equal(compileP2Placement(crlf).valid, true);
    assert.equal(validateP2EncodedUnit(original.unit, crlf).valid, true);
    const changedTerminal = { ...ctx(raw), sourceText: lf.endsWith('\n') ? lf.slice(0, -1) : lf + '\n' };
    assert.equal(compileP2Placement(changedTerminal).valid, false, 'terminal LF is part of the pinned whole-file hash');
});

test('schema/publication/source/node/provenance mutations fail closed against literal pinned records', () => {
    const original = compileP2Placement(ctx(raw));
    for (const mutate of [
        u => { u.condition.origin = 'INVENTED'; }, u => { delete u.condition.evidence; },
        u => { u.condition.items[1].starIds = ['pha_quan']; },
        u => { u.binding.school = { schoolId: 'runtime', schoolStatus: 'CALCULATING' }; },
        u => { u.binding.sources[0].locator.hashMethod = 'LF_LINE_SHA256'; },
        u => { u.statement.clause = 'invented'; }, u => { u.statement.valence = 'FAVOURABLE'; },
        u => { u.statement.timing = 'IMMEDIATE'; }, u => { u.status.editorialRelease.state = 'RELEASED'; },
        u => { u.executionStatus = 'EXECUTABLE'; }, u => { u.score = 5; },
        u => { u.provenance.dependencyDigest = '0'.repeat(64); },
    ]) {
        const changed = structuredClone(original.unit); mutate(changed);
        assert.equal(validateP2EncodedUnit(changed, ctx(raw)).valid, false);
    }
    for (const mutate of [
        c => { c.raw.nodes.pop(); }, c => { c.raw.blockers = []; c.raw.clause += 'x'; },
        c => { c.source.editionId = 'fake'; }, c => { c.sourceText = 'wrong'; },
        c => { c.p2Conventions.conventions[0].chosen = 'invented'; },
    ]) {
        const c = structuredClone(ctx(raw)); mutate(c);
        assert.equal(compileP2Placement(c).valid, false);
    }
});

test('hostile plain-data boundaries reject getters/proxies without callbacks; deterministic immutable output', () => {
    let calls = 0; const trap = () => { calls++; throw Error('must not run'); };
    const getter = Object.defineProperty({}, 'raw', { get: trap, enumerable: true });
    const proxy = new Proxy(ctx(raw), { get: trap, ownKeys: trap, getPrototypeOf: trap });
    for (const c of [getter, proxy, null, [], { raw: 'x' }]) assert.equal(compileP2Placement(c).valid, false);
    assert.equal(validateP2EncodedUnit(new Proxy({}, { get: trap }), ctx(raw)).valid, false);
    assert.equal(calls, 0);
    const a = compileP2Placement(ctx(raw)), b = compileP2Placement(ctx(raw));
    assert.deepEqual(a, b); assert.equal(Object.isFrozen(a.unit.condition.items), true);
});

test('aggregate text is bounded before registry hashing or schema work, counting repeated values and keys (C004)', () => {
    const shared = 'x'.repeat(1 << 20);
    const oversized = { ...raw, extra: Array(8).fill(shared) };
    const rejected = compileP2Placement(ctx(oversized));
    assert.equal(rejected.valid, false); assert.equal(rejected.errors[0].code, 'AGGREGATE_TEXT_LIMIT');
    const underBudget = compileP2Placement(ctx({ ...raw, extra: Array(2).fill(shared) }));
    assert.equal(underBudget.errors[0].code, 'P2_REGISTRY_MISMATCH', 'bounded but changed research still fails its pin, not the aggregate limit');
    const repeatedKeyObject = { [shared]: null };
    const keyBudget = compileP2Placement(ctx({ ...raw, extra: Array(5).fill(repeatedKeyObject) }));
    assert.equal(keyBudget.errors[0].code, 'AGGREGATE_TEXT_LIMIT', 'keys count on every occurrence too');
    const valid = compileP2Placement(ctx(raw)); assert.equal(valid.valid, true);
    const unit = { ...valid.unit, extra: Array(8).fill(shared) };
    const outputBudget = validateP2EncodedUnit(unit, ctx(raw));
    assert.equal(outputBudget.valid, false); assert.equal(outputBudget.errors[0].code, 'AGGREGATE_TEXT_LIMIT');
});
