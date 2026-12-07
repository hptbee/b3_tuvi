import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const DIR = path.join(REPO_ROOT, 'docs/engineering/release-preparation/chinhtinh-wave14-remediation');

function sha256Lf(text) {
  return createHash('sha256').update(text.replaceAll('\r\n', '\n'), 'utf8').digest('hex');
}

test('Wave 14 Chinh Tinh remediation generator --check exits 0 and artifacts are LF-only', () => {
  const out = execFileSync(
    process.execPath,
    [path.join(DIR, 'build-and-verify.mjs'), '--check'],
    { cwd: REPO_ROOT, encoding: 'utf8' },
  );
  const parsed = JSON.parse(out);
  assert.equal(parsed.mode, 'check');
  assert.equal(parsed.status, 'UP_TO_DATE');
  assert.equal(parsed.decisionFork, 'CASE_2_FROZEN_AST_09A_GAP_PROVEN');
  assert.equal(parsed.actionableAmong13, 0);

  const ownedFiles = [
    path.join(DIR, 'build-and-verify.mjs'),
    path.join(DIR, 'wave14-chinhtinh-disposition.v1.json'),
    path.join(DIR, 'README.md'),
    __filename,
  ];
  for (const file of ownedFiles) {
    const raw = fs.readFileSync(file, 'utf8');
    assert.equal(raw.includes('\r'), false, `CR byte found in ${path.relative(REPO_ROOT, file)}`);
  }
});

test('Wave 14 Case 2 proof preserves protected registries and demonstrates both Case (a) and Case (b) counterexamples', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(DIR, 'wave14-chinhtinh-disposition.v1.json'), 'utf8'));
  assert.equal(doc.schema, 'b3.wave14-chinhtinh-disposition/1');
  assert.equal(doc.baselineMainSha, '289fc22daa91216d1d4fe85d7d51682536742451');
  assert.equal(doc.activationAuthorized, false);
  assert.equal(doc.releasedCountDelta, 0);

  const p1 = doc.priority1ThatSat19Audit;
  assert.equal(p1.unitId, 'M3:menh:that_sat:19');
  assert.equal(p1.decisionFork, 'CASE_2_FROZEN_AST_09A_GAP_PROVEN');
  assert.equal(p1.revisions32Staged, false);
  assert.equal(p1.wave2RemainingRelationsMutated, false);
  assert.equal(
    fs.readFileSync(path.join(REPO_ROOT, 'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-32.json'), 'utf8')
      .includes(doc.priority1ThatSat19Audit.starId),
    false,
  );

  const mp = p1.mathematicalProof;
  assert.deepEqual(mp.unit09aConditionTargets, ['menh']);
  assert.deepEqual(mp.unit09aDsp65AlternativeTargets, ['menh']);
  assert.equal(mp.unit09aHasTamPhuongAlternative, false);
  assert.equal(mp.tuHoaProfilesChecked, 5);
  assert.equal(mp.stemsPerProfile, 10);
  assert.equal(mp.thatSatAsHoaQuyenCarrierAcrossAllProfilesAndStems, 0);
  assert.equal(mp.thatSatAsHoaLocCarrierAcrossAllProfilesAndStems, 0);
  assert.equal(mp.locTonInFourTombsCount, 0);
  assert.equal(mp.whyWave2RemainingRelationsAloneIsInsufficient.catchesCaseA, true);
  assert.equal(mp.whyWave2RemainingRelationsAloneIsInsufficient.catchesCaseB, false);
  assert.equal(mp.whyWave2RemainingRelationsAloneIsInsufficient.unifiedCensusHashMatchesCurrent, true);

  const caseA = p1.empiricalEngineCastMatrix.filter((x) => x.bucket === 'CASE_A_LOCTON_IN_MENH_MIEU');
  const caseB = p1.empiricalEngineCastMatrix.filter((x) => x.bucket === 'CASE_B_HOICHIEU_MIEU_COUNTEREXAMPLE');
  assert.equal(caseA.length, 2);
  assert.equal(caseB.length, 4);
  for (const row of caseA) {
    assert.equal(row.locTonInMenh, true);
    assert.equal(row.activeAuthorityCurrentMain.thatSat09a, 'UNRESOLVED');
    assert.equal(row.activeAuthorityCurrentMain.thatSat19, 'APPLIES_UNDER_CONVENTION');
    assert.equal(row.projectedOutcomeWithLivePeerOnly.projectedThatSat19, 'CONTESTED');
  }
  for (const row of caseB) {
    assert.equal(row.locTonInMenh, false);
    assert.equal(row.hoaQuyenInMenh, false);
    assert.ok(row.hoaQuyenInTamPhuongTuChinh.length > 0);
    assert.ok(row.locInTamPhuongTuChinh.length > 0);
    assert.equal(row.activeAuthorityCurrentMain.thatSat09a, 'DOES_NOT_APPLY');
    assert.equal(row.activeAuthorityCurrentMain.thatSat19, 'APPLIES_UNDER_CONVENTION');
    assert.equal(row.projectedOutcomeWithLivePeerOnly.peer09aIsLive, false);
    assert.equal(row.projectedOutcomeWithLivePeerOnly.projectedThatSat19, 'APPLIES_UNDER_CONVENTION');
  }

  // Protected Wave 14 baseline checkpoint & frozen Wave 2 files remain unchanged
  const v3Release289Sha = sha256Lf(execFileSync('git', ['show', '289fc22daa91216d1d4fe85d7d51682536742451:backend/src/knowledge/v3Release/v3-release.v1.json'], {
    cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
  }));
  assert.equal(v3Release289Sha, doc.inputPins.v3Release.lfSha256);
  for (const key of ['wave2bUnits', 'wave2RemainingRelations', 'wave2RelationSuccessors']) {
    const liveSha = sha256Lf(fs.readFileSync(path.join(REPO_ROOT, doc.inputPins[key].path), 'utf8'));
    assert.equal(liveSha, doc.inputPins[key].lfSha256, `Frozen ${key} drifted`);
  }
});

