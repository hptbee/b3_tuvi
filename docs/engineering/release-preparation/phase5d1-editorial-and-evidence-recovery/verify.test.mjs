import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  CANONICAL_LIFECYCLE_DEEP_SEMANTICS_SLICE_SHA256,
  CANONICAL_POST_BUG4_TARGET_SHAS,
  CANONICAL_POST_PHASE6A_F13_OVERRIDES,
  CANONICAL_PRE_BUG4_TARGET_SHAS,
  CANONICAL_SUPPORTED_SNAPSHOT_FILES,
  PKG_DIR,
  REPO_ROOT,
  canonicalSha256,
  isTrackedLifecyclePredicate,
  lifecycleDeepSemanticsSliceSha256,
  resolveRepoSnapshotFromHashes,
  resolveWs5Expectation,
  sha256Lf,
  verifyPhase5d1,
} from './verify.mjs';
import { applyJsonPatchVerified } from '../../../../backend/src/knowledge/semantics/interpretationV3/wave2Reconciliation.js';
import { formationChartRecord, prepareFormationChart } from '../../../../backend/src/knowledge/semantics/formationsV3/chartFacts.js';
import {
  CANONICAL_FORMATION_LIFECYCLE_STATES,
  FORMATION_DEFINITIONS_V1,
  FORMATION_DEFINITIONS_CATALOG_V1,
  FORMATION_DEFINITIONS_CATALOG_V2,
  FORMATION_DEFINITIONS_W1_PURE_7,
  FORMATION_DEFINITIONS_W1_EXT_33,
  FORMATION_DEFINITIONS_PHASE5B_MING_W1,
  evaluateFormationTree,
  evaluateDynamicFormationLifecycle,
} from '../../../../backend/src/knowledge/semantics/formationsV3/index.js';

function copyPkgToTmp() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-p5d1-test-'));
  fs.cpSync(PKG_DIR, tmp, { recursive: true });
  return tmp;
}

function withTmpPkg(fn) {
  const tmp = copyPkgToTmp();
  try {
    fn(tmp);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

function rePinAll(tmp) {
  const manifestPath = path.join(tmp, 'evidence-manifest.v1.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  for (const art of manifest.packageArtifacts) {
    const rel = path.basename(art.rel);
    const sub = art.rel.includes('/staged-editorial-reviews/')
      ? path.join('staged-editorial-reviews', rel)
      : rel;
    const abs = path.join(tmp, sub);
    if (fs.existsSync(abs)) {
      const text = fs.readFileSync(abs, 'utf8');
      art.sha256 = sha256Lf(text);
      art.bytes = Buffer.byteLength(text, 'utf8');
    }
  }
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  const sumPath = path.join(tmp, 'phase5d1-summary.v1.json');
  const sum = JSON.parse(fs.readFileSync(sumPath, 'utf8'));
  const oldSha = sum.packageSha256;
  for (const name of Object.keys(sum.artifactPins)) {
    sum.artifactPins[name] = sha256Lf(fs.readFileSync(path.join(tmp, name), 'utf8'));
  }
  const { packageSha256: _ignored, ...body } = sum;
  const newSha = canonicalSha256(body);
  sum.packageSha256 = newSha;
  fs.writeFileSync(sumPath, JSON.stringify(sum, null, 2) + '\n', 'utf8');
  const readmePath = path.join(tmp, 'README.md');
  fs.writeFileSync(readmePath, fs.readFileSync(readmePath, 'utf8').replace(oldSha, newSha), 'utf8');
}

function copyMockRoot(mutator) {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-p5d1-root-'));
  const manifest = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'evidence-manifest.v1.json'), 'utf8'));
  const bug4 = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'bug4-source-attribution-remediation.v1.json'), 'utf8'));
  const rels = new Set([
    ...manifest.pinnedRepoInputs.map((i) => i.path),
    ...Object.keys(manifest.supportedRepoSnapshots.ORIGIN_MAIN.files),
    'backend/src/knowledge/semantics/interpretationV3/wave2-overlay-successors.v1.json',
    'docs/knowledge/research/contextual-stars-v2/SPECS.json',
    'docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/migration-inventory.json',
    ...bug4.sourceCorpusProofs.map((s) => s.path),
    ...bug4.stagedFilePatches.map((p) => p.targetPath),
    bug4.extraMarkdownCorrection.targetPath,
  ]);
  for (const rel of rels) {
    const dst = path.join(tmpRoot, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(path.join(REPO_ROOT, rel), dst);
  }
  if (mutator) mutator(tmpRoot);
  return tmpRoot;
}

function revertBug4TargetInRoot(tmpRoot, bug4, targetPath) {
  if (targetPath === bug4.extraMarkdownCorrection.targetPath) {
    const abs = path.join(tmpRoot, targetPath);
    const lines = fs.readFileSync(abs, 'utf8').replace(/\r\n/g, '\n').split('\n');
    lines[bug4.extraMarkdownCorrection.line - 1] = bug4.extraMarkdownCorrection.oldLine;
    fs.writeFileSync(abs, lines.join('\n'), 'utf8');
    return;
  }
  const spec = bug4.stagedFilePatches.find((p) => p.targetPath === targetPath);
  assert.ok(spec, `missing bug4 patch spec for ${targetPath}`);
  const abs = path.join(tmpRoot, targetPath);
  const doc = JSON.parse(fs.readFileSync(abs, 'utf8'));
  const reverseOps = [];
  for (let i = 0; i < spec.rfc6902Patch.length; i += 1) {
    const op = spec.rfc6902Patch[i];
    if (op.op === 'add' && op.path === '/sources/-') {
      const idx = doc.sources.findIndex((s) => s.id === op.value.id);
      assert.ok(idx >= 0, `expected added source ${op.value.id}`);
      doc.sources.splice(idx, 1);
    } else if (op.op === 'test' && spec.rfc6902Patch[i + 1]?.op === 'replace' && spec.rfc6902Patch[i + 1].path === op.path) {
      reverseOps.push({ op: 'replace', path: op.path, value: op.value });
      i += 1;
    }
  }
  const reverted = reverseOps.length > 0 ? applyJsonPatchVerified(doc, reverseOps).document : doc;
  fs.writeFileSync(abs, JSON.stringify(reverted, null, 2) + '\n', 'utf8');
}

