// node:test for the Điền Trạch decision-gated batch D2: exact regeneration, verbatim clauses, decision gate, node mapping and tamper rejection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build, closeBlockers } from './build-units.mjs';
import { loadSource } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, BLOCKERS } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');

test('committed packet regenerates exactly and the validator passes', () => {
    assert.equal(readFileSync(here('dien-trach-units.json'), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(build(), null, 2) + '\n');
    assert.match(execFileSync(process.execPath, [here('validate-dien-trach.mjs')], { encoding: 'utf8' }), /OK/);
});
test('every clause is verbatim and whole in its J2 line; both end tails are in their lines', () => {
    const lines = loadSource(ROOT);
    assert.deepEqual(UNITS.map(u => [u.id, u.line, u.clause]), [['P2:pha_quan:dien_trach:1', 779, '破軍在子午宮守祖業榮昌，但見有進退'], ['P2:thien_dong:dien_trach:1', 771, '天同先少後多，自置甚旺']]);
    for (const u of UNITS) assert.equal(lines[u.line - 1].split(u.clause).length, 2, u.id);
    assert.ok(lines[778].includes('耗忌全無') && lines[778].includes('加羊陀火鈴退祖田少'));
    assert.ok(lines[770].includes('加羊陀火鈴空忌全無'));
});
test('decision gate: READY_PENDING_DECISION with exact sorted blockers; closure adds KIAN for JI and SISHA for SHA; unknown keys rejected', () => {
    for (const u of build().units) { assert.equal(u.encodeStatus, 'READY_PENDING_DECISION'); assert.deepEqual(u.blockers, [...BLOCKERS[u.unitId]].sort()); }
    assert.deepEqual(closeBlockers(['MDC-P2SETS/1#P2-JI']), ['MDC-P2SETS/1#P2-JI', 'MDC-P2SETS/1#P2-KIAN']);
    assert.deepEqual(closeBlockers(['MDC-P2SETS/1#P2-SHA']), ['MDC-P2SETS/1#P2-SHA', 'MDC-P2SETS/1#P2-SISHA']);
    assert.throws(() => closeBlockers(['MDC-P2SETS/1#P2-GUI']), /NOT_REACHABLE/);
});
test('one provenance record per node; every alternative binds one convention node; HAO-B recorded for Phá Quân', () => {
    for (const u of build().units) {
        const paths = u.nodes.map(n => `${n.side}:${n.path}`); assert.equal(new Set(paths).size, paths.length, u.unitId);
        assert.ok(u.alternatives.every(a => u.conventions.filter(c => c.id === a.convention && c.path === a.path).length === 1), u.unitId);
    }
    const pq = build().units.find(u => u.unitId === 'P2:pha_quan:dien_trach:1');
    const haoB = pq.alternatives.find(a => a.alternative.startsWith('HAO-B'));
    assert.ok(haoB && JSON.stringify(haoB.exclusion).includes('dai_hao') && !JSON.stringify(haoB.exclusion).includes('tieu_hao'));
});
test('a clause absent from its line is rejected', () => {
    const saved = UNITS[0].clause; UNITS[0].clause = '破軍不存在';
    try { assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/); } finally { UNITS[0].clause = saved; }
});
