// Private engineering evidence; never a registered publication review.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {ROOT,TRAVEL_COHORT,preparePalaceCohort,verifyTravelCohort,writeDraftBundles,proposedBundle} from './prepare-p2-palace-cohort.mjs';
import {V3_UNIT_IDS,tokenOf} from '../../backend/src/knowledge/v3Release/v3Content.js';
import {V3_COMMITTED_RELEASED_DIGESTS} from '../../backend/test/fixtures/v3CommittedRelease.mjs';
const dir='docs/engineering/release-preparation/'+TRAVEL_COHORT;
const authored=JSON.parse(fs.readFileSync(path.join(ROOT,dir,'candidates.authored.json')));
const records=preparePalaceCohort(ROOT,TRAVEL_COHORT).records;
function copied(t){const root=fs.mkdtempSync(path.join(os.tmpdir(),'p2-travel-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 for(const p of new Set([dir+'/candidates.authored.json',authored.unitsRef.path,'docs/knowledge/research/contextual-stars-v2/SPECS.json',...authored.sources.map(s=>s.path)])){const target=path.join(root,p);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(path.join(ROOT,p),target);}return root;}
test('bounded preparation preserves original source AST, polarity, identity and no publication grant',()=>{
 const source=JSON.parse(fs.readFileSync(path.join(ROOT,authored.unitsRef.path)));
 assert.deepEqual(records.map(r=>r.definition.unitId),['P2:that_sat:thien_di:2','P2:that_sat:thien_di:5']);
 for(const r of records){const u=source.units.find(u=>u.unitId===r.definition.unitId);for(const k of ['condition','exclusion','alternatives','conventions'])assert.deepEqual(r.definition[k],u[k]);assert.equal(r.definition.attributes.valence,'FAVOURABLE');assert.equal(V3_UNIT_IDS.includes(u.unitId),u.unitId==='P2:that_sat:thien_di:5');assert.equal(proposedBundle(r).currentEvaluation.releasePermission,'NONE');}
 assert.throws(()=>preparePalaceCohort(ROOT,'../../arbitrary'));
 assert.deepEqual(preparePalaceCohort().records.map(r=>r.contentDigest),['9512372165d9ac8985fe969dc60467e33ceec3cf0048af1a7267b815c8b284dc','4103cbdeef4af8ba5065183fda98912a36c05e3f1889f784574494cec321a1a5']);
});
test('wrong pins, identities, source AST and unmapped text are rejected',t=>{
 for(const mutate of [d=>d.unitsRef.sha256='0'.repeat(64),d=>d.sources[0].sha256='0'.repeat(64),d=>{const a=d.sources.find(s=>s.id==='J2-691'),b=d.sources.find(s=>s.id==='J2-688');Object.assign(a,b,{id:a.id});},d=>d.candidates[0].unitId=d.candidates[1].unitId,d=>d.candidates[0].editorial.paragraphs[0]+=' changed']){const root=copied(t),p=path.join(root,dir,'candidates.authored.json'),data=JSON.parse(fs.readFileSync(p));mutate(data);fs.writeFileSync(p,JSON.stringify(data));assert.throws(()=>preparePalaceCohort(root,TRAVEL_COHORT));}
 const root=copied(t),p=path.join(root,authored.unitsRef.path),data=JSON.parse(fs.readFileSync(p));data.units.find(u=>u.unitId===records[0].definition.unitId).condition=null;fs.writeFileSync(p,JSON.stringify(data));assert.throws(()=>preparePalaceCohort(root,TRAVEL_COHORT));
});
test('eight real engine casts preserve positive, false, exclusion and convention outcomes; uncertain date is not evaluable',()=>{
 const actual=verifyTravelCohort(ROOT),saved=JSON.parse(fs.readFileSync(path.join(ROOT,dir,'verification.generated.json')));assert.deepEqual(actual,saved);
 assert.equal(actual.observations.length,8);for(const x of actual.observations)assert.equal(x.actual,x.expected);
 assert.deepEqual([...new Set(actual.observations.map(x=>x.actual))].sort(),['APPLIES','APPLIES_UNDER_CONVENTION','DOES_NOT_APPLY','EXCLUDED']);assert.equal(actual.uncertaintyGuard,'NOT_EVALUABLE');
 for(const x of actual.observations.filter(x=>x.unitId.endsWith(':2')))assert.equal(x.peers[0].peerEffect,'SHOWN_TOGETHER');assert.equal(actual.releasePermission,'NONE');
});
test('private bundle writing rejects cross-cohort records and symlink outputs',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'p2-travel-bundle-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));assert.throws(()=>writeDraftBundles(root,records));
 const out=writeDraftBundles(root,records,TRAVEL_COHORT);for(const file of fs.readdirSync(out)){const stat=fs.statSync(path.join(out,file));assert.ok(stat.isFile());if(process.platform!=='win32')assert.equal(stat.mode&0o777,0o600);else assert.equal(stat.mode&0o222,0o222);}
 const file=path.join(out,fs.readdirSync(out)[0]);fs.unlinkSync(file);fs.symlinkSync(process.platform==='win32'?root:'/dev/null',file,process.platform==='win32'?'junction':'file');assert.throws(()=>writeDraftBundles(root,records,TRAVEL_COHORT));
});

test('verification output can be regenerated repeatedly without content drift',async()=>{const {execFileSync}=await import('node:child_process');const p=path.join(ROOT,dir,'verification.generated.json'),before=fs.readFileSync(p,'utf8');for(let i=0;i<2;i++)execFileSync(process.execPath,['scripts/release/prepare-p2-palace-cohort.mjs','--write-verification','--cohort='+TRAVEL_COHORT],{cwd:ROOT,stdio:'pipe'});assert.equal(fs.readFileSync(p,'utf8'),before);});

test('actual canonical HTTP publishes the approved :5 positive; the unregistered :2 positive stays unpublished with the later :7 unresolved',async t=>{
 const {startCohortHosts}=await import('../../frontend/src/test/p2PalaceCohortHost.mjs');const host=await startCohortHosts();t.after(()=>host.close());
 const witnesses=JSON.parse(fs.readFileSync(path.join(ROOT,dir,'witnesses.authored.json')));
 const artifact=JSON.parse(fs.readFileSync(path.join(ROOT,'backend/src/knowledge/v3Release/v3-release.v1.json'),'utf8'));
 const released=artifact.candidates.find(c=>c.candidateId==='v3u-'+Buffer.from('P2:that_sat:thien_di:5').toString('base64url'));
 assert.equal(released.publication,'released');
 // Phase 12B (a1db02c5) registered the distinct J2:700 :7 co-host reading.
 // Its source AST holds formation exclusion when a host auxiliary is present.
 // The old :2 engineering positive remains unregistered; the live cell now
 // contains three released siblings, of which only :7 is unresolved here.
 const selected={starId:'that_sat',palaceId:'thien_di'},later='P2:that_sat:thien_di:7';
 const cell=artifact.candidates.filter(c=>c.publication==='released'&&c.publicContent?.starId===selected.starId&&c.publicContent?.palace===selected.palaceId);
 assert.deepEqual(cell.map(c=>c.candidateId).sort(),['P2:that_sat:thien_di:5','P2:that_sat:thien_di:6',later].map(tokenOf).sort());
 assert.ok(!V3_UNIT_IDS.includes('P2:that_sat:thien_di:2'));
 assert.ok(!artifact.candidates.some(c=>c.candidateId===tokenOf('P2:that_sat:thien_di:2')));
 const candidate=cell.find(c=>c.candidateId===tokenOf(later));
 assert.equal(candidate.contentDigest,V3_COMMITTED_RELEASED_DIGESTS[tokenOf(later)]);
 const ledger=JSON.parse(fs.readFileSync(path.join(ROOT,'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'),'utf8'));
 const entry=ledger.entries.find(e=>e.starId===candidate.candidateId);
 assert.equal(entry.contentDigest,candidate.contentDigest);
 assert.equal(entry.aiVerification.at(-1).decision,'approved');
 assert.equal(entry.aiVerification.at(-1).reviewedDigest,candidate.contentDigest);
 const {normalizedChartCastOf}=await import('../../backend/src/routes/contextualRoutes.js');
 const {defaultV3Release}=await import('../../backend/src/knowledge/v3Release/v3Runtime.js');
 const sat2=witnesses.cases.find(c=>c.id==='sat2-positive');
 const cast=normalizedChartCastOf({...sat2.input,name:''});
 const palace=cast.chart.palaces.find(p=>p.functionId===selected.palaceId);
 assert.equal(palace.branchId,4);
 assert.ok(['that_sat','vu_khuc','van_xuong'].every(s=>palace.stars.some(x=>x.starId===s)));
 const trace=defaultV3Release.interpretIdentified({...sat2.input,name:''},selected);
 assert.equal(trace.traceStatus,'COMPLETE');
 assert.equal(trace.response.availability,'not_evaluable');
 assert.deepEqual(trace.response.interpretations,[]);
 assert.deepEqual(trace.served,[]);
 assert.deepEqual(trace.undetermined.map(s=>({unitId:s.unitId,contentDigest:s.contentDigest})),[{unitId:later,contentDigest:candidate.contentDigest}]);
 for(const c of witnesses.cases.filter(c=>c.role==='positive')){const input={input:c.input,selection:{starId:'that_sat',palaceId:'thien_di'}};
 for(const query of ['', '?released=true&research=1']){const response=await fetch(host.canonicalUrl+'/api/released-interpretations/v3'+query,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(input)});assert.equal(response.status,200);assert.match(response.headers.get('cache-control'),/no-store/);const body=await response.json();assert.equal(body.schema,'b3.v3-public-interpretations/2');
  if(c.unitId==='P2:that_sat:thien_di:5'){assert.equal(body.availability,'released',c.id);assert.deepEqual(body.interpretations,[{...released.publicContent,applicability:'APPLIES',provenance:released.provenance}],c.id);}
  else{assert.equal(c.id,'sat2-positive');assert.deepEqual(body,trace.response,c.id);assert.equal(body.availability,'not_evaluable',c.id);assert.deepEqual(body.interpretations,[],c.id);}
  assert.doesNotMatch(JSON.stringify(body),/P2:|v3u-|docs\/|reviewer|sourceRevision|武曲同|紫微同/);}}
});
