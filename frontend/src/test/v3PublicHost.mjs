// SYNTHETIC registered-review fixture on ephemeral loopback only; never a live review or production toggle.
import {createApp} from '../../../backend/src/app.js';
import {readV3Inputs,V3_LIBRARY,deriveV3Release} from '../../../backend/scripts/buildV3Release.mjs';
import {createV3ReleaseRuntime,defaultV3Release} from '../../../backend/src/knowledge/v3Release/v3Runtime.js';
import {aiFixtureTexts} from '../../../backend/test/fixtures/aiReleaseFixtures.mjs';
import {V3_RECORD_IDS} from '../../../backend/src/knowledge/v3Release/v3Content.js';
const input={day:10,month:3,year:1993,hour:12,gender:1},now=Date.parse('2026-10-27T00:00:00Z');
const data=readV3Inputs(),fixture=aiFixtureTexts(V3_LIBRARY,data.packet,{approve:V3_RECORD_IDS});
const runtime=createV3ReleaseRuntime(fixture,JSON.stringify(deriveV3Release(fixture,{now}).artifact),{now});
const inputs=[input,{day:28,month:2,year:1993,hour:8,gender:1},{day:2,month:3,year:1993,hour:10,gender:1},{day:25,month:3,year:1960,hour:8,gender:1}];
const server=createApp({v3Release:runtime}).listen(0,'127.0.0.1',async()=>{const url=`http://127.0.0.1:${server.address().port}`;const charts=[];for(const birth of inputs){const response=await fetch(url+'/api/charts/generate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(birth)});if(!response.ok)throw Error('Fixture chart cast failed');charts.push(await response.json());}runtime.interpret({...input,name:''},{starId:'vu_khuc',palaceId:'thien_di'});process.send({url,input,chart:charts[0],inputs,charts,realReleased:defaultV3Release.releasedCount(),fixtureReleased:runtime.releasedCount(),declaredUnitIds:JSON.parse(data.packet).records.filter(r=>r.editorialDefinition.servedUnder).map(r=>r.definition.unitId)});});
process.on('message',message=>{if(message==='close')server.close(()=>process.exit(0));});
process.on('disconnect',()=>server.close(()=>process.exit(0)));
