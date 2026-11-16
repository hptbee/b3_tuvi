import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

test('P0 amendment audits all 17 Wave 4 records and retracts wrong-star co_than attributions', () => {
  const w4 = readJson('docs/knowledge/research/phutinh-sources-wave4/cells.generated.json');
  const am = readJson('docs/knowledge/research/phutinh-sources-wave4-amendment/amendments.authored.json');

  assert.equal(w4.count, 17);
  assert.equal(am.retractedRecords.length, 4);
  assert.equal(am.verifiedValidRecords.length, 13);

  const retractedSet = new Set(am.retractedRecords.map((r) => r.cell));
  const validSet = new Set(am.verifiedValidRecords.map((r) => r.cell));
  for (const c of w4.cells) {
    assert.ok(retractedSet.has(c.cell) !== validSet.has(c.cell), `must be partitioned: ${c.cell}`);
  }

  // Wrong-star & wrong-section guard: co_than must never be attributed to 問七殺星所主若何
  for (const r of am.retractedRecords) {
    assert.equal(r.starId, 'co_than');
    assert.equal(r.actualSubjectStarId, 'that_sat');
    assert.match(r.actualSection, /問七殺星所主若何/);
    assert.equal(r.revertedStatus, 'NO_SOURCE');
    assert.equal(r.transferredToChinhTinh, false);
  }

  // Verified records must match their own star section and palace keywords
  for (const v of am.verifiedValidRecords) {
    const rec = w4.cells.find((c) => c.cell === v.cell);
    assert.ok(rec);
    assert.ok(!rec.locator?.includes('問七殺星'), `wrong section on ${v.cell}`);
    assert.ok(v.palaceKeywords.some((kw) => rec.quote.includes(kw) || v.verifiedSection.includes(kw)), `palace mismatch on ${v.cell}`);
  }
});
