import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  validateFormationPredicatesV2,
  assertValidFormationPredicatesV2,
  DEFAULT_SPECS_PATH,
  DEFAULT_WITNESSES_PATH,
  DEFAULT_README_PATH,
  FORBIDDEN_EVAL_TOKENS
} from './validate-formation-predicates-v2.mjs';

const ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
const readRepoText = (relPath) => fs.readFileSync(path.join(ROOT, relPath), 'utf8');
const cloneSpecs = () => JSON.parse(readRepoText(DEFAULT_SPECS_PATH));
const cloneWitnesses = () => JSON.parse(readRepoText(DEFAULT_WITNESSES_PATH));
const readReadme = () => readRepoText(DEFAULT_README_PATH);

test('clean-checkout validation passes all 161 span hashes, 84 chart casts, 30 AST evals, and 10 impossibility proofs', async () => {
  const beforeSpecs = readRepoText(DEFAULT_SPECS_PATH);
  const beforeWitnesses = readRepoText(DEFAULT_WITNESSES_PATH);
  const beforeReadme = readReadme();

  const result = await assertValidFormationPredicatesV2({ root: ROOT });
  assert.equal(result.valid, true);
  assert.deepEqual(result.problems, []);
  assert.deepEqual(result.summary, {
    schemaSpecs: 'b3.classical-formations-predicates/2',
    schemaWitnesses: 'b3.classical-formation-chart-witnesses/2',
    packageId: 'classical-formations-predicates-v2',
    priority1UnencodedTotal: 26,
    priority1W1MissingTotal: 29,
    externalAuditRulesTotal: 91,
    catalogV2ConflictGroupsTotal: 9,
    requiredNewAstExtensionsTotal: 10,
    mathematicalImpossibilityProofs: 10,
    uniqueRealChartsCastAndVerified: 84,
    sweptPredicatesTotal: 105,
    astEvaluationsVerified: 30,
    totalVerifiedLocalSpans: 161,
    distinctVerifiedLocalFiles: 11,
    readmeLinksChecked: 19,
    policyCompliance: {
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      editorialRelease: 'WITHHELD',
      promotedToCatalog: false,
      expertVerified: false,
      sourceFidelity: 'NOT_REVIEWED',
      traditionalValidation: 'NONE'
    }
  });

  assert.equal(readRepoText(DEFAULT_SPECS_PATH), beforeSpecs);
  assert.equal(readRepoText(DEFAULT_WITNESSES_PATH), beforeWitnesses);
  assert.equal(readReadme(), beforeReadme);
});

