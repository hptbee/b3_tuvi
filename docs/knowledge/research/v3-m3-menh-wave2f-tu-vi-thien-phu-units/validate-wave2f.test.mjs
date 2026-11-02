// node --test validate-wave2f.test.mjs — tamper tests: each mutation must make the validator (or the builder) fail.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './validate-wave2f.mjs';
import { build, serialize } from './build-units.mjs';
import * as SRC from './units.src.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const lf = (t) => t.replace(/\r\n/g, '\n');
const unitsText = lf(readFileSync(join(HERE, 'wave2f-units.json'), 'utf8'));
const verification = JSON.parse(lf(readFileSync(join(HERE, 'witness-verification.json'), 'utf8')));
const fresh = () => JSON.parse(unitsText);
const run = (doc, extra = {}) => validate(doc, { verification, unitsText, ...extra });
const unit = (doc, id) => doc.units.find((u) => u.unitId === `M3:menh:${id}`);

test('committed packet validates and is current', () => {
    assert.deepEqual(run(fresh()), []);
    const { doc, errors } = build();
    assert.deepEqual(errors, []);
    assert.equal(serialize(doc), unitsText);
    assert.equal(verification.summary.unitsSha256, createHash('sha256').update(unitsText, 'utf8').digest('hex'));
});