const makeRuntimeOverride = (overrideEval) => ({
  formationChartRecord,
  prepareFormationChart,
  evaluateFormationTree,
  evaluateDynamicFormationLifecycle: overrideEval,
  CANONICAL_FORMATION_LIFECYCLE_STATES,
  FORMATION_DEFINITIONS_V1,
  FORMATION_DEFINITIONS_CATALOG_V1,
  FORMATION_DEFINITIONS_CATALOG_V2,
  FORMATION_DEFINITIONS_W1_PURE_7,
  FORMATION_DEFINITIONS_W1_EXT_33,
  FORMATION_DEFINITIONS_PHASE5B_MING_W1,
});

test('Phase 5D.1 package passes full non-circular verification across WS1-WS5, F5-S1, BUG-4 & Cross-PR', () => {
  const res = verifyPhase5d1();
  assert.equal(res.ok, true);
  assert.ok(['ORIGIN_MAIN', 'POST_PR1108', 'POST_PHASE6A'].includes(res.snapshotId));
  assert.equal(res.bug4State, 'POST_BUG4_APPLIED');
  assert.deepEqual(res.ws1, { total: 10, approved: 8, rejected: 2, uniqueGlobalSessions: 20 });
  assert.deepEqual(res.ws2, { verdict: 'VALID_PENDING_GOVERNED_ACTIVATION', witnesses: 6, semanticEvalVerified: true });
  assert.deepEqual(res.ws3, { total: 5, verifier: 'VERIFIED', witnesses: 18 });
  assert.deepEqual(res.ws4, { total: 34, verifier: 'VERIFIED', insufficient: 33, blocked: 1, witnesses: 68 });
  assert.deepEqual(res.ws4Bug4, { corpusProofs: 20, stagedFilePatches: 8 });
  assert.deepEqual(res.ws5, {
    bugsUncovered: 5,
    contested: 6,
    lifecycleSpecs: 12,
    baselineWitnesses: 33,
    baselineFactsVerified: 76,
    baselineLifecycleVerified: 33,
    advCounterexamples: 14,
    advLifecycleVerified: 14,
  });
});

