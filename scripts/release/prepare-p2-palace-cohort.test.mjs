// Source-grounded engineering fixtures only: no registered editorial review, production approval or new placement oracle.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {preparePalaceCohort,preparationSummary,currentCoverage,coverageFromArtifact,cohortEvaluator,proposedBundle,writeDraftBundles,ROOT,PREPARATION_DIR,IDS} from './prepare-p2-palace-cohort.mjs';
import {digestOf,V3_UNIT_IDS,validPublicContent,tokenOf} from '../../backend/src/knowledge/v3Release/v3Content.js';
import {buildV3Bundle} from './prepare-ai-review.mjs';
import {createV3Interpreter,defaultV3Release} from '../../backend/src/knowledge/v3Release/v3Runtime.js';
import {prepareV3Chart,inspectV3Chart} from '../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import {castLocalChart,LOCAL_PROFILE} from '../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import {hourBranchIndex} from '../../backend/src/engine/hourBranch.js';
import {listCatalogStars} from '../../backend/src/engine/starCatalog.js';
const dataPath=PREPARATION_DIR+'/candidates.authored.json';
const authored=JSON.parse(fs.readFileSync(path.join(ROOT,dataPath),'utf8'));
const source=JSON.parse(fs.readFileSync(path.join(ROOT,authored.unitsRef.path),'utf8'));
const records=preparePalaceCohort().records;
const fixtures=JSON.parse(fs.readFileSync(path.join(ROOT,PREPARATION_DIR,'witnesses.authored.json'),'utf8'));
const evaluate=cohortEvaluator();
const cells=records.map(r=>({starId:r.publicContent.starId,palaceId:r.publicContent.palace}));
const cellOf=star=>cells.find(c=>c.starId===star);
const rowOf=(result,id)=>result.cells.flatMap(c=>c.units).find(u=>u.unitId===id)?.applicability;
function tempRoot(t){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'p2-palace-prep-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 for(const p of new Set([dataPath,authored.unitsRef.path,'docs/knowledge/research/contextual-stars-v2/SPECS.json',...authored.sources.map(s=>s.path)])){
  const dest=path.join(dir,p);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(ROOT,p),dest);
 }
 return dir;
}
function changeCandidate(dir,change){const p=path.join(dir,dataPath),data=JSON.parse(fs.readFileSync(p,'utf8'));change(data);fs.writeFileSync(p,JSON.stringify(data));}

test('prepared definitions preserve frozen identity/AST/alternatives/polarity; soft research signals never become live peers',()=>{
 assert.deepEqual(records.map(r=>r.definition.unitId),IDS);
 for(const record of records){const raw=source.units.find(u=>u.unitId===record.definition.unitId),d=record.definition;
  for(const key of ['condition','exclusion','conventions','alternatives'])assert.deepEqual(d[key],raw[key]);
  assert.equal(d.clause,raw.clause);assert.equal(d.attributes.valence,raw.valence);assert.equal(d.lineage.unit.nodes.length,raw.nodes.length);
  assert.deepEqual(d.lineage.relations,[]);assert.equal(validPublicContent(record.publicContent,d.unitId),V3_UNIT_IDS.includes(d.unitId),'exact registered identity, never a grant');
  const b=proposedBundle(record);assert.equal(b.currentEvaluation.registered,V3_UNIT_IDS.includes(d.unitId));assert.equal(b.currentEvaluation.releasePermission,'NONE');assert.equal(b.reportTemplate.reviewedDigest,record.contentDigest);
  assert.equal(b.rubric.dimensions.length,7);assert.match(b.reportTemplate.decision,/actual/);if(!V3_UNIT_IDS.includes(d.unitId))assert.throws(()=>buildV3Bundle(record.starId),/not intact/);else assert.equal(buildV3Bundle(record.starId).starId,record.starId);
 }
 assert.deepEqual(records[0].definition.lineage.cellDisputes,[]);
 assert.equal(records[1].definition.lineage.cellDisputes[0].id,'CSI-D-061');assert.match(records[1].definition.lineage.cellDisputes[0].proposedHandling,/never contradicts/);
 assert.deepEqual(preparePalaceCohort().records,records);
});

