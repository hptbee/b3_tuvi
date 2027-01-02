// Phase 14C-1 Quality Verification:
// - REVISIONS-93 (60 Tier-C Level-C cards across 5 Bác Sĩ-ring star families: V3-QA-1746..1805)
// - Global LEVEL_C cross-palace high-Dice pairs >= 0.80 drops 1,482 -> 1,152 (strictly < 1,200).
import { LIVE } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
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
const REV93_DOC = readJson('docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-93.json');
const CANDIDATES_BY_ID = new Map(RELEASE_DOC.candidates.map((c) => [c.candidateId, c]));
const LEDGER_BY_ID = new Map(LEDGER_DOC.entries.map((e) => [e.starId, e]));

const countWords = (text) => (typeof text === 'string' && text.trim() ? text.trim().split(/\s+/u).length : 0);
const totalServedWords = (pc) => servedTexts(pc).reduce((sum, s) => sum + countWords(s), 0);

test('1: REVISIONS-93 (60 cards: V3-QA-1746..1805) carry digest-bound Carbon High approvals and are RELEASED', () => {
  assert.equal(REV93_DOC.revisions.length, 60);
  assert.deepEqual(
    REV93_DOC.revisions.map((r) => r.motivatedBy?.findingId),
    Array.from({ length: 60 }, (_, i) => `V3-QA-${1746 + i}`),
  );

  assert.equal(RELEASE_DOC.candidates.length, LIVE.registered);
  assert.equal(RELEASE_DOC.candidates.filter((c) => c.publication === 'released').length, LIVE.released);
  assert.equal(RELEASE_DOC.candidates.filter((c) => c.publication === 'withheld').length, LIVE.withheld);

  for (const rev of REV93_DOC.revisions) {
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
});

test('2: all 60 REVISIONS-93 Level-C cards pass hygiene, verbatim notices, <= 599w, 0 Tan Bien, and intra-star Dice <= 0.50', () => {
  const expectedStars = ['bac_si', 'benh_phu', 'hi_than', 'luc_si', 'phi_liem'];
  const byStar = new Map();
  for (const rev of REV93_DOC.revisions) {
    const unitId = Buffer.from(rev.starId.slice(4), 'base64url').toString('utf8');
    const [, starId, palaceId] = unitId.split(':');
    if (!byStar.has(starId)) byStar.set(starId, []);
    byStar.get(starId).push({ unitId, palaceId, token: rev.starId });
  }
  assert.deepEqual([...byStar.keys()].sort(), expectedStars);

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

      for (const text of servedTexts(pc)) {
        assert.equal(PRIVATE_PUBLIC_TEXT.test(text), false, `${unitId} PRIVATE_PUBLIC_TEXT hit`);
        assert.equal(/\p{Script=Han}/u.test(text), false, `${unitId} raw Han hit`);
        assert.equal(/tân biên|vân đằng thái thứ lang/iu.test(text), false, `${unitId} Tan Bien mention`);
        assert.equal(/tuần\s*\/?\s*triệt/iu.test(text), false, `${unitId} unattested Tuan/Triet mention`);
        if (starId === 'benh_phu') {
          assert.equal(/(?:thuộc\s+(?:hành\s+)?|hành\s+)(?:kim|mộc|thủy|hỏa|thổ)/iu.test(text), false, `${unitId} invented element on benh_phu`);
        }
        assert.deepEqual(textRegressionReasons(text), [], `${unitId} textRegressionReasons`);
        assert.deepEqual(personalPredictionHits(text), [], `${unitId} Rule G hit`);
      }

      familyNorms.push({ palaceId, text: normalizeForComparison((pc.paragraphs || []).join(' ')) });
    }

    for (let i = 0; i < familyNorms.length; i += 1) {
      for (let j = i + 1; j < familyNorms.length; j += 1) {
        const dice = textSimilarity(familyNorms[i].text, familyNorms[j].text);
        assert.ok(dice <= 0.5, `${starId} ${familyNorms[i].palaceId}/${familyNorms[j].palaceId} Dice ${dice.toFixed(3)} > 0.50`);
      }
    }
  }
});

test('3: strict prose-hygiene gate passes with 0 offenders and global LEVEL_C cross-palace high-Dice <= 1,200 (1,152)', () => {
  const result = evaluateV3ProseHygiene(RELEASE_DOC, { strict: true });
  assert.equal(result.ok, true);
  assert.equal(result.offenders.length, 0);
  assert.equal(result.metrics.crossPalaceSimilarity.strata.LEVEL_C.units, 847);
  assert.ok(
    result.metrics.crossPalaceSimilarity.strata.LEVEL_C.pairsAboveThreshold <= 1200,
    `LEVEL_C high-Dice ${result.metrics.crossPalaceSimilarity.strata.LEVEL_C.pairsAboveThreshold} > 1200`,
  );
  assert.ok(
    result.metrics.crossPalaceSimilarity.strata.LEVEL_C.pairsAboveThreshold <= 1152,
    `LEVEL_C high-Dice ${result.metrics.crossPalaceSimilarity.strata.LEVEL_C.pairsAboveThreshold} > 1152`,
  );
});
