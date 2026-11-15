// Engineering/authoring-integrity checks for contextual wave 2; no evaluator, canonical registration, review or approval.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {canonicalJson,sha256Hex} from '../../../../backend/src/knowledge/stars/starContent.js';
import {buildOutputs,defaultRead,serialize,DIR} from './build.mjs';
const lf=s=>s.replaceAll('\r\n','\n');
const digest=x=>sha256Hex(canonicalJson(x));
// Definition pin of the authored packet (canonical JSON digest); a content change must be a deliberate, reviewed re-pin.
export const PINS=Object.freeze({'candidates.authored.json':'de2315c821e6329dab88c4aad1b553e3ce1099747510856805d46d75f548a59d'});
const STATUS={canonicalRegistration:'NOT_REGISTERED',editorialReview:'REVIEW_NOT_PERFORMED',publication:'WITHHELD',runtimeAuthority:'NONE',actualInterpretationEvaluation:'NOT_IMPLEMENTED'};
const HAN=/\p{Script=Han}/u;
const STATUS_WORDING=/xác thực|kiểm duyệt|được duyệt|phê duyệt|phát hành|chưa được đối chiếu|bản khắc gốc|bản in gốc|bản quyền|quyền tác giả|giấy phép|\bAI\b|reviewer|released|withheld|copyright|licen[cs]e/iu;
const TAT=/(?<!\p{L})tất(?!\p{L})/u;
const THAN_IN_CLAUSE=/Mệnh,? Thân|身命|命身/u;
const operandsOf=n=>n.op==='unresolved'?[n.operand]:(n.items??[]).flatMap(operandsOf);
const publicTexts=e=>[...e.paragraphs.map((t,i)=>[`paragraphs[${i}]`,t]),...Object.entries(e).filter(([k])=>k!=='paragraphs')];

