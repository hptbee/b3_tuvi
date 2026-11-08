// OD-H5-SCOPE-01 (T-D / P-D): Tử Tức and Phụ Mẫu records must always show their attributed, UNRESOLVED-style section notice.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {SECTION_SCOPE_NOTICES,SECTION_SCOPE_DECISION,sectionNoticeProblem} from '../src/knowledge/v3Release/sectionScopeNotices.js';

const base={starId:'thien_phu',cohostStarIds:[],polarity:'favourable',relationNoticeVi:'Không có quan hệ cần nêu.'};

test('every covered palace has an attributed notice that keeps the adverse warning and is not a certain prediction',()=>{
 assert.deepEqual(Object.keys(SECTION_SCOPE_NOTICES).sort(),['phu_mau','tu_tuc']);
 assert.equal(SECTION_SCOPE_NOTICES.tu_tuc.sourceLine,'J2:601');assert.equal(SECTION_SCOPE_NOTICES.tu_tuc.option,'T-D');
 assert.equal(SECTION_SCOPE_NOTICES.phu_mau.sourceLine,'J2:818');assert.equal(SECTION_SCOPE_NOTICES.phu_mau.option,'P-D');
 for(const {text} of Object.values(SECTION_SCOPE_NOTICES)){
  assert.match(text,/Tử Vi Đẩu Số Toàn Thư, quyển 2/u);
  assert.match(text,/chưa được xác định/u);
  assert.match(text,/không loại bỏ luận giải/u);
  assert.match(text,/không phải là dự đoán chắc chắn/u);
 }
 assert.match(SECTION_SCOPE_NOTICES.tu_tuc.text,/hình khắc/u);
 for(const s of ['Kình Dương','Đà La','Hỏa Tinh','Linh Tinh','Địa Không','Địa Kiếp','“sát”','“kỵ”'])assert.ok(SECTION_SCOPE_NOTICES.tu_tuc.text.includes(s),s);
 assert.match(SECTION_SCOPE_NOTICES.phu_mau.text,/khắc cha trước/u);assert.match(SECTION_SCOPE_NOTICES.phu_mau.text,/khắc mẹ trước/u);
 assert.ok(fs.existsSync(new URL(`../../${SECTION_SCOPE_DECISION}`,import.meta.url)));
});

test('a Tử Tức or Phụ Mẫu record without its notice is rejected; with it (surrounded by other text) it passes',()=>{
 for(const palace of ['tu_tuc','phu_mau']){
  assert.equal(sectionNoticeProblem({...base,palace}),'SECTION_SCOPE_NOTICE_MISSING');
  assert.equal(sectionNoticeProblem({...base,palace,relationNoticeVi:undefined}),'SECTION_SCOPE_NOTICE_MISSING');
  assert.equal(sectionNoticeProblem({...base,palace,relationNoticeVi:SECTION_SCOPE_NOTICES[palace].text.slice(0,-10)}),'SECTION_SCOPE_NOTICE_MISSING');
  assert.equal(sectionNoticeProblem({...base,palace,relationNoticeVi:`Trước. ${SECTION_SCOPE_NOTICES[palace].text} Sau.`}),null);
 }
 // The other palace's notice does not satisfy this palace.
 assert.equal(sectionNoticeProblem({...base,palace:'tu_tuc',relationNoticeVi:SECTION_SCOPE_NOTICES.phu_mau.text}),'SECTION_SCOPE_NOTICE_MISSING');
 assert.equal(sectionNoticeProblem({...base,palace:'tai_bach'}),null);
});

test('the publication gate applies the notice check (record malformed, so withheld)',()=>{
 const src=fs.readFileSync(new URL('../src/knowledge/v3Release/v3Policy.js',import.meta.url),'utf8');
 assert.match(src,/if\(sectionNoticeProblem\(r\.publicContent\)\)return REASONS\.RECORD_MALFORMED;/);
});
