import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { compareRecord, run } from './compare-external-chart-sample.mjs';

test('compares one real supported chart and exposes a changed upstream first star', () => {
    const sample = { y: 1960, m: 1, d: 1, h: 0, g: 'male', ms: '天机' };
    assert.deepEqual(compareRecord(sample), { hourBranchIndex: 0, gender: 'male', upstreamFirst: 'thien_co', b3First: 'thien_co', equal: true });
    assert.equal(compareRecord({ ...sample, ms: '紫微' }).equal, false);
    assert.throws(() => compareRecord({ ...sample, ms: 'unknown' }), /Unexpected sample record/);
    assert.throws(() => compareRecord({ ...sample, y: 1950 }), /Unexpected sample record/);
});

test('refuses an asset with a different hash before decompression', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'b3-chart-sample-'));
    try {
        const file = join(dir, 'bad.zst');
        writeFileSync(file, 'not the pinned asset');
        await assert.rejects(run(file), /hash mismatch/);
    } finally { rmSync(dir, { recursive: true, force: true }); }
});
