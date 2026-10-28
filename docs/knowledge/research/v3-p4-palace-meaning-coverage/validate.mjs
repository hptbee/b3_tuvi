// Research-only source and witness integrity checks; not an interpretation evaluator.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {expectedOn} from '../../../../backend/test/fixtures/b3Utc7References.mjs';
import {derive} from '../v3-p3-source-fixture-verification/derive.mjs';
const root=new URL('../../../../',import.meta.url), here=new URL('./',import.meta.url);
const file=p=>readFileSync(new URL(p,root));
const digest=p=>createHash('sha256').update(file(p)).digest('hex');
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const check=(x,msg)=>{if(!x)throw Error(msg)};
const pins={
 'docs/knowledge/research/v3-p3-source-fixture-verification/derive.mjs':'356a16a9c6138b24e1f50fb4da9247c75ea3e87f9e2406425cb7f0150595bece',
 'backend/test/fixtures/b3Utc7References.mjs':'0050ad9e651c151244db4b79568e170da4acb1a2664f3053d91f88041d99b224',
 'backend/test/fixtures/de441Utc7Events.mjs':'f00e7b6f50c70b697e2909f09e29c13fadf7c79cc01617252a0fc79be9c86930',
 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt':'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7'};
const clauses={562:'貪狼廟旺二人，陷地宜各胞，廉貞同不和，紫微同有三人，加羊陀火鈴空劫孤單。',563:'巨門廟旺二人，陷地，各胞有，宜分居，太陽同加左右昌曲有三人，天機同有二人，更乖違不一心，天同二三人，加羊陀火鈴空劫孤克。',636:'天機勞心費力生財，巨門同鬧中求取，天梁同機關巧計生外財，太陰同陷宮成敗，加羊陀火鈴空劫一生有成有敗。'};
const cases=[['Z-HD01','1993-02-15',2,'huynh_de','liem_trinh','tham_lang'],['Z-HD02','1993-02-06',10,'huynh_de','cu_mon','thien_co'],['Z-TB01','1993-02-09',7,'tai_bach','cu_mon','thien_co'],['Z-TB02','1993-02-03',6,'tai_bach','thien_luong','thien_co']];
export function validateWitnesses(rows){
 check(rows.length===cases.length,'witness count');
 for(const [i,[id,solar,h,p,a,b]] of cases.entries()){
  let w=rows[i];check(w.id===id&&w.solar===solar&&w.hourIndex===h,'witness identity');
  let cal=expectedOn(solar);check(cal.certainty==='DECIDED'&&cal.level==='PUBLISHED_ASTRONOMY'&&eq(w.calendar,cal)&&eq(w.lunar,cal.lunar),'calendar');
  check(w.yearStemIndex===9&&w.yearBranchIndex===9&&w.classification==='HAND_DERIVED'&&w.scope==='PLACEMENT_GEOMETRY_ONLY','provenance');
  let d=derive(w.lunar,h,9,9);check(eq(w.main,d.main)&&eq(w.palaces,d.palaces)&&w.menh===d.menh&&w.cuc===d.cuc&&eq(w.trace,d.trace),'placement trace');
  check(w.main[a]===w.palaces[p]&&w.main[b]===w.palaces[p],'cohost and target palace');
 }
 return true;
}
const edition='iztro-juan2-2f00e2ab0c80';
const sourcePath='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const sectionPath='docs/knowledge/research/juan2-palace/foundational-family-packet/huynh-de-full-section.txt';
const rawPath='docs/knowledge/research/juan2-palace/foundational-family-packet/raw-juan2.html';
const sha=s=>createHash('sha256').update(s).digest('hex');
// Independent fixed contracts keep refreshing a local hash from changing the meaning.
export function validateContracts(hd,tb){
 check(hd.candidates.length===2&&tb.candidates.length===3,'candidate count');
 check(digest(rawPath)==='438d8a20c62e9e27168f5b7e2f969d6ea196ce2b83732b8679ab14644118443a'&&digest(sectionPath)==='5f30ae0ba2cf9fb07f273166faa3d99edf795375ddeeba3734b885c04b2fe05d','raw/full section pins');
 const lines=file(sourcePath).toString().split('\n');
 const hc=[['Z-HD-01',562,'廉貞同不和','tham_lang','liem_trinh'],['Z-HD-02',563,'天機同有二人，更乖違不一心','cu_mon','thien_co']];
 for(const [i,[id,line,clause,a,b]] of hc.entries()){
  const c=hd.candidates[i],s=c.source;
  check(c.candidateId===id&&c.valence==='UNFAVOURABLE'&&c.canonicalUnitId===null,'HD identity/polarity');
  check(s.path===sourcePath&&s.edition===edition&&s.lineStart===line&&s.lineEnd===line&&s.clause===clause&&s.context===clauses[line]&&s.fileSha256===pins[sourcePath]&&s.spanSha256===sha(clause)&&s.contextSha256===sha(clauses[line]),'HD source binding');
  check(s.sourceId==='ziwei-quanshu-iztro-transcription'&&s.upstreamCommit==='2f00e2ab0c80b1632e55bc362f2ae26e121245cb'&&s.upstreamPath==='docs/zh_TW/learn/ancientBook-2.html'&&s.fullPalaceContextPath===sectionPath&&s.fullPalaceContextSha256===digest(sectionPath)&&!s.authenticated&&!s.rightsCleared&&s.context.includes(clause),'HD complete source metadata');
  const want={op:'AND',args:[{op:'SOURCE_PROFILE',edition},{op:'STAR_IN_PALACE',starId:a,palaceId:'huynh_de'},{op:'STAR_IN_PALACE',starId:b,palaceId:'huynh_de'}]};
  check(eq(c.condition,want)&&eq(c.exclusion,{op:'FALSE'}),'HD source predicate');
  check(c.readiness.fullPredicateComplete===true&&c.readiness.researchPredicateReady===true&&!c.readiness.runtimeImplemented&&!c.readiness.editorialVerified,'HD readiness');
 }
 const tc=[['Z-TB-01','巨門同鬧中求取','cu_mon','MIXED'],['Z-TB-02','天梁同機關巧計生外財','thien_luong','MIXED'],['Z-TB-03','加羊陀火鈴空劫一生有成有敗',null,'UNFAVOURABLE']];
 for(const [i,[id,clause,cohost,valence]] of tc.entries()){
  const c=tb.candidates[i],s=c.source;
  check(c.candidateId===id&&c.clause===clause&&c.clauseSha256===sha(clause)&&c.valence===valence,'TB identity/polarity');
  check(s.file===sourcePath&&s.editionId===edition&&s.startLine===636&&s.endLine===636&&s.lineText===clauses[636]&&s.lineSha256===sha(clauses[636]),'TB source binding');
  const context=lines.slice(632,637).join('\n');
  check(s.sourceId==='ziwei-quanshu-iztro-transcription'&&s.sourceProfile==='quanshu-iztro-2f00e2ab'&&s.locator==='juan2/財帛宮/天機'&&s.path===sourcePath&&s.lineStart===636&&s.lineEnd===636&&s.edition===edition&&s.clause===clause&&s.fileSha256===pins[sourcePath]&&s.spanSha256===sha(clauses[636]+'\n')&&s.lineWithLfSha256===sha(clauses[636]+'\n')&&s.contextStartLine===633&&s.contextEndLine===637&&s.context===context&&s.contextSha256===sha(context)&&context.includes(clause)&&s.url==='https://github.com/SylarLong/iztro/blob/2f00e2ab0c80b1632e55bc362f2ae26e121245cb/docs/zh_TW/learn/ancientBook-2.html'&&!s.originalEditionAuthenticated&&!s.rightsCleared,'TB complete source metadata');
  if(cohost) check(eq(c.condition,{op:'same_palace',target:'tai_bach',starIds:['thien_co',cohost]})&&eq(c.exclusion,{op:'unresolved',operand:'formation'}),'TB pair predicate');
  else check(eq(c.condition,{op:'and',items:[{op:'star_present',target:'tai_bach',starId:'thien_co'},{op:'unresolved',operand:'formation'}]})&&c.exclusion===null,'TB tail predicate');
  check(c.sourceTextComplete===true&&c.fullPredicateComplete===false&&c.researchPredicateReady===false&&eq(c.readiness,{sourceText:'COMPLETE_CLAUSE_AND_CONTEXT',completePredicate:false,implementation:'BLOCKED',publication:'WITHHELD',classification:'SOURCE_LOCATED_TEXT_COMPLETE_BLOCKED_PROPOSAL'})&&c.predicateReadiness==='BLOCKED'&&c.enabled===false&&c.publication==='WITHHELD','TB readiness');
  if(cohost)check(c.qualifications.length===1&&c.qualifications[0].peerId==='Z-TB-03'&&c.qualifications[0].sourceClause==='加羊陀火鈴空劫一生有成有敗'&&c.qualifications[0].relation==='UNRESOLVED_QUALIFICATION_OR_EXCLUSION','TB unresolved qualification'); else check(c.alternatives.every(a=>a.selected===false),'TB alternatives remain unselected');
 }
 return true;
}
const coveragePins={
 'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json':'8fdd5ee15684c4bf6843f7f2f203a994aa5fd34a6aa5e8519604bc2fdebf99bb',
 'docs/knowledge/research/v3-p3-ref001-interactions/research-index.json':'2fbabc570357359e599b0852006d432e283d04bc5d4912fc46144a05366e6cd6',
 'docs/knowledge/research/v3-p4-ref001-palace-dossiers/palace-dossiers.json':'5da4d9bce9fbdb674db267d50e80d63a21639f376688d524afc49a4e3d653731',
 'docs/knowledge/research/v3-p5-ref001-whole-chart/chart-synthesis.json':'ca546f241cb9bf5843590a46c803538000655c103d0f69535c6431dd606804dd',
 'backend/src/knowledge/semantics/interpretationV3/palaceDossiers.js':'3b95343865668fe406d70b9a3d05f792edcb18f62ea9eb794ed5f4e74cea0f4b',
 'backend/src/knowledge/stars/aiReleasePolicy.js':'17eb879f4e6855baa0533d51d1b4548e3e0228600effb880ef4404d8ab99a848',
 'docs/knowledge/releases/ai-reviewers.json':'daeab684ad7f7722517e54b3e980c82296b1b4872cc78c87d762b1fc5c485eef'};
const tallies=(rows,key)=>rows.reduce((o,r)=>(o[r[key]]=(o[r[key]]||0)+1,o),{});
const equalMap=(a,b)=>eq(Object.entries(a).sort(),Object.entries(b).sort());
export function validateCoverage(c){
 check(c.baseline==='7a0c115d47862c1fe2a228085624fec13f7583ad'&&c.evidenceClass==='ENGINE_CAST_RUNTIME_OBSERVATION_NOT_SOURCE_EXPECTATION'&&c.method==='NONE'&&c.publication==='WITHHELD','coverage provenance');
 check(eq(c.sourcePins,Object.entries(coveragePins).map(([path,sha256])=>({path,sha256}))),'coverage source pins');for(const [p,h] of Object.entries(coveragePins))check(digest(p)===h,'coverage baseline '+p);
 const observedPath='docs/knowledge/research/v3-p4-palace-meaning-coverage/engine-cast-observed.json'; check(digest(observedPath)==='ddb2c3481fc723ea7a12bbe51c58b928d1888891eb0ca2659eb94d78a0c6eaa4','engine observation pin'); const observed=JSON.parse(file(observedPath));
 const spec=JSON.parse(file(Object.keys(coveragePins)[0]));check(eq(c.historicalResearchCounts,spec.counts),'historical counts');
 check(c.units.length===119&&new Set(c.units.map(u=>u.unitId)).size===119,'119 crosswalk');
 for(const [i,u] of c.units.entries()){const b=spec.units[i];check(u.unitId===b.unitId&&u.palaceId===b.palace&&u.source===b.source&&u.historicalResearchExpected===b.expected.result&&eq(u.locator,b.locator)&&eq(u.researchBlockers,b.blockers||[])&&u.sourceRef.path===Object.keys(coveragePins)[0]&&u.sourceRef.pointer===`/units/${i}`,'unit crosswalk '+i);}
 check(c.palaces.length===12&&new Set(c.palaces.map(p=>p.palaceId)).size===12&&eq([...c.palaces.map(p=>p.palaceId)].sort(),Object.keys(spec.chart.palaces).sort()),'twelve palaces');
 for(const p of c.palaces){let obs=observed.palaces.find(x=>x.palaceId===p.palaceId);check(obs&&eq(p.actualStarIds,obs.actualStarIds),'observed full star roster '+p.palaceId);let units=c.units.filter(u=>u.palaceId===p.palaceId);check(p.branch===spec.chart.palaces[p.palaceId].branch&&p.registeredUnits===units.length&&eq(p.unitIds,units.map(u=>u.unitId))&&equalMap(p.results,tallies(units,'currentRuntimeResult')),'palace crosswalk '+p.palaceId);}
 for(const u of c.units){let obs=observed.units.find(x=>x.unitId===u.unitId);check(obs&&obs.palaceId===u.palaceId&&obs.result===u.currentRuntimeResult&&obs.disposition===u.disposition,'observed unit '+u.unitId);}
 const r=c.currentRuntimeCounts;check(r.exactClauses===c.units.filter(u=>u.sourceStatementStatus==='INHERITED_EXACT_CLAUSE').length&&r.registeredUnits===c.units.length&&equalMap(r.results,tallies(c.units,'currentRuntimeResult'))&&equalMap(r.dispositions,tallies(c.units,'disposition'))&&r.executableButInapplicable===c.units.filter(u=>u.executableButInapplicable).length&&r.exactClauseAndNoUnresolvedOperands===c.units.filter(u=>u.exactClauseAndNoUnresolvedOperands).length,'current derived counts');
 return true;
}
export function validateNegativeControls(controls,rows){
 const expected=[['Z-HD-01','Z-HD02','huynh_de',['tham_lang','liem_trinh']],['Z-HD-02','Z-TB01','huynh_de',['cu_mon','thien_co']],['Z-TB-01','Z-HD02','tai_bach',['thien_co','cu_mon']],['Z-TB-02','Z-TB01','tai_bach',['thien_co','thien_luong']]];
 check(controls.length===expected.length,'negative control count');
 for(const [i,[candidateId,fixtureId,palace,stars]] of expected.entries()){
  const c=controls[i];check(eq(c,{candidateId,fixtureId,palace,stars,expectedCore:'NO_MATCH',expectationClass:'SOURCE_RULE_DERIVED',placementClass:'HAND_DERIVED',scope:'CORE_GEOMETRY_ONLY'}),'negative source expectation');
  const w=rows.find(x=>x.id===fixtureId);check(w&&stars.some(star=>w.main[star]!==w.palaces[palace]),'actual negative geometry');
 }
 return true;
}
export function deriveSummary(hd,tb,w){return {schema:'b3.sprint-z.research-summary/1',method:'NONE',sourceTextComplete:hd.candidates.length+tb.candidates.length,predicateReady:hd.candidates.filter(c=>c.readiness.researchPredicateReady).length+tb.candidates.filter(c=>c.predicateReadiness==='READY').length,blocked:tb.candidates.filter(c=>c.predicateReadiness==='BLOCKED').length,independentCorePlacementWitnesses:w.map(({id,solar,hourIndex})=>({id,solar,hourIndex})),engineGoldens:0,scope:'RESEARCH_ONLY'};}
export function validate(){
 for(const [p,hash] of Object.entries(pins))check(digest(p)===hash,`pinned input changed: ${p}`);
 const lines=file('docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt').toString().split('\n');for(const [n,s] of Object.entries(clauses))check(lines[Number(n)-1]===s,`source literal J2:${n}`);
 validateCoverage(JSON.parse(readFileSync(new URL('coverage.authored.json',here)))); const witnesses=JSON.parse(readFileSync(new URL('witnesses.authored.json',here))); validateWitnesses(witnesses); validateNegativeControls(JSON.parse(readFileSync(new URL('negative-controls.authored.json',here))),witnesses); validateContracts(JSON.parse(readFileSync(new URL('huynh-de.authored.json',here))),JSON.parse(readFileSync(new URL('tai-bach.authored.json',here))));return true;
}
if(process.argv[1]&&new URL(`file://${process.argv[1]}`).href===import.meta.url){validate();console.log('Witness and source pins PASS');}
