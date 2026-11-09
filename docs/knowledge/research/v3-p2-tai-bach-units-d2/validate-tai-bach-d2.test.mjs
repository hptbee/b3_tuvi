// node:test for the Tài Bạch d2 packet: exact regeneration, verbatim clauses, node mapping, decision gate and tamper rejection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build } from './build-units.mjs';
import { loadSource } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS } from './units.src.mjs';
import { palacePendingDecisions } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');

test('committed packet regenerates exactly and the validator passes', () => {
    assert.equal(readFileSync(here('tai-bach-units-d2.json'), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(build(), null, 2) + '\n');
    assert.match(execFileSync(process.execPath, [here('validate-tai-bach-d2.mjs')], { encoding: 'utf8' }), /OK/);
});
test('every clause is verbatim and whole in J2:648', () => {
    const lines = loadSource(ROOT);
    assert.deepEqual(UNITS.map(u => [u.id, u.line, u.clause]), [['P2:thien_tuong:tai_bach:2', 648, '天相富足'], ['P2:thien_tuong:tai_bach:3', 648, '紫微同財氣橫進']]);
    for (const u of UNITS) assert.equal(lines[u.line - 1].split(u.clause).length, 2, u.id);
});
test('decision gate: READY_PENDING_DECISION with exactly L-10 and P2-HAO, accepted by palacePendingDecisions', () => {
    for (const u of build().units) {
        assert.equal(u.encodeStatus, 'READY_PENDING_DECISION');
        assert.deepEqual(u.blockers, ['MDC-D3/1#L-10', 'MDC-P2SETS/1#P2-HAO']);
        assert.deepEqual(palacePendingDecisions(u), u.blockers);
    }
});
test('one provenance record per node; decided members are explicit predicates; the adverse tail is whole', () => {
    for (const u of build().units) {
        const paths = u.nodes.map(n => `${n.side}:${n.path}`); assert.equal(new Set(paths).size, paths.length, u.unitId);
        const [sat, hao, ky] = u.exclusion.items[0].items;
        assert.deepEqual(sat.items.map(n => n.starId), ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']);
        assert.deepEqual(hao, { op: 'or', items: [{ op: 'star_present', target: 'tai_bach', starId: 'dai_hao' }, { op: 'star_present', target: 'tai_bach', starId: 'tieu_hao' }] });
        assert.deepEqual(ky, { op: 'star_present', target: 'tai_bach', starId: 'hoa_ky' });
        assert.ok(u.nodes.some(n => n.path === '$.items[0].items[2]' && n.conventions.includes('SCH.TU_HOA')));
        if (u.cohostStarId) assert.deepEqual(u.condition.items[1].starIds, [u.starId, u.cohostStarId]);
        else assert.ok(JSON.stringify(u.condition).includes('"op":"host_stars"'), u.unitId);
    }
});
test('a clause absent from its line is rejected', () => {
    const saved = UNITS[0].clause; UNITS[0].clause = '天相不存在';
    try { assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/); } finally { UNITS[0].clause = saved; }
});
