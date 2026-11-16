// node --test docs/engineering/supporting-campaign/contextual-wave-3/validate.test.mjs
// Tamper cases for the wave 3 author packet. In owner-directed development mode this file was written, not run.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAll, readOnDisk, validate, lintEditorial, defaultRead, INPUTS, nextFreeze } from './lib.mjs';

const clone = (o) => structuredClone(o);
const setup = (readText = defaultRead) => { const built = buildAll(readText); const { onDisk, freeze } = readOnDisk(); return { built, onDisk, freeze }; };

test('committed packet validates with the expected counts', () => {
  const { built, onDisk, freeze } = setup();
  assert.deepEqual(validate(built, onDisk, freeze), []);
  assert.equal(built.totals.scopeCells, 46);
  assert.equal(built.totals.authoredCells + built.totals.skippedCells, 46);
  assert.equal(built.totals.newReleased, 0);
});

test('every proposal is WITHHELD, unreviewed, host-anchored and brightness-free', () => {
  const { built } = setup();
  for (const r of built.candidatesDoc.records) {
    assert.equal(r.status.publication, 'WITHHELD');
    assert.equal(r.status.editorialReview, 'REVIEW_NOT_PERFORMED');
    assert.ok(JSON.stringify(r.predicateProposal).includes(`"target":"${r.palaceId}","starId":"${r.starId}"`));
    assert.ok(!/brightness/.test(JSON.stringify([r.predicateProposal, r.exclusionProposal])));
  }
});

test('a status change is rejected', () => {
  const { built, onDisk, freeze } = setup();
  const b = clone(built); b.candidatesDoc.records[0].status.publication = 'RELEASED';
  assert.ok(validate(b, onDisk, freeze).some((e) => e.startsWith('CANDIDATE_STATUS')));
});

test('a dropped exclusion is rejected', () => {
  const { built, onDisk, freeze } = setup();
  const b = clone(built); const r = b.candidatesDoc.records.find((x) => x.exclusionProposal); r.exclusionProposal = null;
  assert.ok(validate(b, onDisk, freeze).some((e) => e.startsWith('EXCLUSION_DROPPED')));
});

test('public-text lint catches Han, status, address and unquoted certainty', () => {
  const { built } = setup();
  const base = built.candidatesDoc.records[0].editorial;
  const cases = [
    [(e) => { e.paragraphs[0] += ' 擎羊'; }, /HAN_IN_PUBLIC_TEXT/],
    [(e) => { e.cautionVi = 'Lời luận đã được duyệt.'; }, /STATUS_WORDING/],
    [(e) => { e.cautionVi = 'Bạn cần chú ý.'; }, /PERSONAL_ADDRESS/],
    [(e) => { e.paragraphs[0] = 'Cha mẹ sẽ mắc bệnh.'; }, /CERTAINTY_OUTSIDE_QUOTATION|WILL_NEAR_SENSITIVE/],
    [(e) => { e.detailVi = 'Bản quyền thuộc về tác giả.'; }, /RIGHTS_WORDING/]
  ];
  for (const [change, code] of cases) { const e = clone(base); change(e); assert.match(lintEditorial(e).join('|'), code); }
  assert.deepEqual(lintEditorial(base), []);
});

test('generated files must be fresh', () => {
  const { built, onDisk, freeze } = setup();
  assert.ok(validate(built, { ...onDisk, 'candidates.generated.json': '{}' }, freeze).some((e) => e.startsWith('GENERATED_STALE')));
});

test('freeze is add-only', () => {
  const { built, onDisk, freeze } = setup();
  const f1 = clone(freeze); const id = Object.keys(f1.records)[0]; f1.records[id].editorialDigest = '0'.repeat(64);
  assert.ok(validate(built, onDisk, f1).some((e) => e.startsWith('FROZEN_RECORD_CHANGED')));
  const f2 = clone(freeze); f2.records['SUP-CTX3:ghost:menh:J2-L1'] = { proposedUnitId: 'x', editorialDigest: 'x', recordDigest: 'x' };
  assert.ok(validate(built, onDisk, f2).some((e) => e.startsWith('FROZEN_RECORD_REMOVED')));
  const f3 = clone(freeze); f3.records[id].editorialDigest = 'kept';
  assert.equal(nextFreeze(f3, built).records[id].editorialDigest, 'kept');
});

test('a changed witness byte fails the input pin', () => {
  const read = (p) => (p === INPUTS.J2.path ? `${defaultRead(p)}x` : defaultRead(p));
  const built = buildAll(read);
  assert.ok(built.errors.some((e) => e.startsWith('PIN_MISMATCH J2')));
});
