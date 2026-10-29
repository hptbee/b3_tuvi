import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { validate, checkDoc } from './validate-wave1b.mjs';
import { HERE, sha } from './build-units.mjs';
import * as SRC from './units.src.mjs';

const json = (f) => JSON.parse(readFileSync(join(HERE, f), 'utf8'));
const clone = (x) => JSON.parse(JSON.stringify(x));
// A src copy whose units can be edited (trees keep their origin metadata through a JSON clone).
const srcWith = (edit) => { const s = { UNITS: clone(SRC.UNITS), RELATIONS: clone(SRC.RELATIONS), IDENTITY_CLAUSES: clone(SRC.IDENTITY_CLAUSES), NOT_AUTHORED: clone(SRC.NOT_AUTHORED), SEAT_LABELS: clone(SRC.SEAT_LABELS) }; edit(s); return s; };
const unit = (s, id) => s.UNITS.find((u) => u.id === id);
const joined = (problems) => problems.join('\n');

test('the committed packet validates: units current, invariants hold, every witness verified on the engine', () => {
    assert.deepEqual(validate(), []);
});

test('independent recomputation: every locator line hash and clause re-hash against the pinned J2 with plain fs', () => {
    const doc = json('wave1b-units.json');
    const j2 = readFileSync(join(HERE, '..', 'juan2-palace', 'foundational-family-packet', 'derived-juan2.txt'), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(sha(j2), 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7');
    const L = j2.split('\n');
    for (const u of doc.units) {
        assert.equal(sha(L[u.locator.line - 1]), u.locator.lfLineSha256, u.unitId);
        assert.ok(L[u.locator.line - 1].includes(u.clause), u.unitId);
        assert.equal(sha(u.clause), u.clauseSha256, u.unitId);
    }
    assert.equal(doc.units.length, 50);
    assert.ok(doc.units.every((u) => u.publication === 'WITHHELD'));
});

test('every plan clause of both cells is a unit or an identity record (plan coverage)', () => {
    const plan = JSON.parse(readFileSync(join(HERE, '..', 'v3-m3-menh-batch-1', 'menh-batch.authored.json'), 'utf8'));
    const doc = json('wave1b-units.json');
    const covered = new Set([...doc.units.map((u) => u.planClauseId), ...doc.identityClauses.map((c) => c.plan)]);
    for (const c of plan.cells.filter((c) => ['cu_mon', 'thien_tuong'].includes(c.starId))) for (const r of c.clauses) assert.ok(covered.has(r.clauseId), r.clauseId);
});

test('tamper: a clause that is not a literal substring of its J2 line is refused', () => {
    const s = srcWith((s) => { unit(s, 'cu_mon:04').clause = '六庚六丁生人，辰戌安命卻富貴'; });
    assert.match(joined(validate({ src: s })), /cu_mon:04: clause is not a substring of J2:292/);
});

test('tamper: a wrong line number fails the plan line and hash checks', () => {
    const s = srcWith((s) => { unit(s, 'thien_tuong:12').line = 318; });
    assert.match(joined(validate({ src: s })), /thien_tuong:12: (clause is not a substring|plan clause M3B1-thien_tuong-12 is on J2:319)/);
});

test('tamper: a node without an origin is refused (never defaulted)', () => {
    const s = srcWith((s) => { delete unit(s, 'cu_mon:05').condition.items[2]._o; });
    assert.match(joined(validate({ src: s })), /cu_mon:05: condition \$\.items\[2\]: node without origin/);
});

test('tamper: an unknown convention id is refused', () => {
    const s = srcWith((s) => { unit(s, 'thien_tuong:08').condition.items[1]._c = ['NO-SUCH']; });
    assert.match(joined(validate({ src: s })), /unknown convention NO-SUCH/);
});

test('tamper: a placeholder outside any convention is refused', () => {
    const s = srcWith((s) => { const n = unit(s, 'cu_mon:08c').condition.items[3]; n._o = 'SOURCE_STATED'; delete n._c; });
    assert.match(joined(validate({ src: s })), /cu_mon:08c: condition \$\.items\[3\]: placeholder outside any convention/);
});

test('tamper: dropping a unit leaves its plan clause uncovered', () => {
    const s = srcWith((s) => { s.UNITS = s.UNITS.filter((u) => u.id !== 'thien_tuong:09'); s.RELATIONS = s.RELATIONS.filter((r) => r.left !== 'thien_tuong:09'); });
    assert.match(joined(validate({ src: s })), /plan clause M3B1-thien_tuong-09 has no unit and no identity record/);
});

test('tamper: an external Rule E peer whose clause is not in its J2 line is refused', () => {
    const s = srcWith((s) => { s.RELATIONS.find((r) => r.external?.line === 149 && r.left === 'cu_mon:12').external.clause = '卯酉宮旺地與巨門同度，乙辛生人財官格'; });
    assert.match(joined(validate({ src: s })), /relation M3:menh:cu_mon:12: external clause not in J2:149/);
});

test('tamper: a missing negative witness is refused', () => {
    const wi = json('witness-inputs.json');
    wi.witnesses['M3:menh:cu_mon:10'] = wi.witnesses['M3:menh:cu_mon:10'].filter((w) => w.id !== 'negative_branch');
    assert.match(joined(validate({ witnessInputs: wi })), /M3:menh:cu_mon:10: fewer than 2 NEGATIVE engine-cast witnesses/);
});

test('tamper: a witness result outside the repository vocabulary is refused', () => {
    const wi = json('witness-inputs.json');
    wi.witnesses['M3:menh:cu_mon:04'][0].expected = 'DISPUTED';
    assert.match(joined(validate({ witnessInputs: wi })), /witness positive: expected DISPUTED/);
});

test('tamper: a released unit, an evaluative number and a stale verification are refused', () => {
    const doc = json('wave1b-units.json');
    doc.units[0].publication = 'RELEASED';
    doc.units[1].score = 3;
    const p = joined(validate({ doc }));
    assert.match(p, /publication must be WITHHELD/);
    assert.match(p, /\.score: evaluative number field/);
    assert.match(p, /witness-verification\.json was produced for other units/);
});

test('tamper: a failed engine witness in the verification is refused', () => {
    const v = json('witness-verification.json');
    v.summary.failures = 1; v.rows[0].ok = false;
    const p = joined(validate({ verification: v }));
    assert.match(p, /1 witness\(es\) failed on the engine/);
    assert.match(p, new RegExp(`${v.rows[0].unitId}: witnesses not verified`));
});

test('checkDoc: a POSITIVE witness cannot be DOES_NOT_APPLY and a NEGATIVE must be', () => {
    const doc = json('wave1b-units.json');
    const u = doc.units.find((x) => x.unitId === 'M3:menh:thien_tuong:04c');
    u.witnesses.find((w) => w.role === 'POSITIVE').expected = 'DOES_NOT_APPLY';
    u.witnesses.find((w) => w.role === 'NEGATIVE').expected = 'APPLIES';
    const p = joined(checkDoc(doc));
    assert.match(p, /thien_tuong:04c positive: a POSITIVE witness cannot be DOES_NOT_APPLY/);
    assert.match(p, /a NEGATIVE witness must be DOES_NOT_APPLY/);
});

test('tamper: a unit that depends on an owner decision cannot be READY (D-8 for packet conventions, D-1 for table rows)', () => {
    const s1 = srcWith((s) => { unit(s, 'thien_tuong:08').encodeStatus = 'READY'; });
    assert.match(joined(validate({ src: s1 })), /thien_tuong:08: READY but depends on an owner decision/);
    const s2 = srcWith((s) => { unit(s, 'cu_mon:16').encodeStatus = 'READY'; });
    assert.match(joined(validate({ src: s2 })), /cu_mon:16: READY but depends on an owner decision/);
});

test('tamper: a missing-predicate node must stay a SOURCE_STATED placeholder with a named operand', () => {
    const s = srcWith((s) => { delete unit(s, 'cu_mon:14').condition.items[2]._pf; });
    assert.match(joined(validate({ src: s })), /cu_mon:14: condition \$\.items\[2\]: placeholder without placeholderFor/);
});

test('the duplicate SPECS locator is MIGRATION_PENDING with both exclusion forms, and every host brightness unit carries the seat-label alternative', () => {
    const doc = json('wave1b-units.json');
    const u = doc.units.find((x) => x.unitId === 'M3:menh:thien_tuong:09');
    assert.equal(u.encodeStatus, 'MIGRATION_PENDING');
    assert.equal(u.encodeStatusIfNew, 'READY_PENDING_DECISION');
    assert.equal(u.existingEncoding.candidateId, 'CSI-v1-tu_vi-menh-23');
    assert.ok(u.alternatives.some((a) => a.convention === 'EX-4' && a.alternative.startsWith('WHICH_ENTRY_TU_VI')));
    for (const x of doc.units) {
        const bright = x.nodes.some((n) => n.op === 'brightness');
        assert.equal(x.alternatives.some((a) => a.alternative.startsWith('SEAT_LABEL_OWN_TABLE')), bright, x.unitId);
        if (bright) for (const w of x.witnesses) assert.ok(Object.keys(w.alternativeResults).some((k) => k.startsWith('SCH.BRIGHTNESS/SEAT_LABEL_OWN_TABLE')), `${x.unitId} ${w.id}`);
    }
    assert.ok(!doc.units.some((x) => x.encodeStatus === 'READY' && x.blockers.some((b) => /^D-/.test(b))));
});
