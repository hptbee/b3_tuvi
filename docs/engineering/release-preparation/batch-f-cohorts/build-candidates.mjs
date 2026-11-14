// Builds the five batch-F cohort files (phu-mau-f-cohort, phuc-duc-f-cohort, tai-bach-f-cohort, phu-the-f-cohort, tu-tuc-f-cohort
// /candidates.authored.json): Vietnamese editorial drafts for the 10 units of docs/knowledge/research/v3-p2-batch-f-units, every source pin
// computed from the committed bytes. Drafting only: no review, approval or release decision is written here. Units that name a MDC-P2SETS/1
// key cite the AUTHORITY_V2 record docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json in servedUnder; the presence-only units carry no
// servedUnder. House style of batch E (../batch-e-cohorts/build-candidates.mjs) with the lessons of its reviews: every EX-1 reading said
// exactly as encoded (a tail that directly follows the clause binds it under both readings), every project convention named with its
// alternative and listed in the closing sentence, the opposite-palace HOST_ONLY outcome and the CO-1 REPORT_BOTH outcome stated, grade-keyed
// arms "chưa được xét, nhưng được nêu rõ ở đây", no internal codes, no rights status, no Han characters, no quotation of an unreleased
// peer clause (a co-host clause on the same pair is named only by its direction), and the section notices (J2:601 / J2:604, J2:818).
//   node docs/engineering/release-preparation/batch-f-cohorts/build-candidates.mjs --write | --check
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {canonicalJson} from '../../../../backend/src/knowledge/stars/starContent.js';
import {SECTION_SCOPE_NOTICES} from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
import {L604} from '../batch-e-cohorts/build-candidates.mjs';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const raw=p=>readFileSync(ROOT+p,'utf8');
const lf=p=>raw(p).replaceAll('\r\n','\n');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const J2='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const RD='docs/knowledge/research/v3-p2-batch-f-units/';
const REC='docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json';
const lines=lf(J2).split('\n');
const span=n=>({id:'J2-'+n,path:J2,startLine:n,endLine:n,sha256:sha(lines[n-1]),fullFileSha256:sha(lf(J2)),hashMethod:'LF_SPAN_NO_TERMINAL_LF',original:lines[n-1],sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'});
const file=(id,path,role)=>({id,path,sha256:sha(raw(path)),hashMethod:'FULL_FILE_BYTES',role});
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
export const COHORTS={
 'phu-mau-f-cohort':{packet:RD+'phu-mau-units-f.json',palace:'phu_mau',lines:[818,825,828,832,833,...range(836,845)],soloIds:[]},
 'phuc-duc-f-cohort':{packet:RD+'phuc-duc-units-f.json',palace:'phuc_duc',lines:[794,795,802,805,...range(806,814)],soloIds:[]},
 'tai-bach-f-cohort':{packet:RD+'tai-bach-units-f.json',palace:'tai_bach',lines:[638,639,645,...range(653,661)],soloIds:[]},
 'phu-the-f-cohort':{packet:RD+'phu-the-units-f.json',palace:'phu_the',lines:[583,586,...range(592,598)],soloIds:['P2:tham_lang:phu_the:1']},
 'tu-tuc-f-cohort':{packet:RD+'tu-tuc-units-f.json',palace:'tu_tuc',lines:[601,604,605,606,612,622,...range(623,630)],soloIds:[]},
};
// ---- shared house-style sentences
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const PV={phu_mau:'Phụ Mẫu',phuc_duc:'Phúc Đức',tai_bach:'Tài Bạch',phu_the:'Phu Thê',tu_tuc:'Tử Tức'};
const SV={thien_dong:'Thiên Đồng',thai_am:'Thái Âm',thien_luong:'Thiên Lương',vu_khuc:'Vũ Khúc',pha_quan:'Phá Quân',thien_tuong:'Thiên Tướng',that_sat:'Thất Sát',tham_lang:'Tham Lang',liem_trinh:'Liêm Trinh',tu_vi:'Tử Vi',cu_mon:'Cự Môn'};
const BV={1:'Tý',2:'Sửu',3:'Dần',4:'Mão',5:'Thìn',6:'Tỵ',7:'Ngọ',8:'Mùi',9:'Thân',10:'Dậu',11:'Tuất',12:'Hợi'};
const TOPIC={phu_mau:'Lời luận nói về cha mẹ theo cách luận của sách cổ; không mở rộng thành lời khẳng định cho toàn bộ lá số.',
 phuc_duc:'Lời luận nói về phúc phần và sự an vui trong đời theo sách cổ; không mở rộng thành lời khẳng định cho toàn bộ lá số.',
 tai_bach:'Lời luận nói về tiền của, tài lộc (tài bạch) theo sách cổ; không mở rộng thành lời khẳng định cho toàn bộ lá số.',
 phu_the:'Lời luận nói về đường vợ chồng, hôn nhân (cung Phu Thê) theo sách cổ; không mở rộng thành lời khẳng định cho toàn bộ lá số.',
 tu_tuc:'Lời luận nói về đường con cái theo cách luận của sách cổ; con số trong câu là cách nói truyền thống của sách.'};
const REAL={phu_mau:'về cha mẹ thực tế',phuc_duc:'về đời sống thực tế',tai_bach:'về tiền bạc, tài sản thực tế',phu_the:'về người phối ngẫu hay hôn nhân thực tế',tu_tuc:'về con cái thực tế'};
const CAUTION=(pol,p)=>pol==='favourable'?`Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn ${REAL[p]}. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.`
 :pol==='unfavourable'?`Đây là lời luận bất lợi của sách cổ, được nêu đúng mức của sách, không phải lời đoán chắc chắn ${REAL[p]}. Câu này không xóa bỏ các lời luận khác, kể cả lời luận cát lợi, trong lá số.`
 :`Đây là lời luận của sách cổ, không phải lời đoán chắc chắn ${REAL[p]}. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.`;
const OPEN=p=>`Các sao dưới đây được xét khi chúng ở ngay cung ${PV[p]}, trừ khi có nói khác.`;
// Opposite palace: the withholding, the opposite-inclusive reading and the HOST_ONLY alternative are all stated.
const OPP=(p,adverse,unnamed)=>`Sao chỉ ở cung đối diện (đối cung): ${p==='tu_tuc'?'câu mở đầu cung Tử Tức dặn xem cả cung đối diện có xung hình hay không, nhưng không nói các sao ở đối cung có làm câu cuối mục áp dụng hay không.':'sách không nói rõ các sao gặp phải có gồm sao ở đối cung hay không.'} Khi ${SIX} chỉ ở đối cung mà không ở cung ${PV[p]}, lời luận không được đưa ra; đây là cách làm thận trọng của dự án. Theo cách hiểu tính cả đối cung, ${adverse} sẽ áp dụng${unnamed?`; riêng ${unnamed} không có trong câu ấy, nên khi chỉ ở đối cung ${unnamed.includes(',')?'chúng':'sao ấy'} chỉ làm lời luận không được đưa ra`:''}. Theo cách hiểu chỉ xét ngay cung ${PV[p]}, sao ở đối cung không được tính và lời luận vẫn được đưa ra.`;
const TRINE=(p,adverse,many)=>`Sao chỉ ở hai cung tam hợp: khi các sao này chỉ ở hai cung tam hợp với cung ${PV[p]}, ứng dụng không xét đến; lời luận vẫn có thể được đưa ra. Theo cách hiểu tính cả tam phương tứ chính, ${adverse} sẽ áp dụng; ${many?'các lời luận bất lợi ấy':'lời luận bất lợi ấy'} được nêu ra ở đây, không bị bỏ qua.`;
const NOT_EVAL='chưa được xét, nhưng được nêu rõ ở đây';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
const NEVER_NET='mỗi câu là lời luận riêng của mục ấy và không được gộp hay cộng trừ với nhau.';
const ATTR=(host,p)=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${SV[host]} trong phần cung ${PV[p]}.`;
const DISC=p=>`Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung ${PV[p]}), dựa trên bản chép iztro.`;
const PAIRCOND=(h,c,p,b)=>`${SV[h]} và ${SV[c]} phải cùng ở cung ${PV[p]} (hai sao này chỉ đồng cung ở ${BV[b[0]]} hoặc ${BV[b[1]]}).`;
// EX-1: the tail reading, said exactly as encoded.
const EX1_ENTRY=(tailWhere)=>`Sách không nói rõ câu cuối mục áp dụng cho cả mục hay chỉ cho vế đứng ngay trước nó; ở đây câu được hiểu là áp dụng cho cả mục. Theo cách hiểu khác, ${tailWhere} chỉ gắn với vế đứng ngay trước và không với lời luận này; khi đó các sao ấy chỉ làm lời luận không được đưa ra qua mục riêng của chúng (nói dưới đây), còn ${'{rest}'}.`;
const EX1_ADJ='Sách không nói rõ câu cuối mục áp dụng cho cả mục hay chỉ cho vế đứng ngay trước nó; vì câu ấy đứng ngay sau lời luận này, theo cả hai cách hiểu nó đều gắn với lời luận này.';
// CO-1: supporting stars and the malefics' own entries; the withholding is a project convention and REPORT_BOTH is stated.
const CO1=(p,list,what,malNote)=>`${list}: khi một trong các sao này ở cung ${PV[p]}, mục của sao ấy trong cùng phần có lời luận riêng về ${what}, nên lời luận không được đưa ra. ${malNote} Sách không nói lời luận nào chi phối khi hai mục cùng ứng; việc không đưa ra lời luận trong trường hợp này là quy ước của dự án, và theo cách hiểu khác thì cả hai lời luận được nêu cùng nhau, không gộp hay cộng trừ.`;
const CLOSE=(items)=>`Các điểm sau là quy ước của dự án do AI đề xuất, không phải lời của sách và chưa được chủ dự án chấp thuận; cách hiểu khác của từng điểm đã nêu ở trên: ${items.map((x,i)=>`(${i+1}) ${x}`).join('; ')}.`;
const C_TAIL='cách đọc câu cuối mục (áp dụng cho cả mục hay chỉ cho vế đứng ngay trước)';
const C_ZONE=p=>`việc chỉ xét các sao ở ngay cung ${PV[p]} và ở đối cung, không xét hai cung tam hợp`;
const C_CO1='việc không đưa ra lời luận khi một sao phụ hay một sát tinh có mục riêng trong cùng phần';
const C_SCOPE='việc coi câu mở đầu của mục là lời luận dành cho sao đứng một mình, không chi phối câu riêng của cặp sao';
const C_GRADE='việc chọn cung giữ lại lời luận theo vế tùy độ sáng dựa trên các bảng độ sáng mà dự án đang lưu';
const L601=SECTION_SCOPE_NOTICES.tu_tuc.text,L818=SECTION_SCOPE_NOTICES.phu_mau.text;
const L818_AC='Câu mở đầu phần Phụ Mẫu còn ghi “tiên hữu bản cung mỗ tinh chủ hình khắc, hựu gia ác sát đích dĩ hình khắc đoán chi”: sao ở bản cung đã chủ hình khắc mà gặp thêm “ác sát” thì đoán là hình khắc; “ác sát” là những sao nào chưa được xác định, nên câu này chỉ được nêu kèm, không phải điều kiện.';

// ---- Phụ Mẫu: Thiên Đồng entry J2:825
const PM_TAILS='“gia tứ sát trùng bái phụ mẫu” và “gia Dương Đà Hỏa Linh Không Kiếp phụ mẫu bất toàn”';
const PM_TAILS_VI='gặp tứ sát (theo khuyến nghị về chữ “tứ sát”: Kình Dương, Đà La, Hỏa Tinh, Linh Tinh) thì phải bái thêm cha mẹ khác (nhận cha mẹ nuôi); gặp Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp thì cha mẹ không được vẹn toàn. Khi một trong sáu sao này ở ngay cung Phụ Mẫu, lời bất lợi ấy chi phối và lời luận trên không áp dụng.';
const PM_ADV='lời bất lợi của các câu cuối mục nói trên (phải bái thêm cha mẹ khác; cha mẹ không được vẹn toàn)';
const PM_SUP=CO1('phu_mau','Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn, Thiên Khôi, Thiên Việt','cha mẹ (có câu tùy độ sáng, có câu chỉ khi sao ấy đứng một mình, có câu nói “gia cát tinh” hay “tương sinh”)',
 'Kình Dương, Đà La, Hỏa Tinh và Linh Tinh cũng có mục riêng trong cùng phần Phụ Mẫu với lời luận bất lợi riêng về cha mẹ; theo cách đọc câu cuối mục ở trên, chúng đã làm lời luận này không áp dụng.');
const PM_HOST='Câu mở đầu mục Thiên Đồng nói Thiên Đồng đứng một mình ở đất miếu vượng thì không có hình khắc; câu ấy gắn với việc sao đứng một mình và với độ sáng, nên không ứng khi Thiên Đồng đồng cung chính tinh khác, và vế độ sáng '+NOT_EVAL+'.';
const PM=[
 {unitId:'P2:thien_dong:phu_mau:1',polarity:'favourable',editorial:{
  paragraphs:['Toàn Thư luận Thiên Đồng ở cung Phụ Mẫu: đồng cung Thái Âm thì “phụ mẫu song toàn”, tức cha mẹ đều còn đủ cả hai.'],
  conditionVi:`${PAIRCOND('thien_dong','thai_am','phu_mau',[1,7])} ${TOPIC.phu_mau}`,
  exclusionVi:[OPEN('phu_mau'),
   `Câu cuối mục: mục Thiên Đồng ghi ${PM_TAILS}: ${PM_TAILS_VI} Mục Thái Âm, sao đồng cung, cũng ghi gặp Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh thì khắc mẹ, nếu không thì phải làm con nuôi nhà khác, rời bỏ tổ tông; trường hợp này đã nằm trong điều kiện trên. `+
   EX1_ENTRY('câu thứ nhất gắn với câu mở đầu mục Thiên Đồng, câu thứ hai gắn với vế Thiên Lương, và câu của mục Thái Âm gắn với câu mở đầu mục Thái Âm, nên các câu ấy').replace('{rest}','Địa Không, Địa Kiếp không làm lời luận thay đổi'),
   OPP('phu_mau',PM_ADV),TRINE('phu_mau',PM_ADV,true),PM_SUP,
   CLOSE(['cách đọc chữ “tứ sát”',C_TAIL,C_ZONE('phu_mau'),C_CO1])].join(' '),
  cautionVi:CAUTION('favourable','phu_mau'),
  detailVi:`Câu “Thái Âm đồng phụ mẫu song toàn” là một vế của mục Thiên Đồng trong cung Phụ Mẫu; trong dòng chép, câu này đứng liền sau câu về Cự Môn mà không có dấu ngắt, và ở đây được đọc là một vế riêng. “Song toàn” là cả hai đều vẹn. ${PM_HOST} Mục Thái Âm có câu mở đầu tùy độ sáng (nhập miếu thì không khắc); vế ấy ${NOT_EVAL}. Câu mở đầu phần Phụ Mẫu nói Thái Âm ở cung hãm thì chủ khắc mẹ trước; lời cảnh báo chung ấy được nêu kèm ở phần liên hệ dưới đây, có thể ứng với lá số có cặp sao này, và không được gộp hay cộng trừ với lời luận này. ${NO_COND}`,
  relationNoticeVi:`Lời luận này thuộc mục Thiên Đồng. Mục Thái Âm trong cung Phụ Mẫu cũng có câu riêng về cặp sao này, cùng chiều cát lợi; ${NEVER_NET} ${L818_AC} ${L818}`,
  attributionVi:ATTR('thien_dong','phu_mau'),sourceDisclosureVi:DISC('phu_mau')}},
 {unitId:'P2:thien_dong:phu_mau:2',polarity:'mixed',editorial:{
  paragraphs:['Toàn Thư luận Thiên Đồng ở cung Phụ Mẫu: đồng cung Thiên Lương thì “vô hình hoặc thoái tổ nghiệp”, tức không có hình khắc với cha mẹ, hoặc phải rời bỏ tổ nghiệp.'],
  conditionVi:`${PAIRCOND('thien_dong','thien_luong','phu_mau',[3,9])} ${TOPIC.phu_mau}`,
  exclusionVi:[OPEN('phu_mau'),
   `Câu cuối mục: mục Thiên Đồng ghi ${PM_TAILS}: ${PM_TAILS_VI} ${EX1_ADJ} Mục Thiên Lương, sao đồng cung, ghi rằng cặp sao này gặp tứ sát thì có hình khắc, và cuối mục ghi gặp tứ sát, Địa Không, Địa Kiếp thì cũng khắc sớm; các trường hợp này đã nằm trong điều kiện trên.`,
   'Vế độ sáng của mục Thiên Lương: câu mở đầu mục Thiên Lương nói Thiên Lương ở đất hãm (có thêm Kình Dương, Đà La, Hỏa Tinh, Linh Tinh) thì cô khắc, phải rời tổ; độ sáng chưa có bảng được chấp nhận cho cung này. Trong các bảng độ sáng mà dự án đang lưu, Thiên Lương ở Thân có bảng xếp vào đất hãm, còn ở Dần thì không bảng nào xếp như vậy; vì thế khi cặp sao này ở Thân, lời luận không được đưa ra, còn ở Dần thì lời luận được đưa ra. Cách chọn cung này là quy ước của dự án; theo cách làm thận trọng hơn thì lời luận không được đưa ra ở cả hai cung, còn theo cách xét độ sáng bằng một bảng được chấp nhận thì kết quả do bảng ấy quyết định.',
   OPP('phu_mau',PM_ADV),TRINE('phu_mau',PM_ADV,true),PM_SUP,
   CLOSE(['cách đọc chữ “tứ sát”',C_TAIL,C_ZONE('phu_mau'),C_CO1,C_GRADE])].join(' '),
  cautionVi:CAUTION('mixed','phu_mau'),
  detailVi:`Câu “Thiên Lương đồng vô hình hoặc thoái tổ nghiệp” là một vế của mục Thiên Đồng trong cung Phụ Mẫu; “vô hình” là không có hình khắc, “thoái tổ nghiệp” là rời bỏ cơ nghiệp của tổ tiên. Sách nêu cả hai khả năng bằng chữ “hoặc”, và cả hai được giữ nguyên. ${PM_HOST} ${NO_COND}`,
  relationNoticeVi:`Lời luận này thuộc mục Thiên Đồng. Mục Thiên Lương trong cung Phụ Mẫu cũng có câu riêng về cặp sao này, cùng chiều; ${NEVER_NET} ${L818_AC} ${L818}`,
  attributionVi:ATTR('thien_dong','phu_mau'),sourceDisclosureVi:DISC('phu_mau')}},
];
// ---- Phúc Đức: Vũ Khúc entry J2:794-795
const PD_TAILS='“kiến Hỏa Linh tinh an dật, gia Dương Đà thao tâm đắc lực”';
const PD_TAILS_VI='gặp Hỏa Tinh, Linh Tinh thì an nhàn; gặp Kình Dương, Đà La thì nhọc lòng nhưng được việc';
const PD_SUP=CO1('phuc_duc','Văn Xương, Tả Phù, Hữu Bật, Lộc Tồn, Thiên Khôi, Thiên Việt','phúc phần (có câu tùy độ sáng, có câu nói “gia cát tinh” mà chưa xác định rõ)',
 'Kình Dương, Đà La (có vế tùy độ sáng), Hỏa Tinh và Linh Tinh (lời luận bất lợi) cũng có mục riêng trong cùng phần Phúc Đức; theo cách đọc câu cuối mục ở trên, chúng đã làm lời luận này không áp dụng. Phần Phúc Đức không có mục Văn Khúc.');
const PD_HOST=`Câu mở đầu mục Vũ Khúc nói Vũ Khúc nhọc lòng tốn sức, nhưng khi nhập miếu thì yên ổn hưởng phúc; câu ấy đổi chiều theo độ sáng, mà độ sáng chưa có bảng được chấp nhận cho cung này. Ở đây câu mở đầu được hiểu là lời luận riêng, không chi phối câu riêng của cặp sao; theo cách hiểu khác, câu mở đầu cũng áp dụng khi Vũ Khúc đồng cung chính tinh khác, và vì vế độ sáng của nó ${NOT_EVAL.replace(', nhưng được nêu rõ ở đây','')}, lời luận sẽ không được đưa ra.`;
const pdUnit=(unitId,co,pol,b,quote,hv,coTail,coTailVi,peer,detail)=>({unitId,polarity:pol,editorial:{
 paragraphs:[`Toàn Thư luận Vũ Khúc ở cung Phúc Đức: đồng cung ${quote}.`],
 conditionVi:`${PAIRCOND('vu_khuc',co,'phuc_duc',b)} ${TOPIC.phuc_duc}`,
 exclusionVi:[OPEN('phuc_duc'),
  `Câu cuối mục: cuối mục Vũ Khúc, sau vế Tham Lang, sách ghi ${PD_TAILS}: ${PD_TAILS_VI}. Mục ${SV[co]}, sao đồng cung, ghi ở cuối mục ${coTail}: gặp ${SIX} thì ${coTailVi}. Khi một trong sáu sao này ở ngay cung Phúc Đức, lời luận của các câu cuối mục ấy chi phối và lời luận trên không áp dụng. `+
  EX1_ENTRY(`các câu cuối mục Vũ Khúc gắn với vế Tham Lang và câu cuối mục ${SV[co]} gắn với vế đứng ngay trước nó, nên các câu ấy`).replace('{rest}','Địa Không, Địa Kiếp không làm lời luận thay đổi'),
  OPP('phuc_duc',`lời luận của các câu cuối mục nói trên (an nhàn với Hỏa Tinh, Linh Tinh; nhọc lòng nhưng được việc với Kình Dương, Đà La; ${coTailVi} theo mục ${SV[co]})`),
  TRINE('phuc_duc',`lời luận của các câu cuối mục nói trên (trong đó có lời bất lợi của mục ${SV[co]}: ${coTailVi})`,true),PD_SUP,
  CLOSE(['cách đọc chữ “kiến”',C_TAIL,C_ZONE('phuc_duc'),C_CO1,C_SCOPE])].join(' '),
 cautionVi:CAUTION(pol,'phuc_duc'),
 detailVi:`Câu “${hv}” là một vế của mục Vũ Khúc trong cung Phúc Đức. ${detail} ${PD_HOST} ${NO_COND}`,
 relationNoticeVi:`Lời luận này thuộc mục Vũ Khúc. ${peer}${NEVER_NET}`,
 attributionVi:ATTR('vu_khuc','phuc_duc'),sourceDisclosureVi:DISC('phuc_duc')}});
const PD=[
 pdUnit('P2:vu_khuc:phuc_duc:1','pha_quan','unfavourable',[6,12],'Phá Quân thì “đông tẩu tây hành, bất ninh tĩnh”, tức bôn ba đông tây, không được yên ổn','Phá Quân đồng đông tẩu tây hành, bất ninh tĩnh',
  '(sau vế Tử Vi)','nhọc lòng, không được yên','Mục Phá Quân trong cung Phúc Đức cũng có câu riêng về cặp sao này, cùng chiều bất lợi; ','“Đông tẩu tây hành” là chạy đông chạy tây; “bất ninh tĩnh” là không được yên ổn.'),
 pdUnit('P2:vu_khuc:phuc_duc:2','thien_tuong','favourable',[3,9],'Thiên Tướng thì “lão cảnh an khang”, tức tuổi già yên ổn, khỏe mạnh','Thiên Tướng đồng lão cảnh an khang',
  '(sau vế Thái Dương)','lòng không được yên','Mục Thiên Tướng trong cung Phúc Đức không có câu riêng cho Vũ Khúc đồng cung; câu mở đầu của mục Thiên Tướng không gắn với độ sáng và cùng chiều cát lợi; ','“Lão cảnh” là cảnh già, “an khang” là yên ổn, khỏe mạnh.'),
];
// ---- Tài Bạch: Vũ Khúc entry J2:638-639
const TB_TAIL='“gia Dương Đà Hỏa Linh bất tụ, cực phạ Không Vong”';
const TB_TAIL_VI='gặp Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh thì tiền của không tụ, và rất sợ Không Vong. Theo khuyến nghị về chữ “Không Vong” ở câu này, đó là Địa Không; có cách hiểu khác cho là Tuần Không hay Triệt Không, mà ứng dụng không xét các dấu ấy. Khi Kình Dương, Đà La, Hỏa Tinh, Linh Tinh hoặc Địa Không ở ngay cung Tài Bạch, lời bất lợi ấy chi phối và lời luận trên không áp dụng. Câu này không nhắc Địa Kiếp, và phần Tài Bạch không có mục Địa Kiếp, nên Địa Kiếp ở cung Tài Bạch không làm lời luận thay đổi.';
const TB_ADV='lời bất lợi “bất tụ, cực phạ Không Vong” (tiền của không tụ, rất sợ Không Vong) của câu cuối mục';
const TB_SUP=CO1('tai_bach','Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn, Thiên Khôi, Thiên Việt','tiền của (có câu tùy độ sáng, có câu nói “gia cát tinh” hay “hao kỵ” mà chưa xác định rõ)',
 'Kình Dương, Đà La, Hỏa Tinh và Linh Tinh cũng có mục riêng trong cùng phần Tài Bạch với lời luận tùy cung hay tùy độ sáng; theo cách đọc câu cuối mục ở trên, chúng đã làm lời luận này không áp dụng.');
const TB_HOST='Câu mở đầu mục Vũ Khúc nói về Vũ Khúc đứng một mình (chỉ ở Thìn hoặc Tuất) là tiền của đầy đủ, với các vế “hóa cát” và “vô cát” mà ứng dụng chưa xác định được nghĩa; câu ấy là lời luận riêng dành cho Vũ Khúc đứng một mình và không chi phối câu riêng của cặp sao, vế “hóa cát” '+NOT_EVAL+'. Theo cách hiểu khác, câu mở đầu cũng áp dụng khi Vũ Khúc đồng cung chính tinh khác; khi đó, vì các vế ấy chưa xác định được, lời luận sẽ không được đưa ra.';
const TB=[
 {unitId:'P2:vu_khuc:tai_bach:1',polarity:'favourable',editorial:{
  paragraphs:['Toàn Thư luận Vũ Khúc ở cung Tài Bạch: đồng cung Thất Sát thì “bạch thủ sinh tài thành gia”, tức tay trắng làm ra tiền của, dựng nên gia nghiệp.'],
  conditionVi:`${PAIRCOND('vu_khuc','that_sat','tai_bach',[4,10])} ${TOPIC.tai_bach}`,
  exclusionVi:[OPEN('tai_bach'),
   `Câu cuối mục: cuối mục Vũ Khúc, sau vế Tham Lang, sách ghi ${TB_TAIL}: ${TB_TAIL_VI} `+EX1_ENTRY('câu ấy').replace('{rest}','Địa Không không làm lời luận thay đổi')+' Phần Tài Bạch không có mục Thất Sát, nên không có câu nào khác về cặp sao này.',
   OPP('tai_bach',TB_ADV,'Địa Kiếp'),TRINE('tai_bach',TB_ADV,false),TB_SUP,
   CLOSE(['cách đọc chữ “Không Vong”',C_TAIL,C_ZONE('tai_bach'),C_CO1,C_SCOPE])].join(' '),
  cautionVi:CAUTION('favourable','tai_bach'),
  detailVi:`Câu “Thất Sát đồng bạch thủ sinh tài thành gia” là một vế của mục Vũ Khúc trong cung Tài Bạch; “bạch thủ” là tay trắng, “sinh tài” là làm ra tiền của, “thành gia” là dựng nên nhà cửa, gia nghiệp. ${TB_HOST} ${NO_COND}`,
  relationNoticeVi:`Lời luận này thuộc mục Vũ Khúc. Phần Tài Bạch không có mục Thất Sát; các vế khác của mục Vũ Khúc là lời luận riêng, ${NEVER_NET}`,
  attributionVi:ATTR('vu_khuc','tai_bach'),sourceDisclosureVi:DISC('tai_bach')}},
 {unitId:'P2:vu_khuc:tai_bach:2',polarity:'mixed',editorial:{
  paragraphs:['Toàn Thư luận Vũ Khúc ở cung Tài Bạch: đồng cung Tham Lang thì “tam thập niên hậu phương phát tài”, tức qua ba mươi năm mới phát tài.'],
  conditionVi:`${PAIRCOND('vu_khuc','tham_lang','tai_bach',[2,8])} ${TOPIC.tai_bach}`,
  exclusionVi:[OPEN('tai_bach'),
   `Câu cuối mục: ngay sau câu trên, sách ghi ${TB_TAIL}: ${TB_TAIL_VI} ${EX1_ADJ} Mục Tham Lang, sao đồng cung, cũng có câu riêng khi gặp Hỏa Tinh; trường hợp này đã nằm trong điều kiện trên.`,
   'Vế độ sáng của mục Tham Lang: mục Tham Lang trong cùng phần có câu mở đầu tùy độ sáng, với một vế cát lợi khi miếu vượng và một vế bất lợi khi ở đất hãm; độ sáng chưa có bảng được chấp nhận cho cung này. Vũ Khúc và Tham Lang chỉ đồng cung ở Sửu hoặc Mùi, và cả ba bảng độ sáng mà dự án đang lưu đều xếp Tham Lang ở hai cung này vào bậc miếu, nên dự án không giữ lại lời luận vì vế bất lợi ấy. Cách chọn này là quy ước của dự án; theo cách làm thận trọng hơn thì lời luận không được đưa ra ở cả hai cung, còn theo cách xét độ sáng bằng một bảng được chấp nhận thì kết quả do bảng ấy quyết định. Vế cát lợi của mục Tham Lang là lời luận riêng, '+NOT_EVAL+'.',
   OPP('tai_bach',TB_ADV,'Địa Kiếp'),TRINE('tai_bach',TB_ADV,false),TB_SUP,
   CLOSE(['cách đọc chữ “Không Vong”',C_TAIL,C_ZONE('tai_bach'),C_CO1,C_SCOPE,C_GRADE])].join(' '),
  cautionVi:CAUTION('mixed','tai_bach'),
  detailVi:`Câu “Tham Lang đồng tam thập niên hậu phương phát tài” là một vế của mục Vũ Khúc trong cung Tài Bạch; “tam thập niên hậu” là sau ba mươi năm (sách không nói rõ tính từ lúc nào; thường được hiểu là sau tuổi ba mươi), “phương phát tài” là mới phát tài. Lời luận vừa có phần muộn màng, vừa có phần cát lợi, và cả hai được giữ nguyên. ${TB_HOST} ${NO_COND}`,
  relationNoticeVi:`Lời luận này thuộc mục Vũ Khúc. Mục Tham Lang trong cung Tài Bạch không có câu riêng cho Vũ Khúc đồng cung; các câu của mục Tham Lang là lời luận riêng, ${NEVER_NET}`,
  attributionVi:ATTR('vu_khuc','tai_bach'),sourceDisclosureVi:DISC('tai_bach')}},
];
// ---- Phu Thê: Tham Lang entry J2:586
const PT_TAIL='“gia Dương Đà Hỏa Linh chủ sinh ly”';
const PT_TAIL_VI='gặp Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh thì chủ sinh ly, tức vợ chồng chia lìa khi còn sống. Khi một trong bốn sao này ở ngay cung Phu Thê, lời bất lợi ấy chi phối và lời luận trên không áp dụng. Câu này không nhắc Địa Không, Địa Kiếp, và phần Phu Thê không có mục riêng cho hai sao ấy, nên chúng ở cung Phu Thê không làm lời luận thay đổi.';
const PT_ADV='lời bất lợi “chủ sinh ly” (vợ chồng chia lìa) của câu cuối mục';
const PT_SUP=CO1('phu_the','Văn Xương, Văn Khúc, Lộc Tồn, Tả Phù, Hữu Bật, Thiên Khôi, Thiên Việt','vợ chồng (có câu tùy độ sáng, có câu nói “tương sinh” hay “kỵ tinh” mà chưa xác định rõ)',
 'Kình Dương, Đà La, Hỏa Tinh và Linh Tinh cũng có mục riêng trong cùng phần Phu Thê với lời luận tùy độ sáng; theo cách đọc câu cuối mục ở trên, chúng đã làm lời luận này không áp dụng.');
const PT=[
 {unitId:'P2:tham_lang:phu_the:1',polarity:'unfavourable',editorial:{
  paragraphs:['Toàn Thư luận Tham Lang ở cung Phu Thê: “nam nữ bất đắc mỹ, tam thứ tác tân lang”, tức dù là nam hay nữ thì đường vợ chồng cũng không được tốt đẹp, ba lần làm chú rể (lấy vợ ba lần).'],
  conditionVi:'Tham Lang ở cung Phu Thê và là chính tinh duy nhất trong cung (theo cách an sao: ở Tý, Dần, Thìn, Ngọ, Thân hoặc Tuất). Khi Tham Lang đồng cung Liêm Trinh hoặc Tử Vi, mục Tham Lang có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. Khi Tham Lang đồng cung Vũ Khúc, mục Tham Lang không có câu riêng; sách không nói rõ câu mở đầu có còn áp dụng hay không, nên lời luận không được đưa ra. Việc chỉ đưa ra lời luận khi Tham Lang đứng một mình là quy ước của dự án; theo cách hiểu khác, câu mở đầu áp dụng cho mọi trường hợp Tham Lang ở cung Phu Thê. '+TOPIC.phu_the,
  exclusionVi:[OPEN('phu_the'),
   `Câu cuối mục: trong mục Tham Lang, sau vế Liêm Trinh, sách ghi ${PT_TAIL}: ${PT_TAIL_VI} `+EX1_ENTRY('câu ấy').replace('{rest}','Địa Không, Địa Kiếp vẫn không làm lời luận thay đổi'),
   'Vế độ sáng của mục Tham Lang: ngay sau câu trên, sách ghi “nhập miếu nghi trì thú”, tức Tham Lang nhập miếu thì nên cưới muộn; vế này có thể làm thay đổi cách hiểu lời luận trên, mà độ sáng chưa có bảng được chấp nhận cho cung này. Trong các bảng độ sáng mà dự án đang lưu, Tham Lang ở Thìn và Tuất có bảng xếp vào bậc miếu, còn ở Tý, Dần, Ngọ, Thân thì không bảng nào xếp như vậy; vì thế khi Tham Lang ở Thìn hoặc Tuất, lời luận không được đưa ra. Cách chọn cung này là quy ước của dự án; theo cách làm thận trọng hơn thì lời luận không được đưa ra ở mọi cung, còn theo cách xét độ sáng bằng một bảng được chấp nhận thì kết quả do bảng ấy quyết định.',
   OPP('phu_the',PT_ADV,'Địa Không, Địa Kiếp'),TRINE('phu_the',PT_ADV,false),PT_SUP,
   CLOSE([C_SCOPE.replace('việc coi câu mở đầu của mục là lời luận dành cho sao đứng một mình, không chi phối câu riêng của cặp sao','việc chỉ đưa ra câu mở đầu khi Tham Lang đứng một mình'),C_TAIL,C_ZONE('phu_the'),C_CO1,C_GRADE])].join(' '),
  cautionVi:CAUTION('unfavourable','phu_the'),
  detailVi:`Câu “Tham Lang nam nữ bất đắc mỹ, tam thứ tác tân lang” là câu mở đầu mục Tham Lang trong cung Phu Thê; “bất đắc mỹ” là không được tốt đẹp, “tam thứ tác tân lang” là ba lần làm chú rể. Vế sau dùng hình ảnh của người nam; sách không nêu điều kiện giới tính cho câu này. Con số “ba lần” là cách nói của sách, không phải lời đoán chắc chắn về hôn nhân thực tế. Câu gốc không nêu điều kiện về tuổi hay Tứ Hóa; vế độ sáng đi liền sau được nêu ở phần loại trừ.`,
  relationNoticeVi:'Lời luận này chỉ dành cho Tham Lang đứng một mình ở cung Phu Thê. Khi Tham Lang đồng cung Liêm Trinh hoặc Tử Vi, mục Tham Lang có câu riêng cho từng cặp; các câu ấy được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.',
  attributionVi:ATTR('tham_lang','phu_the'),sourceDisclosureVi:DISC('phu_the')}},
 {unitId:'P2:tham_lang:phu_the:2',polarity:'unfavourable',editorial:{
  paragraphs:['Toàn Thư luận Tham Lang ở cung Phu Thê: đồng cung Liêm Trinh thì “chủ khắc”, tức chủ về hình khắc giữa vợ chồng.'],
  conditionVi:`${PAIRCOND('tham_lang','liem_trinh','phu_the',[6,12])} ${TOPIC.phu_the}`,
  exclusionVi:[OPEN('phu_the'),
   `Câu cuối mục: ngay sau câu trên, sách ghi ${PT_TAIL}: ${PT_TAIL_VI} ${EX1_ADJ} Mục Liêm Trinh, sao đồng cung, cũng ghi gặp bốn sao ấy thì chủ sinh ly; trường hợp này đã nằm trong điều kiện trên.`,
   OPP('phu_the',PT_ADV,'Địa Không, Địa Kiếp'),TRINE('phu_the',PT_ADV,false),PT_SUP,
   CLOSE([C_TAIL,C_ZONE('phu_the'),C_CO1,C_SCOPE])].join(' '),
  cautionVi:CAUTION('unfavourable','phu_the'),
  detailVi:'Câu “Liêm Trinh đồng chủ khắc” là một vế của mục Tham Lang trong cung Phu Thê; “chủ khắc” là chủ về hình khắc. Câu mở đầu mục Tham Lang là lời luận riêng dành cho Tham Lang đứng một mình, và vế “nhập miếu nghi trì thú” của mục Tham Lang gắn với độ sáng; Tham Lang đồng cung Liêm Trinh chỉ ở Tỵ hoặc Hợi, và không bảng độ sáng nào mà dự án đang lưu xếp Tham Lang ở hai cung này vào bậc miếu, nên vế ấy không làm lời luận này thay đổi. '+NO_COND,
  relationNoticeVi:`Lời luận này thuộc mục Tham Lang. Mục Liêm Trinh trong cung Phu Thê cũng có câu riêng về cặp sao này, cùng chiều bất lợi; ${NEVER_NET}`,
  attributionVi:ATTR('tham_lang','phu_the'),sourceDisclosureVi:DISC('phu_the')}},
];
// ---- Tử Tức: Phá Quân entry J2:622
const TT_HOST_TAIL='“kiến Dương Đà tương sinh hữu chế, vô chế kiến Không Kiếp Hỏa Đà thiểu tử”';
const TT_HOST_TAIL_VI='gặp Kình Dương, Đà La mà có “tương sinh”, “có chế” (được chế ngự); không có chế mà gặp Địa Không, Địa Kiếp, Hỏa Tinh, Đà La thì ít con. “Hỏa Đà” ở đây được đọc là Hỏa Tinh và Đà La; ứng dụng chưa xét các điều kiện “tương sinh”, “có chế” của câu này';
const TT_SUP=CO1('tu_tuc','Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Lộc Tồn','số con (có câu tùy độ sáng, có câu nói “phá sát” hay “chư sát” mà chưa xác định rõ)',
 'Kình Dương, Đà La, Hỏa Tinh và Linh Tinh cũng có mục riêng trong cùng phần Tử Tức với lời luận tùy độ sáng; theo cách đọc câu cuối mục ở trên, chúng đã làm lời luận này không áp dụng.');
const TT_ADV6='lời bất lợi của các câu cuối mục nói trên (ít con; chỉ được một đôi; không có con)';
const TT=[
 {unitId:'P2:pha_quan:tu_tuc:1',polarity:'neutral',editorial:{
  paragraphs:['Toàn Thư luận Phá Quân ở cung Tử Tức: đồng cung Tử Vi thì “tam nhân”, tức có ba người con.'],
  conditionVi:`${PAIRCOND('pha_quan','tu_vi','tu_tuc',[2,8])} ${TOPIC.tu_tuc}`,
  exclusionVi:[OPEN('tu_tuc'),
   `Câu cuối mục: cuối mục Phá Quân, sau vế Liêm Trinh, sách ghi ${TT_HOST_TAIL}: ${TT_HOST_TAIL_VI}. Mục Tử Vi, sao đồng cung, ghi “gia Dương Đà Hỏa Linh Không Kiếp chỉ nhất song”, tức gặp ${SIX} thì chỉ được một đôi con; câu ấy đứng sau vế Tả Phù, Hữu Bật, Văn Xương, Văn Khúc của mục Tử Vi. Khi một trong sáu sao này ở ngay cung Tử Tức, lời bất lợi ấy chi phối và lời luận trên không áp dụng. `+
   EX1_ENTRY('câu cuối mục Phá Quân gắn với vế Liêm Trinh và câu của mục Tử Vi gắn với vế đứng ngay trước nó, nên các câu ấy').replace('{rest}','Địa Không, Địa Kiếp không làm lời luận thay đổi'),
   OPP('tu_tuc',TT_ADV6),TRINE('tu_tuc',TT_ADV6,true),TT_SUP,
   `Mục Tử Vi, sao đồng cung, còn có câu mở đầu tùy độ sáng về số con và câu khi gặp Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, với con số khác câu trên. Câu khi gặp bốn sao ấy đã nằm trong điều kiện trên; câu mở đầu ở đây được hiểu là không chi phối cặp sao mà mục Tử Vi có câu riêng, vế độ sáng của nó ${NOT_EVAL}, và các con số không được gộp hay cộng trừ với nhau.`,
   CLOSE(['cách đọc chữ “kiến” và cách đọc tên sao viết tắt “Hỏa Đà”',C_TAIL,'việc xét cả cung đối diện theo câu mở đầu cung Tử Tức và không xét hai cung tam hợp',C_CO1,C_SCOPE])].join(' '),
  cautionVi:CAUTION('neutral','tu_tuc'),
  detailVi:`Câu “Tử Vi đồng tam nhân” là một vế của mục Phá Quân trong cung Tử Tức; “tam nhân” là ba người. Câu mở đầu mục Phá Quân nói về số con khi Phá Quân nhập miếu, cùng con số với câu này; vế ấy gắn với độ sáng, ${NOT_EVAL}. ${NO_COND}`,
  relationNoticeVi:`Lời luận này thuộc mục Phá Quân. Mục Tử Vi trong cung Tử Tức cũng có câu riêng về cặp sao này, cùng con số; ${NEVER_NET} ${L601} ${L604}`,
  attributionVi:ATTR('pha_quan','tu_tuc'),sourceDisclosureVi:DISC('tu_tuc')}},
 {unitId:'P2:pha_quan:tu_tuc:2',polarity:'neutral',editorial:{
  paragraphs:['Toàn Thư luận Phá Quân ở cung Tử Tức: đồng cung Liêm Trinh thì “nhất nhân”, tức có một người con.'],
  conditionVi:`${PAIRCOND('pha_quan','liem_trinh','tu_tuc',[4,10])} ${TOPIC.tu_tuc}`,
  exclusionVi:[OPEN('tu_tuc'),
   `Câu cuối mục: ngay sau câu trên, sách ghi ${TT_HOST_TAIL}: ${TT_HOST_TAIL_VI}. ${EX1_ADJ} Mục Liêm Trinh, sao đồng cung, ghi “nhược Tham Lang Phá Quân Thất Sát đồng chủ cô, tái gia Dương Đà Hỏa Linh Không Kiếp toàn vô”: Liêm Trinh đồng cung Tham Lang, Phá Quân hay Thất Sát thì chủ cô, gặp thêm ${SIX} thì không có con. Ở đây ba sao ấy được đọc là từng sao một, như cách đọc các danh sách sao đồng cung khác; theo cách đọc ấy, câu của mục Liêm Trinh nói về cặp sao này và câu “tái gia…” đứng ngay sau nó. Khi một trong sáu sao này ở ngay cung Tử Tức, lời bất lợi ấy chi phối và lời luận trên không áp dụng. Theo cách đọc khác, ba sao phải cùng có mặt một lúc, mà điều đó không bao giờ xảy ra với Liêm Trinh; khi đó câu của mục Liêm Trinh không nói về cặp sao này, còn câu cuối mục Phá Quân vẫn gắn với lời luận này.`,
   OPP('tu_tuc',TT_ADV6),TRINE('tu_tuc',TT_ADV6,true),TT_SUP,
   CLOSE(['cách đọc chữ “kiến” và cách đọc tên sao viết tắt “Hỏa Đà”','cách đọc danh sách “Tham Lang Phá Quân Thất Sát” của mục Liêm Trinh là từng sao một',C_TAIL,'việc xét cả cung đối diện theo câu mở đầu cung Tử Tức và không xét hai cung tam hợp',C_CO1,C_SCOPE])].join(' '),
  cautionVi:CAUTION('neutral','tu_tuc'),
  detailVi:`Câu “Liêm Trinh đồng nhất nhân” là một vế của mục Phá Quân trong cung Tử Tức; “nhất nhân” là một người. Câu mở đầu mục Phá Quân nói về số con khi Phá Quân nhập miếu, với con số khác; vế ấy gắn với độ sáng; Phá Quân đồng cung Liêm Trinh chỉ ở Mão hoặc Dậu, và không bảng độ sáng nào mà dự án đang lưu xếp Phá Quân ở hai cung này vào bậc miếu, nên vế ấy không làm lời luận này thay đổi. Câu mở đầu mục Liêm Trinh nói chung về số con, cùng con số với câu này. ${NO_COND}`,
  relationNoticeVi:`Lời luận này thuộc mục Phá Quân. Mục Liêm Trinh trong cung Tử Tức cũng có câu về cặp sao này, cùng chiều; ${NEVER_NET} ${L601} ${L604}`,
  attributionVi:ATTR('pha_quan','tu_tuc'),sourceDisclosureVi:DISC('tu_tuc')}},
];
export const EDITORIALS={'phu-mau-f-cohort':PM,'phuc-duc-f-cohort':PD,'tai-bach-f-cohort':TB,'phu-the-f-cohort':PT,'tu-tuc-f-cohort':TT};
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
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
 if(JSON.stringify(E.map(x=>x.unitId))!==JSON.stringify(packet.units.map(u=>u.unitId)))throw Error('BATCH_F_COHORT_IDENTITY '+cohortId);
 return {schema:'b3.v3-wave-editorial-candidates/2',cohortId,
  about:`Private draft editorial preparation for the batch-F ${c.palace} units (research packet ${c.packet}); units naming MDC-P2SETS/1 keys are READY_PENDING_DECISION and cite the AUTHORITY_V2 P2-SETS record; no editorial approval or release decision.`,
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:c.packet,sha256:sha(lf(c.packet))},sources,
  candidates:packet.units.map(u=>{const e=E.find(x=>x.unitId===u.unitId);const solo=c.soloIds.includes(u.unitId);
   return {unitId:u.unitId,editorialVersion:`${cohortId}-vi/1`,
    ...(u.encodeStatus==='READY_PENDING_DECISION'?{servedUnder:{decisions:[...u.blockers],adoptionRecordSha256s:[sha(raw(REC))]}}:{}),
    editorial:e.editorial,scope:'STAR_PLACEMENT',
    anchors:solo?{hostStarId:u.starId,functionPalaceId:u.palace,cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'}:{hostStarId:u.starId,functionPalaceId:u.palace,cohostStarIds:[u.cohostStarId],cohostMode:'ALL_OF'},
    sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(e.editorial[field])),sourceIds:ALL}))};})};
}
const out=id=>ROOT+`docs/engineering/release-preparation/${id}/candidates.authored.json`;
const text=id=>JSON.stringify(build(id),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 let stale=0;
 for(const id of Object.keys(COHORTS)){
  if(mode==='--write'){mkdirSync(ROOT+`docs/engineering/release-preparation/${id}`,{recursive:true});writeFileSync(out(id),text(id));}
  else{let cur=null;try{cur=readFileSync(out(id),'utf8').replaceAll('\r\n','\n');}catch{}if(cur!==text(id)){console.error('BATCH_F_CANDIDATES_STALE '+id);stale++;}}
  console.log(`${id}/candidates.authored.json ${mode==='--write'?'written':'checked'}`);
 }
 if(stale)process.exit(1);
}
