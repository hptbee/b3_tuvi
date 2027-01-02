import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { canonicalJson } from '../src/knowledge/stars/starContent.js';
import { buildSuccessor, INPUT_PINS, OUTPUT_REL, readPinnedInputs, reconcileLiveSupportingRelease, renderSuccessor, testOnlyValidateStructuralInputs } from '../../scripts/build-supporting-948-successor.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const digest = (value) => createHash('sha256').update(value).digest('hex');
function rehash(pkg) {
  const { packageSha256: _old, ...body } = pkg;
  pkg.packageSha256 = digest(canonicalJson(body));
}

test('successor accounts for every canonical cell without promoting Wave20 records', () => {
  const result = buildSuccessor(readPinnedInputs());
  assert.equal(result.accounting.total, 948);
  assert.equal(new Set(result.cells.map((c) => c.cell)).size, 948);
  assert.deepEqual(result.accounting.categoryCounts, {
    RELEASED: 33, AUTHORED_CANDIDATE_EVIDENCE_COMPLETE: 24,
    AUTHORED_CANDIDATE_BLOCKED_OR_GATED: 184, SOURCE_READY_CANDIDATE: 6,
    SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE: 39, BARRED_TAN_BIEN_OD_SRC_TB_01: 171,
    BARRED_KV_POINT2_OD_SUP_KV_01: 12, QUARANTINED: 8, MATHEMATICALLY_UNREACHABLE: 2,
    NO_SOURCE: 439, SCHOOL_RECONCILIATION_REQUIRED: 25, SOURCE_REVIEW_REQUIRED: 5,
  });
  assert.equal(result.accounting.releasedSupportingUnits, 34);
  assert.equal(result.accounting.releasedSupportingCells, 33);
  assert.equal(result.accounting.historicalResearchScopePipeline, 290);
  assert.equal(result.accounting.additionsFromNoSource, 26);
  assert.equal(result.accounting.locatorUpgrades, 4);
  assert.equal(result.accounting.researchScopePipeline, 316);
  const acquired = result.cells.filter((c) => c.acquisitionRecordDigest);
  assert.equal(acquired.length, 30);
  for (const cell of acquired) {
    assert.equal(cell.publication, 'WITHHELD');
    for (const key of ['registeredInV3Release', 'interpretationAllowed', 'ownerAuthorized', 'releaseAuthorized', 'isPermissionToPublish']) assert.equal(cell[key], false, `${cell.cell}: ${key}`);
    for (const key of ['sourceAuthentication', 'rights', 'originalPassageAndLocator', 'semanticApplicability', 'schoolCompatibility', 'starIdentity', 'functionPalaceEquivalence']) assert.equal(cell.blockers[key], 'UNRESOLVED', `${cell.cell}: ${key}`);
    assert.equal(Object.hasOwn(cell, 'classicalText'), false);
  }
});

test('independent content pins reject recomputed self-hashes, false promotion and identity drift', () => {
  const original = readPinnedInputs();
  const cases = [
    ['duplicate acquisition', (x) => { x.wave20.records[1] = structuredClone(x.wave20.records[0]); rehash(x.wave20); }, /duplicate or unknown acquisition/],
    ['unknown cell', (x) => { x.wave20.records[0].cell = 'unknown:menh'; rehash(x.wave20); }, /duplicate or unknown acquisition/],
    ['wrong identity', (x) => { x.wave20.records[0].starId = 'wrong'; rehash(x.wave20); }, /duplicate or unknown acquisition/],
    ['wrong previous category', (x) => { x.wave20.records[0].previousWave19Category = 'RELEASED'; rehash(x.wave20); }, /historical category mismatch/],
    ['false owner approval', (x) => { x.wave20.records[0].ownerAuthorized = true; rehash(x.wave20); }, /invalid record locks/],
    ['false rights clearance', (x) => { x.wave20.records[0].rights = 'CLEARED'; rehash(x.wave20); }, /invalid record locks/],
    ['false release', (x) => { x.wave20.records[0].publication = 'released'; rehash(x.wave20); }, /invalid record locks/],
    ['fake source', (x) => { x.wave20.records[0].sourceId = 'UNKNOWN'; rehash(x.wave20); }, /source metadata mismatch/],
    ['changed passage with recomputed digest', (x) => { const r = x.wave20.records[0]; r.classicalText += '字'; r.classicalTextSha256 = digest(r.classicalText); rehash(x.wave20); }],
    ['changed school attribution', (x) => { x.wave20.records[0].schoolAttribution = 'OTHER'; rehash(x.wave20); }, /source metadata mismatch/],
    ['missing school reconciliation', (x) => { x.wave20.records.find((r) => r.sourceId === 'EXT_WANLI_XU_DAOZANG_ZWDSS_1607').conditions.requiresSchoolReconciliationRuling = false; rehash(x.wave20); }, /unknown or unflagged source/],
    ['wrong recorded Wave19 input pin', (x) => { x.wave20.inputArtifactPins[0].lfSha256 = '0'.repeat(64); rehash(x.wave20); }, /Wave20 census pin mismatch/],
    ['non-inert package', (x) => { x.wave20.status = 'ACTIVE'; rehash(x.wave20); }, /Wave20 status/],
    ['grid omission', (x) => { x.grid.cells.pop(); }, /invalid grid size/],
    ['grid duplication', (x) => { x.grid.cells[1] = structuredClone(x.grid.cells[0]); }, /invalid grid cell/],
    ['historical barred overlap', (x) => { const r = x.wave20.records[0]; const c = x.wave19.cells948.find((v) => v.cell === r.cell); c.canonicalCategory = 'BARRED_TAN_BIEN_OD_SRC_TB_01'; rehash(x.wave19); }, /prohibited transition/],
    ['release drift', (x) => { const stars = new Set(x.grid.cells.map((c) => c.starId)); for (const r of x.release.candidates) if (r.publication === 'released' && stars.has(r.publicContent?.starId)) r.publication = 'withheld'; }, /current release differs/],
  ];
  for (const [label, mutate, structuralFailure] of cases) {
    const inputs = structuredClone(original);
    mutate(inputs);
    assert.throws(() => buildSuccessor(inputs), /input content pin mismatch/, label);
    if (structuralFailure) assert.throws(() => testOnlyValidateStructuralInputs(inputs), structuralFailure, label);
  }
  // A self-hashed fabricated passage can satisfy structure, never the fixed input pin.
  // Structural validation is deliberately not provenance authentication.
  const changedText = structuredClone(original);
  changedText.wave20.records[0].classicalText += '字';
  changedText.wave20.records[0].classicalTextSha256 = digest(changedText.wave20.records[0].classicalText);
  rehash(changedText.wave20);
  assert.equal(testOnlyValidateStructuralInputs(changedText), undefined);
  assert.throws(() => buildSuccessor(changedText), /input content pin mismatch/);
});