test('F13 negative controls: partial rollback, mixed snapshot, missing breaker, and wrong anchors fail', () => {
  const mixedRoot = copyMockRoot((tmpRoot) => {
    const lce = path.join(tmpRoot, 'backend/src/knowledge/semantics/formationsV3/lifecycleEngine.js');
    fs.writeFileSync(lce, fs.readFileSync(lce, 'utf8') + '// simulated partial rollback\n', 'utf8');
  });
  try {
    assert.throws(() => verifyPhase5d1({ root: mixedRoot }), /MIXED_OR_UNSUPPORTED_REPO_SNAPSHOT/);
  } finally {
    fs.rmSync(mixedRoot, { recursive: true, force: true });
  }

  // Simulated engine returning wrong anchors on FD-V05A even if lifecycle state stays matching
  const wrongAnchorRuntime = makeRuntimeOverride((id, chart) => {
    const out = evaluateDynamicFormationLifecycle(id, chart);
    if (out?.definitionId === 'FD-V05A') {
      return { ...out, anchors: ['menh'] };
    }
    return out;
  });
  assert.throws(() => verifyPhase5d1({ formationsRuntime: wrongAnchorRuntime }), /WS5_ANCHORS_MISMATCH|WS5_ADV_ANCHORS_MISMATCH/);

  // Simulated engine dropping combo_19 breaker predicate while pretending state unchanged
  const curSnap = verifyPhase5d1().snapshotId;
  const tamperedBreakerRuntime = makeRuntimeOverride((id, chart) => {
    const out = evaluateDynamicFormationLifecycle(id, chart);
    if (out?.definitionId === 'FD-P3-19' && out.canonicalLifecycle?.primaryLifecycleState !== 'NOT_APPLICABLE') {
      return {
        ...out,
        explainability: {
          ...out.explainability,
          missingPredicates: curSnap === 'ORIGIN_MAIN' ? ['combo_19:breaker_companion_q3_t1_ma:UNRESOLVED'] : [],
        },
      };
    }
    return out;
  });
  assert.throws(() => verifyPhase5d1({ formationsRuntime: tamperedBreakerRuntime }), /WS5_MISSING_PREDICATE_MISMATCH/);

  // P5D1-R2: repinned ws5 mutating LC-C19-POS-CLEAN expectations fails locked contract
  withTmpPkg((tmp) => {
    const ws5Path = path.join(tmp, 'ws5-formations-and-lifecycle-audit.v1.json');
    const ws5 = JSON.parse(fs.readFileSync(ws5Path, 'utf8'));
    const w = ws5.baselineWitnesses33.find((x) => x.id === 'LC-C19-POS-CLEAN');
    w.expectationsBySnapshot.POST_PR1108.expectedLifecycleState = 'FULLY_SATISFIED_THANH_CACH';
    w.expectationsBySnapshot.POST_PR1108.requiredMissingPredicates = [];
    fs.writeFileSync(ws5Path, JSON.stringify(ws5, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS5_LOCKED_F13_CONTRACT_MISMATCH/);
  });

  // P5D1-R2: repinned manifest mutating supportedRepoSnapshots.ORIGIN_MAIN.files fails locked snapshot
  withTmpPkg((tmp) => {
    const mp = path.join(tmp, 'evidence-manifest.v1.json');
    const m = JSON.parse(fs.readFileSync(mp, 'utf8'));
    m.supportedRepoSnapshots.ORIGIN_MAIN.files['backend/src/knowledge/semantics/formationsV3/lifecycleEngine.js'] = '0'.repeat(64);
    fs.writeFileSync(mp, JSON.stringify(m, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /MANIFEST_SNAPSHOT_TAMPERED/);
  });
});

test('POST_PHASE6A snapshot cohort coherence, mixed-snapshot rejection, and strict F13 override enforcement', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'evidence-manifest.v1.json'), 'utf8'));
  const ws5 = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'ws5-formations-and-lifecycle-audit.v1.json'), 'utf8'));

  // 1. Exact 7-file cohort recognition across all 3 supported snapshots
  assert.equal(
    resolveRepoSnapshotFromHashes(CANONICAL_SUPPORTED_SNAPSHOT_FILES.ORIGIN_MAIN, manifest.supportedRepoSnapshots).snapshotId,
    'ORIGIN_MAIN',
  );
  assert.equal(
    resolveRepoSnapshotFromHashes(CANONICAL_SUPPORTED_SNAPSHOT_FILES.POST_PR1108, manifest.supportedRepoSnapshots).snapshotId,
    'POST_PR1108',
  );
  assert.equal(
    resolveRepoSnapshotFromHashes(CANONICAL_SUPPORTED_SNAPSHOT_FILES.POST_PHASE6A, manifest.supportedRepoSnapshots).snapshotId,
    'POST_PHASE6A',
  );

  // 2. All-or-nothing cohort coherence: mixing ANY single file between POST_PR1108 and POST_PHASE6A fails closed
  const phase6aChangedFiles = [
    'backend/src/knowledge/semantics/formationsV3/lifecycleEngine.js',
    'backend/src/knowledge/semantics/formationsV3/formationLifecycleMetadata.js',
    'backend/src/knowledge/semantics/formationsV3/scope006FormationReadiness.js',
    'backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js',
    'backend/private/formationsV3Ext/declarativePhaseCatalog.js',
  ];
  for (const rel of phase6aChangedFiles) {
    assert.notEqual(
      CANONICAL_SUPPORTED_SNAPSHOT_FILES.POST_PR1108[rel],
      CANONICAL_SUPPORTED_SNAPSHOT_FILES.POST_PHASE6A[rel],
      `expected distinct POST_PR1108 vs POST_PHASE6A hash for ${rel}`,
    );
    const mixed4of5 = {
      ...CANONICAL_SUPPORTED_SNAPSHOT_FILES.POST_PHASE6A,
      [rel]: CANONICAL_SUPPORTED_SNAPSHOT_FILES.POST_PR1108[rel],
    };
    assert.throws(
      () => resolveRepoSnapshotFromHashes(mixed4of5, manifest.supportedRepoSnapshots),
      /MIXED_OR_UNSUPPORTED_REPO_SNAPSHOT:matched=0/,
    );
    const mixed1of5 = {
      ...CANONICAL_SUPPORTED_SNAPSHOT_FILES.POST_PR1108,
      [rel]: CANONICAL_SUPPORTED_SNAPSHOT_FILES.POST_PHASE6A[rel],
    };
    assert.throws(
      () => resolveRepoSnapshotFromHashes(mixed1of5, manifest.supportedRepoSnapshots),
      /MIXED_OR_UNSUPPORTED_REPO_SNAPSHOT:matched=0/,
    );
  }
  const mixedOriginPhase4WithP6a = {
    ...CANONICAL_SUPPORTED_SNAPSHOT_FILES.POST_PHASE6A,
    'docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/phase4-derived-cell-reassessment.v1.json':
      CANONICAL_SUPPORTED_SNAPSHOT_FILES.ORIGIN_MAIN[
        'docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/phase4-derived-cell-reassessment.v1.json'
      ],
  };
  assert.throws(
    () => resolveRepoSnapshotFromHashes(mixedOriginPhase4WithP6a, manifest.supportedRepoSnapshots),
    /MIXED_OR_UNSUPPORTED_REPO_SNAPSHOT:matched=0/,
  );

  // 3. CANONICAL_POST_PHASE6A_F13_OVERRIDES apply ONLY under POST_PHASE6A, never under ORIGIN_MAIN or POST_PR1108
  assert.deepEqual(Object.keys(CANONICAL_POST_PHASE6A_F13_OVERRIDES).sort(), ['ADV-CE-01', 'ADV-CE-10', 'ADV-CE-11']);
  const ce01 = ws5.adversarialCounterexamples.find((x) => x.id === 'ADV-CE-01');
  const ce10 = ws5.adversarialCounterexamples.find((x) => x.id === 'ADV-CE-10');
  const ce11 = ws5.adversarialCounterexamples.find((x) => x.id === 'ADV-CE-11');

  assert.deepEqual(resolveWs5Expectation(ce11, 'POST_PR1108').expectedLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
  assert.deepEqual(resolveWs5Expectation(ce11, 'POST_PR1108').requiredMissingPredicates, []);
  assert.deepEqual(resolveWs5Expectation(ce11, 'POST_PHASE6A').expectedLifecycleState, 'EXPLICITLY_UNRESOLVED');
  assert.deepEqual(resolveWs5Expectation(ce11, 'POST_PHASE6A').requiredMissingPredicates, ['FD-V11A:breaker_q19_5:UNRESOLVED']);

  assert.deepEqual(resolveWs5Expectation(ce10, 'POST_PR1108').expectedLifecycleState, 'NOT_APPLICABLE');
  assert.deepEqual(resolveWs5Expectation(ce10, 'POST_PR1108').requiredMissingPredicates, []);
  assert.deepEqual(resolveWs5Expectation(ce10, 'POST_PHASE6A').expectedLifecycleState, 'NOT_APPLICABLE');
  assert.deepEqual(resolveWs5Expectation(ce10, 'POST_PHASE6A').requiredMissingPredicates, ['FD-V11A:breaker_q19_5:UNRESOLVED']);

  assert.deepEqual(resolveWs5Expectation(ce01, 'POST_PR1108').requiredMissingPredicates, []);
  assert.deepEqual(resolveWs5Expectation(ce01, 'POST_PHASE6A').requiredMissingPredicates, ['FD-V38A:breaker_q19_5:UNRESOLVED']);
  assert.equal(resolveWs5Expectation(ce11, 'UNKNOWN_SNAPSHOT'), null);

  assert.equal(isTrackedLifecyclePredicate('FD-V11A:breaker_q19_5:UNRESOLVED'), true);
  assert.equal(isTrackedLifecyclePredicate('FD-V38A:breaker_q19_5:UNRESOLVED'), true);
  assert.equal(isTrackedLifecyclePredicate('FD-V38B:breaker_q19_5:UNRESOLVED'), true);

  // 4. Live runtime override enforcement: cross-cohort behavior fails closed on both POST_PR1108 and POST_PHASE6A
  const curSnap = verifyPhase5d1().snapshotId;
  if (curSnap === 'POST_PR1108' || curSnap === 'POST_PHASE6A') {
    const isP6a = curSnap === 'POST_PHASE6A';
    // ADV-CE-11 state mismatch (POST_PHASE6A state under POST_PR1108 or POST_PR1108 state under POST_PHASE6A)
    const wrongCe11StateRuntime = makeRuntimeOverride((id, chart) => {
      const out = evaluateDynamicFormationLifecycle(id, chart);
      if (out?.definitionId === 'FD-V11A' && out.canonicalLifecycle?.primaryLifecycleState !== 'NOT_APPLICABLE') {
        return {
          ...out,
          canonicalLifecycle: {
            ...out.canonicalLifecycle,
            primaryLifecycleState: isP6a ? 'FULLY_SATISFIED_THANH_CACH' : 'EXPLICITLY_UNRESOLVED',
          },
          explainability: {
            ...out.explainability,
            missingPredicates: isP6a ? [] : ['FD-V11A:breaker_q19_5:UNRESOLVED'],
          },
        };
      }
      return out;
    });
    assert.throws(() => verifyPhase5d1({ formationsRuntime: wrongCe11StateRuntime }), /WS5_ADV_LIFECYCLE_STATE_MISMATCH:ADV-CE-11/);

    // ADV-CE-10 tracked predicate mismatch (Q-19.5 on NOT_APPLICABLE FD-V11A)
    const wrongCe10PredRuntime = makeRuntimeOverride((id, chart) => {
      const out = evaluateDynamicFormationLifecycle(id, chart);
      if (out?.definitionId === 'FD-V11A' && out.canonicalLifecycle?.primaryLifecycleState === 'NOT_APPLICABLE') {
        const filtered = (out.explainability?.missingPredicates || []).filter((p) => !p.startsWith('FD-V11A:breaker_q19_5'));
        return {
          ...out,
          explainability: {
            ...out.explainability,
            missingPredicates: isP6a ? filtered : [...filtered, 'FD-V11A:breaker_q19_5:UNRESOLVED'],
          },
        };
      }
      return out;
    });
    assert.throws(() => verifyPhase5d1({ formationsRuntime: wrongCe10PredRuntime }), /WS5_ADV_MISSING_PREDICATE_MISMATCH:ADV-CE-10/);

    // ADV-CE-01 FD-V38A tracked predicate mismatch
    const wrongCe01PredRuntime = makeRuntimeOverride((id, chart) => {
      const out = evaluateDynamicFormationLifecycle(id, chart);
      if (out?.definitionId === 'FD-V38A') {
        const filtered = (out.explainability?.missingPredicates || []).filter((p) => !p.startsWith('FD-V38A:breaker_q19_5'));
        return {
          ...out,
          explainability: {
            ...out.explainability,
            missingPredicates: isP6a ? filtered : [...filtered, 'FD-V38A:breaker_q19_5:UNRESOLVED'],
          },
        };
      }
      return out;
    });
    assert.throws(() => verifyPhase5d1({ formationsRuntime: wrongCe01PredRuntime }), /WS5_ADV_MISSING_PREDICATE_MISMATCH:ADV-CE-01/);

    // ADV-CE-01 FD-V38B invariant mismatch
    const wrongV38bRuntime = makeRuntimeOverride((id, chart) => {
      const out = evaluateDynamicFormationLifecycle(id, chart);
      if (id === 'FD-V38B') {
        return {
          ...out,
          canonicalLifecycle: {
            ...out.canonicalLifecycle,
            primaryLifecycleState: isP6a ? 'FULLY_SATISFIED_THANH_CACH' : 'EXPLICITLY_UNRESOLVED',
          },
          explainability: {
            ...out.explainability,
            missingPredicates: isP6a ? [] : ['FD-V38B:breaker_q19_5:UNRESOLVED'],
          },
        };
      }
      return out;
    });
    assert.throws(
      () => verifyPhase5d1({ formationsRuntime: wrongV38bRuntime }),
      isP6a ? /WS5_BUG1_POST_PHASE6A_FD_V38B_INVARIANT_BROKEN/ : /WS5_BUG1_POST_PR1108_FD_V38B_INVARIANT_BROKEN/,
    );
  }
});

