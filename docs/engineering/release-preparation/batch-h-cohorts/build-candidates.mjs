// Builds the two batch-H cohort files (phu-mau-h-cohort, tu-tuc-h-cohort /candidates.authored.json): Vietnamese editorial drafts for the
// 2 units of docs/knowledge/research/v3-p2-batch-h-units, every source pin computed from the committed bytes. Drafting only: no review,
// approval or release decision is written here. Both units name a MDC-P2SETS/1 key and cite the AUTHORITY_V2 record
// docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json in servedUnder. House style of batch G (../batch-g-cohorts/build-candidates.mjs)
// and of its approved REVISIONS-23 text successors, with every lesson of the batch-E / F / G reviews: each EX-1 reading said exactly as
// encoded (a tail that directly follows the clause binds it under both readings); every tail described by its exact position in the line;
// every project convention (EX-1 attachment, opposite-palace HOST_ONLY, CO-1 REPORT_BOTH, SCOPE-1 with the polarity of the opening it
// leaves out, the brightness-table seat choice, the 四殺 reading) named with its alternative and listed in the closing sentence; adverse
// readings listed only from the limbs that bind THIS pair, each with its own condition; no internal codes, no rights status, no gating
// sentences, no Han characters, no quotation of an unreleased peer pair clause (named only by its direction); the section notices
// (Phụ Mẫu J2:818; Tử Tức J2:601 and J2:604 with 必然絕祀 given verbatim in Hán-Việt and its luminary arm, Thái Âm being in Tử Tức).
// The builder refuses a served string with a Han character, an internal code, a prediction finding, a rights word or over 4000 characters.
//   node docs/engineering/release-preparation/batch-h-cohorts/build-candidates.mjs --write | --check
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {canonicalJson} from '../../../../backend/src/knowledge/stars/starContent.js';
import {releasePredictionFindings} from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';
import {PUBLIC_RIGHTS_WORDING} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {SECTION_SCOPE_NOTICES} from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const raw=p=>readFileSync(ROOT+p,'utf8');
const lf=p=>raw(p).replaceAll('\r\n','\n');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const J2='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const RD='docs/knowledge/research/v3-p2-batch-h-units/';
const REC='docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json';
const lines=lf(J2).split('\n');
const span=n=>({id:'J2-'+n,path:J2,startLine:n,endLine:n,sha256:sha(lines[n-1]),fullFileSha256:sha(lf(J2)),hashMethod:'LF_SPAN_NO_TERMINAL_LF',original:lines[n-1],sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'});
const file=(id,path,role)=>({id,path,sha256:sha(raw(path)),hashMethod:'FULL_FILE_BYTES',role});
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
export const COHORTS={
 'phu-mau-h-cohort':{packet:RD+'phu-mau-units-h.json',palace:'phu_mau',lines:[818,825,828,...range(836,845)],soloIds:[]},
 'tu-tuc-h-cohort':{packet:RD+'tu-tuc-units-h.json',palace:'tu_tuc',lines:[601,604,607,614,615,...range(623,630)],soloIds:[]},
};
// ---- shared house-style sentences (batch G / REVISIONS-23 wording)
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const PV={phu_mau:'Phụ Mẫu',tu_tuc:'Tử Tức'};
const SV={thai_am:'Thái Âm',thien_dong:'Thiên Đồng',thien_co:'Thiên Cơ'};
const BV={1:'Tý',3:'Dần',7:'Ngọ',9:'Thân'};
const REAL={phu_mau:'về cha mẹ thực tế',tu_tuc:'về con cái thực tế'};
const CAUTION=(pol,p)=>pol==='favourable'?`Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn ${REAL[p]}. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.`
 :`Đây là lời luận của sách cổ, không phải lời đoán chắc chắn ${REAL[p]}. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.`;
const OPEN=p=>`Các sao dưới đây được xét khi chúng ở ngay cung ${PV[p]}, trừ khi có nói khác.`;
const OPP=(p,adverse)=>`Sao chỉ ở cung đối diện (đối cung): ${p==='tu_tuc'?'câu mở đầu cung Tử Tức dặn xem cả cung đối diện có xung hình hay không, nhưng không nói các sao ở đối cung có làm các vế về sát tinh áp dụng hay không.':'sách không nói rõ các sao gặp phải có gồm sao ở đối cung hay không.'} Khi ${SIX} chỉ ở đối cung mà không ở cung ${PV[p]}, lời luận không được đưa ra; đây là cách làm thận trọng của dự án. Theo cách hiểu tính cả đối cung, ${adverse} sẽ áp dụng. Theo cách hiểu chỉ xét ngay cung ${PV[p]}, sao ở đối cung không được tính và lời luận vẫn được đưa ra.`;
const TRINE=(p,adverse)=>`Sao chỉ ở hai cung tam hợp: khi các sao này chỉ ở hai cung tam hợp với cung ${PV[p]}, ứng dụng không xét đến; lời luận vẫn có thể được đưa ra. Theo cách hiểu tính cả tam phương tứ chính, ${adverse} sẽ áp dụng; các lời luận ấy được nêu ra ở đây, không bị bỏ qua.`;
const NOT_EVAL='chưa được xét, nhưng được nêu rõ ở đây';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
const NEVER_NET='mỗi câu là lời luận riêng của mục ấy và không được gộp hay cộng trừ với nhau.';
const ATTR=(host,p)=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${SV[host]} trong phần cung ${PV[p]}.`;
const DISC=p=>`Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung ${PV[p]}), dựa trên bản chép iztro.`;
const PAIRCOND=(h,c,p,b)=>`${SV[h]} và ${SV[c]} phải cùng ở cung ${PV[p]} (hai sao này chỉ đồng cung ở ${BV[b[0]]} hoặc ${BV[b[1]]}).`;
const CO1=(p,list,what,malNote)=>`${list}: khi một trong các sao này ở cung ${PV[p]}, mục của sao ấy trong cùng phần có lời luận riêng về ${what}, nên lời luận không được đưa ra. ${malNote} Sách không nói lời luận nào chi phối khi hai mục cùng ứng; việc không đưa ra lời luận trong trường hợp này là quy ước của dự án, và theo cách hiểu khác thì cả hai lời luận được nêu cùng nhau, không gộp hay cộng trừ.`;
const CLOSE=(items)=>`Các điểm sau là quy ước của dự án do AI đề xuất, không phải lời của sách và chưa được chủ dự án chấp thuận; cách hiểu khác của từng điểm đã nêu ở trên: ${items.map((x,i)=>`(${i+1}) ${x}`).join('; ')}.`;
const C_TAIL='cách đọc các vế về sát tinh (áp dụng cho cả mục hay chỉ cho vế đứng ngay trước)';
const C_CO1='việc không đưa ra lời luận khi một sao phụ hay một sát tinh có mục riêng trong cùng phần';
const C_SCOPE='việc coi câu mở đầu của mục là lời luận dành cho sao đứng một mình, không chi phối câu riêng của cặp sao';

// ---- Phụ Mẫu: Thái Âm entry J2:828; co-host Thiên Đồng entry J2:825; section notice J2:818 (P-D).
const PM_ADV='lời bất lợi của các vế về sát tinh nói trên (tùy sao: khắc mẹ, nếu không thì làm con nuôi nhà khác, rời bỏ tổ tông, và phải bái thêm cha mẹ khác khi là Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh; cha mẹ không được vẹn toàn khi là bất kỳ sao nào trong sáu sao)';
const PM_SUP=CO1('phu_mau','Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn, Thiên Khôi, Thiên Việt','cha mẹ (có câu tùy độ sáng, có câu chỉ khi sao ấy đứng một mình, có câu nói “gia cát tinh” hay “tương sinh”)',
 'Kình Dương, Đà La, Hỏa Tinh và Linh Tinh cũng có mục riêng trong cùng phần Phụ Mẫu với lời luận riêng về cha mẹ, phần lớn bất lợi (có vế nhẹ hơn khi gặp cát tinh); theo cách đọc các vế về sát tinh ở trên, chúng đã làm lời luận này không áp dụng.');
const PM=[
 {unitId:'P2:thai_am:phu_mau:6',polarity:'favourable',editorial:{
  paragraphs:['Toàn Thư luận Thái Âm ở cung Phụ Mẫu: đồng cung Thiên Đồng thì “cực mỹ”, tức rất tốt đẹp.'],
  conditionVi:`${PAIRCOND('thai_am','thien_dong','phu_mau',[1,7])} Lời luận nói về cha mẹ theo cách luận của sách cổ; sách chỉ nói “cực mỹ” (rất tốt đẹp) mà không nói rõ tốt đẹp về điều gì, và lời luận không mở rộng thành lời khẳng định cho toàn bộ lá số.`,
  exclusionVi:[OPEN('phu_mau'),
   `Các vế về sát tinh: trong mục Thái Âm, ngay sau câu mở đầu và trước các vế về sao đồng cung, sách ghi “gia Dương Đà Hỏa Linh khắc mẫu, bất nhiên quá phòng khí tổ”: gặp Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh thì khắc mẹ, nếu không thì phải làm con nuôi nhà khác, rời bỏ tổ tông. Mục Thiên Đồng, sao đồng cung, ngay sau câu mở đầu ghi “gia tứ sát trùng bái phụ mẫu”, và ở cuối mục, sau vế Thiên Lương, ghi “gia Dương Đà Hỏa Linh Không Kiếp phụ mẫu bất toàn”: gặp tứ sát (theo cách đọc mà dự án dùng, dựa vào chỗ sách nêu “tứ sát” tách riêng khỏi “Không Kiếp”: Kình Dương, Đà La, Hỏa Tinh, Linh Tinh) thì phải bái thêm cha mẹ khác (nhận cha mẹ nuôi); gặp ${SIX} thì cha mẹ không được vẹn toàn. Theo cách hiểu khác, Địa Không, Địa Kiếp có thể được tính thêm vào “tứ sát” như một nhóm rộng hơn chưa xác định; với lời luận này kết quả không đổi, vì vế cuối mục Thiên Đồng đã gồm hai sao ấy. Khi một trong sáu sao này ở ngay cung Phụ Mẫu, lời bất lợi tương ứng với sao ấy chi phối và lời luận trên không áp dụng. Sách không nói rõ các vế ấy áp dụng cho cả mục hay chỉ cho vế đứng ngay trước nó; ở đây chúng được hiểu là áp dụng cho cả mục. Theo cách hiểu khác, vế của mục Thái Âm và vế thứ nhất của mục Thiên Đồng chỉ gắn với câu mở đầu của mục mình, còn vế cuối mục Thiên Đồng chỉ gắn với vế Thiên Lương, nên các vế ấy không gắn với lời luận này; khi đó Kình Dương, Đà La, Hỏa Tinh, Linh Tinh chỉ làm lời luận không được đưa ra qua mục riêng của chúng (nói dưới đây), còn Địa Không, Địa Kiếp không làm lời luận thay đổi.`,
   OPP('phu_mau',PM_ADV),TRINE('phu_mau','lời bất lợi tương ứng của các vế về sát tinh nói trên (tùy sao, như ở đoạn đối cung)'),PM_SUP,
   CLOSE(['cách đọc chữ “tứ sát”',C_TAIL,'việc chỉ xét các sao ở ngay cung Phụ Mẫu và ở đối cung, không xét hai cung tam hợp',C_CO1,C_SCOPE])].join(' '),
  cautionVi:CAUTION('favourable','phu_mau'),
  detailVi:`Câu “Thiên Đồng đồng cực mỹ” là vế cuối của mục Thái Âm trong cung Phụ Mẫu; trong dòng chép, câu này đứng liền sau vế Thiên Cơ mà không có dấu ngắt, và ở đây được đọc là một vế riêng. “Cực mỹ” là rất tốt đẹp. Câu mở đầu mục Thái Âm nói Thái Âm nhập miếu thì không khắc; đó là lời luận cát lợi gắn với độ sáng, ${NOT_EVAL}. Theo quy ước của dự án, câu mở đầu ấy là lời luận riêng, không chi phối câu riêng của cặp sao; sách không nói rõ điều này. Theo cách hiểu khác, câu ấy cũng áp dụng cho cặp sao này; câu ấy cùng chiều cát lợi với lời luận này, và các câu được nêu cùng nhau, không gộp hay cộng trừ. Câu mở đầu mục Thiên Đồng chỉ nói khi Thiên Đồng đứng một mình ở đất miếu vượng, nên không ứng khi Thiên Đồng đồng cung Thái Âm. Mục Thái Âm còn có vế về Thái Âm đồng cung Thái Dương (với điều kiện không gặp tứ sát) và vế về Thái Âm đồng cung Thiên Cơ; các vế ấy không ứng khi Thái Âm đồng cung Thiên Đồng. Câu mở đầu phần Phụ Mẫu nói Thái Âm ở cung hãm thì chủ khắc mẹ trước; lời cảnh báo chung ấy được nêu kèm ở phần liên hệ dưới đây, có thể ứng với lá số có cặp sao này, và không được gộp hay cộng trừ với lời luận này. ${NO_COND}`,
  relationNoticeVi:`Lời luận này thuộc mục Thái Âm. Mục Thiên Đồng trong cung Phụ Mẫu cũng có câu riêng về cặp sao này, cùng chiều cát lợi; ${NEVER_NET} Sách không nói rõ câu mở đầu mục Thái Âm có còn áp dụng khi Thái Âm đồng cung chính tinh khác hay không; theo cách hiểu khác với quy ước của dự án, câu mở đầu ấy, cát lợi, cũng áp dụng cho cặp sao này. Câu mở đầu phần Phụ Mẫu còn ghi “tiên hữu bản cung mỗ tinh chủ hình khắc, hựu gia ác sát đích dĩ hình khắc đoán chi”: sao ở bản cung đã chủ hình khắc mà gặp thêm “ác sát” thì đoán là hình khắc; “ác sát” là những sao nào chưa được xác định, nên câu này chỉ được nêu kèm, không phải điều kiện. ${SECTION_SCOPE_NOTICES.phu_mau.text}`,
  attributionVi:ATTR('thai_am','phu_mau'),sourceDisclosureVi:DISC('phu_mau')}},
];
// ---- Tử Tức: Thiên Cơ entry J2:607; co-host Thái Âm entry J2:614-615; section notices J2:601 (T-D) and J2:604.
const TT_ADV='lời bất lợi của các vế về sát tinh nói trên (hoàn toàn không có con; ít con)';
const TT_SUP=CO1('tu_tuc','Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Lộc Tồn','số con (có câu tùy độ sáng, có câu nói “phá sát” hay “chư sát” mà chưa xác định rõ)',
 'Kình Dương, Đà La, Hỏa Tinh và Linh Tinh cũng có mục riêng trong cùng phần Tử Tức với lời luận tùy độ sáng; theo cách đọc các vế về sát tinh ở trên, chúng đã làm lời luận này không áp dụng.');
const L604_LUMINARY='Lời cổ nhân của cung Tử Tức (Tử Vi Đẩu Số Toàn Thư, quyển 2): sách viết rằng chuyên xem hình sát thủ bản cung mà không có chế hóa tương sinh thì sách luận là tất yếu tuyệt tự, không có con nối dõi. Sách lại viết “nhật sinh tối phạ Thái Âm lâm, dạ sinh tối phạ Thái Dương chiếu, thử tinh nhược tại nhi nữ cung phương khủng vô nhi”, tức sinh ban ngày sợ nhất Thái Âm lâm, sinh ban đêm sợ nhất Thái Dương chiếu; sao ấy nếu ở cung con cái thì e không có con. Với cặp sao này Thái Âm luôn ở cung Tử Tức, nên vế về người sinh ban ngày có thể ứng với lá số có cặp sao này. Sách dùng chữ “tất nhiên”, tức tất yếu, cho vế thứ nhất và chữ “e” (khủng) cho vế thứ hai; sự khác biệt ấy được giữ nguyên. Ứng dụng chưa xác định được điều kiện của câu này (“hình sát”, “chế hóa tương sinh”, ranh giới giữa sinh ban ngày và sinh ban đêm, phạm vi của chữ “chiếu” và sao mà chữ “thử tinh” chỉ tới), nên đây là một câu của sách cổ được nêu kèm, không loại bỏ hay thay đổi luận giải trên, và không phải là dự đoán chắc chắn.';
const TT=[
 {unitId:'P2:thien_co:tu_tuc:7',polarity:'neutral',editorial:{
  paragraphs:['Toàn Thư luận Thiên Cơ ở cung Tử Tức: đồng cung Thái Âm thì “nhị tam nhân”, tức có hai, ba người con.'],
  conditionVi:`${PAIRCOND('thien_co','thai_am','tu_tuc',[3,9])} Lời luận nói về đường con cái theo cách luận của sách cổ; con số trong câu là cách nói truyền thống của sách.`,
  exclusionVi:[OPEN('tu_tuc'),
   `Các vế về sát tinh: ngay sau câu trên, ở cuối mục Thiên Cơ, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp toàn vô tử”: gặp ${SIX} thì sách luận là hoàn toàn không có con. Mục Thái Âm, sao đồng cung, ở cuối mục, sau vế độ sáng nói dưới đây, ghi “gia Dương Đà Hỏa Linh Không Kiếp tử thiểu”: gặp sáu sao ấy thì ít con. Khi một trong sáu sao này ở ngay cung Tử Tức, lời bất lợi “hoàn toàn không có con” của mục Thiên Cơ chi phối và lời luận trên không áp dụng. Sách không nói rõ câu cuối mục áp dụng cho cả mục hay chỉ cho vế đứng ngay trước nó; câu cuối mục Thiên Cơ đứng ngay sau lời luận này, nên theo cả hai cách hiểu câu ấy đều gắn với lời luận này. Câu cuối mục Thái Âm được hiểu là áp dụng cho cả mục; nếu nó chỉ gắn với vế đứng ngay trước, kết quả cũng không đổi vì câu cuối mục Thiên Cơ đã xét cùng sáu sao.`,
   'Vế độ sáng của mục Thái Âm: mục Thái Âm trong cùng phần, sau các vế về sao đồng cung, có một vế tùy độ sáng nói Thái Âm ở đất miếu thì không khắc, ở cung hãm thì có khắc. Sách không nói rõ vế ấy áp dụng cho cả mục hay chỉ cho vế đứng ngay trước; ở đây nó được hiểu là áp dụng cho cả mục. Ở Dần, một trong ba bảng độ sáng mà dự án đang lưu xếp Thái Âm vào đất hãm, nên ở Dần lời luận không được đưa ra. Ở Thân, không bảng nào trong ba bảng ấy xếp Thái Âm vào đất hãm, nên lời luận vẫn được đưa ra. Độ sáng chưa có bảng được chấp nhận, nên cách chọn này là quy ước của dự án; theo cách làm thận trọng hơn thì lời luận không được đưa ra ở cả hai cung, theo cách xét độ sáng bằng một bảng được chấp nhận thì kết quả do bảng ấy quyết định, còn theo cách hiểu vế ấy chỉ gắn với vế đứng ngay trước thì nó không chạm tới lời luận này.',
   OPP('tu_tuc',TT_ADV),TRINE('tu_tuc',TT_ADV),TT_SUP,
   CLOSE([C_TAIL,'việc xét cả cung đối diện theo câu mở đầu cung Tử Tức và không xét hai cung tam hợp',C_CO1,C_SCOPE,'cách đọc vế độ sáng của mục Thái Âm và việc dựa vào các bảng độ sáng mà dự án đang lưu cho hai cung Dần, Thân'])].join(' '),
  cautionVi:CAUTION('neutral','tu_tuc'),
  detailVi:`Câu “Thái Âm đồng nhị tam nhân” là một vế của mục Thiên Cơ trong cung Tử Tức; “nhị tam nhân” là hai, ba người. Câu mở đầu mục Thiên Cơ trong cung Tử Tức (Tử Vi Đẩu Số Toàn Thư, quyển 2) nói về số con khi Thiên Cơ miếu vượng, với con số khác câu này, kèm một vế về con do vợ lẽ sinh. Theo quy ước của dự án, câu ấy không chi phối cặp sao mà mục Thiên Cơ có câu riêng; ứng dụng không xét câu ấy và không xét độ sáng của Thiên Cơ cho câu ấy, nên con số của câu ấy không được đưa ra cùng lời luận này. Theo cách hiểu khác, câu ấy cũng áp dụng cho cặp sao này khi Thiên Cơ miếu vượng; ứng dụng chưa xét cách hiểu ấy, nên nó chỉ được nêu ở đây, và các con số không được gộp hay cộng trừ với nhau. Câu mở đầu mục Thái Âm cũng là một câu tùy độ sáng, với con số riêng, một vế cát lợi khi Thái Âm miếu vượng và một vế bất lợi về con cái khi Thái Âm hãm địa; theo cùng quy ước, câu ấy không chi phối lời luận này và ${NOT_EVAL}. Theo cách hiểu khác, câu ấy cũng áp dụng cho cặp sao này; vế bất lợi của nó chỉ có thể ứng ở Dần, nơi lời luận đã không được đưa ra, vì ở Thân không bảng độ sáng nào mà dự án đang lưu xếp Thái Âm vào đất hãm. Mục Thiên Cơ còn có các vế về Thiên Cơ đồng cung Cự Môn hoặc Thiên Lương; các vế ấy không ứng khi Thiên Cơ đồng cung Thái Âm. Riêng vế về Thiên Lương, dòng chép đặt cặp Thiên Cơ, Thiên Lương ở cung Dần và ở cung Thân, trong khi hai sao này chỉ đồng cung ở Thìn hoặc Tuất; vì vậy vế ấy không thể ứng như được chép, và có thể là chỗ chép lẫn với vế của một cặp sao khác. Điểm nghi về văn bản này được nêu ra ở đây, không bị bỏ qua, và không làm thay đổi lời luận trên. ${NO_COND}`,
  relationNoticeVi:`Lời luận này thuộc mục Thiên Cơ. Mục Thái Âm trong cung Tử Tức cũng có câu riêng về cặp sao này, với con số khác nhưng không trái với câu này; ${NEVER_NET} Sách không nói rõ câu mở đầu mục Thiên Cơ, một câu tùy độ sáng với con số khác, có còn áp dụng khi Thiên Cơ đồng cung Thái Âm hay không; theo cách hiểu khác với quy ước của dự án, câu ấy cũng áp dụng cho cặp sao này; ứng dụng chưa xét cách hiểu ấy. ${SECTION_SCOPE_NOTICES.tu_tuc.text} ${L604_LUMINARY}`,
  attributionVi:ATTR('thien_co','tu_tuc'),sourceDisclosureVi:DISC('tu_tuc')}},
];
export const EDITORIALS={'phu-mau-h-cohort':PM,'tu-tuc-h-cohort':TT};
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const HAN=/[㐀-鿿豈-﫿]/u, CODES=/\b(?:J2|MDC|P2|CO-1|EX-1|SCOPE-1|R-GRADE|KIAN|SISHA|KONG|HAO|B3-ADJ|D-1|D-8a?|L-10)\b/u;
// The mid-entry limbs (Thái Âm J2:828 加…克母, Thiên Đồng J2:825 加四殺…) must never be called the end of their entry.
const MIDLIMB=/cuối mục Thái Âm, sách ghi “gia Dương Đà Hỏa Linh khắc mẫu|cuối mục Thiên Đồng ghi “gia tứ sát/u;
export function lint(e){
 const out=[];
 if(FIELDS.some(f=>[e[f]].flat().some(t=>MIDLIMB.test(t))))out.push('a mid-entry limb is called the end of its entry');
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
 if(JSON.stringify(E.map(x=>x.unitId))!==JSON.stringify(packet.units.map(u=>u.unitId)))throw Error('BATCH_H_COHORT_IDENTITY '+cohortId);
 for(const e of E){const bad=lint(e.editorial);if(bad.length)throw Error(`BATCH_H_TEXT ${e.unitId}: ${bad.join('; ')}`);
  if(e.polarity!==packet.units.find(u=>u.unitId===e.unitId).valence.toLowerCase())throw Error('BATCH_H_POLARITY '+e.unitId);}
 return {schema:'b3.v3-wave-editorial-candidates/2',cohortId,
  about:`Private draft editorial preparation for the batch-H ${c.palace} unit (research packet ${c.packet}); the unit names MDC-P2SETS/1 keys, is READY_PENDING_DECISION and cites the AUTHORITY_V2 P2-SETS record; no editorial approval or release decision.`,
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
  else{let cur=null;try{cur=readFileSync(out(id),'utf8').replaceAll('\r\n','\n');}catch{}if(cur!==text(id)){console.error('BATCH_H_CANDIDATES_STALE '+id);stale++;}}
  console.log(`${id}/candidates.authored.json ${mode==='--write'?'written':'checked'}`);
 }
 if(stale)process.exit(1);
}
