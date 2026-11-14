// Canonical released runtime on ephemeral loopback with real engine chart casts.
import {createApp} from '../../../backend/src/app.js';
import {defaultV3Release} from '../../../backend/src/knowledge/v3Release/v3Runtime.js';
const input={day:10,month:3,year:1993,hour:12,gender:1};
const inputs=[input,{day:28,month:2,year:1993,hour:8,gender:1},{day:2,month:3,year:1993,hour:10,gender:1},{day:25,month:3,year:1960,hour:8,gender:1}];
const server=createApp().listen(0,'127.0.0.1',async()=>{const url=`http://127.0.0.1:${server.address().port}`;const charts=[];for(const birth of inputs){const response=await fetch(url+'/api/charts/generate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(birth)});if(!response.ok)throw Error('Fixture chart cast failed');charts.push(await response.json());}defaultV3Release.interpret({...input,name:''},{starId:'vu_khuc',palaceId:'thien_di'});process.send({url,input,chart:charts[0],inputs,charts,releasedCount:defaultV3Release.releasedCount()});});
process.on('message',message=>{if(message==='close')server.close(()=>process.exit(0));});
process.on('disconnect',()=>server.close(()=>process.exit(0)));