test('F14 negative controls: repinned gender flip and APPLIES substitution on W-F5S1-NEG-SEX-PARITY both fail', () => {
  // Exact confirmed mutation 1: gender -1 -> 1 (even after repinning package hashes)
  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'ws2-wave2-f5-s1-review.v1.json');
    const ws2 = JSON.parse(fs.readFileSync(p, 'utf8'));
    const w = ws2.witnesses.find((x) => x.id === 'W-F5S1-NEG-SEX-PARITY');
    w.cast.gender = 1;
    fs.writeFileSync(p, JSON.stringify(ws2, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS2_WITNESS_CONTRACT_MISMATCH|WS2_F5S1_CORE_MISMATCH/);
  });

  // Exact confirmed mutation 2: expectedF5S1Core -> APPLIES (even after repinning package hashes)
  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'ws2-wave2-f5-s1-review.v1.json');
    const ws2 = JSON.parse(fs.readFileSync(p, 'utf8'));
    const w = ws2.witnesses.find((x) => x.id === 'W-F5S1-NEG-SEX-PARITY');
    w.expectedF5S1Core = 'APPLIES';
    fs.writeFileSync(p, JSON.stringify(ws2, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS2_WITNESS_CONTRACT_MISMATCH|WS2_F5S1_CORE_MISMATCH/);
  });

  // Mutation 3: tampered expectedPostErshaRuling
  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'ws2-wave2-f5-s1-review.v1.json');
    const ws2 = JSON.parse(fs.readFileSync(p, 'utf8'));
    const w = ws2.witnesses.find((x) => x.id === 'W-F5S1-UNR-NOW-FUTURE-NEG-ZERO-SAT');
    w.expectedPostErshaRuling = 'APPLIES_IF_TWO_MALEFIC_SAT';
    fs.writeFileSync(p, JSON.stringify(ws2, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS2_WITNESS_CONTRACT_MISMATCH/);
  });
});

