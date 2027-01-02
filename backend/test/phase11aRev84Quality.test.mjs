// Phase 11A REVISIONS-84 (51 units: V3-QA-1332..1382): 3 Phase 10H blind A/B polish fixes
// + 48 clean-room Tier-C Level-C upgrades (bach_ho, tang_mon, co_than, qua_tu x 12 palaces).
import { LIVE } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import {
  tokenOf,
  unitIdOf,
  servedTexts,
  validPublicContent,
  rightsWordingIn,
  PRIVATE_PUBLIC_TEXT
} from '../src/knowledge/v3Release/v3Content.js';
import { sectionNoticeProblem, j2_604NoticeProblem } from '../src/knowledge/v3Release/sectionScopeNotices.js';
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
const REV84_DOC = readJson('docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-84.json');
const CANDIDATES_BY_ID = new Map(RELEASE_DOC.candidates.map((c) => [c.candidateId, c]));
const LEDGER_BY_ID = new Map(LEDGER_DOC.entries.map((e) => [e.starId, e]));

const countWords = (text) => (typeof text === 'string' && text.trim() ? text.trim().split(/\s+/u).length : 0);
const totalServedWords = (pc) => servedTexts(pc).reduce((sum, s) => sum + countWords(s), 0);

test('1: REVISIONS-84 canonical inventory (51 revisions, V3-QA-1332..1382) and live release counts (1840/1593/247)', () => {
  assert.equal(REV84_DOC.revisions.length, 51);
  assert.equal(RELEASE_DOC.candidates.length, LIVE.registered);
  const released = RELEASE_DOC.candidates.filter((c) => c.publication === 'released');
  const withheld = RELEASE_DOC.candidates.filter((c) => c.publication === 'withheld');
  assert.equal(released.length, LIVE.released);
  assert.equal(withheld.length, LIVE.withheld);
  for (const c of withheld) {
    assert.equal(Object.hasOwn(c, 'publicContent'), false, `withheld ${c.candidateId} must carry no publicContent`);
  }

  for (const rev of REV84_DOC.revisions) {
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

test('2: all 3 Phase 10H blind A/B polish fixes are live and clean', () => {
  const hb = CANDIDATES_BY_ID.get(tokenOf('P2:huu_bat:phuc_duc:1'));
  assert.equal(hb.publication, 'released');
  assert.equal(
    hb.publicContent.cautionVi.includes('Sách gốc không liệt kê tên các sao cát tinh trong vế thêm cát tinh một đời ít lo nên vế đó chưa xác định được trên lá số.'),
    false,
    'stale cautionVi sentence 1 must be replaced'
  );
  assert.match(hb.publicContent.cautionVi, /sáu cát tinh phụ/iu);
  assert.match(hb.publicContent.cautionVi, /nhóm sao cát mở rộng/iu);
  assert.match(hb.publicContent.cautionVi, /cung đối diện/iu);

  const tm = CANDIDATES_BY_ID.get(tokenOf('P2:thien_ma:huynh_de:1'));
  assert.equal(tm.publication, 'released');
  assert.equal(tm.publicContent.paragraphs[1].includes('công khai rõ sự phân biệt giữa Lộc Tồn và Hóa Lộc'), false);
  assert.match(tm.publicContent.paragraphs[1], /cần lưu ý chữ Lộc trong một số câu cổ còn bỏ ngỏ giữa Lộc Tồn với Hóa Lộc/u);

  const dv = CANDIDATES_BY_ID.get(tokenOf('P2:dia_vong:tai_bach:1'));
  assert.equal(dv.publication, 'released');
  assert.match(dv.publicContent.paragraphs[0], /hiểm ác/u);
  assert.match(dv.publicContent.paragraphs[0], /biểu tượng bắt bớ, giam cầm/u);
  assert.match(dv.publicContent.paragraphs[1], /Tài Bạch/u);
  assert.equal(/\b(?:Tuần|Triệt)\b/iu.test(servedTexts(dv.publicContent).join(' ')), false);
});

test('3: all 48 Tier-C Level-C cards (bach_ho, tang_mon, co_than, qua_tu) meet clean-room, element, word-count, and Dice < 0.50 gates', () => {
  const families = ['bach_ho', 'tang_mon', 'co_than', 'qua_tu'];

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

      // Unambiguous element attribution on joint Tang Môn – Bạch Hổ cards
      if (starId === 'bach_ho') {
        assert.match(pc.paragraphs[0], /Bạch Hổ[^.]{0,20}(?:hành Kim|thuộc hành Kim|thuộc Kim)/u, `${unitId} must explicitly bind Kim to Bạch Hổ`);
      } else if (starId === 'tang_mon') {
        assert.match(pc.paragraphs[0], /Tang Môn[^.]{0,20}(?:hành Mộc|thuộc hành Mộc|thuộc Mộc)/u, `${unitId} must explicitly bind Mộc to Tang Môn`);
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
    assert.ok(maxDice < 0.5, `${starId} max within-family Dice ${maxDice.toFixed(4)} must be < 0.50`);
  }
});

test('4: strict V3 prose hygiene passes with 0 offenders and LEVEL_C cross-palace pairs >= 0.80 <= 3,462', () => {
  const result = evaluateV3ProseHygiene(RELEASE_DOC, { strict: true });
  assert.equal(result.ok, true);
  assert.equal(result.counts.offendingUnits, 0);
  assert.ok(
    result.metrics.crossPalaceSimilarity.strata.LEVEL_C.pairsAboveThreshold <= 3462,
    `LEVEL_C pairs>=0.80 (${result.metrics.crossPalaceSimilarity.strata.LEVEL_C.pairsAboveThreshold}) must be <= 3462`
  );
});
