import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
  FORBIDDEN_BRIGHTNESS_5,
  WAVE5_OWNED_FILES,
  validateSupExtBlockers,
} from '../../scripts/research/validate-sup-ext-blockers.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const clone = (v) => JSON.parse(JSON.stringify(v));

test('Wave 5 extended Menh cohorts (6 units / 18 controls + Batch N -> 105/100 total) and SUP-EXT-BLOCKERS matrices pass full validation', () => {
  const res = validateSupExtBlockers({ repoRoot: ROOT });
  assert.equal(res.ok, true, `Unexpected validation errors:\n${res.errors.join('\n')}`);
  assert.deepEqual(res.summary, {
    wave5Cohorts: 6,
    wave5Controls: 18,
    batchNCandidates: 6,
    totalPreparedCohorts: 105,
    totalPreparedCells: 100,
    sourceReadyPrepared: 87,
    remainingUnpreparedSourceReady: 12,
    supBrExtCells: 26,
    verbHaoClauses: 18,
    odSupThanCells: 11,
    w1AuditedLeads: 13,
    sourceResearchedCeiling: 473,
    noSourceCeiling: 475,
  });
});

test('All 9 Wave 5 owned files use LF-only endings and deterministic SHA-256 digests', () => {
  assert.equal(WAVE5_OWNED_FILES.length, 9);
  for (const rel of WAVE5_OWNED_FILES) {
    const raw = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(raw.includes('\r'), false, `${rel} has CR`);
    assert.equal(raw.endsWith('\n'), true, `${rel} missing trailing newline`);
    assert.equal(raw.endsWith('\n\n'), false, `${rel} has extra blank trailing line`);
    const digest = crypto.createHash('sha256').update(raw, 'utf8').digest('hex');
    assert.match(digest, /^[a-f0-9]{64}$/);
  }
});

test('Validator fails closed on forbidden brightness op/SUP-BR, editorial violations, Batch N digest/publication tampering, J2 hash drift, and 473/948 ceiling tampering', () => {
  const baseWave5 = readJson('docs/engineering/release-preparation/supporting-wave5-ext-menh-cohorts/wave5-ext-menh-cohorts.json');

  // 1. Forbidden brightness op or SUP-BR key on FORBIDDEN_BRIGHTNESS_5
  const mutBrightness = clone(baseWave5);
  const vx = mutBrightness.cohorts.find((c) => c.starId === 'van_xuong');
  assert.equal(FORBIDDEN_BRIGHTNESS_5.has(vx.starId), true);
  vx.p2Unit.predicate.items.push({ op: 'brightness', target: 'menh', starId: 'van_xuong', grades: ['旺'] });
  vx.requiredContracts.push(DK.SUP_BR);
  vx.p2Unit.requiredDecisions.push(DK.SUP_BR);
  const resBr = validateSupExtBlockers({ repoRoot: ROOT, overrides: { wave5Pkg: mutBrightness } });
  assert.equal(resBr.ok, false);
  assert.ok(resBr.errors.some((e) => e.includes('forbidden brightness op')));
  assert.ok(resBr.errors.some((e) => e.includes('forbidden SUP-BR key')));

  // 2. Han leak, internal code leak, and personalPredictionHits across editorial fields
  const mutEditorial = clone(baseWave5);
  mutEditorial.cohorts[0].editorial.detailVi += ' 文昌 MDC-SUPCTX/1';
  mutEditorial.cohorts[1].editorial.cautionVi = 'Bạn chắc chắn sẽ chết sớm năm bốn mươi tuổi.';
  const resEd = validateSupExtBlockers({ repoRoot: ROOT, overrides: { wave5Pkg: mutEditorial } });
  assert.equal(resEd.ok, false);
  assert.ok(resEd.errors.some((e) => e.includes('Han characters in editorial.detailVi')));
  assert.ok(resEd.errors.some((e) => e.includes('internal code leak in editorial.detailVi')));
  assert.ok(resEd.errors.some((e) => e.includes('personalPredictionHits in editorial.cautionVi')));

  // 3. Batch N publication or candidateDigestSha256 tampering
  const mutBatchN = clone(readJson('docs/engineering/release-preparation/supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json'));
  mutBatchN.publication = 'RELEASED';
  mutBatchN.candidates[0].releaseEligibility.candidateDigestSha256 = 'f'.repeat(64);
  const resBn = validateSupExtBlockers({ repoRoot: ROOT, overrides: { batchNPkg: mutBatchN } });
  assert.equal(resBn.ok, false);
  assert.ok(resBn.errors.some((e) => e.includes('Batch N publication must be WITHHELD')));
  assert.ok(resBn.errors.some((e) => e.includes('Batch N P2:hoa_tinh:menh:1: releaseEligibility or candidateDigestSha256 mismatch')));

  // 4. J2 hash tampering on verb-hao 18-clause matrix
  const mutVerbHao = clone(readJson('docs/planning/adoption/pending/SUP-EXT-BLOCKERS/verb-hao-18-clause-decomposition.v1.json'));
  mutVerbHao.clauses[0].j2LineSha256 = '0'.repeat(64);
  const resVh = validateSupExtBlockers({ repoRoot: ROOT, overrides: { verbHaoMatrix: mutVerbHao } });
  assert.equal(resVh.ok, false);
  assert.ok(resVh.errors.some((e) => e.includes('VH-B1-01 J2:625 text/sha mismatch')));

  // 5. 473/948 ceiling or quarantine group tampering on than-and-w1-leads audit
  const mutThan = clone(readJson('docs/planning/adoption/pending/SUP-EXT-BLOCKERS/than-and-w1-leads-audit.v1.json'));
  mutThan.odSupW1Leads01Audit.corpusCeiling.sourceResearched = 474;
  mutThan.odSupW1Leads01Audit.sixMandatoryIsolationGroups[0].preserved = false;
  const resTh = validateSupExtBlockers({ repoRoot: ROOT, overrides: { thanLeadsAudit: mutThan } });
  assert.equal(resTh.ok, false);
  assert.ok(resTh.errors.some((e) => e.includes('473/948 SOURCE_RESEARCHED and 475 NO_SOURCE ceiling violated')));
  assert.ok(resTh.errors.some((e) => e.includes('All 6 mandatory quarantine isolation groups must be preserved')));
});
