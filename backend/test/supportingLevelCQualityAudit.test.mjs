// Full-839 deterministic Level-C supporting-star QA audit regression test.
// Verifies all 839 SUPPORTING_LEVEL_C_DERIVED units in the effective V3 packet against tuviRules.mjs,
// supporting-general-basis-79.txt, OD-H5-SCOPE-01, P2-J2-604, MDC-LEVELC/1 clean-room rules, and zero leakage.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { V3_LIBRARY, readV3Inputs } from '../scripts/buildV3Release.mjs';
import {
  V3_LEVELC_POLARITY_CORRECTIONS,
  servedTexts,
  validPublicContent,
  rightsWordingIn,
} from '../src/knowledge/v3Release/v3Content.js';
import { v3Base } from '../src/knowledge/v3Release/v3Policy.js';
import { sectionNoticeProblem, j2_604NoticeProblem } from '../src/knowledge/v3Release/sectionScopeNotices.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const inputs = readV3Inputs(V3_LIBRARY, root);
const packet = JSON.parse(inputs.packet);
const levelCRecords = packet.records.filter(r => r.definition?.lineage?.unit?.source === 'SUPPORTING_LEVEL_C_DERIVED');
const byStar = new Map();
for (const r of levelCRecords) {
  const s = r.definition.anchors.hostStarId;
  if (!byStar.has(s)) byStar.set(s, []);
  byStar.get(s).push(r);
}

