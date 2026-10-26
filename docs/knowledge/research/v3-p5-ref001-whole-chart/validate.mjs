#!/usr/bin/env node
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual as equal} from 'node:util';
import {HERE,DIR,P2,P3,P4,authored,read,file,sha,serialize,build,materialize,resolveRef} from './build.mjs';
const need=(test,message)=>{if(!test)throw Error(message);};
const unique=(xs,label)=>need(new Set(xs).size===xs.length,'Duplicate '+label);
function visit(x,fn,path='$'){fn(x,path);if(x&&typeof x==='object')for(const[k,v]of Object.entries(x))visit(v,fn,path+'.'+k);}
export function validateAuthored(a){
 need(a.schemaVersion==='b3.v3-p5-authored/1','Wrong authored schema');
 for(const[k,v]of Object.entries({method:'NONE',publication:'WITHHELD',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',traditionalValidation:'NONE'}))need(a[k]===v,'Forbidden status promotion '+k);
 need(equal(a.ownerDecisionsNotTaken,['D-1','D-2','D-3','D-4','D-5','D-6','D-7','D-8','D-8a']),'Owner decisions lost');
 const ids=['P5-S-HOUR','P5-S-TIGHT','P5-S-SEX','P5-S-LORD','P5-S-MODERN-LORD','P5-S-TEMPORAL','P5-S-QING-SEX'];
 need(equal(a.sources.map(s=>s.id),ids),'Source inventory changed');
 const sourceBindings=[
 ['P5-S-HOUR','docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt',90,93],
 ['P5-S-TIGHT','docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt',54,57],
 ['P5-S-SEX','docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt',58,71],
 ['P5-S-LORD','docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt',89,93],
 ['P5-S-MODERN-LORD','docs/knowledge/research/fortune/modern-minor/review-context.txt',2442,2456],
 ['P5-S-TEMPORAL','docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt',149,154],
 ['P5-S-QING-SEX','docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',93,99]];
 need(equal(a.sources.map(s=>[s.id,s.path,s.startLine,s.endLine]),sourceBindings),'Source identity rebound');
 need(equal(a.sources.map(s=>[s.originalLocator,s.witnessFamily]),[["Ming Quanshu juan5, NAJ 子060-0001 冊2 frame33R columns1–4; AI transcription", "QUANSHU_MING_QING"], ["Ming Quanshu juan5, 冊2 frame31L columns1–4; AI transcription", "QUANSHU_MING_QING"], ["Ming Quanshu juan5, 冊2 frame31L columns5–10, frame32R columns1–6; AI transcription", "QUANSHU_MING_QING"], ["Ming Quanshu juan3, 冊1 frame80L columns7–10; AI transcription", "QUANSHU_MING_QING"], ["Captured iztro 安星訣 sections6–7; modern explanatory tips, not authenticated classical text", "QING_IZTRO"], ["Ming Quanshu juan5 冊2 frame35L columns1–4; AI transcription", "QUANSHU_MING_QING"], ["Qing transmitted Quanshu juan3 論男女命同異; iztro mirror local lines93–99", "QUANSHU_MING_QING"]]),'Source edition/family rebound');

 for(const s of a.sources){
  const lines=file(s.path).split('\n');need(Number.isInteger(s.startLine)&&Number.isInteger(s.endLine)&&s.startLine>0&&s.endLine>=s.startLine&&s.endLine<=lines.length,'Invalid source span');
  const text=lines.slice(s.startLine-1,s.endLine).join('\n');need(s.original===text&&s.lfSha256===sha(text),'Source text/hash mismatch '+s.id);
  need(s.hashMethod==='LF_SPAN_SHA256_NO_TERMINAL_LF'&&s.originalLocator.length>20,'Unspecified locator');
  need(s.sourceAuthentication==='UNRESOLVED'&&s.rights==='UNRESOLVED','Source status promotion');
  need(s.evidenceLevel===(s.id==='P5-S-MODERN-LORD'?'MODERN_CAPTURED_RULE_REPORT':s.id==='P5-S-QING-SEX'?'LOCAL_CLASSICAL_TRANSMITTED_MIRROR':'LOCAL_CLASSICAL_AI_TRANSCRIPTION'),'Evidence class promotion');
 }
 need(equal(a.candidates.map(c=>c.candidateId),['P5-C-HOUR-PARITY','P5-C-TIGHT-LOOSE','P5-C-SEX-METHOD','P5-C-LORD-MENH','P5-C-LORD-THAN','P5-C-YIN-MALE-LIMIT']),'Candidate inventory changed');

 const candidateBindings=[
 ['WHOLE_CHART_CANDIDATE',['P5-S-HOUR'],'SOURCE_DEFINED_HOUR_AND_MENH_BRANCH_PARITY',{palaces:['menh'],facts:['hourBranch','menhBranch']}],
 ['WHOLE_CHART_CANDIDATE',['P5-S-TIGHT'],'TIGHT_LOOSE_STAR_MEANING_AND_MENH_THAN_SUBJECT',{palaces:['menh','BODY_PALACE'],stars:[]}],
 ['METHOD_CONTEXT',['P5-S-SEX','P5-S-QING-SEX'],'UNSELECTED_SOURCE_METHOD_D4',{palaces:['menh','BODY_PALACE','tai_bach','quan_loc','thien_di','phuc_duc']}],
 ['CALCULATION_RULE_CONTEXT',['P5-S-LORD','P5-S-MODERN-LORD'],'SCHOOL_RULE_CHU_MENH_BY',{facts:['chuMenh','yearBranch','menhBranch']}],
 ['CALCULATION_RULE_CONTEXT',['P5-S-MODERN-LORD'],'SCHOOL_RULE_CHU_THAN_YEAR_BRANCH',{facts:['chuThan','yearBranch']}],
 ['TEMPORAL_CONTEXT_NOT_NATAL',['P5-S-TEMPORAL'],'TEMPORAL_SCOPE_AND_DIPPER_ROSTER',{facts:['yinYangSex'],period:'UNSUPPLIED'}]];
 need(equal(a.candidates.map(c=>[c.scope,c.sourceRefs,c.condition?.operand,c.anchors]),candidateBindings),'Candidate source/scope rebound');
 const nodeEvidence=[['P5-S-HOUR'],['P5-S-TIGHT'],['P5-S-SEX'],['P5-S-LORD'],['P5-S-MODERN-LORD'],['P5-S-TEMPORAL']];
 need(equal(a.candidates.map(c=>c.condition?.evidence),nodeEvidence),'Candidate node source rebound');
for(const c of a.candidates){
  need(c.executableUnit===false&&c.publication==='WITHHELD'&&c.sourceFidelity==='NOT_REVIEWED'&&c.traditionalValidation==='NONE'&&c.nature==='TRADITIONAL_SYMBOLIC','Candidate promoted');
  need(c.statementEnglish.length>50&&c.competingReadings.length&&c.limitations.length&&Object.keys(c.anchors).length,'Candidate lacks scope or limitations');
  need(c.schoolBinding==='SOURCE_SPECIFIC_NOT_CALCULATING_PROFILE','School inferred');
  need(c.sourceRefs.length&&c.sourceRefs.every(s=>ids.includes(s)),'Unknown candidate source');
  need(c.condition?.op==='unresolved'&&c.condition.origin==='RESEARCH_UNRESOLVED'&&c.condition.operand.length>5&&c.condition.evidence.length&&c.condition.evidence.every(id=>c.sourceRefs.includes(id))&&c.exclusion===null,'Unsupported executable predicate or hidden exclusion');
  need(c.ref001ResearchExpectation.result===(c.candidateId==='P5-C-YIN-MALE-LIMIT'?'NOT_EVALUABLE':'UNRESOLVED'),'Expectation promoted');
 }
 const expected=[['menhBranch','Dậu','CALCULATED'],['bodyPalace',{functionPalaceId:'menh',branch:'Dậu'},'CALCULATED'],['menhElement',{napAm:'Kiếm Phong Kim',element:'Kim'},'CALCULATED'],['cuc',{name:'Mộc tam cục',element:'Mộc'},'CALCULATED'],['menhCucRelation','Mệnh khắc Cục','CALCULATED'],['yinYangSex','Âm Nam','CALCULATED'],['thuanLy','Âm Dương thuận lý','CALCULATED'],['chuMenh','Văn Khúc','SCHOOL_SPECIFIC'],['chuThan','Thiên Đồng','SCHOOL_SPECIFIC'],['mainStarBrightness','INHERITED_T1_ENGINE_TABLE_UNAPPROVED','SCHOOL_SPECIFIC'],['tuHoaTable','INHERITED_ENGINE_QUY_ROW','SCHOOL_SPECIFIC'],['hoaBrightness','ENGINE_PRINTED_UNSOURCED_ROWS','UNSOURCED']];
 need(equal(a.facts.map(f=>[f.factId,f.value,f.factStatus]),expected),'Fact identity/status conflation');
 const meanings=['NO_UNIT_FOR_GENERAL_MENH_MEANING','NO_UNIT_FOR_THAN_CU_MENH','NO_UNIT_FOR_NAP_AM_MEANING','NO_UNIT_FOR_CUC_MEANING','NO_UNIT_FOR_MENH_KHAC_CUC','NO_UNIT_FOR_YIN_MALE_NATAL_MEANING','NO_UNIT_FOR_ENGINE_CLASSIFICATION_MEANING','NO_LORD_INTERPRETATION_UNIT','NO_LORD_INTERPRETATION_UNIT','D-1','D-3_WHERE_VARIANT','NEVER_AN_OPERAND'];
 need(equal(a.facts.map(f=>f.meaningStatus),meanings),'Fact meaning promoted');
 need(a.facts[9].operandHold==='D-1_PROFILE_UNAPPROVED'&&a.facts[10].operandHold==='SOURCE_SCHOOL_BINDING_REQUIRED_VARIANT_LEAVES_STAY_UNRESOLVED','Fact hold removed');
 const factLines=[42,42,44,44,44,43,43,45,45,62,29,64],factEnds=[42,42,44,44,44,43,43,45,45,63,29,64];
 need(equal(a.facts.map(f=>f.snapshotEvidence?.startLine),factLines)&&equal(a.facts.map(f=>f.snapshotEvidence?.endLine),factEnds),'Fact evidence rebound');

 for(const f of a.facts){need(f.provenance==='REF001_SECTION2_ENGINE_SNAPSHOT_NOT_ORACLE'&&f.meaningStatus&&f.operandEligible===(!['mainStarBrightness','hoaBrightness'].includes(f.factId)),'Fact oracle or operand promotion');}
 need(equal(a.gaps.map(g=>g.gapId),['P5-G-THAN','P5-G-CUC','P5-G-YIN','P5-G-LORD','P5-G-METHOD','P5-G-ORACLE']),'Missing domain gap');
 need(a.gaps.slice(0,4).every(g=>g.status==='NO_UNIT')&&a.gaps.slice(4).every(g=>g.status==='UNRESOLVED'),'Missing unit invented');
 for(const g of a.gaps)need(g.reason.length>20&&g.sourceRefs.every(s=>ids.includes(s)),'Invalid gap source');
 need(a.fixtures.length===2&&a.fixtures[0].fixtureId==='F-02'&&a.fixtures[1].fixtureId==='F-03','Missing discriminating requirement');
 for(const f of a.fixtures)need(f.oracleClass==='SOURCE_DERIVED_ABSTRACT_CONTROL_NOT_NATAL_ORACLE'&&f.requirements.length>=3,'Oracle promotion');
 const [f2,f3]=a.fixtures;
 need(equal(f2.positive,{menhBranch:'Dậu',bodyBranch:'Dậu',samePalace:true})&&equal(f2.negative,{menhBranch:'Dậu',bodyBranch:'Mão',samePalace:false})&&equal(f2.unresolved,{menhBranch:'Dậu',bodyBranch:null,comparison:'NOT_EVALUABLE'}),'Invalid F02 control');
 need(equal(f3.control,{yearBranch:'Tí',menhBranch:'Ngọ',yearChiResult:'Tham Lang',menhChiResult:'Phá Quân'})&&equal(f3.nonDiscriminating,{yearBranch:'Dậu',menhBranch:'Dậu',bothResults:'Văn Khúc'})&&equal(f3.unresolved,{yearBranch:null,menhBranch:'Ngọ',yearChiResult:'NOT_EVALUABLE',menhChiResult:'Phá Quân'}),'Invalid F03 control');
 for(const f of a.facts){const e=f.snapshotEvidence;need(e?.path==='docs/tuvi/REFERENCE_CHART_001.md'&&e.role==='CALCULATION_SNAPSHOT_NOT_INTERPRETATION_SOURCE'&&Number.isInteger(e.startLine)&&e.startLine>0&&e.endLine>=e.startLine&&sha(file(e.path).split('\n').slice(e.startLine-1,e.endLine).join('\n'))===e.lfSha256,'Fact snapshot evidence mismatch');}
 need(equal(a.facts[5].calculationOperands,['yearStemPolarity','nativeSex'])&&equal(a.facts[6].calculationOperands,['yearStemPolarity','menhBranchParity']),'Natal label operands conflated');
 need(a.calculationAudit.length===4&&a.calculationAudit.every(x=>x.usage==='READ_ONLY_IMPLEMENTATION_AUDIT_NOT_DOMAIN_SOURCE'&&sha(file(x.path))===x.sha256),'Runtime audit provenance changed');
 need(a.searchLimits.absenceClaim.includes('surveyed corpus'),'Unbounded no-source claim');
 visit(a,(v,path)=>{if(v&&typeof v==='object')for(const k of Object.keys(v))need(!/^(score|weight|points|rank|probability|confidence|strength|overallVerdict|borrowedUnits|text)$/i.test(k),'Forbidden field '+path+'.'+k);});
 return true;
}
export function validate(doc=read(DIR+'/chart-synthesis.json'),a=authored()){
 validateAuthored(a);
 need(doc.scope==='CHART_SYNTHESIS'&&doc.method==='NONE','Not evidence-only synthesis');
 unique(doc.inputs.map(x=>x.path),'input pin');unique(doc.unitRefs.map(x=>x.unitId),'unit identity');
 for(const pin of doc.inputs)need(sha(file(pin.path))===pin.sha256,'Stale whole-file pin');
 visit(doc,v=>{if(v?.kind==='P5_PINNED_JSON')resolveRef(v,doc.inputs);});
 const p2=read(P2),p4=read(P4+'palaces.authored.json'),p3=read(P3+'formations.authored.json');
 need(doc.unitRefs.length===119&&equal(doc.unitRefs.map(u=>resolveRef(u.source,doc.inputs).unitId),p2.units.map(u=>u.unitId)),'P2 lineage lost');
 const all=doc.palaces.flatMap(p=>p.unitIds);unique(all,'palace unit');need(equal([...all].sort(),p2.units.map(u=>u.unitId).sort()),'Dropped/added palace unit');
 for(const p of doc.palaces){
  const old=p4.palaces.find(x=>x.palaceId===p.palaceId);need(old&&equal(p.unitIds,old.unitIds),'Palace identities changed');
  const d=resolveRef(p.dossier,doc.inputs);need(d.palaceId===p.palaceId&&d.method==='NONE'&&d.vcd.borrowedUnitIds.length===0,'Borrowed/mismatched palace dossier');
  need(equal(resolveRef(p.crossRefs,doc.inputs),d.crossRefs),'Implicit cross-palace influence');
 }
 for(const s of doc.sections){
  const inherited=p4.palaces.flatMap(p=>p.sections.filter(x=>x.kind===s.kind).flatMap(x=>x.citedUnits));
  need(equal(s.citedUnits,inherited)&&s.citedUnits.length&&!Object.hasOwn(s,'text'),'Uncited, recategorized or uncited prose');
 }
 need(doc.methodComparison.selection==='NONE'&&doc.methodComparison.candidates.length===11,'P4 method replaced');
 need(equal(doc.formations.map(f=>[f.ruleId,f.expected]),p3.rules.map(f=>[f.id,f.expected.result]))&&doc.formations.every(f=>f.usage==='RESEARCH_CONTEXT_ONLY_NOT_CITED_INTERPRETATION'),'Formation promoted');
 // Canonical comparison covers omitted sections, wrong-valid pointers, new fields and all inherited corrections.
 need(equal(doc,build(a)),'Generated projection differs from authored/inherited evidence');
 materialize(doc);
 return {palaces:doc.palaces.length,existingUnits:doc.unitRefs.length,sourceCandidates:doc.candidates.length,executableNewUnits:0,methodCandidates:11,facts:doc.facts.length,missingMeaningGroups:4};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(JSON.stringify(validate(),null,2));
