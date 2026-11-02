// node:test for the editorial cohort validator. Positive: the committed cohort. Negative: tampered text, span, pin and unit.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {cohortProblems, repoRead} from './validate-editorial-cohort.mjs';

const text = fs.readFileSync(fileURLToPath(new URL('./candidates.authored.json', import.meta.url)), 'utf8');
const edit = f => {const c = JSON.parse(text); f(c); return JSON.stringify(c);};

test('the committed cohort validates against the repository bytes', () => {
    assert.deepEqual(cohortProblems(repoRead, text), []);
});

test('tampered editorial text, span, pin, anchor or unit id is reported', () => {
    for (const [label, f] of [
        ['editorial', c => {c.candidates[0].editorial.cautionVi += ' x';}],
        ['span', c => {c.sources.find(s => s.hashMethod === 'LF_SPAN_NO_TERMINAL_LF').original += 'x';}],
        ['resolved status', c => {c.sources.find(s => s.hashMethod === 'LF_SPAN_NO_TERMINAL_LF').rights = 'CLEARED';}],
        ['full-file pin', c => {c.sources.find(s => s.hashMethod === 'FULL_FILE_BYTES').sha256 = '0'.repeat(64);}],
        ['units pin', c => {c.unitsRef.sha256 = '0'.repeat(64);}],
        ['anchor', c => {c.candidates[0].anchors.functionPalaceId = 'quan_loc';}],
        ['unit', c => {c.candidates[0].unitId += 'x';}],
        ['missing source id', c => {c.candidates[0].sentenceMap[0].sourceIds = ['NOPE'];}]
    ]) assert.ok(cohortProblems(repoRead, edit(f)).length > 0, label);
    assert.ok(cohortProblems(p => (p.endsWith('.txt') ? null : repoRead(p)), text).length > 0, 'missing source file');
});