test('F12 adversarial provenance controls (all repinned)', () => {
  // Missing / empty provenanceEvidence
  withTmpPkg((tmp) => {
    const ws1 = JSON.parse(fs.readFileSync(path.join(tmp, 'ws1-editorial-clearance.v1.json'), 'utf8'));
    const rp = path.join(tmp, 'staged-editorial-reviews', path.basename(ws1.units[0].stagedReportPath));
    const rep = JSON.parse(fs.readFileSync(rp, 'utf8'));
    rep.provenanceEvidence = '';
    fs.writeFileSync(rp, JSON.stringify(rep, null, 2) + '\n', 'utf8');
    const nextSha = sha256Lf(fs.readFileSync(rp, 'utf8'));
    ws1.units[0].reportSha256 = nextSha;
    fs.writeFileSync(path.join(tmp, 'ws1-editorial-clearance.v1.json'), JSON.stringify(ws1, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS1_REPORT_INVALID|WS1_PROVENANCE_MISMATCH/);
  });

  // Duplicated transcriptFullSha256 across two units
  withTmpPkg((tmp) => {
    const ws1Path = path.join(tmp, 'ws1-editorial-clearance.v1.json');
    const ws1 = JSON.parse(fs.readFileSync(ws1Path, 'utf8'));
    ws1.units[1].hostTranscriptProvenance.transcriptFullSha256 = ws1.units[0].hostTranscriptProvenance.transcriptFullSha256;
    fs.writeFileSync(ws1Path, JSON.stringify(ws1, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS1_DUPLICATE_TRANSCRIPT_FULL/);
  });

  // Substituted cross-report bundleSha256
  withTmpPkg((tmp) => {
    const ws1Path = path.join(tmp, 'ws1-editorial-clearance.v1.json');
    const ws1 = JSON.parse(fs.readFileSync(ws1Path, 'utf8'));
    ws1.units[0].bundleSha256 = 'a'.repeat(64);
    fs.writeFileSync(ws1Path, JSON.stringify(ws1, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS1_PROVENANCE_MISMATCH/);
  });

  // Global conversation ID collision (WS1 reviewer == parentConversationId)
  withTmpPkg((tmp) => {
    const mp = path.join(tmp, 'evidence-manifest.v1.json');
    const m = JSON.parse(fs.readFileSync(mp, 'utf8'));
    m.independentSessionLog.ws2_f5s1Reviewer.conversationId = '19215a48-c883-40e9-a3a5-76b4fc56037c';
    fs.writeFileSync(mp, JSON.stringify(m, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /GLOBAL_SESSION_COLLISION/);
  });

  // P5D1-R3: colliding bug4.researcherSessionId with parent conversation ID (repinned)
  withTmpPkg((tmp) => {
    const bp = path.join(tmp, 'bug4-source-attribution-remediation.v1.json');
    const b = JSON.parse(fs.readFileSync(bp, 'utf8'));
    b.researcherSessionId = '19215a48-c883-40e9-a3a5-76b4fc56037c';
    fs.writeFileSync(bp, JSON.stringify(b, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /GLOBAL_SESSION_COLLISION/);
  });

  // SEC-P5D1-01: mismatching ws2.reviewerSessionId vs manifest.independentSessionLog (unique UUID, repinned)
  withTmpPkg((tmp) => {
    const ws2Path = path.join(tmp, 'ws2-wave2-f5-s1-review.v1.json');
    const ws2 = JSON.parse(fs.readFileSync(ws2Path, 'utf8'));
    ws2.reviewerSessionId = '11111111-2222-4333-8444-555555555555';
    fs.writeFileSync(ws2Path, JSON.stringify(ws2, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /SESSION_LOG_CROSS_ARTIFACT_MISMATCH:ws2/);
  });

  // Contaminated isolatedReadBasenames
  withTmpPkg((tmp) => {
    const ws1Path = path.join(tmp, 'ws1-editorial-clearance.v1.json');
    const ws1 = JSON.parse(fs.readFileSync(ws1Path, 'utf8'));
    ws1.units[0].hostTranscriptProvenance.isolatedReadBasenames.push('phase5d-reconciliation.v1.json');
    fs.writeFileSync(ws1Path, JSON.stringify(ws1, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS1_ISOLATED_READS_INVALID/);
  });

  // Removed OWNER_VERIFICATION_REQUIRED_BEFORE_LEDGER_RECORDING from README
  withTmpPkg((tmp) => {
    const rp = path.join(tmp, 'README.md');
    fs.writeFileSync(rp, fs.readFileSync(rp, 'utf8').replaceAll('OWNER_VERIFICATION_REQUIRED_BEFORE_LEDGER_RECORDING', 'REMOVED'), 'utf8');
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /README_MISSING_PROVENANCE_GATE/);
  });
});

test('WS4 BUG-4 negative controls: tampered corpus span hash and leftover Thông Huyền Phú fail', () => {
  withTmpPkg((tmp) => {
    const bp = path.join(tmp, 'bug4-source-attribution-remediation.v1.json');
    const b = JSON.parse(fs.readFileSync(bp, 'utf8'));
    b.sourceCorpusProofs[0].lfSpanSha256 = '0'.repeat(64);
    fs.writeFileSync(bp, JSON.stringify(b, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /BUG4_CORPUS_SPAN_MISMATCH/);
  });

  withTmpPkg((tmp) => {
    const bp = path.join(tmp, 'bug4-source-attribution-remediation.v1.json');
    const b = JSON.parse(fs.readFileSync(bp, 'utf8'));
    const p = b.stagedFilePatches.find((x) => x.targetPath.includes('thach-trung-an-ngoc/candidate.authored.json'));
    const rep = p.rfc6902Patch.find((o) => o.op === 'replace' && o.path === '/sources/1/role');
    rep.value = rep.value + ' Thông Huyền Phú';
    fs.writeFileSync(bp, JSON.stringify(b, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /BUG4_LEFTOVER_THONG_HUYEN/);
  });
  withTmpPkg((tmp) => {
    const bp = path.join(tmp, 'bug4-source-attribution-remediation.v1.json');
    const b = JSON.parse(fs.readFileSync(bp, 'utf8'));
    const p = b.stagedFilePatches.find((x) => x.targetPath.includes('thach-trung-an-ngoc/candidate.authored.json'));
    const smRep = p.rfc6902Patch.find((o) => o.op === 'replace' && o.path.includes('/sentenceMap/') && o.path.endsWith('/sha256'));
    assert.ok(smRep, 'expected a sentenceMap sha256 replacement op');
    smRep.value = 'f'.repeat(64);
    fs.writeFileSync(bp, JSON.stringify(b, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /BUG4_SENTENCEMAP_SHA_MISMATCH/);
  });
});

test('WS4 BUG-4 atomic dual-state controls: PRE_BUG4_STAGED parity, partial 8/9 & 1/9 fail closed, semantic-slice drift & live op mismatch fail', () => {
  const bug4 = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'bug4-source-attribution-remediation.v1.json'), 'utf8'));
  const all9Targets = [...bug4.stagedFilePatches.map((p) => p.targetPath), bug4.extraMarkdownCorrection.targetPath];
  assert.equal(Object.keys(CANONICAL_POST_BUG4_TARGET_SHAS).length, 9);

  // Full 9/9 PRE_BUG4_STAGED mock root passes cleanly and reports PRE_BUG4_STAGED
  const preRoot = copyMockRoot((tmpRoot) => {
    for (const rel of all9Targets) revertBug4TargetInRoot(tmpRoot, bug4, rel);
  });
  try {
    const preRes = verifyPhase5d1({ root: preRoot });
    assert.equal(preRes.ok, true);
    assert.equal(preRes.bug4State, 'PRE_BUG4_STAGED');
  } finally {
    fs.rmSync(preRoot, { recursive: true, force: true });
  }

  // Partial 8/9 application (README.md reverted to pre-patch while 8 JSONs are post-patch) fails closed
  const partial8of9MdRoot = copyMockRoot((tmpRoot) => {
    revertBug4TargetInRoot(tmpRoot, bug4, bug4.extraMarkdownCorrection.targetPath);
  });
  try {
    assert.throws(() => verifyPhase5d1({ root: partial8of9MdRoot }), /BUG4_MIXED_OR_UNSUPPORTED_STATE:pre=1\/9:post=8\/9/);
  } finally {
    fs.rmSync(partial8of9MdRoot, { recursive: true, force: true });
  }

  // Partial 8/9 application (lifecycle-deep-semantics.v1.json reverted to pre-patch while 8 others are post-patch) fails closed
  const lcRel = 'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/lifecycle-deep-semantics.v1.json';
  const partial8of9LcRoot = copyMockRoot((tmpRoot) => {
    revertBug4TargetInRoot(tmpRoot, bug4, lcRel);
  });
  try {
    assert.throws(() => verifyPhase5d1({ root: partial8of9LcRoot }), /BUG4_MIXED_OR_UNSUPPORTED_STATE:pre=1\/9:post=8\/9/);
  } finally {
    fs.rmSync(partial8of9LcRoot, { recursive: true, force: true });
  }

  // Partial 1/9 application (8 reverted to pre-patch, 1 left post-patch) fails closed
  const partial1of9Root = copyMockRoot((tmpRoot) => {
    for (const rel of all9Targets.slice(1)) revertBug4TargetInRoot(tmpRoot, bug4, rel);
  });
  try {
    assert.throws(() => verifyPhase5d1({ root: partial1of9Root }), /BUG4_MIXED_OR_UNSUPPORTED_STATE:pre=8\/9:post=1\/9/);
  } finally {
    fs.rmSync(partial1of9Root, { recursive: true, force: true });
  }

  // Semantic-slice drift on lifecycle-deep-semantics.v1.json (mutation outside /entries/8/phaCach/rule) fails closed
  const lcSliceDriftRoot = copyMockRoot((tmpRoot) => {
    const abs = path.join(tmpRoot, lcRel);
    const lcDoc = JSON.parse(fs.readFileSync(abs, 'utf8'));
    assert.equal(lifecycleDeepSemanticsSliceSha256(lcDoc), CANONICAL_LIFECYCLE_DEEP_SEMANTICS_SLICE_SHA256);
    lcDoc.entries[0].phaCach.rule = `${lcDoc.entries[0].phaCach.rule} (tampered)`;
    fs.writeFileSync(abs, JSON.stringify(lcDoc, null, 2) + '\n', 'utf8');
  });
  try {
    assert.throws(() => verifyPhase5d1({ root: lcSliceDriftRoot }), /BUG4_LIFECYCLE_SEMANTIC_SLICE_DRIFT/);
  } finally {
    fs.rmSync(lcSliceDriftRoot, { recursive: true, force: true });
  }

  // Unauthorized third text inside /entries/8/phaCach/rule (slice unchanged, full hash unsupported) fails closed
  const lcThirdRuleRoot = copyMockRoot((tmpRoot) => {
    const abs = path.join(tmpRoot, lcRel);
    const lcDoc = JSON.parse(fs.readFileSync(abs, 'utf8'));
    lcDoc.entries[8].phaCach.rule = 'unauthorized third rule text';
    fs.writeFileSync(abs, JSON.stringify(lcDoc, null, 2) + '\n', 'utf8');
  });
  try {
    assert.throws(() => verifyPhase5d1({ root: lcThirdRuleRoot }), /BUG4_MIXED_OR_UNSUPPORTED_STATE:pre=0\/9:post=8\/9/);
  } finally {
    fs.rmSync(lcThirdRuleRoot, { recursive: true, force: true });
  }

  // Live POST_BUG4_APPLIED op mismatch: repinned bug4 patch replace op disagrees with on-disk post-patch file
  withTmpPkg((tmp) => {
    const bp = path.join(tmp, 'bug4-source-attribution-remediation.v1.json');
    const b = JSON.parse(fs.readFileSync(bp, 'utf8'));
    const p = b.stagedFilePatches.find((x) => x.targetPath === lcRel);
    const rep = p.rfc6902Patch.find((o) => o.op === 'replace' && o.path === '/entries/8/phaCach/rule');
    rep.value = `${rep.value} [diverged]`;
    fs.writeFileSync(bp, JSON.stringify(b, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /BUG4_POST_PATCH_OP_MISMATCH/);
  });

  // P5D1-BUG4-01 negative controls (all repinned against live POST_BUG4_APPLIED repo):
  assert.equal(Object.keys(CANONICAL_PRE_BUG4_TARGET_SHAS).length, 9);

  // 1. Repinned empty rfc6902Patch: [] fails closed
  withTmpPkg((tmp) => {
    const bp = path.join(tmp, 'bug4-source-attribution-remediation.v1.json');
    const b = JSON.parse(fs.readFileSync(bp, 'utf8'));
    const p = b.stagedFilePatches.find((x) => x.targetPath === lcRel);
    p.rfc6902Patch = [];
    fs.writeFileSync(bp, JSON.stringify(b, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /BUG4_EMPTY_PATCH/);
  });

  // 2. Repinned tampered test op value fails reverse-application hash proof
  withTmpPkg((tmp) => {
    const bp = path.join(tmp, 'bug4-source-attribution-remediation.v1.json');
    const b = JSON.parse(fs.readFileSync(bp, 'utf8'));
    const p = b.stagedFilePatches.find((x) => x.targetPath === lcRel);
    const testOp = p.rfc6902Patch.find((o) => o.op === 'test' && o.path === '/entries/8/phaCach/rule');
    testOp.value = `${testOp.value} [tampered-test-op]`;
    fs.writeFileSync(bp, JSON.stringify(b, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /BUG4_REVERSE_PATCH_HASH_MISMATCH/);
  });

  // 3. Repinned tampered extraMarkdownCorrection.oldLine fails reverse Markdown hash proof
  withTmpPkg((tmp) => {
    const bp = path.join(tmp, 'bug4-source-attribution-remediation.v1.json');
    const b = JSON.parse(fs.readFileSync(bp, 'utf8'));
    b.extraMarkdownCorrection.oldLine = `${b.extraMarkdownCorrection.oldLine} [tampered-old-line]`;
    fs.writeFileSync(bp, JSON.stringify(b, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /BUG4_MD_REVERSE_HASH_MISMATCH/);
  });

  // 4. Repinned tampered targetBeforeLfSha256 fails locked CANONICAL_PRE_BUG4_TARGET_SHAS check
  withTmpPkg((tmp) => {
    const bp = path.join(tmp, 'bug4-source-attribution-remediation.v1.json');
    const b = JSON.parse(fs.readFileSync(bp, 'utf8'));
    const p = b.stagedFilePatches.find((x) => x.targetPath === lcRel);
    p.targetBeforeLfSha256 = '0'.repeat(64);
    fs.writeFileSync(bp, JSON.stringify(b, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /BUG4_PRE_TARGET_SHA_TAMPERED/);
  });
});

test('F10 negative control: unapproved Phase 4 header mutation fails REPO_INPUT_DRIFT, and semantic slice drift fails', () => {
  const badRoot = copyMockRoot((tmpRoot) => {
    const p4Path = path.join(tmpRoot, 'docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/phase4-derived-cell-reassessment.v1.json');
    const p4 = JSON.parse(fs.readFileSync(p4Path, 'utf8'));
    p4.liveBaselineCounts.v3TotalCandidates = 9999;
    fs.writeFileSync(p4Path, JSON.stringify(p4, null, 2) + '\n', 'utf8');
  });
  try {
    assert.throws(() => verifyPhase5d1({ root: badRoot }), /REPO_INPUT_DRIFT/);
  } finally {
    fs.rmSync(badRoot, { recursive: true, force: true });
  }

  withTmpPkg((tmp) => {
    const sliceDriftRoot = copyMockRoot((tmpRoot) => {
      const p4Path = path.join(tmpRoot, 'docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/phase4-derived-cell-reassessment.v1.json');
      const p4 = JSON.parse(fs.readFileSync(p4Path, 'utf8'));
      p4.majorDerivedCells[0].reasonCode = 'MUTATED_FOR_TEST';
      fs.writeFileSync(p4Path, JSON.stringify(p4, null, 2) + '\n', 'utf8');
    });
    try {
      const p4NewSha = sha256Lf(
        fs.readFileSync(path.join(sliceDriftRoot, 'docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/phase4-derived-cell-reassessment.v1.json'), 'utf8'),
      );
      const mp = path.join(tmp, 'evidence-manifest.v1.json');
      const manifest = JSON.parse(fs.readFileSync(mp, 'utf8'));
      const pin = manifest.pinnedRepoInputs.find((x) => x.path.includes('phase4-derived-cell-reassessment.v1.json'));
      pin.postPr1108LfSha256 = p4NewSha;
      fs.writeFileSync(mp, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
      rePinAll(tmp);
      assert.throws(() => verifyPhase5d1({ root: sliceDriftRoot, pkgDir: tmp }), /REPO_INPUT_SEMANTIC_SLICE_DRIFT/);
    } finally {
      fs.rmSync(sliceDriftRoot, { recursive: true, force: true });
    }
  });
});

test('F11 negative controls: duplicate unitId, invalid day 45, fake formationId, and null/wrong lifecycleState fail', () => {
  withTmpPkg((tmp) => {
    const ws1Path = path.join(tmp, 'ws1-editorial-clearance.v1.json');
    const ws1 = JSON.parse(fs.readFileSync(ws1Path, 'utf8'));
    ws1.units[1].unitId = ws1.units[0].unitId;
    fs.writeFileSync(ws1Path, JSON.stringify(ws1, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS1_DUPLICATE_UNIT_ID/);
  });

  withTmpPkg((tmp) => {
    const ws5Path = path.join(tmp, 'ws5-formations-and-lifecycle-audit.v1.json');
    const ws5 = JSON.parse(fs.readFileSync(ws5Path, 'utf8'));
    ws5.baselineWitnesses33[0].cast.day = 45;
    fs.writeFileSync(ws5Path, JSON.stringify(ws5, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /INVALID_WITNESS_CAST|WS5_BASELINE_WITNESS_DRIFT/);
  });

  withTmpPkg((tmp) => {
    const ws5Path = path.join(tmp, 'ws5-formations-and-lifecycle-audit.v1.json');
    const ws5 = JSON.parse(fs.readFileSync(ws5Path, 'utf8'));
    ws5.adversarialCounterexamples[0].formationId = 'combo_999_fake';
    fs.writeFileSync(ws5Path, JSON.stringify(ws5, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS5_UNKNOWN_FORMATION_ID:ce:/);
  });

  withTmpPkg((tmp) => {
    const ws5Path = path.join(tmp, 'ws5-formations-and-lifecycle-audit.v1.json');
    const ws5 = JSON.parse(fs.readFileSync(ws5Path, 'utf8'));
    ws5.baselineWitnesses33[0].expectationsBySnapshot.ORIGIN_MAIN.expectedLifecycleState = null;
    ws5.baselineWitnesses33[0].expectationsBySnapshot.POST_PR1108.expectedLifecycleState = null;
    fs.writeFileSync(ws5Path, JSON.stringify(ws5, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS5_INVALID_EXPECTED_LIFECYCLE_STATE/);
  });

  withTmpPkg((tmp) => {
    const ws5Path = path.join(tmp, 'ws5-formations-and-lifecycle-audit.v1.json');
    const ws5 = JSON.parse(fs.readFileSync(ws5Path, 'utf8'));
    const negWitness = ws5.baselineWitnesses33.find((w) => w.id === 'LC-C19-NEG');
    negWitness.expectationsBySnapshot.ORIGIN_MAIN.expectedLifecycleState = 'FORMATION_BROKEN_PHA_CACH';
    negWitness.expectationsBySnapshot.POST_PR1108.expectedLifecycleState = 'FORMATION_BROKEN_PHA_CACH';
    fs.writeFileSync(ws5Path, JSON.stringify(ws5, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS5_LIFECYCLE_STATE_MISMATCH/);
  });
});

test('negative control: governance locks, summary SHA, staged report SHA, path traversal, and hygiene checks', () => {
  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'phase5d1-summary.v1.json');
    const obj = JSON.parse(fs.readFileSync(p, 'utf8'));
    obj.baseOriginMainSha = '0'.repeat(40);
    fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n', 'utf8');
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /SUMMARY_PACKAGE_SHA_MISMATCH/);
  });

  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'phase5d1-summary.v1.json');
    const obj = JSON.parse(fs.readFileSync(p, 'utf8'));
    obj.claimedReleasedDelta = 7;
    fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n', 'utf8');
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /GOVERNANCE_LOCK_BROKEN/);
  });

  withTmpPkg((tmp) => {
    const ws1 = JSON.parse(fs.readFileSync(path.join(tmp, 'ws1-editorial-clearance.v1.json'), 'utf8'));
    const rp = path.join(tmp, 'staged-editorial-reviews', path.basename(ws1.units[0].stagedReportPath));
    const rep = JSON.parse(fs.readFileSync(rp, 'utf8'));
    rep.summary = 'tampered summary';
    fs.writeFileSync(rp, JSON.stringify(rep, null, 2) + '\n', 'utf8');
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /MANIFEST_ARTIFACT_(?:BYTES_)?MISMATCH/);
  });

  withTmpPkg((tmp) => {
    const ws1 = JSON.parse(fs.readFileSync(path.join(tmp, 'ws1-editorial-clearance.v1.json'), 'utf8'));
    const rp = path.join(tmp, 'staged-editorial-reviews', path.basename(ws1.units[0].stagedReportPath));
    const rep = JSON.parse(fs.readFileSync(rp, 'utf8'));
    rep.summary = 'tampered summary';
    fs.writeFileSync(rp, JSON.stringify(rep, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS1_REPORT_SHA_MISMATCH/);
  });

  withTmpPkg((tmp) => {
    const manifestPath = path.join(tmp, 'evidence-manifest.v1.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    manifest.packageArtifacts[0].rel = 'docs/engineering/release-preparation/phase5d1-editorial-and-evidence-recovery/../escape.json';
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    const sumPath = path.join(tmp, 'phase5d1-summary.v1.json');
    const sum = JSON.parse(fs.readFileSync(sumPath, 'utf8'));
    const oldSha = sum.packageSha256;
    sum.artifactPins['evidence-manifest.v1.json'] = sha256Lf(fs.readFileSync(manifestPath, 'utf8'));
    const { packageSha256: _ignored, ...body } = sum;
    const newSha = canonicalSha256(body);
    sum.packageSha256 = newSha;
    fs.writeFileSync(sumPath, JSON.stringify(sum, null, 2) + '\n', 'utf8');
    const readmePath = path.join(tmp, 'README.md');
    fs.writeFileSync(readmePath, fs.readFileSync(readmePath, 'utf8').replace(oldSha, newSha), 'utf8');
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /PATH_TRAVERSAL_FORBIDDEN/);
  });

  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'README.md');
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/\n/g, '\r\n'), 'utf8');
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /CRLF_FORBIDDEN/);
  });

  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'README.md');
    const fwdLeak = 'D:' + '/Project/' + 'example';
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8') + `leak ${fwdLeak}\n`, 'utf8');
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /LOCAL_PATH_LEAK/);
  });

  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'README.md');
    const uncLeak = '\\\\server\\share\\file';
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8') + `leak ${uncLeak}\n`, 'utf8');
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /LOCAL_PATH_LEAK/);
  });
});
