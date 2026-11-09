// Builds candidates.authored.json (Vietnamese editorial drafts for the the Điền Trạch batch-3 Thiên Tướng + Tử Vi pair unit) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/dien-trach-batch3-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-dien-trach-units-3/dien-trach-units.json';
export const LINES=[766,777,780,781,782,783,784,785,786,787];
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
 {unitId:'P2:thien_tuong:dien_trach:1',host:'thien_tuong',cohost:'tu_vi',editorial:{
  paragraphs:['Toàn Thư luận Thiên Tướng ở cung Điền Trạch: đồng cung Tử Vi thì “tự trí”, tức tự mình tạo lập nhà cửa ruộng đất.'],
  conditionVi:`Thiên Tướng và Tử Vi phải cùng ở cung Điền Trạch (hai sao này chỉ đồng cung ở Thìn hoặc Tuất). ${SCOPE}`,
  exclusionVi:`Mục Tử Vi, sao đồng cung, ghi “gia Dương Đà Hỏa Linh Không Kiếp, hữu trí hữu khứ”: trong cung Điền Trạch gặp ${SIX} thì có tạo lập rồi lại mất đi; khi đó lời luận này không áp dụng. Câu của mục Thiên Tướng “Liêm Trinh gia Dương Đà Hỏa Linh Không Kiếp phiêu linh tổ nghiệp” cũng nêu đúng sáu sao này, và các câu bất lợi của các sao phụ trong cùng phần Điền Trạch (Đà La, Linh Tinh, Kình Dương, Hỏa Tinh; Văn Xương, Văn Khúc, Tả Phù hoặc Lộc Tồn khi gặp các sát tinh ấy) đều nằm trong trường hợp này. Khi các sao này chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.`,
  cautionVi:'Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn về tài sản, nhà đất thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
  detailVi:`Câu “Tử Vi đồng tự trí” trong mục Thiên Tướng nói Thiên Tướng gặp Tử Vi ở cung Điền Trạch thì tự tạo dựng điền sản. Câu mở đầu mục Thiên Tướng, “miếu vượng hữu phận”, gắn với độ sáng và nói về Thiên Tướng đứng riêng; câu ấy không được gộp vào lời luận này. Câu “gia Dương Đà Hỏa Linh Không Kiếp” của mục Tử Vi đứng giữa mục, trước các câu về sao đồng cung; ở đây câu ấy được đọc là điều kiện loại trừ theo quy ước của dự án. ${NO_COND}`,
  relationNoticeVi:'Mục Tử Vi trong phần Điền Trạch luận cùng cặp sao này theo cách khác: “Thiên Tướng đồng hữu kiến thành gia nghiệp, đắc Tả Hữu Xương Khúc”, tức có sẵn cơ nghiệp, kèm việc được Tả Phù, Hữu Bật, Văn Xương, Văn Khúc. Hai câu thuộc hai mục khác nhau, cùng là lời luận cát lợi nhưng nói khác nhau (tự tạo lập so với có sẵn cơ nghiệp); chúng được nêu song song, không gộp hay cộng trừ với nhau. Vế “đắc Tả Hữu Xương Khúc” chưa được xác định là điều kiện hay lời nói thêm, nên không được dùng làm điều kiện ở đây.',attributionVi:attr('Thiên Tướng'),sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'dien-trach-batch3-cohort',
  about:'Private draft editorial preparation for one READY Điền Trạch Thiên Tướng + Tử Vi pair unit (J2:777); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'dien-trach-batch3-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'dien_trach',cohostStarIds:[c.cohost],cohostMode:'ALL_OF'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('DIEN_TRACH_3_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
