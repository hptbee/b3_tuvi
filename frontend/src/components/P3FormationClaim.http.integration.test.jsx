/* global Buffer */
// The selected FD06 claim stays private: actual mounted backend -> existing strict client -> existing React panel.
// No new route, diagnostic host, approval fixture or production content.
import {beforeAll,afterAll,afterEach,it,expect,vi} from 'vitest';
import {cleanup,render,screen,within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {fork} from 'node:child_process';
import http from 'node:http';
import {fileURLToPath,URL as NodeURL} from 'node:url';
import {readFileSync} from 'node:fs';
import ChartReadings from './ChartReadings';
import {loadChartReadings} from '../tuvi/useChartReadings';
import {normalizeChartReadings} from '../tuvi/chartReadings';

const fixture=JSON.parse(readFileSync(new NodeURL('../../../backend/test/fixtures/p3-fd06-claim.json',import.meta.url),'utf8'));
let child,host;
const remote=(pathname,options={})=>new Promise((resolve,reject)=>{
 const request=http.request(host.url+pathname,{method:options.method??'GET',headers:options.headers,signal:options.signal},response=>{
  const chunks=[];response.on('data',part=>chunks.push(part));response.on('end',()=>resolve(new Response(Buffer.concat(chunks),{status:response.statusCode,headers:response.headers})));
 });request.on('error',reject);request.end(options.body);
});
beforeAll(async()=>{
 host=await new Promise((resolve,reject)=>{
  child=fork(fileURLToPath(new NodeURL('../test/m2PrerequisiteHost.mjs',import.meta.url)),[],{stdio:['ignore','ignore','pipe','ipc'],execArgv:[]});
  const timer=setTimeout(()=>{child.kill();reject(Error('Public fixture host deadline'));},90000);
  child.once('message',value=>{clearTimeout(timer);resolve(value);});child.once('exit',code=>{clearTimeout(timer);reject(Error(`Host exited ${code}`));});
 });
},95000);
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
afterAll(async()=>{if(child&&!child.killed&&child.connected){try{const exited=new Promise(resolve=>child.once('exit',resolve));child.send('close');await exited;}catch{ /* IPC already closed */ }}});

it.each(fixture.cases)('FD06 public API/React boundary: $id',async f=>{
 const cast=await remote('/api/charts/generate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...f.input,name:''})});
 expect(cast.status).toBe(200);expect((await cast.json()).calendar.certainty).toBe(f.calendar);
 const calls=[];
 vi.stubGlobal('fetch',(url,options)=>{const pathname=new URL(url,'http://localhost').pathname;calls.push(pathname);return remote(pathname,options);});
 const resource=await loadChartReadings(f.input);
 expect(resource.status).toBe('available');
 render(<ChartReadings resource={resource}/>);
 await userEvent.click(screen.getByText('Cách cục và tổng hợp lá số'));
 const panel=screen.getByRole('region',{name:'Diễn giải theo cung'});
 const formationPanel=screen.getByText('Cách cục và tổng hợp lá số').closest('details');
 if(f.id==='positive_structure_only'){
  // Phase 13G (MDC-SCOPE009-FORM/1): FD-06 Cơ Nguyệt Đồng Lương is now legitimately released under Carbon High review;
  // private internal identifiers and unpromoted raw source strings remain strictly absent.
  expect(formationPanel.textContent).toContain('Cơ Nguyệt Đồng Lương');
 }else{
  expect(screen.getByText(/Chưa có bản luận cách cục hoặc tổng hợp đã phát hành/)).toBeVisible();
  for(const prose of [fixture.outcomeLiteral,fixture.conditionLiteral])expect(formationPanel.textContent).not.toContain(prose);
 }
 for(const secret of [fixture.definitionId,fixture.definitionDigest,fixture.passageDigest,fixture.passagePath])expect(panel.textContent).not.toContain(secret);
 expect(calls).toEqual(['/api/released-interpretations/v3/chart']);
 if(f.calendar!=='COMPUTED'){
  expect(resource.availability).toBe('not_evaluable');
  expect(within(panel).getByText(/Chưa đủ dữ liệu chắc chắn để đánh giá đầy đủ/)).toBeVisible();
  expect(within(panel).queryByRole('article')).not.toBeInTheDocument();
 }
 if(f.id==='released_p2_control'){
  await userEvent.selectOptions(screen.getByRole('combobox',{name:'Cung đang đọc'}),'thien_di');
  const p2=screen.getByRole('region',{name:/Vũ Khúc tại cung.*diễn giải đã phát hành/});
  expect(within(p2).getByText(/Hung/)).toBeVisible();expect(within(p2).getByText('Lưu ý:')).toBeVisible();
 }
},15000);

it('rejects an attempted public FD06 promotion instead of rendering a private source sentence',async()=>{
 const response=await remote('/api/released-interpretations/v3/chart',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input:fixture.cases[0].input})});
 const original=await response.json();
 for(const availability of ['withheld','released']){
  const forged=structuredClone(original);forged.formations={availability,interpretation:fixture.outcomeLiteral,method:'NONE'};
  const resource=normalizeChartReadings(forged);expect(resource.status).toBe('invalid_response');
  const view=render(<ChartReadings resource={resource}/>);
  expect(view.container.textContent).not.toContain(fixture.outcomeLiteral);view.unmount();
 }
});
