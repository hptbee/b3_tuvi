import test from 'node:test';
import assert from 'node:assert/strict';
import {validate} from './validate.mjs';
import {defaultRead,DIR} from './build.mjs';
const read=p=>defaultRead(p).replaceAll('\r\n','\n');
const CANDIDATES=DIR+'/candidates.authored.json',PINS=DIR+'/pins.generated.json';
const packet=JSON.parse(read(CANDIDATES));
const find=id=>packet=>packet.records.find(r=>r.proposalId===id);
const withFile=(file,text)=>p=>p===file?text:read(p);
const mutateCandidates=change=>{const p=structuredClone(packet);change(p);return withFile(CANDIDATES,JSON.stringify(p,null,2)+'\n');};
const L11=find('SUP-CTX2:dao_hoa:menh:T1-3.36-L11'),L13=find('SUP-CTX2:hong_loan:menh:T1-3.36-L13:female');
const TUE=find('SUP-CTX2:tue_pha:menh:T1-3.62'),TQ=find('SUP-CTX2:tuong_quan:phu_the:T1-14.27:male');
const dropOperand=(rec,operand)=>{rec.predicateProposal.items=rec.predicateProposal.items.filter(n=>n.operand!==operand);};

test('exact regeneration, private status and unresolved gates are deterministic',()=>{
 assert.deepEqual(validate(),{privateProposals:17,cells:948,sourceReadyCells:12,thanScopeGated:10,ch14ContextGated:2,canonicalRegistrations:0,editorialApprovals:0,released:0});
 assert.equal(validate(p=>read(p).replaceAll('\n','\r\n')).privateProposals,17);
});

test('status, text, quotation and operand tampering is rejected with a named reason',()=>{
 const cases=[
  [p=>{p.records[0].status.publication='RELEASED';},/CANDIDATE_STATUS/],
  [p=>{p.records[5].status.editorialReview='PERFORMED';},/CANDIDATE_STATUS/],
  [p=>{p.newReleased=1;},/PACKET_COUNTERS/],
  [p=>{p.records[2].editorial.paragraphs[0]+=' 歲破';},/HAN_IN_PUBLIC_TEXT/],
  [p=>{p.records[3].editorial.cautionVi='Lời luận đã được duyệt.';},/STATUS_WORDING/],
  [p=>{p.records[4].editorial.sourceDisclosureVi='Bản chép chưa được đối chiếu với ảnh gốc.';},/STATUS_WORDING/],
  [p=>{const e=L11(p).editorial;e.paragraphs[0]=e.paragraphs[0].replace('thì sách viết “tất không thể sống lâu được”','thì tất không thể sống lâu được');},/TAT_OUTSIDE_QUOTATION/],
  [p=>{const e=L13(p).editorial;e.paragraphs[1]=e.paragraphs[1].replace('Sách ghi thêm: ','');},/TAT_QUOTATION_UNATTRIBUTED/],
  [p=>{dropOperand(TUE(p),'THAN_SCOPE_MENH_COMMA_THAN');},/THAN_SCOPE_REMOVED/],
  [p=>{dropOperand(L13(p),'THAN_SCOPE_MENH_COMMA_THAN');},/THAN_SCOPE_REMOVED/],
  [p=>{dropOperand(TQ(p),'T1_PHU_THE_CH14_CONTEXT');},/CH14_CONTEXT_REMOVED/],
  [p=>{p.unresolvedOperands.THAN_SCOPE_MENH_COMMA_THAN.relatedConventions.push('PVE');},/THAN_SCOPE_OPERAND/],
  [p=>{p.unresolvedOperands.THAN_SCOPE_MENH_COMMA_THAN.effect='APPLIES on a Mệnh host match.';},/THAN_SCOPE_OPERAND/],
  [p=>{p.unresolvedOperands.T1_PHU_THE_CH14_CONTEXT.effect='Caution only.';},/CH14_CONTEXT_OPERAND/],
  [p=>{TUE(p).predicateProposal.items[1].operand='INVENTED';},/UNKNOWN_OPERAND/],
  [p=>{TUE(p).editorial.paragraphs[0]+=' Thêm một câu.';},/PINS_CANDIDATES_HASH|EDITORIAL_DIGEST/]
 ];
 for(const [change,code] of cases)assert.throws(()=>validate(mutateCandidates(change)),code);
});

test('pins authority, generated bundles and source bytes cannot be altered',()=>{
 const pins=JSON.parse(read(PINS));
 assert.throws(()=>validate(withFile(PINS,JSON.stringify({...pins,authority:'REGISTERED'},null,1)+'\n')),/PINS_AUTHORITY/);
 const bundle=DIR+'/review-bundles/tue_pha__menh__T1-3-62.json',b=JSON.parse(read(bundle));
 b.status.publication='RELEASED';
 assert.throws(()=>validate(withFile(bundle,JSON.stringify(b,null,1)+'\n')),/REGENERATION_MISMATCH/);
 const source=packet.sources['T1-3.62'].path;
 assert.throws(()=>validate(withFile(source,read(source)+'changed\n')),/REGENERATION_MISMATCH/);
 const unit=DIR+'/p2-units.proposed/t1-3-62.json',u=JSON.parse(read(unit));
 u.units[0].condition.items.pop();
 assert.throws(()=>validate(withFile(unit,JSON.stringify(u,null,1)+'\n')),/REGENERATION_MISMATCH/);
});
