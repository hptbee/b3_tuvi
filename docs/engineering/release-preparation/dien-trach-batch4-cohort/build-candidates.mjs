// Builds candidates.authored.json (Vietnamese editorial drafts for the Điền Trạch batch-4 units: three solo openings and the Thiên Lương + Thiên Cơ pair) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/dien-trach-batch4-cohort/build-candidates.mjs --write | --check
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {canonicalJson} from '../../../../backend/src/knowledge/stars/starContent.js';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const OUT=fileURLToPath(new URL('./candidates.authored.json',import.meta.url));
const raw=p=>readFileSync(ROOT+p,'utf8');
const lf=p=>raw(p).replaceAll('\r\n','\n');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const J2='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const UNITS='docs/knowledge/research/v3-p2-dien-trach-units-4/dien-trach-units.json';
export const LINES=[766,767,773,778,780,781,782,783,784,785,786,787];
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
const DISCLOSURE='Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Điền Trạch), dựa trên bản chép iztro.';
const SCOPE='Lời luận nói về nhà cửa, ruộng đất (điền trạch); không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const ARMS='Lời luận cũng không áp dụng theo các câu của các sao phụ trong cùng phần Điền Trạch: (1) Đà La hoặc Linh Tinh ở cung Điền Trạch: hai mục này đều ghi là lìa bỏ tổ nghiệp; (2) Văn Xương, Văn Khúc, Tả Phù hoặc Lộc Tồn ở cung Điền Trạch cùng với một trong các sao '+SIX+': các mục này ghi là bại tổ nghiệp, lúc tiến lúc lui hoặc ít ruộng đất; (3) Hỏa Tinh ở cung Điền Trạch cùng Địa Không hoặc Địa Kiếp: mục Hỏa Tinh ghi là không còn gì. Lời luận không được hiển thị khi Kình Dương ở cung Điền Trạch (câu của mục này gắn với độ sáng của sao, mà độ sáng chưa có bảng được chấp nhận để xác định) hoặc khi Hỏa Tinh ở cung Điền Trạch (câu của mục này nói về trường hợp Hỏa Tinh đứng một mình và trường hợp gặp cát tinh, chưa xác định được khi có chính tinh đồng cung). Khi sát tinh chỉ nằm ở cung đối diện trong trường hợp (2), việc có tính đến hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
const attr=star=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${star} trong phần cung Điền Trạch.`;
const SUB='Các câu bất lợi của các sao phụ trong cùng phần Điền Trạch (Đà La, Linh Tinh, Kình Dương, Hỏa Tinh; Văn Xương, Văn Khúc, Tả Phù hoặc Lộc Tồn khi gặp các sát tinh ấy) đều nằm trong trường hợp này.';
const OPP='Khi các sao này chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
const CAUTION_F='Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn về tài sản, nhà đất thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
const CAUTION_M='Đây là lời luận của sách cổ, có cả phần bất lợi (lìa bỏ tổ nghiệp) lẫn phần tự gây dựng; không phải lời đoán chắc chắn về tài sản, nhà đất thực tế. Câu này không xóa bỏ các lời luận khác trong lá số.';
const solo=(star,others)=>`Lời luận này chỉ dành cho ${star} đứng một mình ở cung Điền Trạch. ${others} Các câu ấy được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.`;
export const CANDIDATES=[
 {unitId:'P2:tu_vi:dien_trach:1',host:'tu_vi',cohosts:[],editorial:{
  paragraphs:['Toàn Thư luận Tử Vi ở cung Điền Trạch: “mậu thịnh tự trí vượng tướng”, tức nhà cửa ruộng đất tươi tốt, tự mình tạo lập và hưng vượng.'],
  conditionVi:`Tử Vi ở cung Điền Trạch và là chính tinh duy nhất trong cung (theo cách an sao: ở Tý hoặc Ngọ). Khi Tử Vi đồng cung Phá Quân hoặc Thiên Tướng, mục Tử Vi có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. Khi Tử Vi đồng cung Thiên Phủ, Tham Lang hoặc Thất Sát, mục Tử Vi không có câu riêng, chưa xác định được câu mở đầu có áp dụng hay không, nên lời luận không được hiển thị. ${SCOPE}`,
  exclusionVi:`Ngay sau câu mở đầu, mục Tử Vi ghi “gia Dương Đà Hỏa Linh Không Kiếp, hữu trí hữu khứ”: trong cung Điền Trạch gặp ${SIX} thì có tạo lập rồi lại mất đi; khi đó lời luận bất lợi này chi phối và lời luận trên không áp dụng. ${SUB} ${OPP}`,
  cautionVi:CAUTION_F,
  detailVi:`Câu “Tử Vi mậu thịnh tự trí vượng tướng” là câu mở đầu mục Tử Vi trong cung Điền Trạch: “mậu thịnh” là tươi tốt, “tự trí” là tự tạo lập, “vượng tướng” là hưng vượng. Chữ “vượng” ở đây thuộc lời luận, không phải điều kiện về độ sáng của sao. ${NO_COND}`,
  relationNoticeVi:solo('Tử Vi','Khi Tử Vi đồng cung chính tinh khác, mục Tử Vi có các câu riêng (với Phá Quân: “thoái tổ”; với Thiên Tướng: “hữu kiến thành gia nghiệp”).'),
  attributionVi:attr('Tử Vi'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_co:dien_trach:1',host:'thien_co',cohosts:[],editorial:{
  paragraphs:['Toàn Thư luận Thiên Cơ ở cung Điền Trạch: “thoái tổ tân sáng trí”, tức lìa bỏ tổ nghiệp, rồi tự gây dựng nhà cửa ruộng đất mới.'],
  conditionVi:`Thiên Cơ ở cung Điền Trạch và là chính tinh duy nhất trong cung (theo cách an sao: ở Tý, Sửu, Tỵ, Ngọ, Mùi hoặc Hợi). Khi Thiên Cơ đồng cung Cự Môn, Thiên Lương hoặc Thái Âm, mục Thiên Cơ có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. ${SCOPE}`,
  exclusionVi:`Mục Thiên Cơ không có câu riêng về sát tinh. ${ARMS}`,
  cautionVi:CAUTION_M,
  detailVi:`Câu “Thiên Cơ thoái tổ tân sáng trí” là câu mở đầu mục Thiên Cơ trong cung Điền Trạch và có hai vế: “thoái tổ” (lìa bỏ, không giữ tổ nghiệp) là vế bất lợi, “tân sáng trí” (tự gây dựng mới) là vế tạo lập; cả hai vế được giữ nguyên, không vế nào bị lược bỏ. ${NO_COND}`,
  relationNoticeVi:solo('Thiên Cơ','Khi Thiên Cơ đồng cung chính tinh khác, mục Thiên Cơ có các câu riêng (với Cự Môn, Thiên Lương, Thái Âm).'),
  attributionVi:attr('Thiên Cơ'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_phu:dien_trach:1',host:'thien_phu',cohosts:[],editorial:{
  paragraphs:['Toàn Thư luận Thiên Phủ ở cung Điền Trạch: “điền viên mậu thịnh, thủ tổ tự trí vượng tướng”, tức ruộng vườn tươi tốt, giữ được tổ nghiệp và tự tạo lập thêm, hưng vượng.'],
  conditionVi:`Thiên Phủ ở cung Điền Trạch và là chính tinh duy nhất trong cung (theo cách an sao: ở Sửu, Mão, Tỵ, Mùi, Dậu hoặc Hợi). Khi Thiên Phủ đồng cung Tử Vi, mục Thiên Phủ có câu riêng (“đại phú”) và câu riêng ấy chi phối, nên lời luận này không áp dụng. Khi Thiên Phủ đồng cung Liêm Trinh hoặc Vũ Khúc, mục Thiên Phủ chỉ có câu chung “Liêm Trinh Vũ Khúc đồng thủ tổ nghiệp vinh xương”, chưa xác định được câu ấy có đọc cho từng cặp hay không, nên lời luận không được hiển thị. ${SCOPE}`,
  exclusionVi:`Cuối mục Thiên Phủ, sách ghi “kiến Dương Đà Hỏa Linh Không Kiếp cánh thiểu, hữu thành bại”: trong cung Điền Trạch gặp ${SIX} thì điền sản càng ít, có thành có bại; khi đó lời luận bất lợi này chi phối và lời luận trên không áp dụng. ${SUB} ${OPP}`,
  cautionVi:CAUTION_F,
  detailVi:`Câu “Thiên Phủ điền viên mậu thịnh, thủ tổ tự trí vượng tướng” là câu mở đầu mục Thiên Phủ trong cung Điền Trạch. Chữ “vượng” ở đây thuộc lời luận, không phải điều kiện về độ sáng của sao. ${NO_COND}`,
  relationNoticeVi:solo('Thiên Phủ','Khi Thiên Phủ đồng cung chính tinh khác, mục Thiên Phủ có các câu riêng (với Tử Vi; với Liêm Trinh, Vũ Khúc).'),
  attributionVi:attr('Thiên Phủ'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_luong:dien_trach:1',host:'thien_luong',cohosts:['thien_co'],editorial:{
  paragraphs:['Toàn Thư luận Thiên Lương ở cung Điền Trạch: đồng cung Thiên Cơ mà “bất kiến Dương Đà Hỏa Linh Không Kiếp, chung hữu điền trạch”, tức không gặp các sát tinh ấy thì sau cùng cũng có nhà cửa ruộng đất.'],
  conditionVi:`Thiên Lương và Thiên Cơ phải cùng ở cung Điền Trạch (hai sao này chỉ đồng cung ở Thìn hoặc Tuất). ${SCOPE}`,
  exclusionVi:`Chính câu này đặt điều kiện “bất kiến Dương Đà Hỏa Linh Không Kiếp”: trong cung Điền Trạch có ${SIX} thì lời luận không áp dụng. ${SUB} ${OPP}`,
  cautionVi:CAUTION_F,
  detailVi:`Câu “Thiên Cơ đồng bất kiến Dương Đà Hỏa Linh Không Kiếp, chung hữu điền trạch” thuộc mục Thiên Lương. Câu mở đầu mục Thiên Lương, “nhập miếu vượng hữu tổ nghiệp”, gắn với độ sáng và nói về Thiên Lương đứng riêng; câu ấy không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:'Mục Thiên Cơ trong phần Điền Trạch luận cùng cặp sao này theo cách khác: “Thiên Lương đồng hữu trí vãn niên phú”, tức có tạo lập, về già giàu có. Hai câu thuộc hai mục khác nhau, cùng là lời luận cát lợi nhưng nói khác nhau; chúng được nêu song song, không gộp hay cộng trừ với nhau.',
  attributionVi:attr('Thiên Lương'),sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'dien-trach-batch4-cohort',
  about:'Private draft editorial preparation for four READY Điền Trạch units (solo openings J2:766, 767, 773; Thiên Lương + Thiên Cơ pair J2:778); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'dien-trach-batch4-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'dien_trach',cohostStarIds:c.cohosts,cohostMode:c.cohosts.length?'ALL_OF':'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('DIEN_TRACH_4_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
