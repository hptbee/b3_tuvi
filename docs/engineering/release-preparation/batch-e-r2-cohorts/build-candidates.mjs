// Builds the five batch-E r2 successor cohorts (one unit each; packets docs/knowledge/research/v3-p2-batch-e-units-r2, registered in
// palace-successor-pins.v1.json; substituted in place by v3Inputs.js V3_PALACE_SOURCE_SUCCESSORS). Each editorial starts from the
// batch-E draft of the rejected digest (../batch-e-cohorts/build-candidates.mjs, never edited) and applies only the fixes the recorded
// rejection names, plus the cheap LOWs of the same report. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/batch-e-r2-cohorts/build-candidates.mjs --write | --check
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {canonicalJson} from '../../../../backend/src/knowledge/stars/starContent.js';
import {EDITORIALS,COHORTS as BASE_COHORTS} from '../batch-e-cohorts/build-candidates.mjs';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const raw=p=>readFileSync(ROOT+p,'utf8');
const lf=p=>raw(p).replaceAll('\r\n','\n');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const J2='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const RD='docs/knowledge/research/v3-p2-batch-e-units-r2/';
const REC='docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json';
const lines=lf(J2).split('\n');
const span=n=>({id:'J2-'+n,path:J2,startLine:n,endLine:n,sha256:sha(lines[n-1]),fullFileSha256:sha(lf(J2)),hashMethod:'LF_SPAN_NO_TERMINAL_LF',original:lines[n-1],sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'});
const file=(id,path,role)=>({id,path,sha256:sha(raw(path)),hashMethod:'FULL_FILE_BYTES',role});
export const COHORTS={
 'no-boc-e-r2-vk1-cohort':{unitId:'P2:vu_khuc:no_boc:1',base:'no-boc-e-cohort',packet:RD+'no-boc-units-e-r2.json'},
 'no-boc-e-r2-td2-cohort':{unitId:'P2:thien_dong:no_boc:2',base:'no-boc-e-cohort',packet:RD+'no-boc-units-e-r2.json'},
 'no-boc-e-r2-td3-cohort':{unitId:'P2:thien_dong:no_boc:3',base:'no-boc-e-cohort',packet:RD+'no-boc-units-e-r2.json'},
 'dien-trach-e-r2-vk3-cohort':{unitId:'P2:vu_khuc:dien_trach:3',base:'dien-trach-e-cohort',packet:RD+'dien-trach-units-e-r2.json'},
 'huynh-de-e-r2-lt3-cohort':{unitId:'P2:liem_trinh:huynh_de:3',base:'huynh-de-e-cohort',packet:RD+'huynh-de-units-e-r2.json'},
};
const rep=(s,from,to)=>{if(!s.includes(from))throw Error('PATCH_ANCHOR_MISSING '+from.slice(0,60));return s.replace(from,to);};
const WILL_LEAVE=e=>({...e,exclusionVi:e.exclusionVi.replaceAll('oán chủ, hay bỏ đi','oán chủ, sẽ bỏ đi')});
const PATCH={
 'P2:vu_khuc:no_boc:1':e=>({...e,
  exclusionVi:rep(e.exclusionVi,'Câu ấy đứng cuối mục Thiên Phủ, ngay sau vế Vũ Khúc đồng cung, nên theo cả hai cách hiểu (áp dụng cho cả mục hay chỉ cho vế đứng ngay trước), câu ấy đều gắn với cặp sao này.',
   'Câu ấy đứng cuối mục Thiên Phủ, ngay sau vế Vũ Khúc đồng cung của chính mục Thiên Phủ. Ở đây câu được hiểu là áp dụng cho cả mục Thiên Phủ, tức cho mọi trường hợp Thiên Phủ ở cung Nô Bộc, kể cả khi đồng cung Vũ Khúc, nên cũng chi phối lời luận này của mục Vũ Khúc. Có cách hiểu khác cho rằng câu ấy chỉ gắn với vế Vũ Khúc đồng cung của mục Thiên Phủ đứng ngay trước; theo cách hiểu ấy, lời bất lợi này không chi phối câu của mục Vũ Khúc, và lời luận trên vẫn có thể được đưa ra khi các sao ấy ở cung Nô Bộc. Vấn đề này chưa được quyết định; ứng dụng dùng cách hiểu thứ nhất, là cách thận trọng hơn.'),
  detailVi:rep(e.detailVi,'Câu mở đầu mục Vũ Khúc nói Vũ Khúc ở cung vượng thì kẻ dưới không ít, gọi một tiếng có trăm người dạ; câu ấy gắn với độ sáng của sao,','Câu mở đầu mục Vũ Khúc gắn với độ sáng của sao (Vũ Khúc ở cung vượng),')}),
 'P2:thien_dong:no_boc:2':e0=>{const e=WILL_LEAVE(e0);return {...e,
  conditionVi:rep(e.conditionVi,'(hai sao này chỉ đồng cung ở Tý hoặc Ngọ).','(hai sao này chỉ đồng cung ở Tý hoặc Ngọ). Khi cặp sao này ở Ngọ, lời luận không được đưa ra, vì lý do nêu ở phần loại trừ.'),
  exclusionVi:rep(e.exclusionVi,'Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn: khi một trong các sao này ở cung Nô Bộc,',
   'Thái Âm ở đất hãm: mục Thái Âm, sao đồng cung, có vế bất lợi tùy độ sáng của sao: ở đất hãm thì không có kẻ dưới nào. Ứng dụng không xét độ sáng của sao cho cung này. Trên mọi bảng độ sáng đang được đăng ký trong ứng dụng, Thái Âm ở Tý là đất miếu, vượng, còn ở Ngọ là đất hãm hoặc không đắc địa; vì vậy khi cặp sao này ở Ngọ, vế bất lợi ấy có thể áp dụng và lời luận không được đưa ra, còn ở Tý thì vế ấy không đặt ra theo các bảng ấy. Đây là quy ước thận trọng của dự án, không phải việc xét độ sáng. Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn: khi một trong các sao này ở cung Nô Bộc,'),
  relationNoticeVi:rep(e.relationNoticeVi,'các vế tùy độ sáng của mục Thái Âm (trong đó có vế bất lợi khi Thái Âm ở đất hãm) không được xét ở đây và không bị bỏ qua;','vế bất lợi tùy độ sáng của mục Thái Âm được xử lý như nêu ở phần loại trừ, còn vế cát lợi tùy độ sáng của mục ấy không được xét ở đây và không bị bỏ qua;')};},
 'P2:thien_dong:no_boc:3':WILL_LEAVE,
 'P2:vu_khuc:dien_trach:3':e=>({...e,
  exclusionVi:rep(rep(e.exclusionVi,'Sao chỉ ở cung đối diện (đối cung):',
   'Vế Phá Quân, Đại Hao: cũng trong mục Vũ Khúc, sách ghi “Phá Quân Đại Hao đồng phá đãng gia sản, hữu dã bất nại cửu”: phá tán gia sản, có cũng không bền. Câu có thể đọc là cần cả Phá Quân lẫn Đại Hao, hoặc đọc như một danh sách, tức chỉ cần một trong hai sao. Phá Quân không thể đồng cung với cặp Vũ Khúc, Tham Lang, nhưng theo cách đọc danh sách thì Đại Hao ở cung Điền Trạch cùng Vũ Khúc đã đủ cho lời bất lợi ấy; vì vậy khi Đại Hao ở cung Điền Trạch, lời luận không được đưa ra. Theo cách an sao của ứng dụng, Đại Hao không gặp cặp sao này ở cung Điền Trạch, nên trường hợp ấy không xảy ra trên lá số, nhưng lời bất lợi vẫn được nêu ra ở đây. Sao chỉ ở cung đối diện (đối cung):'),
   'các lời luận tương ứng nói trên sẽ áp dụng.','các lời luận tương ứng nói trên sẽ áp dụng; riêng với Kình Dương và Đà La, lời luận riêng của hai sao này chỉ nói về khi chúng ở ngay cung Điền Trạch, nên khi chúng chỉ ở đối cung, lời luận được giữ lại chỉ để thận trọng.'),
  detailVi:rep(e.detailVi,'Câu mở đầu mục Vũ Khúc có hai vế gắn với độ sáng của sao: một vế cát lợi khi Vũ Khúc đứng một mình ở đất vượng, và một vế khi ở đất hãm thì lui trước rồi mới thành; độ sáng chưa có bảng được chấp nhận cho cung này, nên hai vế ấy không được xét ở đây và không bị bỏ qua.',
   'Câu mở đầu mục Vũ Khúc có hai vế gắn với độ sáng của sao: vế cát lợi chỉ dành cho Vũ Khúc đứng một mình ở đất vượng, nên không đặt ra khi Vũ Khúc đồng cung Tham Lang; vế khi ở đất hãm thì lui trước rồi mới thành gắn với độ sáng, mà độ sáng chưa có bảng được chấp nhận cho cung này, nên vế ấy không được xét ở đây và không bị bỏ qua.')}),
 'P2:liem_trinh:huynh_de:3':e=>({...e,
  exclusionVi:rep(rep(rep(e.exclusionVi,'nên khi Hữu Bật hoặc Lộc Tồn ở cung Huynh Đệ, lời luận không được đưa ra, và các con số không được gộp hay cộng trừ với nhau.',
    'nên khi Hữu Bật ở cung Huynh Đệ, lời luận không được đưa ra, và các con số không được gộp hay cộng trừ với nhau. Lộc Tồn không bao giờ ở Thìn hoặc Tuất, nên trường hợp Lộc Tồn không xảy ra với cặp sao này; nếu có, lời luận cũng không được đưa ra.'),
   'Mục Văn Xương, Văn Khúc và mục Tả Phù trong cùng phần cũng có câu riêng về số anh chị em, cùng con số với câu trên;',
   'Mục Văn Xương, Văn Khúc và mục Tả Phù trong cùng phần cũng có câu riêng về số anh chị em, cùng con số với câu trên; mục Tả Phù còn có một vế cho con số khác khi đồng cung một sao được chép là “Thiên Đồng” cùng Văn Xương, Văn Khúc (chữ ấy cũng có thể là chép tắt tên một sao khác), vế này không đặt ra khi Liêm Trinh và Thiên Phủ thủ cung theo cách đọc chữ là Thiên Đồng;'),
   '; các lời luận ấy được nêu ra ở đây, không bị bỏ qua.','; lời bất lợi ấy được nêu ra ở đây, không bị bỏ qua.')}),
};
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
export function build(cohortId){
 const c=COHORTS[cohortId],packet=JSON.parse(lf(c.packet)),u=packet.units.find(x=>x.unitId===c.unitId);
 const base=EDITORIALS[c.base].find(x=>x.unitId===c.unitId);
 const editorial=PATCH[c.unitId](base.editorial);
 for(const k of FIELDS)if(JSON.stringify(editorial[k])===undefined)throw Error('FIELD '+k);
 const pending=u.encodeStatus==='READY_PENDING_DECISION';
 const sources=[...BASE_COHORTS[c.base].lines.map(span),
  file('P2-PACKET',c.packet,'same-ID source successor unit (batch E r2)'),
  file('P1-RELATIONS','docs/knowledge/research/v3-domain-rulings-p1/relations.json','runtime relations and separate cell-dispute signals'),
  file('P1-CONVENTIONS','docs/knowledge/research/v3-domain-rulings-p1/conventions.json','source convention registry'),
  file('P2-CONVENTIONS','docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json','frozen P2 alternatives'),
  file('EDITORIAL-POLICY','docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md','editorial qualifications'),
  file('P6-PRESENTATION','docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json','presentation contract'),
  ...(pending?[file('DECISION-RECORD:P2-SETS',REC,'AI_DELEGATED_DOMAIN_DECISION record (pinned; inactive until on origin/main)')]:[])];
 const ALL=sources.map(s=>s.id);
 return {schema:'b3.v3-wave-editorial-candidates/2',cohortId,
  about:`Private draft editorial preparation for the batch-E r2 same-ID source successor of ${c.unitId} (packet ${c.packet}); answers the recorded rejection of the batch-E digest; no editorial approval or release decision.`,
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:c.packet,sha256:sha(lf(c.packet))},sources,
  candidates:[{unitId:c.unitId,editorialVersion:`${cohortId}-vi/1`,
   ...(pending?{servedUnder:{decisions:[...u.blockers],adoptionRecordSha256s:[sha(raw(REC))]}}:{}),
   editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:u.starId,functionPalaceId:u.palace,cohostStarIds:[u.cohostStarId],cohostMode:'ALL_OF'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(editorial[field])),sourceIds:ALL}))}]};
}
const out=id=>ROOT+`docs/engineering/release-preparation/${id}/candidates.authored.json`;
const text=id=>JSON.stringify(build(id),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 let stale=0;
 for(const id of Object.keys(COHORTS)){
  if(mode==='--write'){mkdirSync(ROOT+`docs/engineering/release-preparation/${id}`,{recursive:true});writeFileSync(out(id),text(id));}
  else{let cur=null;try{cur=readFileSync(out(id),'utf8').replaceAll('\r\n','\n');}catch{}if(cur!==text(id)){console.error('BATCH_E_R2_CANDIDATES_STALE '+id);stale++;}}
  console.log(`${id}/candidates.authored.json ${mode==='--write'?'written':'checked'}`);
 }
 if(stale)process.exit(1);
}
