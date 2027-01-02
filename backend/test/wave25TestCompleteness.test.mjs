import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  integrationTests,
  serialTests,
  unitTests,
  validateRegistry,
} from '../scripts/runTests.mjs';
import {
  PKG_JSON_PATH,
  LIVE_PKG_PATH,
  POST_OVERLAY_PROMOTIONS,
  POST_OVERLAY_SERIAL_PROMOTIONS,
  verifyLiveInventory,
  verifyLiveOverlay,
  verifyWave25LiveV2,
  README_PATH,
  REPO_ROOT,
  verifyWave25TestCompleteness,
} from '../../docs/engineering/release-preparation/wave25-test-completeness/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Wave 25 Workstream C (C01-C10) — Backend Test Completeness & Runner Registration', () => {
  it('verifies 100% backend/test inventory, zero duplicate/missing/stale/case-mismatched paths, and LF hygiene', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);

    const res = verifyWave25TestCompleteness();
    assert.equal(res.ok, true);
    assert.equal(res.runTestsUnit, unitTests.length);
    assert.equal(res.runTestsIntegration, integrationTests.length);
    assert.equal(res.runTestsSerial, serialTests.length);
    assert.equal(res.runTestsTotalRegistered, unitTests.length + integrationTests.length);
    assert.equal(res.newlyRegisteredTotal, 74);
  });

  it('verifies the separately identified live-v2 inventory and registry', () => {
    const result = verifyWave25LiveV2();
    assert.equal(result.ok, true);
    const out = execFileSync(process.execPath, ['docs/engineering/release-preparation/wave25-test-completeness/verify.mjs', '--check-live'], { cwd: REPO_ROOT, encoding: 'utf8' });
    assert.equal(JSON.parse(out).ok, true);
  });

  it('rejects unknown, missing, duplicated or misclassified live inventory and registry changes', () => {
    const historical = JSON.parse(fs.readFileSync(PKG_JSON_PATH, 'utf8'));
    const overlay = JSON.parse(fs.readFileSync(LIVE_PKG_PATH, 'utf8'));
    const sampleAddition = {
      repoPath: 'backend/test/m6m7LiveSuccessor.test.mjs',
      runnerPath: 'test/m6m7LiveSuccessor.test.mjs',
      lane: 'unitTests',
      serial: false,
    };
    const sampleHistorical = {
      ...historical,
      inventory: historical.inventory.filter(item => item.repoPath !== sampleAddition.repoPath),
    };
    const basePaths = sampleHistorical.inventory.filter(item => item.repoPath.startsWith('backend/test/')).map(item => item.repoPath);
    const diskPaths = [...basePaths, sampleAddition.repoPath];
    const sampleUnit = [...sampleHistorical.inventory.filter(item => item.lane === 'unitTests').map(item => item.runnerPath), sampleAddition.runnerPath];
    const sampleIntegration = sampleHistorical.inventory.filter(item => item.lane === 'integrationTests').map(item => item.runnerPath);
    const sampleSerial = sampleHistorical.inventory.filter(item => item.serial).map(item => item.runnerPath);
    const fixtureDoc = fs.readFileSync(path.join(REPO_ROOT, 'docs/engineering/TEST_FIXTURES.md'), 'utf8');
    const input = { historical: sampleHistorical, additions: [sampleAddition], diskPaths, unit: sampleUnit, integration: sampleIntegration, serial: sampleSerial, fixtureDoc };
    assert.equal(verifyLiveInventory(input), true);
    const serialPromotion = POST_OVERLAY_SERIAL_PROMOTIONS[0];
    assert.deepEqual(POST_OVERLAY_SERIAL_PROMOTIONS, [
      'anti3Wave25IntegrationCacheAndReadiness',
      'anti3Wave14FourLayerAdversarial',
      'anti3Wave15SecurityAdversarialQa',
    ].map(name => ({ repoPath: `backend/test/${name}.test.mjs`, runnerPath: `test/${name}.test.mjs`, lane: 'integrationTests', serial: true })));
    const promotedSerial = [...sampleSerial, ...POST_OVERLAY_SERIAL_PROMOTIONS.map(item => item.runnerPath)];
    const allSerialInput = { ...input, serialPromotions: POST_OVERLAY_SERIAL_PROMOTIONS, serial: promotedSerial };
    assert.equal(verifyLiveInventory(allSerialInput), true);
    for (const omitted of POST_OVERLAY_SERIAL_PROMOTIONS) {
      assert.throws(() => verifyLiveInventory({ ...allSerialInput, serialPromotions: POST_OVERLAY_SERIAL_PROMOTIONS.filter(item => item !== omitted) }), /serialTests mismatch/);
      assert.throws(() => verifyLiveInventory({ ...allSerialInput, serial: promotedSerial.filter(file => file !== omitted.runnerPath) }), /serialTests mismatch/);
    }
    const serialInput = { ...input, serialPromotions: [serialPromotion], serial: [...sampleSerial, serialPromotion.runnerPath] };
    assert.equal(verifyLiveInventory(serialInput), true);
    assert.throws(() => verifyLiveInventory({ ...serialInput, serialPromotions: [] }), /serialTests mismatch/);
    assert.throws(() => verifyLiveInventory({ ...serialInput, serial: sampleSerial }), /serialTests mismatch/);
    assert.throws(() => verifyLiveInventory({ ...serialInput, serialPromotions: [serialPromotion, serialPromotion] }), /Duplicate live serial promotion/);
    assert.throws(() => verifyLiveInventory({ ...serialInput, serialPromotions: [{ ...serialPromotion, lane: 'unitTests' }] }), /lane\/path mismatch/);
    assert.throws(() => verifyLiveInventory({ ...serialInput, serialPromotions: [{ ...serialPromotion, serial: false }] }), /false to true/);
    assert.throws(() => verifyLiveInventory({ ...serialInput, serialPromotions: [{ ...serialPromotion, repoPath: 'backend/test/notInHistorical.test.mjs', runnerPath: 'test/notInHistorical.test.mjs' }] }), /not in historical executable inventory/);
    const extra = 'backend/test/unapproved.test.mjs';
    assert.throws(() => verifyLiveInventory({ ...input, diskPaths: [...diskPaths, extra] }), /inventory mismatch/);
    assert.throws(() => verifyLiveInventory({ ...input, diskPaths: diskPaths.slice(1) }), /inventory mismatch/);
    assert.throws(() => verifyLiveInventory({ ...input, diskPaths: [...diskPaths, diskPaths[0]] }), /Duplicate/);
    assert.throws(() => verifyLiveInventory({ ...input, historical: { ...sampleHistorical, inventory: [...sampleHistorical.inventory, sampleHistorical.inventory[0]] } }), /Duplicate/);
    const changedLane = [{ ...sampleAddition, lane: 'integrationTests' }];
    assert.throws(() => verifyLiveInventory({ ...input, additions: changedLane }), /unitTests mismatch/);
    assert.throws(() => verifyLiveInventory({ ...input, diskPaths: diskPaths.map(p => p === sampleAddition.repoPath ? p.toUpperCase() : p) }), /inventory mismatch/);
    assert.throws(() => verifyLiveInventory({ ...input, unit: sampleUnit.filter(p => p !== sampleAddition.runnerPath) }), /unitTests mismatch/);
    assert.throws(() => verifyLiveInventory({ ...input, serial: [...sampleSerial, sampleAddition.runnerPath] }), /serialTests mismatch/);
    assert.throws(() => verifyLiveInventory({ ...input, fixtureDoc: fixtureDoc.replace('m6m7LiveSuccessor.test.mjs', 'removed') }), /missing or duplicate classification/);
    assert.throws(() => verifyLiveOverlay({ ...overlay, publication: 'RELEASED' }, historical.packageSha256, fs.readFileSync(README_PATH, 'utf8')), /governance locks/);
    assert.throws(() => verifyLiveOverlay({ ...overlay, additions: [sampleAddition] }, historical.packageSha256, fs.readFileSync(README_PATH, 'utf8')), /digest mismatch/);
    assert.throws(() => verifyLiveOverlay(overlay, 'forged', fs.readFileSync(README_PATH, 'utf8')), /historical package/);
  });

  it('validates explicit promotions from historical lane=null suites and rejects invalid or mismatched promotions', () => {
    const historical = JSON.parse(fs.readFileSync(PKG_JSON_PATH, 'utf8'));
    const fixtureDoc = fs.readFileSync(path.join(REPO_ROOT, 'docs/engineering/TEST_FIXTURES.md'), 'utf8');
    const sampleHistUnit = historical.inventory.find((item) => item.repoPath === 'backend/test/m6m7LiveSuccessor.test.mjs');
    const samplePromotion = {
      repoPath: 'backend/test/ownerWave5DecisionPackage.test.mjs',
      runnerPath: 'test/ownerWave5DecisionPackage.test.mjs',
      lane: 'unitTests',
      serial: false,
    };
    const basePaths = historical.inventory.filter((item) => item.repoPath.startsWith('backend/test/')).map((item) => item.repoPath);
    const baseUnit = historical.inventory.filter((item) => item.lane === 'unitTests').map((item) => item.runnerPath);
    const baseIntegration = historical.inventory.filter((item) => item.lane === 'integrationTests').map((item) => item.runnerPath);
    const baseSerial = historical.inventory.filter((item) => item.serial).map((item) => item.runnerPath);

    const validInput = {
      historical,
      additions: [],
      promotions: [samplePromotion],
      diskPaths: basePaths,
      unit: [...baseUnit, samplePromotion.runnerPath],
      integration: baseIntegration,
      serial: baseSerial,
      fixtureDoc,
    };
    assert.equal(verifyLiveInventory(validInput), true);
    assert.equal(
      verifyLiveInventory({
        ...validInput,
        promotions: [{ ...samplePromotion, lane: 'integrationTests', serial: true }],
        unit: baseUnit,
        integration: [...baseIntegration, samplePromotion.runnerPath],
        serial: [...baseSerial, samplePromotion.runnerPath],
      }),
      true,
    );
    assert.equal(POST_OVERLAY_PROMOTIONS.some((p) => p.runnerPath === samplePromotion.runnerPath && p.lane === 'unitTests'), true);

    assert.throws(
      () => verifyLiveInventory({
        ...validInput,
        promotions: [{ repoPath: 'backend/test/notInHistorical.test.mjs', runnerPath: 'test/notInHistorical.test.mjs', lane: 'unitTests', serial: false }],
      }),
      /not in historical inventory/,
    );

    const helperEntry = historical.inventory.find((item) => item.repoPath.startsWith('backend/test/') && item.kind !== 'executable_test_suite');
    assert.ok(helperEntry);
    assert.throws(
      () => verifyLiveInventory({
        ...validInput,
        promotions: [{ repoPath: helperEntry.repoPath, runnerPath: helperEntry.repoPath.slice('backend/'.length), lane: 'unitTests', serial: false }],
      }),
      /Invalid live promotion path|not executable_test_suite/,
    );

    const existingMandatory = historical.inventory.find((item) => item.repoPath.startsWith('backend/test/') && item.lane === 'unitTests');
    assert.ok(existingMandatory);
    assert.throws(
      () => verifyLiveInventory({
        ...validInput,
        promotions: [{ repoPath: existingMandatory.repoPath, runnerPath: existingMandatory.runnerPath, lane: 'unitTests', serial: false }],
      }),
      /already has mandatory lane/,
    );

    assert.throws(
      () => verifyLiveInventory({ ...validInput, promotions: [samplePromotion, samplePromotion] }),
      /Duplicate live promotion/,
    );
    assert.throws(
      () => verifyLiveInventory({ ...validInput, unit: baseUnit }),
      /unitTests mismatch/,
    );
    assert.throws(
      () => verifyLiveInventory({ ...validInput, promotions: [{ ...samplePromotion, lane: 'integrationTests' }] }),
      /unitTests mismatch|integrationTests mismatch/,
    );
    assert.throws(
      () => verifyLiveInventory({ ...validInput, promotions: [{ ...samplePromotion, serial: true }] }),
      /serialTests mismatch/,
    );
    assert.throws(
      () => verifyLiveInventory({ ...validInput, promotions: [{ ...samplePromotion, extra: 1 }] }),
      /Unexpected live promotion fields/,
    );
    assert.ok(sampleHistUnit);
  });

  it('rejects duplicate, missing, stale, out-of-bounds, and case-mismatched paths via validateRegistry', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'b3-w25-reg-'));
    try {
      mkdirSync(path.join(dir, 'test'), { recursive: true });
      writeFileSync(path.join(dir, 'test', 'sample.test.mjs'), '// sample\n');

      assert.throws(
        () => validateRegistry({ unit: ['test/sample.test.mjs', 'test/sample.test.mjs'], integration: [], serial: [], cwd: dir }),
        /Duplicate test registry entry/,
      );
      assert.throws(
        () => validateRegistry({ unit: ['test/stale.test.mjs'], integration: [], serial: [], cwd: dir }),
        /Missing or stale test registry entry/,
      );
      assert.throws(
        () => validateRegistry({ unit: ['test/Sample.test.mjs'], integration: [], serial: [], cwd: dir }),
        /Case-mismatched|Missing or stale/,
      );
      assert.throws(
        () => validateRegistry({ unit: ['test\\sample.test.mjs'], integration: [], serial: [], cwd: dir }),
        /Invalid test registry path/,
      );
      assert.throws(
        () => validateRegistry({ unit: ['../../outside.test.mjs'], integration: [], serial: [], cwd: dir }),
        /Out-of-bounds test registry entry/,
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('preserves INERT/WITHHELD locks and README packageSha256 pin, and verify.mjs --check CLI exits 0', () => {
    const pkg = JSON.parse(fs.readFileSync(PKG_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');
    assert.equal(pkg.status, 'INERT');
    assert.equal(pkg.publication, 'WITHHELD');
    assert.equal(pkg.claimedReleasedDelta, 0);
    assert.equal(readme.includes(pkg.packageSha256), true);

    const out = execFileSync(
      process.execPath,
      ['docs/engineering/release-preparation/wave25-test-completeness/verify.mjs', '--check'],
      { cwd: REPO_ROOT, encoding: 'utf8' },
    );
    const parsed = JSON.parse(out);
    assert.equal(parsed.ok, true);
    assert.equal(parsed.runTestsTotalRegistered, unitTests.length + integrationTests.length);
  });
});
