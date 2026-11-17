import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { validateEntry } from './validate-external-classics-screening.mjs';

test('binds identifier and line to exact LF-normalized file bytes', () => {
    const text = "header\nid: 'qs-1-2',\n";
    const entry = { id: 'qs-1-2', file: 'lib/classics/data/quanshu.ts', idLine: 2, lfSha256: createHash('sha256').update(text).digest('hex') };
    assert.equal(validateEntry(entry, text.replaceAll('\n', '\r\n')), true);
    assert.throws(() => validateEntry(entry, text + 'changed'), /hash mismatch/);
    assert.throws(() => validateEntry({ ...entry, idLine: 1 }, text), /Identifier mismatch/);
    assert.throws(() => validateEntry({ ...entry, file: '../outside' }, text), /Unsafe/);
});
