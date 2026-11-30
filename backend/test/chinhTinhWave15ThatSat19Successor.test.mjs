import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  buildAll,
} from '../../docs/engineering/release-preparation/chinhtinh-wave15-that-sat-19/build-and-verify.mjs';
import { V3_RECORD_IDS, tokenOf } from '../src/knowledge/v3Release/v3Content.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const PKG_DIR = path.join(REPO_ROOT, 'docs/engineering/release-preparation/chinhtinh-wave15-that-sat-19');

test('Wave 15 that_sat:19 JSON deliverables are LF-only and match deterministic buildAll()', () => {
  const outputs = buildAll();
  const files = [
    ['that-sat-09a-successor.v1.json', outputs.unit09aSuccessor],
    ['that-sat-19-09a-relation.v1.json', outputs.relationSuccessor],
    ['that-sat-19-revisions-32-candidate.v1.json', outputs.revisions32Candidate],
    ['wave15-that-sat-19-disposition.v1.json', outputs.disposition],
  ];
  for (const [name, expected] of files) {
    const raw = fs.readFileSync(path.join(PKG_DIR, name), 'utf8');
    assert.equal(raw.includes('\r'), false, `${name} must use LF line endings`);
    assert.equal(raw, expected, `${name} drifted from build-and-verify.mjs`);
  }
  const readmeRaw = fs.readFileSync(path.join(PKG_DIR, 'README.md'), 'utf8');
  assert.equal(readmeRaw.includes('\r'), false, 'README.md must use LF line endings');
  const scriptRaw = fs.readFileSync(path.join(PKG_DIR, 'build-and-verify.mjs'), 'utf8');
  assert.equal(scriptRaw.includes('\r'), false, 'build-and-verify.mjs must use LF line endings');
  const selfRaw = fs.readFileSync(__filename, 'utf8');
  assert.equal(selfRaw.includes('\r'), false, 'test file must use LF line endings');
});

test('Baseline V3 release holds 237/248 with 0/237 digest drift and M3:menh:that_sat:19 stays WITHHELD', () => {
  const disp = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'wave15-that-sat-19-disposition.v1.json'), 'utf8'));
  assert.equal(disp.v3ReleaseInvarianceOnHead.totalCandidates, 248);
  assert.equal(disp.v3ReleaseInvarianceOnHead.releasedUnits, 237);
  assert.equal(disp.v3ReleaseInvarianceOnHead.withheldUnits, 11);
  assert.equal(disp.v3ReleaseInvarianceOnHead.releasedDigestDriftCount, 0);
  assert.equal(disp.v3ReleaseInvarianceOnHead.majorReleasedCells, 155);
  assert.equal(disp.v3ReleaseInvarianceOnHead.majorUnreleasedCells, 13);
  assert.equal(disp.v3ReleaseInvarianceOnHead.thatSat19Publication, 'withheld');
  assert.equal(disp.v3ReleaseInvarianceOnHead.revisions32Staged, false);
  assert.equal(V3_RECORD_IDS.includes(tokenOf('M3:menh:that_sat:19')), true);
  const revDir = path.join(REPO_ROOT, 'docs/knowledge/releases/v3-interpretation-units/revisions');
  const ts19Token = tokenOf('M3:menh:that_sat:19');
  for (const f of fs.readdirSync(revDir).filter((n) => n.endsWith('.json'))) {
    assert.equal(
      fs.readFileSync(path.join(revDir, f), 'utf8').includes(ts19Token),
      false,
      `M3:menh:that_sat:19 must remain unstaged in ${f}`,
    );
  }
});

test('Direct wave2-relation-successors.v1.json mutation is empirically proven to break released liem_trinh:09', () => {
  const rel = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'that-sat-19-09a-relation.v1.json'), 'utf8'));
  const proof = rel.directMutationProhibitionProof;
  assert.equal(rel.activationAuthorized, false);
  assert.equal(proof.releasedUnitsDriftedCount, 1);
  assert.equal(proof.totalEvaluationsChangedCount, 2);
  assert.equal(proof.driftedRecords.liem_trinh_09_ALREADY_RELEASED.baseEligible, true);
  assert.equal(proof.driftedRecords.liem_trinh_09_ALREADY_RELEASED.mutatedEligible, false);
  assert.deepEqual(proof.driftedRecords.liem_trinh_09_ALREADY_RELEASED.mutatedReasons, ['RECORD_MALFORMED']);
  assert.deepEqual(proof.driftedRecords.that_sat_19.mutatedReasons, ['RECORD_MALFORMED']);
  assert.equal(proof.blockingCodeAndTestGates.length, 4);
});

