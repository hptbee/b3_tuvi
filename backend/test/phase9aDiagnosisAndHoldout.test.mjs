import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import { V3_COMMITTED_RELEASED_DIGESTS } from './fixtures/v3CommittedRelease.mjs';
import { convertB3 } from '../src/calendar/b3Calendar.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import {
  generatePhase8Corpus,
  natalFactGroupKeyOf,
  inputKeyOf,
  RARE_WITNESSES,
  CALENDAR_UNCERTAIN_CONTROLS
} from '../../scripts/evaluation/phase8Corpus.mjs';
import {
  generatePhase9Holdout,
  comparePhase9HoldoutRuns,
  PHASE9_HOLDOUT_MANIFEST_SCHEMA,
  PHASE9_HOLDOUT_BASELINE_SCHEMA,
  PHASE9_HOLDOUT_SEED,
  DEFAULT_PHASE9_HOLDOUT_MANIFEST_PATH,
  DEFAULT_PHASE9_HOLDOUT_BASELINE_PATH
} from '../../scripts/evaluation/phase9Holdout.mjs';
import {
  PHASE9A_DIAGNOSIS_SCHEMA,
  PHASE8E_FINAL_EVAL_PATH,
  DEFAULT_PHASE9A_DIAGNOSIS_PATH,
  DEFAULT_PHASE9A_REPORT_PATH,
  PRIMARY_CAUSES
} from '../../scripts/evaluation/diagnosePhase9A.mjs';

