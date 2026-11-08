// node:test for the Phu Thê batch-2 packet: exact regeneration, verbatim clauses, node mapping and tamper rejection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build } from './build-units.mjs';
import { loadSource } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');

test('committed packet regenerates exactly and the validator passes', () => {
    assert.equal(readFileSync(here('phu-the-units-2.json'), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(build(), null, 2) + '\n');
    assert.match(execFileSync(process.execPath, [here('validate-phu-the-2.mjs')], { encoding: 'utf8' }), /OK/);
});
test('every clause is verbatim and whole in its J2 line', () => {
    const lines = loadSource(ROOT);
    assert.deepEqual(UNITS.map(u => [u.id, u.line, u.clause]), [['P2:tu_vi:phu_the:1', 577, '紫微晚聘諧老性剛'], ['P2:cu_mon:phu_the:1', 587, '巨門宜年長定克欠和'], ['P2:thien_tuong:phu_the:1', 588, '天相貌美賢淑夫宜年長，親上成親']]);
    for (const u of UNITS) assert.equal(lines[u.line - 1].split(u.clause).length, 2, u.id);
});
test('every tree node has one provenance record; every alternative binds one convention node; Tử Vi keeps Không / Kiếp out of the exclusion list', () => {
    for (const u of build().units) {
        const paths = u.nodes.map(n => `${n.side}:${n.path}`); assert.equal(new Set(paths).size, paths.length, u.unitId);
        assert.ok(u.alternatives.every(a => u.conventions.filter(c => c.id === a.convention && c.path === a.path).length === 1), u.unitId);
    }
    const tv = build().units[0];
    assert.deepEqual(tv.exclusion.items[0].items.map(n => n.starId), ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh']);
});
test('a clause absent from its line is rejected', () => {
    const saved = UNITS[0].clause; UNITS[0].clause = '紫微不存在';
    try { assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/); } finally { UNITS[0].clause = saved; }
});
