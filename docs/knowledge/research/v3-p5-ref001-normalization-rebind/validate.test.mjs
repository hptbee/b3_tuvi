import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { validate } from './validate.mjs';

test('P5 rebind regenerates the committed successor from the frozen predecessor and current inputs', () => {
    validate();
});

test('P5 rebind rejects a change outside its two normalizer hash fields', () => {
    const artifact = JSON.parse(readFileSync(new URL('./chart-synthesis.json', import.meta.url), 'utf8'));
    assert.equal(artifact.publication, 'WITHHELD');
    artifact.publication = 'RELEASED';
    assert.throws(() => validate(JSON.stringify(artifact, null, 2) + '\n'), /STALE_P5_SUCCESSOR/);
});