function sha256Hex(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

test('P9A-02: deterministic Phase 9 holdout generation enforces zero group/input overlap and excludes reference witnesses', () => {
  // Build a small synthetic reference exclusion set + real curated rare witnesses
  const miniPhase8 = generatePhase8Corpus({ size: 60, seed: 'p9a-mini-p8', splitSeed: 'p9a-mini-split' });
  const phase8GroupKeys = new Set(miniPhase8.entries.map((e) => e.groupKey));
  const phase8InputKeys = new Set(miniPhase8.entries.map((e) => e.inputKey));
  const curatedGroupKeys = new Set();
  const curatedInputKeys = new Set();
  for (const w of RARE_WITNESSES) {
    curatedInputKeys.add(inputKeyOf(w));
    const cast = normalizedChartCastOf({ name: '', ...w });
    if (cast?.chart?.ok) curatedGroupKeys.add(natalFactGroupKeyOf(cast));
  }
  const excluded = {
    phase8ManifestSha256: miniPhase8.manifest.digests.manifestSha256,
    phase8ChartCount: miniPhase8.entries.length,
    phase8GroupKeys,
    phase8InputKeys,
    curatedGroupKeys,
    curatedInputKeys,
    curatedSourceCounts: { rareWitnesses: { rawInputs: RARE_WITNESSES.length, castableInputs: RARE_WITNESSES.length } }
  };

  const run1 = generatePhase9Holdout({ size: 80, seed: 'p9a-unit-holdout-seed', excluded });
  const run2 = generatePhase9Holdout({ size: 80, seed: 'p9a-unit-holdout-seed', excluded });

  assert.equal(run1.entries.length, 80);
  assert.equal(run1.manifest.digests.manifestSha256, run2.manifest.digests.manifestSha256);
  assert.equal(run1.manifest.sealedForPhase9H, true);
  assert.equal(run1.manifest.individualChartsExposed, false);
  assert.equal(run1.manifest.personalBirthRecords, 0);
  assert.equal(run1.manifest.zeroOverlapProof.overlapWithPhase8, 0);
  assert.equal(run1.manifest.zeroOverlapProof.overlapWithCuratedWitnesses, 0);
  assert.equal(run1.manifest.zeroOverlapProof.inputKeyOverlapWithPhase8, 0);
  assert.equal(run1.manifest.zeroOverlapProof.inputKeyOverlapWithCuratedWitnesses, 0);
  assert.equal(run1.manifest.zeroOverlapProof.strictZeroOverlapVerified, true);

  for (const e of run1.entries) {
    assert.equal(phase8GroupKeys.has(e.groupKey), false);
    assert.equal(curatedGroupKeys.has(e.groupKey), false);
    assert.equal(phase8InputKeys.has(e.inputKey), false);
    assert.equal(curatedInputKeys.has(e.inputKey), false);
  }
});

test('P9A-02: committed sealed Phase 9 holdout manifest & baseline verify stratification, zero overlap, digest integrity, and zero chart exposure', () => {
  assert.equal(fs.existsSync(DEFAULT_PHASE9_HOLDOUT_MANIFEST_PATH), true);
  assert.equal(fs.existsSync(DEFAULT_PHASE9_HOLDOUT_BASELINE_PATH), true);

  const manifestText = fs.readFileSync(DEFAULT_PHASE9_HOLDOUT_MANIFEST_PATH, 'utf8');
  const baselineText = fs.readFileSync(DEFAULT_PHASE9_HOLDOUT_BASELINE_PATH, 'utf8');
  const manifest = JSON.parse(manifestText);
  const baseline = JSON.parse(baselineText);

  // Zero individual holdout chart inputs exposed in either JSON file
  assert.equal(manifest.schema, PHASE9_HOLDOUT_MANIFEST_SCHEMA);
  assert.equal(baseline.schema, PHASE9_HOLDOUT_BASELINE_SCHEMA);
  assert.equal(manifest.sealedForPhase9H, true);
  assert.equal(baseline.sealedForPhase9H, true);
  assert.equal(manifest.individualChartsExposed, false);
  assert.equal(baseline.individualChartsExposed, false);
  assert.equal(Object.hasOwn(manifest, 'entries'), false);
  assert.equal(Object.hasOwn(baseline, 'entries'), false);
  assert.equal(manifestText.includes('P9H-00001'), false, 'Holdout manifest must never expose individual chart rows');
  assert.equal(baselineText.includes('P9H-00001'), false, 'Holdout baseline must never expose individual chart rows');

  // Seed commitment, size, stratification & strict zero-overlap proof
  assert.equal(manifest.seedCommitment.seed, PHASE9_HOLDOUT_SEED);
  assert.equal(manifest.seedCommitment.distinctFromPhase8Seeds, true);
  assert.ok(manifest.size >= 2000);
  assert.equal(manifest.size, 2400);
  assert.equal(manifest.personalBirthRecords, 0);
  assert.equal(manifest.zeroOverlapProof.overlapWithPhase8, 0);
  assert.equal(manifest.zeroOverlapProof.overlapWithCuratedWitnesses, 0);
  assert.equal(manifest.zeroOverlapProof.inputKeyOverlapWithPhase8, 0);
  assert.equal(manifest.zeroOverlapProof.inputKeyOverlapWithCuratedWitnesses, 0);
  assert.equal(manifest.zeroOverlapProof.strictZeroOverlapVerified, true);

  assert.equal(manifest.coverage.gendersCovered, 2);
  assert.equal(manifest.coverage.hoursCovered, 12);
  assert.equal(manifest.coverage.stemsCovered, 10);
  assert.equal(manifest.coverage.branchesCovered, 12);
  assert.equal(manifest.coverage.cucsCovered, 5);
  assert.equal(manifest.coverage.erasCovered, 4);
  assert.equal(manifest.coverage.layoutsCovered, 144);
  assert.equal(manifest.coverage.layoutGenderCovered, 288);
  assert.equal(manifest.coverage.validJiaziCovered, 60);

  // Digest integrity on manifest & baseline
  const recomputedManifestSha = sha256Hex(JSON.stringify({
    schema: manifest.schema,
    seed: manifest.seedCommitment.seed,
    size: manifest.size,
    holdoutRowsDigest: manifest.digests.holdoutRowsDigest,
    excludedReferenceDigest: manifest.digests.excludedReferenceDigest,
    controlsDigest: manifest.digests.controlsDigest
  }));
  assert.equal(manifest.digests.manifestSha256, recomputedManifestSha);
  assert.equal(baseline.corpus.manifestSha256, manifest.digests.manifestSha256);
  assert.equal(
    sha256Hex(baseline.pairedOutcomeVector.deflateBase64),
    baseline.pairedOutcomeVector.outcomeVectorSha256
  );

  const { deterministicDigest, ...baselineWithoutDigest } = baseline;
  const recomputedBaselineDigest = sha256Hex(JSON.stringify({
    ...baselineWithoutDigest,
    baseline: { ...baselineWithoutDigest.baseline, sourceSha: undefined }
  }));
  assert.equal(deterministicDigest, recomputedBaselineDigest);

  // Denominator reconciliation on 2,400 x 14 = 33,600 placements
  const ov = baseline.metrics.overall;
  assert.equal(ov.attempted, 33600);
  assert.equal(ov.error, 0);
  assert.equal(
    ov.clean_released + ov.released_with_undetermined_peers + ov.no_applicable + ov.not_evaluable + ov.none_released + ov.error,
    ov.attempted
  );
  assert.equal(
    ov.clean_explicit + ov.clean_derived_rule + ov.clean_derived_fallback + ov.clean_formation_only,
    ov.clean_released
  );

  // Paired holdout comparator clustered by natal group (identity + synthetic gain + regression controls)
  const ident = comparePhase9HoldoutRuns(baseline, baseline);
  assert.equal(ident.overall.netGain, 0);
  assert.equal(ident.overall.natalGroupsClustered, baseline.corpus.uniqueNatalGroups);
  assert.equal(ident.phase9CoverageGate.coverageGainClaimAllowed, false);

  const baseBytes = zlib.inflateSync(Buffer.from(baseline.pairedOutcomeVector.deflateBase64, 'base64'));
  const palaceBytes = zlib.inflateSync(Buffer.from(baseline.pairedOutcomeVector.palaceIndexDeflateBase64, 'base64'));
  const improved = Buffer.from(baseBytes);
  const quanLocIdx = PALACE_FUNCTION_ORDER.indexOf('quan_loc');
  for (let slot = 0; slot < improved.length; slot += 1) {
    if (palaceBytes[slot] === quanLocIdx && improved[slot] === 5) improved[slot] = 0;
  }
  const candDoc = {
    ...baseline,
    pairedOutcomeVector: {
      ...baseline.pairedOutcomeVector,
      deflateBase64: zlib.deflateSync(improved).toString('base64')
    }
  };
  const gained = comparePhase9HoldoutRuns(baseline, candDoc);
  assert.ok(gained.overall.explicitCi95LowPp > 0);
  assert.ok(gained.priority4Combined.ci95LowPp > 0);
  assert.equal(gained.phase9CoverageGate.palacesWithAnyLoss.length, 0);
  assert.equal(gained.phase9CoverageGate.coverageGainClaimAllowed, true);
});

test('P9A-01 & P9A-03: Phase 9A diagnosis reconciles all 140,000 placements, 116,538 non-clean, 3,005 unresolved peers, and zero drift vs Phase 8E', () => {
  assert.equal(fs.existsSync(DEFAULT_PHASE9A_DIAGNOSIS_PATH), true);
  assert.equal(fs.existsSync(DEFAULT_PHASE9A_REPORT_PATH), true);

  const doc = JSON.parse(fs.readFileSync(DEFAULT_PHASE9A_DIAGNOSIS_PATH, 'utf8'));
  const phase8e = JSON.parse(fs.readFileSync(PHASE8E_FINAL_EVAL_PATH, 'utf8'));
  assert.equal(doc.schema, PHASE9A_DIAGNOSIS_SCHEMA);
  assert.equal(doc.devCorpusOnly, true);
  assert.equal(doc.sealedHoldoutTouchedDuringDiagnosis, false);

  // Recompute diagnosis deterministicDigest
  const { deterministicDigest, ...withoutDigest } = doc;
  const recomputedDigest = sha256Hex(JSON.stringify({
    ...withoutDigest,
    p9a01BenchmarkReproduction: { ...withoutDigest.p9a01BenchmarkReproduction, currentMainSha: undefined }
  }));
  assert.equal(deterministicDigest, recomputedDigest);

  // P9A-01 zero-drift reproduction against phase8e-final-eval.v1.json
  const p1 = doc.p9a01BenchmarkReproduction;
  assert.equal(p1.zeroDriftVerified, true);
  assert.equal(p1.cellsReconciled, 168);
  assert.equal(p1.cellMismatchesCount, 0);
  assert.equal(p1.outcomeVectorSha256, phase8e.integratedCandidate.outcomeVectorSha256);
  assert.equal(p1.inventory.registered, 1288);
  assert.equal(p1.inventory.released, 1280);
  assert.equal(p1.inventory.servable, 1274);
  assert.equal(p1.inventory.withheld, 8);
  assert.equal(p1.inventory.activeAuthorityKeys, 71);

  // P9A-03 exact reconciliation of 140,000 placements and 116,538 + 3,005 attributed causes
  const p3 = doc.p9a03ExhaustiveAttribution;
  assert.equal(p3.reconciliation.totalPlacements, 140000);
  assert.equal(p3.reconciliation.cleanReleased, 20457);
  assert.equal(p3.reconciliation.releasedWithUndeterminedPeers, 3005);
  assert.equal(p3.reconciliation.noApplicable, 61505);
  assert.equal(p3.reconciliation.notEvaluable, 55033);
  assert.equal(p3.reconciliation.nonCleanTotal, 116538);
  assert.equal(p3.reconciliation.nonCleanPlusUndeterminedPeersTotal, 119543);
  assert.equal(p3.reconciliation.unexplainedTotal, 0);
  assert.equal(p3.reconciliation.exactSumReconciled, true);

  const sumObj = (obj) => Object.values(obj).reduce((s, v) => s + v, 0);
  assert.equal(sumObj(p3.byPrimaryCause.no_applicable), 61505);
  assert.equal(sumObj(p3.byPrimaryCause.not_evaluable), 55033);
  assert.equal(sumObj(p3.byPrimaryCause.combined_non_clean_116538), 116538);
  assert.equal(sumObj(p3.byPrimaryCause.released_with_undetermined_peers), 3005);
  assert.equal(sumObj(p3.byPrimaryCause.all_119543), 119543);

  // Per-palace x per-cause matrix sums reconcile to exact overall totals
  let palNoApp = 0;
  let palNotEval = 0;
  let palUndet = 0;
  let palClean = 0;
  for (const p of PALACE_FUNCTION_ORDER) {
    const row = p3.byPalaceCauseMatrix[p];
    assert.ok(row);
    assert.equal(sumObj(row.no_applicable), row.no_applicable_total);
    assert.equal(sumObj(row.not_evaluable), row.not_evaluable_total);
    assert.equal(sumObj(row.released_with_undetermined_peers), row.released_with_undetermined_peers_total);
    assert.equal(
      row.clean_released + row.no_applicable_total + row.not_evaluable_total + row.released_with_undetermined_peers_total,
      row.attempted
    );
    palClean += row.clean_released;
    palNoApp += row.no_applicable_total;
    palNotEval += row.not_evaluable_total;
    palUndet += row.released_with_undetermined_peers_total;
  }
  assert.equal(palClean, 20457);
  assert.equal(palNoApp, 61505);
  assert.equal(palNotEval, 55033);
  assert.equal(palUndet, 3005);

  // Mandatory deep-dive totals
  const tl = p3.deepDives.thienLuongTaiBach;
  assert.equal(tl.cellMetrics.not_evaluable, 817);
  assert.equal(tl.byOutcomeAndCause.reduce((s, r) => s + r.placements, 0), tl.cellMetrics.attempted);

  const tham = p3.deepDives.thamLangQuanLoc;
  assert.equal(tham.cellMetrics.no_applicable, 713);
  assert.equal(tham.byOutcomeAndCause.reduce((s, r) => s + r.placements, 0), tham.cellMetrics.attempted);

  const menhU = p3.deepDives.menhUnresolvedPeers;
  assert.equal(menhU.totalPlacements, 1967);
  assert.equal(menhU.byStar.reduce((s, r) => s + r.placements, 0), 1967);
  assert.equal(menhU.byCauseAndSubCause.reduce((s, r) => s + r.placements, 0), 1967);

  // P9A-04 feasibility ceiling & stretch goals present
  const p4 = doc.p9a04RankingAndFeasibility;
  assert.ok(p4.rankedCaseFamilies.length >= 20);
  assert.equal(p4.feasibilityAnalysis.stretchGoalFeasibility.length, 5);
  assert.equal(p4.feasibilityAnalysis.firstTwoSelectedSourcePackets.length, 2);
});

// Phase 9A's diagnosis measured a fixed accepted runtime, not a promise that
// later approved domain decisions and released units can never change a cell.
// Replay the historical witnesses on those actual committed bytes rather than
// rewriting their expected outcomes or simulating the old evaluator.
const PHASE9A_SNAPSHOT = '6d97e1de82ee8153b22155b7504a73564cd927e2';
const HISTORICAL_ARTIFACTS = {
  'backend/src/knowledge/v3Release/v3-release.v1.json': '4113810695ee1cf49f50af947024eda63ba5fa115aad5fcb0eea35f1924a8024',
  'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json': 'b1da5d951bfce9c44cd2e1a4643d83417dd9c963bdaec3cba396e1a874c58887',
  'docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json': '453d81bcdaadcefd46782526f622a330464bb790ca52c8555401905b8878b50d',
  'docs/planning/chinhtinh-campaign/COVERAGE_MATRIX.md': '6e379b01158222161eb02c889a747be1239b345340984e3b74bff587ea96a272',
};
const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));
function replayHistoricalPhase9AWitnesses(witnesses) {
  const git = (...args) => execFileSync('git', ['--no-replace-objects', '-c', 'core.commitGraph=false', ...args], {
    cwd: REPO_ROOT, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024, timeout: 120000,
  });
  assert.equal(git('rev-parse', PHASE9A_SNAPSHOT + '^{commit}').toString().trim(), PHASE9A_SNAPSHOT);
  git('merge-base', '--is-ancestor', PHASE9A_SNAPSHOT, 'HEAD');
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-p9a-snapshot-'));
  const snapshot = path.join(parent, 'repo');
  const dependencyPath = path.join(snapshot, 'backend', 'node_modules');
  let added = false, linked = false;
  try {
    git('-c', 'core.autocrlf=false', 'worktree', 'add', '--detach', '--quiet', snapshot, PHASE9A_SNAPSHOT);
    added = true;
    for (const [file, digest] of Object.entries(HISTORICAL_ARTIFACTS)) {
      assert.equal(sha256Hex(fs.readFileSync(path.join(snapshot, file), 'utf8').replaceAll('\r\n', '\n')), digest, file);
    }
    for (const file of ['backend/package.json', 'backend/package-lock.json']) {
      assert.deepEqual(git('show', PHASE9A_SNAPSHOT + ':' + file), git('show', 'HEAD:' + file), file);
      const lf = root => fs.readFileSync(path.join(root, file), 'utf8').replaceAll('\r\n', '\n');
      assert.equal(lf(snapshot), lf(REPO_ROOT), file);
    }
    fs.symlinkSync(path.join(REPO_ROOT, 'backend', 'node_modules'), dependencyPath, 'junction');
    linked = true;
    const runner = `
      import fs from 'node:fs';
      import assert from 'node:assert/strict';
      import { defaultV3Release, V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE } from './backend/src/knowledge/v3Release/v3Runtime.js';
      assert.equal(V3_DOMAIN_AUTHORITY_BASE, '57eee2073cd44fc8c19cfb8aad15f92f2804af3f');
      assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, 'cef7ab004cc4688c225f8e1d76e8c8da6d89ff17');
      import { convertB3 } from './backend/src/calendar/b3Calendar.js';
      assert.equal(defaultV3Release.releasedCount(), 1280);
      assert.equal(defaultV3Release.activeDecisionIds().length, 71);
      assert.equal(defaultV3Release.warm(), true);
      const witnesses = JSON.parse(fs.readFileSync(0, 'utf8'));
      console.log(JSON.stringify(witnesses.map(w => ({
        ...defaultV3Release.interpretIdentified(w.input, w.selection),
        calendarCertainty: convertB3({year:w.input.year, month:w.input.month, day:w.input.day}).calendar.certainty,
      }))));
    `;
    return JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', runner], {
      cwd: snapshot, input: JSON.stringify(witnesses), encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'], maxBuffer: 16 * 1024 * 1024, timeout: 240000,
    }));
  } finally {
    if (linked) fs.unlinkSync(dependencyPath);
    if (added) git('worktree', 'remove', '--force', snapshot);
    fs.rmSync(parent, { recursive: true, force: true });
  }
}

