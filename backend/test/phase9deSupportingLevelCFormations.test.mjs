// Phase 9D + 9E-04 (`anti1/p9de-supporting-levelc-formations`, PR #1179):
//   - Pillar 1 (P9E-04): +5 Scope-006/007 P3 formations (`ta_huu_dong_cung`, `am_loc`,
//     `minh_chau_xuat_hai`, `nguyet_lang_thien_mon`, `nhat_nguyet_tat_ach_menh` incl.
//     live `LUMINARY_KHONG_MENH` Tuần/Triệt fix), preserving `P3:formation:tai_loc_giap_ma:1` WITHHELD.
//   - Pillar 2 (P9D-01..04): +2 contract-clean pure-J2 supporting explicit units
//     (`P2:dia_kiep:menh:3` J2:502, `P2:loc_ton:tai_bach:2` J2:656 `mode: "adverse_only"`
//     zero-gap/zero-overlap complement of released `P2:loc_ton:tai_bach:1`).
//   - Pillar 3 (P9D-05): 28 `REVISIONS-81.json` + `V3-QA-1229..1256` Level-C clean-room upgrades
//     (8 major + 20 supporting), preserving `OD-SUP-KV-01`, `OD-INTERP-02`, and held-clause disclosures.
import { LIVE } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { readV3Text } from '../scripts/buildV3Release.mjs';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import {
  tokenOf,
  unitIdOf,
  validPublicContent,
  servedTexts,
  PRIVATE_PUBLIC_TEXT,
  PUBLIC_MARKUP_CONTROL,
  SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS,
} from '../src/knowledge/v3Release/v3Content.js';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { textRegressionReasons } from '../src/knowledge/stars/aiReleasePolicy.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { evaluateV3ProseHygiene } from '../../scripts/release/check-v3-prose-hygiene.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (p) => readV3Text(root, p);

const RELEASE_DOC = JSON.parse(read('backend/src/knowledge/v3Release/v3-release.v1.json'));
const LEDGER_DOC = JSON.parse(read('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'));
const REV81_DOC = JSON.parse(read('docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-81.json'));
const CANDIDATES_BY_ID = new Map(RELEASE_DOC.candidates.map((c) => [c.candidateId, c]));
const LEDGER_BY_ID = new Map(LEDGER_DOC.entries.map((e) => [e.starId, e]));

const LEAK_RE = /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

const hasUnitProse = (res, unitId) => {
  const cand = CANDIDATES_BY_ID.get(tokenOf(unitId));
  const p0 = cand?.publicContent?.paragraphs?.[0];
  return Boolean(p0 && (res.interpretations || []).some((item) => item.paragraphs?.[0] === p0));
};

const P9E4_CASES = Object.freeze([
  {
    unitId: 'P3:formation:ta_huu_dong_cung:1',
    starId: 'ta_phu',
    palaceId: 'menh',
    polarity: 'favourable',
    pos: { year: 1970, month: 5, day: 5, hour: 20, gender: 1, name: '' },
    neg: { year: 1970, month: 5, day: 5, hour: 22, gender: 1, name: '' },
  },
  {
    unitId: 'P3:formation:am_loc:1',
    starId: 'loc_ton',
    palaceId: 'menh',
    polarity: 'favourable',
    pos: { year: 1970, month: 2, day: 19, hour: 12, gender: 1, name: '' },
    neg: { year: 1970, month: 1, day: 5, hour: 12, gender: 1, name: '' },
  },
  {
    unitId: 'P3:formation:minh_chau_xuat_hai:1',
    starId: 'thai_am',
    palaceId: 'menh',
    polarity: 'favourable',
    pos: { year: 1970, month: 1, day: 16, hour: 2, gender: 1, name: '' },
    neg: { year: 1970, month: 1, day: 5, hour: 10, gender: 1, name: '' },
  },
  {
    unitId: 'P3:formation:nguyet_lang_thien_mon:1',
    starId: 'thai_am',
    palaceId: 'menh',
    polarity: 'favourable',
    pos: { year: 1970, month: 4, day: 5, hour: 8, gender: 1, name: '' },
    neg: { year: 1970, month: 4, day: 5, hour: 10, gender: 1, name: '' },
  },
  {
    unitId: 'P3:formation:nhat_nguyet_tat_ach_menh:1',
    starId: 'thai_duong',
    palaceId: 'menh',
    polarity: 'unfavourable',
    pos: { year: 1970, month: 4, day: 5, hour: 16, gender: 1, name: '' },
    neg: { year: 1970, month: 4, day: 5, hour: 18, gender: 1, name: '' },
  },
]);

