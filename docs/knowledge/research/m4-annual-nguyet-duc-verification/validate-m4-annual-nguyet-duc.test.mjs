// Tests for validate-m4-annual-nguyet-duc.mjs: the committed record is valid, and each structural defect is caught.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { RECORD, recordProblems, validateFile } from './validate-m4-annual-nguyet-duc.mjs';

const committed = () => JSON.parse(fs.readFileSync(RECORD, 'utf8'));

test('the committed record is valid', () => {
    assert.deepEqual(validateFile(), []);
    const r = committed();
    assert.equal(r.classification, 'VERIFIED_CORRECT');
    assert.ok(r.pageImageWitness.transcription.includes('月德星從子上起子順数至流年太歲上是也'));
});

test('defects are reported', () => {
    const cases = [
        ['unknown classification', (r) => { r.classification = 'PROBABLY_FINE'; }, /classification/],
        ['月德 line removed', (r) => { r.pageImageWitness.transcription = r.pageImageWitness.transcription.filter((l) => !l.startsWith('月德')); }, /月德 rule/],
        ['start not a branch', (r) => { r.pageImageWitness.transcription = r.pageImageWitness.transcription.map((l) => l.replace('月德星從子', '月德星從甲')); }, /not an earthly branch/],
        ['verdict authorizes a code change', (r) => { r.decision.codeChange = 'Switch the start to 巳.'; }, /must not authorize/],
        ['verdict claims 巳 on the page', (r) => { r.pageImageWitness.transcription = r.pageImageWitness.transcription.map((l) => l.replace('月德星從子', '月德星從巳')); }, /page reading 子/],
        ['locator not IIIF', (r) => { r.pageImageWitness.iiifImage = 'https://example.org/page.jpg'; }, /iiifImage/],
        ['holding unnamed', (r) => { r.pageImageWitness.holding = 'a library'; }, /holding/],
        ['natal/annual distinction missing', (r) => { r.ruleDistinction = { note: 'same' }; }, /ruleDistinction/]
    ];
    for (const [label, edit, pattern] of cases) {
        const r = committed();
        edit(r);
        assert.match(recordProblems(r).join('\n'), pattern, label);
    }
    assert.deepEqual(recordProblems(null), ['record is not an object']);
});
