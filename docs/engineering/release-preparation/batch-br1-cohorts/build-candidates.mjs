// Builds the five batch-BR1 cohort files (<palace>-br1-cohort/candidates.authored.json): Vietnamese editorial DRAFTS for the 8 units of
// docs/knowledge/research/v3-p2-batch-br1-units, every source pin computed from the committed bytes. Drafting only (AI author, Claude
// claude-opus-5-5): no review, approval, registration or release decision is written here, and the author does not review its own text.
// Every unit is READY_PENDING_DECISION on MDC-P2BR/1 (implemented, NOT adopted): servedUnder names the keys; no MDC-P2BR/1 adoption record
// exists, so its record digest is listed as pending (adoptionRecordsPending) and must be pinned by the coordinator once a legitimate record
// lands. House style of batch H (../batch-h-cohorts/build-candidates.mjs): every tail described by its exact position; every project
// convention named with its alternative and listed in the closing sentence; adverse readings kept at source strength; no internal codes,
// no rights status, no Han characters; unreleased limbs of the same entry named only by their direction. The brightness rule is the one of
// owner decision OD-D1D6-P2-01 (the book's own table, at the palace the star occupies; strict "nhàn"; Thái Dương only at Tý / Ngọ hours).
//   node docs/engineering/release-preparation/batch-br1-cohorts/build-candidates.mjs --write | --check
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {canonicalJson} from '../../../../backend/src/knowledge/stars/starContent.js';
import {releasePredictionFindings} from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';
import {PUBLIC_RIGHTS_WORDING} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {CONTRACTS} from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const raw=p=>readFileSync(ROOT+p,'utf8');
const lf=p=>raw(p).replaceAll('\r\n','\n');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const J2='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const RD='docs/knowledge/research/v3-p2-batch-br1-units/';
const REC_SETS='docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json';
const REC_D3='docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json';
// Contract -> pinned record at the AUTHORITY_V2 base (null: no record exists; listed as pending).
const RECORDS={'MDC-P2SETS/1':REC_SETS,'MDC-D3/1':REC_D3,'MDC-P2BR/1':null};
// r2 cohort successors cite the MDC-P2BR/1 owner adoption record (AUTHORITY_V2, active at V3_DOMAIN_AUTHORITY_V2_BASE d539bf6e); base cohorts are unchanged.
const RECORDS_R2={...RECORDS,'MDC-P2BR/1':'docs/planning/adoption/v2/P2-BR.adoption.v2.json'};
const ROLE_R2={'MDC-P2BR/1':'owner adoption record (b3.owner-adoption/1) at the AUTHORITY_V2 base'};
const contractsOf=keys=>[...new Set(keys.map(k=>k.split('#')[0]))].sort();
// Registered cohort /2 source id of a decision record: DECISION-RECORD:<contract adoptionName> (contracts.js), as v3Inputs.js
// derivePreparedPalaceCohort requires (e.g. DECISION-RECORD:M3-D3 for MDC-D3/1).
const recordSourceId=k=>'DECISION-RECORD:'+CONTRACTS.find(x=>x.id===k).adoptionName;
const lines=lf(J2).split('\n');
const span=n=>({id:'J2-'+n,path:J2,startLine:n,endLine:n,sha256:sha(lines[n-1]),fullFileSha256:sha(lf(J2)),hashMethod:'LF_SPAN_NO_TERMINAL_LF',original:lines[n-1],sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'});
const file=(id,path,role)=>({id,path,sha256:sha(raw(path)),hashMethod:'FULL_FILE_BYTES',role});
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
export const COHORTS={
 'quan-loc-br1-cohort':{packet:RD+'quan-loc-units-br1.json',palace:'quan_loc',lines:[737,739,...range(755,763)]},
 'no-boc-br1-cohort':{packet:RD+'no-boc-units-br1.json',palace:'no_boc',lines:[164,712,714,715,...range(727,735)]},
 'tat-ach-br1-cohort':{packet:RD+'tat-ach-units-br1.json',palace:'tat_ach',lines:[663,664,666,...range(678,685)]},
 'huynh-de-br1-cohort':{packet:RD+'huynh-de-units-br1.json',palace:'huynh_de',lines:[553,555,...range(568,574)]},
 'tai-bach-br1-cohort':{packet:RD+'tai-bach-units-br1.json',palace:'tai_bach',lines:[164,633,637,...range(653,661)]},
 'tat-ach-g1-cohort':{packet:'docs/knowledge/research/v3-p2-tat-ach-units-g1/tat-ach-units-g1.json',palace:'tat_ach',lines:[663,664,669,674,...range(678,685)]},
 // Cohort successors of the three clean BR1 units on the r2 packets (PR #630, docs/knowledge/research/v3-p2-batch-br1-units-r2): solo-gate
 // layout (or([host_stars exact]); the negated brightness sits in the exclusion), anchored NAMED_IN_CONDITION with no cohost, citing the
 // MDC-P2BR/1 owner adoption record. Editorial /2 of their own (r2Of below), after the independent reviews of /1; cited lines add the Thiên Cơ brightness lines J2:59/148/151/153 and drop the Thái Dương lines. The disputed r2 packets are never built here.
 'huynh-de-br1r2-cohort':{packet:'docs/knowledge/research/v3-p2-batch-br1-units-r2/huynh-de-units-br1r2.json',palace:'huynh_de',lines:[59,148,151,153,553,555,...range(568,574)],r2:true},
 'no-boc-br1r2-cohort':{packet:'docs/knowledge/research/v3-p2-batch-br1-units-r2/no-boc-units-br1r2.json',palace:'no_boc',lines:[59,148,151,153,712,714,...range(727,735)],r2:true},
 'tat-ach-br1r2-cohort':{packet:'docs/knowledge/research/v3-p2-batch-br1-units-r2/tat-ach-units-br1r2.json',palace:'tat_ach',lines:[59,148,151,153,663,664,666,...range(678,685)],r2:true},
 // Same-ID SOURCE successor of P2:thien_co:huynh_de:1 (docs/knowledge/research/v3-p2-batch-br1-units-r3, registered in
 // palace-successor-pins.v1.json; substituted in place by v3Inputs.js V3_PALACE_SOURCE_SUCCESSORS). Same cited lines as the r2 cohort.
 'huynh-de-br1r3-cohort':{packet:'docs/knowledge/research/v3-p2-batch-br1-units-r3/huynh-de-units-br1r3.json',palace:'huynh_de',lines:[59,148,151,153,553,555,...range(568,574)],r2:true,
  packetRole:'same-ID source successor unit (batch BR1 r3)'},
};
// ---- shared house-style sentences
const PV={quan_loc:'Quan Lộc',no_boc:'Nô Bộc',tat_ach:'Tật Ách',huynh_de:'Huynh Đệ',tai_bach:'Tài Bạch'};
const REAL={quan_loc:'về công danh, chức vụ thực tế',no_boc:'về người giúp việc, cấp dưới hay bạn bè thực tế',tat_ach:'về sức khỏe thực tế',huynh_de:'về anh chị em thực tế',tai_bach:'về tiền bạc thực tế'};
const CAUTION=(pol,p)=>pol==='favourable'?`Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn ${REAL[p]}. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.`
 :p==='tat_ach'?'Đây là hình ảnh truyền thống của sách cổ về tai ách, bệnh tật, chỉ một khuynh hướng, không phải chẩn đoán y khoa và không dùng để đoán định sức khỏe thực tế của một người; mọi vấn đề sức khỏe cần hỏi ý kiến người có chuyên môn y tế. Câu này không xóa bỏ các lời luận khác trong lá số.'
 :`Đây là lời luận của sách cổ, không phải lời đoán chắc chắn ${REAL[p]}. Câu này không xóa bỏ các lời luận khác, kể cả lời luận cát lợi, trong lá số.`;
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const OPEN=p=>`Các sao dưới đây được xét khi chúng ở ngay cung ${PV[p]}, trừ khi có nói khác.`;
const OPP=(p,what)=>`Sao chỉ ở cung đối diện (đối cung): sách không nói rõ các sao gặp phải có gồm sao ở đối cung hay không. Khi ${SIX} chỉ ở đối cung mà không ở cung ${PV[p]}, lời luận không được đưa ra; đây là cách làm thận trọng của dự án. Theo cách hiểu tính cả đối cung, ${what}. Theo cách hiểu chỉ xét ngay cung ${PV[p]}, sao ở đối cung không được tính và lời luận vẫn được đưa ra.`;
const TRINE=p=>`Sao chỉ ở hai cung tam hợp với cung ${PV[p]}: ứng dụng không xét đến; lời luận vẫn có thể được đưa ra. Theo cách hiểu tính cả tam phương tứ chính, các vế về sát tinh nói trên cũng có thể ứng; điều ấy được nêu ra ở đây, không bị bỏ qua.`;
const CO1=(p,list,what,malNote)=>`${list}: khi một trong các sao này ở cung ${PV[p]}, mục của sao ấy trong cùng phần có lời luận riêng về ${what}, nên lời luận không được đưa ra. ${malNote} Sách không nói lời luận nào chi phối khi hai mục cùng ứng; việc không đưa ra lời luận trong trường hợp này là quy ước của dự án, và theo cách hiểu khác thì cả hai lời luận được nêu cùng nhau, không gộp hay cộng trừ.`;
const CLOSE=items=>`Các điểm sau là quy ước của dự án do AI đề xuất, không phải lời của sách và chưa được chủ dự án chấp thuận; cách hiểu khác của từng điểm đã nêu ở trên: ${items.map((x,i)=>`(${i+1}) ${x}`).join('; ')}.`;
const C_TAIL='cách đọc các vế về sát tinh (áp dụng cho cả mục hay chỉ cho vế đứng ngay trước)';
const C_OPP='việc chỉ xét các sao ở ngay cung và ở đối cung, không xét hai cung tam hợp';
const C_CO1='việc không đưa ra lời luận khi một sao phụ hay một sát tinh có mục riêng trong cùng phần';
const C_SCOPE='việc coi câu này là lời luận dành cho sao đứng một mình, không chi phối câu riêng của cặp sao';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính hay Tứ Hóa.';
const ATTR=(p,host)=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${host} trong phần cung ${PV[p]}.`;
const DISC=p=>`Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung ${PV[p]}), dựa trên bản chép iztro.`;
// Brightness: owner decision OD-D1D6-P2-01 rule, described without status words.
const TABLE='bảng độ sáng chép trong chính quyển 2 của Toàn Thư (bản chép iztro)';
const DISPLAY='Độ sáng hiển thị trên lá số được ghi theo Tân Biên và chỉ để tham khảo, không dùng để xét câu này; hai sách xếp độ sáng của sao này khác nhau ở một số cung, đó là khác biệt giữa các sách, được nêu ra ở đây và không quy đổi qua lại.';
const TC_TABLE=`Theo ${TABLE}, xét tại cung mà Thiên Cơ đang đóng (cung sao chỉ chiếu tới không được coi là sao đóng): khi Thiên Cơ đứng một mình, sao nhập miếu ở Tý và Ngọ, hãm địa ở Sửu và Mùi, hòa bình ở Hợi; ở Tị bảng ghi Thiên Cơ hòa bình kèm chữ “nhàn”, và ở mọi cung có chữ “nhàn” lời luận về độ sáng đều không được đưa ra. Chữ “nhập miếu” và “hãm địa” của bảng được đọc là “miếu” và “hãm” để so với lời của câu này; đây là cách đọc gộp nhãn của bảng, không phải lời của sách.`;
const TD_RULE=p=>`Mục Thái Dương trong phần cung Mệnh ghi “dạ sinh hãm, nhật sinh miếu vượng”: sinh ban đêm thì hãm, sinh ban ngày thì miếu vượng. Vì vậy, ở cung ${PV[p]}, độ sáng của Thái Dương chỉ được xét cho người sinh giờ Tý (được coi là sinh ban đêm) hoặc giờ Ngọ (được coi là sinh ban ngày), cùng với ${TABLE} tại cung mà Thái Dương đang đóng; độ sáng chỉ được coi là rõ khi giờ sinh và bảng ấy cùng chỉ một mức. Theo bảng ấy, khi Thái Dương đứng một mình, sao vượng ở Thìn, Tị, Ngọ và hãm ở Tý, Tuất, Hợi. Với người sinh mười giờ còn lại, ranh giới giữa ngày và đêm chưa được xác định, nên lời luận không được đưa ra; khi giờ sinh và bảng chỉ hai mức khác nhau, lời luận cũng không được đưa ra.`;
const SCOPE_TC=(p,listed,open)=>`Câu này được hiểu là lời luận khi Thiên Cơ đứng một mình, không có chính tinh khác, trong cung ${PV[p]}. Mục Thiên Cơ có câu riêng cho các cặp ${listed}, nên khi Thiên Cơ đồng cung một trong các sao ấy, lời luận này không áp dụng.${open?` Khi Thiên Cơ đồng cung Cự Môn (ở Mão hoặc Dậu), mục không có câu riêng cho cặp ấy; ở hai cung này bảng độ sáng nói trên ghi Thiên Cơ vượng địa, không đúng mức của câu này, nên lời luận cũng không áp dụng.`:''} Theo cách hiểu khác, câu này áp dụng cho Thiên Cơ ở mọi vị trí trong cung ${PV[p]} khi đúng mức độ sáng; ứng dụng chưa xét cách hiểu ấy.`;
const SCOPE_TD=p=>`Câu này được hiểu là lời luận khi Thái Dương đứng một mình, không có chính tinh khác, trong cung ${PV[p]}. Mục Thái Dương có câu riêng cho cặp Thái Dương, Thái Âm và cặp Thái Dương, Cự Môn, nên khi Thái Dương đồng cung một trong hai sao ấy, lời luận này không áp dụng. Khi Thái Dương đồng cung Thiên Lương (ở Mão hoặc Dậu), mục không có câu riêng cho cặp ấy và sách không nói câu này có áp dụng hay không, nên lời luận không được đưa ra. Theo cách hiểu khác, câu này áp dụng cho Thái Dương ở mọi vị trí trong cung ${PV[p]} khi đúng mức độ sáng; ứng dụng chưa xét cách hiểu ấy.`;
const C_TC_BRIGHT='cách đọc gộp nhãn “nhập miếu”, “hãm địa” của bảng độ sáng thành “miếu”, “hãm”';

// ---- Quan Lộc: Thiên Cơ entry (thien_co, J2:739)
const QL_SUP=CO1('quan_loc','Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn','công danh (có câu tùy độ sáng, có câu kèm Tứ Hóa hay kèm sát tinh)','Kình Dương, Đà La, Hỏa Tinh và Linh Tinh cũng có mục riêng trong cùng phần Quan Lộc với lời luận riêng về công danh, có câu tùy độ sáng.');
const QL_RIDERS='Hai vế đi liền sau câu mở đầu: “hội Văn Khúc vi lương cự”, gặp Văn Khúc thì càng tốt lớn, và “kiến Dương Đà Hỏa Linh phương nghi”, nghĩa đen là gặp Kình Dương, Đà La, Hỏa Tinh, Linh Tinh mới hợp. Sách không nói rõ vế thứ hai mang chiều cát hay hung bên cạnh câu nhập miếu, và chữ “hội” có thể gồm cả các cung tam hợp, đối cung; ứng dụng chỉ xét sao ở ngay cung Quan Lộc.';
const QL=[
 {unitId:'P2:thien_co:quan_loc:1',polarity:'favourable',editorial:{
  paragraphs:['Toàn Thư luận Thiên Cơ ở cung Quan Lộc: “Thiên Cơ nhập miếu quyền quý”, tức Thiên Cơ ở đất miếu thì có quyền thế và địa vị.'],
  conditionVi:`Thiên Cơ ở cung Quan Lộc, đứng một mình không có chính tinh khác, và ở đất miếu. ${TC_TABLE} Vì vậy lời luận chỉ có thể ứng khi Thiên Cơ đứng một mình ở Tý hoặc Ngọ. ${DISPLAY} Lời luận nói về công danh theo cách luận của sách cổ và không mở rộng thành lời khẳng định cho toàn bộ lá số.`,
  exclusionVi:[OPEN('quan_loc'),
   `Các vế đi liền sau: ${QL_RIDERS} Vì vậy khi Văn Khúc, Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh ở ngay cung Quan Lộc, lời luận không được đưa ra: lời luận có thể được nói mạnh hơn hoặc mang nghĩa khác mà ứng dụng chưa xác định. Hai vế này đứng ngay sau câu mở đầu, nên theo cả hai cách đọc (áp dụng cho cả mục hay chỉ cho vế đứng ngay trước) chúng đều gắn với lời luận này. Địa Không và Địa Kiếp không được mục Thiên Cơ nhắc tới, và phần Quan Lộc không có mục riêng cho hai sao này.`,
   OPP('quan_loc','các vế về Kình Dương, Đà La, Hỏa Tinh, Linh Tinh nói trên có thể ứng và lời luận có thể mang nghĩa khác'),TRINE('quan_loc'),QL_SUP,
   CLOSE([C_TAIL,'cách đọc vế “kiến Dương Đà Hỏa Linh phương nghi” là vế chưa rõ chiều',C_OPP,C_CO1,C_SCOPE,C_TC_BRIGHT])].join(' '),
  cautionVi:CAUTION('favourable','quan_loc'),
  detailVi:`Câu “Thiên Cơ nhập miếu quyền quý” là câu mở đầu của mục Thiên Cơ trong cung Quan Lộc. ${SCOPE_TC('quan_loc','Thiên Cơ, Thiên Lương và Thiên Cơ, Thái Âm',true)} Cuối mục có một vế bất lợi tùy độ sáng, cho Thiên Cơ ở cung hãm; vế ấy được xét thành một lời luận riêng, không gộp hay cộng trừ với lời luận này. ${NO_COND}`,
  relationNoticeVi:'Lời luận này thuộc mục Thiên Cơ. Cùng mục còn có một vế bất lợi cho Thiên Cơ ở cung hãm và các câu riêng cho Thiên Cơ đồng cung Thiên Lương hoặc Thái Âm; mỗi câu là lời luận riêng và không được gộp hay cộng trừ với nhau. Hai sách xếp độ sáng của Thiên Cơ khác nhau: theo bảng của chính quyển sách, Thiên Cơ nhập miếu khi đứng một mình ở Tý, Ngọ; theo Tân Biên, Thiên Cơ miếu ở các cung có chính tinh khác đồng cung. Ở đây chỉ dùng bảng của chính quyển sách.',
  attributionVi:ATTR('quan_loc','Thiên Cơ'),sourceDisclosureVi:DISC('quan_loc')}},
 {unitId:'P2:thien_co:quan_loc:2',polarity:'unfavourable',editorial:{
  paragraphs:['Toàn Thư luận Thiên Cơ ở cung Quan Lộc: “hãm cung thoái quan thất chức, lại viên lập cước”, tức Thiên Cơ ở cung hãm thì lui khỏi quan chức, mất chức vụ, chỉ đứng chân ở hàng lại viên (chức việc nhỏ).'],
  conditionVi:`Thiên Cơ ở cung Quan Lộc, đứng một mình không có chính tinh khác, và ở cung hãm. ${TC_TABLE} Vì vậy lời luận chỉ có thể ứng khi Thiên Cơ đứng một mình ở Sửu hoặc Mùi. ${DISPLAY} Lời luận nói về công danh theo cách luận của sách cổ và không mở rộng thành lời khẳng định cho toàn bộ lá số.`,
  exclusionVi:[OPEN('quan_loc'),
   `Các vế về Văn Khúc và sát tinh: ${QL_RIDERS} Hai vế này đứng sau câu mở đầu về Thiên Cơ nhập miếu, không đứng sau vế này, là vế cuối của mục. Ở đây chúng được hiểu là áp dụng cho cả mục: khi Văn Khúc, Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh ở ngay cung Quan Lộc, lời luận không được đưa ra, để lời bất lợi không bị nói nhẹ đi hay đảo nghĩa. Theo cách hiểu chỉ gắn với câu mở đầu, hai vế ấy không chạm tới lời luận này; các sao ấy vẫn làm lời luận không được đưa ra qua mục riêng của chúng nói dưới đây.`,
   OPP('quan_loc','lời luận có thể mang nghĩa khác'),TRINE('quan_loc'),QL_SUP,
   CLOSE([C_TAIL,C_OPP,C_CO1,C_SCOPE,C_TC_BRIGHT])].join(' '),
  cautionVi:CAUTION('unfavourable','quan_loc'),
  detailVi:`Câu này là vế cuối của mục Thiên Cơ trong cung Quan Lộc, đứng sau các câu riêng cho cặp Thiên Cơ, Thiên Lương và cặp Thiên Cơ, Thái Âm. ${SCOPE_TC('quan_loc','Thiên Cơ, Thiên Lương và Thiên Cơ, Thái Âm',true)} Theo cách đọc vế này áp dụng cả cho hai cặp ấy, kết quả không đổi theo bảng độ sáng nói trên, vì ở các cung có hai cặp ấy (Thìn, Tuất, Dần, Thân) bảng không ghi Thiên Cơ ở đất hãm. “Lại viên lập cước” được giữ cùng “thoái quan thất chức” như một lời luận bất lợi trọn vẹn. Câu mở đầu của mục nói về Thiên Cơ nhập miếu, theo chiều cát lợi; câu ấy được xét thành một lời luận riêng, không gộp hay cộng trừ với lời luận này. ${NO_COND}`,
  relationNoticeVi:'Lời luận này thuộc mục Thiên Cơ. Cùng mục còn có câu mở đầu cát lợi cho Thiên Cơ nhập miếu và các câu riêng cho Thiên Cơ đồng cung Thiên Lương hoặc Thái Âm; mỗi câu là lời luận riêng và không được gộp hay cộng trừ với nhau. Hai sách xếp độ sáng của Thiên Cơ khác nhau: theo bảng của chính quyển sách, Thiên Cơ hãm địa khi đứng một mình ở Sửu, Mùi; theo Tân Biên, Thiên Cơ hãm ở các cung khác. Ở đây chỉ dùng bảng của chính quyển sách.',
  attributionVi:ATTR('quan_loc','Thiên Cơ'),sourceDisclosureVi:DISC('quan_loc')}},
];
// ---- Nô Bộc: Thiên Cơ entry J2:714; Thái Dương entry J2:715 (with J2:164).
const NB_SUP=CO1('no_boc','Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn','người giúp việc và cấp dưới (có câu tùy độ sáng, có câu chỉ khi sao ấy đứng một mình)','Kình Dương, Đà La, Hỏa Tinh và Linh Tinh cũng có mục riêng trong cùng phần Nô Bộc với lời luận riêng, phần lớn bất lợi.');
const TD_SCOPE_NOTE='Theo một cách đọc khác, vế hãm của mục Thái Dương chi phối mọi vị trí của Thái Dương, kể cả khi đồng cung Thái Âm hay Cự Môn; ứng dụng chưa xét cách đọc ấy.';
const NB=[
 {unitId:'P2:thien_co:no_boc:1',polarity:'favourable',editorial:{
  paragraphs:['Toàn Thư luận Thiên Cơ ở cung Nô Bộc: “Thiên Cơ nhập miếu đắc lực”, tức Thiên Cơ ở đất miếu thì người giúp việc, cấp dưới đắc lực, giúp được việc.'],
  conditionVi:`Thiên Cơ ở cung Nô Bộc, đứng một mình không có chính tinh khác, và ở đất miếu. ${TC_TABLE} Vì vậy lời luận chỉ có thể ứng khi Thiên Cơ đứng một mình ở Tý hoặc Ngọ. ${DISPLAY} Lời luận nói về người giúp việc, cấp dưới theo cách luận của sách cổ.`,
  exclusionVi:[OPEN('no_boc'),
   `Các vế về sát tinh: ở cuối mục Thiên Cơ, sau câu về Cự Môn, sách ghi “gia Kình Đà Hỏa Linh Không Kiếp toàn nan”: gặp ${SIX} thì hoàn toàn khó có người giúp. Khi một trong sáu sao này ở ngay cung Nô Bộc, lời bất lợi ấy chi phối và lời luận trên không áp dụng. Sách không nói rõ câu cuối mục áp dụng cho cả mục hay chỉ cho vế đứng ngay trước; ở đây nó được hiểu là áp dụng cho cả mục. Theo cách hiểu khác, câu ấy chỉ gắn với câu về Cự Môn; khi đó Kình Dương, Đà La, Hỏa Tinh, Linh Tinh chỉ làm lời luận không được đưa ra qua mục riêng của chúng (nói dưới đây), còn Địa Không, Địa Kiếp không làm lời luận thay đổi.`,
   OPP('no_boc','lời bất lợi “toàn nan” nói trên sẽ áp dụng'),TRINE('no_boc'),NB_SUP,
   CLOSE([C_TAIL,C_OPP,C_CO1,C_SCOPE,C_TC_BRIGHT])].join(' '),
  cautionVi:CAUTION('favourable','no_boc'),
  detailVi:`Câu “Thiên Cơ nhập miếu đắc lực” là câu mở đầu của mục Thiên Cơ trong cung Nô Bộc. ${SCOPE_TC('no_boc','Thiên Cơ, Thiên Lương, Thiên Cơ, Thái Âm và Thiên Cơ, Cự Môn',false)} Ngay sau câu mở đầu, mục có một vế bất lợi cho Thiên Cơ ở đất hãm, kèm một chữ mà ứng dụng chưa xác định được nghĩa; vế ấy chưa được xét và không được gộp hay cộng trừ với lời luận này. ${NO_COND}`,
  relationNoticeVi:'Lời luận này thuộc mục Thiên Cơ. Cùng mục còn có một vế bất lợi cho Thiên Cơ ở đất hãm và các câu riêng cho Thiên Cơ đồng cung Thiên Lương, Thái Âm hoặc Cự Môn; mỗi câu là lời luận riêng và không được gộp hay cộng trừ với nhau. Hai sách xếp độ sáng của Thiên Cơ khác nhau; ở đây chỉ dùng bảng của chính quyển sách.',
  attributionVi:ATTR('no_boc','Thiên Cơ'),sourceDisclosureVi:DISC('no_boc')}},
 {unitId:'P2:thai_duong:no_boc:1',polarity:'favourable',editorial:{
  paragraphs:['Toàn Thư luận Thái Dương ở cung Nô Bộc: “Thái Dương nhập miếu vượng chủ phát”, tức Thái Dương ở đất miếu, vượng thì người giúp việc làm cho chủ phát đạt.'],
  conditionVi:`Thái Dương ở cung Nô Bộc, đứng một mình không có chính tinh khác, và ở đất miếu hoặc vượng. ${TD_RULE('no_boc')} Vì vậy lời luận chỉ có thể ứng với người sinh giờ Ngọ có Thái Dương đứng một mình ở Thìn, Tị hoặc Ngọ. ${DISPLAY} Lời luận nói về người giúp việc, cấp dưới theo cách luận của sách cổ.`,
  exclusionVi:[OPEN('no_boc'),
   'Các vế về sát tinh: ở cuối mục Thái Dương, sau câu về Cự Môn, sách ghi “gia Dương Đà Hỏa Linh nô tắc bội chủ”: gặp Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh thì kẻ dưới phản chủ. Khi một trong bốn sao này ở ngay cung Nô Bộc, lời bất lợi ấy chi phối và lời luận trên không áp dụng. Sách không nói rõ câu cuối mục áp dụng cho cả mục hay chỉ cho vế đứng ngay trước; ở đây nó được hiểu là áp dụng cho cả mục. Theo cách hiểu khác, câu ấy chỉ gắn với câu về Cự Môn; khi đó bốn sao ấy vẫn làm lời luận không được đưa ra qua mục riêng của chúng (nói dưới đây). Địa Không và Địa Kiếp không được mục Thái Dương nhắc tới.',
   OPP('no_boc','lời bất lợi “bội chủ” nói trên sẽ áp dụng'),TRINE('no_boc'),NB_SUP,
   CLOSE([C_TAIL,C_OPP,C_CO1,C_SCOPE,'việc chỉ xét giờ Tý và giờ Ngọ để định sinh ban đêm, ban ngày'])].join(' '),
  cautionVi:CAUTION('favourable','no_boc'),
  detailVi:`Câu “Thái Dương nhập miếu vượng chủ phát” là câu mở đầu của mục Thái Dương trong cung Nô Bộc; “miếu vượng” được đọc là miếu hoặc vượng. ${SCOPE_TD('no_boc')} Ngay sau câu mở đầu, mục có một vế bất lợi cho Thái Dương ở cung hãm; vế ấy được xét thành một lời luận riêng, không gộp hay cộng trừ với lời luận này. ${TD_SCOPE_NOTE} ${NO_COND}`,
  relationNoticeVi:'Lời luận này thuộc mục Thái Dương. Cùng mục còn có một vế bất lợi cho Thái Dương ở cung hãm và các câu riêng cho Thái Dương đồng cung Thái Âm hoặc Cự Môn; mỗi câu là lời luận riêng và không được gộp hay cộng trừ với nhau. Độ sáng của Thái Dương ở câu này phụ thuộc giờ sinh theo lời của chính sách; với người sinh ngoài giờ Tý và giờ Ngọ, lời luận chưa được đưa ra.',
  attributionVi:ATTR('no_boc','Thái Dương'),sourceDisclosureVi:DISC('no_boc')}},
 {unitId:'P2:thai_duong:no_boc:2',polarity:'unfavourable',editorial:{
  paragraphs:['Toàn Thư luận Thái Dương ở cung Nô Bộc: “hãm cung vô phận, hữu dã oán chủ, hội tẩu”, tức Thái Dương ở cung hãm thì không có phần người giúp việc; nếu có thì cũng oán chủ và sẽ bỏ đi.'],
  conditionVi:`Thái Dương ở cung Nô Bộc, đứng một mình không có chính tinh khác, và ở cung hãm. ${TD_RULE('no_boc')} Vì vậy lời luận chỉ có thể ứng với người sinh giờ Tý có Thái Dương đứng một mình ở Tý, Tuất hoặc Hợi. ${DISPLAY} Lời luận nói về người giúp việc, cấp dưới theo cách luận của sách cổ.`,
  exclusionVi:[OPEN('no_boc'),
   'Các vế về sát tinh: ở cuối mục Thái Dương, sau câu về Cự Môn, sách ghi “gia Dương Đà Hỏa Linh nô tắc bội chủ”: gặp Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh thì kẻ dưới phản chủ, một lời bất lợi nặng hơn. Khi một trong bốn sao này ở ngay cung Nô Bộc, lời luận không được đưa ra, để lời bất lợi không bị nói nhẹ đi so với sách. Sách không nói rõ câu cuối mục áp dụng cho cả mục hay chỉ cho vế đứng ngay trước; ở đây nó được hiểu là áp dụng cho cả mục. Theo cách hiểu khác, câu ấy chỉ gắn với câu về Cự Môn; khi đó bốn sao ấy vẫn làm lời luận không được đưa ra qua mục riêng của chúng (nói dưới đây).',
   OPP('no_boc','lời bất lợi “bội chủ” nói trên có thể ứng thêm'),TRINE('no_boc'),NB_SUP,
   CLOSE([C_TAIL,C_OPP,C_CO1,C_SCOPE,'việc chỉ xét giờ Tý và giờ Ngọ để định sinh ban đêm, ban ngày'])].join(' '),
  cautionVi:CAUTION('unfavourable','no_boc'),
  detailVi:`Câu này đi liền sau câu mở đầu của mục Thái Dương trong cung Nô Bộc và được giữ trọn ba vế “vô phận”, “hữu dã oán chủ”, “hội tẩu”. ${SCOPE_TD('no_boc')} ${TD_SCOPE_NOTE} Câu mở đầu của mục nói về Thái Dương miếu vượng, theo chiều cát lợi; câu ấy được xét thành một lời luận riêng, không gộp hay cộng trừ với lời luận này. ${NO_COND}`,
  relationNoticeVi:'Lời luận này thuộc mục Thái Dương. Cùng mục còn có câu mở đầu cát lợi cho Thái Dương miếu vượng và các câu riêng cho Thái Dương đồng cung Thái Âm hoặc Cự Môn; mỗi câu là lời luận riêng và không được gộp hay cộng trừ với nhau. Độ sáng của Thái Dương ở câu này phụ thuộc giờ sinh theo lời của chính sách; với người sinh ngoài giờ Tý và giờ Ngọ, lời luận chưa được đưa ra.',
  attributionVi:ATTR('no_boc','Thái Dương'),sourceDisclosureVi:DISC('no_boc')}},
];
// ---- Tật Ách: Thiên Cơ entry J2:666; J2:664 reading order.
const TA_SUP=CO1('tat_ach',`Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn và ${SIX}`,'tai ách, bệnh tật (có câu nói ít tai họa, có câu nói tai họa nhiều hơn khi gặp sát tinh)','Các mục ấy có câu làm nhẹ đi, có câu làm nặng thêm lời luận; lời bất lợi không bao giờ được nói nhẹ đi.');
const TA=[
 {unitId:'P2:thien_co:tat_ach:1',polarity:'unfavourable',editorial:{
  paragraphs:['Toàn Thư luận Thiên Cơ ở cung Tật Ách: “hãm địa đầu diện phá tướng”, tức Thiên Cơ ở đất hãm thì đầu mặt có thương tích, phá tướng.'],
  conditionVi:`Thiên Cơ ở cung Tật Ách, đứng một mình không có chính tinh khác, và ở đất hãm. ${TC_TABLE} Vì vậy lời luận chỉ có thể ứng khi Thiên Cơ đứng một mình ở Sửu hoặc Mùi. ${DISPLAY} Lời luận nói về khuynh hướng tai ách theo cách luận của sách cổ.`,
  exclusionVi:[OPEN('tat_ach'),
   'Vế cuối mục: ở cuối mục Thiên Cơ, sau câu về Thái Âm, sách ghi “gia Dương Hỏa hãm cung hữu mục tật, tứ chi vô lực”: gặp Kình Dương hoặc Hỏa Tinh ở cung hãm thì có bệnh về mắt, tay chân yếu sức. Sách không nói rõ chữ “hãm cung” chỉ độ sáng của Thiên Cơ hay của sao gặp phải. Đây là lời bất lợi nặng thêm, không phải điều làm lời luận mất đi; vì vậy khi Kình Dương hoặc Hỏa Tinh ở ngay cung Tật Ách, lời luận không được đưa ra, để không đưa ra một lời nhẹ hơn lời của sách. Sách không nói rõ câu cuối mục áp dụng cho cả mục hay chỉ cho vế đứng ngay trước; ở đây nó được hiểu là áp dụng cho cả mục.',
   OPP('tat_ach','vế cuối mục nói trên có thể ứng thêm'),TRINE('tat_ach'),TA_SUP,
   CLOSE([C_TAIL,C_OPP,C_CO1,C_SCOPE,C_TC_BRIGHT])].join(' '),
  cautionVi:CAUTION('unfavourable','tat_ach'),
  detailVi:`Câu này đi liền sau câu mở đầu của mục Thiên Cơ trong cung Tật Ách; câu mở đầu ấy, không kèm độ sáng, nói về tai họa thời thơ ấu theo cùng chiều bất lợi, chưa được xét ở đây và không được gộp hay cộng trừ với lời luận này. ${SCOPE_TC('tat_ach','Thiên Cơ, Cự Môn, Thiên Cơ, Thiên Lương và Thiên Cơ, Thái Âm',false)} Câu mở đầu phần Tật Ách dặn trước hết xem sao ở cung Mệnh có lạc hãm, có gặp sát tinh hay Hóa Kỵ hay không, rồi mới xem sao ở cung Tật Ách; đó là thứ tự xem của sách, được nêu kèm, không phải điều kiện của lời luận này. ${NO_COND}`,
  relationNoticeVi:'Lời luận này thuộc mục Thiên Cơ. Cùng mục còn có câu mở đầu về tai họa thời thơ ấu và các câu riêng cho Thiên Cơ đồng cung Cự Môn, Thiên Lương hoặc Thái Âm; mỗi câu là lời luận riêng và không được gộp hay cộng trừ với nhau. Hai sách xếp độ sáng của Thiên Cơ khác nhau; ở đây chỉ dùng bảng của chính quyển sách.',
  attributionVi:ATTR('tat_ach','Thiên Cơ'),sourceDisclosureVi:DISC('tat_ach')}},
];
// ---- Huynh Đệ: Thiên Cơ entry J2:555.
const HD_SUP=CO1('huynh_de','Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn','số anh chị em (có câu nói con số khác, có câu kèm sát tinh hay “tương sinh”)','Kình Dương, Đà La, Hỏa Tinh và Linh Tinh cũng có mục riêng trong cùng phần Huynh Đệ với con số riêng.');
const HD=[
 {unitId:'P2:thien_co:huynh_de:1',polarity:'neutral',editorial:{
  paragraphs:['Toàn Thư luận Thiên Cơ ở cung Huynh Đệ: “Thiên Cơ miếu vượng hữu nhị nhân”, tức Thiên Cơ ở đất miếu, vượng thì có hai anh chị em.'],
  conditionVi:`Thiên Cơ ở cung Huynh Đệ, đứng một mình không có chính tinh khác, và ở đất miếu hoặc vượng. ${TC_TABLE} Khi Thiên Cơ đứng một mình, bảng không ghi Thiên Cơ vượng ở cung nào ngoài các cung đã nói, nên lời luận chỉ có thể ứng khi Thiên Cơ đứng một mình ở Tý hoặc Ngọ. ${DISPLAY} Con số trong câu là cách nói truyền thống của sách, không phải con số chắc chắn.`,
  exclusionVi:[OPEN('huynh_de'),
   'Các vế về sát tinh: ở cuối mục Thiên Cơ, sau câu về Thái Âm, sách ghi “kiến Dương Đà Hỏa Linh tuy hữu nhi khắc hại”: gặp Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh thì tuy có anh em mà có khắc hại. Chữ “kiến” (gặp) ở đây được đọc là sao ấy ở ngay cung Huynh Đệ. Khi một trong bốn sao này ở ngay cung Huynh Đệ, lời bất lợi ấy chi phối và lời luận trên không áp dụng. Sách không nói rõ câu cuối mục áp dụng cho cả mục hay chỉ cho vế đứng ngay trước; ở đây nó được hiểu là áp dụng cho cả mục. Theo cách hiểu khác, câu ấy chỉ gắn với câu về Thái Âm; khi đó bốn sao ấy vẫn làm lời luận không được đưa ra qua mục riêng của chúng (nói dưới đây). Địa Không và Địa Kiếp không được mục Thiên Cơ nhắc tới.',
   OPP('huynh_de','lời bất lợi “khắc hại” nói trên sẽ áp dụng'),TRINE('huynh_de'),HD_SUP,
   CLOSE([C_TAIL,C_OPP,C_CO1,C_SCOPE,C_TC_BRIGHT])].join(' '),
  cautionVi:CAUTION('neutral','huynh_de'),
  detailVi:`Câu “Thiên Cơ miếu vượng hữu nhị nhân” là câu mở đầu của mục Thiên Cơ trong cung Huynh Đệ; “miếu vượng” được đọc là miếu hoặc vượng. ${SCOPE_TC('huynh_de','Thiên Cơ, Cự Môn, Thiên Cơ, Thiên Lương và Thiên Cơ, Thái Âm',false)} Sau câu về Cự Môn, mục có một vế bất lợi cho đất hãm; sách không nói rõ vế ấy là của riêng Thiên Cơ hay của cặp Thiên Cơ, Cự Môn, nên vế ấy chưa được xét và không được gộp hay cộng trừ với lời luận này. ${NO_COND}`,
  relationNoticeVi:'Lời luận này thuộc mục Thiên Cơ. Cùng mục còn có một vế bất lợi cho đất hãm và các câu riêng cho Thiên Cơ đồng cung Cự Môn, Thiên Lương hoặc Thái Âm, mỗi câu với con số riêng; các con số không được gộp hay cộng trừ với nhau. Hai sách xếp độ sáng của Thiên Cơ khác nhau; ở đây chỉ dùng bảng của chính quyển sách.',
  attributionVi:ATTR('huynh_de','Thiên Cơ'),sourceDisclosureVi:DISC('huynh_de')}},
];
// ---- Tài Bạch: Thái Dương entry J2:637 (with J2:164).
const TB_SUP=CO1('tai_bach','Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn, Thiên Khôi, Thiên Việt','tiền bạc (có câu tùy độ sáng, có câu kèm Hóa Kỵ hay “hao”)','Kình Dương, Đà La, Hỏa Tinh và Linh Tinh cũng có mục riêng trong cùng phần Tài Bạch với lời luận riêng, có câu tùy độ sáng.');
const TB=[
 {unitId:'P2:thai_duong:tai_bach:1',polarity:'unfavourable',editorial:{
  paragraphs:['Toàn Thư luận Thái Dương ở cung Tài Bạch: “hãm cung lao lục bất toại”, tức Thái Dương ở cung hãm thì vất vả bôn ba mà không được như ý về tiền bạc.'],
  conditionVi:`Thái Dương ở cung Tài Bạch, đứng một mình không có chính tinh khác, và ở cung hãm. ${TD_RULE('tai_bach')} Vì vậy lời luận chỉ có thể ứng với người sinh giờ Tý có Thái Dương đứng một mình ở Tý, Tuất hoặc Hợi. ${DISPLAY} Lời luận nói về tiền bạc theo cách luận của sách cổ.`,
  exclusionVi:[OPEN('tai_bach'),
   'Mục Thái Dương trong cung Tài Bạch không có vế về sát tinh. Mục có câu riêng cho Thái Dương đồng cung Lộc Tồn, theo chiều cát lợi; khi Lộc Tồn ở ngay cung Tài Bạch, lời luận không được đưa ra, vì hai câu chỉ hai chiều khác nhau và không được gộp hay cộng trừ với nhau.',
   OPP('tai_bach','lời luận có thể nặng hơn'),TRINE('tai_bach'),TB_SUP,
   CLOSE([C_OPP,C_CO1,C_SCOPE,'việc chỉ xét giờ Tý và giờ Ngọ để định sinh ban đêm, ban ngày'])].join(' '),
  cautionVi:CAUTION('unfavourable','tai_bach'),
  detailVi:`Câu này đi liền sau câu mở đầu của mục Thái Dương trong cung Tài Bạch. ${SCOPE_TD('tai_bach')} ${TD_SCOPE_NOTE} Câu mở đầu của mục nói về Thái Dương nhập miếu, theo chiều cát lợi; theo cách xét độ sáng nói trên, một câu chỉ nói “nhập miếu” không bao giờ được xác định cho người sinh ban ngày, nên câu ấy chưa được xét và không được gộp hay cộng trừ với lời luận này. ${NO_COND}`,
  relationNoticeVi:'Lời luận này thuộc mục Thái Dương. Cùng mục còn có câu mở đầu cát lợi cho Thái Dương nhập miếu và các câu riêng cho Thái Dương đồng cung Thái Âm, Lộc Tồn hoặc Cự Môn; mỗi câu là lời luận riêng và không được gộp hay cộng trừ với nhau. Độ sáng của Thái Dương ở câu này phụ thuộc giờ sinh theo lời của chính sách; với người sinh ngoài giờ Tý và giờ Ngọ, lời luận chưa được đưa ra.',
  attributionVi:ATTR('tai_bach','Thái Dương'),sourceDisclosureVi:DISC('tai_bach')}},
];
// ---- Tật Ách g1: Thiên Đồng entry J2:669 pair clause with Cự Môn; co-host Cự Môn entry J2:674 (tails); Hóa Kỵ under the recorded rule.
const TG=[
 // Version 2: the gloss of the pair clause, the supporting-star and malefic arm (only what J2:678-685 show), the closing sentence (no
 // approval or status wording) and the detail (no claim about the brightness table, which is not cited) were rewritten after two
 // independent editorial reviews of version 1 rejected it. The encoding is unchanged.
 {unitId:'P2:thien_dong:tat_ach:1',polarity:'unfavourable',version:2,editorial:{
  paragraphs:['Toàn Thư luận Thiên Đồng ở cung Tật Ách: đồng cung Cự Môn thì “tâm khí tật”, tức có bệnh về tim và khí theo cách nói của sách cổ.'],
  conditionVi:'Thiên Đồng và Cự Môn phải cùng ở cung Tật Ách (hai sao này chỉ đồng cung ở Sửu hoặc Mùi). Lời luận nói về khuynh hướng tai ách theo cách luận của sách cổ và không mở rộng thành lời khẳng định cho toàn bộ lá số.',
  exclusionVi:[OPEN('tat_ach'),
   'Mục Cự Môn, sao đồng cung, có câu riêng cho cặp sao này. Ngay sau câu ấy, sách ghi “gia Dương Hỏa tửu miễn chi tật”: gặp Kình Dương hoặc Hỏa Tinh thì thêm một chứng bệnh khác mà sách gọi là “tửu miễn”. Chữ của sách được giữ nguyên; nghĩa của chữ này chưa được xác định ở đây. Ở cuối mục, sách ghi “gia Kỵ hữu nhĩ mục chi ưu”: gặp Hóa Kỵ thì có nỗi lo về tai và mắt.',
   'Hai vế này là lời bất lợi nặng thêm, không phải điều làm lời luận mất đi. Vì vậy, khi Kình Dương hoặc Hỏa Tinh ở ngay cung Tật Ách, lời luận không được đưa ra. Khi một sao trong cung Tật Ách mang Hóa Kỵ của năm sinh, lời luận cũng không được đưa ra. Như vậy lời luận không bao giờ được đưa ra nhẹ hơn lời của sách.',
   'Chữ “Kỵ” ở đây được hiểu là Hóa Kỵ của năm sinh, và chỉ được xét khi mọi bảng Tứ Hóa được dùng ở đây đều cho cùng một kết quả. Với người sinh năm Canh, các bảng ghi Hóa Kỵ khác nhau (có bảng ghi ở chính Thiên Đồng), nên lời luận không được đưa ra. Theo một cách hiểu ít người theo, chữ “Kỵ” chỉ Đà La; Đà La cũng làm lời luận không được đưa ra, như nói ở dưới.',
   'Hai vế này đứng ngay sau câu riêng của mục Cự Môn cho cặp sao này. Vì vậy, theo cả hai cách đọc (áp dụng cho cả mục, hay chỉ cho vế đứng ngay trước), chúng đều gắn với cặp sao này.',
   'Sao chỉ ở cung đối diện hoặc ở hai cung tam hợp: các vế trên dùng chữ “gia”, được hiểu là sao ở ngay cung Tật Ách. Sao chỉ ở đối cung hay tam hợp không được tính, và lời luận vẫn có thể được đưa ra. Theo cách hiểu tính cả các cung ấy, các lời bất lợi nói trên có thể ứng thêm; điều ấy được nêu ra ở đây, không bị bỏ qua.',
   'Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn, Đà La và Kình Dương mỗi sao có một mục riêng trong phần cung Tật Ách. Các mục ấy có câu nói ít tai họa, có câu nói tai họa nhiều hơn, có câu nêu chứng bệnh riêng.',
   'Hỏa Tinh, Linh Tinh, Địa Không và Địa Kiếp không có mục riêng đứng tên một mình. Chúng được nêu kèm trong các mục ấy, như những sao làm tai họa nhiều hơn; Linh Tinh còn được nêu cùng Kình Dương trong một câu ngắn ở cuối các mục sao.',
   'Khi một trong mười một sao này ở cung Tật Ách, lời luận không được đưa ra. Sách không nói lời luận nào chi phối khi hai mục cùng ứng. Việc không đưa ra lời luận trong trường hợp này là quy ước của dự án; theo cách hiểu khác, các lời luận được nêu cùng nhau, không gộp hay cộng trừ. Lời bất lợi không bao giờ được nói nhẹ đi.',
   'Các điểm sau là quy ước của dự án, không phải lời của sách; cách hiểu khác của từng điểm đã nêu ở trên: '+[C_TAIL,'việc chỉ xét các sao ở ngay cung Tật Ách',C_CO1,'việc coi câu mở đầu của mục Thiên Đồng là lời luận dành cho sao đứng một mình, không chi phối câu riêng của cặp sao'].map((x,i)=>`(${i+1}) ${x}`).join('; ')+'.'].join(' '),
  cautionVi:CAUTION('unfavourable','tat_ach'),
  detailVi:'Câu “Cự Môn đồng tâm khí tật” là một vế của mục Thiên Đồng trong cung Tật Ách. Câu mở đầu mục Thiên Đồng nói khi Thiên Đồng nhập miếu thì ít tai họa; đó là lời luận cát lợi gắn với độ sáng của sao, không được xét ở đây. Theo quy ước của dự án, câu mở đầu ấy không chi phối câu riêng của cặp sao. Theo cách hiểu khác, câu ấy cũng áp dụng cho cặp sao này khi Thiên Đồng nhập miếu; độ sáng của Thiên Đồng không được xét trong lời luận này. Mục Thiên Đồng còn có các vế cho Thiên Đồng đồng cung Thái Âm hoặc Thiên Lương; các vế ấy không ứng khi Thiên Đồng đồng cung Cự Môn. Câu mở đầu phần Tật Ách dặn trước hết xem sao ở cung Mệnh có lạc hãm, có gặp sát tinh hay Hóa Kỵ hay không, rồi mới xem sao ở cung Tật Ách; đó là thứ tự xem của sách, được nêu kèm, không phải điều kiện của lời luận này. Câu riêng của cặp sao không nêu điều kiện về tuổi, giới tính hay độ sáng.',
  relationNoticeVi:'Lời luận này thuộc mục Thiên Đồng. Mục Cự Môn trong cung Tật Ách cũng có câu riêng cho cặp sao này, nêu một chứng bệnh khác, cùng chiều bất lợi; hai câu là lời luận riêng của từng mục, được ghi rõ nguồn và không được gộp hay cộng trừ với nhau.',
  attributionVi:ATTR('tat_ach','Thiên Đồng'),sourceDisclosureVi:DISC('tat_ach')}},
];
// ---- r2 cohort successors, editorial /2: revision after the independent editorial reviews rejected /1 (reports held by the coordinator).
// The base cohorts' text above is unchanged. Changes, applied by exact replacement (each must hit once):
//  - MEDIUM: the closing sentence says only that the listed points are project conventions, not the book's words, with their
//    alternatives. All status / approval / authorship wording is removed. The fold of the table labels is no longer listed as a project
//    convention: it is part of the adopted brightness rule.
//  - r2 layout: exclusionVi names the brightness exclusion. A seat whose grade does not meet the clause is excluded; an undecided grade
//    (a "nhàn" seat) withholds the reading.
//  - LOW: the brightness table is attributed to its lines in the Thiên Cơ entry of the Mệnh section (J2:148 / 151 / 153, and J2:59 for the
//    "nhàn" seat), and those lines are cited. 和平 is rendered "bình hòa". Pair lists use dashes. The Nô Bộc limb 陷空怨主 is named by its
//    sense. The own-entry claims are limited to the cited lines: Huynh Đệ has 羊玲 / 火星 / 鈴星 entries and no Đà La entry; Tật Ách has
//    no Hỏa Tinh, Địa Không or Địa Kiếp entry.
const CLOSE_OLD='Các điểm sau là quy ước của dự án do AI đề xuất, không phải lời của sách và chưa được chủ dự án chấp thuận; cách hiểu khác của từng điểm đã nêu ở trên: ';
const CLOSE_NEW='Các điểm sau là quy ước của dự án, không phải lời của sách; cách hiểu khác của từng điểm đã nêu ở trên: ';
const TC_TABLE2=`Theo ${TABLE}, ở các dòng về vị trí của Thiên Cơ trong mục Thiên Cơ phần cung Mệnh, xét tại cung mà Thiên Cơ đang đóng (cung sao chỉ chiếu tới không được coi là sao đóng): khi Thiên Cơ đứng một mình, sao nhập miếu ở Tý và Ngọ, hãm địa ở Sửu và Mùi, bình hòa ở Hợi; ở Tị sách ghi Thiên Cơ bình hòa, và ở một dòng khác ghi Thiên Cơ ở Tị là “nhàn cung”; ở mọi cung có chữ “nhàn” lời luận về độ sáng đều không được đưa ra. Chữ “nhập miếu” và “hãm địa” của bảng được đọc là “miếu” và “hãm” để so với lời của câu này.`;
const BR_EX=(p,word)=>`Độ sáng: khi bảng độ sáng nói ở phần điều kiện ghi Thiên Cơ ở mức khác ${word} tại cung ${PV[p]}, lời luận không áp dụng; khi độ sáng chưa xác định được (như ở cung có chữ “nhàn”), lời luận không được đưa ra.`;
const DASH=[['các cặp Thiên Cơ, Thiên Lương, Thiên Cơ, Thái Âm và Thiên Cơ, Cự Môn','các cặp Thiên Cơ – Thiên Lương, Thiên Cơ – Thái Âm và Thiên Cơ – Cự Môn'],
 ['các cặp Thiên Cơ, Cự Môn, Thiên Cơ, Thiên Lương và Thiên Cơ, Thái Âm','các cặp Thiên Cơ – Cự Môn, Thiên Cơ – Thiên Lương và Thiên Cơ – Thái Âm']];
const HD_SUP2=CO1('huynh_de','Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn','số anh chị em (có câu nói con số khác, có câu kèm sát tinh hay “tương sinh”)','Trong cùng phần Huynh Đệ còn có một mục ghi “Dương Linh” (Kình Dương với Linh Tinh), một mục Hỏa Tinh và một mục Linh Tinh, mỗi mục với con số riêng; phần này không có mục riêng cho Đà La, và Đà La được xếp chung vào nhóm này như một cách làm thận trọng của dự án. Địa Không và Địa Kiếp không được mục Thiên Cơ nhắc tới và không có mục riêng ở đây; chúng chỉ được xét trong đoạn về sao ở đối cung.');
const TA_SUP2=CO1('tat_ach','Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn, Đà La và Kình Dương','tai ách, bệnh tật (có câu nói ít tai họa, có câu nói tai họa nhiều hơn khi gặp sát tinh)',`Phần Tật Ách còn có một dòng “Dương Linh” nói chung về Kình Dương với Linh Tinh. Hỏa Tinh, Địa Không và Địa Kiếp không có mục riêng trong phần này, nhưng được các mục Văn Xương, Văn Khúc, Tả Phù, Hữu Bật và Lộc Tồn nhắc tới trong vế gặp sát tinh; khi một trong ${SIX} ở cung Tật Ách, lời luận cũng không được đưa ra. Các mục ấy có câu làm nhẹ đi, có câu làm nặng thêm lời luận; lời bất lợi không bao giờ được nói nhẹ đi.`);
const NB_LIMB=['Ngay sau câu mở đầu, mục có một vế bất lợi cho Thiên Cơ ở đất hãm, kèm một chữ mà ứng dụng chưa xác định được nghĩa; vế ấy chưa được xét',
 'Ngay sau câu mở đầu, mục có một vế bất lợi cho Thiên Cơ ở đất hãm lại gặp “không”: người dưới oán chủ; chữ “không” ở đây chỉ sao nào thì ứng dụng chưa xác định được, nên vế ấy chưa được xét'];
function r2Of(base, { word, sup, extra = [] }) {
 const rep = (t, a, b) => { if (t.split(a).length !== 2) throw Error('BATCH_BR1_R2_REPLACE ' + base.unitId + ': ' + a.slice(0, 40)); return t.replace(a, b); };
 const e = structuredClone(base.editorial);
 e.conditionVi = rep(e.conditionVi, TC_TABLE, TC_TABLE2);
 e.exclusionVi = rep(e.exclusionVi, OPEN(base.palace), `${OPEN(base.palace)} ${BR_EX(base.palace, word)}`);
 e.exclusionVi = rep(e.exclusionVi, CLOSE_OLD, CLOSE_NEW);
 e.exclusionVi = rep(e.exclusionVi, `; (5) ${C_TC_BRIGHT}.`, '.');
 if (sup) e.exclusionVi = rep(e.exclusionVi, sup[0], sup[1]);
 for (const [f, a, b] of extra) e[f] = rep(e[f], a, b);
 for (const f of ['detailVi', 'relationNoticeVi']) for (const [a, b] of DASH) if (e[f].includes(a)) e[f] = e[f].replace(a, b);
 return { ...base, version: 2, editorial: e };
}
const pick = (arr, id) => ({ ...arr.find(x => x.unitId === id), palace: id.split(':')[2] });
const HD2 = [r2Of(pick(HD, 'P2:thien_co:huynh_de:1'), { word: 'miếu, vượng', sup: [HD_SUP, HD_SUP2], extra: [['exclusionVi', 'khi đó bốn sao ấy vẫn làm lời luận không được đưa ra qua mục riêng của chúng (nói dưới đây)', 'khi đó bốn sao ấy vẫn làm lời luận không được đưa ra theo đoạn về các mục riêng nói dưới đây']] })];
const NB2 = [r2Of(pick(NB, 'P2:thien_co:no_boc:1'), { word: 'miếu', extra: [['detailVi', NB_LIMB[0], NB_LIMB[1]],
 ['relationNoticeVi', 'Cùng mục còn có một vế bất lợi cho Thiên Cơ ở đất hãm', 'Cùng mục còn có một vế bất lợi cho Thiên Cơ ở đất hãm gặp “không” (người dưới oán chủ)']] })];
const TA2 = [r2Of(pick(TA, 'P2:thien_co:tat_ach:1'), { word: 'hãm', sup: [TA_SUP, TA_SUP2] })];
for (const x of [...HD2, ...NB2, ...TA2]) delete x.palace;
// ---- huynh-de-br1r2-cohort editorial /3: revision after the 2026-11-15 independent review rejected /2 (MEDIUM unsupported_assertions).
// Only this unit changes; the no-boc / tat-ach r2 text (shared DISPLAY sentence) is unchanged. Changes, by exact replacement:
//  - MEDIUM: the claim that the Tân Biên grades of Thiên Cơ differ from the book's lines is dropped (conditionVi DISPLAY sentence and
//    relationNoticeVi): no Tân Biên line is cited. The display sentence now says only that the displayed brightness is not used here.
//  - LOW: the solo-seat sentence is restated over the cited position lines; the opposite-palace alternative names only the four stars of
//    the "khắc hại" tail, not Địa Không / Địa Kiếp.
const HD3_REPL = [
 ['conditionVi', 'Khi Thiên Cơ đứng một mình, bảng không ghi Thiên Cơ vượng ở cung nào ngoài các cung đã nói, nên lời luận chỉ có thể ứng khi Thiên Cơ đứng một mình ở Tý hoặc Ngọ.',
  'Trong các dòng vị trí nói trên, chỉ Tý và Ngọ được ghi là nhập miếu và không dòng nào ghi Thiên Cơ vượng, nên lời luận chỉ có thể ứng khi Thiên Cơ đứng một mình ở Tý hoặc Ngọ.'],
 ['conditionVi', DISPLAY, 'Độ sáng hiển thị trên lá số không dùng để xét câu này; lời luận này chỉ xét theo các dòng vị trí của Thiên Cơ trong quyển 2 nói trên.'],
 ['exclusionVi', 'Theo cách hiểu tính cả đối cung, lời bất lợi “khắc hại” nói trên sẽ áp dụng.',
  'Theo cách hiểu tính cả đối cung, lời bất lợi “khắc hại” nói trên sẽ áp dụng khi Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh ở đối cung; Địa Không và Địa Kiếp không được câu ấy nêu tên.'],
 ['relationNoticeVi', 'Hai sách xếp độ sáng của Thiên Cơ khác nhau; ở đây chỉ dùng bảng của chính quyển sách.', 'Độ sáng ở đây chỉ xét theo các dòng vị trí của Thiên Cơ trong chính quyển sách.'],
];
const HD3 = HD2.map(x => { const e = structuredClone(x.editorial);
 for (const [f, a, b] of HD3_REPL) { if (e[f].split(a).length !== 2) throw Error('BATCH_BR1_R3_REPLACE ' + x.unitId + ': ' + a.slice(0, 40)); e[f] = e[f].replace(a, b); }
 return { ...x, version: 3, editorial: e }; });
// ---- huynh-de-br1r3-cohort editorial /1: the same-ID source successor (r3 packet) of P2:thien_co:huynh_de:1, after the 2026-11-16
// independent review rejected the r2 record a1a30448 (MEDIUM conditional_applicability: the encoded negated grade arm was [V, Đ, B, H],
// which excludes vượng; r3 encodes not(miếu or vượng)). The public text already stated that the reading applies at miếu or vượng and is
// excluded at any other grade, so the exclusion text is unchanged. LOW of the same report: the solo-seat sentence of conditionVi could be
// read as "the book never grades Thiên Cơ vượng"; it is limited to the cited solo-seat position lines. Everything else is HD3 verbatim.
const HD4_REPL = [
 ['conditionVi', 'Trong các dòng vị trí nói trên, chỉ Tý và Ngọ được ghi là nhập miếu và không dòng nào ghi Thiên Cơ vượng, nên lời luận chỉ có thể ứng khi Thiên Cơ đứng một mình ở Tý hoặc Ngọ.',
  'Các dòng vị trí nói trên là các dòng về Thiên Cơ đứng một mình; trong các dòng ấy, chỉ Tý và Ngọ được ghi là nhập miếu, và không dòng nào trong số ấy ghi Thiên Cơ đứng một mình ở đất vượng, nên lời luận chỉ có thể ứng khi Thiên Cơ đứng một mình ở Tý hoặc Ngọ. Độ sáng của Thiên Cơ khi đồng cung với một chính tinh khác không được xét ở đây, vì lời luận này chỉ dành cho Thiên Cơ đứng một mình.'],
];
const HD4 = HD3.map(x => { const e = structuredClone(x.editorial);
 for (const [f, a, b] of HD4_REPL) { if (e[f].split(a).length !== 2) throw Error('BATCH_BR1_R3_SUCCESSOR_REPLACE ' + x.unitId + ': ' + a.slice(0, 40)); e[f] = e[f].replace(a, b); }
 return { ...x, version: 1, editorial: e }; });
export const EDITORIALS={'quan-loc-br1-cohort':QL,'no-boc-br1-cohort':NB,'tat-ach-br1-cohort':TA,'huynh-de-br1-cohort':HD,'tai-bach-br1-cohort':TB,'tat-ach-g1-cohort':TG,
 'huynh-de-br1r2-cohort':HD3,'no-boc-br1r2-cohort':NB2,'tat-ach-br1r2-cohort':TA2,'huynh-de-br1r3-cohort':HD4};
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const HAN=/[㐀-鿿豈-﫿]/u, CODES=/\b(?:J2|MDC|P2|CO-1|EX-1|SCOPE-1|R-GRADE|KIAN|SISHA|KONG|HAO|B3-ADJ|D-1|D-6|D-8a?|L-10|W2|T1|DN)\b/u;
export function lint(e){
 const out=[];
 for(const f of FIELDS)for(const t of [e[f]].flat()){
  if(typeof t!=='string'||!t.trim())out.push(`${f}: empty`);
  else{if(t.length>4000)out.push(`${f}: ${t.length} characters`);if(HAN.test(t))out.push(`${f}: Han character`);if(CODES.test(t))out.push(`${f}: internal code`);
   if(PUBLIC_RIGHTS_WORDING.test(t.normalize('NFC')))out.push(`${f}: rights wording`);if(releasePredictionFindings(t).length)out.push(`${f}: prediction ${JSON.stringify(releasePredictionFindings(t))}`);}
 }
 return out;
}
const P2BR_FILES=[
 file('P2BR-CONTRACT','backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_BRIGHTNESS.md','MDC-P2BR/1 contract text (implemented, not adopted)'),
 file('P2BR-SPEC','backend/src/knowledge/semantics/domainContracts/p2-brightness-decisions.v1.json','P2-BR-DFR/1 decision spec (not adopted)'),
 file('OD-D1D6-P2-01','docs/planning/adoption/OD-D1D6-P2-01.decision.md','owner decision the contract implements'),
 file('OD-D1D6-P2-01a','docs/planning/adoption/OD-D1D6-P2-01a.clarification.md','owner clarification (strict 閑)'),
 file('W2-PROFILE','backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json','J2 own brightness table (approval not carried)'),
 file('P2-IMPACT','docs/knowledge/research/d1-d6-brightness-decision/p2-impact.json','W2_FOLD_P2 seat analysis (research)'),
];
export function build(cohortId){
 const c=COHORTS[cohortId],packet=JSON.parse(lf(c.packet));
 const used=contractsOf(packet.units.flatMap(u=>u.blockers)),REC=c.r2?RECORDS_R2:RECORDS;
 const sources=[...c.lines.map(span),
  file('P2-PACKET',c.packet,c.packetRole??'frozen source unit'),
  file('P1-RELATIONS','docs/knowledge/research/v3-domain-rulings-p1/relations.json','runtime relations and separate cell-dispute signals'),
  file('P1-CONVENTIONS','docs/knowledge/research/v3-domain-rulings-p1/conventions.json','source convention registry'),
  file('P2-CONVENTIONS','docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json','frozen P2 alternatives'),
  file('EDITORIAL-POLICY','docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md','editorial qualifications'),
  file('P6-PRESENTATION','docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json','presentation contract'),
  ...(used.includes('MDC-P2BR/1')&&!REC['MDC-P2BR/1']?P2BR_FILES:[]),
  ...used.filter(k=>REC[k]).map(k=>file(recordSourceId(k),REC[k],(c.r2&&ROLE_R2[k])||'AI_DELEGATED_DOMAIN_DECISION record at the AUTHORITY_V2 base'))];
 const ALL=sources.map(s=>s.id),E=EDITORIALS[c.editorialOf??cohortId].filter(x=>packet.units.some(u=>u.unitId===x.unitId));
 if(JSON.stringify(E.map(x=>x.unitId))!==JSON.stringify(packet.units.map(u=>u.unitId)))throw Error('BATCH_BR1_COHORT_IDENTITY '+cohortId);
 for(const e of E){const bad=lint(e.editorial);if(bad.length)throw Error(`BATCH_BR1_TEXT ${e.unitId}: ${bad.join('; ')}`);
  if(e.polarity!==packet.units.find(u=>u.unitId===e.unitId).valence.toLowerCase())throw Error('BATCH_BR1_POLARITY '+e.unitId);}
 return {schema:'b3.v3-wave-editorial-candidates/2',cohortId,
  about:`Private draft editorial preparation for the ${cohortId} ${c.palace} units (research packet ${c.packet}); READY_PENDING_DECISION on ${used.join(', ')}${used.includes('MDC-P2BR/1')?(c.r2?' (cohort successor on the r2 packet; MDC-P2BR/1 owner adoption record cited)':' (MDC-P2BR/1 implemented, NOT adopted: brightness leaves)'):''}; NOT registered; no editorial review, approval or release decision.`,
  author:{kind:'ai-agent',agent:'claude',model:'claude-opus-5-5',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:c.packet,sha256:sha(lf(c.packet))},sources,
  candidates:packet.units.map(u=>{const e=E.find(x=>x.unitId===u.unitId);
   return {unitId:u.unitId,editorialVersion:`${cohortId}-vi/${e.version??1}`,
    // adoptionRecordsPending is listed only when a record is missing: the registered servedUnder has exactly {decisions, adoptionRecordSha256s}.
    // r2: adoptionRecordSha256s in CONTRACTS order, as v3Inputs.palaceServedUnder requires.
    servedUnder:c.r2?{decisions:[...u.blockers].sort(),adoptionRecordSha256s:CONTRACTS.filter(x=>contractsOf(u.blockers).includes(x.id)).map(x=>sha(raw(REC[x.id])))}
     :(pending=>({decisions:[...u.blockers],adoptionRecordSha256s:contractsOf(u.blockers).filter(k=>RECORDS[k]).map(k=>sha(raw(RECORDS[k]))),...(pending.length?{adoptionRecordsPending:pending}:{})}))(contractsOf(u.blockers).filter(k=>!RECORDS[k])),
    editorial:e.editorial,scope:'STAR_PLACEMENT',
    anchors:{hostStarId:u.starId,functionPalaceId:u.palace,cohostStarIds:u.cohostStarId?[u.cohostStarId]:[],cohostMode:u.cohostStarId?'ALL_OF':c.r2?'NAMED_IN_CONDITION':'NONE'},
    sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(e.editorial[field])),sourceIds:ALL}))};})};
}
const out=id=>ROOT+`docs/engineering/release-preparation/${id}/candidates.authored.json`;
const text=id=>JSON.stringify(build(id),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 let stale=0;
 for(const id of Object.keys(COHORTS)){
  if(mode==='--write'){mkdirSync(ROOT+`docs/engineering/release-preparation/${id}`,{recursive:true});writeFileSync(out(id),text(id));}
  else{let cur=null;try{cur=readFileSync(out(id),'utf8').replaceAll('\r\n','\n');}catch{}if(cur!==text(id)){console.error('BATCH_BR1_CANDIDATES_STALE '+id);stale++;}}
  console.log(`${id}/candidates.authored.json ${mode==='--write'?'written':'checked'}`);
 }
 if(stale)process.exit(1);
}
