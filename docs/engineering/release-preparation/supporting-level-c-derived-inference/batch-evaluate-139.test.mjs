import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
    LEVEL_C_139_CELLS,
    LEVEL_C_139_CELLS_DIGEST,
    LEVEL_C_BASIS,
    LEVEL_C_CANONICAL_STATUS,
    LEVEL_C_OWNER_DECISION_ID,
    guardLevelCPublicEmission,
} from '../../../../backend/private/integrationHub/controlledDerivedSupportingPilot.js';
import { runLevelC139BatchEvaluation } from './batch-evaluate-139.mjs';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(THIS_DIR, '../../../..');

test('1: 139/139 Level-C cells evaluate deterministically across representative server-cast charts with zero crashes', async () => {
    const out = await runLevelC139BatchEvaluation({ verifyDeterminism: true });
    assert.equal(out.ok, true);
    assert.equal(out.summary.totalCells, 139);
    assert.equal(out.summary.evaluatedCells, 139);
    assert.equal(out.summary.readyCells, 139);
    assert.equal(out.summary.failedCells, 0);
    assert.equal(out.summary.crashes, 0);
    assert.equal(out.summary.deterministic, true);
    assert.equal(out.summary.uniqueStarsCovered, 18);
    assert.equal(out.summary.uniqueWitnessChartsUsed, 20);
    assert.equal(out.summary.cells139Digest, LEVEL_C_139_CELLS_DIGEST);
    assert.match(out.summary.batchDigest, /^[a-f0-9]{64}$/);
    assert.deepEqual(out.summary.basis, [...LEVEL_C_BASIS]);

    assert.equal(out.results.length, 139);
    assert.deepEqual(out.results.map((r) => r.cellId), [...LEVEL_C_139_CELLS]);
    for (const row of out.results) {
        assert.equal(row.ok, true, `${row.cellId} ok`);
        assert.equal(row.ready, true, `${row.cellId} ready`);
        assert.equal(row.starPresentInTargetPalace, true, `${row.cellId} occupies target palace on witness chart`);
        assert.equal(row.generalUnitId, `supporting-stars-v1.${row.starId}`);
        assert.match(row.generalContentDigest, /^[a-f0-9]{64}$/);
        assert.match(row.outputDigest, /^[a-f0-9]{64}$/);
    }
});

test('2: strict fail-closed public isolation (publicV3CountDelta === 0, NON_CANONICAL_PRIVATE_RESEARCH)', async () => {
    const out = await runLevelC139BatchEvaluation({ verifyDeterminism: false });
    assert.equal(out.summary.status, 'INERT');
    assert.equal(out.summary.canonicalStatus, LEVEL_C_CANONICAL_STATUS);
    assert.equal(out.summary.inert, true);
    assert.equal(out.summary.servingEligible, false);
    assert.equal(out.summary.publication, 'WITHHELD');
    assert.equal(out.summary.editorialRelease, 'WITHHELD');
    assert.equal(out.summary.ownerDecisionRequired, LEVEL_C_OWNER_DECISION_ID);
    assert.equal(out.summary.odSupDerived01Adopted, false);
    assert.equal(out.summary.regime, 'derived_rule');
    assert.equal(out.summary.explicitRulePresent, false);
    assert.equal(out.summary.publicV3CountDelta, 0);
    assert.equal(out.summary.publicV3CountBefore, out.summary.publicV3CountAfter);

    assert.throws(
        () => guardLevelCPublicEmission({ emitToPublicV3: true }),
        (err) => err?.code === 'LEVEL_C_PUBLIC_EMISSION_BLOCKED' && err?.inert === true && err?.servingEligible === false
    );
});

test('3: CLI batch-evaluate-139.mjs --json exits 0, matches expected JSON contract, and all files are LF-only', () => {
    const cliPath = path.join(THIS_DIR, 'batch-evaluate-139.mjs');
    const stdout = execFileSync(process.execPath, [cliPath, '--json'], { cwd: REPO_ROOT, encoding: 'utf8' });
    const parsed = JSON.parse(stdout);
    assert.equal(parsed.ok, true);
    assert.equal(parsed.summary.readyCells, 139);
    assert.equal(parsed.summary.publicV3CountDelta, 0);
    assert.equal(parsed.summary.canonicalStatus, 'NON_CANONICAL_PRIVATE_RESEARCH');

    for (const fname of ['batch-evaluate-139.mjs', 'batch-evaluate-139.test.mjs']) {
        const raw = fs.readFileSync(path.join(THIS_DIR, fname));
        assert.equal(raw.includes(0x0d), false, `${fname} must be LF-only (0 CR bytes)`);
    }
});