test('fixed input bytes and deterministic --check preserve historical artifacts', () => {
  const inputs = readPinnedInputs();
  const paths = [...Object.keys(INPUT_PINS), OUTPUT_REL];
  const before = new Map(paths.map((p) => [p, digest(fs.readFileSync(path.join(ROOT, p)))]));
  assert.equal(fs.readFileSync(path.join(ROOT, OUTPUT_REL), 'utf8'), renderSuccessor(inputs));
  execFileSync(process.execPath, ['scripts/build-supporting-948-successor.mjs', '--check'], { cwd: ROOT, stdio: 'pipe' });
  assert.throws(() => execFileSync(process.execPath, ['scripts/build-supporting-948-successor.mjs', '--write'], { cwd: ROOT, stdio: 'pipe' }));
  for (const p of paths) assert.equal(digest(fs.readFileSync(path.join(ROOT, p))), before.get(p), p);

  const dir = fs.mkdtempSync(path.join(tmpdir(), 'b3-census-test-'));
  try {
    for (const p of Object.keys(INPUT_PINS)) {
      const dest = path.join(dir, p);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(path.join(ROOT, p), dest);
    }
    const target = path.join(dir, Object.keys(INPUT_PINS)[0]);
    fs.appendFileSync(target, ' ');
    assert.throws(() => readPinnedInputs(dir), /input pin mismatch/);
    assert.equal(fs.existsSync(path.join(dir, OUTPUT_REL)), false);
  } finally {
    const resolved = fs.realpathSync(dir);
    const relative = path.relative(fs.realpathSync(tmpdir()), resolved);
    assert.ok(relative && !relative.startsWith('..') && !path.isAbsolute(relative));
    assert.equal(fs.lstatSync(dir).isSymbolicLink(), false);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('live V3 supporting release reconciles the exact Phase13 draft and accepted post-P12C artifact while keeping both frozen successors intact', () => {
  const inputs = readPinnedInputs();
  const liveText = fs.readFileSync(path.join(ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8');
  assert.equal(digest(liveText), 'db99224699b9870ed966fb02b439f5267e823c68849a6e7638fc989e989e81a2');
  const liveRelease = JSON.parse(liveText);
  const ledgerText = fs.readFileSync(path.join(ROOT, 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'), 'utf8');
  assert.equal(digest(ledgerText), '5a3ab98a9c6a46075e5c368b1f79f5c2b87491f3344a16907b133ac774b5afbb');
  assert.equal(liveRelease.derivedFrom.aiLedgerSha256, digest(ledgerText));
  const reconciled = reconcileLiveSupportingRelease(liveRelease, {
    wave19: inputs.wave19,
    wave20: inputs.wave20,
    grid: inputs.grid,
    histRelease: inputs.release,
  });
  assert.equal(digest(canonicalJson(liveRelease)), '244c130722fc8319613aa9af4c4e2011d3ff87c40ea2a4e27280965b1299acb0');
  assert.equal(reconciled.mode, 'RECONCILED_PHASE13_DRAFT_EXACT');
  assert.equal(reconciled.historical.cells.length, 33);
  assert.equal(reconciled.historical.units, 34);
  assert.equal(reconciled.live.cells.length, 926);
  assert.equal(reconciled.live.units, 1078);
  assert.equal(reconciled.tier1AddedCells.length, 24);
  assert.equal(reconciled.explicitS004AddedCells.length, 30);
  assert.equal(reconciled.expAddedUnitsCount, 70);
  assert.equal(reconciled.laterAddedUnitsCount, 61);
  // The earlier accepted 1017-unit release still reconciles independently.
  const priorText = execFileSync('git', ['--no-replace-objects', 'show', 'fd2e436a4b0a9023782a28e009a58888f9455b1b:backend/src/knowledge/v3Release/v3-release.v1.json'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  assert.equal(digest(priorText), '2af76b79e7bc19d9cba648cf08896d5609eaa2d0eedcbb7afdada0e48f4aa3e2');
  const prior = JSON.parse(priorText);
  const context = { wave19: inputs.wave19, wave20: inputs.wave20, grid: inputs.grid, histRelease: inputs.release };
  // The accepted main artifact remains a distinct exact reconciliation.
  const acceptedText = execFileSync('git', ['--no-replace-objects', 'show', '0f96d3ff79fc2c26bf278a2ceb37cdaecead7dbc:backend/src/knowledge/v3Release/v3-release.v1.json'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  assert.equal(digest(acceptedText), '1f1dde39029863b85e0c2e52deff1a43a78d00915bd3d85cd879e8dcc2503840');
  const accepted = JSON.parse(acceptedText);
  const acceptedResult = reconcileLiveSupportingRelease(accepted, context);
  assert.equal(acceptedResult.mode, 'RECONCILED_POST_P12C_EXACT');
  assert.deepEqual({ ...acceptedResult, mode: 'RECONCILED_PHASE13_DRAFT_EXACT' }, reconciled);
  const priorCandidateIds = new Set(accepted.candidates.map(c => c.candidateId));
  const draftAdditions = liveRelease.candidates.filter(c => !priorCandidateIds.has(c.candidateId));
  assert.equal(draftAdditions.length, 224);
  assert.equal(liveRelease.candidates.length, 1840);
  for (const c of draftAdditions) {
    assert.deepEqual(Object.keys(c).sort(), ['candidateId', 'publication']);
    assert.equal(c.publication, 'withheld');
  }
  const releasedIds = a => a.candidates.filter(c => c.publication === 'released').map(c => c.candidateId).sort();
  assert.deepEqual(releasedIds(liveRelease), releasedIds(accepted));
  const earlier = reconcileLiveSupportingRelease(prior, context);
  assert.equal(earlier.mode, 'RECONCILED_POST_LEVELC_AND_EXP');
  assert.equal(earlier.live.units, 1017);
  assert.deepEqual(earlier.live.cells, reconciled.live.cells);
  const oldIds = new Set(prior.candidates.filter(c => c.publication === 'released').map(c => c.candidateId));
  const additional = liveRelease.candidates.find(c => c.publication === 'released' && !oldIds.has(c.candidateId) && c.publicContent.starId === 'ta_phu');
  assert.ok(additional);
  for (const mutate of [
    c => { c.contentDigest = 'a'.repeat(64); },
    c => { c.publicContent.paragraphs[0] += ' forged'; },
    c => { c.publication = 'withheld'; },
    c => { c.candidateId = 'v3u-forged'; },
  ]) {
    for (const original of [accepted, liveRelease]) {
      const forged = structuredClone(original);
      mutate(forged.candidates.find(c => c.candidateId === additional.candidateId));
      assert.throws(() => reconcileLiveSupportingRelease(forged, context), /explicit reconciliation required/);
    }
  }
  // An unchanged supporting released census is insufficient: the exact draft
  // pin must reject identity-only additions that were removed, forged, or
  // decorated with counterfeit public content.
  for (const mutate of [
    a => { a.candidates = a.candidates.filter(c => c.candidateId !== draftAdditions[0].candidateId); },
    a => { a.candidates.find(c => c.candidateId === draftAdditions[0].candidateId).candidateId = 'v3u-forged'; },
    a => { a.candidates.find(c => c.candidateId === draftAdditions[0].candidateId).publicContent = {}; },
  ]) {
    const forged = structuredClone(liveRelease);
    mutate(forged);
    assert.throws(() => reconcileLiveSupportingRelease(forged, context), /explicit reconciliation required/);
  }

  // Reject unauthorized promotion of any Wave 20 external-acquisition cell or historical regression
  const w20Rec = inputs.wave20.records[0];
  const forgedWave20 = structuredClone(liveRelease);
  forgedWave20.candidates.push({
    candidateId: 'v3u-forged',
    publication: 'released',
    publicContent: { starId: w20Rec.starId, palace: w20Rec.palaceId },
  });
  assert.throws(
    () => reconcileLiveSupportingRelease(forgedWave20, {
      wave19: inputs.wave19,
      wave20: inputs.wave20,
      grid: inputs.grid,
      histRelease: inputs.release,
    }),
    /explicit reconciliation required/,
  );

  execFileSync(
    process.execPath,
    ['docs/engineering/release-preparation/supporting-wave19-canonical-948-census/verify-successor-v2.mjs', '--check'],
    { cwd: ROOT, stdio: 'pipe' },
  );
});
