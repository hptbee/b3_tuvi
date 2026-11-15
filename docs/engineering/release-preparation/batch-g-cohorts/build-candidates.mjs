// Builds the two batch-G cohort files (quan-loc-g-cohort, tu-tuc-g-cohort /candidates.authored.json): Vietnamese editorial drafts for the
// 4 units of docs/knowledge/research/v3-p2-batch-g-units, every source pin computed from the committed bytes. Drafting only: no review,
// approval or release decision is written here. Units that name a MDC-P2SETS/1 key cite the AUTHORITY_V2 record
// docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json in servedUnder; the presence-only units carry no servedUnder. House style of
// batch F (../batch-f-cohorts/build-candidates.mjs) and of its approved REVISIONS-22 text successors, with every lesson of the batch-E /
// batch-F reviews: each EX-1 reading said exactly as encoded (a tail that directly follows the clause binds it under both readings); every
// tail described by its exact position in the line (a mid-entry limb is never called the last sentence of its entry); every project
// convention (EX-1 attachment, opposite-palace HOST_ONLY, CO-1 REPORT_BOTH, SCOPE-1 with the polarity of the opening it leaves out,
// the brightness-table seat choice, the 見 / 空 / 耗 / 火陀 readings) named with its alternative and listed in the closing sentence;
// adverse readings listed only from the tails that bind THIS pair; no internal codes, no rights status, no gating sentences, no Han
// characters, no quotation of an unreleased peer pair clause (named only by its direction); the Tử Tức notices (J2:601, J2:604).
// The builder refuses a served string with a Han character, an internal code, a prediction finding, a rights word or over 4000 characters.
//   node docs/engineering/release-preparation/batch-g-cohorts/build-candidates.mjs --write | --check
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {canonicalJson} from '../../../../backend/src/knowledge/stars/starContent.js';
import {releasePredictionFindings} from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';
import {PUBLIC_RIGHTS_WORDING} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {SECTION_SCOPE_NOTICES} from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
import {L604} from '../batch-e-cohorts/build-candidates.mjs';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const raw=p=>readFileSync(ROOT+p,'utf8');
const lf=p=>raw(p).replaceAll('\r\n','\n');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const J2='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const RD='docs/knowledge/research/v3-p2-batch-g-units/';
const REC='docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json';
const lines=lf(J2).split('\n');
const span=n=>({id:'J2-'+n,path:J2,startLine:n,endLine:n,sha256:sha(lines[n-1]),fullFileSha256:sha(lf(J2)),hashMethod:'LF_SPAN_NO_TERMINAL_LF',original:lines[n-1],sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'});
const file=(id,path,role)=>({id,path,sha256:sha(raw(path)),hashMethod:'FULL_FILE_BYTES',role});
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
export const COHORTS={
 'quan-loc-g-cohort':{packet:RD+'quan-loc-units-g.json',palace:'quan_loc',lines:[738,739,743,745,752,...range(755,763)],soloIds:[]},
 'tu-tuc-g-cohort':{packet:RD+'tu-tuc-units-g.json',palace:'tu_tuc',lines:[601,604,605,606,622,...range(623,630)],soloIds:[]},
};
// ---- shared house-style sentences (batch F / REVISIONS-22 wording)
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const PV={quan_loc:'Quan Lộc',tu_tuc:'Tử Tức'};
const SV={thien_luong:'Thiên Lương',thien_co:'Thiên Cơ',thien_dong:'Thiên Đồng',thien_phu:'Thiên Phủ',tu_vi:'Tử Vi',pha_quan:'Phá Quân'};
const BV={1:'Tý',2:'Sửu',3:'Dần',4:'Mão',5:'Thìn',6:'Tỵ',7:'Ngọ',8:'Mùi',9:'Thân',10:'Dậu',11:'Tuất',12:'Hợi'};
const TOPIC={quan_loc:'Lời luận nói về đường công danh, quan lộc theo sách cổ; không mở rộng thành lời khẳng định cho toàn bộ lá số.',
 tu_tuc:'Lời luận nói về đường con cái theo cách luận của sách cổ; con số trong câu là cách nói truyền thống của sách.'};
const REAL={quan_loc:'về công danh, sự nghiệp thực tế',tu_tuc:'về con cái thực tế'};
const CAUTION=(pol,p)=>pol==='favourable'?`Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn ${REAL[p]}. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.`
 :`Đây là lời luận của sách cổ, không phải lời đoán chắc chắn ${REAL[p]}. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.`;
const OPEN=p=>`Các sao dưới đây được xét khi chúng ở ngay cung ${PV[p]}, trừ khi có nói khác.`;
const OPP=(p,adverse)=>`Sao chỉ ở cung đối diện (đối cung): ${p==='tu_tuc'?'câu mở đầu cung Tử Tức dặn xem cả cung đối diện có xung hình hay không, nhưng không nói các sao ở đối cung có làm các vế về sát tinh áp dụng hay không.':'sách không nói rõ các sao gặp phải có gồm sao ở đối cung hay không.'} Khi ${SIX} chỉ ở đối cung mà không ở cung ${PV[p]}, lời luận không được đưa ra; đây là cách làm thận trọng của dự án. Theo cách hiểu tính cả đối cung, ${adverse} sẽ áp dụng. Theo cách hiểu chỉ xét ngay cung ${PV[p]}, sao ở đối cung không được tính và lời luận vẫn được đưa ra.`;
const TRINE=(p,adverse,many)=>`Sao chỉ ở hai cung tam hợp: khi các sao này chỉ ở hai cung tam hợp với cung ${PV[p]}, ứng dụng không xét đến; lời luận vẫn có thể được đưa ra. Theo cách hiểu tính cả tam phương tứ chính, ${adverse} sẽ áp dụng; ${many?'các lời luận ấy':'lời luận ấy'} được nêu ra ở đây, không bị bỏ qua.`;
const NOT_EVAL='chưa được xét, nhưng được nêu rõ ở đây';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
const NEVER_NET='mỗi câu là lời luận riêng của mục ấy và không được gộp hay cộng trừ với nhau.';
const ATTR=(host,p)=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${SV[host]} trong phần cung ${PV[p]}.`;
const DISC=p=>`Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung ${PV[p]}), dựa trên bản chép iztro.`;
const PAIRCOND=(h,c,p,b)=>`${SV[h]} và ${SV[c]} phải cùng ở cung ${PV[p]} (hai sao này chỉ đồng cung ở ${BV[b[0]]} hoặc ${BV[b[1]]}).`;
const EX1_ADJ='Sách không nói rõ câu cuối mục áp dụng cho cả mục hay chỉ cho vế đứng ngay trước nó; vì câu ấy đứng ngay sau lời luận này, theo cả hai cách hiểu nó đều gắn với lời luận này.';
const CO1=(p,list,what,malNote,none)=>`${list}: khi một trong các sao này ở cung ${PV[p]}, mục của sao ấy trong cùng phần có lời luận riêng về ${what}, nên lời luận không được đưa ra. ${malNote} ${none?none+' ':''}Sách không nói lời luận nào chi phối khi hai mục cùng ứng; việc không đưa ra lời luận trong trường hợp này là quy ước của dự án, và theo cách hiểu khác thì cả hai lời luận được nêu cùng nhau, không gộp hay cộng trừ.`;
const CLOSE=(items)=>`Các điểm sau là quy ước của dự án do AI đề xuất, không phải lời của sách và chưa được chủ dự án chấp thuận; cách hiểu khác của từng điểm đã nêu ở trên: ${items.map((x,i)=>`(${i+1}) ${x}`).join('; ')}.`;
const C_TAIL='cách đọc các vế về sát tinh (áp dụng cho cả mục hay chỉ cho vế đứng ngay trước)';
const C_ZONE=p=>`việc chỉ xét các sao ở ngay cung ${PV[p]} và ở đối cung, không xét hai cung tam hợp`;
const C_CO1='việc không đưa ra lời luận khi một sao phụ hay một sát tinh có mục riêng trong cùng phần';
const C_SCOPE='việc coi câu mở đầu của mục là lời luận dành cho sao đứng một mình, không chi phối câu riêng của cặp sao';
const SCOPE_ALT=(host,co,pol)=>`Theo quy ước của dự án, câu mở đầu mục ${SV[host]} và câu mở đầu mục ${SV[co]} là lời luận riêng, không chi phối câu riêng của cặp sao; sách không nói rõ điều này. Theo cách hiểu khác, các câu mở đầu ấy cũng áp dụng cho cặp sao này; ${pol}, và các câu được nêu cùng nhau, không gộp hay cộng trừ.`;
const L601=SECTION_SCOPE_NOTICES.tu_tuc.text;

// ---- Quan Lộc
const QL_SUP=note=>CO1('quan_loc','Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn','công danh (có câu tùy độ sáng, có câu nói gặp cát tinh hay có Tứ Hóa mà chưa xác định rõ)',
 `Kình Dương, Đà La, Hỏa Tinh và Linh Tinh cũng có mục riêng trong cùng phần Quan Lộc với lời luận riêng (có câu tùy độ sáng); ${note}`,
 'Phần Quan Lộc không có mục riêng cho Thiên Khôi, Thiên Việt, Địa Không hay Địa Kiếp.');
const QL_TAIL_VI='gặp Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp thì công danh chỉ bình thường';
const QL_ADV='lời luận “bình” (công danh chỉ bình thường) của câu cuối mục Thiên Lương';
const LUONG_OPEN=`Câu mở đầu mục Thiên Lương nói Thiên Lương ở đất miếu tại cung Ngọ (chữ “miếu Ngọ”; cách đọc chữ này chưa được xác định chắc), gặp Tả Phù, Hữu Bật, Thiên Khôi, Thiên Việt, thì là người có tài văn võ; đó là lời luận cát lợi gắn với độ sáng, ${NOT_EVAL}.`;
const GRADE_SEAT=(co,seats,bad)=>`Vế độ sáng của mục ${SV[co]}: mục ${SV[co]} trong cùng phần có ${bad}; độ sáng chưa có bảng được chấp nhận cho cung này. Cặp sao này chỉ đồng cung ở ${seats}, và không bảng độ sáng nào mà dự án đang lưu xếp ${SV[co]} ở hai cung này vào đất hãm, nên dự án không giữ lại lời luận vì vế bất lợi ấy. Cách chọn này là quy ước của dự án; theo cách làm thận trọng hơn thì lời luận không được đưa ra ở cả hai cung, còn theo cách xét độ sáng bằng một bảng được chấp nhận thì kết quả do bảng ấy quyết định.`;
const C_GRADE_QL=(co,seats)=>`việc dựa vào các bảng độ sáng mà dự án đang lưu để coi vế bất lợi tùy độ sáng của mục ${SV[co]} không ứng ở ${seats}`;
const QL=[
 {unitId:'P2:thien_luong:quan_loc:1',polarity:'favourable',editorial:{
  paragraphs:['Toàn Thư luận Thiên Lương ở cung Quan Lộc: đồng cung Thiên Cơ thì “tranh vanh quý hiển”, tức công danh vượt trội, sang quý và hiển đạt.'],
  conditionVi:`${PAIRCOND('thien_luong','thien_co','quan_loc',[5,11])} ${TOPIC.quan_loc}`,
  exclusionVi:[OPEN('quan_loc'),
   `Câu cuối mục: ngay sau câu trên, ở cuối mục Thiên Lương, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp bình”: ${QL_TAIL_VI}. Khi một trong sáu sao này ở ngay cung Quan Lộc, lời luận ấy chi phối và lời luận trên không áp dụng. ${EX1_ADJ} Mục Thiên Cơ, sao đồng cung, cũng có một vế riêng khi gặp Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh; trường hợp này đã nằm trong điều kiện trên.`,
   GRADE_SEAT('thien_co','Thìn hoặc Tuất','một vế bất lợi về công danh khi Thiên Cơ ở cung hãm'),
   OPP('quan_loc',QL_ADV),TRINE('quan_loc',QL_ADV,false),
   QL_SUP('theo cách đọc câu cuối mục ở trên, chúng đã làm lời luận này không áp dụng.'),
   CLOSE([C_TAIL,C_ZONE('quan_loc'),C_CO1,C_SCOPE,C_GRADE_QL('thien_co','Thìn, Tuất')])].join(' '),
  cautionVi:CAUTION('favourable','quan_loc'),
  detailVi:`Câu “Thiên Cơ đồng tranh vanh quý hiển” là một vế của mục Thiên Lương trong cung Quan Lộc; “tranh vanh” là cao vượt, nổi bật, “quý hiển” là sang quý, hiển đạt. ${LUONG_OPEN} ${SCOPE_ALT('thien_luong','thien_co','cả hai câu mở đầu đều là lời luận cát lợi gắn với độ sáng, cùng chiều với lời luận này')} ${NO_COND}`,
  relationNoticeVi:`Lời luận này thuộc mục Thiên Lương. Mục Thiên Cơ trong cung Quan Lộc cũng có câu riêng về cặp sao này, cùng chiều cát lợi; ${NEVER_NET} Sách không nói rõ câu mở đầu của mỗi mục có còn áp dụng khi sao ấy đồng cung chính tinh khác hay không; theo cách hiểu khác với quy ước của dự án, các câu mở đầu ấy, đều cát lợi, cũng áp dụng cho cặp sao này.`,
  attributionVi:ATTR('thien_luong','quan_loc'),sourceDisclosureVi:DISC('quan_loc')}},
 {unitId:'P2:thien_luong:quan_loc:2',polarity:'favourable',editorial:{
  paragraphs:['Toàn Thư luận Thiên Lương ở cung Quan Lộc: đồng cung Thiên Đồng thì “quyền quý bất tiểu”, tức có quyền thế, sang quý không nhỏ.'],
  conditionVi:`${PAIRCOND('thien_luong','thien_dong','quan_loc',[3,9])} ${TOPIC.quan_loc}`,
  exclusionVi:[OPEN('quan_loc'),
   `Câu cuối mục: cuối mục Thiên Lương, sau vế Thiên Cơ, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp bình”: ${QL_TAIL_VI}. Khi một trong sáu sao này ở ngay cung Quan Lộc, lời luận ấy chi phối và lời luận trên không áp dụng. Sách không nói rõ câu cuối mục áp dụng cho cả mục hay chỉ cho vế đứng ngay trước nó; ở đây câu được hiểu là áp dụng cho cả mục. Theo cách hiểu khác, câu ấy chỉ gắn với vế Thiên Cơ đứng ngay trước và không với lời luận này; khi đó Kình Dương, Đà La, Hỏa Tinh, Linh Tinh chỉ làm lời luận không được đưa ra qua mục riêng của chúng (nói dưới đây), còn Địa Không, Địa Kiếp không làm lời luận thay đổi. Mục Thiên Đồng, sao đồng cung, có vế nói không gặp Kình Dương, Đà La, Hỏa Tinh, Linh Tinh thì tốt; vế ấy cùng chiều với điều kiện trên.`,
   GRADE_SEAT('thien_dong','Dần hoặc Thân','một vế bất lợi về công danh gắn với cung hãm'),
   OPP('quan_loc',QL_ADV),TRINE('quan_loc',QL_ADV,false),
   QL_SUP('theo cách đọc câu cuối mục ở trên, chúng đã làm lời luận này không áp dụng.'),
   CLOSE([C_TAIL,C_ZONE('quan_loc'),C_CO1,C_SCOPE,C_GRADE_QL('thien_dong','Dần, Thân')])].join(' '),
  cautionVi:CAUTION('favourable','quan_loc'),
  detailVi:`Câu “Thiên Đồng đồng quyền quý bất tiểu” là một vế của mục Thiên Lương trong cung Quan Lộc; trong dòng chép, câu này đứng liền sau vế “văn võ chi tài” của câu mở đầu mà không có dấu ngắt, và ở đây được đọc là một vế riêng. “Quyền quý” là quyền thế và sang quý, “bất tiểu” là không nhỏ. ${LUONG_OPEN} ${SCOPE_ALT('thien_luong','thien_dong','cả hai câu mở đầu đều là lời luận cát lợi gắn với độ sáng, cùng chiều với lời luận này')} ${NO_COND}`,
  relationNoticeVi:`Lời luận này thuộc mục Thiên Lương. Mục Thiên Đồng trong cung Quan Lộc có một đoạn chép liền nhau, không rõ chỗ ngắt câu; một phần của đoạn ấy có thể là câu riêng của mục Thiên Đồng về cặp sao này, và theo mọi cách đọc đều cùng chiều cát lợi, nhưng ở đây không dựa vào đoạn ấy; ${NEVER_NET} Sách không nói rõ câu mở đầu của mỗi mục có còn áp dụng khi sao ấy đồng cung chính tinh khác hay không; theo cách hiểu khác với quy ước của dự án, các câu mở đầu ấy, đều cát lợi, cũng áp dụng cho cặp sao này.`,
  attributionVi:ATTR('thien_luong','quan_loc'),sourceDisclosureVi:DISC('quan_loc')}},
 {unitId:'P2:thien_phu:quan_loc:1',polarity:'favourable',editorial:{
  paragraphs:['Toàn Thư luận Thiên Phủ ở cung Quan Lộc: đồng cung Tử Vi thì “văn võ thanh danh”, tức có tiếng tăm trên cả đường văn lẫn đường võ.'],
  conditionVi:`${PAIRCOND('thien_phu','tu_vi','quan_loc',[3,9])} ${TOPIC.quan_loc}`,
  exclusionVi:[OPEN('quan_loc'),
   'Các vế về sát tinh: cuối mục Thiên Phủ, sau vế Liêm Trinh, Vũ Khúc, sách ghi “kiến Không Kiếp bình thường” (chữ “kiến” được hiểu là sao ở ngay cung Quan Lộc): gặp Địa Không, Địa Kiếp thì công danh bình thường. Mục Tử Vi, sao đồng cung, ở giữa mục, ngay sau câu mở đầu và trước vế Thiên Phủ, ghi “gia Dương Đà Hỏa Linh bình thường”: gặp Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh thì công danh bình thường. Khi một trong sáu sao này ở ngay cung Quan Lộc, lời luận “bình thường” ấy chi phối và lời luận trên không áp dụng. Sách không nói rõ các vế ấy áp dụng cho cả mục hay chỉ cho vế đứng ngay trước nó; ở đây chúng được hiểu là áp dụng cho cả mục. Theo cách hiểu khác, vế của mục Thiên Phủ chỉ gắn với vế Liêm Trinh, Vũ Khúc, còn vế của mục Tử Vi chỉ gắn với câu mở đầu mục Tử Vi; khi đó Kình Dương, Đà La, Hỏa Tinh, Linh Tinh chỉ làm lời luận không được đưa ra qua mục riêng của chúng (nói dưới đây), Địa Không chỉ làm lời luận không được đưa ra qua vế giữa mục Thiên Phủ, còn Địa Kiếp không làm lời luận thay đổi.',
   'Vế giữa mục Thiên Phủ: ngay sau câu mở đầu và ngay trước câu trên, sách ghi “vô Dương Đà Hỏa Linh Không Hao toàn mỹ”: không gặp Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, “Không”, “Hao” thì trọn vẹn tốt đẹp. Ở đây “Không” được đọc là Địa Không, “Hao” là Đại Hao hoặc Tiểu Hao (cách hiểu khác chỉ tính Đại Hao). Vế này không nêu lời luận bất lợi riêng, và sách không nói nó có làm điều kiện cho câu trên hay không; vì vậy khi Đại Hao, Tiểu Hao hoặc Địa Không ở ngay cung Quan Lộc mà không vế nào nói trên làm lời luận không áp dụng, lời luận không được đưa ra, đây là cách làm thận trọng của dự án. Theo cách hiểu vế này không gắn với câu trên, Đại Hao, Tiểu Hao không làm lời luận thay đổi. Hai sao Hao chỉ ở đối cung hay tam hợp thì không được xét.',
   OPP('quan_loc','lời luận “bình thường” nói trên'),TRINE('quan_loc','lời luận “bình thường” nói trên',false),
   QL_SUP('theo cách đọc các vế về sát tinh ở trên, chúng đã làm lời luận này không áp dụng.'),
   CLOSE(['cách đọc chữ “kiến”, chữ “Không” và chữ “Hao”',C_TAIL,'việc không đưa ra lời luận theo vế giữa mục Thiên Phủ',C_ZONE('quan_loc'),C_CO1,C_SCOPE])].join(' '),
  cautionVi:CAUTION('favourable','quan_loc'),
  detailVi:`Câu “Tử Vi đồng văn võ thanh danh” là một vế của mục Thiên Phủ trong cung Quan Lộc; “văn võ” là đường văn và đường võ, “thanh danh” là tiếng tăm. Câu mở đầu mục Thiên Phủ nói Thiên Phủ nhập miếu thì đường văn, đường võ đều tốt; câu mở đầu mục Tử Vi nói Tử Vi miếu vượng gặp Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi, Thiên Việt thì địa vị lên tới bậc phong hầu, phong bá. Hai câu ấy là lời luận cát lợi gắn với độ sáng, ${NOT_EVAL}; không mục nào có vế bất lợi gắn với độ sáng cho cặp sao này. ${SCOPE_ALT('thien_phu','tu_vi','cả hai câu mở đầu đều cùng chiều cát lợi với lời luận này')} Mục Thiên Phủ còn có vế về Thiên Phủ đồng cung Liêm Trinh hoặc Vũ Khúc; vế ấy không ứng khi Thiên Phủ đồng cung Tử Vi. ${NO_COND}`,
  relationNoticeVi:`Lời luận này thuộc mục Thiên Phủ. Mục Tử Vi trong cung Quan Lộc cũng có câu riêng về cặp sao này, cùng chiều cát lợi; ${NEVER_NET} Sách không nói rõ câu mở đầu của mỗi mục có còn áp dụng khi sao ấy đồng cung chính tinh khác hay không; theo cách hiểu khác với quy ước của dự án, các câu mở đầu ấy, đều cát lợi, cũng áp dụng cho cặp sao này.`,
  attributionVi:ATTR('thien_phu','quan_loc'),sourceDisclosureVi:DISC('quan_loc')}},
];
// ---- Tử Tức: Tử Vi entry J2:605-606
const TT_SUP=CO1('tu_tuc','Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Lộc Tồn','số con (có câu tùy độ sáng, có câu nói “phá sát” hay “chư sát” mà chưa xác định rõ)',
 'Kình Dương, Đà La, Hỏa Tinh và Linh Tinh cũng có mục riêng trong cùng phần Tử Tức với lời luận tùy độ sáng; theo cách đọc các vế về sát tinh ở trên, chúng đã làm lời luận này không áp dụng.');
const TT_ADV='lời bất lợi của các vế về sát tinh nói trên (chỉ được một đôi con; ít con)';
const TT=[
 {unitId:'P2:tu_vi:tu_tuc:1',polarity:'neutral',editorial:{
  paragraphs:['Toàn Thư luận Tử Vi ở cung Tử Tức: đồng cung Phá Quân thì “tam nhân”, tức có ba người con.'],
  conditionVi:`${PAIRCOND('tu_vi','pha_quan','tu_tuc',[2,8])} ${TOPIC.tu_tuc}`,
  exclusionVi:[OPEN('tu_tuc'),
   `Các vế về sát tinh: trong mục Tử Vi, sau vế Tả Phù, Hữu Bật, Văn Xương, Văn Khúc và trước câu trên, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp chỉ nhất song”: gặp ${SIX} thì chỉ được một đôi con (giữa vế ấy và câu trên còn một vế về con vợ lẽ, con nuôi, nói ở phần chi tiết). Mục Phá Quân, sao đồng cung, ở cuối mục, sau vế Liêm Trinh, ghi “kiến Dương Đà tương sinh hữu chế, vô chế kiến Không Kiếp Hỏa Đà thiểu tử”: gặp Kình Dương, Đà La mà có “tương sinh”, “có chế” (được chế ngự); không có chế mà gặp Địa Không, Địa Kiếp, Hỏa Tinh, Đà La thì ít con. “Hỏa Đà” ở đây được đọc là Hỏa Tinh và Đà La (cách đọc của dự án; cách đọc khác coi đó là chữ chép nhầm của “Hỏa Linh”, và kết quả không đổi vì sáu sát tinh đều được xét); “kiến” được hiểu là ở ngay cung Tử Tức; ứng dụng chưa xét các điều kiện “tương sinh”, “có chế” của câu này. Khi một trong sáu sao này ở ngay cung Tử Tức, lời bất lợi ấy chi phối và lời luận trên không áp dụng. Sách không nói rõ các vế ấy áp dụng cho cả mục hay chỉ cho vế đứng ngay trước nó; ở đây chúng được hiểu là áp dụng cho cả mục. Theo cách hiểu khác, vế của mục Tử Vi chỉ gắn với vế Tả Phù, Hữu Bật, Văn Xương, Văn Khúc và câu cuối mục Phá Quân chỉ gắn với vế Liêm Trinh, nên không gắn với lời luận này; khi đó Kình Dương, Đà La, Hỏa Tinh, Linh Tinh chỉ làm lời luận không được đưa ra qua mục riêng của chúng (nói dưới đây), còn Địa Không, Địa Kiếp không làm lời luận thay đổi.`,
   OPP('tu_tuc',TT_ADV),TRINE('tu_tuc',TT_ADV,true),TT_SUP,
   'Mục Tử Vi còn có hai vế khi gặp Tả Phù, Hữu Bật, Văn Xương, Văn Khúc (một vế với con số khác câu trên, một vế về con cái sang quý); các trường hợp ấy đã nằm trong điều kiện trên.',
   CLOSE(['cách đọc chữ “kiến” và cách đọc tên sao viết tắt “Hỏa Đà”',C_TAIL,'việc xét cả cung đối diện theo câu mở đầu cung Tử Tức và không xét hai cung tam hợp',C_CO1,C_SCOPE,'việc dựa vào các bảng độ sáng mà dự án đang lưu để coi câu mở đầu mục Phá Quân không ứng ở Sửu, Mùi'])].join(' '),
  cautionVi:CAUTION('neutral','tu_tuc'),
  detailVi:`Câu “Phá Quân đồng tam nhân” là một vế của mục Tử Vi trong cung Tử Tức; “tam nhân” là ba người. Câu mở đầu mục Tử Vi nói về số con khi Tử Vi miếu vượng, với con số khác câu này; theo quy ước của dự án, câu ấy không chi phối cặp sao mà mục Tử Vi có câu riêng, và vế độ sáng của nó ${NOT_EVAL}. Theo cách hiểu khác, câu ấy cũng áp dụng cho cặp sao này; Tử Vi ở Sửu, Mùi được hai trong ba bảng độ sáng mà dự án đang lưu xếp vào bậc miếu, nên con số ấy có thể được nêu cùng câu này, và các con số không được gộp hay cộng trừ với nhau. Câu mở đầu mục Phá Quân nói về số con khi Phá Quân nhập miếu và gọi đó là những người con cương cường (“cương cường chi tử”), cùng con số với câu này; Phá Quân đồng cung Tử Vi chỉ ở Sửu hoặc Mùi, và không bảng độ sáng nào mà dự án đang lưu xếp Phá Quân ở hai cung này vào bậc miếu, nên vế ấy không làm lời luận này thay đổi; việc dựa vào các bảng độ sáng chưa được chấp nhận ấy là quy ước của dự án. Theo khuyến nghị về chữ “có chế” ở câu cuối mục Phá Quân, có Tử Vi, Thiên Phủ hoặc Thiên Lương trong cung là có chế, nên với cặp sao này vế “không có chế … ít con” có thể không chạm tới lời luận này; lời bất lợi ấy vẫn được nêu ở phần loại trừ, và vế của mục Tử Vi đã loại trừ cùng sáu sao. Sau vế “chỉ nhất song”, mục Tử Vi còn ghi “bất nhiên thiên thất sinh giả đa, hoặc chiêu tự tử cư trưởng”, tức nếu không thì con do vợ lẽ sinh ra nhiều, hoặc nhận con nuôi làm con trưởng; sách không nói rõ vế này gắn với vế nào, nên vế này ${NOT_EVAL}. ${NO_COND}`,
  relationNoticeVi:`Lời luận này thuộc mục Tử Vi. Mục Phá Quân trong cung Tử Tức cũng có câu riêng về cặp sao này, cùng con số; ${NEVER_NET} Sách không nói rõ câu mở đầu mục Tử Vi, một câu tùy độ sáng với con số khác, có còn áp dụng khi Tử Vi đồng cung Phá Quân hay không; theo cách hiểu khác với quy ước của dự án, câu ấy cũng áp dụng cho cặp sao này. ${L601} ${L604}`,
  attributionVi:ATTR('tu_vi','tu_tuc'),sourceDisclosureVi:DISC('tu_tuc')}},
];
export const EDITORIALS={'quan-loc-g-cohort':QL,'tu-tuc-g-cohort':TT};
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const HAN=/[㐀-鿿豈-﫿]/u, CODES=/\b(?:J2|MDC|P2|CO-1|EX-1|SCOPE-1|R-GRADE|KIAN|SISHA|KONG|HAO|B3-ADJ|D-1|D-8a?|L-10)\b/u;
// The Tử Vi limbs 加羊陀火鈴平常 (J2:738) and 加羊陀火鈴空劫只一雙 (J2:605) are mid-entry: neither may be called the end of the Tử Vi entry.
const MIDLIMB=/cuối mục Tử Vi/u;
export function lint(e){
 const out=[];
 if(FIELDS.some(f=>[e[f]].flat().some(t=>MIDLIMB.test(t))))out.push('a mid-entry Tử Vi limb is called the end of its entry');
 for(const f of FIELDS)for(const t of [e[f]].flat()){
  if(typeof t!=='string'||!t.trim())out.push(`${f}: empty`);
  else{if(t.length>4000)out.push(`${f}: ${t.length} characters`);if(HAN.test(t))out.push(`${f}: Han character`);if(CODES.test(t))out.push(`${f}: internal code`);
   if(PUBLIC_RIGHTS_WORDING.test(t.normalize('NFC')))out.push(`${f}: rights wording`);if(releasePredictionFindings(t).length)out.push(`${f}: prediction ${JSON.stringify(releasePredictionFindings(t))}`);}
 }
 return out;
}
export function build(cohortId){
 const c=COHORTS[cohortId],packet=JSON.parse(lf(c.packet));
 const pending=packet.units.some(u=>u.encodeStatus==='READY_PENDING_DECISION');
 const sources=[...c.lines.map(span),
  file('P2-PACKET',c.packet,'frozen source unit'),
  file('P1-RELATIONS','docs/knowledge/research/v3-domain-rulings-p1/relations.json','runtime relations and separate cell-dispute signals'),
  file('P1-CONVENTIONS','docs/knowledge/research/v3-domain-rulings-p1/conventions.json','source convention registry'),
  file('P2-CONVENTIONS','docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json','frozen P2 alternatives'),
  file('EDITORIAL-POLICY','docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md','editorial qualifications'),
  file('P6-PRESENTATION','docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json','presentation contract'),
  ...(pending?[file('DECISION-RECORD:P2-SETS',REC,'AI_DELEGATED_DOMAIN_DECISION record (pinned; inactive until on origin/main)')]:[])];
 const ALL=sources.map(s=>s.id),E=EDITORIALS[cohortId];
 if(JSON.stringify(E.map(x=>x.unitId))!==JSON.stringify(packet.units.map(u=>u.unitId)))throw Error('BATCH_G_COHORT_IDENTITY '+cohortId);
 for(const e of E){const bad=lint(e.editorial);if(bad.length)throw Error(`BATCH_G_TEXT ${e.unitId}: ${bad.join('; ')}`);
  if(e.polarity!==packet.units.find(u=>u.unitId===e.unitId).valence.toLowerCase())throw Error('BATCH_G_POLARITY '+e.unitId);}
 return {schema:'b3.v3-wave-editorial-candidates/2',cohortId,
  about:`Private draft editorial preparation for the batch-G ${c.palace} units (research packet ${c.packet}); units naming MDC-P2SETS/1 keys are READY_PENDING_DECISION and cite the AUTHORITY_V2 P2-SETS record; no editorial approval or release decision.`,
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:c.packet,sha256:sha(lf(c.packet))},sources,
  candidates:packet.units.map(u=>{const e=E.find(x=>x.unitId===u.unitId);
   return {unitId:u.unitId,editorialVersion:`${cohortId}-vi/1`,
    ...(u.encodeStatus==='READY_PENDING_DECISION'?{servedUnder:{decisions:[...u.blockers],adoptionRecordSha256s:[sha(raw(REC))]}}:{}),
    editorial:e.editorial,scope:'STAR_PLACEMENT',
    anchors:{hostStarId:u.starId,functionPalaceId:u.palace,cohostStarIds:[u.cohostStarId],cohostMode:'ALL_OF'},
    sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(e.editorial[field])),sourceIds:ALL}))};})};
}
const out=id=>ROOT+`docs/engineering/release-preparation/${id}/candidates.authored.json`;
const text=id=>JSON.stringify(build(id),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 let stale=0;
 for(const id of Object.keys(COHORTS)){
  if(mode==='--write'){mkdirSync(ROOT+`docs/engineering/release-preparation/${id}`,{recursive:true});writeFileSync(out(id),text(id));}
  else{let cur=null;try{cur=readFileSync(out(id),'utf8').replaceAll('\r\n','\n');}catch{}if(cur!==text(id)){console.error('BATCH_G_CANDIDATES_STALE '+id);stale++;}}
  console.log(`${id}/candidates.authored.json ${mode==='--write'?'written':'checked'}`);
 }
 if(stale)process.exit(1);
}
