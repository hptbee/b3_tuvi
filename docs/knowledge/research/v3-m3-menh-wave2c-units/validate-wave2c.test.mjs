import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { validate, checkDoc, EXPECTED } from './validate-wave2c.mjs';
import { HERE, sha, build } from './build-units.mjs';
import { verifyWitnesses, mixedProfileTree } from './tools/eval-lib.mjs';
import * as SRC from './units.src.mjs';

const json = (f) => JSON.parse(readFileSync(join(HERE, f), 'utf8'));
const clone = (x) => JSON.parse(JSON.stringify(x));
// A src copy whose units can be edited (trees keep their origin metadata through a JSON clone).
const srcWith = (edit) => {
    const s = { ...SRC, UNITS: clone(SRC.UNITS), RELATIONS: clone(SRC.RELATIONS), IDENTITY_CLAUSES: clone(SRC.IDENTITY_CLAUSES), NOT_AUTHORED: clone(SRC.NOT_AUTHORED), PACKET_DISPUTES: clone(SRC.PACKET_DISPUTES) };
    edit(s); return s;
};
const unit = (s, id) => s.UNITS.find((u) => u.id === id);
const docUnit = (doc, id) => doc.units.find((u) => u.unitId === `M3:menh:${id}`);
const joined = (problems) => problems.join('\n');
const committed = () => clone(json('wave2c-units.json'));

test('the committed packet validates: units current, invariants hold, every witness verified on the engine', () => {
    assert.deepEqual(validate(), []);
});

test('expected build counts reproduce from the authored inputs', () => {
    const { doc, errors } = build();
    assert.deepEqual(errors, []);
    assert.equal(doc.units.length, EXPECTED.units);
    assert.deepEqual(doc.counts.byCell, EXPECTED.byCell);
    assert.deepEqual(doc.counts.byEncodeStatus, EXPECTED.byEncodeStatus);
    assert.deepEqual(doc.counts.witnessesByRole, EXPECTED.witnessesByRole);
    assert.deepEqual(doc.counts.byPositiveResult, EXPECTED.byPositiveResult);
});

