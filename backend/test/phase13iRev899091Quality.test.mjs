// Phase 13I-04/05 & P13E-01 Quality Verification:
// - REVISIONS-89 (60 Tier-C Level-C cards: V3-QA-1623..1682)
// - REVISIONS-90 (60 Tier-C Level-C cards: V3-QA-1683..1742)
// - REVISIONS-91 (P13E-01 P2:thien_phu:phu_the:1 r3: V3-QA-1743 -> unlocks P2:thien_phu:phu_the:2)
// - Global LEVEL_C cross-palace high-Dice pairs >= 0.80 <= 1,500 hard Phase 13 exit gate.
import { LIVE } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import {
  tokenOf,
  servedTexts,
  validPublicContent,
  rightsWordingIn,
  PRIVATE_PUBLIC_TEXT,
} from '../src/knowledge/v3Release/v3Content.js';
import {
  SECTION_SCOPE_NOTICES,
  J2_604_NOTICE,
  sectionNoticeProblem,
  j2_604NoticeProblem,
} from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { textRegressionReasons } from '../src/knowledge/stars/aiReleasePolicy.js';
import {
  normalizeForComparison,
  personalPredictionHits,
  textSimilarity,
} from '../src/knowledge/semantics/contextualQuality.js';
import { evaluateV3ProseHygiene } from '../../scripts/release/check-v3-prose-hygiene.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));

const RELEASE_DOC = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
const LEDGER_DOC = readJson('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json');
const REV89_DOC = readJson('docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-89.json');
const REV90_DOC = readJson('docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-90.json');
const REV91_DOC = readJson('docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-91.json');
const CANDIDATES_BY_ID = new Map(RELEASE_DOC.candidates.map((c) => [c.candidateId, c]));
const LEDGER_BY_ID = new Map(LEDGER_DOC.entries.map((e) => [e.starId, e]));

const countWords = (text) => (typeof text === 'string' && text.trim() ? text.trim().split(/\s+/u).length : 0);
const totalServedWords = (pc) => servedTexts(pc).reduce((sum, s) => sum + countWords(s), 0);

test('1: REVISIONS-89 (60), REVISIONS-90 (60), and REVISIONS-91 (P13E-01) carry digest-bound Carbon High approvals and unlock P2:thien_phu:phu_the:2', () => {
  assert.equal(REV89_DOC.revisions.length, 60);
  assert.equal(REV90_DOC.revisions.length, 60);
  assert.equal(REV91_DOC.revisions.length, 1);

  assert.deepEqual(
    REV89_DOC.revisions.map((r) => r.motivatedBy?.findingId),
    Array.from({ length: 60 }, (_, i) => `V3-QA-${1623 + i}`),
  );
  assert.deepEqual(
    REV90_DOC.revisions.map((r) => r.motivatedBy?.findingId),
    Array.from({ length: 60 }, (_, i) => `V3-QA-${1683 + i}`),
  );
  assert.deepEqual(REV91_DOC.revisions.map((r) => r.motivatedBy?.findingId), ['V3-QA-1743']);

  assert.equal(RELEASE_DOC.candidates.length, LIVE.registered);
  assert.equal(RELEASE_DOC.candidates.filter((c) => c.publication === 'released').length, LIVE.released);
  assert.equal(RELEASE_DOC.candidates.filter((c) => c.publication === 'withheld').length, LIVE.withheld);

  for (const rev of [...REV89_DOC.revisions, ...REV90_DOC.revisions, ...REV91_DOC.revisions]) {
    const cand = CANDIDATES_BY_ID.get(rev.starId);
    assert.ok(cand && cand.publication === 'released', `${rev.starId} must be released`);
    const entry = LEDGER_BY_ID.get(rev.starId);
    assert.ok(entry && entry.contentDigest === cand.contentDigest);
    const last = entry.aiVerification.at(-1);
    assert.equal(last.decision, 'approved');
    assert.equal(last.profileId, 'carbon-high-editorial');
    assert.equal(last.model, 'gemini-4-carbon-high');
    assert.equal(last.reviewedDigest, cand.contentDigest);
  }

  // P13E-01: P2:thien_phu:phu_the:1 r3 removes absence-of-explicit-rule wording and unlocks P2:thien_phu:phu_the:2
  const tp1 = CANDIDATES_BY_ID.get(tokenOf('P2:thien_phu:phu_the:1'));
  const tp2 = CANDIDATES_BY_ID.get(tokenOf('P2:thien_phu:phu_the:2'));
  assert.equal(tp1.contentDigest, 'bffa93fbc0f77f442cd9e5882b6ba3502ef18a63dca7fd7de0073d433df3a0f8');
  assert.equal(totalServedWords(tp1.publicContent) <= 599, true);
  assert.equal(/chưa có diễn giải sách cổ riêng|chưa có câu luận riêng/iu.test(servedTexts(tp1.publicContent).join(' ')), false);
  assert.equal(tp2?.publication, 'released');
});

