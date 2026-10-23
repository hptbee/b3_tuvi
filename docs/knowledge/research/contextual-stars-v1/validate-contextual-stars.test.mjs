// Tests for validate-contextual-stars.mjs. Run from any directory:
// node --test docs/knowledge/research/contextual-stars-v1/validate-contextual-stars.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PACKET_DIR, checkPacket } from './validate-contextual-stars.mjs';

function withTempDir(fn) {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'csi-'));
    try { return fn(d); } finally { fs.rmSync(d, { recursive: true, force: true }); }
}
const read = (name) => JSON.parse(fs.readFileSync(path.join(PACKET_DIR, name), 'utf8'));
const checkEdited = (name, edit) => withTempDir((d) => {
    fs.cpSync(PACKET_DIR, d, { recursive: true });
    const data = read(name);
    edit(data);
    fs.writeFileSync(path.join(d, name), `${JSON.stringify(data, null, 2)}\n`);
    return checkPacket(d).join('\n');
});
const flip = (hash) => (hash[0] === '0' ? '1' : '0') + hash.slice(1);

test('the committed packet passes', () => {
    assert.deepEqual(checkPacket(), []);
});

test('a tampered range locator is caught', () => {
    assert.match(checkEdited('COVERAGE_MATRIX.json', (m) => { m.cells[0].ownEntryLocator.lfSha256 = flip(m.cells[0].ownEntryLocator.lfSha256); }), /lfSha256 mismatch/);
});

test('a tampered line hash and an out-of-range line are caught', () => {
    assert.match(checkEdited('COVERAGE_MATRIX.json', (m) => { const k = Object.keys(m.lineHashes)[0]; m.lineHashes[k] = flip(m.lineHashes[k]); }), /lineHashes .* mismatch/);
    assert.match(checkEdited('COVERAGE_MATRIX.json', (m) => { m.cells[0].ownEntryLocator.endLine = 10 ** 7; }), /out of range/);
});

test('a tampered qualifier locator is caught', () => {
    assert.match(checkEdited('QUALIFIERS.json', (q) => {
        let done = false;
        const visit = (v) => {
            if (done || !v || typeof v !== 'object') return;
            if (typeof v.lfSha256 === 'string' && (Number.isInteger(v.startLine) || Number.isInteger(v.line))) { v.lfSha256 = flip(v.lfSha256); done = true; return; }
            Object.values(v).forEach(visit);
        };
        visit(q);
    }), /qualifiers .*lfSha256 mismatch/);
});

test('a hard dispute must surface as SOURCE_CONFLICT, and counts must agree', () => {
    assert.match(checkEdited('COVERAGE_MATRIX.json', (m) => {
        const c = m.cells.find((x) => x.status === 'SOURCE_CONFLICT'); c.status = 'SOURCE_SUPPORTED';
    }), /conflict status disagrees with hard disputes/);
    assert.match(checkEdited('COVERAGE_MATRIX.json', (m) => { m.counts.overall.SOURCE_SUPPORTED += 1; }), /counts\.overall\.SOURCE_SUPPORTED/);
});

test('policy-blocked palaces cannot be unblocked and cells cannot go missing', () => {
    assert.match(checkEdited('COVERAGE_MATRIX.json', (m) => { m.palaces.find((x) => x.id === 'tat_ach').policyBlocked = false; }), /policy-blocked palaces/);
    assert.match(checkEdited('COVERAGE_MATRIX.json', (m) => { m.cells.pop(); }), /167 cells, expected 168/);
    assert.match(checkEdited('COVERAGE_MATRIX.json', (m) => { m.cells[1].disputeIds = ['CSI-D-999']; }), /unknown dispute/);
});

test('granting values and long Han runs are refused', () => {
    assert.match(checkEdited('QUALIFIERS.json', (q) => { q.engineStatus = { brightness: 'RELEASED' }; }), /forbidden granting value/);
    assert.match(checkEdited('COVERAGE_MATRIX.json', (m) => { m.about.push('紫微天府同宮'); }), /Han run longer than 4/);
});
