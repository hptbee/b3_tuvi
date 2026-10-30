import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { validate, checkDoc } from './validate-wave2b.mjs';
import { HERE, sha } from './build-units.mjs';
import * as SRC from './units.src.mjs';

const json = (f) => JSON.parse(readFileSync(join(HERE, f), 'utf8'));
const clone = (x) => JSON.parse(JSON.stringify(x));
// A src copy whose units can be edited (trees keep their origin metadata through a JSON clone).
const srcWith = (edit) => { const s = { UNITS: clone(SRC.UNITS), RELATIONS: clone(SRC.RELATIONS), IDENTITY_CLAUSES: clone(SRC.IDENTITY_CLAUSES), NOT_AUTHORED: clone(SRC.NOT_AUTHORED), SEAT_LABELS: clone(SRC.SEAT_LABELS), TU_HOA_UNITS: [...SRC.TU_HOA_UNITS] }; edit(s); return s; };
const unit = (s, id) => s.UNITS.find((u) => u.id === id);
const joined = (problems) => problems.join('\n');
const docUnit = (doc, id) => doc.units.find((u) => u.unitId === `M3:menh:${id}`);

test('the committed packet validates: units current, invariants hold, every witness verified on the engine', () => {
    assert.deepEqual(validate(), []);
});

