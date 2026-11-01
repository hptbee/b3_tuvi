// node --test validate-wave2e.test.mjs — tamper tests: each mutation must make the validator (or the builder) fail.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './validate-wave2e.mjs';
import { build, serialize } from './build-units.mjs';
import * as SRC from './units.src.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const lf = (t) => t.replace(/\r\n/g, '\n');
const unitsText = lf(readFileSync(join(HERE, 'wave2e-units.json'), 'utf8'));
const verification = JSON.parse(lf(readFileSync(join(HERE, 'witness-verification.json'), 'utf8')));
const corpus = JSON.parse(lf(readFileSync(join(HERE, 'corpus-evaluation.json'), 'utf8')));
const fresh = () => JSON.parse(unitsText);
const run = (doc, extra = {}) => validate(doc, { verification, corpus, unitsText, ...extra });
const unit = (doc, id) => doc.units.find((u) => u.unitId === `M3:menh:thien_dong:${id}`);

test('committed packet validates and is current', () => {
    assert.deepEqual(run(fresh()), []);
    const { doc, errors } = build();
    assert.deepEqual(errors, []);
    assert.equal(serialize(doc), unitsText);
    assert.equal(verification.summary.unitsSha256, createHash('sha256').update(unitsText, 'utf8').digest('hex'));
});

const tampers = {
    'one clause character': (d) => { unit(d, '06').clause = unit(d, '06').clause.replace('丁', '丙'); },
    'a line hash': (d) => { unit(d, '09').locator.lfLineSha256 = '0'.repeat(64); },
    'a unit covering a plan row removed': (d) => { d.units = d.units.filter((u) => !u.unitId.endsWith(':12')); },
    'thien_dong:04a made READY (B19D19 open)': (d) => { Object.assign(unit(d, '04a'), { encodeStatus: 'READY', blockers: [] }); },
    'a forbidden SEAT_LABEL_OWN_TABLE alternative': (d) => { unit(d, '02').alternatives.push({ convention: 'SCH.BRIGHTNESS', alternative: 'SEAT_LABEL_OWN_TABLE x', side: 'both', path: '$' }); },
    'a W2 MATCH seat set changed': (d) => { unit(d, '02').brightnessProjection[0].match = ['Tị']; },
    'a legacy successor binding dropped': (d) => { unit(d, '11').legacySuccessorOf = null; },
    'a J3 legacy candidate claimed': (d) => { unit(d, '10').legacySuccessorOf.candidateIds.push('CSI-v2-thien_dong-menh-28'); },
    'a unit turned into a migration': (d) => { unit(d, '07').encodeStatus = 'MIGRATION_PENDING'; },
    'publication not WITHHELD': (d) => { unit(d, '17').publication = 'RELEASED'; },
    'a host-absent negative removed': (d) => { const u = unit(d, '16a'); u.witnesses = u.witnesses.filter((w) => w.id !== 'negative_host_absent'); },
    'a packet dispute line hash': (d) => { d.packetDisputes[0].lines[0].lfLineSha256 = '1'.repeat(64); },
    'an external relation clause': (d) => { d.relations.find((r) => r.external).external.clause = '無此句'; },
};
for (const [name, f] of Object.entries(tampers)) test(`tamper: ${name}`, () => { const d = fresh(); f(d); assert.ok(run(d).length > 0); });

// Targeted tampers: the named check itself fires (not only a side effect such as a changed count).
const fires = (f, re) => { const d = fresh(); f(d); const e = run(d); assert.ok(e.some((m) => re.test(m)), e.join(' | ')); };
test('targeted: READY with blockers', () => fires((d) => { unit(d, '06').encodeStatus = 'READY'; }, /READY with blockers/));
test('targeted: migration', () => fires((d) => { unit(d, '07').encodeStatus = 'MIGRATION_PENDING'; }, /is a migration/));
test('targeted: plan row coverage', () => fires((d) => { d.units = d.units.filter((u) => !u.unitId.endsWith(':12')); }, /plan row M3B1-thien_dong-12 not covered/));
test('targeted: relation convention dropped from its blocker', () => fires((d) => { unit(d, '17').blockers = []; }, /relation blocker missing/));
test('targeted: ENTAILED_AS_ARM removed', () => fires((d) => { const u = unit(d, '06'); u.alternatives = u.alternatives.filter((a) => a.convention !== 'M3W2A-EX-DOMAIN'); }, /ENTAILED_AS_ARM/));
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
test('tamper (builder): a brightness leaf without source words', () => {
    const units = SRC.UNITS.map((u) => (u.id !== 'thien_dong:02' ? u : { ...u, condition: { ...u.condition, items: u.condition.items.map((n) => (n.op === 'brightness' ? (({ _sw, ...rest }) => rest)(n) : n)) } }));
    const { errors } = build({ src: { ...SRC, UNITS: units } });
    assert.ok(errors.some((e) => /source words/.test(e)));
});
test('tamper (builder): READY with blockers', () => {
    const units = SRC.UNITS.map((u) => (u.id !== 'thien_dong:06' ? u : { ...u, encodeStatus: 'READY' }));
    const { errors } = build({ src: { ...SRC, UNITS: units } });
    assert.ok(errors.some((e) => /READY/.test(e)));
});
