// node --test docs/knowledge/research/phutinh-sources-wave3/validate.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { HERE, FREEZE, renderAll, validate, readLocal, nextFreeze, sha256 } from './lib.mjs';

const clone = (o) => JSON.parse(JSON.stringify(o));
const setup = () => {
  const r = renderAll();
  const onDisk = Object.fromEntries(Object.keys(r.files).map((n) => [n, fs.readFileSync(path.join(HERE, n), 'utf8')]));
  const freeze = JSON.parse(fs.readFileSync(path.join(HERE, FREEZE), 'utf8'));
  return { r, onDisk, freeze, ext: readLocal('external-leads.authored.json'), rows: readLocal('rows.authored.json') };
};

test('committed packet validates', () => {
  const { r, onDisk, freeze, ext, rows } = setup();
  assert.deepEqual(validate(r, onDisk, freeze, ext, rows), []);
});

test('every row is a repository witness line with a matching prefix and hash', () => {
  const { r } = setup();
  for (const s of r.sourcesDoc.rows) {
    assert.ok(['J2', 'J3'].includes(s.witness), s.rowId);
    assert.equal(s.prefixMatches, true, s.rowId);
    assert.match(s.lineSha256, /^[0-9a-f]{64}$/);
  }
});

test('upgrades never come from external leads and never downgrade', () => {
  const { r } = setup();
  const byRow = Object.fromEntries(r.sourcesDoc.rows.map((s) => [s.rowId, s]));
  for (const c of r.cellsDoc.cells) {
    if (c.wave3Status === 'SOURCE_READY' && c.baselineStatus !== 'SOURCE_READY') {
      assert.ok(c.readyRowIds.length > 0);
      for (const id of c.readyRowIds) assert.equal(byRow[id].disposition, 'READY');
    }
    if (c.baselineStatus === 'RELEASED') assert.equal(c.wave3Status, 'RELEASED');
  }
});

test('freeze is add-only: a changed frozen digest fails', () => {
  const { r, onDisk, freeze, ext, rows } = setup();
  const f = clone(freeze);
  const first = Object.keys(f.rows)[0];
  f.rows[first] = sha256('tampered');
  assert.ok(validate(r, onDisk, f, ext, rows).some((e) => e.startsWith('FROZEN_ROW_CHANGED')));
});

test('freeze is add-only: a removed frozen row fails', () => {
  const { r, onDisk, freeze, ext, rows } = setup();
  const f = clone(freeze);
  f.rows['W3-J2-L999999'] = sha256('ghost');
  assert.ok(validate(r, onDisk, f, ext, rows).some((e) => e.startsWith('FROZEN_ROW_REMOVED')));
});

test('nextFreeze keeps existing digests', () => {
  const { r, freeze } = setup();
  const f = clone(freeze);
  const first = Object.keys(f.rows)[0];
  f.rows[first] = 'kept';
  assert.equal(nextFreeze(f, r.sourcesDoc, r.cellsDoc).rows[first], 'kept');
});

test('external leads may not carry quotes or long strings', () => {
  const { r, onDisk, freeze, ext, rows } = setup();
  const e = clone(ext);
  const repo = e.repositories[0];
  const key = Object.keys(repo.leads)[0];
  repo.leads[key][0].quote = 'x';
  assert.ok(validate(r, onDisk, freeze, e, rows).some((m) => m.startsWith('EXT_FIELD')));
});

test('a non-repository witness row is rejected', () => {
  const { r, onDisk, freeze, ext, rows } = setup();
  const w = clone(rows);
  w.rows[0].witness = 'EXT';
  assert.ok(validate(r, onDisk, freeze, ext, w).some((m) => m.startsWith('ROW_NOT_REPO_WITNESS')));
});

test('stale generated files are detected', () => {
  const { r, onDisk, freeze, ext, rows } = setup();
  const d = { ...onDisk, 'cells.generated.json': '{}' };
  assert.ok(validate(r, d, freeze, ext, rows).some((m) => m.startsWith('GENERATED_STALE')));
});

test('OD-SUP-KV-01(c): no Khôi/Việt cell is SOURCE_READY from a pair line', () => {
  const { r } = setup();
  for (const c of r.cellsDoc.cells.filter((x) => ['thien_khoi', 'thien_viet'].includes(x.starId))) {
    if (c.baselineStatus === 'NO_SOURCE' || c.baselineStatus === 'SOURCE_LIMITED') assert.notEqual(c.wave3Status, 'SOURCE_READY', `${c.starId}:${c.palaceId}`);
  }
});

test('joint-subject rows never make a cell SOURCE_READY on their own', () => {
  const { r } = setup();
  const byRow = Object.fromEntries(r.sourcesDoc.rows.map((s) => [s.rowId, s]));
  for (const c of r.cellsDoc.cells) for (const id of c.readyRowIds) assert.equal(byRow[id].domainGate, null, id);
});
