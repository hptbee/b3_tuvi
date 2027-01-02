// Phase 12A REVISIONS-85 (60 units: V3-QA-1383..1442): clean-room Tier-C Level-C upgrades
// (thien_dieu, hoa_cai, phong_cao, thai_phu, thien_tai x 12 palaces).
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
  PRIVATE_PUBLIC_TEXT
} from '../src/knowledge/v3Release/v3Content.js';
import {
  SECTION_SCOPE_NOTICES,
  J2_604_NOTICE,
  sectionNoticeProblem,
  j2_604NoticeProblem
} from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { textRegressionReasons } from '../src/knowledge/stars/aiReleasePolicy.js';
import {
  normalizeForComparison,
  personalPredictionHits,
  textSimilarity
} from '../src/knowledge/semantics/contextualQuality.js';
import { evaluateV3ProseHygiene } from '../../scripts/release/check-v3-prose-hygiene.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));

const RELEASE_DOC = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
const LEDGER_DOC = readJson('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json');
const REV85_DOC = readJson('docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-85.json');
const CANDIDATES_BY_ID = new Map(RELEASE_DOC.candidates.map((c) => [c.candidateId, c]));
const LEDGER_BY_ID = new Map(LEDGER_DOC.entries.map((e) => [e.starId, e]));

const CANONICAL_SOURCE_DISCLOSURE = 'Suy dẫn có kiểm soát từ hồ sơ sao đã công bố; giữ đủ thuận nghịch; bản chép chưa đối chiếu bản khắc gốc.';
const countWords = (text) => (typeof text === 'string' && text.trim() ? text.trim().split(/\s+/u).length : 0);
const totalServedWords = (pc) => servedTexts(pc).reduce((sum, s) => sum + countWords(s), 0);

test('1: REVISIONS-85 canonical inventory (60 revisions, exact V3-QA-1383..1442) and live release counts (1840/1593/247)', () => {
  assert.equal(REV85_DOC.revisions.length, 60);
  const expectedFindingIds = Array.from({ length: 60 }, (_, i) => `V3-QA-${1383 + i}`);
  const actualFindingIds = REV85_DOC.revisions.map((r) => r.motivatedBy?.findingId);
  assert.deepEqual(actualFindingIds, expectedFindingIds);

  assert.equal(RELEASE_DOC.candidates.length, LIVE.registered);
  const released = RELEASE_DOC.candidates.filter((c) => c.publication === 'released');
  const withheld = RELEASE_DOC.candidates.filter((c) => c.publication === 'withheld');
  assert.equal(released.length, LIVE.released);
  assert.equal(withheld.length, LIVE.withheld);
  for (const c of withheld) {
    assert.equal(Object.hasOwn(c, 'publicContent'), false, `withheld ${c.candidateId} must carry no publicContent`);
  }

  for (const rev of REV85_DOC.revisions) {
    const cand = CANDIDATES_BY_ID.get(rev.starId);
    assert.ok(cand && cand.publication === 'released', `${rev.starId} must be released`);
    const entry = LEDGER_BY_ID.get(rev.starId);
    assert.ok(entry && entry.contentDigest === cand.contentDigest);
    const lastDecision = entry.aiVerification.at(-1);
    assert.equal(lastDecision.decision, 'approved');
    assert.equal(lastDecision.profileId, 'carbon-high-editorial');
    assert.equal(lastDecision.model, 'gemini-4-carbon-high');
    assert.equal(lastDecision.reviewedDigest, cand.contentDigest);
  }
});

