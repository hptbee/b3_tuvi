import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { validate, checkDoc } from './validate-wave2a.mjs';
import { build, HERE, sha } from './build-units.mjs';
import * as SRC from './units.src.mjs';

const json = (f) => JSON.parse(readFileSync(join(HERE, f), 'utf8'));
const clone = (x) => JSON.parse(JSON.stringify(x));
// A src copy whose units can be edited (trees keep their origin metadata through a JSON clone). seatValue stays the module's.
const srcWith = (edit) => {
    const s = { UNITS: clone(SRC.UNITS), RELATIONS: clone(SRC.RELATIONS), IDENTITY_CLAUSES: clone(SRC.IDENTITY_CLAUSES), NOT_AUTHORED: clone(SRC.NOT_AUTHORED), SEAT_LABELS: clone(SRC.SEAT_LABELS), SEAT_LABEL_VARIANTS: clone(SRC.SEAT_LABEL_VARIANTS), seatValue: SRC.seatValue, seatLabelLeaf: SRC.seatLabelLeaf };
    edit(s);
    return s;
};
const unit = (s, id) => s.UNITS.find((u) => u.id === id);
const joined = (problems) => problems.join('\n');
const docUnit = (doc, id) => doc.units.find((u) => u.unitId === `M3:menh:${id}`);
// The engine layer is optional in the static suite; its tests are skipped (never passed) when the engine cannot be imported.
let LIB = null;
try { LIB = await import('./tools/eval-lib.mjs'); } catch { LIB = null; }
const engine = LIB ? {} : { skip: 'engine not importable (npm ci in backend)' };

test('the committed packet validates: units current, counts, invariants hold, every witness verified on the engine', () => {
    assert.deepEqual(validate(), []);
});