test('1: V3 release counts (1840 registered = 1593 released + 247 withheld) and all 35 K3 approvals carry clean LF provenance reports', () => {
  assert.equal(RELEASE_DOC.candidates.length, LIVE.registered);
  assert.equal(RELEASE_DOC.candidates.filter((c) => c.publication === 'released').length, LIVE.released);
  assert.equal(RELEASE_DOC.candidates.filter((c) => c.publication === 'withheld').length, LIVE.withheld);
  assert.equal(LEDGER_DOC.entries.length, LIVE.registered);
  assert.equal(defaultV3Release.releasedCount(), LIVE.released);

  // Honestly withheld P2:loc_ton:dien_trach:1 stays WITHHELD
  const heldToken = tokenOf('P2:loc_ton:dien_trach:1');
  assert.equal(CANDIDATES_BY_ID.get(heldToken)?.publication, 'withheld');

  const rev81UnitIds = REV81_DOC.revisions.map((r) => unitIdOf(r.starId));
  assert.equal(rev81UnitIds.length, 28);
  const all35 = [
    ...P9E4_CASES.map((c) => c.unitId),
    ...SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS,
    ...rev81UnitIds,
  ];
  assert.equal(new Set(all35).size, 35);

  const reviewsDir = path.join(root, 'docs/knowledge/releases/v3-interpretation-units/ai-reviews');
  for (const unitId of all35) {
    const tok = tokenOf(unitId);
    const cand = CANDIDATES_BY_ID.get(tok);
    const ldg = LEDGER_BY_ID.get(tok);
    assert.ok(cand && ldg, `missing candidate or ledger entry for ${unitId}`);
    assert.equal(cand.publication, 'released', `${unitId} must be RELEASED`);
    assert.equal(validPublicContent(cand.publicContent), true, `${unitId} invalid publicContent`);
    assert.deepEqual(textRegressionReasons(servedTexts(cand.publicContent)), [], `${unitId} textRegressionReasons`);
    assert.deepEqual(personalPredictionHits(servedTexts(cand.publicContent).join('\n')), [], `${unitId} personalPredictionHits`);
    for (const s of servedTexts(cand.publicContent)) {
      assert.equal(PRIVATE_PUBLIC_TEXT.test(s), false, `${unitId} leaked private token`);
      assert.equal(PUBLIC_MARKUP_CONTROL.test(s), false, `${unitId} markup/control char`);
      assert.equal(/[\u4e00-\u9fff]/.test(s), false, `${unitId} leaked raw Han`);
    }
    const reviewFile = path.join(reviewsDir, `${tok}-${cand.contentDigest.slice(0, 12)}.json`);
    assert.ok(fs.existsSync(reviewFile), `missing review report for ${unitId}`);
    const raw = fs.readFileSync(reviewFile, 'utf8');
    assert.equal(raw.includes('\r\n'), false, `CRLF in ${reviewFile}`);
    assert.equal(LEAK_RE.test(raw), false, `local path leak in ${reviewFile}`);
    const rep = JSON.parse(raw);
    assert.equal(rep.decision, 'approved');
    assert.equal(rep.profileId, 'carbon-high-editorial');
    assert.equal(rep.model, 'gemini-4-carbon-high');
    assert.equal(rep.reviewedDigest, cand.contentDigest);
  }
});