test('P9A-03: every observed ENGINE_CAST primary-cause witness replays on the exact frozen Phase 9A runtime', () => {
  const text = fs.readFileSync(DEFAULT_PHASE9A_DIAGNOSIS_PATH, 'utf8');
  assert.equal(sha256Hex(text.replaceAll('\r\n', '\n')), '2402db2e7aae79679682cad07ca1bc7d8fcfcf82b951f9b1be6db47d84f7acad');
  const doc = JSON.parse(text);
  assert.equal(doc.p9a01BenchmarkReproduction.currentMainSha, PHASE9A_SNAPSHOT);
  const p3 = doc.p9a03ExhaustiveAttribution;
  const observedCauses = PRIMARY_CAUSES.filter((c) => p3.byPrimaryCause.all_119543[c] > 0);
  assert.deepEqual(observedCauses, ['VALID_NEGATIVE', 'MISSING_CLAUSE', 'UNLIFTED_CONVENTION', 'DISPUTED_RULE', 'LEFT_UNRESOLVED_OPERAND']);
  const witnesses = observedCauses.map(cause => {
    const w = p3.reproducibleWitnessesByObservedCause[cause];
    assert.ok(w, `Missing reproducible witness for observed primary cause: ${cause}`);
    assert.equal(w.primaryCause, cause);
    return w;
  });
  const calW = p3.nonCorpusControlWitnesses.CALENDAR_HOLD;
  const results = replayHistoricalPhase9AWitnesses([...witnesses, calW]);
  assert.equal(results.length, witnesses.length + 1);
  for (const [index, w] of witnesses.entries()) {
    const trace = results[index];
    assert.equal(trace.traceStatus, 'COMPLETE', w.primaryCause);
    assert.equal(trace.calendarCertainty, 'COMPUTED', w.primaryCause);
    if (w.outcome === 'released_with_undetermined_peers') {
      assert.equal(trace.response.availability, 'released', w.primaryCause);
      assert.equal(trace.response.undetermined, true, w.primaryCause);
    } else {
      assert.equal(trace.response.availability, w.outcome, w.primaryCause);
    }
    if (w.servedUnitIds) {
      assert.deepEqual(trace.served.map(row => row.unitId).sort(), [...w.servedUnitIds].sort(), w.primaryCause);
    } else {
      assert.deepEqual(trace.served, [], w.primaryCause);
    }
    if (w.undeterminedUnits) {
      assert.deepEqual(trace.undetermined.map(row => row.unitId).sort(), w.undeterminedUnits.map(row => row.unitId).sort(), w.primaryCause);
    }
  }

  const historicalHold = results.at(-1);
  assert.equal(historicalHold.calendarCertainty, 'BOUNDARY_UNCERTAIN');
  assert.equal(historicalHold.response.availability, 'not_evaluable');
  assert.deepEqual(historicalHold.served, []);
  // The calendar control is still required to fail closed on today's runtime.
  const conv = convertB3({ year: calW.input.year, month: calW.input.month, day: calW.input.day });
  assert.equal(conv.calendar.certainty, 'BOUNDARY_UNCERTAIN');
  const calResp = defaultV3Release.interpret(calW.input, calW.selection);
  assert.equal(calResp.availability, 'not_evaluable');
  assert.equal(CALENDAR_UNCERTAIN_CONTROLS[0].id, calW.controlId);
});

