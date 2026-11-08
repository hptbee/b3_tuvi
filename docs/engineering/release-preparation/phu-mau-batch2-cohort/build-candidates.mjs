// Builds candidates.authored.json (Vietnamese editorial drafts for the three Phụ Mẫu batch-2 solo openings) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
// Every relationNoticeVi ends with the code-owned J2:818(b)/(c) section notice (owner decision OD-H5-SCOPE-01, P-D).
//   node docs/engineering/release-preparation/phu-mau-batch2-cohort/build-candidates.mjs --write | --check
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {canonicalJson} from '../../../../backend/src/knowledge/stars/starContent.js';
import {SECTION_SCOPE_NOTICES} from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const OUT=fileURLToPath(new URL('./candidates.authored.json',import.meta.url));
const raw=p=>readFileSync(ROOT+p,'utf8');
const lf=p=>raw(p).replaceAll('\r\n','\n');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const J2='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const UNITS='docs/knowledge/research/v3-p2-phu-mau-units-2/phu-mau-units-2.json';
export const LINES=[818,824,834,835,836,839,840,841,843,845];
const lines=lf(J2).split('\n');
const span=n=>({id:'J2-'+n,path:J2,startLine:n,endLine:n,sha256:sha(lines[n-1]),fullFileSha256:sha(lf(J2)),hashMethod:'LF_SPAN_NO_TERMINAL_LF',original:lines[n-1],sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'});
const file=(id,path,role)=>({id,path,sha256:sha(raw(path)),hashMethod:'FULL_FILE_BYTES',role});
const sources=[...LINES.map(span),
 file('P2-PACKET',UNITS,'frozen source unit'),
 file('P1-RELATIONS','docs/knowledge/research/v3-domain-rulings-p1/relations.json','runtime relations and separate cell-dispute signals'),
 file('P1-CONVENTIONS','docs/knowledge/research/v3-domain-rulings-p1/conventions.json','source convention registry'),
 file('P2-CONVENTIONS','docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json','frozen P2 alternatives'),
 file('EDITORIAL-POLICY','docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md','editorial qualifications'),
 file('P6-PRESENTATION','docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json','presentation contract')];
const NOTICE=SECTION_SCOPE_NOTICES.phu_mau.text;
const DISCLOSURE='Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Phụ Mẫu), dựa trên bản chép iztro.';
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const ANY='Việc chỉ cần gặp một trong các sao ấy là đủ là quy ước của ứng dụng, không phải điều sách nói rõ.';
const OPP='Khi các sao này chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
const SUP_BASE='Lời luận cũng không được hiển thị khi cung Phụ Mẫu có Văn Xương, Hữu Bật, Lộc Tồn, Thiên Khôi hoặc Thiên Việt: trong cùng phần Phụ Mẫu, mục Văn Xương ghi “gia cát tinh nhập miếu vô hình”, mục Hữu Bật ghi “gia cát tinh đắc phụ mẫu tý ấm”, mục Lộc Tồn ghi “vô khắc”, mục Khôi Việt ghi “chủ phụ mẫu vinh quý”; các câu này đi ngược lời luận bất lợi trên, mà “cát tinh” là những sao nào chưa được xác định, nên không được cộng trừ với nhau.';
const SUP_PQ='Vì lý do tương tự, lời luận cũng không được hiển thị khi cung Phụ Mẫu có Kình Dương (mục Kình Dương ghi “gia cát tinh chúng miễn hình”) hoặc Hỏa Tinh (mục Hỏa Tinh ghi “gia cát tinh bình hòa”).';
const SCOPE='Lời luận nói về cha mẹ theo cách luận của sách cổ.';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
const E818='Câu mở đầu phần Phụ Mẫu còn ghi “tiên hữu bản cung mỗ tinh chủ hình khắc, hựu gia ác sát đích dĩ hình khắc đoán chi”: sao ở bản cung đã chủ hình khắc mà gặp thêm “ác sát” thì đoán là hình khắc; “ác sát” là những sao nào chưa được xác định, nên câu này chỉ được nêu kèm, không phải điều kiện.';
const CAUTION='Đây là lời luận bất lợi của sách cổ về cha mẹ, không phải lời đoán chắc chắn về cha mẹ. Câu này không xóa bỏ các lời luận khác, kể cả lời luận cát lợi, trong lá số.';
const attr=star=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${star} trong phần cung Phụ Mẫu.`;
const notice=t=>`${t} ${E818} ${NOTICE}`;
export const CANDIDATES=[
 {unitId:'P2:vu_khuc:phu_mau:1',host:'vu_khuc',editorial:{
  paragraphs:['Toàn Thư luận Vũ Khúc ở cung Phụ Mẫu: “khắc tảo, thoái tổ nghiệp bất hình”, tức sớm có hình khắc với cha mẹ; nếu rời bỏ tổ nghiệp thì không bị hình khắc.'],
  conditionVi:`Vũ Khúc ở cung Phụ Mẫu và là chính tinh duy nhất trong cung (theo cách an sao: chỉ ở Thìn hoặc Tuất). Khi Vũ Khúc đồng cung Tham Lang, Thất Sát hoặc Thiên Tướng, mục Vũ Khúc có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. Khi Vũ Khúc đồng cung Thiên Phủ hoặc Phá Quân, mục Vũ Khúc không có câu riêng, chưa xác định được câu mở đầu có áp dụng hay không, nên lời luận không được hiển thị. ${SCOPE}`,
  exclusionVi:`Cuối mục Vũ Khúc, sách ghi “Thiên Tướng đồng gia Dương Đà Hỏa Linh Không Kiếp hình thương”; ở đây câu “gia Dương Đà Hỏa Linh Không Kiếp” được đọc là áp dụng cho cả mục (quy ước của ứng dụng): cung Phụ Mẫu gặp ${SIX} thì lời luận này không được hiển thị. Đó là một lời luận bất lợi khác của cùng mục, không được gộp vào lời luận này. ${ANY} ${OPP} ${SUP_BASE}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Vũ Khúc khắc tảo, thoái tổ nghiệp bất hình” là câu mở đầu mục Vũ Khúc: “khắc tảo” là sớm khắc cha mẹ; vế “thoái tổ nghiệp bất hình” nêu một trường hợp tránh được, là rời bỏ tổ nghiệp, mà ứng dụng không xác định được từ lá số, nên cả hai vế được nêu nguyên văn cùng nhau. Các câu “Tham Lang đồng hình khắc”, “Thất Sát đồng hữu hình” là lời luận riêng của các cặp sao, không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:notice('Lời luận này chỉ dành cho Vũ Khúc đứng một mình ở Phụ Mẫu; các câu riêng của từng cặp sao được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.'),
  attributionVi:attr('Vũ Khúc'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:that_sat:phu_mau:1',host:'that_sat',editorial:{
  paragraphs:['Toàn Thư luận Thất Sát ở cung Phụ Mẫu: “khắc tảo ly tổ, lục thân cốt nhục cô độc”, tức sớm có hình khắc với cha mẹ, rời xa quê tổ, cô độc với người thân ruột thịt.'],
  conditionVi:`Thất Sát ở cung Phụ Mẫu và là chính tinh duy nhất trong cung (theo cách an sao: ở Tý, Dần, Thìn, Ngọ, Thân hoặc Tuất). Khi Thất Sát đồng cung Vũ Khúc, Liêm Trinh hoặc Tử Vi, mục Thất Sát có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. ${SCOPE}`,
  exclusionVi:`Cuối mục Thất Sát, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp, phụ mẫu bất chu toàn” (cha mẹ không được trọn vẹn): cung Phụ Mẫu gặp ${SIX} thì lời luận này không được hiển thị. Đó là một lời luận bất lợi khác của cùng mục, không được gộp vào lời luận này. ${ANY} ${OPP} ${SUP_BASE}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Thất Sát khắc tảo ly tổ, lục thân cốt nhục cô độc” là câu mở đầu mục Thất Sát: “khắc tảo” là sớm khắc cha mẹ, “ly tổ” là rời quê tổ, “lục thân cốt nhục cô độc” là cô độc với người thân ruột thịt. Các câu “Vũ Khúc đồng diệc hình”, “Liêm Trinh đồng hình tảo” và “Tử Vi đồng gia cát tinh vô hình” là lời luận riêng của các cặp sao, không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:notice('Lời luận này chỉ dành cho Thất Sát đứng một mình ở Phụ Mẫu; các câu riêng của từng cặp sao được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.'),
  attributionVi:attr('Thất Sát'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:pha_quan:phu_mau:1',host:'pha_quan',editorial:{
  paragraphs:['Toàn Thư luận Phá Quân ở cung Phụ Mẫu: “khắc tảo ly tổ, cánh danh ký dưỡng miễn hình”, tức sớm có hình khắc với cha mẹ, rời xa quê tổ; nếu đổi tên, gửi nuôi nơi khác thì tránh được hình khắc.'],
  conditionVi:`Phá Quân ở cung Phụ Mẫu và là chính tinh duy nhất trong cung (theo cách an sao: ở Tý, Dần, Thìn, Ngọ, Thân hoặc Tuất). Khi Phá Quân đồng cung Vũ Khúc, Liêm Trinh hoặc Tử Vi, mục Phá Quân có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. ${SCOPE}`,
  exclusionVi:`Mục Phá Quân không có câu về Dương Đà Hỏa Linh Không Kiếp. ${SUP_BASE} ${SUP_PQ}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Phá Quân khắc tảo ly tổ, cánh danh ký dưỡng miễn hình” là câu mở đầu mục Phá Quân: “khắc tảo ly tổ” là sớm khắc cha mẹ, rời quê tổ; vế “cánh danh ký dưỡng miễn hình” nêu trường hợp tránh được (đổi tên, gửi nuôi), mà ứng dụng không xác định được từ lá số, nên cả hai vế được nêu nguyên văn cùng nhau. Các câu “Vũ Khúc đồng khắc tảo”, “Liêm Trinh đồng diệc tảo khắc” và “Tử Vi đồng vô hình” là lời luận riêng của các cặp sao, không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:notice('Lời luận này chỉ dành cho Phá Quân đứng một mình ở Phụ Mẫu; các câu riêng của từng cặp sao (kể cả câu “Phá Quân đồng tảo khắc” của mục Tử Vi, khác với câu “Tử Vi đồng vô hình” của mục Phá Quân) được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.'),
  attributionVi:attr('Phá Quân'),sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'phu-mau-batch2-cohort',
  about:'Private draft editorial preparation for three READY Phụ Mẫu solo openings (J2:824, 834, 835) with the J2:818(b)/(c) section notice (OD-H5-SCOPE-01, P-D); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'phu-mau-batch2-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'phu_mau',cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('PHU_MAU_2_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
