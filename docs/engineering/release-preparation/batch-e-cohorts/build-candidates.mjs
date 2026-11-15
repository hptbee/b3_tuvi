// Builds the four batch-E cohort files (tu-tuc-e-cohort, no-boc-e-cohort, dien-trach-e-cohort, huynh-de-e-cohort /candidates.authored.json):
// Vietnamese editorial drafts for the 16 units of docs/knowledge/research/v3-p2-batch-e-units, every source pin computed from the committed
// bytes. Drafting only: no review, approval or release decision is written here. Units that name a MDC-P2SETS/1 key cite the AUTHORITY_V2
// record docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json in servedUnder (the d2 / PR #549 pattern); the presence-only units carry no
// servedUnder. House style of the released P2 units and of the approved REVISIONS-18 texts: presence tested in the function palace itself,
// the opposite-palace case withheld with its adverse reading named, the two tam hợp palaces disclosed as not evaluated with the adverse
// reading quoted at full strength, every grade-keyed arm of the same entry disclosed as not evaluated, no internal codes, no rights status,
// no Han characters, no quotation of an unreleased peer clause, and the J2:601 / J2:604 notices on every Tử Tức reading.
//   node docs/engineering/release-preparation/batch-e-cohorts/build-candidates.mjs --write | --check
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {canonicalJson} from '../../../../backend/src/knowledge/stars/starContent.js';
import {SECTION_SCOPE_NOTICES} from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const raw=p=>readFileSync(ROOT+p,'utf8');
const lf=p=>raw(p).replaceAll('\r\n','\n');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const J2='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const RD='docs/knowledge/research/v3-p2-batch-e-units/';
const REC='docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json';
const lines=lf(J2).split('\n');
const span=n=>({id:'J2-'+n,path:J2,startLine:n,endLine:n,sha256:sha(lines[n-1]),fullFileSha256:sha(lf(J2)),hashMethod:'LF_SPAN_NO_TERMINAL_LF',original:lines[n-1],sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'});
const file=(id,path,role)=>({id,path,sha256:sha(raw(path)),hashMethod:'FULL_FILE_BYTES',role});
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
export const COHORTS={
 'tu-tuc-e-cohort':{packet:RD+'tu-tuc-units-e.json',palace:'tu_tuc',lines:[601,604,605,621,...range(623,630)],soloIds:['P2:that_sat:tu_tuc:1']},
 'no-boc-e-cohort':{packet:RD+'no-boc-units-e.json',palace:'no_boc',lines:[716,717,...range(719,735)],soloIds:[]},
 'dien-trach-e-cohort':{packet:RD+'dien-trach-units-e.json',palace:'dien_trach',lines:[769,770,773,775,...range(780,787)],soloIds:[]},
 'huynh-de-e-cohort':{packet:RD+'huynh-de-units-e.json',palace:'huynh_de',lines:[559,560,562,566,...range(568,574)],soloIds:[]},
};
// ---- shared house-style sentences
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const PV={tu_tuc:'Tử Tức',no_boc:'Nô Bộc',dien_trach:'Điền Trạch',huynh_de:'Huynh Đệ'};
const SV={that_sat:'Thất Sát',tu_vi:'Tử Vi',vu_khuc:'Vũ Khúc',thien_phu:'Thiên Phủ',pha_quan:'Phá Quân',thien_tuong:'Thiên Tướng',tham_lang:'Tham Lang',thien_dong:'Thiên Đồng',cu_mon:'Cự Môn',thai_am:'Thái Âm',thien_luong:'Thiên Lương',liem_trinh:'Liêm Trinh'};
const BV={1:'Tý',2:'Sửu',3:'Dần',4:'Mão',5:'Thìn',6:'Tỵ',7:'Ngọ',8:'Mùi',9:'Thân',10:'Dậu',11:'Tuất',12:'Hợi'};
const TOPIC={tu_tuc:'Lời luận nói về đường con cái theo cách luận của sách cổ; con số trong câu là cách nói truyền thống của sách.',
 no_boc:'Lời luận nói về người giúp việc, kẻ dưới, người làm công; không mở rộng thành lời khẳng định cho toàn bộ lá số.',
 dien_trach:'Lời luận nói về nhà cửa, ruộng vườn, điền sản theo sách cổ; không mở rộng thành lời khẳng định cho toàn bộ lá số.',
 huynh_de:'Lời luận nói về anh chị em theo sách cổ; không mở rộng thành lời khẳng định cho toàn bộ lá số.'};
const REAL={tu_tuc:'về con cái thực tế',no_boc:'về những người thực tế quanh mình',dien_trach:'về tài sản thực tế',huynh_de:'về gia đình thực tế'};
const CAUTION=(pol,p)=>pol==='favourable'?`Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn ${REAL[p]}. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.`
 :pol==='unfavourable'?`Đây là lời luận bất lợi của sách cổ, được nêu đúng mức của sách, không phải lời đoán chắc chắn ${REAL[p]}. Câu này không xóa bỏ các lời luận khác trong lá số.`
 :`Đây là lời luận của sách cổ, không phải lời đoán chắc chắn ${REAL[p]}. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.`;
const OPEN=p=>`Các sao dưới đây được xét khi chúng ở ngay cung ${PV[p]}, trừ khi có nói khác.`;
const OPP=(p,why,adverse)=>`Sao chỉ ở cung đối diện (đối cung): ${why} nên khi ${SIX} chỉ ở đối cung mà không ở cung ${PV[p]}, các sao ấy không bị bỏ qua: lời luận không được đưa ra. Theo cách hiểu tính cả đối cung, ${adverse} sẽ áp dụng.`;
const TRINE=(p,adverse)=>`Sao chỉ ở hai cung tam hợp: khi các sao này chỉ ở hai cung tam hợp với cung ${PV[p]}, ứng dụng không xét đến; lời luận vẫn có thể được đưa ra. Theo cách hiểu tính cả tam phương tứ chính, ${adverse} sẽ áp dụng; các lời luận ấy được nêu ra ở đây, không bị bỏ qua.`;
const WHY_OPP={tu_tuc:'câu mở đầu cung Tử Tức dặn xem cả cung đối diện có xung hình hay không,',other:'sách không nói rõ các sao gặp phải có gồm sao ở đối cung hay không,'};
const CONV=(p,lead='Cách đọc chữ “kiến”, cách đọc câu cuối mục')=>`${lead} và việc chỉ xét các sao ở ngay cung ${PV[p]} và ở đối cung, không xét hai cung tam hợp, là quy ước của dự án do AI đề xuất, không phải lời của sách và chưa được chủ dự án chấp thuận.`;
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
const NEVER_NET='mỗi câu là lời luận riêng của mục ấy và không được gộp hay cộng trừ với nhau.';
const ATTR=(host,p)=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${SV[host]} trong phần cung ${PV[p]}.`;
const DISC=p=>`Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung ${PV[p]}), dựa trên bản chép iztro.`;
const PAIRCOND=(h,c,p,b)=>`${SV[h]} và ${SV[c]} phải cùng ở cung ${PV[p]} (hai sao này chỉ đồng cung ở ${BV[b[0]]} hoặc ${BV[b[1]]}).`;
const L601=SECTION_SCOPE_NOTICES.tu_tuc.text;
// The J2:604 notice exactly as in the approved Tử Tức Thiên Tướng text (REVISIONS-18).
export const L604='Lời cổ nhân của cung Tử Tức (Tử Vi Đẩu Số Toàn Thư, quyển 2): sách viết rằng chuyên xem hình sát thủ bản cung mà không có chế hóa tương sinh thì sách luận là tất yếu tuyệt tự, không có con nối dõi. Sách lại viết sinh ban ngày sợ nhất Thái Âm lâm, sinh ban đêm sợ nhất Thái Dương chiếu; sao ấy nếu ở cung con cái thì sách luận là e không có con. Sách dùng chữ “tất nhiên”, tức tất yếu, cho vế thứ nhất và chữ “e” cho vế thứ hai; sự khác biệt ấy được giữ nguyên. Ứng dụng chưa xác định được điều kiện của câu này (“hình sát”, “chế hóa tương sinh”), nên đây là một câu của sách cổ được nêu kèm, không loại bỏ hay thay đổi luận giải trên, và không phải là dự đoán chắc chắn.';

// ---- Tử Tức (J2:621)
const TT_TAIL='“kiến Dương Đà Hỏa Linh Không Kiếp toàn vô, túng hữu bất thành khí, tất cường hoành bại gia chi tử”';
const TT_TAIL_VI='trong cung Tử Tức gặp Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp thì sách luận là không có con; dù có cũng không nên người, ắt là người con ngang ngược, làm bại hoại gia nghiệp. Khi đó lời luận bất lợi này chi phối và lời luận trên không áp dụng. Chữ “tất” là lời của sách cổ, không phải lời đoán chắc chắn.';
const TT_ADV='lời bất lợi “toàn vô, túng hữu bất thành khí, tất cường hoành bại gia chi tử” (không có con; dù có cũng không nên người, là người con ngang ngược làm bại hoại gia nghiệp) của câu cuối mục';
const TT_MAL='Các câu riêng của Kình Dương, Đà La, Hỏa Tinh và Linh Tinh trong cùng phần Tử Tức đều nằm trong trường hợp sáu sát tinh nêu trên.';
const TU_TUC=[
 {unitId:'P2:that_sat:tu_tuc:1',polarity:'unfavourable',editorial:{
  paragraphs:['Toàn Thư luận Thất Sát ở cung Tử Tức: “chủ cô, nhất nhân chi phận”, tức chủ về sự cô quạnh trong đường con cái, phận chỉ được một người con.'],
  conditionVi:'Thất Sát ở cung Tử Tức và là chính tinh duy nhất trong cung (theo cách an sao: ở Tý, Dần, Thìn, Ngọ, Thân hoặc Tuất). Khi Thất Sát đồng cung Tử Vi, mục Thất Sát có câu riêng cho cặp sao này; khi Thất Sát đồng cung Vũ Khúc hoặc Liêm Trinh, mục Thất Sát không có câu riêng. Sách không nói rõ khi Thất Sát đồng cung một chính tinh khác thì câu mở đầu này có còn áp dụng hay không: có cách hiểu cho rằng câu riêng của cặp sao thay cho câu mở đầu, có cách hiểu cho rằng cả hai cùng áp dụng. Vì vấn đề này chưa được quyết định, lời luận chỉ được đưa ra khi Thất Sát đứng một mình. '+TOPIC.tu_tuc,
  exclusionVi:[OPEN('tu_tuc'),
   `Câu cuối mục: cuối mục Thất Sát, ngay sau vế Tử Vi đồng cung, sách ghi ${TT_TAIL}: ${TT_TAIL_VI} Sách không nói rõ câu cuối mục này áp dụng cho cả mục Thất Sát hay chỉ cho vế Tử Vi đứng ngay trước; ở đây câu được hiểu là áp dụng cho cả mục, kể cả câu mở đầu, và có cách hiểu khác cho rằng nó chỉ gắn với vế Tử Vi.`,
   OPP('tu_tuc',WHY_OPP.tu_tuc,TT_ADV),TRINE('tu_tuc',TT_ADV),
   `Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Lộc Tồn: khi một trong các sao này ở cung Tử Tức, mục của sao ấy trong cùng phần có lời luận riêng về số con (có câu tùy độ sáng, có câu nói “phá sát” hay “chư sát” mà không rõ sao nào), nên lời luận không được đưa ra. ${TT_MAL}`,
   CONV('tu_tuc','Cách đọc chữ “kiến”, cách hiểu câu mở đầu cung Tử Tức, cách đọc câu cuối mục')].join(' '),
  cautionVi:CAUTION('unfavourable','tu_tuc'),
  detailVi:`Câu “Thất Sát chủ cô, nhất nhân chi phận” là câu mở đầu mục Thất Sát trong cung Tử Tức; “cô” là cô quạnh, “nhất nhân chi phận” là phận một người. Mục Thất Sát không có vế nào gắn với độ sáng của sao. ${NO_COND}`,
  relationNoticeVi:`Việc câu mở đầu có còn áp dụng khi Thất Sát đồng cung Tử Vi, Vũ Khúc hay Liêm Trinh hay không vẫn chưa được quyết định, nên lời luận này chỉ được đưa ra khi Thất Sát đứng một mình; câu riêng về cặp Thất Sát, Tử Vi và các câu của mục Vũ Khúc, Liêm Trinh không được gộp hay cộng trừ với lời luận này. ${L601} ${L604}`,
  attributionVi:ATTR('that_sat','tu_tuc'),sourceDisclosureVi:DISC('tu_tuc')}},
 {unitId:'P2:that_sat:tu_tuc:2',polarity:'neutral',editorial:{
  paragraphs:['Toàn Thư luận Thất Sát ở cung Tử Tức: đồng cung Tử Vi mà “tái cát tinh hữu tam nhân”, tức lại có thêm cát tinh thì có ba người con.'],
  conditionVi:`${PAIRCOND('that_sat','tu_vi','tu_tuc',[6,12])} Trong cung Tử Tức phải có thêm cát tinh. Theo khuyến nghị về chữ “cát tinh” (do AI đề xuất, chưa được chủ dự án chấp thuận), cát tinh gồm Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi, Thiên Việt và Thiên Mã, không tính chính Thất Sát và Tử Vi; Lộc Tồn có cách hiểu cũng là cát tinh nhưng chưa được xác định, nên khi Lộc Tồn là sao duy nhất có thể là cát tinh thì lời luận không được đưa ra. Khi trong cung không có cát tinh nào, câu này không áp dụng; cát tinh chỉ ở cung đối diện hay ở cung khác không được tính. ${TOPIC.tu_tuc}`,
  exclusionVi:[OPEN('tu_tuc'),
   `Câu cuối mục: ngay sau câu trên, sách ghi ${TT_TAIL}: ${TT_TAIL_VI} Sách không nói rõ câu cuối mục này áp dụng cho cả mục Thất Sát hay chỉ cho vế Tử Vi đứng ngay trước; theo cả hai cách hiểu, câu ấy đều gắn với lời luận này. Mục Tử Vi, sao đồng cung, cũng có vế bất lợi với các sát tinh này; chúng đã nằm trong trường hợp trên.`,
   OPP('tu_tuc',WHY_OPP.tu_tuc,TT_ADV),TRINE('tu_tuc',TT_ADV),
   'Tả Phù, Hữu Bật, Văn Xương, Văn Khúc: bốn sao này là cát tinh của câu trên, nhưng mục của từng sao trong cùng phần Tử Tức có lời luận riêng về số con (có câu tùy độ sáng), và mục Tử Vi, sao đồng cung, cũng có câu riêng về số con khi gặp các sao này, đi liền với câu mở đầu tùy độ sáng của Tử Vi. Sách không nói câu nào chi phối, nên khi một trong bốn sao này ở cung Tử Tức, lời luận không được đưa ra, và các con số không được gộp hay cộng trừ với nhau. Như vậy lời luận chỉ được đưa ra khi cát tinh trong cung là Thiên Khôi, Thiên Việt hoặc Thiên Mã.',
   `Lộc Tồn: mục Lộc Tồn ghi “chủ cô” cùng “chư sát” chưa được xác định, nên khi Lộc Tồn ở cung Tử Tức, lời luận không được đưa ra. ${TT_MAL}`,
   CONV('tu_tuc','Cách đọc chữ “kiến”, chữ “cát tinh”, cách hiểu câu mở đầu cung Tử Tức, cách đọc câu cuối mục')].join(' '),
  cautionVi:CAUTION('neutral','tu_tuc'),
  detailVi:`Câu “Tử Vi đồng tái cát tinh hữu tam nhân” là một vế của mục Thất Sát trong cung Tử Tức: “tái” là lại thêm, “cát tinh” là sao tốt, “hữu tam nhân” là có ba người. Câu mở đầu mục Thất Sát là một lời luận riêng chỉ dành cho Thất Sát đứng một mình và không được gộp vào lời luận này. Mục Tử Vi không có câu riêng cho Thất Sát đồng cung; câu mở đầu của mục Tử Vi gắn với độ sáng của sao nên không được xét ở đây và không bị bỏ qua. ${NO_COND}`,
  relationNoticeVi:`Lời luận này thuộc mục Thất Sát. Câu mở đầu mục Thất Sát và các câu của mục Tử Vi là lời luận riêng; ${NEVER_NET} ${L601} ${L604}`,
  attributionVi:ATTR('that_sat','tu_tuc'),sourceDisclosureVi:DISC('tu_tuc')}},
];
// ---- Nô Bộc: Vũ Khúc entry J2:716 (co-host tails) and Thiên Đồng entry J2:717 (own tails)
const NB_SUPPORT='Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn: khi một trong các sao này ở cung Nô Bộc, mục của sao ấy trong cùng phần có lời luận riêng về kẻ dưới (có câu tùy độ sáng hay chỉ khi đứng một mình, có vế gặp “hao kỵ” mà sao nào ứng với chữ “hao” và chữ “kỵ” chưa được xét ở đây), nên lời luận không được đưa ra. Các câu riêng của Kình Dương, Đà La, Hỏa Tinh và Linh Tinh trong cùng phần Nô Bộc đều nằm trong trường hợp sáu sát tinh nêu trên.';
const VK_GRADE='Câu mở đầu mục Vũ Khúc nói Vũ Khúc ở cung vượng thì kẻ dưới không ít, gọi một tiếng có trăm người dạ; câu ấy gắn với độ sáng của sao, mà độ sáng chưa có bảng được chấp nhận cho cung này, nên không được xét ở đây và không bị bỏ qua.';
const VK=[
 ['P2:vu_khuc:no_boc:1','thien_phu','favourable',[1,7],['Thiên Phủ thì “đa nô đa tỳ”, tức có nhiều người giúp việc, cả nam lẫn nữ','Thiên Phủ đồng đa nô đa tỳ',null],'kẻ dưới phần nhiều phản chủ, bỏ trốn','Mục Thiên Phủ trong cung Nô Bộc cũng có câu riêng về cặp sao này, cùng chiều cát lợi; ',null],
 ['P2:vu_khuc:no_boc:2','pha_quan','mixed',[6,12],['Phá Quân thì “chiêu oán, hội tẩu, mạt niên hữu chiêu”, tức kẻ dưới sinh oán hận, hay bỏ đi; đến cuối đời mới chiêu mộ được người','Phá Quân đồng chiêu oán, hội tẩu, mạt niên hữu chiêu','Liêm Trinh'],'khó chiêu mộ được người','Mục Phá Quân trong cung Nô Bộc cũng có câu riêng về cặp sao này, theo chiều bất lợi; câu mở đầu của mục Phá Quân gắn với độ sáng của sao (có vế bất lợi khi ở cung hãm) nên không được xét ở đây và không bị bỏ qua; ',null],
 ['P2:vu_khuc:no_boc:3','thien_tuong','favourable',[3,9],['Thiên Tướng thì “đắc lực”, tức người giúp việc, kẻ dưới được việc, giúp sức thực sự','Thiên Tướng đồng đắc lực','Liêm Trinh'],'kẻ dưới kém sức, bỏ trốn',null,
  'Cũng trong phần Nô Bộc, mục Thiên Tướng luận cặp Vũ Khúc, Thiên Tướng theo chiều ngược lại: kẻ dưới oán chủ. Hai lời luận mâu thuẫn này được nêu cùng nhau và còn tranh chấp; không lời nào bị bỏ qua.'],
 ['P2:vu_khuc:no_boc:4','that_sat','unfavourable',[4,10],['Thất Sát thì “bối chủ”, tức kẻ dưới phản chủ','Thất Sát đồng, bối chủ','Liêm Trinh'],'khó chiêu mộ được người','Mục Thất Sát trong cung Nô Bộc cũng có câu riêng về cặp sao này, cùng chiều bất lợi; ',null],
 ['P2:vu_khuc:no_boc:5','tham_lang','unfavourable',[2,8],['Tham Lang thì “khiếm lực”, tức kẻ dưới kém sức, không giúp được việc','Tham Lang đồng khiếm lực','Tử Vi'],'dù có kẻ dưới cũng khó nuôi giữ được','Mục Tham Lang trong cung Nô Bộc không có câu riêng cho Vũ Khúc đồng cung; câu mở đầu và vế tùy độ sáng của mục Tham Lang (có vế bất lợi khi ở cung hãm) không được xét ở đây và không bị bỏ qua; ',null],
];
const vkUnit=([unitId,co,pol,b,[quote,hv,before],coTail,peer,rc])=>({unitId,polarity:pol,editorial:{
 paragraphs:[`Toàn Thư luận Vũ Khúc ở cung Nô Bộc: đồng cung ${quote}.`,...(rc?[rc]:[])],
 conditionVi:`${PAIRCOND('vu_khuc',co,'no_boc',b)} ${TOPIC.no_boc}`,
 exclusionVi:[OPEN('no_boc'),
  `Câu cuối mục ${SV[co]}: mục ${SV[co]}, sao đồng cung, ghi rằng gặp ${SIX} thì ${coTail}; khi một trong sáu sao này ở ngay cung Nô Bộc, lời bất lợi ấy chi phối và lời luận trên không áp dụng. ${before?`Câu ấy đứng cuối mục ${SV[co]}, ngay sau vế ${before}; ở đây câu được hiểu là áp dụng cho cả mục, kể cả khi ${SV[co]} đồng cung Vũ Khúc, và có cách hiểu khác cho rằng nó chỉ gắn với vế ${before}.`:`Câu ấy đứng cuối mục ${SV[co]}, ngay sau vế Vũ Khúc đồng cung, nên theo cả hai cách hiểu (áp dụng cho cả mục hay chỉ cho vế đứng ngay trước), câu ấy đều gắn với cặp sao này.`} Mục Vũ Khúc không có câu riêng về sát tinh.`,
  OPP('no_boc',WHY_OPP.other,`lời bất lợi của mục ${SV[co]} nói trên (${coTail})`),TRINE('no_boc',`lời bất lợi của mục ${SV[co]} nói trên (${coTail})`),
  NB_SUPPORT,CONV('no_boc',`Cách đọc câu cuối mục ${SV[co]}${rc?', cách nêu hai câu mâu thuẫn':''}`)].join(' '),
 cautionVi:CAUTION(pol,'no_boc'),
 detailVi:`Câu “${hv}” là một vế của mục Vũ Khúc trong cung Nô Bộc. ${VK_GRADE} ${NO_COND}`,
 relationNoticeVi:rc?`Lời luận này thuộc mục Vũ Khúc. Mục Thiên Tướng trong cùng phần Nô Bộc luận cặp Vũ Khúc, Thiên Tướng theo chiều ngược lại: kẻ dưới oán chủ. Hai câu mâu thuẫn nhau và sách không nói câu nào chi phối; theo khuyến nghị về các cặp câu mâu thuẫn (do AI đề xuất, chưa được chủ dự án chấp thuận), cả hai lời luận được nêu cùng nhau, mỗi lời ghi theo mục của nó, không theo thứ tự tốt xấu, không gộp hay cộng trừ với nhau, và việc này được ghi nhận là còn tranh chấp giữa hai mục của sách.`
  :`Lời luận này thuộc mục Vũ Khúc. ${peer}${NEVER_NET}`,
 attributionVi:ATTR('vu_khuc','no_boc'),sourceDisclosureVi:DISC('no_boc')}});
const TD_TAIL='“gia Dương Đà Hỏa Linh hữu bối chủ chi nô, nhược kiến Không Kiếp oán chủ hội tẩu”';
const TD_ADV='lời bất lợi của hai câu cuối mục (có kẻ dưới phản chủ; kẻ dưới oán chủ, hay bỏ đi)';
const TD_GRADE='Câu mở đầu mục Thiên Đồng nói kẻ dưới đắc lực, gắn với chữ “vượng tướng” mà ở đây được hiểu là chỉ độ sáng của sao; độ sáng chưa có bảng được chấp nhận cho cung này, nên câu ấy không được xét ở đây và không bị bỏ qua.';
const TD=[
 ['P2:thien_dong:no_boc:1','cu_mon','mixed',[2,8],'Cự Môn thì “tiên nan hậu dị”, tức chuyện người giúp việc, kẻ dưới lúc đầu khó, về sau mới dễ','Câu gốc “Cự Môn tiên nan hậu dị” không có chữ “đồng”, nhưng đứng giữa các vế về chính tinh đồng cung của mục Thiên Đồng, nên được hiểu là nói về Thiên Đồng đồng cung Cự Môn.','Mục Cự Môn trong cung Nô Bộc cũng có câu riêng về cặp sao này, cùng chiều (về cuối mới chiêu được người); câu đứng ngay trước câu ấy trong mục Cự Môn bị chép lỗi, khó đọc, nên không được dùng; câu mở đầu của mục Cự Môn gắn với độ sáng của sao nên không được xét ở đây và không bị bỏ qua; '],
 ['P2:thien_dong:no_boc:2','thai_am','favourable',[1,7],'Thái Âm thì “đắc lực”, tức người giúp việc, kẻ dưới được việc, giúp sức thực sự','Câu gốc là “Thái Âm đồng đắc lực”.','Mục Thái Âm trong cung Nô Bộc cũng có câu riêng về cặp sao này, cùng chiều cát lợi; các vế tùy độ sáng của mục Thái Âm (trong đó có vế bất lợi khi Thái Âm ở đất hãm) không được xét ở đây và không bị bỏ qua; '],
 ['P2:thien_dong:no_boc:3','thien_luong','favourable',[3,9],'Thiên Lương thì “trợ chủ”, tức kẻ dưới giúp đỡ chủ','Câu gốc là “Thiên Lương đồng trợ chủ”.','Mục Thiên Lương trong cung Nô Bộc cũng có câu riêng về cặp sao này, cùng chiều cát lợi; '],
];
const tdUnit=([unitId,co,pol,b,quote,note,peer])=>({unitId,polarity:pol,editorial:{
 paragraphs:[`Toàn Thư luận Thiên Đồng ở cung Nô Bộc: đồng cung ${quote}.`],
 conditionVi:`${PAIRCOND('thien_dong',co,'no_boc',b)} ${TOPIC.no_boc}`,
 exclusionVi:[OPEN('no_boc'),
  `Câu cuối mục: cuối mục Thiên Đồng, sách ghi ${TD_TAIL}: trong cung Nô Bộc gặp Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh thì có kẻ dưới phản chủ; gặp Địa Không hoặc Địa Kiếp thì kẻ dưới oán chủ, hay bỏ đi. Khi một trong sáu sao này ở ngay cung Nô Bộc, lời bất lợi ấy chi phối và lời luận trên không áp dụng. Sách không nói rõ hai câu cuối mục này áp dụng cho cả mục Thiên Đồng hay chỉ cho vế đứng ngay trước; ${co==='thien_luong'?'vì hai câu ấy đứng ngay sau vế Thiên Lương, theo cả hai cách hiểu chúng đều gắn với lời luận này':'ở đây chúng được hiểu là áp dụng cho cả mục, và có cách hiểu khác cho rằng chúng chỉ gắn với vế Thiên Lương đứng ngay trước'}. Mục ${SV[co]}, sao đồng cung, ${co==='thai_am'?'cũng có vế bất lợi với các sát tinh này; chúng đã nằm trong trường hợp trên':'không có vế riêng về sát tinh'}.`,
  OPP('no_boc',WHY_OPP.other,TD_ADV),TRINE('no_boc',TD_ADV),NB_SUPPORT,CONV('no_boc','Cách đọc chữ “kiến”, cách đọc hai câu cuối mục')].join(' '),
 cautionVi:CAUTION(pol,'no_boc'),
 detailVi:`${note} Đây là một vế của mục Thiên Đồng trong cung Nô Bộc. ${TD_GRADE} ${NO_COND}`,
 relationNoticeVi:`Lời luận này thuộc mục Thiên Đồng. ${peer}${NEVER_NET}`,
 attributionVi:ATTR('thien_dong','no_boc'),sourceDisclosureVi:DISC('no_boc')}});
// ---- Điền Trạch: Vũ Khúc entry J2:769-770
const DT_TAIL='“kiến Hỏa Linh tinh đồng cực mỹ, điền sản mậu thịnh, đồng Không Kiếp hữu tiến hữu thoái”';
const DT_GRADE='Câu mở đầu mục Vũ Khúc có hai vế gắn với độ sáng của sao: một vế cát lợi khi Vũ Khúc đứng một mình ở đất vượng, và một vế khi ở đất hãm thì lui trước rồi mới thành; độ sáng chưa có bảng được chấp nhận cho cung này, nên hai vế ấy không được xét ở đây và không bị bỏ qua.';
const DT_SUPPORT='Văn Xương, Văn Khúc, Tả Phù, Lộc Tồn: khi một trong các sao này ở cung Điền Trạch, mục của sao ấy trong cùng phần có lời luận riêng về điền sản (có câu tùy độ sáng, có câu nói “hội chư cát” hay “gia cát tinh” mà chưa xác định rõ sao nào), nên lời luận không được đưa ra.';
const DT=[
 ['P2:vu_khuc:dien_trach:1','that_sat','unfavourable',[4,10],'Thất Sát thì “tâm bất dục”, tức lòng không muốn','Câu “Thất Sát đồng tâm bất dục” chỉ ghi “tâm bất dục” (lòng không muốn), không nói rõ không muốn điều gì; vì câu nằm trong phần Điền Trạch, ở đây được hiểu là không thiết tha gây dựng hay giữ gìn nhà cửa, ruộng vườn; đây là cách hiểu của bản diễn giải, không phải lời của sách.','Trong phần Điền Trạch không có mục Thất Sát riêng, nên không có câu nào khác về cặp sao này; ',false],
 ['P2:vu_khuc:dien_trach:2','thien_phu','favourable',[1,7],'Thiên Phủ cùng thủ cung thì “kiến thành gia nghiệp”, tức có sẵn cơ nghiệp, nhà cửa ruộng vườn đã thành','Câu “Thiên Phủ đồng thủ kiến thành gia nghiệp” là một vế của mục Vũ Khúc; chữ “kiến” ở đây là “thấy được, có được” cơ nghiệp đã thành, không phải chữ “kiến” chỉ việc gặp sao.','Mục Thiên Phủ trong cung Điền Trạch cũng có câu riêng về cặp sao này, cùng chiều cát lợi; ',true],
 ['P2:vu_khuc:dien_trach:3','tham_lang','mixed',[2,8],'Tham Lang thì “vãn trí”, tức muộn mới tạo dựng được điền sản','Câu “Tham Lang đồng vãn trí” là một vế của mục Vũ Khúc; “vãn” là muộn, “trí” là mua sắm, tạo dựng.','Mục Tham Lang trong cung Điền Trạch cũng có câu riêng về cặp sao này, cùng chiều; các vế tùy độ sáng của mục Tham Lang (trong đó có vế bất lợi khi ở cung hãm) không được xét ở đây và không bị bỏ qua; ',false],
];
const dtUnit=([unitId,co,pol,b,quote,note,peer,phu])=>({unitId,polarity:pol,editorial:{
 paragraphs:[`Toàn Thư luận Vũ Khúc ở cung Điền Trạch: đồng cung ${quote}.`],
 conditionVi:`${PAIRCOND('vu_khuc',co,'dien_trach',b)} ${TOPIC.dien_trach}`,
 exclusionVi:[OPEN('dien_trach'),
  `Câu cuối mục: cuối mục Vũ Khúc, sách ghi ${DT_TAIL}: gặp Hỏa Tinh hoặc Linh Tinh thì rất tốt, ruộng vườn tốt tươi; gặp Địa Không hoặc Địa Kiếp thì điền sản có lúc tiến có lúc thoái. Khi một trong bốn sao này ở ngay cung Điền Trạch, lời luận ấy của câu cuối mục chi phối và lời luận trên không áp dụng. Sách không nói rõ câu cuối mục áp dụng cho cả mục Vũ Khúc hay chỉ cho vế Tham Lang đứng ngay trước; ${co==='tham_lang'?'vì câu ấy đứng ngay sau vế Tham Lang, theo cả hai cách hiểu nó đều gắn với lời luận này.':'ở đây câu được hiểu là áp dụng cho cả mục, và có cách hiểu khác cho rằng nó chỉ gắn với vế Tham Lang.'}`,
  ...(phu?['Mục Thiên Phủ, sao đồng cung, ghi rằng gặp Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp thì điền sản càng ít, có thành có bại; khi một trong sáu sao này ở ngay cung Điền Trạch, lời bất lợi ấy chi phối và lời luận trên không áp dụng. Câu ấy đứng cuối mục Thiên Phủ và ở đây được hiểu là áp dụng cho cả mục.']
   :['Đà La: mục Đà La trong cùng phần Điền Trạch luận là rời bỏ tổ nghiệp, vất vả qua ngày; khi Đà La ở cung Điền Trạch, lời bất lợi ấy chi phối và lời luận trên không áp dụng. Kình Dương: mục Kình Dương trong cùng phần có lời luận tùy độ sáng (có vế bất lợi khi ở đất hãm), mà độ sáng chưa có bảng được chấp nhận, nên khi Kình Dương ở cung Điền Trạch, lời luận không được đưa ra.']),
  ...(co==='tham_lang'?['Mục Tham Lang, sao đồng cung, cũng có câu riêng khi gặp Hỏa Tinh, Linh Tinh (giữ được tổ nghiệp, có tự gây dựng, nhưng e nhà cửa gặp hỏa hoạn); trường hợp này đã nằm trong điều kiện loại trừ trên.']:[]),
  OPP('dien_trach',WHY_OPP.other,'các lời luận tương ứng nói trên'),TRINE('dien_trach',phu?'các lời luận tương ứng nói trên (rất tốt với Hỏa Tinh, Linh Tinh; có tiến có thoái với Địa Không, Địa Kiếp; điền sản càng ít, có thành có bại theo mục Thiên Phủ)':'các lời luận tương ứng nói trên (rất tốt với Hỏa Tinh, Linh Tinh; có tiến có thoái với Địa Không, Địa Kiếp)'),
  DT_SUPPORT,CONV('dien_trach',phu?'Cách đọc chữ “kiến”, cách đọc câu cuối mục Vũ Khúc và câu cuối mục Thiên Phủ':'Cách đọc chữ “kiến”, cách đọc câu cuối mục')].join(' '),
 cautionVi:CAUTION(pol,'dien_trach'),
 detailVi:`${note} ${DT_GRADE} Các vế khác của mục Vũ Khúc trong phần Điền Trạch là lời luận riêng, không được gộp vào lời luận này. ${NO_COND}`,
 relationNoticeVi:co==='that_sat'?`Lời luận này thuộc mục Vũ Khúc. ${peer}các vế khác của mục Vũ Khúc là lời luận riêng và không được gộp hay cộng trừ với lời luận này.`:`Lời luận này thuộc mục Vũ Khúc. ${peer}${NEVER_NET}`,
 attributionVi:ATTR('vu_khuc','dien_trach'),sourceDisclosureVi:DISC('dien_trach')}});
// ---- Huynh Đệ: Liêm Trinh entry J2:559
const HD_TAIL='“kiến Dương Đà Hỏa Linh Không Kiếp hữu khắc thả bất hòa”';
const HD_ADV='lời bất lợi “hữu khắc thả bất hòa” (có hình khắc và không hòa thuận) của câu cuối mục';
const HD_GRADE='Câu mở đầu mục Liêm Trinh nói về số anh chị em khi Liêm Trinh nhập miếu; câu ấy gắn với độ sáng của sao, mà độ sáng chưa có bảng được chấp nhận cho cung này, nên không được xét ở đây và không bị bỏ qua. Dòng chép mục Liêm Trinh còn có một câu văn kiểu hiện đại ở cuối, có thể là lời chú của người chép, nên không được dùng.';
const HD_SUPPORT='Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn: khi một trong các sao này ở cung Huynh Đệ, mục của sao ấy có lời luận riêng về anh chị em (có câu tùy độ sáng, có câu nói “kiến sát” mà không rõ sao nào), nên lời luận không được đưa ra.';
const HD_MAL='Ngoài ra, trong cùng phần Huynh Đệ, các sát tinh còn có mục riêng với lời luận tùy độ sáng; đó là lời luận riêng của từng sao ấy, không gộp hay cộng trừ với lời luận này.';
const HD=[
 ['P2:liem_trinh:huynh_de:1','tham_lang','unfavourable',[6,12],'Tham Lang thì “chiêu oán”, tức anh chị em sinh oán hận với nhau','Mục Tham Lang trong cung Huynh Đệ cũng có câu riêng về cặp sao này, cùng chiều bất lợi; các vế tùy độ sáng của mục Tham Lang không được xét ở đây và không bị bỏ qua; ','Mục Tham Lang, sao đồng cung, cũng có vế bất lợi với các sát tinh này; chúng đã nằm trong trường hợp trên.',HD_SUPPORT,'','Câu “Tham Lang đồng chiêu oán” là một vế của mục Liêm Trinh trong cung Huynh Đệ; “chiêu oán” là chuốc lấy oán hận.'],
 ['P2:liem_trinh:huynh_de:2','that_sat','neutral',[2,8],'Thất Sát thì “nhất nhân”, tức có một người anh chị em','Mục Thất Sát trong cung Huynh Đệ không có câu riêng cho Liêm Trinh đồng cung; câu mở đầu của mục Thất Sát nói chung về sự cô khắc của anh chị em, và vế theo cung của nó không gồm Sửu, Mùi; đó là lời luận riêng của mục Thất Sát; ','Mục Thất Sát, sao đồng cung, có câu nói thêm Văn Xương, Văn Khúc, Tả Phù, Hữu Bật thì càng tốt; trường hợp này nằm trong điều kiện nêu dưới đây.',HD_SUPPORT,'','Câu “Thất Sát đồng nhất nhân” là một vế của mục Liêm Trinh trong cung Huynh Đệ; “nhất nhân” là một người.'],
 ['P2:liem_trinh:huynh_de:3','thien_phu','neutral',[5,11],'Thiên Phủ mà có thêm Tả Phù, Hữu Bật, Văn Xương hoặc Văn Khúc thì “hữu tam nhân”, tức có ba anh chị em','Mục Thiên Phủ trong cung Huynh Đệ cũng có câu riêng về cặp sao này, cùng con số; ','Mục Thiên Phủ, sao đồng cung, cũng có câu riêng khi gặp các sát tinh này; trường hợp này đã nằm trong điều kiện loại trừ trên.',
  'Hữu Bật, Lộc Tồn: mục Hữu Bật trong cùng phần có câu riêng về số anh chị em khi Hữu Bật đồng cung Thiên Phủ và Văn Xương, Văn Khúc, khác với câu trên, còn mục Lộc Tồn nói “tương sinh” và “kiến sát” mà không xác định rõ sao nào; sách không nói câu nào chi phối, nên khi Hữu Bật hoặc Lộc Tồn ở cung Huynh Đệ, lời luận không được đưa ra, và các con số không được gộp hay cộng trừ với nhau. Mục Văn Xương, Văn Khúc và mục Tả Phù trong cùng phần cũng có câu riêng về số anh chị em, cùng con số với câu trên; các vế bất lợi của chúng khi gặp sát tinh nằm trong trường hợp sáu sát tinh nêu trên.',
  ' Trong cung Huynh Đệ phải có ít nhất một trong bốn sao Tả Phù, Hữu Bật, Văn Xương, Văn Khúc; khi không có sao nào trong bốn sao ấy, câu này không áp dụng.','Câu “Thiên Phủ đồng gia Tả Hữu Xương Khúc hữu tam nhân” là một vế của mục Liêm Trinh trong cung Huynh Đệ; “gia” là có thêm, và chỉ cần một trong bốn sao Tả Phù, Hữu Bật, Văn Xương, Văn Khúc; “hữu tam nhân” là có ba người.'],
];
const hdUnit=([unitId,co,pol,b,quote,peer,coTail,support,extraCond,detail])=>({unitId,polarity:pol,editorial:{
 paragraphs:[`Toàn Thư luận Liêm Trinh ở cung Huynh Đệ: đồng cung ${quote}.`],
 conditionVi:`${PAIRCOND('liem_trinh',co,'huynh_de',b)}${extraCond} ${TOPIC.huynh_de}`,
 exclusionVi:[OPEN('huynh_de'),
  `Câu cuối mục: cuối mục Liêm Trinh, sách ghi ${HD_TAIL}: gặp Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp thì anh chị em có hình khắc và không hòa thuận; khi một trong sáu sao này ở ngay cung Huynh Đệ, lời bất lợi ấy chi phối và lời luận trên không áp dụng. Sách không nói rõ câu cuối mục này áp dụng cho cả mục Liêm Trinh hay chỉ cho vế Thiên Phủ đứng ngay trước; ${co==='thien_phu'?'vì câu ấy đứng ngay sau vế Thiên Phủ, theo cả hai cách hiểu nó đều gắn với lời luận này.':'ở đây câu được hiểu là áp dụng cho cả mục, và có cách hiểu khác cho rằng nó chỉ gắn với vế Thiên Phủ.'} ${coTail}`,
  OPP('huynh_de',WHY_OPP.other,HD_ADV),TRINE('huynh_de',HD_ADV),support,HD_MAL,CONV('huynh_de')].join(' '),
 cautionVi:CAUTION(pol,'huynh_de'),
 detailVi:`${detail} ${HD_GRADE} ${NO_COND}`,
 relationNoticeVi:`Lời luận này thuộc mục Liêm Trinh. ${peer}${NEVER_NET}`,
 attributionVi:ATTR('liem_trinh','huynh_de'),sourceDisclosureVi:DISC('huynh_de')}});
export const EDITORIALS={'tu-tuc-e-cohort':TU_TUC,'no-boc-e-cohort':[...VK.map(vkUnit),...TD.map(tdUnit)],'dien-trach-e-cohort':DT.map(dtUnit),'huynh-de-e-cohort':HD.map(hdUnit)};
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
 if(JSON.stringify(E.map(x=>x.unitId))!==JSON.stringify(packet.units.map(u=>u.unitId)))throw Error('BATCH_E_COHORT_IDENTITY '+cohortId);
 return {schema:'b3.v3-wave-editorial-candidates/2',cohortId,
  about:`Private draft editorial preparation for the batch-E ${c.palace} units (research packet ${c.packet}); units naming MDC-P2SETS/1 keys are READY_PENDING_DECISION and cite the AUTHORITY_V2 P2-SETS record; no editorial approval or release decision.`,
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
  else{let cur=null;try{cur=readFileSync(out(id),'utf8').replaceAll('\r\n','\n');}catch{}if(cur!==text(id)){console.error('BATCH_E_CANDIDATES_STALE '+id);stale++;}}
  console.log(`${id}/candidates.authored.json ${mode==='--write'?'written':'checked'}`);
 }
 if(stale)process.exit(1);
}
