#!/usr/bin/env node
import {isDeepStrictEqual as eq} from 'node:util';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {DIR,P2,SPECS,P1,authored,read,file,sha,serialize,build,materialize,reader,resolveRef,ringControls} from './build.mjs';
const need=(v,m)=>{if(!v)throw Error(m);};
function walk(v,fn,path='$'){fn(v,path);if(v&&typeof v==='object')for(const[k,x]of Object.entries(v))walk(x,fn,path+'.'+k);}
export function nodeAt(tree,path){need(typeof path==='string'&&/^\$(?:(?:\.items\[\d+\])|\.item)*$/.test(path),'Invalid node path');let v=tree;for(const m of path.slice(1).matchAll(/\.items\[(\d+)\]|\.item/g)){v=m[1]===undefined?v?.item:v?.items?.[Number(m[1])];}need(v&&typeof v==='object'&&typeof v.op==='string','Unknown node path');return v;}
export function validateAuthored(a){
 for(const[k,v]of Object.entries({schemaVersion:'b3.v3-p2-unblocking-authored/1',status:'RESEARCH_PROPOSALS_NOT_ADOPTED',publication:'WITHHELD',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',traditionalValidation:'NONE',method:'NONE'}))need(a[k]===v,'Research status promotion '+k);
 need(eq(a.ownerDecisionsNotTaken,['D-1','D-2','D-3','D-4','D-5','D-6','D-7','D-8','D-8a']),'Owner hold lost');
 const p2=read(P2),spec=read(SPECS),units=new Map(p2.units.map(u=>[u.unitId,u]));
 const ids=['J2-147','J2-237','J2-577','J2-600','J2-605','J2-640','J2-653','J2-667','J2-691','J2-717','J2-817','MODERN-RING'];
 need(eq(a.sources.map(s=>s.evidenceId),ids),'Source inventory changed');
 const starts=[147,237,577,600,605,640,653,667,691,717,817,2462],ends=[153,249,598,604,617,640,661,667,710,724,820,2478];
 a.sources.forEach((s,i)=>{
  need(s.startLine===starts[i]&&s.endLine===ends[i]&&s.path===(i===11?'docs/knowledge/research/fortune/modern-minor/review-context.txt':'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt'),'Source rebound');
  need(s.evidenceClass===(i===11?'CAPTURED_MODERN_RULE_REPORT':'PINNED_MODERN_CLASSICAL_TRANSCRIPTION')&&s.witnessFamily==='QING_IZTRO'&&s.sourceAuthentication==='UNRESOLVED'&&s.rights==='UNRESOLVED','Source class/status promotion');
  const text=file(s.path).split('\n').slice(s.startLine-1,s.endLine).join('\n');need(s.original===text&&s.lfSha256===sha(text)&&s.hashMethod==='LF_SPAN_SHA256_NO_TERMINAL_LF','Source span/hash mismatch');
 });
 const sectionUnits=p2.units.filter(u=>u.starId===null);
 need(a.sectionAnchors.length===13&&eq(a.sectionAnchors.map(s=>s.unitId),sectionUnits.map(u=>u.unitId)),'Section identity changed');
 const subjects=[[],[],[],['thai_duong','thai_am'],[],[],[],['thai_duong'],['thai_am'],['thai_am','thai_duong'],['thai_duong','thai_am'],['thai_am'],['thai_duong']];
 a.sectionAnchors.forEach((s,i)=>{
  const u=sectionUnits[i],anchor=s.proposedAnchor;
  need(s.clause===u.clause&&s.ref001Expected===u.expected.result,'Section clause/expectation changed');
  need(eq(anchor,{kind:'PALACE_SECTION',functionPalaceId:u.palace,subjectStars:subjects[i],hostStarId:null,placementRequirement:'ONLY_WHERE_SOURCE_CONDITION_STATES_IT'}),'Invented section host/subject/placement');
  need(eq(s.sourceEvidence,[u.palace==='phu_mau'?'J2-817':'J2-600']),'Section source rebound');
  need(a.sources.find(e=>e.evidenceId===s.sourceEvidence[0]).original.includes(s.clause),'Clause not located');
  need(s.executionReadiness==='BLOCKED_CONTRACT_REVIEW_AND_REMAINING_OPERANDS'&&s.existingExpectations==='UNCHANGED_IN_THIS_PACKET','Section activated');
  need(s.amendmentRefs.includes('AM-SECTION')&&s.witnessRequirements.evidenceClass==='REQUIREMENTS_NOT_EXECUTED_NATAL_FIXTURES','Section amendment or oracle claim');
  for(const p of s.affectedNodePaths){const[side,path]=p.split(':');nodeAt(u[side],path);}
 });
 const amendmentIds=['AM-SECTION','AM-BODY','AM-BRIGHTNESS-LOCATION','AM-DAY-NIGHT','AM-TRANSFORM'];
 need(eq(a.amendments.map(m=>m.amendmentId),amendmentIds),'Amendment inventory changed');
 for(const m of a.amendments)need(m.status==='PROPOSED_NOT_ADOPTED'&&m.sourceEvidence.length&&m.blockedUntil.length,'Amendment adopted/ungrounded');

 const amendmentSources=[['J2-600','J2-817'],['J2-237'],['J2-817'],['J2-600','J2-817'],['J2-653','J2-667','J2-600']];
 need(eq(a.amendments.map(m=>m.sourceEvidence),amendmentSources),'Amendment source rebound');
 need(a.amendments[2].blockedUntil.includes('D-1')&&a.amendments[3].blockedUntil.includes('SOURCE_DEFINED_OR_EXPLICIT_OWNER_CONVENTION')&&a.amendments[4].blockedUntil.includes('D-3_WHERE_VARIANT'),'Operand/owner hold removed');
need(a.amendments[0].proposal.newUnitScope==='PALACE_SECTION'&&a.amendments[0].proposal.anchor.hostStarId===null,'Scope conflation');
 const rulingIds=['DU-RB607','DU-CSI16','DU-SPEC-07','DU-BRIGHT-SECTION','DU-TRANSFORM'];
 const sourceBindings=[['J2-147','J2-605','MODERN-RING'],['J2-237'],['J2-577'],['J2-817'],['J2-667','J2-653']];
 need(eq(a.rulings.map(r=>r.rulingId),rulingIds)&&eq(a.rulings.map(r=>r.sourceEvidence),sourceBindings),'Ruling source identity changed');
 const affected=[['P2:thien_co:tu_tuc:4a','P2:thien_co:tu_tuc:4b'],['CSI-v1-thien_phu-menh-16'],['CSI-v1-tu_vi-phu_the-07'],['P2:phu_mau:section:sun_moon','P2:phu_mau:section:both_fallen'],['P2:thai_duong:tat_ach:3','P2S:ta_phu:tai_bach:1','P2S:ta_phu:tai_bach:3','P2S:ta_phu:tai_bach:2']];
 need(eq(a.rulings.map(r=>r.affectedUnitIds),affected),'Ruling target identity changed');

 const nodeBindings=[
  affected[0].flatMap(unitId=>['$.items[0]','$.items[1]','$.items[2]'].map(path=>({unitId,side:'condition',path,action:'KEEP_LITERAL_RESEARCH_HOLD'}))),
  ['$','$.items[0]','$.items[1]'].map(path=>({unitId:affected[1][0],side:'condition',path,action:'REQUIRES_SUCCESSOR_FULL_BINDING'})),
  [{unitId:affected[2][0],side:'condition',path:'$.items[2]',action:'PROPOSE_NEW_UNRESOLVED_LEAF',parentPath:'$',sourceToken:'有吉星'}],
  ['$.items[0].items[0]','$.items[0].items[1]','$.items[1].items[0]','$.items[1].items[1]'].map(path=>({unitId:affected[3][0],side:'condition',path,action:'REPLACE_CHART_SPECIFIC_LOCATION_AFTER_REVIEW'})).concat(['$.items[0]','$.items[1]'].map(path=>({unitId:affected[3][1],side:'condition',path,action:'REPLACE_CHART_SPECIFIC_LOCATION_AFTER_REVIEW'}))),
  affected[4].map((unitId,i)=>({unitId,side:['condition','exclusion','exclusion','condition'][i],path:['$.items[2].items[0]','$.items[0].items[6]','$.items[0].items[6]','$.items[1].items[0].items[6]'][i],action:'KEEP_UNRESOLVED_SCHOOL_CARRIER_GUARD'}))];
 need(eq(a.rulings.map(r=>r.nodeTargets),nodeBindings),'Ruling node binding changed');
 need(eq(a.rulings.map(r=>r.status),['PROPOSED_SUCCESSOR_HOLD','PROPOSED_SOURCE_CORRECTION','PROPOSED_CONDITION_COMPLETENESS_CORRECTION','PROPOSED_CONDITION_AMENDMENT','PROPOSED_DEPENDENCY_HOLD']),'Ruling status changed');
 need(eq(a.rulings.map(r=>r.ownerDecisions),[[],['D-8'],['D-8'],['D-1'],['D-3']]),'Ruling owner hold changed');
for(const r of a.rulings){
  need(r.existingExpectations==='UNCHANGED_IN_THIS_PACKET'&&r.canBecomeExecutable==='NO_AUTOMATIC_ACTIVATION'&&r.status.startsWith('PROPOSED_')&&r.nodeTargets.length,'Ruling activated');
  for(const t of r.nodeTargets){
   const u=units.get(t.unitId);need(u&&r.affectedUnitIds.includes(t.unitId)&&['condition','exclusion'].includes(t.side),'Unknown node unit');
   if(t.action==='PROPOSE_NEW_UNRESOLVED_LEAF'){
    need(r.rulingId==='DU-SPEC-07'&&t.path==='$.items[2]'&&t.parentPath==='$'&&t.sourceToken==='有吉星'&&u.condition.items.length===2,'Invalid inserted source gate');
    need(a.sources.find(s=>s.evidenceId==='J2-577').original.includes('貪狼同有吉星免刑'),'No source for proposed gate');
   }else nodeAt(u[t.side],t.path);
  }
 }
 const csi=a.rulings[1],loc=csi.recoveredLocator,text=file(loc.path).split('\n')[247];
 need(loc.path===a.sources[1].path&&loc.startLine===248&&loc.endLine===248&&loc.literalClause===text&&loc.lfSha256===sha(text),'Wrong recovered CSI16 clause');
 need(units.get('CSI-v1-thien_phu-menh-16').clause===null,'Frozen gap unexpectedly changed');
 const old=spec.candidates.find(c=>c.id==='CSI-v1-thien_phu-menh-16');need(old.classificationReason.detail.includes('This record keeps (b), the L248 female verse'),'Identity rationale absent');
 need(eq(csi.proposedTextParts.map(p=>[p.literal,p.proposedDomains]),[['女人天府命身宮，性格聰明花樣容',['CHARACTER']],['更得紫微三合照，金冠霞佩受皇封',['STATUS']]])&&csi.proposedTextParts.every(p=>text.includes(p.literal)&&p.conditionRequirement.length>30),'CSI16 unsupported boundary/domain/condition');
 need(eq(csi.proposedTextParts.map(p=>p.requiredConditions),[[{"kind": "NATIVE_SEX", "value": "female", "origin": "SOURCE_STATED", "sourceEvidence": ["J2-237"]}, {"kind": "THIEN_PHU_AT_MENH_THAN", "targetSelectors": ["FUNCTION_MENH", "BODY_PALACE_FROM_CHART"], "connective": "UNRESOLVED_OR_AND", "origin": "RESEARCH_UNRESOLVED", "sourceEvidence": ["J2-237"]}], [{"kind": "INHERITS_SOURCE_PART", "partId": "L248-character", "origin": "EDITORIAL_SPLIT", "sourceEvidence": ["J2-237"]}, {"kind": "TU_VI_TAM_HOP", "target": "REVIEWED_MENH_THAN_TARGET", "bindingStatus": "UNRESOLVED", "origin": "SOURCE_STATED", "sourceEvidence": ["J2-237"]}]]),'CSI16 required source gate changed');
 need(eq(csi.proposedTextParts.map(p=>p.conditionRequirement),["native_sex female AND reviewed interpretation of Thiên Phủ at 命身宮; body/mệnh relation not yet adopted.", "Inherit preceding female Thiên Phủ/Mệnh–Thân conditions AND source-bound Tử Vi tam hợp to the reviewed target."]),'CSI16 condition explanation contradicts reviewed binding');
 const only=p2.units.filter(u=>u.coverage==='SPEC_ONLY');need(a.specOnly.length===11&&eq(a.specOnly.map(s=>s.unitId),only.map(u=>u.unitId)),'SPEC_ONLY inventory lost');
 for(const s of a.specOnly){const c=spec.candidates.find(c=>c.id===s.unitId);need(s.disposition==='KEEP_SPEC_ONLY_NO_AUTOMATIC_PROMOTION'&&s.recordedReasonCode===c.classificationReason.code&&s.existingExpectations==='UNCHANGED_IN_THIS_PACKET','SPEC_ONLY promoted');}
 need(eq(a.fullAstGaps.map(g=>g.unitId),['CSI-v1-thien_phu-thien_di-03','CSI-v1-thien_phu-thien_di-04','CSI-v2-thien_dong-tai_bach-02'])&&a.fullAstGaps.every(g=>g.status==='ORIGINAL_FULL_AST_NOT_RECOVERED'),'AST fabricated or gap dropped');
 const proof=a.structuralProof;
 need(proof.evidenceClass==='SOURCE_RULE_DERIVED_STRUCTURAL_CONTROL_NOT_INDEPENDENT_NATAL_ORACLE'&&eq(proof.evidence,['J2-147','MODERN-RING']),'Oracle promotion');
 need(eq(proof.equations,{tu_vi:'z',thien_co:'z-1',thien_dong:'z-5',liem_trinh:'z-8',thien_phu:'4-z',thien_luong:'9-z'}),'Ring rule changed');
 const sols=ringControls().filter(x=>x.co===x.luong);need(eq(sols.map(s=>s.ziweiIndex),[5,11])&&eq(sols.map(s=>s.co),[4,10])&&eq(proof.coLuongSolutions,{ziweiIndices:[5,11],cohostBranchIndices:[4,10],cohostBranches:['Thìn','Tuất']})&&!ringControls().some(x=>x.liem===x.dong),'Ring proof wrong');
 need(eq(proof.rb607RequestedBranches,['Dần','Thân'])&&a.rulings[0].witnessRequirements.positive==='NONE_FOR_LITERAL_CONJUNCTION_UNDER_REVIEWED_RING_RULE','Invented RB607 positive');
 for(const r of a.decisionPackages)need(r.status==='OPEN_NOT_APPROVED'&&r.sourceEvidence.length&&r.impactedUnitIds.length&&r.options.length>=2&&r.ref001Impact&&r.otherValidCharts&&r.recommendation&&r.uncertainty&&r.blockedWithoutDecision,'Incomplete/adopted owner option');
 need(eq(a.decisionPackages.map(d=>d.decisionId),['D-1','D-3','D-5','D-8a']),'Decision package identity changed');

 const conventionUnits=id=>p2.units.filter(u=>(u.conventions||[]).some(c=>c.id===id)||(u.alternatives||[]).some(c=>c.convention===id)).map(u=>u.unitId);
 const decisionTargets=[ [...new Set([...conventionUnits('SCH.BRIGHTNESS'),'CSI-v1-thien_phu-menh-14','P2:phu_mau:section:sun_moon','P2:phu_mau:section:both_fallen'])].sort(), affected[4],['P2:tu_tuc:section:borrow'],conventionUnits('SCOPE-1')];
 need(eq(a.decisionPackages.map(d=>d.impactedUnitIds),decisionTargets),'Decision impacted unit rebound');
 need(eq(a.decisionPackages.map(d=>d.sourceEvidence),[['J2-237','J2-817'],['J2-653','J2-667'],['J2-600'],['J2-605','J2-717']]),'Decision source rebound');
for(const id of a.decisionPackages.flatMap(d=>d.impactedUnitIds))need(units.has(id),'Unknown impacted unit');
 need(a.reportAvailability.newerC2Report==='NOT_PRESENT_IN_FETCHED_MAIN_AT_BASELINE','Unprovided C2 report claimed');
 walk(a,(v,path)=>{
  if(!v||typeof v!=='object')return;
  for(const k of Object.keys(v))need(!/^(score|weight|rank|points|probability|confidence|approved|released|overallVerdict|activeOption)$/i.test(k),'Forbidden field '+path+'.'+k);
  for(const field of ['sourceEvidence','evidence'])if(Array.isArray(v[field])&&v[field].every(x=>typeof x==='string'))need(v[field].every(id=>ids.includes(id)),'Unknown evidence ID');
  if(Array.isArray(v.amendmentRefs))need(v.amendmentRefs.every(id=>amendmentIds.includes(id)),'Unknown amendment ID');
  if(Array.isArray(v.proposedRulingRefs))need(v.proposedRulingRefs.every(id=>rulingIds.includes(id)),'Unknown ruling ID');
 });
 return true;
}
export function validate(doc=read(DIR+'/unblocking.json'),a=authored()){
 validateAuthored(a);need(doc.executionAuthorization==='NONE','Execution activated');
 need(new Set(doc.inputs.map(x=>x.path)).size===doc.inputs.length,'Duplicate input');
 const r=reader();for(const p of doc.inputs)need(sha(r.text(p.path))===p.sha256,'Stale input');
 for(const u of doc.unitRefs){
  need(u.p2||u.specs,'Unresolvable unit');
  if(u.p2)need(resolveRef(u.p2,doc.inputs,r).unitId===u.unitId,'Wrong existing P2 target');
  if(u.specs)need(resolveRef(u.specs,doc.inputs,r).id===u.unitId,'Wrong existing SPECS target');
  if(u.nodeOrigins)need(resolveRef(u.nodeOrigins,doc.inputs,r).unit===u.unitId,'Wrong origin target');
  if(u.migration)need(resolveRef(u.migration,doc.inputs,r).unit===u.unitId,'Wrong migration target');
 }
 walk(doc,v=>{if(v?.kind==='UNBLOCKING_JSON_REF')resolveRef(v,doc.inputs,r);});
 need(eq(doc,build(a)),'Generated projection differs');materialize(doc);
 return {sectionUnits:13,rb607Units:2,specOnlyUnits:11,unrecoveredFullAsts:3,rulings:5,contractProposals:5,activatedUnits:0,sourceSpans:a.sources.length};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(JSON.stringify(validate(),null,2));
