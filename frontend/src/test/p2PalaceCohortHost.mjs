// TEST ONLY: two ephemeral loopback hosts. The synthetic host bypasses registration/review/dispatch solely
// to exercise the future /2 presentation with REAL source applicability. Neither URL is a product flag.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createApp} from '../../../backend/src/app.js';
import {preparePalaceCohort,ROOT,PREPARATION_DIR} from '../../../scripts/release/prepare-p2-palace-cohort.mjs';
import {createV3Interpreter,defaultV3Release} from '../../../backend/src/knowledge/v3Release/v3Runtime.js';
import {loadP2ExecutionCorpus} from '../../../backend/src/knowledge/semantics/interpretationV3/p2Corpus.js';
import {createP2IntegrationFromCorpus} from '../../../backend/src/knowledge/semantics/interpretationV3/p2Integration.js';
import {evaluateP2CrossWaveCells} from '../../../backend/src/knowledge/semantics/interpretationV3/crossWave.js';
import {prepareV3Chart} from '../../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import {LOCAL_PROFILE} from '../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import {hourBranchIndex} from '../../../backend/src/engine/hourBranch.js';
const listen=app=>new Promise(resolve=>{const server=app.listen(0,'127.0.0.1',()=>resolve(server));});
const close=server=>new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));
export async function startCohortHosts(){
 const records=preparePalaceCohort().records,registry=createP2IntegrationFromCorpus(loadP2ExecutionCorpus(ROOT));
 const artifact=JSON.parse(fs.readFileSync(path.join(ROOT,'backend/src/knowledge/v3Release/v3-release.v1.json'),'utf8'));
 const seed=artifact.candidates.find(c=>c.publication==='released');
 const dispatch=(chart,id,calendarCertainty)=>{
  const r=records.find(r=>r.definition.unitId===id);if(!r)return null;
  const prepared=prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(chart.input.hour)});if(!prepared.valid)return null;
  const out=evaluateP2CrossWaveCells([registry],prepared.handle,[{starId:r.publicContent.starId,palaceId:r.publicContent.palace}],{calendarCertainty});
  return out.cells[0].units.find(u=>u.unitId===id)?.applicability??null;
 };
 const fixture=createV3Interpreter(records.map(r=>({...seed,candidateId:r.starId,contentDigest:r.contentDigest,publicContent:r.publicContent})),{executorFactory:()=>dispatch});
 const canonical=await listen(createApp()),synthetic=await listen(createApp({v3Release:fixture}));
 const cases=JSON.parse(fs.readFileSync(path.join(ROOT,PREPARATION_DIR,'witnesses.authored.json'),'utf8')).cases;
 const url=server=>`http://127.0.0.1:${server.address().port}`;
 return {records,cases,canonicalUrl:url(canonical),syntheticUrl:url(synthetic),canonicalReleasedCount:defaultV3Release.releasedCount(),canonicalReleased:artifact.candidates.filter(c=>c.publication==='released'),
  close:async()=>{await Promise.all([close(canonical),close(synthetic)]);}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const host=await startCohortHosts(),charts={};
 for(const f of host.cases){const response=await fetch(host.canonicalUrl+'/api/charts/generate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(f.input)});if(!response.ok)throw Error('Fixture chart unavailable');charts[f.id]=await response.json();}
 defaultV3Release.interpret({...host.cases[0].input,name:''},{starId:host.cases[0].starId,palaceId:host.cases[0].facts.palaceId});
 process.send({canonicalUrl:host.canonicalUrl,syntheticUrl:host.syntheticUrl,cases:host.cases,charts,canonicalReleasedCount:host.canonicalReleasedCount,canonicalReleased:host.canonicalReleased});
 process.on('message',async message=>{if(message==='close'){await host.close();process.exit(0);}});
 process.on('disconnect',async()=>{await host.close();process.exit(0);});
}