test('2: P9E-04 all 5 new Scope-006/007 P3 formations serve cleanly on positive real ENGINE_CAST witnesses and do not fire on negatives', () => {
  for (const c of P9E4_CASES) {
    const posRes = defaultV3Release.interpret(c.pos, { starId: c.starId, palaceId: c.palaceId });
    assert.equal(hasUnitProse(posRes, c.unitId), true, `${c.unitId} must serve on positive witness`);
    const item = posRes.interpretations.find(
      (x) => x.paragraphs?.[0] === CANDIDATES_BY_ID.get(tokenOf(c.unitId)).publicContent.paragraphs[0],
    );
    assert.equal(item.polarity, c.polarity, `${c.unitId} polarity`);

    const negRes = defaultV3Release.interpret(c.neg, { starId: c.starId, palaceId: c.palaceId });
    assert.equal(hasUnitProse(negRes, c.unitId), false, `${c.unitId} must not serve on negative witness`);
  }

  // Regression guards for LUMINARY_KHONG_MENH Tuần/Triệt fix (F3):
  // (a) Tuần-only at Mệnh (no Địa Không, no Thiên Không) -> fires nhat_nguyet_tat_ach_menh:1
  const tuanOnlyInp = { year: 1984, month: 3, day: 13, hour: 8, gender: 1, name: '' };
  const menhTuan = castLocalChart(tuanOnlyInp).normalizedChart.palaces.find((p) => p.functionId === 'menh');
  assert.equal(menhTuan.isTuan, true);
  assert.equal(menhTuan.stars.some((s) => s.starId === 'dia_khong' || s.starId === 'thien_khong'), false);
  const tuanLum = menhTuan.stars.find((s) => s.starId === 'thai_duong' || s.starId === 'thai_am').starId;
  assert.equal(hasUnitProse(defaultV3Release.interpret(tuanOnlyInp, { starId: tuanLum, palaceId: 'menh' }), 'P3:formation:nhat_nguyet_tat_ach_menh:1'), true);

  // (b) Triệt-only at Mệnh (no Địa Không, no Thiên Không) -> fires nhat_nguyet_tat_ach_menh:1
  const trietOnlyInp = { year: 1984, month: 5, day: 1, hour: 18, gender: 1, name: '' };
  const menhTriet = castLocalChart(trietOnlyInp).normalizedChart.palaces.find((p) => p.functionId === 'menh');
  assert.equal(menhTriet.isTriet, true);
  assert.equal(menhTriet.stars.some((s) => s.starId === 'dia_khong' || s.starId === 'thien_khong'), false);
  const trietLum = menhTriet.stars.find((s) => s.starId === 'thai_duong' || s.starId === 'thai_am').starId;
  assert.equal(hasUnitProse(defaultV3Release.interpret(trietOnlyInp, { starId: trietLum, palaceId: 'menh' }), 'P3:formation:nhat_nguyet_tat_ach_menh:1'), true);

  // (c) Địa Không at Mệnh -> fires nhat_nguyet_tat_ach_menh:1
  const dkMenhInp = { year: 1984, month: 11, day: 1, hour: 22, gender: 1, name: '' };
  const menhDk = castLocalChart(dkMenhInp).normalizedChart.palaces.find((p) => p.functionId === 'menh');
  assert.equal(menhDk.stars.some((s) => s.starId === 'dia_khong'), true);
  const dkLum = menhDk.stars.find((s) => s.starId === 'thai_duong' || s.starId === 'thai_am').starId;
  assert.equal(hasUnitProse(defaultV3Release.interpret(dkMenhInp, { starId: dkLum, palaceId: 'menh' }), 'P3:formation:nhat_nguyet_tat_ach_menh:1'), true);

  // (d) Thiên Không-only at Mệnh (no Tuần, no Triệt, no Địa Không) -> MUST NOT fire
  const tkOnlyInp = { year: 1984, month: 3, day: 9, hour: 4, gender: 1, name: '' };
  const menhTk = castLocalChart(tkOnlyInp).normalizedChart.palaces.find((p) => p.functionId === 'menh');
  assert.equal(menhTk.isTuan, false);
  assert.equal(menhTk.isTriet, false);
  assert.equal(menhTk.stars.some((s) => s.starId === 'dia_khong'), false);
  assert.equal(menhTk.stars.some((s) => s.starId === 'thien_khong'), true);
  const tkLum = menhTk.stars.find((s) => s.starId === 'thai_duong' || s.starId === 'thai_am').starId;
  assert.equal(hasUnitProse(defaultV3Release.interpret(tkOnlyInp, { starId: tkLum, palaceId: 'menh' }), 'P3:formation:nhat_nguyet_tat_ach_menh:1'), false);

  // (e) Tật Ách-only match (sibling nhat_nguyet_tat_ach:1 applies at Tật Ách, Mệnh does not) -> MUST NOT fire Mệnh branch
  const taOnlyInp = { year: 1985, month: 2, day: 1, hour: 22, gender: 1, name: '' };
  for (const sId of ['thai_duong', 'thai_am']) {
    assert.equal(hasUnitProse(defaultV3Release.interpret(taOnlyInp, { starId: sId, palaceId: 'menh' }), 'P3:formation:nhat_nguyet_tat_ach_menh:1'), false);
  }
});