test('source and identity tampering, missing source, private prose and stale sentence mappings fail closed',t=>{
 const cases=[
  d=>d.candidates[0].anchors.cohostStarIds=['thai_am'],
  d=>d.candidates[1].unitId=d.candidates[0].unitId,
  d=>d.unitsRef.sha256='0'.repeat(64),
  d=>d.sources[0].sha256='0'.repeat(64),
  d=>d.sources[0].path='../../etc/passwd',
  d=>d.candidates[0].editorial.paragraphs=['changed text without new mapping'],
  d=>d.candidates[0].editorial.detailVi='P2:private:unit:1',
 ];
 for(const mutate of cases){const dir=tempRoot(t);changeCandidate(dir,mutate);assert.throws(()=>preparePalaceCohort(dir));}
 const dir=tempRoot(t);fs.rmSync(path.join(dir,authored.sources[0].path));assert.throws(()=>preparePalaceCohort(dir));
 const frozen=tempRoot(t),p=path.join(frozen,authored.unitsRef.path);const packet=JSON.parse(fs.readFileSync(p));packet.units.find(u=>u.unitId===IDS[0]).condition=null;fs.writeFileSync(p,JSON.stringify(packet));assert.throws(()=>preparePalaceCohort(frozen));
});

test('an intentional editorial change produces a new digest and does not acquire canonical permission',t=>{
 const dir=tempRoot(t);changeCandidate(dir,d=>{const c=d.candidates[0];c.editorial.paragraphs[0]+=' Không xác định một tuổi cụ thể.';c.sentenceMap.find(s=>s.field==='paragraphs').sha256=digestOf(c.editorial.paragraphs);});
 const next=preparePalaceCohort(dir).records[0];assert.notEqual(next.contentDigest,records[0].contentDigest);assert.equal(next.sourceRevision,records[0].sourceRevision);assert.notEqual(next.editorialVersion,records[0].editorialVersion);assert.equal(proposedBundle(next).currentEvaluation.releasePermission,'NONE');
});

for(const f of fixtures.cases)test(`real engine/source-fact witness ${f.id} (${f.evidenceClass})`,()=>{
 const cell=cellOf(f.starId),r=records.find(r=>r.publicContent.starId===f.starId),{cast,result}=evaluate(f.input,[cell]);
 assert.equal(cast.calendar.certainty,'COMPUTED');const p=cast.normalizedChart.palaces.find(p=>p.functionId===cell.palaceId),opposite=cast.normalizedChart.palaces.find(p=>p.branchId===f.facts.oppositeBranchId);
 assert.equal(p.branchId,f.facts.branchId);assert.deepEqual(p.stars.map(s=>s.starId),f.facts.stars);assert.deepEqual(opposite.stars.map(s=>s.starId),f.facts.oppositeStars);
 const actual=rowOf(result,r.definition.unitId);assert.equal(actual.result,f.expected);
 if(f.kind==='positive'){assert.deepEqual(actual.conventions,[]);assert.equal(actual.intrinsicResult,'APPLIES');}
 if(f.kind==='convention')assert.ok(actual.conventions.includes('EX-1'));
 if(f.kind==='unknown'){assert.ok(actual.conventions.includes('B3-ADJ-v1-016'));assert.ok(actual.alternativeChecks.some(a=>a.results.includes('UNRESOLVED')));}
});

test('calendar uncertainty, malformed chart and unsupported profile never create a public-ready result',()=>{
 const input={name:'',day:20,month:7,year:1967,hour:0,gender:1};const out=evaluate(input,cells);assert.equal(out.cast.calendar.certainty,'BOUNDARY_UNCERTAIN');assert.equal(out.result.state,'not_evaluable');
 const cast=castLocalChart(fixtures.cases[0].input),bad=prepareV3Chart(cast.normalizedChart,{...LOCAL_PROFILE,engineVersion:'forged-engine',hourBranch:hourBranchIndex(0)});assert.equal(bad.valid,false);assert.equal(inspectV3Chart({kind:'forged'}),null);
 assert.throws(()=>evaluate({name:'',day:35,month:2,year:1960,hour:0,gender:1},cells));
});

