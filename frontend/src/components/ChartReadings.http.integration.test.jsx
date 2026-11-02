/* global Buffer */
// Actual mounted HTTP -> strict public client -> chart/selected-star/time UI.
// Canonical committed release, without synthetic approvals or publication changes.
import {beforeAll,afterAll,afterEach,it,expect,vi} from 'vitest';
import {cleanup,render,screen,within,waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {fork} from 'node:child_process';
import http from 'node:http';
import {fileURLToPath,URL as NodeURL} from 'node:url';
import {readFileSync} from 'node:fs';
import TuViWorkspace from './TuViWorkspace';
import {committedReleasedCount} from '../test/v3CommittedArtifact';
import {openAdvancedTools} from '../test/uxControls';
import {TIME_TEXT} from '../tuvi/vocabulary';
import {UNDETERMINED_NOTE} from './ReleasedV3Readings';
let child,host;
const artifact=JSON.parse(readFileSync(new NodeURL('../../../backend/src/knowledge/v3Release/v3-release.v1.json',import.meta.url),'utf8'));
const remote=(pathname,options={})=>new Promise((resolve,reject)=>{
 const request=http.request(host.url+pathname,{method:options.method??'GET',headers:options.headers,signal:options.signal},response=>{
  const chunks=[];response.on('data',part=>chunks.push(part));response.on('end',()=>resolve(new Response(Buffer.concat(chunks),{status:response.statusCode,headers:{'content-type':'application/json'}})));
 });request.on('error',reject);request.end(options.body);
});
beforeAll(async()=>{
 host=await new Promise((resolve,reject)=>{
  child=fork(fileURLToPath(new NodeURL('../test/m2PrerequisiteHost.mjs',import.meta.url)),[],{stdio:['ignore','ignore','pipe','ipc'],execArgv:[]});
  const timer=setTimeout(()=>{child.kill();reject(Error('Public fixture host deadline'));},30000);
  child.once('message',value=>{clearTimeout(timer);resolve(value);});child.once('exit',code=>{clearTimeout(timer);reject(Error(`Fixture host exit ${code}`));});
 });
},35000);
afterAll(async()=>{cleanup();vi.unstubAllGlobals();if(child?.connected){const exited=new Promise(resolve=>child.once('exit',resolve));child.send('close');await exited;}});
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
it('shows real source-bound chart readings, reuses them in the inspector and keeps computed periods separate from temporal prose',async()=>{
 const calls=[];
 vi.stubGlobal('fetch',(url,options={})=>{
  const pathname=new URL(url,'http://localhost').pathname;
  calls.push({pathname,body:JSON.parse(options.body??'null')});
  return remote(pathname,options);
 });
 expect(host.realReleased).toBe(committedReleasedCount);
 const input=host.cases.find(c=>c.id==='positive-that-sat').input;
 const user=userEvent.setup(),view=render(<TuViWorkspace chartData={host.charts['positive-that-sat']} userInfo={{...input,name:'SYN_PRIVATE_NAME'}}/>);
 const panel=screen.getByRole('region',{name:'Diễn giải theo cung'});
 await waitFor(()=>expect(within(panel).queryByText(/Đang tải diễn giải/)).not.toBeInTheDocument(),{timeout:15000});
 await user.selectOptions(within(panel).getByRole('combobox',{name:'Cung đang đọc'}),'thien_di');
 const released=await within(panel).findByRole('region',{name:/Vũ Khúc tại cung.*diễn giải đã phát hành/},{timeout:15000});
 expect(within(released).getByText(/Hung/)).toBeVisible();expect(within(released).getByText(/Thất Sát hoặc với Phá Quân/)).toBeVisible();
 for(const label of ['Điều kiện:','Loại trừ:','Lưu ý:'])expect(within(released).getByText(label)).toBeVisible();
 expect(released.textContent).not.toMatch(/P2:|CSI-v|docs\/|reviewer|sourceRevision/u);
 await user.click(view.container.querySelector('[data-star-key*=":vu_khuc:"]'));
 const dialog=screen.getByRole('dialog');expect(within(dialog).getByRole('region',{name:/Vũ Khúc tại cung.*diễn giải đã phát hành/})).toBeVisible();
 expect(calls.filter(c=>c.pathname==='/api/released-interpretations/v3/chart')).toHaveLength(1);
 expect(calls.filter(c=>c.pathname==='/api/released-interpretations/v3')).toHaveLength(0);
 expect(calls.find(c=>c.pathname.endsWith('/v3/chart')).body.input).not.toHaveProperty('name');
 await user.keyboard('{Escape}');
 await openAdvancedTools(user);
 await user.selectOptions(screen.getByRole('combobox',{name:'Hồ sơ Đại hạn'}),'iztro-pinned-menh-cuc-decadal');
 await user.type(screen.getByRole('spinbutton',{name:'Tuổi mụ cho Đại hạn'}),'12');
 await user.click(screen.getByRole('button',{name:'Áp dụng tuổi mụ Đại hạn'}));
 await user.click(await screen.findByRole('button',{name:TIME_TEXT.focusMajor}));
 const temporal=within(panel).getByRole('region',{name:'Diễn giải và bối cảnh vận hạn'});
 expect(within(temporal).getByText(/tuổi mụ 12/)).toBeVisible();
 expect(within(temporal).getByText(/không áp dụng thành lời luận cho thời kỳ/)).toBeVisible();
 expect(within(temporal).getByText(/Chưa có diễn giải vận hạn đã phát hành/)).toBeVisible();
 expect(calls.filter(c=>c.pathname.endsWith('/v3/chart'))).toHaveLength(1);
 await user.click(screen.getByRole('button',{name:TIME_TEXT.clearMajor}));
 await waitFor(()=>expect(within(temporal).queryByText(/tuổi mụ 12/)).not.toBeInTheDocument());
 view.unmount();
},25000);

// Literal engine-cast witnesses shared with the backend contract regression, never synthetic approvals.
const birth=(day,month,year,hour,gender)=>({day,month,year,hour,gender});
it.each([
 ['04a only',birth(17,11,1995,18,-1),['04a'],false,'released'],
 ['04a then 07',birth(22,11,1996,20,-1),['04a','07'],false,'released'],
 ['05 then 10a',birth(6,1,1974,14,1),['05','10a'],false,'released'],
 ['10a then 12',birth(27,3,1996,6,1),['10a','12'],false,'released'],
 ['14 with convention-dependent sibling',birth(26,8,1964,21,1),['14'],true,'released'],
 ['10a with contested sibling',birth(12,9,1974,16,1),['10a'],true,'released'],
 ['only convention-dependent',birth(21,8,1993,17,1),[],false,'not_evaluable'],
 ['star outside Menh',birth(10,3,1993,12,1),[],false,'no_applicable'],
 ['uncertain calendar',birth(7,7,1967,18,1),[],false,'not_evaluable']
])('canonical /2 Workspace: %s',async(label,input,ids,undetermined,availability)=>{
 const options={method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(input)};
 const response=await remote('/api/charts/generate',options);expect(response.status).toBe(200);
 const chart=await response.json(),calls=[];let batch;
 vi.stubGlobal('fetch',async(url,request={})=>{
  const pathname=new URL(url,'http://localhost').pathname;calls.push({pathname,body:JSON.parse(request.body??'null')});
  const result=await remote(pathname,request);
  if(pathname.endsWith('/v3/chart'))batch=await result.clone().json();
  return result;
 });
 const view=render(<TuViWorkspace chartData={chart} userInfo={{...input,name:'SYN_PRIVATE_NAME'}}/>);
 const panel=screen.getByRole('region',{name:'Diễn giải theo cung'});
 await waitFor(()=>expect(batch?.schema).toBe('b3.v3-public-chart-readings/2'),{timeout:10000});
 const selection=batch.palaces.find(p=>p.palaceId==='menh').readings.find(r=>r.selection.starId==='pha_quan');
 if(ids.length){
  expect(selection.availability).toBe(availability);expect(selection.undetermined).toBe(undetermined);
  const expected=ids.map(id=>artifact.candidates.find(c=>c.candidateId==='v3u-'+Buffer.from('P2M3:pha_quan:menh:'+id).toString('base64url')).publicContent);
  const released=await within(panel).findByRole('region',{name:/Phá Quân tại cung.*diễn giải đã phát hành/});
  const articles=within(released).getAllByRole('article');expect(articles).toHaveLength(expected.length);
  expected.forEach((c,i)=>{for(const text of [...c.paragraphs,c.conditionVi,c.exclusionVi,c.cautionVi,c.attributionVi,c.sourceDisclosureVi])expect(articles[i].textContent).toContain(text);});
  expect(Boolean(within(released).queryByText(UNDETERMINED_NOTE))).toBe(undetermined);
  await userEvent.click(view.container.querySelector('[data-star-key*=":pha_quan:"]'));
  const inspector=within(screen.getByRole('dialog')).getByRole('region',{name:/Phá Quân tại cung.*diễn giải đã phát hành/});
  expect(within(inspector).getAllByRole('article')).toHaveLength(expected.length);
  expect(Boolean(within(inspector).queryByText(UNDETERMINED_NOTE))).toBe(undetermined);
 }else{
  if(selection)expect(selection.availability).toBe('not_evaluable');
  expect(within(panel).queryByRole('region',{name:/Phá Quân tại cung.*diễn giải đã phát hành/})).not.toBeInTheDocument();
 }
 expect(batch.formations).toEqual({availability:'withheld',interpretation:null,method:'NONE'});
 expect(batch.synthesis).toEqual({availability:'withheld',interpretation:null,method:'NONE'});
 expect(calls.filter(c=>c.pathname.endsWith('/v3/chart'))).toHaveLength(1);
 expect(calls.filter(c=>c.pathname==='/api/released-interpretations/v3')).toHaveLength(0);
 expect(calls.find(c=>c.pathname.endsWith('/v3/chart')).body.input).not.toHaveProperty('name');
 expect(panel.textContent).not.toMatch(/P2M3:|v3u-|ai-reviews|SYN_PRIVATE_NAME/);
 view.unmount();
},25000);