export function validate(readText=defaultRead,{checkDirectory=readText===defaultRead}={}){
 const read=p=>lf(readText(p)),json=p=>JSON.parse(read(p));
 const packet=json(DIR+'/candidates.authored.json');
 // 1. Authority: every candidate private, WITHHELD, unreviewed; packet counters zero.
 assert.equal(packet.scope,'PRIVATE_SOURCE_READING_PROPOSALS_NOT_RUNTIME','PACKET_SCOPE');
 assert.equal(packet.authorRole,'AUTHOR_ONLY_NO_REVIEW_PERFORMED','AUTHOR_ROLE');
 assert.equal(packet.newCanonicalRecords+packet.newEditorialApprovals+packet.newReleased,0,'PACKET_COUNTERS');
 assert.equal(packet.sourceAuthentication,'UNRESOLVED','SOURCE_AUTHENTICATION');assert.equal(packet.rights,'UNRESOLVED','RIGHTS');
 assert.equal(packet.records.length,17,'RECORD_COUNT');
 for(const r of packet.records)assert.deepEqual(r.status,STATUS,'CANDIDATE_STATUS:'+r.proposalId);
 // 2. Public Vietnamese fields: no Han, no rights/review/release/authentication status, "tất" only in attributed quotations.
 for(const r of packet.records)for(const [field,text] of publicTexts(r.editorial)){
  assert(typeof text==='string'&&text.trim(),'PUBLIC_TEXT_EMPTY:'+r.proposalId+':'+field);
  assert(!HAN.test(text),'HAN_IN_PUBLIC_TEXT:'+r.proposalId+':'+field);
  assert(!STATUS_WORDING.test(text),'STATUS_WORDING:'+r.proposalId+':'+field);
  for(const sentence of text.split(/(?<=[.!?])\s+/u)){
   assert(!TAT.test(sentence.replace(/“[^”]*”/gu,' ')),'TAT_OUTSIDE_QUOTATION:'+r.proposalId+':'+field);
   if([...sentence.matchAll(/“([^”]*)”/gu)].some(m=>TAT.test(m[1])))assert(/sách (viết|ghi)/iu.test(sentence),'TAT_QUOTATION_UNATTRIBUTED:'+r.proposalId+':'+field);
  }
 }
 // 3. Unresolved operands stay unresolved.
 const ops=packet.unresolvedOperands,than=ops.THAN_SCOPE_MENH_COMMA_THAN,ch14=ops.T1_PHU_THE_CH14_CONTEXT;
 assert(than&&!than.relatedConventions.includes('PVE')&&/^UNRESOLVED/.test(than.effect)&&/OD-SUP-THAN-01/.test(than.question),'THAN_SCOPE_OPERAND');
 assert(ch14&&/^SOURCE_CONTEXT_UNRESOLVED/.test(ch14.effect),'CH14_CONTEXT_OPERAND');
 const sourceLines=(ref)=>{const s=packet.sources[ref.source];assert(s,'SOURCE_ID:'+ref.source);return read(s.path).replace(/\n$/,'').split('\n').slice(ref.startLine-1,ref.endLine).join('\n');};
 let thanGated=0,ch14Gated=0;
 for(const r of packet.records){
  const used=operandsOf(r.predicateProposal);
  for(const o of used)assert(Object.hasOwn(ops,o),'UNKNOWN_OPERAND:'+o);
  if(THAN_IN_CLAUSE.test(sourceLines(r.clause))){assert(used.includes('THAN_SCOPE_MENH_COMMA_THAN'),'THAN_SCOPE_REMOVED:'+r.proposalId);thanGated++;}
  if(r.palaceId==='phu_the'&&r.clause.source.startsWith('T1-14')){assert(used.includes('T1_PHU_THE_CH14_CONTEXT'),'CH14_CONTEXT_REMOVED:'+r.proposalId);ch14Gated++;}
 }
 assert.equal(thanGated,10,'THAN_SCOPE_COUNT');assert.equal(ch14Gated,2,'CH14_CONTEXT_COUNT');
 // 4. Pins are author pins, not a registration; generated packets and bundles keep the private status.
 const pins=json(DIR+'/pins.generated.json');
 assert.equal(pins.authority,'AUTHOR_PINS_NOT_REGISTRATION','PINS_AUTHORITY');
 assert.equal(pins.candidatesFileLfSha256,sha256Hex(read(DIR+'/candidates.authored.json')),'PINS_CANDIDATES_HASH');
 for(const p of pins.records){const r=packet.records.find(x=>x.proposalId===p.proposalId);assert(r,'PINS_UNKNOWN_RECORD');assert.equal(p.editorialDigest,digest(r.editorial),'EDITORIAL_DIGEST:'+p.proposalId);}
 // 5. Exact regeneration from the same inputs.
 const {out,totals}=buildOutputs(readText);
 for(const [rel,value] of Object.entries(out))assert.equal(read(DIR+'/'+rel),serialize(value),'REGENERATION_MISMATCH:'+rel);
 if(checkDirectory)for(const dir of ['review-bundles','p2-units.proposed'])for(const f of fs.readdirSync(new URL('./'+dir+'/',import.meta.url)))assert(Object.hasOwn(out,`${dir}/${f}`),'UNEXPECTED_GENERATED_FILE:'+dir+'/'+f);
 for(const [rel,value] of Object.entries(out)){
  if(rel.startsWith('review-bundles/'))assert.deepEqual(value.status,STATUS,'BUNDLE_STATUS:'+rel);
  if(rel.startsWith('p2-units.proposed/')){assert.equal(value.scope,'PROPOSED_NOT_REGISTERED_WITHHELD','P2_SCOPE:'+rel);assert.equal(value.releaseAuthority,'NONE','P2_RELEASE_AUTHORITY:'+rel);
   for(const u of value.units){const r=packet.records.find(x=>x.proposedUnitId===u.unitId);assert.deepEqual(operandsOf(u.condition),operandsOf(r.predicateProposal).map(o=>o.toLowerCase()),'P2_UNRESOLVED_NODES:'+u.unitId);}}
 }
 // 6. Definition pin last, so the specific checks above name the first failure.
 assert.equal(digest(packet),PINS['candidates.authored.json'],'DEFINITION_PIN:candidates.authored.json');
 return {privateProposals:packet.records.length,cells:totals.cells,sourceReadyCells:totals.SOURCE_READY,thanScopeGated:thanGated,ch14ContextGated:ch14Gated,
  canonicalRegistrations:0,editorialApprovals:0,released:0};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(validate()));
