// Builds candidates.authored.json (Vietnamese editorial drafts for the two Tài Bạch batch-1 units) with every source pin
// computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/tai-bach-batch1-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-tai-bach-units/tai-bach-units.json';
const LINES=[635,643];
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
const DISCLOSURE='Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.';
const CANDIDATES=[
 {unitId:'P2:tu_vi:tai_bach:1',host:'tu_vi',cohost:'thien_phu',line:635,editorial:{
  paragraphs:['Toàn Thư luận Tử Vi ở cung Tài Bạch: đồng cung Thiên Phủ thì “phú túc chung thân bảo thủ”, tức tiền của giàu đủ trọn đời và giữ gìn được của cải.'],
  conditionVi:'Tử Vi và Thiên Phủ phải cùng ở cung Tài Bạch (hai sao này chỉ đồng cung ở Dần hoặc Thân). Lời luận nói về tiền của; không mở rộng thành lời khẳng định cho toàn bộ lá số.',
  exclusionVi:'Vế Thiên Phủ không kèm câu sát tinh nào. Câu “gia Dương Đà Hỏa Linh Không Kiếp bất vượng” trong mục Tử Vi đi liền sau câu mở đầu “Tử Vi phong túc thương tương” và được đọc là điều kiện của câu mở đầu ấy; mục Tử Vi không có câu sát tinh ở cuối mục.',
  cautionVi:'Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm về của cải thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
  detailVi:'Câu “Thiên Phủ đồng, phú túc chung thân bảo thủ” nói Tử Vi gặp Thiên Phủ ở cung Tài Bạch thì giàu đủ suốt đời và giữ được của. Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa; câu tiếp theo “gia Tả Hữu vi tài phú chi quan” là một vế cát lợi riêng.',
  relationNoticeVi:'Lời luận này thuộc mục Tử Vi. Mục Thiên Phủ trong cung Tài Bạch cũng có câu về cặp sao này (“Tử Vi đồng cự tích”), cùng chiều cát lợi; mỗi câu được trình bày theo sao được chọn và không được gộp hay cộng trừ với nhau.',
  attributionVi:'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Tài Bạch, dòng Tử Vi.',
  sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_phu:tai_bach:1',host:'thien_phu',cohost:'tu_vi',line:643,editorial:{
  paragraphs:['Toàn Thư luận Thiên Phủ ở cung Tài Bạch: đồng cung Tử Vi thì “cự tích”, tức tích tụ được của cải lớn.'],
  conditionVi:'Thiên Phủ và Tử Vi phải cùng ở cung Tài Bạch (hai sao này chỉ đồng cung ở Dần hoặc Thân). Lời luận nói về tiền của; không mở rộng thành lời khẳng định cho toàn bộ lá số.',
  exclusionVi:'Vế Tử Vi không kèm câu sát tinh nào. Câu “kiến Dương Đà Hỏa Linh Không Kiếp hữu thành bại” đi liền sau câu mở đầu “Thiên Phủ phú túc” và được đọc là điều kiện của câu mở đầu ấy; mục Thiên Phủ không có câu sát tinh ở cuối mục.',
  cautionVi:'Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm về của cải thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
  detailVi:'Câu “Tử Vi đồng cự tích” nói Thiên Phủ gặp Tử Vi ở cung Tài Bạch thì tích tụ lớn. Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa; câu tiếp theo về Liêm Trinh, Vũ Khúc là một vế riêng cho cặp sao khác.',
  relationNoticeVi:'Lời luận này thuộc mục Thiên Phủ. Mục Tử Vi trong cung Tài Bạch cũng có câu về cặp sao này (“Thiên Phủ đồng, phú túc chung thân bảo thủ”), cùng chiều cát lợi; mỗi câu được trình bày theo sao được chọn và không được gộp hay cộng trừ với nhau.',
  attributionVi:'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Tài Bạch, dòng Thiên Phủ.',
  sourceDisclosureVi:DISCLOSURE}}
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'tai-bach-batch1-cohort',
  about:'Private draft editorial preparation for two READY Tài Bạch co-host units (J2:635, 643); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'tai-bach-batch1-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'tai_bach',cohostStarIds:[c.cohost],cohostMode:'ALL_OF'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('TAI_BACH_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
