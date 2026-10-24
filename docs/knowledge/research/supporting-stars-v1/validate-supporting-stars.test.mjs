// Tests for validate-supporting-stars.mjs and the assembler. Run from any directory:
// node --test docs/knowledge/research/supporting-stars-v1/validate-supporting-stars.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PACKET_DIR, REPO_ROOT, checkPacket } from './validate-supporting-stars.mjs';
import { assembleFromFiles, serialize } from './assemble-supporting-stars.mjs';
import { contentDigestOf } from '../../../../backend/src/knowledge/stars/supportingStarContent.js';

function withCopy(edit) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'supstars-'));
  try {
    fs.cpSync(PACKET_DIR, d, { recursive: true });
    const file = path.join(d, 'SUPPORTING_STARS.json');
    const lib = JSON.parse(fs.readFileSync(file, 'utf8'));
    edit(lib, d);
    fs.writeFileSync(file, `${JSON.stringify(lib, null, 2)}\n`);
    return checkPacket({ dir: d, assembleCheck: false }).join('\n');
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
}

test('the committed packet passes and equals a fresh assembly', () => {
  assert.deepEqual(checkPacket(), []);
  assert.equal(fs.readFileSync(path.join(PACKET_DIR, 'SUPPORTING_STARS.json'), 'utf8'), serialize(assembleFromFiles(REPO_ROOT).packet));
});

test('every record is withheld research with traceable evidence and both polarities kept', () => {
  const lib = JSON.parse(fs.readFileSync(path.join(PACKET_DIR, 'SUPPORTING_STARS.json'), 'utf8'));
  for (const r of lib.records) {
    assert.equal(r.status.publicRelease, 'withheld_closed', r.starId);
    assert.equal(r.status.secondReview, 'pending', r.starId);
    assert.equal(r.contentDigest, contentDigestOf(r.publicContent), r.starId);
    // Brightness and governed palace are never carried as attributes.
    assert.ok(Object.keys(r.attributes).every((k) => ['element', 'dipper', 'transformation'].includes(k)), r.starId);
  }
  const unfavourable = lib.records.flatMap((r) => r.publicContent.facts.themes.filter((t) => t.polarity === 'unfavourable'));
  assert.ok(unfavourable.length > 0, 'unfavourable classical themes are served, not dropped');
  assert.ok(lib.records.every((r) => !['thien_khong', 'thien_khoi', 'thien_viet'].includes(r.starId)));
});

test('unsafe edits fail closed', () => {
  const cases = [
    [(l) => { l.records[0].themes[0].evidence[0].lfSha256 = '0'.repeat(64); }, /lfSha256 does not match/],
    [(l) => { l.records[1].status.publicRelease = 'owner_released'; }, /non-granting research vocabulary/],
    [(l) => { l.records[2].attributes.brightness = { value: 'M' }; }, /attribute brightness is not allowed/],
    [(l) => { l.records[3].classification.groupAttested = false; l.records[3].classification.groupVi = 'Lục sát'; }, /unattested group name/],
    [(l) => { const r = l.records[1]; r.publicContent.facts.themes = r.publicContent.facts.themes.filter((t) => t.polarity !== 'unfavourable'); }, /unfavourable theme is missing/],
    [(l) => { l.records[4].editorial.overviewVi = `${l.records[4].editorial.overviewVi} 擎羊`; }, /without Han/],
    [(l) => { l.records[5].editorial.sourceTextVisibleToAuthor = true; }, /independent wording/],
    [(l) => { l.records[6].themes[0].confidence = 'HIGH'; }, /confidence must be MEDIUM or LOW/],
    [(l) => { l.records[7].contentDigest = 'a'.repeat(64); }, /contentDigest does not recompute/],
    [(l) => { l.records[8].publicContent.sections[0].paragraphs[0] += ' sửa'; }, /deterministic derivation/],
    [(l) => { l.records.pop(); }, /supporting cohort in canonical order/],
    [(l) => { l.records[0].reviewerId = 'someone'; }, /governance key/],
    [(l) => { l.sourceFiles.W2.sourceId = 'not-registered'; }, /sourceId not registered/]
  ];
  for (const [edit, re] of cases) assert.match(withCopy(edit), re);
});
