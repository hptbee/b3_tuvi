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

// MDC-P2SETS/1 S8 (P2-J2-604): the attributed J2:604 notice on every Tử Tức reading (no Han characters in public text).
import {J2_604_NOTICE,J2_604_DECISION,J2_604_PENDING_CORRECTION,j2_604NoticeProblem} from '../src/knowledge/v3Release/sectionScopeNotices.js';
import {V3_LIBRARY,readV3Inputs} from '../scripts/buildV3Release.mjs';
import {fileURLToPath} from 'node:url';
const HAN=/[⺀-⿟々〇〡-〩㐀-䶿一-鿿豈-﫿\u{20000}-\u{3134F}]/u;

test('the J2:604 notice is attributed, Vietnamese only, keeps the 必然 / 恐 contrast and is not a certain prediction',()=>{
 assert.equal(J2_604_DECISION,'MDC-P2SETS/1#P2-J2-604');assert.equal(J2_604_NOTICE.sourceLine,'J2:604');assert.equal(J2_604_NOTICE.statement,'S8');
 for(const t of [J2_604_NOTICE.text,J2_604_NOTICE.required])assert.equal(HAN.test(t),false);
 assert.ok(J2_604_NOTICE.text.startsWith(J2_604_NOTICE.required));
 assert.match(J2_604_NOTICE.required,/Tử Vi Đẩu Số Toàn Thư, quyển 2/u);assert.match(J2_604_NOTICE.required,/tất yếu tuyệt tự/u);
 assert.match(J2_604_NOTICE.text,/“tất nhiên”/u);assert.match(J2_604_NOTICE.text,/chữ “e”/u);
 assert.match(J2_604_NOTICE.text,/chưa xác định được điều kiện/u);assert.match(J2_604_NOTICE.text,/không loại bỏ hay thay đổi luận giải/u);
 assert.match(J2_604_NOTICE.text,/không phải là dự đoán chắc chắn/u);
 const adoption=fs.readFileSync(new URL('../../docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',import.meta.url),'utf8');
 assert.ok(adoption.includes(`"${J2_604_DECISION}"`));
});

test('a Tử Tức record without the J2:604 predicate-1 sentence is rejected; other palaces are not affected',()=>{
 const rec=(palace,relationNoticeVi,starId='v3u-x',contentDigest='0'.repeat(64))=>({starId,contentDigest,publicContent:{...base,palace,relationNoticeVi}});
 assert.equal(j2_604NoticeProblem(rec('tu_tuc',SECTION_SCOPE_NOTICES.tu_tuc.text)),'J2_604_NOTICE_MISSING');
 assert.equal(j2_604NoticeProblem(rec('tu_tuc',undefined)),'J2_604_NOTICE_MISSING');
 assert.equal(j2_604NoticeProblem(rec('tu_tuc',J2_604_NOTICE.required.slice(0,-10))),'J2_604_NOTICE_MISSING');
 assert.equal(j2_604NoticeProblem(rec('tu_tuc',`Trước. ${SECTION_SCOPE_NOTICES.tu_tuc.text} ${J2_604_NOTICE.required} Sau.`)),null);
 assert.equal(j2_604NoticeProblem(rec('tu_tuc',`${SECTION_SCOPE_NOTICES.tu_tuc.text} ${J2_604_NOTICE.text}`)),null);
 assert.equal(j2_604NoticeProblem(rec('phu_mau','x')),null);assert.equal(j2_604NoticeProblem(rec('tai_bach','x')),null);
});

test('the transitional exemption binds only the five batch-1 records at their exact digests; the gate applies the J2:604 check',()=>{
 assert.ok(Object.isFrozen(J2_604_PENDING_CORRECTION));
 assert.ok(Object.keys(J2_604_PENDING_CORRECTION).length<=5,'entries are only removed, never added');
 for(const [starId,digest] of Object.entries(J2_604_PENDING_CORRECTION)){
  assert.match(digest,/^[0-9a-f]{64}$/);
  const rec=contentDigest=>({starId,contentDigest,publicContent:{...base,palace:'tu_tuc',relationNoticeVi:SECTION_SCOPE_NOTICES.tu_tuc.text}});
  assert.equal(j2_604NoticeProblem(rec(digest)),null);
  assert.equal(j2_604NoticeProblem(rec('f'.repeat(64))),'J2_604_NOTICE_MISSING','any other digest of the record is checked');
 }
 const src=fs.readFileSync(new URL('../src/knowledge/v3Release/v3Policy.js',import.meta.url),'utf8');
 assert.match(src,/if\(j2_604NoticeProblem\(r\)\)return REASONS\.RECORD_MALFORMED;/);
});

test('every committed Tử Tức record carries the J2:604 notice',()=>{
 const root=fileURLToPath(new URL('../../',import.meta.url));
 const records=JSON.parse(readV3Inputs(V3_LIBRARY,root).packet).records.filter(r=>r.publicContent.palace==='tu_tuc');
 assert.ok(records.length>=12);
 for(const r of records)assert.equal(j2_604NoticeProblem(r),null,r.definition.unitId);
});
