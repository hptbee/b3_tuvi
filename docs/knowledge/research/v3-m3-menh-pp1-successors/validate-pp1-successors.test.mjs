// node --test docs/knowledge/research/v3-m3-menh-pp1-successors/validate-pp1-successors.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, contrary } from './validate-pp1-successors.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..', '..', '..');
const load = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8').replace(/\r\n/g, '\n'));
const P = 'docs/knowledge/research/v3-m3-menh-pp1-successors/';
const base = () => ({ packet: load(`${P}pp1-successor-units.json`), verification: load(`${P}witness-verification.json`), reachability: load(`${P}reachability.json`),
    artifact: load('backend/src/knowledge/v3Release/v3-release.v1.json') });
const has = (errors, re) => errors.some((e) => re.test(e));

test('the committed packet validates', () => { assert.deepEqual(validate(base()), []); });

test('R-PP1 polarity: the named clauses are contrary, same-direction clauses are not', () => {
    const w1 = load('docs/knowledge/research/v3-m3-menh-wave1a-units/menh-wave1a-units.json'), w2 = load('docs/knowledge/research/v3-m3-menh-wave2b-units/wave2b-units.json');
    const pq = (n) => w1.units.find((u) => u.unitId === `P2M3:pha_quan:menh:${n}`), ts = (n) => w2.units.find((u) => u.unitId === `M3:menh:that_sat:${n}`);
    assert.equal(contrary(pq('04a'), pq('04c')), true);
    assert.equal(contrary(pq('04a'), pq('22')), true);
    assert.equal(contrary(pq('05'), pq('24a')), true);
    assert.equal(contrary(pq('12'), pq('23')), true);
    assert.equal(contrary(pq('14'), pq('21b')), true);
    assert.equal(contrary(ts('19'), ts('09a')), true);
    assert.equal(contrary(pq('12'), pq('24b')), false);
    assert.equal(contrary(pq('04a'), pq('21c')), false);
    assert.equal(contrary(ts('19'), ts('20')), false);
});

test('a changed condition is rejected', () => {
    const b = base(); b.packet.units[0].condition = { op: 'star_present', target: 'menh', starId: 'pha_quan' };
    const e = validate(b); assert.ok(has(e, /differs from a rebuild/)); assert.ok(has(e, /condition side changed/));
});

test('a contrary clause live on the same charts but unrelated is rejected (completeness)', () => {
    const b = base(); b.reachability.perSuccessor['P2M3:pha_quan:menh:05'].coLive['P2M3:pha_quan:menh:24b'] = 3;
    assert.ok(has(validate(b), /contrary clause P2M3:pha_quan:menh:24b is live on 3/));
});

test('a servable sweep chart is rejected', () => {
    const b = base(); b.reachability.perSuccessor['M3:menh:that_sat:19'].results.APPLIES = 1;
    assert.ok(has(validate(b), /servable/));
});

test('a dead relation is rejected', () => {
    const b = base(); delete b.reachability.perSuccessor['P2M3:pha_quan:menh:12'].coLive['P2M3:pha_quan:menh:20'];
    assert.ok(has(validate(b), /12↔P2M3:pha_quan:menh:20: dead relation/));
});

test('a relation touching a released record is rejected', () => {
    const b = base();
    const id = 'v3u-' + Buffer.from('P2M3:pha_quan:menh:23', 'utf8').toString('base64url');
    b.artifact.candidates.push({ candidateId: id, publication: 'released' });
    assert.ok(has(validate(b), /touches the released record P2M3:pha_quan:menh:23/));
});

test('a witness verification failure is rejected', () => {
    const b = base(); b.verification.counts.failures = 1;
    assert.ok(has(validate(b), /witness verification has failures/));
});

test('an arm that could MATCH (EXCLUDE) is rejected', () => {
    const b = base(); const u = b.packet.units.find((x) => x.unitId === 'P2M3:pha_quan:menh:05');
    u.exclusion = { op: 'or', items: [{ op: 'native_sex', sex: 'male' }, u.exclusion.items[1]] };
    assert.ok(has(validate(b), /an arm can MATCH/));
});
