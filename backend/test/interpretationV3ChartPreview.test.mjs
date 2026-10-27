// Real authenticated server/P5/DTO contracts; source-comparative content hashes, synthetic wire attacks. Not full F01.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import {loadNatalRelationCorpus} from '../src/knowledge/semantics/interpretationV3/natalRelationCorpus.js';
import {natalDigest} from '../src/knowledge/semantics/interpretationV3/natalRelationUnit.js';
import {natalCoveredGap} from '../src/knowledge/semantics/interpretationV3/wholeChartDossier.js';
import {NATAL_UNIT_FINGERPRINTS,NATAL_CUC_GAP_FINGERPRINT} from '../../frontend/src/preview/natalRegistry.js';
import {startLocalPreview} from '../src/knowledge/semantics/interpretationV3/preview/transport.js';
import {castLocalChart,chartDigest,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import {adaptChartPreview,P5_PREPARATION_METADATA_SHA256,P5_CROSS_REFERENCE_SHA256} from '../../frontend/src/tuvi/v3ChartPreview.js';
import {loadP2ExecutionCorpus} from '../src/knowledge/semantics/interpretationV3/p2Corpus.js';
import {P5_UNIT_BINDINGS} from '../../frontend/src/preview/p5Registry.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const input={day:10,month:3,year:1993,hour:12,gender:1};
const canonical=v=>v&&typeof v==='object'?Array.isArray(v)?v.map(canonical):Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
const plain=v=>JSON.parse(JSON.stringify(v));
// Reproducible metadata pins from validated preparation and frozen P4 source references, never applicability results.
test('private P5 presentation pins preserve preparation identities and complete source reference graph',()=>{
 const corpus=loadP2ExecutionCorpus(root),registry=corpus.legacy.inputs.documents.relations,metadata={};
 for(const raw of corpus.packet.units){
  const row=corpus.entries.find(e=>e.id===raw.unitId)??corpus.authored.find(e=>e.id===raw.unitId);
  const cells=row.unit?.anchors.stars.map(star=>`${star.starId}:${raw.palace}`)??[];
  metadata[raw.unitId]={disposition:row.disposition,
   peers:row.handle?registry.relations.flatMap((r,i)=>[r.left,r.right].includes(raw.unitId)?[[r.id??`REL-${String(i+1).padStart(4,'0')}`,r.left===raw.unitId?r.right:r.left]]:[]):[],
   cellDisputeRefs:row.handle?registry.cellDisputes.filter(d=>d.cells.some(cell=>cells.includes(cell))).map(d=>d.id):[]};
 }
 const sha=v=>createHash('sha256').update(JSON.stringify(canonical(v))).digest('hex');
 assert.equal(sha(metadata),P5_PREPARATION_METADATA_SHA256);
 const packet=JSON.parse(readFileSync(new URL('../../docs/knowledge/research/v3-p4-ref001-palace-dossiers/palace-dossiers.json',import.meta.url)));
 const graph=[];
 for(const dossier of packet.dossiers){
  const groups=new Map();
  for(const ref of dossier.crossRefs)for(const id of ref.citedUnits){
   const key=`${ref.palaceId}:${ref.relation}:${id}`;
   if(!groups.has(key))groups.set(key,{fromPalaceId:dossier.palaceId,palaceId:ref.palaceId,relation:ref.relation,citedUnits:[id],purpose:'SOURCE_OPERAND_ZONE_ONLY_NO_ADDED_INTERPRETATION',nodes:[]});
   const group=groups.get(key);if(!group.nodes.some(n=>JSON.stringify(n)===JSON.stringify(ref.nodeRef)))group.nodes.push(ref.nodeRef);
  }
  graph.push(...groups.values());
 }
 const order=(a,b)=>{const x=JSON.stringify(canonical(a)),y=JSON.stringify(canonical(b));return x<y?-1:x>y?1:0;};
 for(const group of graph)group.nodes.sort(order);
 assert.equal(graph.length,48);assert.equal(sha(graph.sort(order)),P5_CROSS_REFERENCE_SHA256);
});

test('natal presentation pins bind exact prepared source metadata, not expected applicability',()=>{
 const corpus=loadNatalRelationCorpus(root);
 for(const e of corpus.entries){const {originalProposal,...provenance}=e.unit.provenance;assert.equal(natalDigest({...e.unit,provenance}),NATAL_UNIT_FINGERPRINTS[e.id]);}
 const spec=JSON.parse(readFileSync(new URL('../../docs/knowledge/research/v3-p5-ref001-whole-chart/chart-synthesis.json',import.meta.url)));
 assert.equal(natalDigest(natalCoveredGap(spec.gaps.find(g=>g.gapId==='P5-G-CUC'))),NATAL_CUC_GAP_FINGERPRINT);
});

test('private P5 HTTP:119 lossless clauses/predicates, exact citations, all12 palaces, blockers, schema attacks and real F02 separation',async()=>{
 const service=await startLocalPreview(root),selection={kind:'chart',chartId:'real-p5-ref001'};
 const request=(birth=input,selected=selection)=>({selection:selected,input:birth,profile:{...LOCAL_PROFILE},chartDigest:chartDigest(castLocalChart(birth).normalizedChart)});
 const post=(body,headers={})=>fetch(service.url,{method:'POST',headers:{authorization:`Bearer ${service.token}`,'content-type':'application/json',...headers},body:JSON.stringify(body)});
 try{
  const response=await post(request());assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');
  const wire=await response.json();assert.ok(Buffer.byteLength(JSON.stringify(wire))<=256*1024);
  const model=await adaptChartPreview(wire,selection);assert.equal(model.state,'ready');
  assert.equal(model.natalRelations.unitIds.length,5);assert.equal(model.natalRelations.units['H-MC-03'].applicability.result,'APPLIES');
  assert.equal(model.natalRelations.units['H-HOUR-02'].applicability.result,'APPLIES');assert.equal(model.palaces.length,12);assert.equal(Object.keys(model.units).length,119);
  const packet=JSON.parse(readFileSync(new URL('../../docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json',import.meta.url)));
  for(const raw of packet.units){
   const unit=model.units[raw.unitId],statement=Object.fromEntries(['clause','gloss','valence','domains','kinRole','timing','notes'].filter(k=>Object.hasOwn(raw,k)).map(k=>[k,raw[k]]));
   assert.deepEqual(plain(unit.statement),statement);assert.deepEqual(plain(unit.condition),raw.condition);assert.deepEqual(plain(unit.exclusion),raw.exclusion);
   assert.equal(P5_UNIT_BINDINGS[raw.unitId].contentSha256,createHash('sha256').update(JSON.stringify(canonical({statement,condition:raw.condition,exclusion:raw.exclusion}))).digest('hex'));
  }
  assert.equal(Object.values(model.units).filter(u=>u.disposition.startsWith('BLOCKED_')).length,26);
  assert.equal(model.units['CSI-v1-tu_vi-phu_the-05'].result,'CONTESTED');assert.equal(model.units['CSI-v1-tu_vi-phu_the-06'].result,'CONTESTED');
  for(const change of [n=>delete n.units['H-MC-01'],n=>n.units['H-MC-03'].unit.statement.original='fabricated',
   n=>n.units['H-MC-03'].unit.condition.origin='PROJECT_CONVENTION',n=>n.units['H-MC-03'].unit.binding.sourceRefs=[],
   n=>n.units['H-HOUR-01'].unit.binding.sourceRefs[0]=999,n=>n.sources[0].lfSha256='0'.repeat(64),
   n=>n.units['H-MC-03'].unit.binding.sourceProfile='QING_QUANSHU',n=>n.facts.values.BIRTH_YEAR_NAP_AM_ELEMENT='WOOD',
   // I3-R001: synthetic duplicated-operand attacks on the actual compressed server wire.
   n=>n.facts.provenance.operands.yearStemIndex=0,n=>n.facts.provenance.operands.yearBranchId=11,
   n=>n.facts.provenance.operands.yearStemIndex=null,n=>n.facts.provenance.operands.yearBranchId=null,
   n=>delete n.facts.provenance.operands.yearStemIndex,n=>delete n.facts.provenance.operands.yearBranchId,
   n=>n.units['H-HOUR-02'].calculationRevision='stale',n=>n.facts.provenance.calculationRevision='stale',
   n=>n.units['H-MC-01'].applicability.result='APPLIES',n=>n.units['H-MC-03'].applicability.result='CONTESTED',
   n=>n.units['H-HOUR-02'].applicability.determiningNodes[0].originRef.path='$.item',
   n=>n.units['H-MC-03'].unit.status.editorialRelease='RELEASED',n=>n.missingMeanings=[]]){
   const bad=plain(wire),n=JSON.parse(gunzipSync(Buffer.from(bad.natalRelations.data,'base64')));change(n);
   const text=JSON.stringify(n);bad.natalRelations.data=gzipSync(text).toString('base64');bad.natalRelations.uncompressedBytes=Buffer.byteLength(text);
   assert.equal((await adaptChartPreview(bad,selection)).state,'invalid_response');
  }
  const id=Object.keys(wire.units)[0],relationId=Object.keys(wire.relations)[0];
  const provenanceBefore=plain(P5_UNIT_BINDINGS[id].provenance);
  assert.notStrictEqual(model.units[id].provenance,P5_UNIT_BINDINGS[id].provenance);
  model.units[id].provenance.nodes.path='consumer-only-mutation';
  assert.deepEqual(P5_UNIT_BINDINGS[id].provenance,provenanceBefore,'returned data cannot poison static trust bindings');
  const freshModel=await adaptChartPreview(wire,selection);assert.equal(freshModel.state,'ready');
  assert.deepEqual(plain(freshModel.units[id].provenance),provenanceBefore);

  const attacks=[d=>{d.method='WEIGHTED';},d=>{d.score=null;},d=>{d.units['P5-C-HOUR-PARITY']=d.units[id];delete d.units[id];},
   d=>{d.sources[d.units[id].sourceIndex].lfSha256='0'.repeat(64);},d=>{d.units[id].provenance={nodes:{path:'fake'}};},d=>{d.facts[0].provenance.profileRef='fake';},
   d=>{d.relations[relationId].scope='fabricated';},d=>{d.units[id].result=99;},d=>{d.sections[0].citedUnits.push(d.sections[0].citedUnits[0]);},
   d=>{d.statuses[0].rights='CLEARED';},d=>{d.formations['P3-F-TA-REGISTRY'].applicability.result='APPLIES';},
   d=>{d.palaces.find(p=>p.palaceId==='huynh_de').vcd.borrowedMainStarIds=['tu_vi'];},
   d=>{const ref=d.units[id].conditionRef;d.predicateNodes[ref]={fields:{op:'always'}};},
   d=>{const ref=d.units[id].conditionRef;d.predicateNodes[ref]={fields:{op:'and'},items:[ref]};},
   d=>{let ref=d.predicateNodes.push({fields:{op:'star_present',target:'menh',starId:'tu_vi'}})-1;for(let n=0;n<40;n++)ref=d.predicateNodes.push({fields:{op:'and'},items:[ref,ref]})-1;d.units[id].conditionRef=ref;},
   d=>{d.units[id].statement.gloss='fabricated whole-chart prediction';},
   d=>{d.facts.find(f=>f.factId==='menhElement').value.sourceAuthentication='CLEARED';},
   d=>{d.facts[0].meaningStatus='RIGHTS_CLEARED';},
   d=>{d.facts.find(f=>f.factId==='mainStarBrightness').operandHold='APPROVED';},
   d=>{d.candidates[0].rights='CLEARED';},d=>{d.gaps[0].conclusion='SYNTHETIC_CERTAIN_VERDICT';},
   d=>{d.facts.find(f=>f.factId==='chuMenh').provenance.operands.conclusion='SYNTHETIC_CERTAIN_VERDICT';},
   d=>{d.facts.find(f=>f.factId==='mainStarBrightness').value[0].sourceAuthentication='CLEARED';},
   d=>{d.facts.find(f=>f.factId==='tuHoaTable').value.carriers[0].rights='CLEARED';},
   d=>{d.researchSources[0].rights='CLEARED';},d=>{d.candidates[0].condition.approved=true;},
   d=>{d.gaps.find(g=>g.id?.startsWith('UNIT_GAP:')).conclusion='SYNTHETIC_CERTAIN_VERDICT';},
   d=>{Object.values(d.units).find(u=>u.reasons.length).reasons[0].rights='CLEARED';},
   d=>{Object.values(d.units).flatMap(u=>u.reasons).find(r=>r.dependency).dependency.sourceAuthentication='CLEARED';},
   d=>{Object.values(d.units).flatMap(u=>u.reasons).find(r=>r.dependency).dependency.originalOperand.rights='CLEARED';},
   d=>{d.formations['P3-F-TA-REGISTRY'].geometry.sourceAuthentication='CLEARED';},
   d=>{d.formations['P3-F-TA-REGISTRY'].geometry.status='APPROVED';},
   d=>{d.formations['P3-F-TA-REGISTRY'].applicability.rights='CLEARED';},
   d=>{d.formations['P3-F-TA-REGISTRY'].applicability.condition='APPROVED';},
   d=>{d.formations['P3-F-TA-REGISTRY'].legacyRecognition.profile='tan-bien';},
   d=>{d.formations['P3-F-TA-REGISTRY'].legacyRecognition.result='APPROVED';},
   d=>{d.formations['P3-F-TA-REGISTRY'].legacyRecognition.rights='CLEARED';},
   d=>{d.crossRefs[0].rights='CLEARED';},d=>{d.relationNodes[0].sourceAuthentication='CLEARED';},
   d=>{d.crossRefs[0].purpose='AUTHORIZED_PREDICTION';},d=>{d.crossRefs[0].relation='fabricated';},
   d=>{d.crossRefs[0].nodeRefs=[];},d=>{d.crossRefs.pop();},d=>{d.crossRefs[0].palaceId=d.crossRefs[0].fromPalaceId;},
   d=>{d.relationNodes.push({side:'condition',path:'$',op:'tam_hop'});},
   d=>{d.relationEvidence.push({rights:'CLEARED'});},
   d=>{Object.values(d.units).find(u=>u.peers.length).peers=[];},
   d=>{Object.values(d.units).find(u=>u.peers.length).peers[0][1]=id;},
   d=>{Object.values(d.units).find(u=>u.cellDisputeRefs.length).cellDisputeRefs=[];},
   d=>{const u=Object.values(d.units).find(u=>u.cellDisputeRefs.length);u.cellDisputeRefs=[Object.keys(d.disputes).find(ref=>!u.cellDisputeRefs.includes(ref))];},
   d=>{const values=Object.values(d.units),a=values.find(u=>d.dispositionTypes[u.disposition]==='BLOCKED_SOURCE'),b=values.find(u=>d.dispositionTypes[u.disposition]==='BLOCKED_MIGRATION');[a.disposition,b.disposition]=[b.disposition,a.disposition];},
   d=>{const values=Object.values(d.units),a=values.find(u=>d.dispositionTypes[u.disposition]==='EXECUTABLE'),b=values.find(u=>d.dispositionTypes[u.disposition]==='EXECUTABLE_WITH_UNRESOLVED_OPERANDS');[a.disposition,b.disposition]=[b.disposition,a.disposition];}];
  for(let i=0;i<attacks.length;i++){const bad=structuredClone(wire);attacks[i](bad);assert.equal((await adaptChartPreview(bad,selection)).state,'invalid_response',`wire mutation${i}`);}
  assert.equal((await adaptChartPreview(wire,{...selection,chartId:'other-chart'})).state,'invalid_response');
  const secondBirth={...input,hour:2},secondSelection={kind:'chart',chartId:'real-f02-f03'};
  const secondResponse=await post(request(secondBirth,secondSelection));assert.equal(secondResponse.status,200);
  const second=await adaptChartPreview(await secondResponse.json(),secondSelection);assert.equal(second.state,'ready');
  assert.notEqual(second.calculationRevision,model.calculationRevision);assert.equal(second.facts.find(f=>f.factId==='menhThanColocation').value,false);
  assert.equal(second.facts.find(f=>f.factId==='bodyPalace').value.palaceId,'phuc_duc');assert.equal(second.chartRef.hourBranch,2);
  for(const mutate of [r=>{r.boxes=[];},r=>{r.chartDigest='0'.repeat(64);},r=>{r.selection.palaceId='menh';},r=>{r.profile.chuMenhBy='menhChi';},r=>{r.selection.kind='unknown';}]){
   const bad=request();mutate(bad);assert.equal((await post(bad)).status,400);
  }
  assert.equal((await post(request(),{authorization:''})).status,403);assert.equal((await post(request(),{origin:'https://attacker.test'})).status,403);
 }finally{await service.close();}
});