test('draft export is repeatable/private, refuses symlinks and differing content, and writes no canonical report',t=>{
 const dir=tempRoot(t),output=writeDraftBundles(dir,records);assert.equal(writeDraftBundles(dir,records),output);
 const files=fs.readdirSync(output);assert.equal(files.length,records.length);for(const f of files){const stat=fs.statSync(path.join(output,f));assert.ok(stat.isFile());if(process.platform!=='win32')assert.equal(stat.mode&0o777,0o600);else assert.equal(stat.mode&0o222,0o222);}
 fs.writeFileSync(path.join(output,files[0]),'tamper');assert.throws(()=>writeDraftBundles(dir,records),/BUNDLE_DRIFT/);
 const other=tempRoot(t),outside=fs.mkdtempSync(path.join(os.tmpdir(),'p2-palace-outside-'));t.after(()=>fs.rmSync(outside,{recursive:true,force:true}));fs.mkdirSync(path.join(other,'.b3'));fs.symlinkSync(outside,path.join(other,'.b3','ai-review-preparation'),process.platform==='win32'?'junction':'dir');assert.throws(()=>writeDraftBundles(other,records),/unsafe/);
});

test('canonical permission and coverage remain separate from preparation and private matches',()=>{
 const coverage=currentCoverage(),canonical=JSON.parse(fs.readFileSync(path.join(ROOT,'backend/src/knowledge/v3Release/v3-release.v1.json'))),released=canonical.candidates.filter(c=>c.publication==='released');assert.equal(coverage.releasedCells,new Set(released.filter(r=>listCatalogStars().some(s=>s.starId===r.publicContent.starId&&s.category==='chinh_tinh')).map(r=>r.publicContent.starId+':'+r.publicContent.palace)).size);assert.equal(coverage.releasedRecords,released.length);assert.equal(coverage.registeredRecords,canonical.candidates.length);
 assert.deepEqual(preparationSummary().baselineCoverage,coverage);assert.equal(preparationSummary().releaseDecisionsWritten,0);
 for(const r of records){const positive=fixtures.cases.find(f=>f.starId===r.publicContent.starId&&f.kind==='positive');const out=defaultV3Release.interpret(positive.input,{starId:r.publicContent.starId,palaceId:r.publicContent.palace});const allowed=released.filter(c=>c.publicContent.starId===r.publicContent.starId&&c.publicContent.palace===r.publicContent.palace);if(!allowed.length){assert.equal(out.availability,'no_applicable');assert.deepEqual(out.interpretations,[]);}else {assert.equal(out.availability,'released');assert.ok(out.interpretations.length>0);for(const item of out.interpretations)assert.ok(allowed.some(c=>JSON.stringify(Object.fromEntries(Object.keys(c.publicContent).map(k=>[k,item[k]])))===JSON.stringify(c.publicContent)));}}
 // Even a synthetic authorized unknown token cannot use the canonical published executor's bounded dispatch.
 const artifact=JSON.parse(fs.readFileSync(path.join(ROOT,'backend/src/knowledge/v3Release/v3-release.v1.json'))),seed=artifact.candidates.find(c=>c.publication==='released');
 const runtime=createV3Interpreter([{...seed,candidateId:tokenOf('P2:liem_trinh:phuc_duc:99999'),contentDigest:records[0].contentDigest,publicContent:records[0].publicContent}]);
 const r=records[0],positive=fixtures.cases.find(f=>f.starId===r.publicContent.starId&&f.kind==='positive');assert.equal(runtime.interpret(positive.input,{starId:r.publicContent.starId,palaceId:r.publicContent.palace}).availability,'not_evaluable');
});