test('Isolated ENGINE_CAST PATH_A simulation closes all 6 Case A/B false positives with 0/6 APPLIES leaks', () => {
  const disp = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'wave15-that-sat-19-disposition.v1.json'), 'utf8'));
  const sim = disp.empiricalEngineCastSimulationProof;
  assert.equal(sim.caseCount, 12);
  assert.equal(sim.caseAAndCaseBFalsePositivesCount, 0);

  const byId = new Map(sim.matrix.map((row) => [row.id, row]));
  for (const id of [
    'case_a_dan_giap_locton_in_menh',
    'case_a_than_canh_locton_in_menh',
    'case_b_dan_ky_hoichieu_quyen_loc',
    'case_b_than_giap_hoichieu_quyen_loc',
    'case_b_thin_giap_hoichieu_quyen_loc',
    'case_b_tuat_giap_hoichieu_quyen_loc',
  ]) {
    const row = byId.get(id);
    assert.ok(row, `Missing ${id}`);
    assert.equal(row.simulatedPathAConjunctiveZone.thatSat19, 'CONTESTED');
    assert.equal(row.simulatedPathAConjunctiveZone.thatSat09a, 'UNRESOLVED');
  }
  for (const id of [
    'clean_mieu_thin_mau_witness_positive',
    'clean_mieu_tuat_binh_no_quyen_loc',
    'non_mieu_ti_quy_locton_in_menh',
    'non_mieu_ngo_giap_hoichieu_quyen_loc',
  ]) {
    const row = byId.get(id);
    assert.ok(row, `Missing ${id}`);
    assert.equal(row.simulatedPathAConjunctiveZone.thatSat19, 'APPLIES_UNDER_CONVENTION');
    assert.equal(row.simulatedPathAConjunctiveZone.thatSat09a, 'DOES_NOT_APPLY');
  }
  assert.equal(byId.get('control_male_solo_thin').simulatedPathAConjunctiveZone.thatSat19, 'DOES_NOT_APPLY');
  assert.equal(byId.get('control_female_cohost_mao_scope1').simulatedPathAConjunctiveZone.thatSat19, 'UNRESOLVED');
});

test('that-sat-09a-successor adopts 0 new conventions and REVISIONS-32 candidate passes public content gates while inert', () => {
  const s09a = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'that-sat-09a-successor.v1.json'), 'utf8'));
  assert.equal(s09a.activationAuthorized, false);
  assert.equal(s09a.conventionSelection.adoptedNewConventionsCount, 0);
  assert.deepEqual(s09a.delta.zonePalaces, ['menh', 'thien_di', 'tai_bach', 'quan_loc']);

  const rev = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'that-sat-19-revisions-32-candidate.v1.json'), 'utf8'));
  assert.equal(rev.stagedInRevisionsDir, false);
  assert.equal(rev.eligibleForRound2ReviewNow, false);
  assert.equal(rev.verification.validPublicEditorial, true);
  assert.equal(rev.verification.validPublicContent, true);
  assert.equal(rev.verification.rightsWordingInPublicContent, false);
  assert.equal(rev.verification.privateTokensInPublicContent, false);
  assert.equal(rev.verification.applyV3RevisionsOk, true);
  assert.equal(rev.verification.sourceRevisionUnchangedUnderTextOnlyCheck, true);
});

test('Final-13 blocked Major-Star cells remain 0/13 actionable without Owner rulings or human expert gates', () => {
  const disp = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'wave15-that-sat-19-disposition.v1.json'), 'utf8'));
  assert.equal(disp.final13BlockedAudit.totalMissingMajorCells, 13);
  assert.equal(disp.final13BlockedAudit.actionableWithoutOwnerRulingsOrHumanGateCount, 0);
  assert.equal(disp.final13BlockedAudit.cells.length, 13);
  for (const cell of disp.final13BlockedAudit.cells) {
    assert.equal(cell.actionableNow, false);
  }
});

test('build-and-verify.mjs --check CLI exits 0', () => {
  execFileSync(
    process.execPath,
    ['docs/engineering/release-preparation/chinhtinh-wave15-that-sat-19/build-and-verify.mjs', '--check'],
    { cwd: REPO_ROOT, stdio: 'pipe' },
  );
});
