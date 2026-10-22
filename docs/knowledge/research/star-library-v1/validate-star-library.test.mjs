// Tests for validate-star-library.mjs. Run from any directory:
// node --test docs/knowledge/research/star-library-v1/validate-star-library.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EXPECTED_STATUS, PACKET_DIR, REPO_ROOT, checkPacket, rangeSha256, sha256 } from './validate-star-library.mjs';

function withTempDir(fn) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'starlib-'));
  try { return fn(d); } finally { fs.rmSync(d, { recursive: true, force: true }); }
}
const checkEdited = (edit, options) => withTempDir((d) => {
  for (const f of fs.readdirSync(PACKET_DIR)) fs.copyFileSync(path.join(PACKET_DIR, f), path.join(d, f));
  const lib = JSON.parse(fs.readFileSync(path.join(PACKET_DIR, 'STAR_LIBRARY.json'), 'utf8'));
  edit(lib);
  fs.writeFileSync(path.join(d, 'STAR_LIBRARY.json'), `${JSON.stringify(lib, null, 2)}\n`);
  return checkPacket(d, options).join('\n');
});

test('the committed packet passes', () => {
  assert.deepEqual(checkPacket(), []);
});

test('hash method is LF-joined lines without a trailing newline', () => {
  assert.equal(rangeSha256(['a', 'b', 'c'], 2, 3), sha256('b\nc'));
});

test('bad files fail', () => withTempDir((d) => {
  fs.writeFileSync(path.join(d, 'README.md'), 'x\r\n');
  fs.writeFileSync(path.join(d, 'STAR_LIBRARY.json'), '{"schema":"other","approved":true,"records":[]}\n');
  fs.writeFileSync(path.join(d, 'scan.pdf'), 'x\n');
  fs.writeFileSync(path.join(d, 'note.md'), '一二三四五六\n');
  const p = checkPacket(d).join('\n');
  for (const re of [/CR line ending/, /forbidden claim/, /unexpected file type/, /Han run of 6/, /schema must be/, /14 main stars/]) assert.match(p, re);
}));

test('traceability, release and editorial guards fail on unsafe edits', () => {
  const cases = [
    [(l) => { l.records[0].themes[0].evidence[0].lfSha256 = '0'.repeat(64); }, /lfSha256 does not match/],
    [(l) => { l.records[0].themes[0].evidence[0].source = 'NOPE'; }, /unknown source NOPE/],
    [(l) => { l.records[1].status = { ...EXPECTED_STATUS, sourceReview: 'AI_CROSS_REVIEWED' }; }, /non-granting research vocabulary/],
    [(l) => { l.records[2].entryScope = 'star_in_palace'; }, /general educational/],
    [(l) => { l.records[3].attributes.dipper.value = 'tay_dau'; }, /dipper value invalid/],
    [(l) => { l.records[4].attributes.governs = { ...l.records[4].attributes.governs, palaceIds: ['menh_than'] }; }, /governs palaceIds invalid/],
    [(l) => { const a = l.records[5].attributes.element; a.parse = 'ambiguous'; a.confidence = 'MEDIUM'; }, /ambiguous parse must have LOW/],
    [(l) => { l.records[6].disputedReadings = [{ state: 'SETTLED', alternatives: ['x'], affects: [], evidence: [] }]; }, /known state and two alternatives/],
    [(l) => { l.records[6].disputedReadings[0].affects = ['brightness']; }, /affects list of attribute keys/],
    [(l) => { l.records[7].excludedScopes = [{ kind: 'fortune', evidence: [] }]; }, /unknown excluded scope kind/],
    [(l) => { l.records[8].limitationsVi = []; }, /limitationsVi required/],
    [(l) => { l.records[9].recordId = 'x'; }, /recordId must be/],
    [(l) => { l.records[0].attributes.element.agreesWithLegacy = !l.records[0].attributes.element.agreesWithLegacy; }, /agreesWithLegacy inconsistent/],
    [(l) => { l.records[0].editorial.secondReview = 'human_reviewed'; }, /secondReview must be pending or ai_reviewed/],
    [(l) => { l.sourceFiles.W2.sourceId = 'unregistered-source'; }, /sourceId not registered/]
  ];
  for (const [edit, re] of cases) assert.match(checkEdited(edit), re);
});

test('the rights overlap check fails closed when the legacy seed is missing', () => withTempDir((root) => {
  fs.mkdirSync(path.join(root, 'docs/knowledge'), { recursive: true });
  fs.copyFileSync(path.join(REPO_ROOT, 'docs/knowledge/sources.json'), path.join(root, 'docs/knowledge/sources.json'));
  assert.match(checkEdited(() => {}, { root }), /legacy seed missing/);
}));