test('P9A-03: live witnesses preserve negative and unresolved controls; approved Phase 11B and Scope-008 changes are exact', () => {
  const doc = JSON.parse(fs.readFileSync(DEFAULT_PHASE9A_DIAGNOSIS_PATH, 'utf8'));
  const p3 = doc.p9a03ExhaustiveAttribution;
  const artifact = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8'));
  const ledger = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'), 'utf8'));
  const approvedIdentity = unitId => {
    const candidateId = tokenOf(unitId);
    const candidate = artifact.candidates.find(c => c.candidateId === candidateId);
    assert.equal(candidate.publication, 'released', unitId);
    assert.equal(candidate.contentDigest, V3_COMMITTED_RELEASED_DIGESTS[candidateId], unitId);
    const entry = ledger.entries.find(e => e.starId === candidateId);
    assert.equal(entry.contentDigest, candidate.contentDigest, unitId);
    const review = entry.aiVerification.at(-1);
    assert.equal(review.decision, 'approved', unitId);
    assert.equal(review.reviewedDigest, candidate.contentDigest, unitId);
    return { unitId, candidateId, contentDigest: candidate.contentDigest };
  };
  const ids = rows => rows.map(({ unitId, candidateId, contentDigest }) => ({ unitId, candidateId, contentDigest }))
    .sort((a, b) => a.unitId.localeCompare(b.unitId));
  const expected = {
    VALID_NEGATIVE: { availability: 'no_applicable', served: [], undetermined: [] },
    MISSING_CLAUSE: { availability: 'released', served: ['P2:tham_lang:quan_loc:3'], undetermined: [] },
    UNLIFTED_CONVENTION: { availability: 'no_applicable', served: [], undetermined: [] },
    DISPUTED_RULE: { availability: 'released', served: ['P3:formation:nhat_sinh_co_ban:1'],
      undetermined: ['P2M3:pha_quan:menh:02', 'P2M3:pha_quan:menh:03', 'P2M3:pha_quan:menh:25', 'P2M3:pha_quan:menh:29'] },
    LEFT_UNRESOLVED_OPERAND: { availability: 'released', served: ['P2M3:pha_quan:menh:02', 'P2M3:pha_quan:menh:03', 'P2M3:pha_quan:menh:24a'],
      undetermined: ['P3:formation:nhat_sinh_co_ban:1'] },
  };
  assert.ok(defaultV3Release.activeDecisionIds().includes('MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG'));
  for (const [cause, spec] of Object.entries(expected)) {
    const w = p3.reproducibleWitnessesByObservedCause[cause];
    const cast = normalizedChartCastOf({ ...w.input, name: '' });
    const palace = cast.chart.palaces.find(p => p.functionId === w.selection.palaceId);
    assert.equal(palace.branchId, w.chartFacts.branchId, cause);
    assert.deepEqual(palace.stars.filter(s => s.category === 'chinh_tinh').map(s => s.starId).sort(), [...w.chartFacts.majorsInPalace].sort(), cause);
    const stars = new Set(palace.stars.map(s => s.starId));
    if (cause === 'MISSING_CLAUSE') {
      // Phase 11B (406c87e4), J2:747, added the separately approved solo
      // Tham Lang + Yang/Tuo/Kong/Jie clause. This Tý chart contains Kình
      // Dương + Địa Không, not the tứ-mộ Kình Dương or Hỏa/Linh hold.
      assert.equal(palace.branchId, 1);
      assert.ok(stars.has('kinh_duong') && stars.has('dia_khong'));
      assert.ok(['hoa_tinh', 'linh_tinh', 'van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'].every(s => !stars.has(s)));
      const opposite = cast.chart.palaces.find(p => p.branchId === (palace.branchId + 5) % 12 + 1);
      assert.ok(opposite.stars.every(s => !['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'].includes(s.starId)));
    } else if (cause === 'UNLIFTED_CONVENTION') {
      // Scope-008 settles only the old listed-pair negative; later :2
      // covers the actual Vũ Khúc cohost but Hỏa/Linh excludes it.
      assert.equal(palace.branchId, 3);
      assert.ok(['thien_tuong', 'vu_khuc', 'hoa_tinh', 'linh_tinh'].every(s => stars.has(s)));
    }

    const trace = defaultV3Release.interpretIdentified(w.input, w.selection);
    assert.equal(trace.traceStatus, 'COMPLETE', cause);
    assert.equal(trace.response.availability, spec.availability, cause);
    assert.equal(trace.response.undetermined, spec.availability === 'released' && spec.undetermined.length > 0, cause);
    assert.equal(trace.response.interpretations.length, spec.served.length, cause);
    assert.deepEqual(ids(trace.served), ids(spec.served.map(approvedIdentity)), cause);
    assert.deepEqual(ids(trace.undetermined), ids(spec.undetermined.map(approvedIdentity)), cause);
    if (cause === 'MISSING_CLAUSE') {
      const released = artifact.candidates.find(c => c.candidateId === tokenOf(spec.served[0]));
      assert.deepEqual(trace.response.interpretations, [{ ...released.publicContent, applicability: 'APPLIES', provenance: released.provenance }]);
    }
  }
});
