import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { checkBytePinnedEol } from './check-byte-pinned-eol.mjs';

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
test('byte pin inventory detects new references, checkout CRLF, missing/conflicting attributes, bad pins and raw binary', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'byte-pins-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const git = (...a) => execFileSync('git', a, { cwd: root, stdio: 'pipe' });
  const write = (p, b) => { const f = path.join(root, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, b); };
  git('init', '-q');
  git('config', 'core.autocrlf', 'false');
  const lf = Buffer.from('first\nsecond\n'), binary = Buffer.from([0, 255, 10]);
  const ref = (p, b) => ({ path: p, hashMethod: 'FULL_FILE_BYTES', sha256: sha(b) });
  write('data/source.txt', lf); write('data/raw.bin', binary);
  write('contracts.json', JSON.stringify([ref('data/source.txt', lf), ref('data/raw.bin', binary)]));
  write('.gitattributes', '/data/source.txt text eol=lf\n/data/raw.bin -text\n');
  git('add', '.');
  const check = () => checkBytePinnedEol(root, []);
  assert.deepEqual(check(), { paths: 2, references: 2, problems: [] });

  write('data/source.txt', 'first\r\nsecond\r\n');
  assert.ok(check().problems.some(s => s.includes('exact SHA mismatch')));
  write('data/source.txt', lf);
  write('.gitattributes', '/data/raw.bin -text\n');
  assert.ok(check().problems.some(s => s.includes('missing or conflicting LF')));
  write('.gitattributes', '/data/source.txt text eol=lf\n/data/raw.bin -text\n');
  write('data/.gitattributes', 'source.txt eol=crlf\n');
  git('add', 'data/.gitattributes');
  assert.ok(check().problems.some(s => s.includes('eol=crlf')));
  write('data/.gitattributes', 'source.txt eol=lf\n');
  git('add','data/.gitattributes');
  assert.deepEqual(check().problems, []);
  write('data/.gitattributes', 'raw.bin text eol=lf\n');
  assert.ok(check().problems.some(s => s.includes('non-LF raw bytes')));
  write('data/.gitattributes', '');
  git('add','data/.gitattributes');
  write('data/source.txt', 'tampered\n');
  assert.ok(check().problems.some(s => s.includes('exact SHA mismatch')));
  write('data/source.txt', lf);
  write('data/new.txt', lf);
  write('contracts.json', JSON.stringify([ref('data/source.txt', lf), ref('data/raw.bin', binary), ref('data/new.txt', lf)]));
  git('add', 'data/new.txt', 'contracts.json');
  const next = check();
  assert.equal(next.paths, 3);
  assert.ok(next.problems.some(s => s.includes('data/new.txt: missing')));
  write('.gitattributes', '/data/source.txt text eol=lf\n/data/raw.bin -text\n/data/new.txt text eol=lf\n');
  git('add','.gitattributes');
  assert.deepEqual(check().problems, []);
  // Neither a machine-local info/attributes override nor JSON escaping may hide a missing repo rule.
  write('.gitattributes', '/data/raw.bin -text\n');
  git('add','.gitattributes');
  write('.git/info/attributes', '/data/source.txt text eol=lf\n/data/new.txt text eol=lf\n');
  assert.ok(check().problems.some(s => s.includes('local Git info/attributes')));
  fs.unlinkSync(path.join(root,'.git/info/attributes'));
  const escaped = JSON.stringify([ref('data/source.txt',lf)]).replace('FULL_FILE_BYTES', '\\u0046ULL_FILE_BYTES');
  write('contracts.json', escaped); git('add','contracts.json');
  assert.equal(check().paths,1);
  assert.ok(check().problems.some(s=>s.includes('data/source.txt: missing')));
  write('contracts.json','{}');
  const hidden = check();
  assert.equal(hidden.paths,1,'index reference cannot disappear from inventory');
  assert.ok(hidden.problems.some(s=>s.includes('JSON differs between index and working tree')));
  write('contracts.json',escaped);

  write('.gitattributes', '/data/source.txt text eol=lf\n/data/raw.bin -text\n/data/new.txt text eol=lf\n');
  git('add','.gitattributes');
  for (const sha256 of [null, undefined, 'bad']) {
    write('contracts.json', JSON.stringify([{hashMethod:'FULL_FILE_BYTES',path:'data/source.txt',sha256}]));
    assert.ok(check().problems.some(s => s.includes('invalid FULL_FILE_BYTES SHA-256')));
  }
  write('contracts.json', JSON.stringify([ref('data/source.txt', lf), {hashMethod:'FULL_FILE_BYTES',path:'../escape',sha256:sha(lf)}]));
  assert.ok(check().problems.some(s => s.includes('untracked or invalid')));
});


test('explicit exact-serialization LF contract rejects CRLF checkout without a FULL_FILE_BYTES JSON marker', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'explicit-lf-archive-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const git = (...a) => execFileSync('git', a, { cwd: root, stdio: 'pipe' });
  git('init', '-q');
  git('config', 'core.autocrlf', 'false');
  const archive = 'archive.json', target = path.join(root, archive);
  const lf = Buffer.from(JSON.stringify({ historical: true }, null, 2) + '\n');
  fs.writeFileSync(target, lf);
  git('add', archive);
  const check = () => checkBytePinnedEol(root, [archive]);
  assert.ok(check().problems.some(s => s.includes('archive.json: missing or conflicting LF byte checkout policy')));
  const filtered = () => git('-c', 'core.autocrlf=true', 'cat-file', '--filters', ':' + archive);
  assert.notEqual(sha(filtered()), sha(lf));
  assert.deepEqual(filtered(), Buffer.from(lf.toString().replaceAll('\n', '\r\n')));
  fs.writeFileSync(path.join(root, '.gitattributes'), '/archive.json text eol=lf\n');
  git('add', '.gitattributes');
  assert.deepEqual(check(), { paths: 1, references: 1, problems: [] });
  assert.deepEqual(filtered(), lf);
  fs.writeFileSync(target, lf.toString().replaceAll('\n', '\r\n'));
  assert.ok(check().problems.some(s => s.includes('archive.json: expected LF text')));
});