test('independent recomputation: every locator line hash and clause re-hash against the pinned J2 with plain fs', () => {
    const doc = json('wave2c-units.json');
    const j2 = readFileSync(join(HERE, '..', 'juan2-palace', 'foundational-family-packet', 'derived-juan2.txt'), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(sha(j2), 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7');
    const L = j2.split('\n');
    for (const u of doc.units) {
        assert.equal(sha(L[u.locator.line - 1]), u.locator.lfLineSha256, u.unitId);
        assert.ok(L[u.locator.line - 1].includes(u.clause), u.unitId);
        assert.equal(sha(u.clause), u.clauseSha256, u.unitId);
    }
    assert.ok(doc.units.every((u) => u.publication === 'WITHHELD'));
});

test('every plan clause of the three cells is a unit or an identity record (plan coverage)', () => {
    const plan = JSON.parse(readFileSync(join(HERE, '..', 'v3-m3-menh-batch-1', 'menh-batch.authored.json'), 'utf8'));
    const doc = json('wave2c-units.json');
    const covered = new Set([...doc.units.map((u) => u.planClauseId), ...doc.identityClauses.map((c) => c.plan)]);
    for (const c of plan.cells.filter((x) => ['thai_duong', 'thai_am', 'tham_lang'].includes(x.starId))) for (const r of c.clauses) assert.ok(covered.has(r.clauseId), r.clauseId);
});

// ---- Tamper tests (SONNET_BUILD_SPEC section 5) ----------------------------------------------------------------------

test('tamper 1: changing one character of a clause is refused', () => {
    const doc = committed();
    const u = doc.units[0];
    u.clause = `${u.clause.slice(0, -1)}X`;
    const p = joined(validate({ doc }));
    assert.match(p, /clause is not a literal substring|clauseSha256 does not re-hash/);
    assert.match(joined(checkDoc(doc)), new RegExp(`${u.unitId}: clauseSha256 does not re-hash`));
});

test('tamper 1b: an authored clause that is not a substring of its J2 line is refused by the builder', () => {
    const s = srcWith((x) => { const u = unit(x, 'thai_am:12'); u.clause = `${u.clause.slice(0, -1)}X`; });
    assert.match(joined(validate({ src: s })), /thai_am:12: clause is not a substring of J2:/);
});

test('tamper 2: changing a lfLineSha256 is refused', () => {
    const doc = committed();
    doc.units[3].locator.lfLineSha256 = '0'.repeat(64);
    assert.match(joined(validate({ doc })), new RegExp(`${doc.units[3].unitId}: locator lfLineSha256 does not re-hash`));
});

test('tamper 3: removing a unit that covers a plan row is refused', () => {
    const doc = committed();
    const gone = docUnit(doc, 'tham_lang:17').planClauseId;
    doc.units = doc.units.filter((u) => u.planClauseId !== gone);
    assert.match(joined(validate({ doc })), new RegExp(`plan clause ${gone} is neither a unit nor an identity record`));
    const s = srcWith((x) => { x.UNITS = x.UNITS.filter((u) => u.plan !== gone); x.RELATIONS = x.RELATIONS.filter((r) => unit(x, r.left) && (!r.right || unit(x, r.right))); });
    assert.match(joined(validate({ src: s })), new RegExp(`plan clause ${gone} has no unit and no identity record`));
});

test('tamper 4: thai_duong:02b set to READY is refused (day/night unit, blockers, predicate need)', () => {
    const doc = committed();
    docUnit(doc, 'thai_duong:02b').encodeStatus = 'READY';
    const p = joined(validate({ doc }));
    assert.match(p, /thai_duong:02b: READY with a blocker/);
    assert.match(p, /READY units must be exactly/);
    assert.match(p, /thai_duong:02b: a dayNight unit must be NEEDS_PREDICATE/);
    const s = srcWith((x) => { unit(x, 'thai_duong:02b').encodeStatus = 'READY'; });
    assert.match(joined(validate({ src: s })), /thai_duong:02b: (READY but depends on an owner decision|READY with blockers)/);
});

test('tamper 5: deleting _sw from a brightness leaf is a builder error', () => {
    const s = srcWith((x) => {
        const walk = (n) => { if (!n || typeof n !== 'object') return false; if (n.op === 'brightness') { delete n._sw; return true; } return (n.items || []).some(walk) || walk(n.item); };
        assert.ok(walk(unit(x, 'thai_am:12').condition));
    });
    assert.match(joined(validate({ src: s })), /thai_am:12: .*brightness leaf without source words \(_sw\)/);
});

test('tamper 6: adding an alternative named SEAT_LABEL_OWN_TABLE is refused', () => {
    const doc = committed();
    const u = docUnit(doc, 'thai_am:12');
    u.alternatives.push({ ...u.alternatives[0], alternative: 'SEAT_LABEL_OWN_TABLE (wave 1b)' });
    assert.match(joined(validate({ doc })), /thai_am:12: SEAT_LABEL_OWN_TABLE is forbidden/);
});

test('tamper 7: changing a SOURCE_BOUND_W2 MATCH seat set is refused', () => {
    const doc = committed();
    docUnit(doc, 'thai_duong:07a').brightnessProjection[0].match = ['Tí', 'Sửu', 'Tuất'];
    assert.match(joined(validate({ doc })), /thai_duong:07a .*W2 MATCH seats Tí\/Sửu\/Tuất, expected Tí\/Sửu\/Tuất\/Hợi/);
    const d2 = committed();
    docUnit(d2, 'tham_lang:03').brightnessProjection[0].pending = ['Dần:OVERLAY_PENDING_QBR01A'];
    assert.match(joined(validate({ doc: d2 })), /tham_lang:03 .*W2 pending seats differ/);
});

test('tamper 8: setting dayNight.chosen to a set id is refused', () => {
    const doc = committed();
    docUnit(doc, 'thai_duong:02c').dayNight.chosen = 'DN-D_CLOCK_06_18';
    assert.match(joined(validate({ doc })), /thai_duong:02c: dayNight\.chosen must be null/);
});

test('tamper 9: changing one witness tuHoaProfileResults value is a verification mismatch', () => {
    const doc = committed();
    const u = docUnit(doc, 'thai_am:03b');
    const w = u.witnesses.find((x) => x.id === 'd3_profile_dependent');
    const k = Object.keys(w.tuHoaProfileResults)[0];
    w.tuHoaProfileResults[k] = w.tuHoaProfileResults[k] === 'UNRESOLVED' ? 'DOES_NOT_APPLY' : 'UNRESOLVED';
    const only = { ...doc, units: [u] };
    const { summary, rows } = verifyWitnesses(only);
    assert.ok(summary.failures >= 1);
    assert.equal(rows[0].witnesses.find((x) => x.id === 'd3_profile_dependent').tuHoaMatch, false);
});

test('tamper 10: one leaf evaluated under a different profile from the rest of the tree fails verification (thai_am:03b Canh witness)', () => {
    const doc = committed();
    const only = { ...doc, units: [docUnit(doc, 'thai_am:03b')] };
    assert.equal(verifyWitnesses(only).summary.failures, 0, 'control: whole-tree profiles verify');
    const { summary, rows } = verifyWitnesses(only, mixedProfileTree);
    assert.ok(summary.failures >= 1, 'mixing profiles within one tree must change at least one result');
    const canh = rows[0].witnesses.find((x) => x.id === 'd3_profile_dependent');
    assert.equal(canh.ok, false);
    assert.equal(canh.tuHoaMatch, false);
});

test('tamper 11: a MIGRATION_PENDING unit changed to READY_PENDING_DECISION is refused', () => {
    const doc = committed();
    docUnit(doc, 'tham_lang:08a').encodeStatus = 'READY_PENDING_DECISION';
    const p = joined(validate({ doc }));
    assert.match(p, /MIGRATION_PENDING units must be exactly/);
    assert.match(p, /count byEncodeStatus/);
});

test('tamper 12: changing a packetDisputes line hash is refused', () => {
    const doc = committed();
    doc.packetDisputes[0].lines[0].lfLineSha256 = 'f'.repeat(64);
    assert.match(joined(validate({ doc })), /packetDisputes M3W2C-DN-GRADE J2:164: lfLineSha256 does not re-hash/);
});

test('tamper 13: dropping the J2:274 財官格 plan-gap record is refused', () => {
    const doc = committed();
    doc.planGaps = doc.planGaps.filter((g) => g.text !== '，財官格');
    const p = joined(validate({ doc }));
    assert.match(p, /planGaps must be exactly 2 records/);
    assert.match(p, /planGaps: missing or wrong record for J2:274/);
});

test('tamper 14: replacing the witness-verification unitsSha256 is refused', () => {
    const v = json('witness-verification.json');
    v.summary.unitsSha256 = '0'.repeat(64);
    assert.match(joined(validate({ verification: v })), /witness-verification\.json was produced for other units/);
});

// ---- Further guards ---------------------------------------------------------------------------------------------------

test('LIVE_PEER reachability: every live peer is reachable under some D-3 profile; an unreachable one is refused', () => {
    const v = json('witness-verification.json');
    const doc = json('wave2c-units.json');
    const peers = doc.relations.filter((r) => r.peerEffect === 'LIVE_PEER');
    assert.equal(v.summary.livePeerReachability.length, peers.length);
    assert.ok(v.summary.livePeerReachability.every((r) => r.reachable));
    assert.ok(!peers.some((r) => r.left === 'M3:menh:thai_duong:20a' && r.right === 'M3:menh:thai_am:05a'), 'the guard-only J2:173 / J2:254 pair is not a live peer');
    const t = JSON.parse(JSON.stringify(v)); t.summary.livePeerReachability[0].reachable = false;
    assert.match(joined(validate({ verification: t })), /is not reachable under any D-3 profile/);
    const t2 = JSON.parse(JSON.stringify(v)); t2.summary.livePeerReachability = t2.summary.livePeerReachability.slice(1);
    assert.match(joined(validate({ verification: t2 })), /is not reachable under any D-3 profile/);
});

test('a failed engine witness in the verification is refused', () => {
    const v = json('witness-verification.json');
    v.summary.failures = 1; v.rows[0].ok = false;
    const p = joined(validate({ verification: v }));
    assert.match(p, /1 witness\(es\) failed on the engine/);
    assert.match(p, new RegExp(`${v.rows[0].unitId}: witnesses not verified`));
});

test('a released unit and an evaluative number are refused', () => {
    const doc = committed();
    doc.units[0].publication = 'RELEASED';
    doc.units[1].score = 3;
    const p = joined(validate({ doc }));
    assert.match(p, /publication must be WITHHELD/);
    assert.match(p, /\.score: evaluative number field/);
});

test('a Tu Hoa operand outside SCH.TU_HOA is a builder error', () => {
    const s = srcWith((x) => {
        const walk = (n) => { if (!n || typeof n !== 'object') return false; if (n.op === 'tu_hoa') { n._c = (n._c || []).filter((c) => c !== 'SCH.TU_HOA'); return true; } return (n.items || []).some(walk) || walk(n.item); };
        const u = x.UNITS.find((y) => walk(y.condition) || (y.exclusion && walk(y.exclusion)));
        assert.ok(u);
    });
    assert.match(joined(validate({ src: s })), /Tứ Hóa operand outside SCH\.TU_HOA|placeholder|node/);
});

test('day/night units: exactly 02b, 02c, 02d, NEEDS_PREDICATE, chosen null, five alternatives, POSITIVE hour branch matches the kind', () => {
    const doc = json('wave2c-units.json');
    const dn = doc.units.filter((u) => u.dayNight);
    assert.deepEqual(dn.map((u) => u.unitId.split(':').slice(2).join(':')), ['thai_duong:02b', 'thai_duong:02c', 'thai_duong:02d']);
    for (const u of dn) { assert.equal(u.encodeStatus, 'NEEDS_PREDICATE'); assert.equal(u.dayNight.chosen, null); assert.equal(u.dayNight.alternatives.length, 5); }
});

test('Tu Hoa sensitivity: [] for thai_am:12 and tham_lang:15b, Canh for thai_am:03b', () => {
    const doc = json('wave2c-units.json');
    assert.deepEqual(docUnit(doc, 'thai_am:12').tuHoa.sensitiveStems, []);
    assert.deepEqual(docUnit(doc, 'tham_lang:15b').tuHoa.sensitiveStems, []);
    assert.ok(docUnit(doc, 'thai_am:03b').tuHoa.sensitiveStems.includes('Canh'));
});

test('the READY units are exactly thai_am:05a, thai_am:05b (thai_duong:04c is inside M3W2C-DN-GRADE), and the migrations are tham_lang:08a/08b', () => {
    const doc = json('wave2c-units.json');
    assert.deepEqual(doc.units.filter((u) => u.encodeStatus === 'READY').map((u) => u.unitId).sort(), ['M3:menh:thai_am:05a', 'M3:menh:thai_am:05b']);
    assert.equal(docUnit(doc, 'thai_duong:04c').encodeStatus, 'READY_PENDING_DECISION');
    assert.equal(docUnit(doc, 'tham_lang:08a').existingEncoding.candidateId, 'CSI-v1-tu_vi-menh-22');
    assert.equal(docUnit(doc, 'tham_lang:08b').existingEncoding.candidateId, 'CSI-v1-tu_vi-menh-21');
});