test('independent recomputation: line, clause, external relation, notAuthored and conditionEvidence hashes re-hash against the pinned J2 with plain fs', () => {
    const doc = json('wave2b-units.json');
    const j2 = readFileSync(join(HERE, '..', 'juan2-palace', 'foundational-family-packet', 'derived-juan2.txt'), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(sha(j2), 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7');
    const L = j2.split('\n');
    for (const u of doc.units) {
        assert.equal(sha(L[u.locator.line - 1]), u.locator.lfLineSha256, u.unitId);
        assert.ok(L[u.locator.line - 1].includes(u.clause), u.unitId);
        assert.equal(sha(u.clause), u.clauseSha256, u.unitId);
        for (const c of u.conditionEvidence || []) { assert.equal(sha(L[c.line - 1]), c.lfLineSha256, `${u.unitId} evidence J2:${c.line}`); assert.ok(L[c.line - 1].includes(c.text)); }
    }
    for (const c of doc.identityClauses) { assert.equal(sha(L[c.line - 1]), c.lfLineSha256, c.plan); assert.equal(sha(c.clause), c.clauseSha256, c.plan); }
    for (const r of doc.relations) if (r.external) { assert.equal(sha(L[r.external.line - 1]), r.external.lfLineSha256, `${r.left} external line`); assert.ok(L[r.external.line - 1].includes(r.external.clause)); assert.equal(sha(r.external.clause), r.external.clauseSha256); }
    for (const n of doc.notAuthored) assert.equal(sha(L.slice(n.startLine - 1, n.endLine).join('\n')), n.lfSpanSha256, `notAuthored ${n.startLine}-${n.endLine}`);
    const ev = new Set(doc.units.flatMap((u) => (u.conditionEvidence || []).map((c) => c.line)));
    assert.ok(ev.has(58) && ev.has(219), 'conditionEvidence J2:58 and J2:219 present');
    assert.equal(doc.units.length, 62);
    assert.ok(doc.units.every((u) => u.publication === 'WITHHELD'));
});

test('every plan clause of both cells (28 + 20) is a unit or an identity record (plan coverage)', () => {
    const plan = JSON.parse(readFileSync(join(HERE, '..', 'v3-m3-menh-batch-1', 'menh-batch.authored.json'), 'utf8'));
    const doc = json('wave2b-units.json');
    const covered = new Set([...doc.units.map((u) => u.planClauseId), ...doc.identityClauses.map((c) => c.plan)]);
    const cells = plan.cells.filter((c) => ['liem_trinh', 'that_sat'].includes(c.starId));
    assert.deepEqual(cells.map((c) => c.clauses.length).sort(), [20, 28]);
    for (const c of cells) for (const r of c.clauses) assert.ok(covered.has(r.clauseId), r.clauseId);
});

test('tamper: a clause that is not a literal substring of its J2 line is refused', () => {
    const s = srcWith((s) => { unit(s, 'liem_trinh:02').clause = '為人身長體壯，眼露神光，眉毛中大克骨亦露，性硬浮蕩，好忿爭鬥'; });
    assert.match(joined(validate({ src: s })), /liem_trinh:02: clause is not a substring of J2:219/);
});

test('tamper: a wrong line number fails the plan line and hash checks', () => {
    const s = srcWith((s) => { unit(s, 'liem_trinh:22').line = 225; });
    assert.match(joined(validate({ src: s })), /liem_trinh:22: (clause is not a substring|plan clause M3B1-liem_trinh-22 is on J2:224)/);
});

test('tamper: a node without an origin is refused (never defaulted)', () => {
    const s = srcWith((s) => { delete unit(s, 'liem_trinh:22').condition.items[1]._o; });
    assert.match(joined(validate({ src: s })), /liem_trinh:22: condition \$\.items\[1\]: node without origin/);
});

test('tamper: an unknown convention id is refused', () => {
    const s = srcWith((s) => { unit(s, 'liem_trinh:02').condition.items[1]._c = ['NO-SUCH']; });
    assert.match(joined(validate({ src: s })), /unknown convention NO-SUCH/);
});

test('tamper: a placeholder outside any convention is refused', () => {
    const s = srcWith((s) => { const n = unit(s, 'liem_trinh:26a').condition.items[3]; n._o = 'SOURCE_STATED'; delete n._c; });
    assert.match(joined(validate({ src: s })), /liem_trinh:26a: condition \$\.items\[3\]: placeholder outside any convention/);
});

test('tamper: dropping a unit leaves its plan clause uncovered', () => {
    const s = srcWith((s) => { s.UNITS = s.UNITS.filter((u) => u.id !== 'liem_trinh:02'); s.RELATIONS = s.RELATIONS.filter((r) => r.left !== 'liem_trinh:02' && r.right !== 'liem_trinh:02'); });
    assert.match(joined(validate({ src: s })), /plan clause M3B1-liem_trinh-02 has no unit and no identity record/);
});

test('tamper: an external peer whose clause is not in its J2 line is refused', () => {
    const s = srcWith((s) => { s.RELATIONS.find((r) => r.external?.line === 237 && r.left === 'liem_trinh:22').external.clause = '寅申宮廟旺與天機同度，乙辛生人財官格'; });
    assert.match(joined(validate({ src: s })), /relation M3:menh:liem_trinh:22: external clause not in J2:237/);
});

test('tamper: a missing negative witness is refused', () => {
    const wi = json('witness-inputs.json');
    wi.witnesses['M3:menh:liem_trinh:12'] = wi.witnesses['M3:menh:liem_trinh:12'].filter((w) => w.id !== 'negative_host_absent');
    assert.match(joined(validate({ witnessInputs: wi })), /M3:menh:liem_trinh:12: fewer than 2 NEGATIVE engine-cast witnesses/);
});

test('tamper: a witness result outside the repository vocabulary is refused', () => {
    const wi = json('witness-inputs.json');
    wi.witnesses['M3:menh:liem_trinh:02'][0].expected = 'DISPUTED';
    assert.match(joined(validate({ witnessInputs: wi })), /witness positive: expected DISPUTED/);
});

test('tamper: a released unit, an evaluative number and a stale verification are refused', () => {
    const doc = json('wave2b-units.json');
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

test('tamper: a D-3 profile mismatch recorded in the verification is refused', () => {
    const v = json('witness-verification.json');
    assert.equal(v.summary.tuHoaMismatches, 0);
    v.summary.tuHoaMismatches = 2;
    assert.match(joined(validate({ verification: v })), /2 D-3 profile mismatch\(es\)/);
});

test('checkDoc: a POSITIVE witness cannot be DOES_NOT_APPLY and a NEGATIVE must be', () => {
    const doc = json('wave2b-units.json');
    const u = docUnit(doc, 'liem_trinh:02');
    u.witnesses.find((w) => w.role === 'POSITIVE').expected = 'DOES_NOT_APPLY';
    u.witnesses.find((w) => w.role === 'NEGATIVE').expected = 'APPLIES';
    const p = joined(checkDoc(doc));
    assert.match(p, /liem_trinh:02 positive: a POSITIVE witness cannot be DOES_NOT_APPLY/);
    assert.match(p, /a NEGATIVE witness must be DOES_NOT_APPLY/);
});

test('witness floor: every unit has >= 1 POSITIVE and >= 2 NEGATIVE witnesses and every calendar is COMPUTED in the verification', () => {
    const doc = json('wave2b-units.json');
    for (const u of doc.units) {
        assert.ok(u.witnesses.filter((w) => w.role === 'POSITIVE').length >= 1, u.unitId);
        assert.ok(u.witnesses.filter((w) => w.role === 'NEGATIVE').length >= 2, u.unitId);
    }
    const v = json('witness-verification.json');
    assert.equal(v.summary.witnesses, 283);
    for (const r of v.rows) for (const w of r.witnesses) assert.ok(!w.factProblems.some((x) => /calendar certainty/.test(x)), `${r.unitId} ${w.id}`);
});

test('tamper: a unit that depends on an owner decision cannot be READY (D-8 for packet conventions, D-1 for seat rows)', () => {
    const s1 = srcWith((s) => { unit(s, 'that_sat:16a').encodeStatus = 'READY'; });
    assert.match(joined(validate({ src: s1 })), /that_sat:16a: READY but depends on an owner decision/);
    const s2 = srcWith((s) => { unit(s, 'liem_trinh:26a').encodeStatus = 'READY'; });
    assert.match(joined(validate({ src: s2 })), /liem_trinh:26a: READY but depends on an owner decision/);
});

test('tamper: a missing-predicate node must stay a SOURCE_STATED placeholder with a named operand', () => {
    const s1 = srcWith((s) => { unit(s, 'liem_trinh:12').condition.items[2]._o = 'SCHOOL_RULE'; });
    assert.match(joined(validate({ src: s1 })), /liem_trinh:12: condition \$\.items\[2\]: a missing-predicate node must be a SOURCE_STATED placeholder/);
    const s2 = srcWith((s) => { delete unit(s, 'liem_trinh:12').condition.items[2]._pf; });
    assert.match(joined(validate({ src: s2 })), /liem_trinh:12: condition \$\.items\[2\]: placeholder without placeholderFor/);
});

test('tamper: a brightness node without its source word is refused', () => {
    const s = srcWith((s) => { delete unit(s, 'liem_trinh:26a').condition.items[2]._w; });
    assert.match(joined(validate({ src: s })), /liem_trinh:26a: condition \$\.items\[2\]: brightness leaf without source word/);
});

test('tamper: a SEAT_LABELS cell that differs from brightness profile w2-iztro-juan2 v1 fails the build', () => {
    const s1 = srcWith((s) => { s.SEAT_LABELS.liem_trinh.seats.Thân.label = '旺地'; });
    assert.match(joined(validate({ src: s1 })), /liem_trinh Thân: SEAT_LABELS label 旺地 differs from profile rawLabel 入廟/);
    const s2 = srcWith((s) => { delete s.SEAT_LABELS.that_sat.seats.Hợi.overlay; });
    assert.match(joined(validate({ src: s2 })), /that_sat Hợi: SEAT_LABELS overlay differs from the profile/);
});

test('tamper: a tuHoaProfileResults value changed in a witness fails the engine re-cast (per-profile mismatch)', async () => {
    const { verifyWitnesses } = await import('./tools/eval-lib.mjs');
    const doc = json('wave2b-units.json');
    const u = docUnit(doc, 'liem_trinh:03b');
    assert.ok(u.tuHoaDependent);
    const sub = { ...doc, units: [clone(u)] };
    assert.equal(verifyWitnesses(sub).summary.tuHoaMismatches, 0);
    const w = sub.units[0].witnesses[0];
    const k = Object.keys(w.tuHoaProfileResults)[0];
    w.tuHoaProfileResults[k] = w.tuHoaProfileResults[k] === 'APPLIES' ? 'UNRESOLVED' : 'APPLIES';
    const r = verifyWitnesses(sub);
    assert.equal(r.summary.tuHoaMismatches, 1);
    assert.equal(r.summary.failures, 1);
});

test('D-3: every tuHoaDependent unit carries one tuHoaProfileResults key per registered profile on every witness', () => {
    const doc = json('wave2b-units.json');
    assert.equal(doc.units.filter((u) => u.tuHoaDependent).length, 15);
    assert.deepEqual(checkDoc(doc).filter((x) => /tuHoaProfileResults/.test(x)), []);
    const bad = clone(doc);
    delete docUnit(bad, 'liem_trinh:03b').witnesses[0].tuHoaProfileResults['t1-tan-bien-8-23'];
    assert.match(joined(checkDoc(bad)), /liem_trinh:03b positive: tuHoaProfileResults must have one key per registered profile/);
});

test('MIGRATION_PENDING: exactly liem_trinh:22 (WHICH_ENTRY_THIEN_PHU) and that_sat:15 (WHICH_ENTRY_TU_VI), each READY_PENDING_DECISION if new', () => {
    const doc = json('wave2b-units.json');
    const m = doc.units.filter((u) => u.encodeStatus === 'MIGRATION_PENDING');
    assert.deepEqual(m.map((u) => u.unitId).sort(), ['M3:menh:liem_trinh:22', 'M3:menh:that_sat:15']);
    for (const u of m) assert.equal(u.encodeStatusIfNew, 'READY_PENDING_DECISION');
    assert.equal(docUnit(doc, 'liem_trinh:22').existingEncoding.candidateId, 'CSI-v1-thien_phu-menh-11');
    assert.equal(docUnit(doc, 'that_sat:15').existingEncoding.candidateId, 'CSI-v1-tu_vi-menh-24');
    assert.ok(docUnit(doc, 'liem_trinh:22').alternatives.some((a) => a.convention === 'EX-4' && a.alternative.startsWith('WHICH_ENTRY_THIEN_PHU')));
    assert.ok(docUnit(doc, 'that_sat:15').alternatives.some((a) => a.convention === 'EX-4' && a.alternative.startsWith('WHICH_ENTRY_TU_VI')));
    assert.deepEqual(checkDoc(doc), []);
});

test('tamper: liem_trinh:22 without existingEncoding fails the MIGRATION_PENDING check', () => {
    const s = srcWith((s) => { delete unit(s, 'liem_trinh:22').existingEncoding; });
    assert.match(joined(validate({ src: s })), /MIGRATION_PENDING units are M3:menh:that_sat:15, expected/);
});

test('D-1: SEAT_LABEL_SOURCE_BOUND on every brightness unit, GRADE_AS_CONDITION_SOURCE_BOUND on every seatWord unit, never the wave 1 id', () => {
    const doc = json('wave2b-units.json');
    for (const x of doc.units) {
        const ids = x.alternatives.map((a) => a.alternative.split(' ')[0]);
        assert.equal(ids.includes('SEAT_LABEL_SOURCE_BOUND'), x.nodes.some((n) => n.op === 'brightness'), x.unitId);
        assert.equal(ids.includes('GRADE_AS_CONDITION_SOURCE_BOUND'), !!x.seatWord, x.unitId);
        assert.ok(!ids.includes('SEAT_LABEL_OWN_TABLE'), x.unitId);
    }
    for (const id of ['that_sat:08b', 'that_sat:17a', 'that_sat:09b', 'liem_trinh:26a']) {
        const t = JSON.stringify(docUnit(doc, id).alternatives.find((a) => a.alternative.startsWith('SEAT_LABEL_SOURCE_BOUND')).condition);
        assert.ok(t.includes('{"op":"unresolved","operand":"brightness"}'), id);
        assert.ok(!t.includes('"op":"branch"'), id);
    }
    assert.ok(!doc.units.some((x) => x.encodeStatus === 'READY' && x.blockers.some((b) => /^D-/.test(b))));
    const bad = clone(doc);
    docUnit(bad, 'that_sat:08b').alternatives = docUnit(bad, 'that_sat:08b').alternatives.filter((a) => !a.alternative.startsWith('SEAT_LABEL_SOURCE_BOUND'));
    assert.match(joined(checkDoc(bad)), /that_sat:08b: SEAT_LABEL_SOURCE_BOUND must be present exactly on units with a brightness node/);
});

test('review H-1: prose sentences with an adverse tail carry a sentence catalog (EX-1) and are never READY', () => {
    const doc = json('wave2b-units.json');
    const u = (id) => doc.units.find((x) => x.unitId === `M3:menh:${id}`);
    for (const [id, cat, arm] of [['that_sat:08a', 'TS_SENT_08', 'that_sat:08b'], ['that_sat:07a', 'TS_SENT_07', 'that_sat:07b'], ['that_sat:09a', 'TS_SENT_09', 'that_sat:09b'], ['liem_trinh:10a', 'LT_SENT_10', 'liem_trinh:10b']]) {
        const x = u(id);
        assert.equal(x.exclusionRule?.catalog, cat, id);
        assert.ok([...x.exclusionRule.included, ...x.exclusionRule.notIncluded].some((a) => a.ref === `M3:menh:${arm}`), `${id} lists ${arm}`);
        assert.notEqual(x.encodeStatus, 'READY', id);
        assert.ok(x.blockers.includes('D-8 (M3W2B-EX-DOMAIN arm selection)'), id);
    }
    assert.equal(u('that_sat:08a').encodeStatus, 'READY_PENDING_DECISION');
    const s = srcWith((src) => { unit(src, 'that_sat:08a').encodeStatus = 'READY'; });
    assert.match(joined(validate({ src: s })), /that_sat:08a: READY but depends on an owner decision/);
});

test('review M-1: the J2:349 / J2:357 seat variant is recorded on 07a/07b/07c and none of them is READY', () => {
    const doc = json('wave2b-units.json');
    for (const id of ['that_sat:07a', 'that_sat:07b', 'that_sat:07c']) {
        const x = doc.units.find((y) => y.unitId === `M3:menh:${id}`);
        assert.ok(x.alternatives.some((a) => a.convention === 'M3W2B-SEAT-VARIANT' && a.alternative === 'THAN_FOR_HOI'), id);
        assert.notEqual(x.encodeStatus, 'READY', id);
        assert.ok(x.blockers.includes('D-8 (M3W2B-SEAT-VARIANT)'), id);
    }
    const s = srcWith((src) => { unit(src, 'that_sat:07c').encodeStatus = 'READY'; });
    assert.match(joined(validate({ src: s })), /that_sat:07c: READY but depends on an owner decision/);
});

test('review M-2 / M-3 / L-3: ATT-CONT on 丙生人次之 and the 07b/07c verdicts; arm and list alternatives are generated', () => {
    const doc = json('wave2b-units.json');
    const u = (id) => doc.units.find((x) => x.unitId === `M3:menh:${id}`);
    for (const id of ['liem_trinh:20', 'that_sat:07b', 'that_sat:07c']) assert.ok(u(id).alternatives.some((a) => a.convention === 'M3W2B-ATT-CONT'), id);
    for (const id of ['that_sat:10', 'that_sat:11', 'that_sat:14', 'that_sat:15']) assert.ok(u(id).alternatives.some((a) => a.alternative === 'PLACEHOLDER_ARM_SHOWN_TOGETHER'), id);
    for (const id of ['liem_trinh:16', 'liem_trinh:18', 'liem_trinh:24', 'liem_trinh:25', 'liem_trinh:26a']) assert.ok(u(id).alternatives.some((a) => a.convention === 'M3W2B-IDLE-DEF' && a.alternative === 'LIST_EXHAUSTIVE'), id);
    assert.ok(u('liem_trinh:11a').alternatives.some((a) => a.alternative === 'HOST_KY_NOT_COUNTED'));
    assert.ok(u('that_sat:08b').alternatives.find((a) => a.alternative.startsWith('SEAT_LABEL_SOURCE_BOUND')).sourceBoundReasons.includes('陷地: OVERLAY_PENDING_QBR01A'));
});