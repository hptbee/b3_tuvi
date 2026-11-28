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
    assert.equal(res.newlyRegisteredTotal, 72);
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
