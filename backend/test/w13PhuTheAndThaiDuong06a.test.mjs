// W13-1 (P6C-T009) — 3 new pure-J2 Phu Thê co-host units + M3:menh:thai_duong:06a:
//   - P2:tu_vi:phu_the:2 (J2:577, tu_vi + thien_phu, favourable)
//   - P2:pha_quan:phu_the:3 (J2:591, pha_quan + liem_trinh, unfavourable)
//   - P2:that_sat:phu_the:2 (J2:590, that_sat + vu_khuc, unfavourable; reciprocal J2:581)
//   - M3:menh:thai_duong:06a (J2:164, grades ["M","V"], tri-record adoption, rev=2 REVISIONS-60)
// Verifies release state, carbon-high-editorial receipts, real ENGINE_CAST positive/negative/
// unresolved/fail-closed controls, live HTTP POST /api/released-interpretations/v3 serving,
// and strict prose hygiene.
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

const W13_1_CASES = Object.freeze([
  {
    unitId: 'P2:tu_vi:phu_the:2',
    starId: 'tu_vi',
    palaceId: 'phu_the',
    polarity: 'favourable',
    pos: { year: 1970, month: 6, day: 7, hour: 4, gender: 1, name: '' },
    neg: { year: 1972, month: 1, day: 15, hour: 13, gender: 1, name: '' },
  },
  {
    unitId: 'P2:pha_quan:phu_the:3',
    starId: 'pha_quan',
    palaceId: 'phu_the',
    polarity: 'unfavourable',
    pos: { year: 1971, month: 2, day: 16, hour: 18, gender: 1, name: '' },
    neg: { year: 1972, month: 1, day: 3, hour: 3, gender: 1, name: '' },
  },
  {
    unitId: 'P2:that_sat:phu_the:2',
    starId: 'that_sat',
    palaceId: 'phu_the',
    polarity: 'unfavourable',
    pos: { year: 1971, month: 2, day: 7, hour: 18, gender: 1, name: '' },
    neg: { year: 1972, month: 1, day: 3, hour: 5, gender: 1, name: '' },
  },
  {
    unitId: 'M3:menh:thai_duong:06a',
    starId: 'thai_duong',
    palaceId: 'menh',
    polarity: 'favourable',
    pos: { year: 1960, month: 12, day: 16, hour: 12, gender: 1, name: '' },
    neg: { year: 1972, month: 1, day: 9, hour: 3, gender: 1, name: '' },
    nightUnres: { year: 1960, month: 3, day: 25, hour: 20, gender: 1, name: '' },
    tyHamNeg: { year: 1970, month: 1, day: 5, hour: 0, gender: 1, name: '' },
    tyNonHamUnres: { year: 1970, month: 4, day: 19, hour: 0, gender: 1, name: '' },
  },
]);

test('all 4 W13-1 units are RELEASED with carbon-high-editorial receipts and clean prose hygiene', () => {
  const rel = JSON.parse(read('backend/src/knowledge/v3Release/v3-release.v1.json'));
  const byId = new Map(rel.candidates.map((c) => [c.candidateId, c]));
  const reviewsDir = path.join(root, 'docs/knowledge/releases/v3-interpretation-units/ai-reviews');
  const HAN_RE = /\p{Script=Han}/u;
  const RAW_ID_RE = /\b(?:OD-[A-Z0-9-]+|MDC-[A-Z0-9/-]+|GATE-[A-Z0-9-]+|P2:[a-z0-9_:]+|J2:\d+|W1:\d+|DN_[A-Z_]+|BR-ATTRIBUTION)\b/;

  for (const sc of W13_1_CASES) {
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

test('all 4 W13-1 units lift on positive ENGINE_CAST charts, exclude/no_applicable on negatives, and fail closed without capability', () => {
  const { packet } = readV3Inputs(V3_LIBRARY, root);
  const recs = JSON.parse(packet).records;
  const cap = loadPublishedDomainAuthority(root);
  const execLive = createPublishedP2Executor(root, { capability: cap });
  const execNone = createPublishedP2Executor(root, { capability: null });
  const synth = W13_1_CASES.map((sc) => {
    const r = recs.find((x) => x.definition.unitId === sc.unitId);
    assert.ok(r, `missing packet record for ${sc.unitId}`);
    return { ...r, candidateId: tokenOf(sc.unitId), publication: 'released', servedUnder: r.editorialDefinition.servedUnder };
  });
  const live = createV3Interpreter(synth, { root, executorFactory: () => execLive, capability: cap });
  const none = createV3Interpreter(synth, { root, executorFactory: () => execNone, capability: null });

  for (const sc of W13_1_CASES) {
    const sel = { starId: sc.starId, palaceId: sc.palaceId };
    const p = live.interpret(sc.pos, sel);
    assert.equal(p.availability, 'released', `expected released on positive for ${sc.unitId}`);
    assert.equal(p.interpretations[0].applicability, 'APPLIES');
    const n = live.interpret(sc.neg, sel);
    assert.equal(n.availability, 'no_applicable', `expected no_applicable on negative for ${sc.unitId}`);
    const f = none.interpret(sc.pos, sel);
    assert.equal(f.availability, 'not_evaluable', `expected not_evaluable without capability for ${sc.unitId}`);
    if (sc.nightUnres) {
      const u = live.interpret(sc.nightUnres, sel);
      assert.equal(u.availability, 'not_evaluable', `expected not_evaluable on open hour/night disagreement for ${sc.unitId}`);
    }
    if (sc.tyHamNeg) {
      const h = live.interpret(sc.tyHamNeg, sel);
      assert.equal(h.availability, 'no_applicable', `expected no_applicable at giờ Tý hãm seat for ${sc.unitId}`);
    }
    if (sc.tyNonHamUnres) {
      const nh = live.interpret(sc.tyNonHamUnres, sel);
      assert.equal(nh.availability, 'not_evaluable', `expected not_evaluable at giờ Tý non-hãm seat for ${sc.unitId}`);
    }
  }
});

test('POST /api/released-interpretations/v3 serves all 4 W13-1 units including thai_duong at menh', async (t) => {
  const server = createApp({ v3Release: defaultV3Release, publicRateLimit: { maxRequests: 100 } }).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  });
  const endpoint = `http://127.0.0.1:${server.address().port}/api/released-interpretations/v3`;

  for (const sc of W13_1_CASES) {
    const sel = { starId: sc.starId, palaceId: sc.palaceId };
    const trace = defaultV3Release.interpretIdentified(sc.pos, sel);
    assert.equal(trace.response.availability, 'released', `defaultV3Release must serve ${sc.unitId}`);
    assert.ok(trace.served.some((row) => row.unitId === sc.unitId), `expected live served unit ${sc.unitId}`);

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ input: sc.pos, selection: sel }),
    });
    assert.equal(res.status, 200, `HTTP 200 for ${sc.unitId}`);
    const body = await res.json();
    assert.equal(body.availability, 'released', `HTTP availability released for ${sc.unitId}`);
  }
});
