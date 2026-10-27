// SYNTHETIC registered-review fixture on ephemeral loopback only; never a live review or production toggle.
import {createApp} from '../../../backend/src/app.js';
import {readV3Inputs,V3_LIBRARY,deriveV3Release} from '../../../backend/scripts/buildV3Release.mjs';
import {createV3ReleaseRuntime,defaultV3Release} from '../../../backend/src/knowledge/v3Release/v3Runtime.js';
import {aiFixtureTexts} from '../../../backend/test/fixtures/aiReleaseFixtures.mjs';
import {PILOT_TOKEN} from '../../../backend/src/knowledge/v3Release/v3Content.js';
const input={day:10,month:3,year:1993,hour:12,gender:1},now=Date.parse('2026-10-27T00:00:00Z');
const data=readV3Inputs(),fixture=aiFixtureTexts(V3_LIBRARY,data.packet,{approve:[PILOT_TOKEN]});
const runtime=createV3ReleaseRuntime(fixture,JSON.stringify(deriveV3Release(fixture,{now}).artifact),{now});
const server=createApp({v3Release:runtime}).listen(0,'127.0.0.1',async()=>{const url=`http://127.0.0.1:${server.address().port}`;const response=await fetch(url+'/api/charts/generate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(input)});if(!response.ok)throw Error('Fixture chart cast failed');process.send({url,input,chart:await response.json(),realReleased:defaultV3Release.releasedCount(),fixtureReleased:runtime.releasedCount()});});
process.on('message',message=>{if(message==='close')server.close(()=>process.exit(0));});
process.on('disconnect',()=>server.close(()=>process.exit(0)));
