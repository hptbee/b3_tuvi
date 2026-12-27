// W12-3 (P6C-T006B) — 4 new pure-J2 Tài Bạch & Quan Lộc major-star contextual units:
//   - P2:vu_khuc:tai_bach:3 (J2:638, vu_khuc + thien_tuong, rev=1 REVISIONS-58)
//   - P2:thai_am:tai_bach:4 (J2:644, thai_am + thien_co)
//   - P2:thai_duong:tai_bach:2 (J2:637, thai_duong + thai_am + ta_phu + huu_bat)
//   - P2:thai_am:quan_loc:3 (J2:746, thai_am + thien_co, neutral)
// Verifies release state, digest-bound carbon-high-editorial approvals, real ENGINE_CAST
// positive/negative/fail-closed controls, live HTTP serving, and strict prose hygiene.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createApp } from '../src/app.js';
import { readV3Text, readV3Inputs, V3_LIBRARY } from '../scripts/buildV3Release.mjs';
import {
  createV3Interpreter,
  defaultV3Release,
  loadPublishedDomainAuthority,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import {
  tokenOf,
  validPublicContent,
  servedTexts,
  PRIVATE_PUBLIC_TEXT,
  PUBLIC_MARKUP_CONTROL,
} from '../src/knowledge/v3Release/v3Content.js';
import { textRegressionReasons } from '../src/knowledge/stars/aiReleasePolicy.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (p) => readV3Text(root, p);

const W12_3_CASES = Object.freeze([
  {
    unitId: 'P2:vu_khuc:tai_bach:3',
    starId: 'vu_khuc',
    palaceId: 'tai_bach',
    polarity: 'favourable',
    pos: { year: 1970, month: 5, day: 11, hour: 22, gender: 1, name: '' },
    neg: { year: 1972, month: 1, day: 15, hour: 3, gender: 1, name: '' },
  },
  {
    unitId: 'P2:thai_am:tai_bach:4',
    starId: 'thai_am',
    palaceId: 'tai_bach',
    polarity: 'favourable',
    pos: { year: 1970, month: 6, day: 9, hour: 0, gender: 1, name: '' },
    neg: { year: 1972, month: 1, day: 3, hour: 17, gender: 1, name: '' },
  },
  {
    unitId: 'P2:thai_duong:tai_bach:2',
    starId: 'thai_duong',
    palaceId: 'tai_bach',
    polarity: 'favourable',
    pos: { year: 1971, month: 5, day: 13, hour: 12, gender: 1, name: '' },
    neg: { year: 1972, month: 1, day: 9, hour: 9, gender: 1, name: '' },
  },
  {
    unitId: 'P2:thai_am:quan_loc:3',
    starId: 'thai_am',
    palaceId: 'quan_loc',
    polarity: 'neutral',
    pos: { year: 1970, month: 2, day: 15, hour: 8, gender: 1, name: '' },
    neg: { year: 1972, month: 1, day: 9, hour: 5, gender: 1, name: '' },
  },
]);

test('all 4 W12-3 pure-J2 units are RELEASED with carbon-high-editorial receipts and clean prose hygiene', () => {
  const rel = JSON.parse(read('backend/src/knowledge/v3Release/v3-release.v1.json'));
  const byId = new Map(rel.candidates.map((c) => [c.candidateId, c]));
  const reviewsDir = path.join(root, 'docs/knowledge/releases/v3-interpretation-units/ai-reviews');
  const HAN_RE = /\p{Script=Han}/u;
  const RAW_ID_RE = /\b(?:OD-[A-Z0-9-]+|MDC-[A-Z0-9/-]+|GATE-[A-Z0-9-]+|P2:[a-z0-9_:]+|J2:\d+|W1:\d+)\b/;

  for (const sc of W12_3_CASES) {
    const tok = tokenOf(sc.unitId);
    const cand = byId.get(tok);
    assert.ok(cand, `missing candidate ${sc.unitId}`);
    assert.equal(cand.publication, 'released', `${sc.unitId} must be released`);
    assert.equal(cand.publicContent.polarity, sc.polarity, `${sc.unitId} polarity mismatch`);
    assert.equal(validPublicContent(cand.publicContent, sc.unitId), true, `${sc.unitId} failed validPublicContent`);

    for (const txt of servedTexts(cand.publicContent)) {
      assert.equal(HAN_RE.test(txt), false, `${sc.unitId} contains Han: ${txt}`);
      assert.equal(RAW_ID_RE.test(txt), false, `${sc.unitId} leaks internal ID: ${txt}`);
      assert.equal(PRIVATE_PUBLIC_TEXT.test(txt), false, `${sc.unitId} matched PRIVATE_PUBLIC_TEXT: ${txt}`);
      assert.equal(PUBLIC_MARKUP_CONTROL.test(txt), false, `${sc.unitId} matched PUBLIC_MARKUP_CONTROL`);
      assert.deepEqual(personalPredictionHits(txt), [], `${sc.unitId} Rule G hit`);
      assert.deepEqual(textRegressionReasons(txt), [], `${sc.unitId} textRegressionReasons`);
    }

    const reportPath = path.join(reviewsDir, `${tok}-${cand.contentDigest.slice(0, 12)}.json`);
    assert.ok(fs.existsSync(reportPath), `missing review report for ${sc.unitId}`);
    const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
    assert.equal(report.decision, 'approved');
    assert.equal(report.profileId, 'carbon-high-editorial');
    assert.equal(report.model, 'gemini-4-carbon-high');
    assert.equal(report.reviewedDigest, cand.contentDigest);
    assert.equal(report.unresolved?.sourceAuthentication, 'UNRESOLVED');
    assert.equal(report.unresolved?.rights, 'UNRESOLVED');
  }
});

test('all 4 W12-3 units lift on positive ENGINE_CAST charts, exclude/no_applicable on negatives, and fail closed without capability', () => {
  const { packet } = readV3Inputs(V3_LIBRARY, root);
  const recs = JSON.parse(packet).records;
  const cap = loadPublishedDomainAuthority(root);
  const execLive = createPublishedP2Executor(root, { capability: cap });
  const execNone = createPublishedP2Executor(root, { capability: null });
  const synth = W12_3_CASES.map((sc) => {
    const r = recs.find((x) => x.definition.unitId === sc.unitId);
    assert.ok(r, `missing packet record for ${sc.unitId}`);
    return { ...r, candidateId: tokenOf(sc.unitId), publication: 'released', servedUnder: r.editorialDefinition.servedUnder };
  });
  const live = createV3Interpreter(synth, { root, executorFactory: () => execLive, capability: cap });
  const none = createV3Interpreter(synth, { root, executorFactory: () => execNone, capability: null });

  for (const sc of W12_3_CASES) {
    const sel = { starId: sc.starId, palaceId: sc.palaceId };
    const p = live.interpret(sc.pos, sel);
    assert.equal(p.availability, 'released', `expected released on positive for ${sc.unitId}`);
    assert.equal(p.interpretations[0].applicability, 'APPLIES');
    const n = live.interpret(sc.neg, sel);
    assert.equal(n.availability, 'no_applicable', `expected no_applicable on negative for ${sc.unitId}`);
    const z = none.interpret(sc.pos, sel);
    assert.equal(z.availability, 'not_evaluable', `expected fail-closed not_evaluable without capability for ${sc.unitId}`);
  }
});

test('live HTTP POST /api/released-interpretations/v3 serves all 4 W12-3 units cleanly', async (t) => {
  const server = createApp({ v3Release: defaultV3Release, publicRateLimit: { maxRequests: 100 } }).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  });
  const endpoint = `http://127.0.0.1:${server.address().port}/api/released-interpretations/v3`;

  for (const sc of W12_3_CASES) {
    const sel = { starId: sc.starId, palaceId: sc.palaceId };
    const trace = defaultV3Release.interpretIdentified(sc.pos, sel);
    assert.equal(trace.response.availability, 'released', `defaultV3Release must serve ${sc.unitId}`);
    assert.ok(trace.served.some((row) => row.unitId === sc.unitId), `expected live served unit ${sc.unitId}`);

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ input: sc.pos, selection: sel }),
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.availability, 'released', `HTTP released expected for ${sc.unitId}`);
  }
});
