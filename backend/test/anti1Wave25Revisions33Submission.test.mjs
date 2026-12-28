import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { createApp } from '../src/app.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { deriveV3Release, readV3Inputs, V3_LIBRARY, V3_PATHS, v3CheckProblems, readV3Text } from '../scripts/buildV3Release.mjs';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { adaptChartFacts } from '../src/knowledge/conditional/chartFacts.js';
import { evaluateSemanticCondition } from '../src/knowledge/semantics/condition.js';
import { tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import {
  MANIFEST_PATH,
  REPO_ROOT,
  WAVE23_EXPECTED_SHA256,
  verifyWave25Revisions33Submission,
} from '../../docs/engineering/release-preparation/editorial-wave25-revisions33-submission/verify.mjs';
import { PACKAGE_JSON_PATH as WAVE23_JSON_PATH } from '../../docs/engineering/release-preparation/editorial-wave23-trine-disclosure-remediation/verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const FORBIDDEN_PUBLIC_TOKENS = /PRIVATE_BIRTH_SENTINEL|conditionTree|"op"|reviewedDigest|sourceRevision|reviewer|profileId|aiVerification|P2:|v3u-|docs[\\/]|"year"|"month"|"day"|"hour"|"gender"|"chart"/u;

describe('Anti 1 Wave 25 (A01-A10) — PR #968 Forensics & REVISIONS-33 Governed Submission Package', () => {
  it('passes manifest, verifier, #991 parity, REVISIONS-32 non-collision, and buildV3Release --check (270/281 live)', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);
    assert.notEqual(rawSelf.at(-2), 0x0a);

    const res = verifyWave25Revisions33Submission();
    assert.equal(res.ok, true);
    assert.equal(res.wave23PackageSha256, WAVE23_EXPECTED_SHA256);
    assert.equal(res.unitsCount, 16);
    assert.equal(res.hardFailuresCount, 12);
    assert.equal(res.newOffendersCount, 4);
    assert.equal(res.clearedFalsePositivesCount, 25);
    assert.equal(res.committedBaselineCount, 75);
    assert.equal(res.v3ReleasedCount, 237);
    assert.equal(res.v3TotalCount, 248);
    assert.equal(res.existingCandidateReviewsOnMain, 0);
    assert.equal(res.existingV3Qa11To26ReportsOnMain, 0);

    const inputs = readV3Inputs(V3_LIBRARY, `${REPO_ROOT}/`);
    assert.equal(inputs.revisionProblem, null);
    const { artifact, evaluation } = deriveV3Release(inputs);
    const committed = readV3Text(REPO_ROOT, V3_PATHS.artifact);
    assert.deepEqual(v3CheckProblems(inputs, artifact, committed), []);
    const eligibleCount = evaluation.records.filter((r) => r.eligible).length;
    assert.equal(eligibleCount >= 1151, true);
    assert.equal(evaluation.records.length >= 1162, true);
    assert.equal(eligibleCount, artifact.candidates.filter((c) => c.publication === 'released').length);
    assert.equal(evaluation.records.length, artifact.candidates.length);
    assert.equal(defaultV3Release.releasedCount(), eligibleCount);
  });

  it('preserves 237 authorized units and leaks 0 withheld or unstaged REVISIONS-33 readings over ENGINE_CAST + HTTP /api/released-interpretations/v3', async (t) => {
    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    const w23 = JSON.parse(fs.readFileSync(WAVE23_JSON_PATH, 'utf8'));
    const artifact = JSON.parse(readV3Text(REPO_ROOT, V3_PATHS.artifact));
    const packetRecords = JSON.parse(readV3Inputs(V3_LIBRARY, `${REPO_ROOT}/`).packet).records;

    const withheldIds = new Set(artifact.candidates.filter((c) => c.publication !== 'released').map((c) => c.candidateId));
    assert.equal(withheldIds.size, artifact.candidates.length - artifact.candidates.filter((c) => c.publication === 'released').length);
    const withheldTexts = packetRecords
      .filter((r) => withheldIds.has(r.starId))
      .flatMap((r) => [...r.publicContent.paragraphs, r.publicContent.conditionVi])
      .filter((s) => typeof s === 'string' && s.length > 30);

    const unstagedTrineNotices = w23.workstreamA07StagedRemediations.records.map((r) => r.proposedExclusionVi);

    const quanLocPacket = JSON.parse(
      fs.readFileSync(`${REPO_ROOT}/docs/engineering/release-preparation/quan-loc-thai-duong-r2-units/quan-loc-thai-duong-units-r2.json`, 'utf8'),
    );
    const unitEntry = quanLocPacket.units.find((u) => u.unitId === 'P2:thai_duong:quan_loc:1');
    const posWitness = unitEntry.witnesses.find((w) => w.role === 'positive_a').cast;
    const negWitness = unitEntry.witnesses.find((w) => w.role === 'negative_host_only').cast;

    // ENGINE_CAST witness sanity check on live natalCast + chartFacts
    const cast = castLocalChart(posWitness);
    const facts = adaptChartFacts(cast);
    const tdRec = packetRecords.find((r) => r.starId === tokenOf('P2:thai_duong:quan_loc:1'));
    assert.equal(evaluateSemanticCondition(tdRec.definition.condition, facts, {}).status, 'MATCH');

    const server = createApp({ v3Release: defaultV3Release, publicRateLimit: { limit: 1000 } }).listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    t.after(() => new Promise((resolve) => {
      server.closeAllConnections?.();
      server.close(resolve);
    }));

    const post = async (input, selection) => {
      const res = await fetch(`http://127.0.0.1:${server.address().port}/api/released-interpretations/v3`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ input: { ...input, name: 'PRIVATE_BIRTH_SENTINEL' }, selection }),
      });
      assert.equal(res.headers.get('cache-control'), 'no-store');
      const text = await res.text();
      assert.doesNotMatch(text, FORBIDDEN_PUBLIC_TOKENS);
      for (const s of withheldTexts) assert.equal(text.includes(s), false, 'must not leak withheld unit text');
      return { res, dto: JSON.parse(text) };
    };

    // Positive control: serves committed authorized REVISIONS-32 reading (including corrected Phu Thê opposite-palace disclosure)
    const { res: posRes, dto: posDto } = await post(posWitness, { starId: 'thai_duong', palaceId: 'quan_loc' });
    assert.equal(posRes.status, 200);
    assert.equal(posDto.availability, 'released');
    assert.equal(posDto.interpretations.length, 1);
    assert.equal(posDto.interpretations[0].exclusionVi, tdRec.publicContent.exclusionVi);
    assert.equal(posDto.interpretations[0].exclusionVi.includes('tam hợp'), true);
    assert.equal(posDto.interpretations[0].exclusionVi.includes('(Phu Thê)'), true);
    assert.notEqual(posDto.interpretations[0].exclusionVi, unstagedTrineNotices[0]);

    // Negative & withheld controls: serve nothing
    const { res: negRes, dto: negDto } = await post(negWitness, { starId: 'thai_duong', palaceId: 'quan_loc' });
    assert.equal(negRes.status, 200);
    assert.deepEqual(negDto.interpretations, []);

    const { res: whRes, dto: whDto } = await post(posWitness, { starId: 'thai_am', palaceId: 'quan_loc' });
    assert.equal(whRes.status, 200);
    assert.deepEqual(whDto.interpretations, []);
    assert.equal(manifest.status, 'INERT');
  });
});
