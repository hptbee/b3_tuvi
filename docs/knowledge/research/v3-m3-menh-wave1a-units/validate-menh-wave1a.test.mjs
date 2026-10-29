// node:test for the v3-m3-menh-wave1a-units packet: the committed packet validates; an independent plain-fs
// recomputation of the line hashes agrees; and deliberately wrong data is rejected (tampered hash, clause, witness
// result, birth input, observed facts, origin, publication, coverage).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { build, OUT, ROOT } from './build-units.mjs';
import { validate } from './validate-menh-wave1a.mjs';

const committed = JSON.parse(readFileSync(OUT, 'utf8'));
const copy = () => JSON.parse(JSON.stringify(committed));
const unit = (d, id) => d.units.find((u) => u.unitId === id);
const ONE = ['P2M3:pha_quan:menh:12'];

test('the committed packet rebuilds and validates (hashes, origins, witnesses reproduce on the engine)', () => {
    const { doc, errors } = build();
    assert.deepEqual(errors, []);
    assert.equal(JSON.stringify(doc, null, 1) + '\n', readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n'));
    assert.deepEqual(validate(committed), []);
});

test('independent recomputation: J2 file and line hashes, clauses, publication', () => {
    const text = readFileSync(join(ROOT, committed.inputs.j2.path), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(createHash('sha256').update(text).digest('hex'), 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7');
    const lines = text.split('\n');
    for (const u of committed.units) {
        assert.equal(createHash('sha256').update(lines[u.locator.line - 1]).digest('hex'), u.locator.lfLineSha256, u.unitId);
        assert.ok(lines[u.locator.line - 1].includes(u.clause), u.unitId);
        assert.equal(u.publication, 'WITHHELD');
    }
    assert.equal(committed.counts.units, 54);
    // Review M1/M2/M3: no unit on an existing locator or on an unruled packet convention is READY; the D-1 seat-label
    // alternative is recorded on every unit with a host brightness leaf.
    for (const u of committed.units) {
        if (u.existingEncoding) assert.equal(u.encodeStatus, 'MIGRATION_PENDING', u.unitId);
        if (u.conventions.some((c) => ['ATT-CONT', 'W1A-YEAR-PILLAR'].includes(c.id))) assert.notEqual(u.encodeStatus, 'READY', u.unitId);
        if (u.nodes.some((n) => n.op === 'brightness')) assert.ok(u.alternatives.some((a) => a.alternative.startsWith('SEAT_LABEL_OWN_TABLE')), u.unitId);
    }
    assert.ok(committed.units.every((u) => u.witnesses.filter((w) => w.slot === 'negative').length >= 2 && u.witnesses.some((w) => w.slot === 'positive')));
});

const rejects = (name, mutate, pattern, opts = { only: ONE }) => test(`rejects: ${name}`, () => {
    const d = copy(); mutate(d);
    const problems = validate(d, opts);
    assert.ok(problems.some((p) => pattern.test(p)), `expected a problem matching ${pattern}; got ${JSON.stringify(problems)}`);
});

rejects('a tampered line hash', (d) => { unit(d, ONE[0]).locator.lfLineSha256 = '0'.repeat(64); }, /line hash/);
rejects('a clause not in its line', (d) => { unit(d, ONE[0]).clause = '丙戊生人主福'; }, /not a substring/);
rejects('a tampered witness result', (d) => { unit(d, ONE[0]).witnesses[0].expected = 'DOES_NOT_APPLY'; }, /evaluation does not reproduce/);
rejects('a tampered decisive set', (d) => { unit(d, ONE[0]).witnesses[0].decisive = ['EX-4']; }, /evaluation does not reproduce/);
rejects('a tampered birth input', (d) => { const w = unit(d, ONE[0]).witnesses[0]; w.cast = { ...w.cast, year: w.cast.year + 1 }; }, /required facts fail|observed chart facts/);
rejects('tampered observed facts', (d) => { unit(d, ONE[0]).witnesses[0].observed.birthStem = 'Giáp'; }, /observed chart facts/);
rejects('a node without origin', (d) => { unit(d, ONE[0]).nodes[0].origin = undefined; }, /no valid origin/, { recast: false });
rejects('a released unit', (d) => { unit(d, ONE[0]).publication = 'RELEASED'; }, /WITHHELD/, { recast: false });
rejects('a missing negative witness', (d) => { const u = unit(d, ONE[0]); u.witnesses = u.witnesses.filter((w) => w.slot !== 'negative').concat(u.witnesses.filter((w) => w.slot === 'negative').slice(0, 1)); }, /two negative/, { recast: false });
rejects('an evaluative number', (d) => { unit(d, ONE[0]).score = 3; }, /forbidden evaluative key/, { recast: false });
rejects('a relation to an unknown unit', (d) => { d.relations[0].right = 'P2M3:pha_quan:menh:99'; }, /unknown unit/, { recast: false });
rejects('a tampered exclusion source line hash', (d) => { unit(d, 'P2M3:pha_quan:menh:11').exclusionSourceLines[0].lfLineSha256 = 'f'.repeat(64); }, /exclusion source line/, { recast: false });

test('rejects: a stale units JSON against the authored sources', () => {
    const { doc } = build({ units: [] });
    assert.notEqual(JSON.stringify(doc, null, 1) + '\n', readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n'));
});