test('independent recomputation: every locator line hash and clause re-hash against the pinned J2 with plain fs', () => {
    const doc = json('wave2a-units.json');
    const j2 = readFileSync(join(HERE, '..', 'juan2-palace', 'foundational-family-packet', 'derived-juan2.txt'), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(sha(j2), 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7');
    const L = j2.split('\n');
    for (const u of doc.units) {
        assert.equal(sha(L[u.locator.line - 1]), u.locator.lfLineSha256, u.unitId);
        assert.ok(L[u.locator.line - 1].includes(u.clause), u.unitId);
        assert.equal(sha(u.clause), u.clauseSha256, u.unitId);
    }
    assert.equal(doc.units.length, 44);
    assert.ok(doc.units.every((u) => u.publication === 'WITHHELD'));
});

test('every plan clause of both cells is a unit or an identity record (plan coverage, 34 rows)', () => {
    const plan = JSON.parse(readFileSync(join(HERE, '..', 'v3-m3-menh-batch-1', 'menh-batch.authored.json'), 'utf8'));
    const doc = json('wave2a-units.json');
    const covered = new Set([...doc.units.map((u) => u.planClauseId), ...doc.identityClauses.map((c) => c.plan)]);
    const rows = plan.cells.filter((c) => ['thien_co', 'thien_luong'].includes(c.starId)).flatMap((c) => c.clauses);
    assert.equal(rows.length, 34);
    for (const r of rows) assert.ok(covered.has(r.clauseId), r.clauseId);
});

// ---- the 16 tamper tests
test('tamper 1: a clause with one character changed is refused', () => {
    const s = srcWith((x) => { const u = unit(x, 'thien_co:04'); u.clause = `${u.clause.slice(0, -1)}X`; });
    assert.match(joined(validate({ src: s })), /thien_co:04: clause is not a substring of J2:/);
});

test('tamper 2: a wrong lfLineSha256 on one unit is refused (independent re-hash)', () => {
    const doc = json('wave2a-units.json');
    doc.units[3].locator.lfLineSha256 = '0'.repeat(64);
    assert.match(joined(validate({ doc })), new RegExp(`${doc.units[3].unitId}: lfLineSha256 does not re-hash`));
});

test('tamper 3: a node without its origin is refused (never defaulted)', () => {
    const s = srcWith((x) => { delete unit(x, 'thien_co:04').condition.items[1]._o; });
    assert.match(joined(validate({ src: s })), /thien_co:04: condition \$\.items\[1\]: node without origin/);
});

test('tamper 4: an unknown convention id on a node is refused', () => {
    const s = srcWith((x) => { unit(x, 'thien_luong:06b').condition.items[1]._c = ['NO-SUCH']; });
    assert.match(joined(validate({ src: s })), /unknown convention NO-SUCH/);
});

test('tamper 5: thien_luong:13 set to READY_PENDING_DECISION loses its MIGRATION_PENDING', () => {
    const doc = json('wave2a-units.json');
    docUnit(doc, 'thien_luong:13').encodeStatus = 'READY_PENDING_DECISION';
    assert.match(joined(validate({ doc })), /thien_luong:13: J2:338 is primary in SPECS candidate CSI-v2-thien_dong-menh-24 but the unit is READY_PENDING_DECISION/);
});

test('tamper 6: a non-migration unit marked MIGRATION_PENDING is refused', () => {
    const doc = json('wave2a-units.json');
    docUnit(doc, 'thien_co:04').encodeStatus = 'MIGRATION_PENDING';
    assert.match(joined(validate({ doc })), /thien_co:04: MIGRATION_PENDING but no SPECS candidate/);
});

test('tamper 7: a READY unit given an SCH.BRIGHTNESS node is refused (READY cannot depend on a D-* decision)', () => {
    const s = srcWith((x) => { unit(x, 'thien_luong:06b').condition.items.push({ op: 'brightness', target: 'menh', star: 'thien_luong', grades: ['M'], _o: 'SCHOOL_RULE', _c: ['SCH.BRIGHTNESS'], _w: '入廟' }); });
    assert.match(joined(validate({ src: s })), /thien_luong:06b: READY but depends on an owner decision/);
});

test('tamper 8: the seat-label alternative removed from a unit with a brightness leaf is refused', () => {
    const doc = json('wave2a-units.json');
    const u = doc.units.find((x) => x.nodes.some((n) => n.op === 'brightness'));
    u.alternatives = u.alternatives.filter((a) => !a.alternative.startsWith('SEAT_LABEL_OWN_TABLE'));
    assert.match(joined(validate({ doc })), new RegExp(`${u.unitId}: a brightness leaf needs exactly one SCH.BRIGHTNESS/SEAT_LABEL_OWN_TABLE alternative`));
});

test('tamper 9: SEAT_LABELS.thien_luong.Thân changed to a plain 陷 loses B4D03', () => {
    const s = srcWith((x) => { x.SEAT_LABELS.thien_luong.seats.Thân = { grade: '陷' }; });
    assert.match(joined(validate({ src: s })), /SEAT_LABELS thien_luong Thân must be CONTESTED with grades/);
});

test('tamper 10: a witness expected result changed is refused (requirement and verification layers)', () => {
    const wi = json('witness-inputs.json');
    const w = wi.witnesses['M3:menh:thien_co:04'].find((x) => x.requirement);
    w.expected = w.expected === 'APPLIES' ? 'UNRESOLVED' : 'APPLIES';
    const p = joined(validate({ witnessInputs: wi }));
    assert.match(p, /thien_co:04: requirement .* expects/);
    assert.match(p, /witness-verification\.json was produced for other units/);
});

test('tamper 11: a witness cast.day changed makes the verification stale (static) and fails on the engine', () => {
    const wi = json('witness-inputs.json');
    const w = wi.witnesses['M3:menh:thien_co:04'][0];
    w.cast.day = w.cast.day > 15 ? w.cast.day - 7 : w.cast.day + 7;
    assert.match(joined(validate({ witnessInputs: wi })), /witness-verification\.json was produced for other units/);
});

test('tamper 11 (engine): the re-cast of a changed birth input fails on the engine', engine, () => {
    const { doc } = build();
    const u = clone(docUnit(doc, 'thien_co:04'));
    const w = u.witnesses.find((x) => x.role === 'POSITIVE');
    w.cast.day = w.cast.day > 15 ? w.cast.day - 7 : w.cast.day + 7;
    const r = LIB.verifyWitnesses({ units: [u], relations: doc.relations });
    assert.ok(r.summary.failures > 0, 'a changed birth day must change the cast facts or the result');
});

test('tamper 12: an entailedArms entry whose LIVE_PEER relation is removed is refused', () => {
    const s = srcWith((x) => { x.RELATIONS = x.RELATIONS.filter((r) => !(r.left === 'thien_co:08' && r.right === 'thien_co:04' && r.peerEffect === 'LIVE_PEER')); });
    assert.match(joined(validate({ src: s })), /thien_co:08: entailed arm thien_co:04 has no (convention )?LIVE_PEER relation/);
});

test('tamper 13 (engine): a changed tuHoaProfiles carrier is refused by the profile recomputation', engine, () => {
    const { doc } = build();
    const u = doc.units.find((x) => x.witnesses.some((w) => w.tuHoaProfiles));
    const w = clone(u.witnesses.find((x) => x.tuHoaProfiles));
    assert.deepEqual(LIB.tuHoaProblems(LIB.castChart(w.cast).chart, w), [], 'the unchanged record recomputes');
    const slot = Object.keys(w.tuHoaProfiles.profiles['RUNTIME_ENGINE'])[0];
    w.tuHoaProfiles.profiles['RUNTIME_ENGINE'][slot].carrier = 'tu_vi_x';
    assert.match(joined(LIB.tuHoaProblems(LIB.castChart(w.cast).chart, w)), /RUNTIME_ENGINE .*: carrier tu_vi_x, recomputed/);
});

test('tamper 14: dropping a unit leaves its plan clause uncovered', () => {
    const s = srcWith((x) => { x.UNITS = x.UNITS.filter((u) => u.id !== 'thien_co:17'); x.RELATIONS = x.RELATIONS.filter((r) => r.left !== 'thien_co:17' && r.right !== 'thien_co:17'); });
    assert.match(joined(validate({ src: s })), /plan clause M3B1-thien_co-\d+ has no unit and no identity record/);
});

test('tamper 15: M3W2A-WITNESS-VARIANT removed from the registry is refused', () => {
    const local = json('conventions.local.json').conventions.filter((c) => c.id !== 'M3W2A-WITNESS-VARIANT');
    assert.match(joined(validate({ localConventions: local })), /convention M3W2A-WITNESS-VARIANT is used but missing from conventions\.local\.json/);
});

test('tamper 16: the SCAN_S90 alternative removed from thien_co:07 is refused', () => {
    const s = srcWith((x) => {
        const strip = (n) => { if (!n) return; if (n._alt) n._alt = n._alt.filter((a) => a.id !== 'SCAN_S90'); (n.items || []).forEach(strip); strip(n.item); };
        const u = unit(x, 'thien_co:07');
        strip(u.condition); strip(u.exclusion);
    });
    const p = joined(validate({ src: s }));
    assert.match(p, /thien_co:07: variantEvidence without the SCAN_S90 alternative/);
    assert.match(p, /thien_co:07 .*: alternative result M3W2A-WITNESS-VARIANT\/SCAN_S90/);
});

// ---- further layers
test('tamper: a released unit, an evaluative number and a stale verification are refused', () => {
    const doc = json('wave2a-units.json');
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
    const doc = json('wave2a-units.json');
    const u = docUnit(doc, 'thien_co:04');
    u.witnesses.find((w) => w.role === 'POSITIVE').expected = 'DOES_NOT_APPLY';
    u.witnesses.find((w) => w.role === 'NEGATIVE').expected = 'APPLIES';
    const p = joined(checkDoc(doc));
    assert.match(p, /a POSITIVE witness cannot be DOES_NOT_APPLY/);
    assert.match(p, /a NEGATIVE witness must be DOES_NOT_APPLY/);
});

test('the packet counts, READY units and the single migration unit are the reviewed ones', () => {
    const doc = json('wave2a-units.json');
    assert.deepEqual(doc.units.filter((u) => u.encodeStatus === 'READY').map((u) => u.unitId).sort(), ['M3:menh:thien_luong:06b']);
    const m = doc.units.filter((u) => u.encodeStatus === 'MIGRATION_PENDING');
    assert.deepEqual(m.map((u) => u.unitId), ['M3:menh:thien_luong:13']);
    assert.equal(m[0].existingEncoding.candidateId, 'CSI-v2-thien_dong-menh-24');
    assert.equal(m[0].encodeStatusIfNew, 'READY_PENDING_DECISION');
    assert.ok(m[0].alternatives.some((a) => a.convention === 'EX-4' && a.alternative.startsWith('WHICH_ENTRY_THIEN_DONG')));
    assert.ok(!doc.units.some((u) => u.encodeStatus === 'READY' && u.blockers.some((b) => /^D-/.test(b))));
});

// ---- review fixes (H1, M1-M3)
test('H1: thien_co:17 is not READY; its CONTESTED witness names M3W2A-EX-DOMAIN as decisive and ENTAILED_AS_ARM gives APPLIES', () => {
    const doc = json('wave2a-units.json');
    const u = docUnit(doc, 'thien_co:17');
    assert.equal(u.encodeStatus, 'READY_PENDING_DECISION');
    assert.ok(u.blockers.includes('D-8 (M3W2A-EX-DOMAIN clause c via LIVE_PEER thien_co:09)'));
    const w = u.witnesses.find((x) => x.expected === 'CONTESTED');
    assert.deepEqual(w.decisive, ['M3W2A-EX-DOMAIN']);
    assert.equal(w.alternativeResults['M3W2A-EX-DOMAIN/ENTAILED_AS_ARM@relation:$'], 'APPLIES');
    const w09 = docUnit(doc, 'thien_co:08').witnesses.find((x) => x.expected === 'CONTESTED');
    assert.equal(w09.alternativeResults['M3W2A-EX-DOMAIN/ENTAILED_AS_ARM@exclusion:$'], 'EXCLUDED');
});

test('H1 invariant: a READY unit with a convention-created LIVE_PEER is refused (builder and validator)', () => {
    const s = srcWith((x) => { unit(x, 'thien_co:17').encodeStatus = 'READY'; });
    assert.match(joined(validate({ src: s })), /thien_co:17: READY but depends on an owner decision/);
    const doc = json('wave2a-units.json');
    docUnit(doc, 'thien_co:17').encodeStatus = 'READY';
    docUnit(doc, 'thien_co:17').blockers = [];
    assert.match(joined(validate({ doc })), /thien_co:17: READY unit with a convention-created LIVE_PEER/);
});

test('H1: a convention relation without its ENTAILED_AS_ARM alternative is refused', () => {
    const doc = json('wave2a-units.json');
    const u = docUnit(doc, 'thien_luong:17a');
    u.alternatives = u.alternatives.filter((a) => !a.alternative.startsWith('ENTAILED_AS_ARM'));
    assert.match(joined(validate({ doc })), /thien_luong:17a: no M3W2A-EX-DOMAIN\/ENTAILED_AS_ARM alternative dropping M3:menh:thien_luong:17b/);
});

test('M1/M2: the conjunctive 加-list and the 見 zone readings are recorded alternatives', () => {
    const doc = json('wave2a-units.json');
    assert.ok(docUnit(doc, 'thien_co:04').alternatives.some((a) => a.convention === 'DSP-12' && a.alternative === 'PAIR_CONJUNCTIVE'));
    const a06 = docUnit(doc, 'thien_co:06').alternatives.map((a) => `${a.convention}/${a.alternative}`);
    assert.ok(a06.includes('DSP-64/ZONE_TAM_PHUONG') && a06.includes('DSP-59/ALL_MEMBERS'));
    assert.ok(docUnit(doc, 'thien_co:06').blockers.includes('DSP-64'));
});

test('M3: the SEAT_LIST x D-1 combination is generated and a Thiên Lương 陷 clause can MATCH under it', () => {
    const doc = json('wave2a-units.json');
    const u = docUnit(doc, 'thien_luong:05b');
    const w = u.witnesses.find((x) => x.role === 'POSITIVE');
    assert.equal(w.alternativeResults['SCH.BRIGHTNESS/SEAT_LABEL_OWN_TABLE×M3W2A-341-READING/SEAT_LIST@both:$'], 'APPLIES');
    assert.equal(SRC.seatValue('thien_luong', { _w: '陷地' }, 'Thân', 'M3W2A-341-READING/SEAT_LIST'), 'MATCH');
    assert.equal(SRC.seatValue('thien_luong', { _w: '陷地' }, 'Thân'), 'UNRESOLVED');
});

test('M3: a seat-label variant alternative removed is refused', () => {
    const doc = json('wave2a-units.json');
    const u = docUnit(doc, 'thien_luong:05a');
    u.alternatives = u.alternatives.filter((a) => !a.alternative.startsWith('SEAT_LABEL_OWN_TABLE×'));
    assert.match(joined(validate({ doc })), /thien_luong:05a: needs exactly one SEAT_LABEL_OWN_TABLE×M3W2A-341-READING\/SEAT_LIST alternative/);
});
