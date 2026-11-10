// Builds candidates.authored.json (Vietnamese editorial drafts for the four Phúc Đức batch-2 pair units) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/phuc-duc-batch2-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-phuc-duc-units-2/phuc-duc-units-2.json';
export const LINES=[790,791,797,801,802,805,806,807,808,809,811,812,813,814];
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
const DISCLOSURE='Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Phúc Đức), dựa trên bản chép iztro.';
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const OPP='Khi các sao này chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
// CO-1 supporting-star arms (J2:806-814), stated exactly as encoded.
const SUB='Các câu bất lợi của các sao phụ trong cùng phần Phúc Đức (Hỏa Tinh, Linh Tinh, Kình Dương, Đà La; Tả Phù, Hữu Bật, Lộc Tồn hoặc Văn Xương khi gặp các sát tinh ấy) đều nằm trong trường hợp này.';
const SCOPE='Lời luận nói về phúc phần và sự an vui trong đời; không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
const CAUTION_GOOD='Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn về đời sống thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
const CAUTION_BAD='Đây là lời luận bất lợi của sách cổ, được giữ nguyên nghĩa, không phải lời đoán chắc chắn về đời sống thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận cát lợi, trong lá số.';
const attr=star=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${star} trong phần cung Phúc Đức.`;
const rel=(own,peer,peerClause,same)=>`Lời luận này thuộc mục ${own}. Mục ${peer} trong phần Phúc Đức cũng có câu riêng về cặp sao này (${peerClause})${same?'':', với ý nghĩa ngược lại; hai mục của cùng một sách không thống nhất với nhau ở điểm này'}; mỗi câu được trình bày theo sao được chọn và không được gộp hay cộng trừ với nhau.`;
const ZW_TAIL='“gia Dương Đà Linh Không Kiếp phúc bạc”',PQ_TAIL='“gia Dương Đà Hỏa Linh Không Kiếp thao tâm, bất đắc ninh tĩnh”',CM_TAIL='“gia Dương Đà Hỏa Linh Không Kiếp sinh bình đa ưu”',
 TC_TAIL='“gia Dương Đà Hỏa Linh Không Kiếp bôn tẩu bất đắc ninh tĩnh”',TT_TAIL='“gia Dương Đà Hỏa Linh Không Kiếp bất đắc tâm tĩnh”',LT_TAIL='“tái gia Dương Đà Hỏa Linh lao khổ chung thân, mạt niên như ý”';
const EXCL=(own,ownTail,ownMeaning,peer,peerTail,peerMeaning)=>`Trong mục ${own}, sách ghi ${ownTail} (${ownMeaning}); trong mục ${peer}, sao đồng cung, sách ghi ${peerTail} (${peerMeaning}). Vì vậy khi cung Phúc Đức có ${SIX} thì lời luận này không áp dụng. ${SUB} ${OPP}`;
export const CANDIDATES=[
 {unitId:'P2:tu_vi:phuc_duc:1',host:'tu_vi',cohost:'pha_quan',editorial:{
  paragraphs:['Toàn Thư luận Tử Vi ở cung Phúc Đức: đồng cung Phá Quân thì “lao tâm phí lực bất an”, tức lao tâm, tốn sức, không được yên.'],
  conditionVi:`Tử Vi và Phá Quân phải cùng ở cung Phúc Đức (hai sao này chỉ đồng cung ở Sửu hoặc Mùi). ${SCOPE}`,
  exclusionVi:EXCL('Tử Vi',ZW_TAIL,'gặp Kình Dương, Đà La, Linh Tinh, Địa Không, Địa Kiếp thì phúc mỏng','Phá Quân',PQ_TAIL,'gặp sáu sát tinh thì lo nghĩ, không được yên')+' Câu đuôi của mục Tử Vi nằm giữa mục (sau đó còn câu về Thiên Cơ), nhưng ở đây được áp dụng cho cả mục cho thận trọng.',
  cautionVi:CAUTION_BAD,
  detailVi:`Câu “Phá Quân đồng lao tâm phí lực bất an” nói Tử Vi gặp Phá Quân ở cung Phúc Đức thì lao tâm, tốn sức, không được yên. Câu mở đầu mục Tử Vi, “phúc hậu hưởng phúc an lạc”, là một lời luận riêng và không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:rel('Tử Vi','Phá Quân','“Tử Vi đồng an lạc”, tức yên vui',false),attributionVi:attr('Tử Vi'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:cu_mon:phuc_duc:1',host:'cu_mon',cohost:'thien_co',editorial:{
  paragraphs:['Toàn Thư luận Cự Môn ở cung Phúc Đức: đồng cung Thiên Cơ thì “tâm mang bất an”, tức trong lòng bận rộn, không được yên.'],
  conditionVi:`Cự Môn và Thiên Cơ phải cùng ở cung Phúc Đức (hai sao này chỉ đồng cung ở Mão hoặc Dậu). ${SCOPE}`,
  exclusionVi:EXCL('Cự Môn',CM_TAIL,'gặp sáu sát tinh thì cả đời nhiều lo','Thiên Cơ',TC_TAIL,'gặp sáu sát tinh thì bôn ba, không được yên ổn'),
  cautionVi:CAUTION_BAD,
  detailVi:`Câu “Thiên Cơ đồng tâm mang bất an” nói Cự Môn gặp Thiên Cơ ở cung Phúc Đức thì trong lòng bận rộn, không được yên. Câu mở đầu mục Cự Môn, “lao lực bất an”, là một lời luận riêng và không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:rel('Cự Môn','Thiên Cơ','“Cự Môn đồng lao lực khiếm an”, tức nhọc sức, kém yên',true),attributionVi:attr('Cự Môn'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_tuong:phuc_duc:1',host:'thien_tuong',cohost:'tu_vi',editorial:{
  paragraphs:['Toàn Thư luận Thiên Tướng ở cung Phúc Đức: đồng cung Tử Vi thì “khoái lạc”, tức vui vẻ.'],
  conditionVi:`Thiên Tướng và Tử Vi phải cùng ở cung Phúc Đức (hai sao này chỉ đồng cung ở Thìn hoặc Tuất). ${SCOPE}`,
  exclusionVi:EXCL('Thiên Tướng',TT_TAIL,'gặp sáu sát tinh thì lòng không được tĩnh','Tử Vi',ZW_TAIL,'gặp Kình Dương, Đà La, Linh Tinh, Địa Không, Địa Kiếp thì phúc mỏng'),
  cautionVi:CAUTION_GOOD,
  detailVi:`Câu “Tử Vi đồng khoái lạc” nói Thiên Tướng gặp Tử Vi ở cung Phúc Đức thì vui vẻ. Câu mở đầu mục Thiên Tướng, “an dật hưởng phúc hữu thọ”, là một lời luận riêng và không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:rel('Thiên Tướng','Tử Vi','“Thiên Phủ Thiên Tướng đồng chung thân hoạch cát”, tức trọn đời được tốt lành',true),attributionVi:attr('Thiên Tướng'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:pha_quan:phuc_duc:1',host:'pha_quan',cohost:'liem_trinh',editorial:{
  paragraphs:['Toàn Thư luận Phá Quân ở cung Phúc Đức: đồng cung Liêm Trinh thì “tân cần”, tức vất vả, nhọc nhằn.'],
  conditionVi:`Phá Quân và Liêm Trinh phải cùng ở cung Phúc Đức (hai sao này chỉ đồng cung ở Mão hoặc Dậu). ${SCOPE}`,
  exclusionVi:EXCL('Phá Quân',PQ_TAIL,'gặp sáu sát tinh thì lo nghĩ, không được yên','Liêm Trinh',LT_TAIL,'gặp thêm Kình Dương, Đà La, Hỏa Tinh, Linh Tinh thì vất vả trọn đời, cuối đời mới như ý'),
  cautionVi:CAUTION_BAD,
  detailVi:`Câu “Liêm Trinh đồng tân cần” nói Phá Quân gặp Liêm Trinh ở cung Phúc Đức thì vất vả, nhọc nhằn. Câu mở đầu mục Phá Quân, “lao tâm phí lực”, là một lời luận riêng và không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:rel('Phá Quân','Liêm Trinh','“Phá Quân đồng bất thủ tĩnh, lao tâm phí lực”, tức không giữ được yên tĩnh, lao tâm tốn sức',true),attributionVi:attr('Phá Quân'),sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'phuc-duc-batch2-cohort',
  about:'Private draft editorial preparation for four READY Phúc Đức pair units (J2:790, 801, 802, 805); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'phuc-duc-batch2-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'phuc_duc',cohostStarIds:[c.cohost],cohostMode:'ALL_OF'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('PHUC_DUC_2_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