test('3: P9D supporting explicit units (P2:dia_kiep:menh:3 + P2:loc_ton:tai_bach:2) serve cleanly and :2 is an exact zero-gap/zero-overlap complement of :1', () => {
  // P2:dia_kiep:menh:3 positive & negative controls
  const dkPos = defaultV3Release.interpret(
    { year: 1970, month: 7, day: 5, hour: 20, gender: 1, name: '' },
    { starId: 'dia_kiep', palaceId: 'menh' },
  );
  assert.equal(hasUnitProse(dkPos, 'P2:dia_kiep:menh:3'), true, 'P2:dia_kiep:menh:3 must serve on positive witness');
  const dkNeg = defaultV3Release.interpret(
    { year: 1970, month: 1, day: 12, hour: 2, gender: 1, name: '' },
    { starId: 'dia_kiep', palaceId: 'menh' },
  );
  assert.equal(hasUnitProse(dkNeg, 'P2:dia_kiep:menh:3'), false, 'P2:dia_kiep:menh:3 must not serve on negative witness');

  // P2:loc_ton:tai_bach:2 exact 3-valued complement parity with released P2:loc_ton:tai_bach:1 across real cast charts
  let both = 0;
  let only1 = 0;
  let only2 = 0;
  let neitherNotEval = 0;
  let neitherNoApp = 0;
  let checked = 0;

  for (let y = 1984; y <= 1991; y++) {
    for (let m = 1; m <= 12; m += 2) {
      for (let d = 5; d <= 25; d += 10) {
        for (let h = 0; h < 24; h += 4) {
          const inp = { year: y, month: m, day: d, hour: h, gender: 1, name: '' };
          const nc = castLocalChart(inp).normalizedChart;
          const tb = nc.palaces.find((p) => p.functionId === 'tai_bach');
          if (!tb.stars.some((s) => s.starId === 'loc_ton')) continue;
          checked += 1;
          const res = defaultV3Release.interpret(inp, { starId: 'loc_ton', palaceId: 'tai_bach' });
          const has1 = hasUnitProse(res, 'P2:loc_ton:tai_bach:1');
          const has2 = hasUnitProse(res, 'P2:loc_ton:tai_bach:2');
          if (has1 && has2) both += 1;
          else if (has1) only1 += 1;
          else if (has2) only2 += 1;
          else if (res.availability === 'not_evaluable') neitherNotEval += 1;
          else neitherNoApp += 1;
        }
      }
    }
  }

  assert.ok(checked >= 40, `expected >= 40 loc_ton@tai_bach real charts, checked ${checked}`);
  assert.equal(both, 0, 'P2:loc_ton:tai_bach:1 and :2 must NEVER co-fire (0 overlap)');
  assert.equal(neitherNoApp, 0, 'P2:loc_ton:tai_bach:1 and :2 must have 0 determinate gap');
  assert.ok(only1 > 0 && only2 > 0 && neitherNotEval > 0, `expected all 3 partition regimes (only1=${only1}, only2=${only2}, unres=${neitherNotEval})`);

  // Opposite-palace unanimous Hóa Kỵ (1987-11-15 h=0 Đinh Mão, Cự Môn Hóa Kỵ in Phúc Đức) -> :1 serves, :2 DOES_NOT_APPLY
  const oppHk = defaultV3Release.interpret(
    { year: 1987, month: 11, day: 15, hour: 0, gender: 1, name: '' },
    { starId: 'loc_ton', palaceId: 'tai_bach' },
  );
  assert.equal(hasUnitProse(oppHk, 'P2:loc_ton:tai_bach:1'), true);
  assert.equal(hasUnitProse(oppHk, 'P2:loc_ton:tai_bach:2'), false);
});

test('4: P9D-05 REVISIONS-81 (28 Level-C units) preserves OD-SUP-KV-01, held-clause disclosures, and strict prose hygiene (0 offenders)', () => {
  // Khôi-Việt joint-heading preservation across all 12 revised Khôi/Việt cards
  const kvIds = REV81_DOC.revisions
    .map((r) => unitIdOf(r.starId))
    .filter((id) => id.startsWith('P2:thien_khoi:') || id.startsWith('P2:thien_viet:'));
  assert.equal(kvIds.length, 12);
  for (const id of kvIds) {
    const joined = servedTexts(CANDIDATES_BY_ID.get(tokenOf(id)).publicContent).join(' ');
    assert.ok(joined.includes('Khôi') && joined.includes('Việt'), `${id} must preserve joint Khôi Việt attribution`);
    assert.equal(/ngọc đường|dương quý nhân|âm quý nhân/i.test(joined), false, `${id} must not introduce external glosses`);
  }

  // Truthful held-clause disclosures on remediated supporting Level-C cards
  const hbText = servedTexts(CANDIDATES_BY_ID.get(tokenOf('P2:huu_bat:quan_loc:1')).publicContent).join(' ');
  assert.ok(hbText.includes('Tả, Hữu'), 'P2:huu_bat:quan_loc:1 must preserve Tả, Hữu pair subject');
  assert.ok(hbText.includes('trong cùng sách đời Thanh'), 'P2:huu_bat:quan_loc:1 must attribute intra-Qing divergence accurately');

  const tmText = servedTexts(CANDIDATES_BY_ID.get(tokenOf('P2:thien_ma:phu_the:1')).publicContent).join(' ');
  assert.ok(tmText.includes('Hóa Lộc') && tmText.includes('Lộc Tồn'), 'P2:thien_ma:phu_the:1 must disclose Lộc ambiguity');

  const hygiene = evaluateV3ProseHygiene(RELEASE_DOC);
  assert.equal(hygiene.ok, true);
  assert.equal(hygiene.counts.released, LIVE.released);
  assert.equal(hygiene.offenders.length, 0);
  assert.equal(hygiene.metrics.disclosureToBodyRatio.strata.SUP_EXP.count, LIVE.supExp);
  assert.equal(hygiene.metrics.disclosureToBodyRatio.strata.FORMATION.count, LIVE.releasedFormations);
});