test('2: all 120 REVISIONS-89/90 Level-C cards pass hygiene, verbatim notices, <= 599w, 0 Tan Bien, and intra-star Dice <= 0.50', () => {
  const byStar = new Map();
  for (const rev of [...REV89_DOC.revisions, ...REV90_DOC.revisions]) {
    const unitId = Buffer.from(rev.starId.slice(4), 'base64url').toString('utf8');
    const [, starId, palaceId] = unitId.split(':');
    if (!byStar.has(starId)) byStar.set(starId, []);
    byStar.get(starId).push({ unitId, palaceId, token: rev.starId });
  }
  assert.equal(byStar.size, 10);

  for (const [starId, entries] of byStar.entries()) {
    assert.equal(entries.length, 12, `${starId} must have 12 palace revisions`);
    const familyNorms = [];
    for (const { unitId, palaceId, token } of entries) {
      const cand = CANDIDATES_BY_ID.get(token);
      assert.ok(cand && cand.publication === 'released', `${unitId} must be released`);
      const pc = cand.publicContent;
      assert.equal(validPublicContent(pc, unitId), true, `${unitId} validPublicContent`);
      assert.equal(rightsWordingIn(pc), false, `${unitId} rightsWordingIn`);
      assert.equal(sectionNoticeProblem(pc), null, `${unitId} sectionNoticeProblem`);
      assert.equal(j2_604NoticeProblem({ starId: token, contentDigest: cand.contentDigest, publicContent: pc }), null, `${unitId} j2_604NoticeProblem`);
      assert.match(pc.sourceDisclosureVi, /\bchưa\b/iu, `${unitId} sourceDisclosureVi must disclose unverified source`);

      if (palaceId === 'tu_tuc') {
        assert.equal(pc.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.tu_tuc.text), true, `${unitId} J2:601 notice`);
        assert.equal(pc.relationNoticeVi.includes(J2_604_NOTICE.text), true, `${unitId} J2:604 notice`);
      } else if (palaceId === 'phu_mau') {
        assert.equal(pc.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.phu_mau.text), true, `${unitId} J2:818 notice`);
      }

      const wc = totalServedWords(pc);
      assert.ok(wc <= 599, `${unitId} word count ${wc} > 599`);

      const joined = servedTexts(pc).join('\n');
      assert.equal(/\p{Script=Han}/u.test(joined), false, `${unitId} raw Han`);
      assert.equal(PRIVATE_PUBLIC_TEXT.test(joined), false, `${unitId} PRIVATE_PUBLIC_TEXT`);
      assert.equal(/tân\s*biên|thái\s*thứ\s*lang/iu.test(joined), false, `${unitId} Tan Bien leak`);
      assert.deepEqual(personalPredictionHits(joined), [], `${unitId} Rule G`);
      assert.deepEqual(textRegressionReasons(joined), [], `${unitId} textRegressionReasons`);

      familyNorms.push({ palaceId, norm: normalizeForComparison(pc.paragraphs.join(' ')) });
    }

    for (let i = 0; i < familyNorms.length; i += 1) {
      for (let j = i + 1; j < familyNorms.length; j += 1) {
        const sim = textSimilarity(familyNorms[i].norm, familyNorms[j].norm);
        assert.ok(sim <= 0.50, `${starId} (${familyNorms[i].palaceId} vs ${familyNorms[j].palaceId}) Dice ${sim.toFixed(3)} > 0.50`);
      }
    }
  }
});

test('3: global strict V3 prose hygiene passes with 0 offenders and LEVEL_C cross-palace pairs >= 0.80 <= 1,500 Phase 13 hard gate', () => {
  const hygiene = evaluateV3ProseHygiene(RELEASE_DOC, { strict: true });
  assert.equal(hygiene.ok, true);
  assert.equal(hygiene.counts.released, LIVE.released);
  assert.equal(hygiene.counts.withheld, LIVE.withheld);
  assert.equal(hygiene.counts.offendingUnits, 0);
  assert.equal(hygiene.metrics.disclosureToBodyRatio.strata.MAJ_EXP.count, LIVE.majExp);
  assert.equal(hygiene.metrics.disclosureToBodyRatio.strata.SUP_EXP.count, LIVE.supExp);
  assert.equal(hygiene.metrics.disclosureToBodyRatio.strata.LEVEL_C.count, LIVE.levelC);
  assert.equal(hygiene.metrics.disclosureToBodyRatio.strata.FORMATION.count, LIVE.releasedFormations);
  const levelCHighPairs = hygiene.metrics.crossPalaceSimilarity.strata.LEVEL_C.pairsAboveThreshold;
  assert.ok(levelCHighPairs <= 1500, `Expected LEVEL_C high-Dice pairs <= 1,500, got ${levelCHighPairs}`);
});