test('2: all 60 Tier-C Level-C cards (thien_dieu, hoa_cai, phong_cao, thai_phu, thien_tai) meet clean-room, element, verbatim notice, word-count, and Dice <= 0.50 gates', () => {
  const families = ['thien_dieu', 'hoa_cai', 'phong_cao', 'thai_phu', 'thien_tai'];

  for (const starId of families) {
    const familyNorms = [];
    for (const palaceId of PALACE_FUNCTION_ORDER) {
      const unitId = `P2:${starId}:${palaceId}:1`;
      const token = tokenOf(unitId);
      const cand = CANDIDATES_BY_ID.get(token);
      assert.ok(cand && cand.publication === 'released', `${unitId} must be released`);
      const pc = cand.publicContent;
      assert.equal(validPublicContent(pc, unitId), true, `${unitId} validPublicContent`);
      assert.equal(rightsWordingIn(pc), false, `${unitId} rightsWordingIn`);
      assert.equal(sectionNoticeProblem(pc), null, `${unitId} sectionNoticeProblem`);
      assert.equal(j2_604NoticeProblem({ starId: token, contentDigest: cand.contentDigest, publicContent: pc }), null, `${unitId} j2_604NoticeProblem`);
      assert.equal(pc.sourceDisclosureVi, CANONICAL_SOURCE_DISCLOSURE, `${unitId} canonical sourceDisclosureVi`);

      if (palaceId === 'tu_tuc') {
        assert.equal(pc.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.tu_tuc.text), true, `${unitId} verbatim J2:601 notice`);
        assert.equal(pc.relationNoticeVi.includes(J2_604_NOTICE.text), true, `${unitId} verbatim J2:604 notice`);
      } else if (palaceId === 'phu_mau') {
        assert.equal(pc.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.phu_mau.text), true, `${unitId} verbatim J2:818 notice`);
      }

      const wc = totalServedWords(pc);
      assert.ok(wc <= 599, `${unitId} served word count ${wc} must be <= 599`);

      const texts = servedTexts(pc);
      const joined = texts.join(' ');
      assert.equal(/\p{Script=Han}/u.test(joined), false, `${unitId} must have 0 raw Han`);
      assert.equal(/\b(?:Tuần|Triệt)\b/iu.test(joined), false, `${unitId} must have 0 unattested Tuần/Triệt`);
      for (const t of texts) {
        assert.equal(PRIVATE_PUBLIC_TEXT.test(t), false, `${unitId} PRIVATE_PUBLIC_TEXT`);
        assert.deepEqual(textRegressionReasons(t), [], `${unitId} textRegressionReasons`);
        assert.deepEqual(personalPredictionHits(t), [], `${unitId} personalPredictionHits`);
      }

      if (starId === 'thien_dieu') {
        assert.equal(/hành Thủy/iu.test(joined), false, `${unitId} must not claim unattested hành Thủy`);
      } else if (starId === 'hoa_cai') {
        assert.match(pc.paragraphs[0], /Hoa Cái[^.]{0,25}(?:thuộc hành Kim|hành Kim|thuộc Kim)/u, `${unitId} must explicitly bind Kim to Hoa Cái`);
      } else if (starId === 'phong_cao') {
        assert.match(pc.paragraphs[0], /Phong Cáo[^.]{0,25}(?:thuộc hành Thổ đới Thủy|mang hành Thổ đới Thủy|hành Thổ đới Thủy|thuộc Thổ đới Thủy)/u, `${unitId} must explicitly bind Thổ đới Thủy to Phong Cáo`);
      } else if (starId === 'thai_phu') {
        assert.match(pc.paragraphs[0], /Thai Phụ[^.]{0,25}(?:thuộc hành Kim đới Thổ|mang hành Kim đới Thổ|hành Kim đới Thổ|thuộc Kim đới Thổ)/u, `${unitId} must explicitly bind Kim đới Thổ to Thai Phụ`);
      } else if (starId === 'thien_tai') {
        assert.match(pc.paragraphs[0], /Thiên Tài[^.]{0,25}(?:thuộc hành Thổ|mang hành Thổ|hành Thổ|thuộc Thổ)/u, `${unitId} must explicitly bind Thổ to Thiên Tài`);
      }

      familyNorms.push({ palaceId, text: normalizeForComparison(pc.paragraphs.join(' ')) });
    }

    let maxDice = 0;
    for (let i = 0; i < familyNorms.length; i += 1) {
      for (let j = i + 1; j < familyNorms.length; j += 1) {
        const d = textSimilarity(familyNorms[i].text, familyNorms[j].text);
        if (d > maxDice) maxDice = d;
      }
    }
    assert.ok(maxDice <= 0.5, `${starId} max within-family Dice ${maxDice.toFixed(4)} must be <= 0.50`);
  }
});

test('3: strict V3 prose hygiene passes with 0 offenders and LEVEL_C cross-palace pairs >= 0.80 <= 3,132', () => {
  const result = evaluateV3ProseHygiene(RELEASE_DOC, { strict: true });
  assert.equal(result.ok, true);
  assert.equal(result.counts.offendingUnits, 0);
  assert.ok(
    result.metrics.crossPalaceSimilarity.strata.LEVEL_C.pairsAboveThreshold <= 3132,
    `LEVEL_C pairs>=0.80 (${result.metrics.crossPalaceSimilarity.strata.LEVEL_C.pairsAboveThreshold}) must be <= 3132`
  );
});