// Deliberately synthetic projection inputs, not canonical records, reviews or approvals.
const syntheticReleased=(candidateId,starId,palace)=>({candidateId,publication:'released',publicContent:{starId,palace}});
const syntheticSnapshot=(cells,units)=>({cells:168,byState:{RELEASED:cells},units:{released:units}});
test('SYNTHETIC coverage separates same-cell major records from supporting releases and preserves global counts',()=>{
 const artifact={candidates:[
  syntheticReleased('SYNTHETIC-major-a','vu_khuc','thien_di'),
  syntheticReleased('SYNTHETIC-major-b','vu_khuc','thien_di'),
  syntheticReleased('SYNTHETIC-supporting','giai_than','dien_trach'),
  {candidateId:'SYNTHETIC-held-major',publication:'withheld'},
  {candidateId:'SYNTHETIC-held-supporting',publication:'withheld'}
 ]};
 const actual=coverageFromArtifact(artifact,syntheticSnapshot(1,2));
 assert.equal(actual.totalCells,168);assert.equal(actual.releasedCells,1);
 assert.equal(actual.registeredRecords,5);assert.equal(actual.releasedRecords,3);
 assert.equal(actual.ledgerSnapshot.matchesCurrentRelease,true,'major ledger compares two major units, not three global releases');
 assert.equal(coverageFromArtifact(artifact,syntheticSnapshot(1,3)).ledgerSnapshot.matchesCurrentRelease,false,'global release count cannot stand in for major units');
 assert.equal(coverageFromArtifact(artifact,syntheticSnapshot(2,2)).ledgerSnapshot.matchesCurrentRelease,false,'supporting cell cannot satisfy a missing major cell');
});


test('SYNTHETIC coverage handles empty, withheld, supporting-only and distinct-major cells without borrowing cohost or token identity',()=>{
 const major=(id,star,palace)=>syntheticReleased('SYNTHETIC-'+id,star,palace);
 const cases=[
  {name:'empty',candidates:[],cells:0,majorUnits:0,released:0},
  {name:'withheld has no public anchors',candidates:[{candidateId:'SYNTHETIC-held',publication:'withheld'}],cells:0,majorUnits:0,released:0},
  {name:'supporting only',candidates:[major('giai','giai_than','dien_trach'),major('khong','thien_khong','menh')],cells:0,majorUnits:0,released:2},
  {name:'two major subjects at one palace',candidates:[major('vu-khuc','vu_khuc','menh'),major('cu-mon','cu_mon','menh')],cells:2,majorUnits:2,released:2},
  {name:'one major subject at two palaces',candidates:[major('vu-menh','vu_khuc','menh'),major('vu-thien-di','vu_khuc','thien_di')],cells:2,majorUnits:2,released:2},
  {name:'supporting primary cannot borrow major cohost or token',candidates:[{...major('P2:vu_khuc:menh:1','giai_than','menh'),publicContent:{starId:'giai_than',palace:'menh',cohostStarIds:['vu_khuc']}}],cells:0,majorUnits:0,released:1}
 ];
 for(const {name,candidates,cells,majorUnits,released}of cases){
  const result=coverageFromArtifact({candidates},syntheticSnapshot(cells,majorUnits));
  assert.equal(result.releasedCells,cells,name);assert.equal(result.totalCells,168,name);
  assert.equal(result.registeredRecords,candidates.length,name);assert.equal(result.releasedRecords,released,name);
  assert.equal(result.ledgerSnapshot.matchesCurrentRelease,true,name);
 }
});

test('SYNTHETIC coverage rejects unknown or missing released anchors instead of counting malformed cells',()=>{
 for(const publicContent of [undefined,{starId:'not_a_catalog_star',palace:'menh'},
  {starId:'vu_khuc',palace:'than'},{starId:'vu_khuc',palace:'dan'},
  {starId:'giai_than',palace:'unknown'},{starId:'vu_khuc'}]){
  assert.throws(()=>coverageFromArtifact({candidates:[{candidateId:'SYNTHETIC-invalid',publication:'released',publicContent}]},syntheticSnapshot(0,0)),/P2_COHORT_INVALID_RELEASE_ANCHOR/);
 }
});
