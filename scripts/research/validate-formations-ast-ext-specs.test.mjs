import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  BASELINE_COMMIT,
  DENIED_TRUE_BOOLEAN_KEYS,
  EXPECTED_55_DISPOSITIONS,
  FORBIDDEN_EVALUATIVE_TOKENS,
  PACKET_REL_DIR,
  README_FILENAME,
  REPO_ROOT,
  SPECS_FILENAME,
  WITNESSES_FILENAME,
  assertCleanUtf8Lf,
  assertZeroQuarantinedLiterals,
  castChartFromBirthInput,
  checkReadmeHygieneAndLinks,
  contractsFromMode,
  createV3ExtEvaluator,
  loadLiveRuntime,
  splitIdentifierTokens,
  validateFormationsAstExtSpecs
} from './validate-formations-ast-ext-specs.mjs';

const REAL_SPECS_PATH = path.join(REPO_ROOT, PACKET_REL_DIR, SPECS_FILENAME);
const REAL_WITNESSES_PATH = path.join(REPO_ROOT, PACKET_REL_DIR, WITNESSES_FILENAME);
const REAL_README_PATH = path.join(REPO_ROOT, PACKET_REL_DIR, README_FILENAME);

async function withTempCopy(fn) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'w3-ast-ext-test-'));
  try {
    const specsPath = path.join(tmpDir, SPECS_FILENAME);
    const witnessesPath = path.join(tmpDir, WITNESSES_FILENAME);
    const readmePath = path.join(tmpDir, README_FILENAME);
    fs.copyFileSync(REAL_SPECS_PATH, specsPath);
    fs.copyFileSync(REAL_WITNESSES_PATH, witnessesPath);
    fs.copyFileSync(REAL_README_PATH, readmePath);
    return await fn({ tmpDir, specsPath, witnessesPath, readmePath });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

test('positive clean-checkout validation passes all 55 candidates, 44 MP pairs, 85 histograms, and #728 gap audit', async () => {
  const summary = await validateFormationsAstExtSpecs({ repoRoot: REPO_ROOT });
  assert.equal(summary.ok, true);
  assert.equal(summary.extensionsCount, 10);
  assert.equal(summary.totalCandidatesAccounted, 55);
  assert.equal(summary.p1aCount, 26);
  assert.equal(summary.p1bCount, 29);
  assert.equal(summary.pureGeometryVerifiedCount, 7);
  assert.equal(summary.gatedVectorsVerifiedCount, 54);
  assert.equal(summary.disputedProbesVerifiedCount, 50);
  assert.equal(summary.cleanReplacementDefsVerifiedCount, 18);
  assert.equal(summary.temporalFailClosedVerifiedCount, 8);
  assert.equal(summary.deprecatedAndUnreachableCount, 7);
  assert.equal(summary.minimalPerturbationPairsVerifiedCount, 44);
  assert.equal(summary.boundaryNegativeFixturesVerifiedCount, 14);
  assert.equal(summary.histogramsVerifiedCount, 85);
  assert.equal(summary.definitionsJsOmitsThan, true);
  assert.equal(summary.pr728PalaceLinksForThanAnchorsCount, 0);
  assert.equal(Object.values(EXPECTED_55_DISPOSITIONS).reduce((a, b) => a + b, 0), 55);

  const ownedFiles = [
    REAL_README_PATH,
    REAL_SPECS_PATH,
    REAL_WITNESSES_PATH,
    path.join(REPO_ROOT, 'scripts/research/validate-formations-ast-ext-specs.mjs'),
    path.join(REPO_ROOT, 'scripts/research/validate-formations-ast-ext-specs.test.mjs')
  ];
  for (const fp of ownedFiles) {
    const content = assertCleanUtf8Lf(fp);
    assertZeroQuarantinedLiterals(content, path.basename(fp));
  }
});

test('inert v3-ext reference evaluator enforces EXT-01..EXT-10 fail-closed guarantees directly', async () => {
  const rt = await loadLiveRuntime(REPO_ROOT);
  const v3Ext = createV3ExtEvaluator(rt);
  const wit = JSON.parse(fs.readFileSync(REAL_WITNESSES_PATH, 'utf8'));
  const cw01 = castChartFromBirthInput(rt, wit.chartRegistry.find((c) => c.chartWitnessId === 'CW-01').birthInput);

  // EXT-01 rejects duplicate or absent isThan palace.
  const dupThanChart = structuredClone(cw01.chart);
  dupThanChart.palaces = dupThanChart.palaces.map((p, idx) => ({ ...p, isThan: idx < 2 }));
  const dupPrep = rt.prepareFormationChart({ chart: dupThanChart, provenance: { kind: 'ENGINE_CAST' } });
  assert.equal(dupPrep.valid, true);
  const thanDef = {
    definitionId: 'TEST-EXT01-DUP',
    formationId: 'test_ext01_dup',
    name: 'Test Thân Dup',
    usage: 'unsourced_peer',
    anchors: ['than'],
    readings: [{ readingId: 'R1', origin: 'SYNTHETIC', evidenceRef: 'unit', condition: { op: 'branch', target: 'than', branches: [cw01.meta.thanBranchName] }, exclusion: null }],
    qualifiers: []
  };
  const dupRes = v3Ext.evaluateFormationV3Ext(thanDef, dupPrep.handle);
  assert.equal(dupRes.status, 'UNRESOLVED');
  assert.equal(dupRes.readingOutcome, 'UNRESOLVED');
  assert.ok(dupRes.reasonCodes.includes('FUNCTION_PALACE_UNKNOWN'));

  // EXT-10 temporal_limit stays UNRESOLVED under forged / non-boolean flags and resolves readingOutcome only under strict d7TemporalAdopted===true + valid temporalContext.
  const tempDef = {
    definitionId: 'TEST-EXT10-STRICT',
    formationId: 'test_ext10_strict',
    name: 'Test Temporal Strict',
    usage: 'unsourced_peer',
    anchors: ['menh'],
    readings: [{ readingId: 'R1', origin: 'SYNTHETIC', evidenceRef: 'unit', condition: { op: 'temporal_limit', scope: 'er_xian', starIds: ['loc_ton', 'thien_ma'], at: 'target' }, exclusion: null }],
    qualifiers: []
  };
  for (const badContracts of [
    {},
    { d7TemporalAdopted: 'true' },
    { d7TemporalAdopted: 1 },
    { d7TemporalAdopted: { active: true } },
    { d7Adopted: true, simulated: true },
    contractsFromMode('FORGED_NON_BOOLEAN_D7_FLAG'),
    { d7TemporalAdopted: true, temporalContext: { scope: 'da_han', branchId: 3 } },
    { d7TemporalAdopted: true, temporalContext: { scope: 'er_xian', branchId: 99 } }
  ]) {
    const r = v3Ext.evaluateFormationV3Ext(tempDef, cw01.handle, { contracts: badContracts });
    assert.equal(r.status, 'UNRESOLVED');
    assert.equal(r.readingOutcome, 'UNRESOLVED');
    assert.equal(r.interpretationAllowed, false);
  }
  const activeGood = v3Ext.evaluateFormationV3Ext(tempDef, cw01.handle, {
    contracts: { d7TemporalAdopted: true, temporalContext: { scope: 'er_xian', branchId: 3 } }
  });
  assert.equal(activeGood.readingOutcome, 'APPLIES');
  assert.equal(activeGood.status, 'UNRESOLVED');
  assert.equal(activeGood.interpretationAllowed, false);
});

test('negative: rejects mutated governance constants and all 12 denied true boolean flags', async () => {
  await withTempCopy(async ({ specsPath, witnessesPath }) => {
    const baseSpecs = JSON.parse(fs.readFileSync(specsPath, 'utf8'));

    for (const boolKey of DENIED_TRUE_BOOLEAN_KEYS) {
      const mutated = structuredClone(baseSpecs);
      mutated.pureGeometrySpecs7[0].governance[boolKey] = true;
      fs.writeFileSync(specsPath, `${JSON.stringify(mutated, null, 2)}\n`, 'utf8');
      await assert.rejects(
        () => validateFormationsAstExtSpecs({ repoRoot: REPO_ROOT, specsPath, witnessesPath, readmePath: REAL_README_PATH }),
        /Governance lock violation/
      );
    }

    for (const [k, badVal] of [
      ['sourceAuthentication', 'AUTHENTICATED'],
      ['rights', 'CLEARED'],
      ['editorialRelease', 'RELEASED'],
      ['releasePermission', 'allowed'],
      ['temporalActivation', 'ACTIVE'],
      ['interpretationAllowed', true]
    ]) {
      const mutated = structuredClone(baseSpecs);
      mutated[k] = badVal;
      fs.writeFileSync(specsPath, `${JSON.stringify(mutated, null, 2)}\n`, 'utf8');
      await assert.rejects(
        () => validateFormationsAstExtSpecs({ repoRoot: REPO_ROOT, specsPath, witnessesPath, readmePath: REAL_README_PATH }),
        /Governance lock violation/
      );
    }
  });
});

test('negative: rejects temporal_limit D-7 bypass attempts in vectors', async () => {
  await withTempCopy(async ({ specsPath, witnessesPath }) => {
    const mutated = JSON.parse(fs.readFileSync(specsPath, 'utf8'));
    const dz = mutated.supportingExtensionSpecs7.find((s) => s.formationId === 'dingza-01');
    const forgedVec = dz.verifiedTestVectors.find((v) => v.contractsMode === 'FORGED_NON_BOOLEAN_D7_FLAG');
    forgedVec.readingOutcome = 'APPLIES';
    fs.writeFileSync(specsPath, `${JSON.stringify(mutated, null, 2)}\n`, 'utf8');
    await assert.rejects(
      () => validateFormationsAstExtSpecs({ repoRoot: REPO_ROOT, specsPath, witnessesPath, readmePath: REAL_README_PATH }),
      /Vector mismatch dingza-01/
    );
  });
});

test('negative: rejects tampered minimal-perturbation real-chart witness pairs', async () => {
  await withTempCopy(async ({ specsPath, witnessesPath }) => {
    const baseWit = JSON.parse(fs.readFileSync(witnessesPath, 'utf8'));

    // Flip negative expected status.
    const badStatus = structuredClone(baseWit);
    badStatus.minimalPerturbationWitnesses.pairs[0].negativeStatusWithCompleteSource = 'APPLIES';
    fs.writeFileSync(witnessesPath, `${JSON.stringify(badStatus, null, 2)}\n`, 'utf8');
    await assert.rejects(
      () => validateFormationsAstExtSpecs({ repoRoot: REPO_ROOT, specsPath: REAL_SPECS_PATH, witnessesPath, readmePath: REAL_README_PATH }),
      /MP-V05-DNA negWithSrc expected APPLIES/
    );

    // Tamper negChart hour back to posChart hour so perturbation disappears.
    const badChart = structuredClone(baseWit);
    badChart.minimalPerturbationWitnesses.pairs[0].negChart.hour = badChart.minimalPerturbationWitnesses.pairs[0].posChart.hour;
    fs.writeFileSync(witnessesPath, `${JSON.stringify(badChart, null, 2)}\n`, 'utf8');
    await assert.rejects(
      () => validateFormationsAstExtSpecs({ repoRoot: REPO_ROOT, specsPath: REAL_SPECS_PATH, witnessesPath, readmePath: REAL_README_PATH }),
      /MP-V05-DNA/
    );
  });
});

test('negative: rejects colliding catalogV1 / catalogV2 formationIds and definitionIds', async () => {
  await withTempCopy(async ({ specsPath, witnessesPath }) => {
    const baseSpecs = JSON.parse(fs.readFileSync(specsPath, 'utf8'));

    // Candidate formationId collision with catalogV1 ('combo_01').
    const col55 = structuredClone(baseSpecs);
    col55.complete55CandidateAccounting.candidatesByDisposition.SAFE_PURE_GEOMETRY_NOW[0].formationId = 'combo_01';
    fs.writeFileSync(specsPath, `${JSON.stringify(col55, null, 2)}\n`, 'utf8');
    await assert.rejects(
      () => validateFormationsAstExtSpecs({ repoRoot: REPO_ROOT, specsPath, witnessesPath, readmePath: REAL_README_PATH }),
      /collides with committed catalogV1\/V2/
    );

    // DefinitionId collision with catalogV2 ('FD-V05A').
    const colDef = structuredClone(baseSpecs);
    colDef.catalogV2ConflictReplacements9[0].cleanReplacementDefinitions[0].definitionId = 'FD-V05A';
    fs.writeFileSync(specsPath, `${JSON.stringify(colDef, null, 2)}\n`, 'utf8');
    await assert.rejects(
      () => validateFormationsAstExtSpecs({ repoRoot: REPO_ROOT, specsPath, witnessesPath, readmePath: REAL_README_PATH }),
      /Replacement definitionId collision: FD-V05A/
    );
  });
});

test('negative: rejects all 24 forbidden evaluative identifier key tokens', async () => {
  assert.equal(FORBIDDEN_EVALUATIVE_TOKENS.length, 24);
  assert.deepEqual(splitIdentifierTokens('weightedScoreRatio'), ['weighted', 'score', 'ratio']);
  await withTempCopy(async ({ specsPath }) => {
    const baseSpecs = JSON.parse(fs.readFileSync(specsPath, 'utf8'));
    for (const token of FORBIDDEN_EVALUATIVE_TOKENS) {
      const mutated = structuredClone(baseSpecs);
      mutated.baselineProvenanceNote = { [`synthetic${token.charAt(0).toUpperCase()}${token.slice(1)}`]: 1 };
      fs.writeFileSync(specsPath, `${JSON.stringify(mutated, null, 2)}\n`, 'utf8');
      await assert.rejects(
        () => validateFormationsAstExtSpecs({ repoRoot: REPO_ROOT, specsPath, witnessesPath: REAL_WITNESSES_PATH, readmePath: REAL_README_PATH }),
        /Forbidden evaluative identifier key/
      );
    }
  });
});

test('negative: rejects all 11 quarantined pattern probes and 5 Nam Phai override patterns (constructed via concatenation)', async () => {
  const quarantineProbes = [
    ['lib', 'nihai', 'foo.json'].join('/'),
    ['docs', 'tianji-ziwei', 'bar.md'].join('/'),
    ['lib', 'classics', 'data', 'x'].join('/'),
    ['ni', 'quote', '1'].join('_'),
    ['author ', 'ni', 'Haixia'].join(''),
    ['test_', 'shixing', 'ji'].join(''),
    ['src_', 'qiankun', 'youshu'].join(''),
    ['\u5fc3\u4e00', '\u5802'].join(''),
    ['heming', 'knowledge', 'pack'].join('-'),
    ['archive.jsonl', 'zst'].join('.'),
    ['file:', '//D:/Project/x.md'].join('')
  ];
  assert.equal(quarantineProbes.length, 11);

  const namPhaiOverrideProbes = [
    ['override', 'nam', 'phai'].join('_'),
    ['override', 'Nam', 'Phai'].join(''),
    ['replace', 'vn', 'tam', 'hop'].join('_'),
    ['adopted', 'in', 'default', 'profile'].join('_'),
    ['override', 'vn', 'tam', 'hop'].join('_')
  ];

  await withTempCopy(async ({ specsPath }) => {
    const baseText = fs.readFileSync(REAL_SPECS_PATH, 'utf8');
    for (const probe of [...quarantineProbes, ...namPhaiOverrideProbes]) {
      const obj = JSON.parse(baseText);
      obj.quarantineProbeNote = probe;
      fs.writeFileSync(specsPath, `${JSON.stringify(obj, null, 2)}\n`, 'utf8');
      await assert.rejects(
        () => validateFormationsAstExtSpecs({ repoRoot: REPO_ROOT, specsPath, witnessesPath: REAL_WITNESSES_PATH, readmePath: REAL_README_PATH }),
        /Forbidden (quarantined|Nam Phai override) pattern/
      );
    }
  });
});

test('negative: rejects CRLF, trailing whitespace, missing/double EOF LF, broken README relative links, and file URI leaks', async () => {
  const rt = await loadLiveRuntime(REPO_ROOT);

  await withTempCopy(async ({ tmpDir, specsPath, readmePath }) => {
    const cleanSpecs = fs.readFileSync(REAL_SPECS_PATH, 'utf8');

    // CRLF rejection
    fs.writeFileSync(specsPath, cleanSpecs.replace(/\n/g, '\r\n'), 'utf8');
    await assert.rejects(
      () => validateFormationsAstExtSpecs({ repoRoot: REPO_ROOT, specsPath, witnessesPath: REAL_WITNESSES_PATH, readmePath: REAL_README_PATH }),
      /CRLF detected/
    );

    // Missing trailing LF rejection
    fs.writeFileSync(specsPath, cleanSpecs.slice(0, -1), 'utf8');
    await assert.rejects(
      () => validateFormationsAstExtSpecs({ repoRoot: REPO_ROOT, specsPath, witnessesPath: REAL_WITNESSES_PATH, readmePath: REAL_README_PATH }),
      /Missing trailing LF/
    );

    // Double trailing LF rejection
    fs.writeFileSync(specsPath, `${cleanSpecs}\n`, 'utf8');
    await assert.rejects(
      () => validateFormationsAstExtSpecs({ repoRoot: REPO_ROOT, specsPath, witnessesPath: REAL_WITNESSES_PATH, readmePath: REAL_README_PATH }),
      /Double trailing LF/
    );

    // Trailing whitespace rejection
    fs.writeFileSync(specsPath, cleanSpecs.replace('\n', ' \n'), 'utf8');
    await assert.rejects(
      () => validateFormationsAstExtSpecs({ repoRoot: REPO_ROOT, specsPath, witnessesPath: REAL_WITNESSES_PATH, readmePath: REAL_README_PATH }),
      /Trailing whitespace/
    );

    // Broken README relative link + URI leak in isolated temp repo root
    const pktDir = path.join(tmpDir, 'docs', 'pkt');
    fs.mkdirSync(pktDir, { recursive: true });
    const badReadme = path.join(pktDir, 'README.md');
    fs.writeFileSync(badReadme, `# Broken\nSee [missing](missing-target.json).\nCommit: ${BASELINE_COMMIT}\n`, 'utf8');
    await assert.rejects(
      () => checkReadmeHygieneAndLinks({ repoRoot: tmpDir, readmeRelDir: 'docs/pkt', readmeText: fs.readFileSync(badReadme, 'utf8'), rt }),
      /README link check failed/
    );

    const uriScheme = ['file:', '//D:/tmp/x.md'].join('');
    const leakText = `# Leak\nLink: ${uriScheme}\n`;
    fs.writeFileSync(badReadme, leakText, 'utf8');
    await assert.rejects(
      () => checkReadmeHygieneAndLinks({ repoRoot: tmpDir, readmeRelDir: 'docs/pkt', readmeText: leakText, rt }),
      /Forbidden URI scheme|Forbidden quarantined pattern/
    );
    void readmePath;
  });
});
