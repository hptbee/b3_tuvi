// Builds candidates.authored.json (Vietnamese editorial drafts for the four Tài Bạch batch-2 solo openings) with every source pin
// computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/tai-bach-batch2-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-tai-bach-units-2/tai-bach-units-2.json';
export const LINES=[634,636,640,646,647,653,654,655,656];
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
// Shared notice for the CO-1 supporting-star arms (J2:653-656). It names the stars and why; it quotes none of their clauses.
const SUPPORT='Lời luận cũng không được hiển thị khi trong cung Tài Bạch có Văn Xương, Văn Khúc, Tả Phù, Hữu Bật hoặc Lộc Tồn: các mục của những sao này trong cùng phần Tài Bạch có câu bất lợi mà điều kiện (độ sáng của sao, chữ “hao”, chữ “kỵ”) chưa xác định được. Khi các sát tinh nói trên chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
// Revision text for Tử Vi :2 only, used by build-revision.mjs (REVISIONS-10.json), never by this cohort file: written after the cohort
// digest f346e985… was rejected for the MEDIUM finding that the Văn Xương sentence states a broader rule than the encoded arm (Văn Xương
// at a hãm grade). The cohort file and the rejected digest stay as registered.
export const SUPPORT_R2='Lời luận cũng không được hiển thị trong các trường hợp sau, vì điều kiện của câu bất lợi trong cùng phần Tài Bạch chưa xác định được: (1) Văn Xương ở cung Tài Bạch: mục Văn Xương có câu bất lợi khi sao này ở thế hãm, mà độ sáng của sao chưa có bảng được chấp nhận để xác định Văn Xương có hãm hay không; (2) Văn Khúc, Tả Phù, Hữu Bật hoặc Lộc Tồn ở cung Tài Bạch: mục các sao này có câu bất lợi gắn với chữ “hao” hoặc chữ “kỵ”, hai chữ chưa xác định được nghĩa cụ thể. Khi các sát tinh nói trên chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
const SCOPE='Lời luận nói về tiền của; không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
export const CANDIDATES=[
 {unitId:'P2:tu_vi:tai_bach:2',editorial:{
  paragraphs:['Toàn Thư luận Tử Vi ở cung Tài Bạch: khi Tử Vi đứng một mình, không có chính tinh khác cùng cung, thì “phong túc thương tương”, tức tiền của dồi dào đầy đủ, kho lẫm rương hòm sung túc.'],
  conditionVi:`Tử Vi ở cung Tài Bạch và là chính tinh duy nhất trong cung (theo cách an sao, điều này chỉ xảy ra ở Tý hoặc Ngọ). Khi Tử Vi đồng cung Thiên Phủ, Thiên Tướng, Thất Sát hoặc Phá Quân, mục Tử Vi có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. Khi Tử Vi đồng cung Tham Lang, mục Tử Vi không có câu riêng, chưa xác định được câu mở đầu có áp dụng hay không, nên lời luận không được hiển thị. ${SCOPE}`,
  exclusionVi:`Ngay sau câu mở đầu, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp bất vượng”: trong cung Tài Bạch gặp Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp thì không vượng; khi đó lời luận này không áp dụng. ${SUPPORT}`,
  cautionVi:'Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm về của cải thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
  detailVi:`Câu “Tử Vi phong túc thương tương” là câu mở đầu mục Tử Vi trong cung Tài Bạch: “phong túc” là dồi dào đầy đủ, “thương tương” là kho thóc và rương hòm, chỉ của cải tích chứa. ${NO_COND} Các câu tiếp theo trong mục nói về Tử Vi khi đồng cung với chính tinh khác và được luận riêng.`,
  relationNoticeVi:'Lời luận này chỉ dành cho Tử Vi đứng một mình ở Tài Bạch. Khi Tử Vi đồng cung chính tinh khác, các câu riêng của từng cặp được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.',
  attributionVi:'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Tài Bạch, dòng Tử Vi.',
  sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_co:tai_bach:1',editorial:{
  paragraphs:['Toàn Thư luận Thiên Cơ ở cung Tài Bạch: khi Thiên Cơ đứng một mình, không có chính tinh khác cùng cung, thì “lao tâm phí lực sinh tài”, tức phải nhọc lòng, tốn sức mới làm ra tiền của.'],
  conditionVi:`Thiên Cơ ở cung Tài Bạch và là chính tinh duy nhất trong cung (theo cách an sao: ở Tý, Sửu, Tỵ, Ngọ, Mùi hoặc Hợi). Khi Thiên Cơ đồng cung Cự Môn, Thiên Lương hoặc Thái Âm, mục Thiên Cơ có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. ${SCOPE}`,
  exclusionVi:`Cuối mục Thiên Cơ, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp nhất sinh hữu thành hữu bại”: trong cung Tài Bạch gặp Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp thì một đời có thành có bại; khi đó lời luận này không áp dụng. ${SUPPORT}`,
  cautionVi:'Đây là lời luận của sách cổ về cách làm ra tiền của, gồm cả phần nhọc nhằn đi kèm; không phải lời bảo đảm hay lời đoán chắc chắn về thu nhập thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
  detailVi:`Câu “Thiên Cơ lao tâm phí lực sinh tài” là câu mở đầu mục Thiên Cơ trong cung Tài Bạch: “lao tâm” là nhọc lòng, “phí lực” là tốn sức, “sinh tài” là làm ra của. Câu nói có làm ra được của nhưng phải bỏ nhiều tâm sức; câu không nói giàu lớn hay nghèo khó. ${NO_COND}`,
  relationNoticeVi:'Lời luận này chỉ dành cho Thiên Cơ đứng một mình ở Tài Bạch. Khi Thiên Cơ đồng cung chính tinh khác, các câu riêng của từng cặp được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.',
  attributionVi:'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Tài Bạch, dòng Thiên Cơ.',
  sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_dong:tai_bach:1',editorial:{
  paragraphs:['Toàn Thư luận Thiên Đồng ở cung Tài Bạch: khi Thiên Đồng đứng một mình, không có chính tinh khác cùng cung, thì “bạch thủ sinh tài vãn phát”, tức tay trắng làm ra tiền của, nhưng phát đạt muộn.'],
  conditionVi:`Thiên Đồng ở cung Tài Bạch và là chính tinh duy nhất trong cung (theo cách an sao: ở Mão, Thìn, Tỵ, Dậu, Tuất hoặc Hợi). Khi Thiên Đồng đồng cung Cự Môn hoặc Thiên Lương, mục Thiên Đồng có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. Khi Thiên Đồng đồng cung Thái Âm, mục Thiên Đồng không có câu riêng, chưa xác định được câu mở đầu có áp dụng hay không, nên lời luận không được hiển thị. ${SCOPE}`,
  exclusionVi:`Cuối mục Thiên Đồng, sách ghi “gia tứ sát Không Kiếp hoặc cửu lưu nhân sinh tài thành gia”: trường hợp trong cung Tài Bạch gặp tứ sát (Kình Dương, Đà La, Hỏa Tinh, Linh Tinh) hoặc Địa Không, Địa Kiếp có lời luận riêng của sách, chưa được biên soạn ở đây; vì vậy khi một trong sáu sao này ở cung Tài Bạch, lời luận này không được hiển thị. ${SUPPORT}`,
  cautionVi:'Đây là lời luận của sách cổ, gồm cả ý tự gây dựng và ý phát muộn; không phải lời bảo đảm hay lời đoán chắc chắn về của cải hay thời điểm thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
  detailVi:`Câu “Thiên Đồng bạch thủ sinh tài vãn phát” là câu mở đầu mục Thiên Đồng trong cung Tài Bạch: “bạch thủ” là tay trắng, “sinh tài” là làm ra của, “vãn phát” là phát đạt muộn. Câu nói tự gây dựng, không nhờ vốn có sẵn, và thành tựu đến muộn; sách không nói muộn đến tuổi nào. ${NO_COND}`,
  relationNoticeVi:'Lời luận này chỉ dành cho Thiên Đồng đứng một mình ở Tài Bạch. Khi Thiên Đồng đồng cung chính tinh khác, các câu riêng của từng cặp được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.',
  attributionVi:'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Tài Bạch, dòng Thiên Đồng.',
  sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:cu_mon:tai_bach:1',editorial:{
  paragraphs:['Toàn Thư luận Cự Môn ở cung Tài Bạch: khi Cự Môn đứng một mình, không có chính tinh khác cùng cung, thì “bạch thủ sinh tài thành gia, nghi náo trung thủ, khí cao chi nhân hoạnh phá”, tức tay trắng làm ra của, dựng nên cơ nghiệp, nên cầu tài nơi náo nhiệt, tranh đua; nhưng người khí cao, tự phụ thì bị phá bại bất ngờ.'],
  conditionVi:`Cự Môn ở cung Tài Bạch và là chính tinh duy nhất trong cung (theo cách an sao: ở Tý, Thìn, Tỵ, Ngọ, Tuất hoặc Hợi). Khi Cự Môn đồng cung Thái Dương, Thiên Cơ hoặc Thiên Đồng, mục Cự Môn có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. ${SCOPE}`,
  exclusionVi:`Cuối mục Cự Môn, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp phá tài đa đoan”: trong cung Tài Bạch gặp Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp thì hao tán tiền của nhiều đường; khi đó lời luận này không áp dụng. ${SUPPORT}`,
  cautionVi:'Đây là lời luận của sách cổ gồm cả vế cát lợi lẫn vế bất lợi; hai vế được trình bày ngang nhau, không vế nào được làm nhẹ đi. Vế “khí cao chi nhân hoạnh phá” nói về tính cách con người, không phải điều kiện tính được từ lá số, nên lá số không cho biết ai thuộc trường hợp này. Đây không phải lời bảo đảm hay lời đoán chắc chắn về của cải thực tế, và không xóa bỏ các lời luận khác trong lá số.',
  detailVi:`Câu này là câu mở đầu mục Cự Môn trong cung Tài Bạch. “Bạch thủ sinh tài thành gia” là tay trắng làm ra của và dựng nên cơ nghiệp; “nghi náo trung thủ” là nên cầu tài nơi náo nhiệt, nhiều tranh đua; “khí cao chi nhân hoạnh phá” là người khí cao, tự phụ thì bị phá bại bất ngờ. ${NO_COND}`,
  relationNoticeVi:'Lời luận này chỉ dành cho Cự Môn đứng một mình ở Tài Bạch. Khi Cự Môn đồng cung chính tinh khác, các câu riêng của từng cặp được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.',
  attributionVi:'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Tài Bạch, dòng Cự Môn.',
  sourceDisclosureVi:DISCLOSURE}},
];
const HOST={'P2:tu_vi:tai_bach:2':'tu_vi','P2:thien_co:tai_bach:1':'thien_co','P2:thien_dong:tai_bach:1':'thien_dong','P2:cu_mon:tai_bach:1':'cu_mon'};
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'tai-bach-batch2-cohort',
  about:'Private draft editorial preparation for four READY Tài Bạch solo entry openings (J2:634, 636, 640, 646); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'tai-bach-batch2-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:HOST[c.unitId],functionPalaceId:'tai_bach',cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('TAI_BACH_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
