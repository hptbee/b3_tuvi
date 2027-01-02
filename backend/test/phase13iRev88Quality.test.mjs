// Phase 13I-3 REVISIONS-88 (60 units: V3-QA-1563..1622): clean-room Tier-C Level-C upgrades
// (tam_thai, bat_toa, an_quang, thien_quy, quoc_an x 12 palaces).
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
const REV88_DOC = readJson('docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-88.json');
const CANDIDATES_BY_ID = new Map(RELEASE_DOC.candidates.map((c) => [c.candidateId, c]));
const LEDGER_BY_ID = new Map(LEDGER_DOC.entries.map((e) => [e.starId, e]));

const CANONICAL_SOURCE_DISCLOSURE = 'Suy dẫn có kiểm soát từ hồ sơ sao đã công bố; giữ đủ thuận nghịch; bản chép chưa đối chiếu bản khắc gốc.';
const countWords = (text) => (typeof text === 'string' && text.trim() ? text.trim().split(/\s+/u).length : 0);
const totalServedWords = (pc) => servedTexts(pc).reduce((sum, s) => sum + countWords(s), 0);

test('1: REVISIONS-88 canonical inventory (60 revisions, exact V3-QA-1563..1622) and live release counts (1840/1593/247)', () => {
  assert.equal(REV88_DOC.revisions.length, 60);
  const expectedFindingIds = Array.from({ length: 60 }, (_, i) => `V3-QA-${1563 + i}`);
  const actualFindingIds = REV88_DOC.revisions.map((r) => r.motivatedBy?.findingId);
  assert.deepEqual(actualFindingIds, expectedFindingIds);

  assert.equal(RELEASE_DOC.candidates.length, LIVE.registered);
  const released = RELEASE_DOC.candidates.filter((c) => c.publication === 'released');
  const withheld = RELEASE_DOC.candidates.filter((c) => c.publication === 'withheld');
  assert.equal(released.length, LIVE.released);
  assert.equal(withheld.length, LIVE.withheld);
  for (const c of withheld) {
    assert.equal(Object.hasOwn(c, 'publicContent'), false, `withheld ${c.candidateId} must carry no publicContent`);
  }

  for (const rev of REV88_DOC.revisions) {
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

test('2: all 60 Tier-C Level-C cards (tam_thai, bat_toa, an_quang, thien_quy, quoc_an) meet clean-room, element, polarity, verbatim notice, word-count, and Dice <= 0.50 gates', () => {
  const families = ['tam_thai', 'bat_toa', 'an_quang', 'thien_quy', 'quoc_an'];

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
      assert.equal(/Tân Biên/iu.test(joined), false, `${unitId} must have 0 Tân Biên mentions`);
      for (const t of texts) {
        assert.equal(PRIVATE_PUBLIC_TEXT.test(t), false, `${unitId} PRIVATE_PUBLIC_TEXT`);
        assert.deepEqual(textRegressionReasons(t), [], `${unitId} textRegressionReasons`);
        assert.deepEqual(personalPredictionHits(t), [], `${unitId} personalPredictionHits`);
      }

      if (starId === 'tam_thai') {
        assert.equal(/\b(?:Tuần|Triệt)\b/iu.test(joined), false, `${unitId} must have 0 unattested Tuần/Triệt`);
        assert.match(pc.paragraphs[0], /Tam Thai/u, `${unitId} must name Tam Thai`);
        assert.match(pc.paragraphs[0], /Tam Thai[^.]{0,50}(?:thuộc hành Thủy|mang hành Thủy|hành Thủy|thuộc Thủy|Thủy)/u, `${unitId} must bind Thủy to Tam Thai`);
      } else if (starId === 'bat_toa') {
        assert.equal(/\b(?:Tuần|Triệt)\b/iu.test(joined), false, `${unitId} must have 0 unattested Tuần/Triệt`);
        assert.match(pc.paragraphs[0], /Bát Tọa/u, `${unitId} must name Bát Tọa`);
        assert.match(pc.paragraphs[0], /Bát Tọa[^.]{0,50}(?:thuộc hành Mộc|mang hành Mộc|hành Mộc|thuộc Mộc|Mộc)/u, `${unitId} must bind Mộc to Bát Tọa`);
      } else if (starId === 'an_quang') {
        assert.equal(/\b(?:Tuần|Triệt)\b/iu.test(joined), false, `${unitId} must have 0 unattested Tuần/Triệt`);
        assert.match(pc.paragraphs[0], /Ân Quang/u, `${unitId} must name Ân Quang`);
        assert.match(pc.paragraphs[0], /Ân Quang[^.]{0,50}(?:thuộc hành Mộc|mang hành Mộc|hành Mộc|thuộc Mộc|Mộc)/u, `${unitId} must bind Mộc to Ân Quang`);
      } else if (starId === 'thien_quy') {
        assert.equal(/\b(?:Tuần|Triệt)\b/iu.test(joined), false, `${unitId} must have 0 unattested Tuần/Triệt`);
        assert.equal(pc.attributionVi.includes('Toàn Thư'), false, `${unitId} must not cite Toàn Thư in attributionVi`);
        assert.match(pc.paragraphs[0], /Thiên Quý/u, `${unitId} must name Thiên Quý`);
        assert.match(pc.paragraphs[0], /Thiên Quý[^.]{0,50}(?:thuộc hành Thổ|mang hành Thổ|hành Thổ|thuộc Thổ|Thổ)/u, `${unitId} must bind Thổ to Thiên Quý`);
      } else if (starId === 'quoc_an') {
        assert.match(pc.paragraphs[0], /Quốc Ấn/u, `${unitId} must name Quốc Ấn`);
        assert.match(pc.paragraphs[0], /(?:thuộc hành Thổ|mang hành Thổ|hành Thổ|thuộc Thổ)/u, `${unitId} must bind Thổ to Quốc Ấn`);
        assert.equal(/(?:hành|thuộc)\s+(?:Kim|Mộc|Thủy|Hỏa)/iu.test(pc.paragraphs[0]), false, `${unitId} must not misattribute another element`);
        assert.match(joined, /\bTuần\b/u, `${unitId} must preserve attested Tuần polarity`);
        assert.match(joined, /\bTriệt\b/u, `${unitId} must preserve attested Triệt polarity`);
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

test('3: strict V3 prose hygiene passes with 0 offenders and LEVEL_C cross-palace pairs >= 0.80 <= 2,142', () => {
  const result = evaluateV3ProseHygiene(RELEASE_DOC, { strict: true });
  assert.equal(result.ok, true);
  assert.equal(result.counts.offendingUnits, 0);
  assert.ok(
    result.metrics.crossPalaceSimilarity.strata.LEVEL_C.pairsAboveThreshold <= 2142,
    `LEVEL_C pairs>=0.80 (${result.metrics.crossPalaceSimilarity.strata.LEVEL_C.pairsAboveThreshold}) must be <= 2142`
  );
});
