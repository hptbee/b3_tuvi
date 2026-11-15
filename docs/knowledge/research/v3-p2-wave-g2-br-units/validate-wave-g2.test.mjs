// node:test for the wave-G2 packets: exact regeneration and validator pass, verbatim clauses, the MDC-P2BR/1 gate (no brightness leaf is
// decided while the contract is unadopted), the open readings Q-G2-KQ / Q-G2-ORDER stay UNRESOLVED with their alternatives, the
// pre-registration bundles keep null digests, and tamper rejection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build } from './build-units.mjs';
import { loadSource } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, NOT_AUTHORED, KQ_OPTIONS } from './units.src.mjs';
import { validate, leafToday, p2brRecordPresent } from './validate-wave-g2.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const BUNDLES = ROOT + 'docs/engineering/release-preparation/wave-g2-br-cohorts/review-bundles/';
const nodes = n => !n || typeof n !== 'object' ? [] : Array.isArray(n) ? n.flatMap(nodes) : [...(typeof n.op === 'string' ? [n] : []), ...Object.values(n).flatMap(nodes)];
const unit = id => Object.values(build()).flatMap(p => p.units).find(u => u.unitId === id);

test('committed packets regenerate exactly and the validator passes', () => {
    for (const [f, p] of Object.entries(build())) assert.equal(readFileSync(here(f), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(p, null, 2) + '\n', f);
    assert.deepEqual(validate(), []);
    assert.match(execFileSync(process.execPath, [here('validate-wave-g2.mjs')], { encoding: 'utf8' }), /OK/);
});
test('every clause and not-authored clause is verbatim and unique in its J2 line', () => {
    const lines = loadSource(ROOT);
    assert.equal(UNITS.length, 12);
    for (const u of [...UNITS, ...NOT_AUTHORED]) assert.equal(lines[u.line - 1].split(u.clause).length, 2, u.clause);
});
test('MDC-P2BR/1 gate: no brightness leaf is decided while the contract is unadopted', { skip: p2brRecordPresent() ? 'a MDC-P2BR/1 record exists' : false }, () => {
    const units = Object.values(build()).flatMap(p => p.units);
    const leaves = units.flatMap(u => nodes([u.condition, u.exclusion]).filter(n => n.op === 'brightness').map(l => [u, l]));
    assert.equal(new Set(leaves.map(([u]) => u.unitId)).size, 11);
    for (const [u, l] of leaves) {
        assert.ok(u.blockers.includes('MDC-P2BR/1#P2-BR'), u.unitId);
        const t = leafToday(l);
        assert.equal(t.hook, 'UNRESOLVED', u.unitId); assert.ok(t.hookReasons.includes('PALACE_BRIGHTNESS_NOT_DECIDED'), u.unitId);
        assert.equal(t.gated, 'UNRESOLVED', u.unitId); assert.deepEqual(t.gatedReasons, ['P2_DECISION_NOT_ACTIVE:MDC-P2BR/1#P2-BR'], u.unitId);
    }
});
test('Q-G2-KQ (J2:561 科權同) and Q-G2-ORDER (J2:720) stay UNRESOLVED with their recorded alternatives', () => {
    const kq = unit('P2:thai_am:huynh_de:1');
    assert.equal(kq.condition.items[1].op, 'unresolved');
    assert.equal(nodes([kq.condition, kq.exclusion]).some(n => n.op === 'tu_hoa'), false);
    assert.deepEqual(kq.blockers, ['MDC-P2SETS/1#P2-KIAN']);
    assert.deepEqual(kq.alternatives.filter(a => a.path === '$.items[1]').map(a => a.alternative.split(' ')[0]), KQ_OPTIONS.map(o => o.id));
    const ord = unit('P2:thai_am:no_boc:1');
    assert.equal(ord.condition.items[2].op, 'unresolved');
    assert.deepEqual(ord.alternatives.filter(a => a.path === '$.items[2]').map(a => a.alternative.split(' ')[0]), ['ORDER-HOST-LEVEL', 'ORDER-TAIL-CONTINUATION']);
});
test('pre-registration bundles keep null digests and no AI verification', () => {
    const files = readdirSync(BUNDLES);
    assert.equal(files.length, 12);
    for (const f of files) {
        const b = JSON.parse(readFileSync(BUNDLES + f, 'utf8'));
        assert.equal(b.preRegistration, true, f);
        for (const k of ['contentDigest', 'sourceRevision', 'editorialVersion']) assert.equal(b[k], null, `${f} ${k}`);
        assert.equal(b.currentEvaluation.checks.aiVerification, false, f);
    }
});
test('tamper: a resolved 科權同 operand, a dropped J2:720 leaf and an absent clause are rejected', () => {
    const kq = UNITS.find(u => u.id === 'P2:thai_am:huynh_de:1'), ord = UNITS.find(u => u.id === 'P2:thai_am:no_boc:1');
    const savedKq = kq.condition, savedOrd = ord.condition, savedClause = UNITS[0].clause;
    try {
        kq.condition = { ...savedKq, items: [savedKq.items[0], { op: 'tu_hoa', target: 'huynh_de', star: 'thai_am', hoa: 'hoa_khoa', m: { origin: 'SCHOOL_RULE', conventions: ['SCH.TU_HOA'] } }] };
        assert.ok(validate().some(p => /科權同 operand must be UNRESOLVED|Hóa leaf in the main tree/.test(p)));
        kq.condition = savedKq;
        ord.condition = { ...savedOrd, items: savedOrd.items.slice(0, 2) };
        assert.ok(validate().some(p => /J2:720 order operand must be UNRESOLVED/.test(p)));
        ord.condition = savedOrd;
        UNITS[0].clause = '太陰不存在';
        assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/);
    } finally { kq.condition = savedKq; ord.condition = savedOrd; UNITS[0].clause = savedClause; }
});
