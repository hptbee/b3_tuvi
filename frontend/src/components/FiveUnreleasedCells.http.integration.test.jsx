/* global Buffer */
// ENGINE_CAST structural controls only: these do not assert source applicability or editorial approval.
import {beforeAll,afterAll,afterEach,it,expect,vi} from 'vitest';
import {fork} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath,URL as NodeURL} from 'node:url';
import http from 'node:http';
import {render,screen,waitFor,cleanup} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TuViChart from './TuViChart';
import {mapChart} from '../tuvi/chartModel';
import {functionPalaceId} from '../tuvi/contextualInterpretations';
const cells=[['thien_luong','phuc_duc',1,2],['that_sat','dien_trach',1,2],['tham_lang','tat_ach',2,18],['thien_luong','tat_ach',1,4],['that_sat','tai_bach',1,4]];
const birth=(day,hour)=>({year:1993,month:3,day,hour,gender:1});
const artifact=JSON.parse(readFileSync(new NodeURL('../../../backend/src/knowledge/v3Release/v3-release.v1.json',import.meta.url),'utf8'));
let child,host;const exchanges=[];
function remote(pathname,options={}){return new Promise((resolve,reject)=>{const req=http.request(host.url+pathname,{method:options.method??'GET',headers:options.headers,signal:options.signal},res=>{const chunks=[];res.on('data',x=>chunks.push(x));res.on('end',()=>{const text=Buffer.concat(chunks).toString();exchanges.push({pathname,request:options.body&&JSON.parse(options.body),body:JSON.parse(text)});resolve(new Response(text,{status:res.statusCode}));});});req.on('error',reject);req.end(options.body);});}
const post=(pathname,body)=>remote(pathname,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
beforeAll(async()=>{host=await new Promise((resolve,reject)=>{child=fork(fileURLToPath(new NodeURL('../test/supportingPublicHost.mjs',import.meta.url)),[],{stdio:['ignore','ignore','pipe','ipc'],execArgv:[]});const timer=setTimeout(()=>{child.kill();reject(Error('Public fixture host startup deadline'));},90000);child.once('message',value=>{clearTimeout(timer);resolve(value);});child.once('exit',code=>{clearTimeout(timer);reject(Error(`Fixture exited ${code}`));});});},95000);
afterAll(async()=>{if(child&&!child.killed&&child.connected){try{const done=new Promise(resolve=>child.once('exit',resolve));child.send('close');await done;}catch{ /* IPC already closed */ }}});
afterEach(()=>{cleanup();vi.unstubAllGlobals();exchanges.length=0;});
function absent(dto,selection,availability='no_applicable'){
 expect(dto).toEqual({schema:'b3.v3-public-interpretations/2',availability,selection,interpretations:[],undetermined:false});
 expect(JSON.stringify(dto)).not.toMatch(/docs\/|reviewer|profileId|contentDigest|sourceRevision|predicate|conditionRef|P2:|M3:|PRIVATE_SENTINEL|\p{Script=Han}/u);
}
it.each(cells)('canonical %s / %s serves its released reading on an actual host chart and stays unavailable on a negative-placement chart',async(starId,palaceId,day,hour)=>{
 const released=artifact.candidates.filter(c=>c.publication==='released'&&c.publicContent.starId===starId&&c.publicContent.palace===palaceId);
 expect(released.length).toBeGreaterThan(0);
 const input=birth(day,hour),selection={starId,palaceId};const response=await post('/api/charts/generate',input);expect(response.status).toBe(200);const chart=await response.json();
 const palace=Object.values(mapChart(chart).palaces).find(p=>p.stars.some(s=>s.starId===starId));expect(functionPalaceId(palace)).toBe(palaceId);
 const positiveDto=await (await post('/api/released-interpretations/v3',{input,selection})).json();
 expect(positiveDto.schema).toBe('b3.v3-public-interpretations/2');
 expect(positiveDto.availability).toBe('released');
 expect(positiveDto.selection).toEqual(selection);
 expect(positiveDto.interpretations.length).toBeGreaterThan(0);
 expect(positiveDto.interpretations.every(item=>item.starId===starId&&item.palace===palaceId)).toBe(true);
 expect(JSON.stringify(positiveDto)).not.toMatch(/docs\/|reviewer|profileId|contentDigest|sourceRevision|predicate|conditionRef|P2:|M3:|PRIVATE_SENTINEL|\p{Script=Han}/u);
 const negative=birth(day,(hour+2)%24);const negChart=await (await post('/api/charts/generate',negative)).json();const negPalace=Object.values(mapChart(negChart).palaces).find(p=>p.stars.some(s=>s.starId===starId));expect(functionPalaceId(negPalace)).not.toBe(palaceId);
 absent(await (await post('/api/released-interpretations/v3',{input:negative,selection})).json(),selection);
 const beforeRender=exchanges.length;
 vi.stubGlobal('fetch',(url,options={})=>String(url).endsWith('/api/released-interpretations/v3')?remote('/api/released-interpretations/v3',options):Promise.resolve(new Response('{}',{status:404})));
 const view=render(<TuViChart {...chart} userInfo={{...input,name:'PRIVATE_SENTINEL'}}/>);await userEvent.click(view.container.querySelector(`[data-star-key*=":${starId}:"]`));
 await waitFor(()=>expect(screen.getByRole('region',{name:/diễn giải đã phát hành/})).toBeVisible());
 expect(screen.queryByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.')).not.toBeInTheDocument();
 await waitFor(()=>expect(exchanges.slice(beforeRender).filter(x=>x.pathname==='/api/released-interpretations/v3').length).toBeGreaterThan(0));
 const sent=exchanges.slice(beforeRender).filter(x=>x.pathname==='/api/released-interpretations/v3').at(-1);expect(sent.request).toEqual({input,selection});expect(JSON.stringify(sent.request)).not.toContain('PRIVATE_SENTINEL');
 expect(sent.body.availability).toBe('released');
},20000);
it('keeps genuinely withheld and mathematically unreachable cells unavailable',async()=>{
 const unreachableSelection={starId:'thien_thuong',palaceId:'menh'};
 expect(artifact.candidates.filter(c=>c.publication==='released'&&c.publicContent.starId==='thien_thuong'&&c.publicContent.palace==='menh')).toEqual([]);
 absent(await (await post('/api/released-interpretations/v3',{input:birth(1,2),selection:unreachableSelection})).json(),unreachableSelection);
 const withheldPhaInput={year:1995,month:11,day:17,hour:18,gender:-1};
 const withheldDto=await (await post('/api/released-interpretations/v3',{input:withheldPhaInput,selection:{starId:'pha_quan',palaceId:'menh'}})).json();
 // P2M3:pha_quan:menh:04a stays strictly WITHHELD (zero single-star items); any released P3 formation_peer (e.g. Phụ Bật Giáp Mệnh) is independent.
 expect(withheldDto.interpretations.filter(item=>item.regime!=='formation_peer')).toEqual([]);
 expect(JSON.stringify(withheldDto)).not.toMatch(/docs\/|reviewer|profileId|contentDigest|sourceRevision|predicate|conditionRef|P2:|M3:|P2M3:|PRIVATE_SENTINEL|\p{Script=Han}/u);
},20000);
// Boundary-uncertain natal dates fail closed at calendar validation before reading selection evaluation.
it.each(cells)('uncertain input cannot expose unregistered %s / %s content',async(starId,palaceId)=>{const selection={starId,palaceId},input={year:1967,month:7,day:20,hour:6,gender:1};const chart=await(await post('/api/charts/generate',input)).json();expect(chart.calendar.certainty).toBe('BOUNDARY_UNCERTAIN');absent(await(await post('/api/released-interpretations/v3',{input,selection})).json(),selection,'not_evaluable');});
it('rejects forged private selectors instead of activating any unreleased cell',async()=>{const selection={starId:'thai_duong',palaceId:'menh'};for(const extra of [{unitId:'P2:thai_duong:menh:20a'},{registry:{}},{approved:true},{chart:{}}]){const res=await post('/api/released-interpretations/v3',{input:birth(1,2),selection,...extra});expect(res.status).toBe(400);expect(JSON.stringify(await res.json())).not.toMatch(/reviewer|sourceRevision|P2:|predicate/);}});