test('Wave 14 Priority 2 verifies all 13 remaining Major-Star cells stay non-actionable on 289fc22d', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(DIR, 'wave14-chinhtinh-disposition.v1.json'), 'utf8'));
  const p2 = doc.priority2Remaining13Audit;
  assert.equal(p2.totalMissingMajorCells, 13);
  assert.equal(p2.actionableCellsOn289fc22d, 0);
  assert.equal(p2.cells.length, 13);
  assert.equal(p2.cells.filter((c) => c.category === 'NON_ABSENT_J2_WITHHELD_SUCCESSOR').length, 8);
  assert.equal(p2.cells.filter((c) => c.category === 'ABSENT_OWN_ENTRY_IN_J2_AND_W1_J4').length, 5);
  assert.equal(p2.liveAuthorityStateOnHead.d3HuaAgreeActive, false);
  assert.deepEqual(p2.liveAuthorityStateOnHead.p2BrDnPalaces, ['no_boc', 'tai_bach']);
  assert.equal(p2.liveAuthorityStateOnHead.w1HumanSignOffs.hq01QuanLocThienDongExpertVerified, false);
  assert.equal(p2.liveAuthorityStateOnHead.w1HumanSignOffs.thienDiThienPhuExpertVerified, false);
  for (const row of p2.cells) {
    assert.equal(row.actionableOn289fc22dWithoutOwnerOrHumanGate, false);
    assert.equal(row.liveAuthorityDeltaSincePr906, 'NONE');
  }
});

test('Wave 14 README markdown links validate cleanly', () => {
  const errors = checkMarkdownFile(path.join(DIR, 'README.md'), REPO_ROOT);
  assert.deepEqual(errors, []);
});
