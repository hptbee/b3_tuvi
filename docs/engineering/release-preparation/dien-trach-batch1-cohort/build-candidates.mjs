// Builds candidates.authored.json (Vietnamese editorial drafts for the two Điền Trạch batch-1 Liêm Trinh pair units) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/dien-trach-batch1-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-dien-trach-units/dien-trach-units.json';
export const LINES=[772,777,780,781,782,783,784,785,786,787];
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
export const CANDIDATES=[
 {unitId:'P2:liem_trinh:dien_trach:1',host:'liem_trinh',cohost:'that_sat',editorial:{
  paragraphs:['Toàn Thư luận Liêm Trinh ở cung Điền Trạch: đồng cung Thất Sát thì “tự trí”, tức tự mình tạo lập nhà cửa ruộng đất.'],
  conditionVi:`Liêm Trinh và Thất Sát phải cùng ở cung Điền Trạch (hai sao này chỉ đồng cung ở Sửu hoặc Mùi). ${SCOPE}`,
  exclusionVi:`Mục Liêm Trinh không có câu đuôi về sát tinh, và phần Điền Trạch không có mục riêng cho Thất Sát. ${ARMS}`,
  cautionVi:'Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn về tài sản, nhà đất thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
  detailVi:`Câu “Thất Sát đồng tự trí” nói Liêm Trinh gặp Thất Sát ở cung Điền Trạch thì tự tạo dựng điền sản; câu không nói đến việc được hưởng tổ nghiệp. Câu mở đầu mục Liêm Trinh, “phá tổ” (phá tổ nghiệp), là một lời luận riêng và không được gộp vào lời luận này. Địa Không hoặc Địa Kiếp đứng riêng ở cung Điền Trạch không được câu nào của phần này nêu cho cặp sao này, nên không được dùng làm điều kiện loại trừ. ${NO_COND}`,
  relationNoticeVi:'Phần Điền Trạch không có mục riêng cho Thất Sát, nên không có câu đối ứng từ phía Thất Sát.',attributionVi:attr('Liêm Trinh'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:liem_trinh:dien_trach:2',host:'liem_trinh',cohost:'thien_tuong',editorial:{
  paragraphs:['Toàn Thư luận Liêm Trinh ở cung Điền Trạch: đồng cung Thiên Tướng thì “tiên vô hậu hữu”, tức lúc đầu không có nhà cửa ruộng đất, về sau mới có.'],
  conditionVi:`Liêm Trinh và Thiên Tướng phải cùng ở cung Điền Trạch (hai sao này chỉ đồng cung ở Tý hoặc Ngọ). ${SCOPE}`,
  exclusionVi:`Mục Thiên Tướng, sao đồng cung, ghi “Liêm Trinh gia Dương Đà Hỏa Linh Không Kiếp phiêu linh tổ nghiệp”: trong cung Điền Trạch gặp ${SIX} thì tổ nghiệp trôi dạt, tan tác; khi đó lời luận này không áp dụng. Các câu bất lợi của các sao phụ trong cùng phần Điền Trạch (Đà La, Linh Tinh, Kình Dương, Hỏa Tinh; Văn Xương, Văn Khúc, Tả Phù hoặc Lộc Tồn khi gặp các sát tinh ấy) đều nằm trong trường hợp này. Khi các sao này chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.`,
  cautionVi:'Đây là lời luận của sách cổ, gồm cả mặt chưa có lúc đầu lẫn mặt có được về sau; hai vế được trình bày ngang nhau. Đây không phải lời bảo đảm hay lời đoán chắc chắn về tài sản, nhà đất thực tế, và không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
  detailVi:`Câu “Thiên Tướng đồng tiên vô hậu hữu” nói Liêm Trinh gặp Thiên Tướng ở cung Điền Trạch thì trước không có, sau mới có điền sản. Câu mở đầu mục Liêm Trinh, “phá tổ”, là một lời luận riêng và không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:'Lời luận này thuộc mục Liêm Trinh. Mục Thiên Tướng trong phần Điền Trạch chỉ nói về cặp sao này khi gặp sát tinh (tổ nghiệp trôi dạt); câu ấy được dùng làm điều kiện loại trừ ở trên, không được gộp hay cộng trừ với lời luận này.',attributionVi:attr('Liêm Trinh'),sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'dien-trach-batch1-cohort',
  about:'Private draft editorial preparation for two READY Điền Trạch Liêm Trinh pair units (J2:772); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'dien-trach-batch1-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'dien_trach',cohostStarIds:[c.cohost],cohostMode:'ALL_OF'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('DIEN_TRACH_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