const tampers = {
    'one clause character': (d) => { unit(d, 'thien_phu:05').clause = unit(d, 'thien_phu:05').clause.replace('己', '戊'); },
    'a line hash': (d) => { unit(d, 'tu_vi:09').locator.lfLineSha256 = '0'.repeat(64); },
    'a unit removed': (d) => { d.units = d.units.filter((u) => u.unitId !== 'M3:menh:thien_phu:06a'); },
    'a unit demoted from READY': (d) => { Object.assign(unit(d, 'tu_vi:19b'), { encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8'] }); },
    'a convention smuggled into a READY unit': (d) => { unit(d, 'thien_phu:06a').conventions.push({ id: 'DSP-59', side: 'condition', path: '$' }); },
    'a legacy successor binding dropped': (d) => { unit(d, 'thien_phu:06b').legacySuccessorOf = null; },
    'a legacy candidate of another line claimed': (d) => { unit(d, 'tu_vi:09').legacySuccessorOf.candidateIds = ['CSI-v1-tu_vi-menh-19']; },
    'a unit turned into a migration': (d) => { unit(d, 'thien_phu:05').encodeStatus = 'MIGRATION_PENDING'; },
    'publication not WITHHELD': (d) => { unit(d, 'tu_vi:19b').publication = 'RELEASED'; },
    'sourceFidelity claimed': (d) => { unit(d, 'tu_vi:09').status.sourceFidelity = 'VERIFIED'; },
    'a host-absent negative removed': (d) => { const u = unit(d, 'tu_vi:19b'); u.witnesses = u.witnesses.filter((w) => w.id !== 'negative_absent'); },
    'a packet plan row hidden': (d) => { d.planCoverage[0].notAuthored.pop(); },
    'a whole-cell NOT_AUTHORED record removed': (d) => { d.notAuthored = d.notAuthored.filter((n) => n.cell !== 'menh:thien_phu'); },
    'an external relation condition changed': (d) => { d.relations.find((r) => r.external).external.condition = { op: 'star_present', target: 'menh', starId: 'tu_vi' }; },
    'an external relation pointer changed': (d) => { d.relations.find((r) => r.external).external.specsPointer = '/candidates/0'; },
    'a relation to an unknown wave 2d unit': (d) => { d.relations.find((r) => r.right?.startsWith('M3W2:')).right = 'M3W2:menh:tu_vi:99'; },
    'a relation rule removed': (d) => { delete d.relations[0].rule; },
    'a LIVE_PEER downgraded': (d) => { const r = d.relations.find((x) => x.peerEffect === 'LIVE_PEER'); r.peerEffect = 'SHOWN_TOGETHER'; },
    'an R5 co-host relation removed': (d) => { d.relations = d.relations.filter((r) => r.right !== 'M3:menh:liem_trinh:25'); },
    'an R5 co-host relation to an unknown wave 2b unit': (d) => { d.relations.find((r) => r.right === 'M3:menh:liem_trinh:25').right = 'M3:menh:liem_trinh:99'; },
    'an R5 co-host witness removed': (d) => { const u = unit(d, 'thien_phu:05'); u.witnesses = u.witnesses.filter((w) => w.id !== 'contested_r5_vu_khuc'); },
    'a CONTESTED witness without live peers': (d) => { delete unit(d, 'thien_phu:05').witnesses.find((w) => w.id === 'contested_zone').livePeers; },
};
for (const [name, f] of Object.entries(tampers)) test(`tamper: ${name}`, () => { const d = fresh(); f(d); assert.ok(run(d).length > 0); });

// Targeted tampers: the named check itself fires (not only a side effect such as a changed count).
const fires = (f, re) => { const d = fresh(); f(d); const e = run(d); assert.ok(e.some((m) => re.test(m)), e.join(' | ')); };
test('targeted: READY with blockers', () => fires((d) => { unit(d, 'tu_vi:09').blockers = ['D-1']; }, /READY with blockers/));
test('targeted: migration', () => fires((d) => { unit(d, 'tu_vi:09').encodeStatus = 'MIGRATION_PENDING'; }, /is a migration/));
test('targeted: plan coverage', () => fires((d) => { d.planCoverage[1].authored.pop(); }, /planCoverage|authored \+ notAuthored/));
test('targeted: external SPECS condition', () => fires((d) => { d.relations.find((r) => r.external).external.condition = { op: 'and', items: [] }; }, /external condition differs from SPECS/));
test('targeted: external candidate of another cell', () => fires((d) => { const r = d.relations.find((x) => x.external && x.left.includes('thien_phu')); r.external.specsPointer = '/candidates/9'; r.external.candidateId = 'CSI-v1-tu_vi-menh-10'; r.external.condition = JSON.parse(JSON.stringify(r.external.condition)); }, /SPECS pointer|same cell|differs from SPECS/));
test('targeted: relation rule', () => fires((d) => { d.relations[0].rule = 'R9'; }, /rule and basis/));
test('targeted: a failing verification row', () => {
    const rows = verification.rows.map((r, i) => (i ? r : { ...r, ok: false }));
    const e = run(fresh(), { verification: { ...verification, rows } });
    assert.ok(e.some((m) => /failing row/.test(m)));
});

test('tamper: verification bound to other bytes', () => {
    assert.ok(run(fresh(), { verification: { ...verification, summary: { ...verification.summary, unitsSha256: 'f'.repeat(64) } } }).length > 0);
});
test('tamper: verification with a failure', () => {
    assert.ok(run(fresh(), { verification: { ...verification, summary: { ...verification.summary, failures: 1 } } }).length > 0);
});
test('tamper (builder): READY with blockers', () => {
    const units = SRC.UNITS.map((u) => (u.id !== 'tu_vi:09' ? u : { ...u, blockers: ['D-8'] }));
    const { errors } = build({ src: { ...SRC, UNITS: units } });
    assert.ok(errors.some((e) => /READY/.test(e)));
});
test('tamper (builder): a node without an explicit origin', () => {
    const units = SRC.UNITS.map((u) => (u.id !== 'thien_phu:05' ? u : { ...u, condition: { ...u.condition, items: u.condition.items.map((n, i) => (i ? n : (({ _o, ...rest }) => rest)(n))) } }));
    const { errors } = build({ src: { ...SRC, UNITS: units } });
    assert.ok(errors.some((e) => /origin/.test(e)));
});
test('tamper (builder): a clause that is not a literal substring of its line', () => {
    const units = SRC.UNITS.map((u) => (u.id !== 'tu_vi:19b' ? u : { ...u, clause: `${u.clause}改` }));
    const { errors } = build({ src: { ...SRC, UNITS: units } });
    assert.ok(errors.some((e) => /substring/.test(e)));
});
test('tamper (builder): a legacy candidate that is not primary on the unit line', () => {
    const units = SRC.UNITS.map((u) => (u.id !== 'thien_phu:06a' ? u : { ...u, legacy: ['CSI-v1-thien_phu-menh-12'] }));
    const { errors } = build({ src: { ...SRC, UNITS: units } });
    assert.ok(errors.some((e) => /not primary/.test(e)));
});
test('tamper (builder): a plan row neither authored nor covered by NOT_AUTHORED', () => {
    const { errors } = build({ src: { ...SRC, NOT_AUTHORED: SRC.NOT_AUTHORED.filter((n) => n.cell !== 'menh:tu_vi') } });
    assert.ok(errors.some((e) => /neither authored nor covered/.test(e)));
});
test('tamper (builder): an extCandidate of another star', () => {
    const rels = SRC.RELATIONS.map((r, i) => (i ? r : { ...r, extCandidate: 'CSI-v1-thien_phu-menh-12' }));
    const { errors } = build({ src: { ...SRC, RELATIONS: rels } });
    assert.ok(errors.some((e) => /is not a tu_vi candidate/.test(e)));
});
test('tamper (builder): a relation to an unknown wave 2d unit', () => {
    const rels = SRC.RELATIONS.map((r) => (r.right === 'M3W2:menh:tu_vi:17a' ? { ...r, right: 'M3W2:menh:tu_vi:98' } : r));
    const { errors } = build({ src: { ...SRC, RELATIONS: rels } });
    assert.ok(errors.some((e) => /unknown unit M3W2:menh:tu_vi:98/.test(e)));
});
test('tamper (builder): an unknown relation rule R6', () => {
    const rels = SRC.RELATIONS.map((r) => (r.right === 'M3:menh:liem_trinh:25' ? { ...r, rule: 'R6' } : r));
    const { errors } = build({ src: { ...SRC, RELATIONS: rels } });
    assert.ok(errors.some((e) => /rule R6/.test(e)));
});
test('tamper (builder): an R5 relation to an unknown wave 2b unit', () => {
    const rels = SRC.RELATIONS.map((r) => (r.right === 'M3:menh:liem_trinh:25' ? { ...r, right: 'M3:menh:liem_trinh:99' } : r));
    const { errors } = build({ src: { ...SRC, RELATIONS: rels } });
    assert.ok(errors.some((e) => /unknown unit M3:menh:liem_trinh:99/.test(e)));
});
test('R5 co-host peers are LIVE_PEERs of thien_phu:05 and thien_phu:06b only', () => {
    const r5 = fresh().relations.filter((r) => r.rule === 'R5');
    assert.equal(r5.length, 12);
    assert.ok(r5.every((r) => r.peerEffect === 'LIVE_PEER' && r.relationStatus === 'UNRESOLVED' && r.type === null));
    assert.deepEqual([...new Set(r5.map((r) => r.left))].sort(), ['M3:menh:thien_phu:05', 'M3:menh:thien_phu:06b']);
});
