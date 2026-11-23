import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { checkSupportingWitnesses } from './check-supporting-witnesses.mjs';

import {
    Q_BATCH_IDS,
    Q_EXPECTATIONS_PATH,
    SUPPORTING_EVIDENCE_DIR,
    buildSupportingQLiveExpectations,
    readSupportingQBatches,
} from './supporting-q-live-expectations.mjs';

test('frozen Supporting-Star witnesses replay through validated chart inputs and published authority', () => {
    const report = checkSupportingWitnesses();
    assert.equal(report.remediated, 419);
    assert.equal(report.newBatch, 99);
    assert.equal(report.legacyRejected, 419);
    assert.equal(report.reproducedFlips.length, 27);
    assert.equal(report.reproducedShifts.length, 3);
    for (const status of ['MATCH', 'NO_MATCH', 'EXCLUDED', 'UNRESOLVED']) {
        assert.ok(report.statuses[status] > 0, `No ${status} witness was exercised`);
    }
    assert.equal(report.qLiveOverrides, 15);
    assert.deepEqual(report.diagnostics, []);
});

test('live Q expectations distinguish an absent host, an absent co-host and an unresolved source', () => {
    const root = fileURLToPath(new URL('../../', import.meta.url));
    const batches = readSupportingQBatches(root);
    const { overrides } = buildSupportingQLiveExpectations(batches);
    const absent = overrides.find(row => row.unitId === 'P2:hoa_tinh:tat_ach:1');
    assert.deepEqual(absent, {
        unitId: 'P2:hoa_tinh:tat_ach:1', control: 'negative', status: 'NO_MATCH',
        reasons: ['HOST_ABSENT:hoa_tinh@tat_ach']
    });
    const cohostAbsent = overrides.find(row => row.unitId === 'P2:thien_su:tat_ach:1');
    assert.deepEqual(cohostAbsent, {
        unitId: 'P2:thien_su:tat_ach:1', control: 'negativeNoKinh', status: 'NO_MATCH',
        reasons: ['HOST_ABSENT:kinh_duong@tat_ach']
    });

    const unit = batches.flatMap(({ batch }) => batch.candidates).find(row => row.unitId === absent.unitId);
    unit.witnesses.engineCastControls.negative.expectedReasons = ['UNRESOLVED_OPERAND'];
    assert.throws(() => buildSupportingQLiveExpectations(batches), /Unsupported active Q control/);
});

test('readSupportingQBatches normalizes CRLF bytes and checkSupportingWitnesses fails closed on tampered expectations', (t) => {
    const root = fileURLToPath(new URL('../../', import.meta.url));
    const head = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-sup-witness-crlf-'));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    execFileSync('git', ['clone', '-q', '--shared', root, tmp], { stdio: 'pipe' });
    execFileSync('git', ['-C', tmp, 'update-ref', 'refs/remotes/origin/main', head], { stdio: 'pipe' });
    execFileSync('git', ['-C', tmp, 'checkout', '-q', '--detach', head], { stdio: 'pipe' });

    for (const id of Q_BATCH_IDS) {
        const rel = `${SUPPORTING_EVIDENCE_DIR}/batches/batch-${id}/batch.v1.json`;
        const abs = path.join(tmp, rel);
        const crlf = fs.readFileSync(abs, 'utf8').replace(/\r\n?/g, '\n').replace(/\n/g, '\r\n');
        fs.writeFileSync(abs, crlf, 'utf8');
    }
    const crlfReport = checkSupportingWitnesses({ repoRoot: tmp });
    assert.deepEqual(crlfReport.diagnostics, []);
    assert.equal(crlfReport.qLiveOverrides, 15);

    const expAbs = path.join(tmp, Q_EXPECTATIONS_PATH);
    const tampered = JSON.parse(fs.readFileSync(expAbs, 'utf8'));
    tampered.overrides[0].status = 'UNRESOLVED';
    fs.writeFileSync(expAbs, `${JSON.stringify(tampered, null, 2)}\n`, 'utf8');
    assert.throws(
        () => checkSupportingWitnesses({ repoRoot: tmp }),
        /Q live control expectations do not match the frozen batches or published authority/,
    );
});