test('CRLF checkout normalization on committed witness files preserves identical LF span hashes', async () => {
  const result = await validateFormationPredicatesV2({
    root: ROOT,
    readText: (relPath) => {
      const text = readRepoText(relPath);
      if (relPath.startsWith('docs/knowledge/')) {
        return text.replace(/\r?\n/g, '\r\n');
      }
      return text;
    }
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.problems, []);
});

test('rejects promoted governance, released editorial flags, or approval flags in JSON and README', async () => {
  const promotedSpecs = cloneSpecs();
  promotedSpecs.policyCompliance.promotedToCatalog = true;
  promotedSpecs.policyCompliance.editorialRelease = 'RELEASED';
  const r1 = await validateFormationPredicatesV2({ root: ROOT, specsData: promotedSpecs });
  assert.equal(r1.valid, false);
  assert.ok(r1.problems.some((p) => p.includes('promotedToCatalog')));
  assert.ok(r1.problems.some((p) => p.includes('editorialRelease')));

  const verifiedItem = cloneSpecs();
  verifiedItem.priority1Unencoded26[0].expertVerified = true;
  verifiedItem.priority1W1Missing29[0].sourceAuthentication = 'AUTHENTICATED';
  const r2 = await validateFormationPredicatesV2({ root: ROOT, specsData: verifiedItem });
  assert.equal(r2.valid, false);
  assert.ok(r2.problems.some((p) => p.includes('expertVerified=true')));
  assert.ok(r2.problems.some((p) => p.includes('sourceAuthentication')));

  const promotedProof = cloneWitnesses();
  promotedProof.mathematicalImpossibilityProofs[0].rights = 'PUBLIC_DOMAIN';
  promotedProof.policyCompliance.expertVerified = true;
  const r3 = await validateFormationPredicatesV2({ root: ROOT, witnessesData: promotedProof });
  assert.equal(r3.valid, false);
  assert.ok(r3.problems.some((p) => p.includes('rights')));
  assert.ok(r3.problems.some((p) => p.includes('expertVerified=true')));

  const badReadme = readReadme().replace('promotedToCatalog: false', 'promotedToCatalog: true');
  const r4 = await validateFormationPredicatesV2({ root: ROOT, readmeText: badReadme });
  assert.equal(r4.valid, false);
  assert.ok(r4.problems.some((p) => p.includes('promotedToCatalog: false')));
});

test('rejects tampered spanLfSha256, fileLfSha256, verbatimExcerpt, and mutated witness bytes', async () => {
  const badSpan = cloneSpecs();
  badSpan.priority1Unencoded26[0].verifiedWitnessAnchors[0].spanLfSha256 = 'a'.repeat(64);
  const r1 = await validateFormationPredicatesV2({ root: ROOT, specsData: badSpan });
  assert.equal(r1.valid, false);
  assert.ok(r1.problems.some((p) => p.includes('spanLfSha256 mismatch')));

  const badFile = cloneSpecs();
  badFile.priority1W1Missing29[0].verifiedW1Spans[0].fileLfSha256 = 'b'.repeat(64);
  const r2 = await validateFormationPredicatesV2({ root: ROOT, specsData: badFile });
  assert.equal(r2.valid, false);
  assert.ok(r2.problems.some((p) => p.includes('fileLfSha256 mismatch')));

  const badExcerpt = cloneSpecs();
  badExcerpt.priority1W1Missing29[0].verifiedW1Spans[0].verbatimExcerpt = 'tampered excerpt';
  const r3 = await validateFormationPredicatesV2({ root: ROOT, specsData: badExcerpt });
  assert.equal(r3.valid, false);
  assert.ok(r3.problems.some((p) => p.includes('verbatimExcerpt mismatch')));

  const r4 = await validateFormationPredicatesV2({
    root: ROOT,
    readText: (relPath) => {
      const text = readRepoText(relPath);
      return relPath.endsWith('w1_gusui_F.txt') ? `${text}\nTAMPER` : text;
    }
  });
  assert.equal(r4.valid, false);
  assert.ok(r4.problems.some((p) => p.includes('fileLfSha256 mismatch')));
});

test('rejects tampered real-chart witness values and swapped positive/negative AST outcomes', async () => {
  const badChart = cloneWitnesses();
  badChart.uniqueRealCharts[0].expectedMenhBranch = 'Hợi';
  badChart.uniqueRealCharts[0].expectedCuc = 'Thủy nhị cục';
  const r1 = await validateFormationPredicatesV2({ root: ROOT, witnessesData: badChart });
  assert.equal(r1.valid, false);
  assert.ok(r1.problems.some((p) => p.includes('expectedMenhBranch mismatch')));

  const swappedAst = cloneWitnesses();
  const fx0 = swappedAst.astEvaluationFixtures[0];
  const origPos = fx0.positiveChartWitnessId;
  fx0.positiveChartWitnessId = fx0.negativeChartWitnessId;
  fx0.negativeChartWitnessId = origPos;
  const r2 = await validateFormationPredicatesV2({ root: ROOT, witnessesData: swappedAst });
  assert.equal(r2.valid, false);
  assert.ok(r2.problems.some((p) => p.includes('positive reading mismatch')));
  assert.ok(r2.problems.some((p) => p.includes('negative reading mismatch')));

  const invalidZone = cloneSpecs();
  invalidZone.priority1W1Missing29[0].astMapping.supportedNowTree = {
    op: 'stars_in_zone',
    target: 'menh',
    starIds: ['loc_ton'],
    at: 'adjacent',
    quantifier: 'any'
  };
  const r3 = await validateFormationPredicatesV2({ root: ROOT, specsData: invalidZone });
  assert.equal(r3.valid, false);
  assert.ok(r3.problems.some((p) => p.includes('validateFormationDefinition')));
});

test('rejects broken impossibility claims both in witness payload and via live table falsification', async () => {
  const badProofPayload = cloneWitnesses();
  badProofPayload.mathematicalImpossibilityProofs[0].sexagenaryMatchCount = 1;
  badProofPayload.mathematicalImpossibilityProofs[8].unconstrainedMatchCount = 2;
  const r1 = await validateFormationPredicatesV2({ root: ROOT, witnessesData: badProofPayload });
  assert.equal(r1.valid, false);
  assert.ok(r1.problems.some((p) => p.includes('PROOF-01-dinggui-27')));
  assert.ok(r1.problems.some((p) => p.includes('PROOF-09-V05-V38A-Suu')));

  const r2 = await validateFormationPredicatesV2({
    root: ROOT,
    readText: (relPath) => {
      if (relPath === 'backend/src/data/starStatus.json') {
        const ss = JSON.parse(readRepoText(relPath));
        // Falsify {2, 6, 10} trine so Tham(2)=M, Sat(6)=M, Pha(10)=M all become M simultaneously.
        ss['Thất Sát']['6'] = 'M';
        ss['Phá Quân']['10'] = 'M';
        return JSON.stringify(ss);
      }
      return readRepoText(relPath);
    }
  });
  assert.equal(r2.valid, false);
  assert.ok(r2.problems.some((p) => p.includes('PROOF-07-combo-04-miao')));
});

test('rejects colliding formationsV3 IDs, forbidden evaluative numeric keys, and quarantined strings', async () => {
  const collidingSpec = cloneSpecs();
  collidingSpec.priority1Unencoded26[0].researchSpecId = 'FD-01';
  collidingSpec.priority1Unencoded26[0].syntheticFormationId = 'combo_01';
  const r1 = await validateFormationPredicatesV2({ root: ROOT, specsData: collidingSpec });
  assert.equal(r1.valid, false);
  assert.ok(r1.problems.some((p) => p.includes('collides with live formationsV3')));

  const collidingFx = cloneWitnesses();
  collidingFx.astEvaluationFixtures[0].definition.definitionId = 'FD-P3-28';
  const r2 = await validateFormationPredicatesV2({ root: ROOT, witnessesData: collidingFx });
  assert.equal(r2.valid, false);
  assert.ok(r2.problems.some((p) => p.includes('SYNTH-')));

  for (const badKey of ['score', 'weight', 'points', 'confidence', 'rank', 'percentage', 'ratio', 'rate', 'percent', 'pct']) {
    assert.ok(FORBIDDEN_EVAL_TOKENS.includes(badKey));
    const mutated = cloneSpecs();
    mutated.priority1Unencoded26[0].sweepMetrics[0][badKey] = 42;
    const res = await validateFormationPredicatesV2({ root: ROOT, specsData: mutated });
    assert.equal(res.valid, false);
    assert.ok(res.problems.some((p) => p.includes(`Forbidden evaluative numeric key "${badKey}"`)), `Expected rejection for "${badKey}"`);
  }

  for (const q of ['lib/nihai/sample.ts', 'docs/tianji-ziwei/a.md', 'ni_quote_x', 'year-2020.jsonl.zst', '心一堂', 'shixingji', 'lib/classics/data/x.ts']) {
    const mutated = cloneSpecs();
    mutated.priority1Unencoded26[0].groundingAndGeometryAudit = q;
    const res = await validateFormationPredicatesV2({ root: ROOT, specsData: mutated });
    assert.equal(res.valid, false);
    assert.ok(res.problems.some((p) => p.includes('quarantined')), `Expected quarantine rejection for "${q}"`);
  }
});

test('rejects CRLF, trailing whitespace, missing/double EOF LF, and broken README links', async () => {
  const crlfSpecs = readRepoText(DEFAULT_SPECS_PATH).replace(/\n/g, '\r\n');
  const r1 = await validateFormationPredicatesV2({
    root: ROOT,
    readText: (rel) => (rel === DEFAULT_SPECS_PATH ? crlfSpecs : readRepoText(rel))
  });
  assert.equal(r1.valid, false);
  assert.ok(r1.problems.some((p) => p.includes('must use LF')));

  const twsReadme = readReadme().replace('\n', '   \n');
  const r2 = await validateFormationPredicatesV2({ root: ROOT, readmeText: twsReadme });
  assert.equal(r2.valid, false);
  assert.ok(r2.problems.some((p) => p.includes('trailing whitespace')));

  const noFinalLf = readReadme().slice(0, -1);
  const r3 = await validateFormationPredicatesV2({ root: ROOT, readmeText: noFinalLf });
  assert.equal(r3.valid, false);
  assert.ok(r3.problems.some((p) => p.includes('single trailing LF')));

  const doubleLf = `${readReadme()}\n`;
  const r4 = await validateFormationPredicatesV2({ root: ROOT, readmeText: doubleLf });
  assert.equal(r4.valid, false);
  assert.ok(r4.problems.some((p) => p.includes('extra trailing blank lines')));

  const brokenLinkReadme = `${readReadme().trimEnd()}\n\nSee [broken](./does-not-exist.md).\n`;
  const r5 = await validateFormationPredicatesV2({ root: ROOT, readmeText: brokenLinkReadme });
  assert.equal(r5.valid, false);
  assert.ok(r5.problems.some((p) => p.includes('broken relative link')));

  const fileUriReadme = `${readReadme().trimEnd()}\n\nSee [local](file:///C:/temp/x.md).\n`;
  const r6 = await validateFormationPredicatesV2({ root: ROOT, readmeText: fileUriReadme });
  assert.equal(r6.valid, false);
  assert.ok(r6.problems.some((p) => p.includes('forbidden machine-local file://')));
});
