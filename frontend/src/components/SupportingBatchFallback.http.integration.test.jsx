/* global Buffer */
// ENGINE_CAST geometry + SYNTHETIC in-memory authorization only. No source authentication,
// real editorial approval, production release, or private artifact mutation is claimed.
import {beforeAll,afterAll,afterEach,describe,it,expect,vi} from 'vitest';
import {cleanup,render,screen,waitFor} from '@testing-library/react';
import {fork} from 'node:child_process';
import {fileURLToPath,URL as NodeURL} from 'node:url';
import http from 'node:http';
import StarQuickView from './StarQuickView';
import {mapChart} from '../tuvi/chartModel';
import {functionPalaceId} from '../tuvi/contextualInterpretations';
import {normalizeChartReadings} from '../tuvi/chartReadings';
let child,host;
const paths=[];
const remote=(base,path,options={})=>new Promise((resolve,reject)=>{
 const request=http.request(base+path,{method:options.method??'GET',headers:options.headers,signal:options.signal},response=>{
  const chunks=[];response.on('data',part=>chunks.push(part));response.on('end',()=>resolve(new Response(Buffer.concat(chunks),{status:response.statusCode})));
 });request.on('error',reject);request.end(options.body);
});
const post=async(base,path,body)=>{
 const response=await remote(base,path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
 expect(response.ok).toBe(true);return response.json();
};
async function castAndBatch(base,input,starId){
 const chart=await post(base,'/api/charts/generate',input);
 expect(chart.calendar.certainty).toBe('COMPUTED');
 const palace=Object.values(mapChart(chart).palaces).find(p=>p.stars.some(s=>s.starId===starId));
 expect(palace).toBeDefined();expect(functionPalaceId(palace)).toBe('menh');
 const batch=normalizeChartReadings(await post(base,'/api/released-interpretations/v3/chart',{input}));
 expect(batch.status).toBe('available');
 expect(batch.palaces.flatMap(p=>p.readings).some(r=>r.selection.starId===starId)).toBe(false);
 return {star:palace.stars.find(s=>s.starId===starId),palace,committedChart:chart,committedBirth:input,releasedChartResource:batch};
}
function transport(base){
 vi.stubGlobal('fetch',(url,options={})=>{
  const path=new NodeURL(url,'http://localhost').pathname;
  paths.push({path,body:JSON.parse(options.body??'null')});return remote(base,path,options);
 });
}
function start(mode) {
 beforeAll(async()=>{
  host=await new Promise((resolve,reject)=>{
   child=fork(fileURLToPath(new NodeURL('../test/m2PrerequisiteHost.mjs',import.meta.url)),mode ? ['--synthetic-supporting-selection'] : [],{stdio:['ignore','ignore','pipe','ipc'],execArgv:[]});
   const timer=setTimeout(()=>{child.kill();reject(Error('Supporting selection fixture host deadline'));},30000);
   child.once('message',value=>{clearTimeout(timer);resolve(value);});child.once('exit',code=>{clearTimeout(timer);reject(Error(`Supporting selection fixture exit ${code}`));});
  });
 },35000);
 afterAll(async()=>{if(child?.connected){const exited=new Promise(resolve=>child.once('exit',resolve));child.send('close');await exited;}});
 afterEach(()=>{cleanup();vi.unstubAllGlobals();paths.length=0;});
}
const cases=[
 ['female Tướng Quân','tuong_quan',{year:1985,month:3,day:10,hour:16,gender:-1}],
 ['male Lưu Hà','luu_ha',{year:1984,month:3,day:10,hour:12,gender:1}],
 ['female Lưu Hà','luu_ha',{year:1984,month:3,day:10,hour:12,gender:-1}]
];
describe('SYNTHETIC future selection through actual major-only batch',()=>{
start(true);
it.each(cases)('SYNTHETIC future %s displays source content through the missing batch selection path',async(_label,starId,input)=>{
 const props=await castAndBatch(host.url,input,starId);expect(props.releasedChartResource.availability).not.toBe('not_evaluable');transport(host.url);
 render(<StarQuickView {...props}/>);
 const expected=host.syntheticItems.filter(c=>c.starId===starId);
 await waitFor(()=>expect(screen.getByRole('region',{name:/diễn giải đã phát hành/})).toBeVisible());
 const displayed=expected.filter(c=>c.paragraphs.some(p=>screen.queryByText(p)));
 expect(displayed).toHaveLength(1);
 expect(displayed[0].conditionVi).toMatch(input.gender === 1 ? /nam/ : /nữ|Đàn bà/);
 for(const c of expected.filter(c=>c!==displayed[0]))for(const p of c.paragraphs)expect(screen.queryByText(p)).not.toBeInTheDocument();
 for(const paragraph of displayed[0].paragraphs)expect(screen.getByText(paragraph)).toBeVisible();
 expect(paths).toEqual([{path:'/api/released-interpretations/v3',body:{input,selection:{starId,palaceId:'menh'}}}]);
 expect(screen.getByRole('button',{name:/Kiến thức chung về sao/})).toHaveAttribute('aria-expanded','false');
});
it('SYNTHETIC committed opposite-sex Tướng Quân chart clears the former source reading with the same selection',async()=>{
 const input=cases[0][2],positive=await castAndBatch(host.url,input,'tuong_quan');
 // ENGINE_CAST negative: same actual star and function palace, male Tướng Quân at Mệnh.
 const negativeInput={year:1985,month:3,day:10,hour:8,gender:1};
 const negative=await castAndBatch(host.url,negativeInput,'tuong_quan');transport(host.url);
 const view=render(<StarQuickView {...positive}/>);await screen.findByRole('region',{name:/diễn giải đã phát hành/});
 view.rerender(<StarQuickView {...negative}/>);
 expect(screen.queryByRole('region',{name:/diễn giải đã phát hành/})).not.toBeInTheDocument();
 await screen.findByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.');
 for(const c of host.syntheticItems.filter(c=>c.starId==='tuong_quan'))for(const p of c.paragraphs)expect(screen.queryByText(p)).not.toBeInTheDocument();
 expect(paths).toHaveLength(2);expect(paths[1].body.input).toEqual(negativeInput);
});
});
describe('canonical withheld selection through actual major-only batch',()=>{
start(false);
it.each(cases)('canonical WITHHELD %s stays neutral with the actual main-only batch',async(_label,starId,input)=>{
 const props=await castAndBatch(host.url,input,starId);transport(host.url);render(<StarQuickView {...props}/>);
 const uncertain=props.releasedChartResource.availability==='not_evaluable';
 await screen.findByText(uncertain?'Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao này tại cung này.':'Chưa có diễn giải theo sách cổ cho sao này tại cung này.');
 expect(screen.queryByRole('region',{name:/diễn giải đã phát hành/})).not.toBeInTheDocument();
 expect(document.body.textContent).not.toMatch(/hay ghen tuông|chết ở giữa nơi đường xá|chết khi lâm bồn/);
 expect(paths).toHaveLength(uncertain?0:1);if(!uncertain)expect(paths[0].body.selection).toEqual({starId,palaceId:'menh'});
});
});
