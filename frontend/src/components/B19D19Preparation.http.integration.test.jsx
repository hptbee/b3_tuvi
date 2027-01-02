/* global Buffer */
// Actual mounted backend and strict public client. 04a is released only on its own reviewed digest; the Dậu/Canh Q&A context is never published.
import {beforeAll,afterAll,afterEach,it,expect,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {fork} from 'node:child_process';
import http from 'node:http';
import {fileURLToPath,URL as NodeURL} from 'node:url';
import {readFileSync} from 'node:fs';
import ChartReadings from './ChartReadings';
import {loadChartReadings} from '../tuvi/useChartReadings';
import {API_BASE} from '../apiBase';
const released04a=JSON.parse(readFileSync(new NodeURL('../../../backend/src/knowledge/v3Release/v3-release.v1.json',import.meta.url),'utf8')).candidates.find(c=>c.candidateId==='v3u-TTM6bWVuaDp0aGllbl9kb25nOjA0YQ');
const fixture=JSON.parse(readFileSync(new NodeURL('../../../backend/test/fixtures/b19d19-real-casts.json',import.meta.url),'utf8'));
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
it.each(fixture.cases)('B19D19: the corrected, re-reviewed 04a Hợi/Canh prose reading is served on exactly its prose charts: $id',async f=>{
 const response=await remote('/api/charts/generate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...f.input,name:''})});
 expect(response.status).toBe(200);const chart=await response.json();expect(chart.calendar.certainty).toBe('COMPUTED');const menh=chart.normalizedChart.palaces.find(p=>p.functionId==='menh');
 expect(menh.branchId).toBe(f.branchId);expect(menh.stars.some(s=>s.starId==='thien_dong')).toBe(true);
 expect(chart.normalizedChart.lunar.canName).toBe(f.birthStem);
 expect(menh.branchId===12&&chart.normalizedChart.lunar.canName==='Canh').toBe(f.proseNecessaryMatch);
 expect(menh.branchId===10&&chart.normalizedChart.lunar.canName==='Canh').toBe(f.qaNecessaryMatch);
 const calls=[];let body;
 vi.stubGlobal('fetch',async(url,options)=>{
  calls.push(url);const result=await remote(new URL(url,'http://localhost').pathname,options);body=await result.clone().json();return result;
 });
 const resource=await loadChartReadings(f.input);expect(resource.status).toBe('available');
 expect(calls).toEqual([`${API_BASE}/api/released-interpretations/v3/chart`]);
 const td=body.palaces.flatMap(p=>p.readings).filter(r=>r.selection.starId==='thien_dong'&&r.selection.palaceId==='menh'&&r.availability==='released');
 render(<ChartReadings resource={resource}/>);
 const panel=screen.getByRole('region',{name:'Diễn giải theo cung'});
 // The pinned source witnesses distinguish the released Hợi/Canh prose from the separate Dậu/Canh Q&A context.
 // M3:menh:thien_dong:04a was held by the V3_PUBLIC_RIGHTS_WORDING gate (#387) until its post-release correction (86241e6e) was
 // re-reviewed and released. It is now served, as its exact released public content, only on the Hợi/Canh prose charts.
 expect(released04a.publication).toBe('released');
 if(f.proseNecessaryMatch){
  expect(td).toHaveLength(1);
  expect(td[0].interpretations).toEqual([{...released04a.publicContent,applicability:'APPLIES',provenance:released04a.provenance}]);
  const reading=within(panel).getByRole('region',{name:/Thiên Đồng tại cung Mệnh.*diễn giải đã phát hành/});
  for(const paragraph of released04a.publicContent.paragraphs)expect(within(reading).getByText(paragraph)).toBeVisible();
  for(const field of ['conditionVi','exclusionVi','cautionVi','attributionVi','relationNoticeVi','sourceDisclosureVi'])expect(reading.textContent).toContain(released04a.publicContent[field]);
  expect(within(reading).getByText(released04a.publicContent.sourceExplanationVi)).toBeInTheDocument();
  for(const label of ['Điều kiện:','Loại trừ:','Lưu ý:'])expect(within(reading).getByText(label)).toBeVisible();
 }else{
  expect(td).toEqual([]);
  for(const paragraph of released04a.publicContent.paragraphs)expect(within(panel).queryByText(paragraph)).not.toBeInTheDocument();
  expect(within(panel).queryByRole('region',{name:/Thiên Đồng tại cung Mệnh/})).not.toBeInTheDocument();
 }
 // Other palaces retain their canonical released/unknown state independently of the 04a source witness.
 // The preserved Dậu/Canh context is not a claim that every other registered reading is a settled negative.
 // When body.availability is not_evaluable while some palace has per-star readings, undetermined status is scoped to the affected palaces rather than Mệnh alone.
 // Whole-chart availability is the committed release state of feature/chinhtinh: other palaces' released readings
 // (e.g. Thiên Lương at Thiên Di, Thất Sát at Tật Ách, Thiên Phủ at Nô Bộc) or not_evaluable cells set it, never 04a.
 // Phase 13 CO1-NONNET & Scope-009 releases unlocked readings on other palaces of hoi_non_canh (now 'released'),
 // while Mệnh Thiên Đồng 04a remains strictly absent on non-Canh and Dậu/Canh charts.
 const expectedAvailability={hoi_canh_female:'released',hoi_canh_male_peer:'released',hoi_non_canh:'released',dau_canh_not_prose:'released'};
 expect(body.availability).toBe(expectedAvailability[f.id]);
 const unknown=body.availability==='not_evaluable';
 const menhPalace=body.palaces.find(p=>p.palaceId==='menh');
 const menhReadings=menhPalace.readings;
 if(unknown)expect(menhReadings).toEqual([]);
 const chartWideUnknown=unknown&&!body.palaces.some(p=>p.readings.length>0);
 const menhUnknown=chartWideUnknown||menhReadings.some(r=>r.availability==='not_evaluable')||(menhPalace.supportingSummary?.notEvaluableCount??0)>0;
 const menhHasSupporting=(menhPalace.supportingSummary?.releasedCount??0)>0;
 expect(menhReadings.filter(r=>r.availability==='released')).toHaveLength(f.proseNecessaryMatch?1:0);
 if(f.proseNecessaryMatch)expect(within(panel).getByRole('region',{name:/Thiên Đồng tại cung/})).toBeVisible();
 else{
  expect(within(panel).getByText(menhUnknown?/Chưa đủ dữ liệu chắc chắn để đánh giá đầy đủ/:menhHasSupporting?/Chưa có diễn giải chính tinh đã phát hành tại cung Mệnh/:/Chưa có diễn giải đã phát hành phù hợp với cung Mệnh/)).toBeVisible();
  expect(within(panel).queryByRole('region',{name:/Thiên Đồng tại cung/})).not.toBeInTheDocument();
  if(unknown&&!chartWideUnknown){
   const undeterminedPalace=body.palaces.find(p=>p.readings.some(r=>r.availability==='not_evaluable'));
   expect(undeterminedPalace).toBeTruthy();
   fireEvent.change(within(panel).getByLabelText('Cung đang đọc'),{target:{value:undeterminedPalace.palaceId}});
   expect(within(panel).getByText(/Chưa đủ dữ liệu chắc chắn để đánh giá đầy đủ/)).toBeVisible();
  }
 }
 expect(JSON.stringify(body)).not.toMatch(/sourceRevision|reviewerId|contentDigest|"input"|"name"/u);
 expect(panel.textContent).not.toMatch(/B19D19|M3:menh:thien_dong|若在亥地|不宜六庚|ENCODABLE_PENDING_RESEARCH/);
},15000);