const CHI_NAMES = [null, 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const findStarPos = (boxes, starName) => {
  for (let i = 1; i <= 12; i += 1) {
    if (boxes[i].goodStars.includes(starName) || boxes[i].badStars.includes(starName)) return i;
  }
  return null;
};

const basisPath = path.join(root, 'docs/knowledge/research/v3-p2-supporting-levelc-general-basis/supporting-general-basis-79.txt');
const basisByStar = new Map(
  fs.readFileSync(basisPath, 'utf8')
    .replaceAll('\r\n', '\n')
    .split('\n')
    .filter(Boolean)
    .map(line => {
      const obj = JSON.parse(line);
      return [obj.starId, obj];
    })
);

test('all 839 Level-C units derive cleanly and pass v3Base, OD-H5-SCOPE-01, P2-J2-604, zero Han, zero rights, and zero temporal leakage', () => {
  assert.equal(inputs.revisionProblem, null, 'effective V3 revision chain applies without error');
  assert.equal(inputs.derivation.problem, null, 'all 839 Level-C candidates pass verifySupportingLevelCCandidate via deriveV3Packet');
  assert.equal(levelCRecords.length, 839, 'all 839 Level-C supporting-star units are present');

  const hanRe = /\p{Script=Han}/u;
  const temporalMentionRe = /(?:lưu niên|đại hạn|tiểu hạn|nguyệt hạn)/iu;
  const temporalBoundaryClauseRe = /(?:không|chưa|tách biệt|ngoài|độc lập|tuyệt đối không|không tự động|tên mục trong sách)[^.!?\n]*(?:lưu niên|đại hạn|tiểu hạn|nguyệt hạn)|(?:lưu niên|đại hạn|tiểu hạn|nguyệt hạn)[^.!?\n]*(?:không được|không áp|không dùng|không thuộc|không trộn|không mở rộng|không phải|thuộc tầng vận hạn riêng|tách biệt)|(?:tiêu đề mục sách ghi là|mục)\s+Lưu Niên Văn Tinh/iu;

  for (const r of levelCRecords) {
    const uid = r.definition.unitId;
    assert.equal(v3Base.recordProblem(r), null, `${uid} passes v3Base.recordProblem`);
    assert.equal(validPublicContent(r.publicContent, uid), true, `${uid} passes validPublicContent`);
    assert.equal(sectionNoticeProblem(r.publicContent), null, `${uid} passes OD-H5-SCOPE-01`);
    assert.equal(j2_604NoticeProblem(r), null, `${uid} passes P2-J2-604`);
    assert.equal(rightsWordingIn(r.publicContent), false, `${uid} contains no rights wording`);

    for (const text of servedTexts(r.publicContent)) {
      assert.equal(hanRe.test(text), false, `${uid} contains no Han characters`);
      assert.equal(text.includes('\r'), false, `${uid} contains no CR bytes`);
      if (temporalMentionRe.test(text)) {
        const sentences = text.split(/(?<=[.!?])\s+/u);
        for (const s of sentences) {
          if (temporalMentionRe.test(s)) {
            assert.ok(temporalBoundaryClauseRe.test(s), `${uid} temporal mention must be an explicit exclusion/boundary disclaimer: ${s}`);
          }
        }
      }
    }
  }
});

test('duong_phu branch set in all 12 conditionVi matches tuviRules.mjs empirically (Sửu, Dần, Thìn, Tỵ, Mùi, Thân, Tuất, Hợi)', () => {
  const observedPos = new Set();
  for (let can = 0; can < 10; can += 1) {
    const chart = calculateTuVi(can, 1, 15, 6, 6, 1);
    const pos = findStarPos(chart.boxes, 'Đường Phù');
    assert.ok(pos !== null, `Đường Phù placed for canYearIndex=${can}`);
    observedPos.add(pos);
  }
  const empiricalBranches = [...observedPos].sort((a, b) => a - b).map(i => CHI_NAMES[i]);
  assert.deepEqual(empiricalBranches, ['Sửu', 'Dần', 'Thìn', 'Tỵ', 'Mùi', 'Thân', 'Tuất', 'Hợi']);

  const duongPhu = byStar.get('duong_phu') ?? [];
  assert.equal(duongPhu.length, 12);
  for (const r of duongPhu) {
    assert.ok(
      r.publicContent.conditionVi.includes('Sửu, Dần, Thìn, Tỵ, Mùi, Thân, Tuất, Hợi'),
      `${r.definition.unitId} conditionVi must list empirical 8 branches`
    );
    assert.equal(
      r.publicContent.conditionVi.includes('Tý, Dần, Mão, Tỵ, Ngọ, Thân, Dậu, Hợi'),
      false,
      `${r.definition.unitId} conditionVi must not list Lộc Tồn's 8 branches`
    );
  }
});

test('zero false J2:120 or J2:162 citations across all 839 Level-C units', () => {
  const falseCitationRe = /(?:quyển 2[^.;]*120|dòng 120|quyển 2[^.;]*162|dòng 162)/iu;
  for (const r of levelCRecords) {
    for (const text of servedTexts(r.publicContent)) {
      assert.equal(falseCitationRe.test(text), false, `${r.definition.unitId} must not contain false J2:120/J2:162 citation: ${text}`);
    }
  }
  for (const star of ['long_tri', 'phuong_cac']) {
    const list = byStar.get(star) ?? [];
    assert.equal(list.length, 12);
    for (const r of list) {
      assert.ok(r.publicContent.attributionVi.includes('Toàn Tập quyển 3'), `${r.definition.unitId} attributionVi cites Toàn Tập quyển 3`);
    }
  }
  for (const star of ['tau_thu', 'truc_phu']) {
    const list = byStar.get(star) ?? [];
    assert.equal(list.length, 12);
    for (const r of list) {
      assert.ok(r.publicContent.paragraphs[2].includes('Toàn Thư quyển 3'), `${r.definition.unitId} paragraphs[2] cites Toàn Thư quyển 3 for Phi thiên tam sát`);
      if (star === 'tau_thu') {
        assert.ok(r.publicContent.attributionVi.includes('dòng 105'), `${r.definition.unitId} preserves verified J2:105 citation`);
      }
    }
  }
  // Also guard against inherited false Toàn Thư quyển 2 placement citations on giai_than (10) & thien_quy (12).
  for (const [star, expectedCount, expectedSection, expectTanBien] of [
    ['giai_than', 10, 'Thiên Giải – Địa Giải – Giải Thần', true],
    ['thien_quy', 12, 'Ân Quang – Thiên Quý', false],
  ]) {
    const list = byStar.get(star) ?? [];
    assert.equal(list.length, expectedCount);
    for (const r of list) {
      assert.equal(/Toàn Thư\s+quyển\s*2/iu.test(r.publicContent.sourceExplanationVi), false, `${r.definition.unitId} sourceExplanationVi must not cite Toàn Thư quyển 2`);
      assert.equal(/Toàn Thư\s+quyển\s*2/iu.test(r.publicContent.attributionVi), false, `${r.definition.unitId} attributionVi must not cite Toàn Thư quyển 2`);
      if (expectTanBien) {
        assert.ok(r.publicContent.attributionVi.includes(`Tử Vi Đẩu Số Tân Biên, mục ${expectedSection}`), `${r.definition.unitId} attributionVi cites Tân Biên ${expectedSection}`);
      } else {
        assert.equal(r.publicContent.attributionVi.includes('Toàn Thư'), false, `${r.definition.unitId} attributionVi must not cite Toàn Thư`);
        assert.ok(r.publicContent.attributionVi.includes(expectedSection), `${r.definition.unitId} attributionVi cites ${expectedSection}`);
      }
    }
  }
});

test('zero clean-room whitelist drift (Thập Bát Phi Tinh absent on thien_phuc, thien_quy, and all 839 units)', () => {
  const driftRe = /Thập Bát Phi Tinh/iu;
  for (const r of levelCRecords) {
    for (const text of servedTexts(r.publicContent)) {
      assert.equal(driftRe.test(text), false, `${r.definition.unitId} must not contain out-of-basis Thập Bát Phi Tinh`);
    }
  }
  assert.equal((byStar.get('thien_phuc') ?? []).length, 12);
  assert.equal((byStar.get('thien_quy') ?? []).length, 12);
});

test('clockwise offsets on thien_khong, thieu_duong, and truc_phu match tuviRules.mjs unambiguously', () => {
  const fixChi = x => { const r = x % 12; return r <= 0 ? r + 12 : r; };
  for (let chi = 1; chi <= 12; chi += 1) {
    const chart = calculateTuVi(0, chi, 15, 6, 6, 1);
    const thaiTue = findStarPos(chart.boxes, 'Thái Tuế');
    assert.equal(thaiTue, chi);
    assert.equal(findStarPos(chart.boxes, 'Thiên Không'), fixChi(thaiTue + 1), `Thiên Không = Thái Tuế + 1 at chi=${chi}`);
    assert.equal(findStarPos(chart.boxes, 'Thiếu Dương'), fixChi(thaiTue + 1), `Thiếu Dương = Thái Tuế + 1 at chi=${chi}`);
    assert.equal(findStarPos(chart.boxes, 'Trực Phù'), fixChi(thaiTue - 1), `Trực Phù = Thái Tuế - 1 at chi=${chi}`);
  }

  const thienKhong = byStar.get('thien_khong') ?? [];
  assert.equal(thienKhong.length, 11);
  for (const r of thienKhong) {
    assert.ok(r.publicContent.conditionVi.includes('Thái Tuế +1 cung theo chiều thuận'), `${r.definition.unitId} states Thái Tuế +1 cung theo chiều thuận`);
    for (const text of servedTexts(r.publicContent)) {
      assert.equal(/(?:đứng ngay trước|đứng liền trước|đứng trước)[^.;]*Thái Tuế/iu.test(text), false, `${r.definition.unitId} has no contradictory "trước Thái Tuế" phrasing`);
    }
  }

  const thieuDuong = byStar.get('thieu_duong') ?? [];
  assert.equal(thieuDuong.length, 12);
  for (const r of thieuDuong) {
    assert.ok(r.publicContent.conditionVi.includes('Thái Tuế +1 cung theo chiều thuận'), `${r.definition.unitId} states Thái Tuế +1 cung theo chiều thuận`);
  }

  const trucPhu = byStar.get('truc_phu') ?? [];
  assert.equal(trucPhu.length, 12);
  for (const r of trucPhu) {
    assert.ok(r.publicContent.conditionVi.includes('Thái Tuế -1 cung theo chiều nghịch'), `${r.definition.unitId} states Thái Tuế -1 cung theo chiều nghịch`);
    assert.ok(r.publicContent.conditionVi.includes('đứng liền trước cung Thái Tuế 1 cung theo chiều thuận'), `${r.definition.unitId} clarifies clockwise predecessor unambiguously`);
  }
});

test('zero unscoped Quan Lộc clause in paragraphs[0] of all 11 non-quan_loc dau_quan units', () => {
  const dauQuan = byStar.get('dau_quan') ?? [];
  assert.equal(dauQuan.length, 12);
  const nonQuanLoc = dauQuan.filter(r => r.definition.anchors.functionPalaceId !== 'quan_loc');
  assert.equal(nonQuanLoc.length, 11);
  for (const r of nonQuanLoc) {
    assert.equal(r.publicContent.paragraphs[0].includes('tọa Quan Lộc'), false, `${r.definition.unitId} paragraphs[0] must not embed unscoped Quan Lộc clause`);
    assert.equal(r.publicContent.paragraphs[0].includes('Quan Lộc hội nhiều cát tinh'), false, `${r.definition.unitId} paragraphs[0] must not embed Quan Lộc Tử/Phủ clause`);
  }
  const quanLocUnit = dauQuan.find(r => r.definition.anchors.functionPalaceId === 'quan_loc');
  assert.ok(quanLocUnit, 'P2:dau_quan:quan_loc:1 remains present');
});

test('basis-aligned mixed polarity across all 49 reconciled units (giai_than, dia_kiep, pha_toai, luu_ha, dao_hoa)', () => {
  const expectedCounts = { giai_than: 10, dia_kiep: 5, pha_toai: 11, luu_ha: 11, dao_hoa: 12 };
  assert.equal(Object.keys(V3_LEVELC_POLARITY_CORRECTIONS).length, 49);

  for (const [star, expected] of Object.entries(expectedCounts)) {
    const list = byStar.get(star) ?? [];
    assert.equal(list.length, expected, `${star} Level-C count`);
    const basis = basisByStar.get(star);
    assert.ok(basis, `basis entry exists for ${star}`);
    if (['dia_kiep', 'pha_toai', 'luu_ha'].includes(star)) {
      assert.equal(basis.polarity, 'mixed', `supporting-general-basis-79.txt marks ${star} as mixed`);
    } else if (star === 'giai_than') {
      assert.equal(basis.polarity, 'unfavourable', 'supporting-general-basis-79.txt marks giai_than as unfavourable');
    }
    for (const r of list) {
      assert.equal(r.publicContent.polarity, 'mixed', `${r.definition.unitId} reconciled to mixed polarity`);
      assert.equal(r.editorialDefinition.revision?.polarityCorrection, 'mixed', `${r.definition.unitId} carries revision.polarityCorrection=mixed`);
    }
  }
});

test('all 847 Level-C derived cards (839 supporting + 8 major) stay strictly under the 600-word served ceiling (<= 599w)', () => {
  const wc = (pc) => servedTexts(pc).join(' ').trim().split(/\s+/u).filter(Boolean).length;
  const allLevelC = packet.records.filter(r => ['SUPPORTING_LEVEL_C_DERIVED', 'MAJOR_LEVEL_C_DERIVED'].includes(r.definition?.lineage?.unit?.source));
  assert.equal(allLevelC.length, 847, '839 supporting + 8 major Level-C units');
  const relDoc = JSON.parse(fs.readFileSync(path.join(root, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8'));
  const relByStar = new Map(relDoc.candidates.map(c => [c.candidateId, c]));
  for (const r of allLevelC) {
    const uid = r.definition.unitId;
    const pktWords = wc(r.publicContent);
    assert.ok(pktWords <= 599, `${uid} derived packet servedTexts=${pktWords}w exceeds 599w ceiling`);
    const relRec = relByStar.get(r.starId);
    assert.ok(relRec, `${uid} present in v3-release.v1.json`);
    assert.equal(relRec.publication, 'released', `${uid} is released`);
    const relWords = wc(relRec.publicContent);
    assert.ok(relWords <= 599, `${uid} released artifact servedTexts=${relWords}w exceeds 599w ceiling`);
  }
});
