/* global Buffer */
// Real public HTTP fixture -> strict client -> existing selected-star panel, no local/private preview transport.
import {beforeAll,afterAll,it,expect,vi} from 'vitest';
import {render,screen,waitFor,within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {fork} from 'node:child_process';
import {fileURLToPath,URL as NodeURL} from 'node:url';
import http from 'node:http';
import TuViChart from './TuViChart';
import {committedReleasedCount,committedTotalCount,committedUnservedIds} from '../test/v3CommittedArtifact';
let child,host;
beforeAll(async()=>{
 host=await new Promise((resolve,reject)=>{child=fork(fileURLToPath(new NodeURL('../test/v3PublicHost.mjs',import.meta.url)),[],{stdio:['ignore','ignore','pipe','ipc'],execArgv:[]});const timer=setTimeout(()=>{child.kill();reject(Error('Public fixture host startup deadline'));},30000);child.once('message',data=>{clearTimeout(timer);resolve(data);});child.once('exit',code=>{clearTimeout(timer);reject(Error(`Public fixture host exited ${code}`));});});
},35000);
afterAll(async()=>{vi.unstubAllGlobals();if(child?.connected){const exited=new Promise(resolve=>child.once('exit',resolve));child.send('close');await exited;}});
it('synthetic cohort is rendered from real selected star with full adverse conditions/source, separately from the committed release',async()=>{
 expect(host.realReleased).toBe(committedReleasedCount-committedUnservedIds.length);
 // The fixture's `now` predates the D-8a adoption: its twelve declared records (eleven D-8a plus Thiên Cơ 03a under D8-REG) are not authorized, and 04a is held by the rights-wording gate.
 const preAdoptionUnits=['M3:menh:tham_lang:05a','M3:menh:thien_luong:02','M3:menh:thien_luong:07a','M3:menh:that_sat:19',
  'P2M3:pha_quan:menh:02','P2M3:pha_quan:menh:03','P2M3:pha_quan:menh:24a','P2M3:vu_khuc:menh:02',
  'M3:menh:cu_mon:08d','M3:menh:thien_tuong:02','M3:menh:thai_am:02','M3:menh:thien_co:03a'];
 expect(host.declaredUnitIds).toEqual(preAdoptionUnits);
 expect(host.fixtureReleased).toBe(committedTotalCount-preAdoptionUnits.length-1);const calls=[];
 vi.stubGlobal('fetch',(url,options={})=>{
  calls.push({url,body:JSON.parse(options.body??'null')});
  if(!String(url).endsWith('/api/released-interpretations/v3'))return Promise.resolve(new Response('{}',{status:404}));
  return new Promise((resolve,reject)=>{const request=http.request(host.url+'/api/released-interpretations/v3',{method:'POST',headers:options.headers,signal:options.signal},response=>{const chunks=[];response.on('data',part=>chunks.push(part));response.on('end',()=>resolve(new Response(Buffer.concat(chunks).toString(),{status:response.statusCode})));});request.on('error',reject);request.end(options.body);});
 });
 const view=render(<TuViChart {...host.chart} userInfo={{...host.input,name:'SYN not sent'}}/>);
 await userEvent.click(view.container.querySelector('[data-star-key*=":tham_lang:"]'));
 const panel=await screen.findByRole('region',{name:/Tham Lang tại cung.*diễn giải đã phát hành/});
 expect(within(panel).getByText(/Hung/)).toBeVisible();expect(within(panel).getByText(/^Toàn Thư ghi:/)).toBeVisible();
 expect(within(panel).getByText('Điều kiện:')).toBeVisible();expect(within(panel).getByText('Loại trừ:')).toBeVisible();expect(within(panel).getByText('Lưu ý:')).toBeVisible();
 expect(within(panel).getByText(/Tham Lang và Liêm Trinh cùng ở cung Phúc Đức/)).toBeVisible();
 expect(within(panel).getByText(/Còn điểm chưa thống nhất/)).toBeVisible();expect(within(panel).getByText(/bản chép nguồn chưa được đối chiếu/)).toBeVisible();
 expect(panel.textContent).not.toMatch(/P2:|CSI-v|v3u-|docs\/|reviewer|rights|勞心不安/u);
 const summary=within(panel).getByText('Chi tiết và nguồn');await userEvent.click(summary);expect(within(panel).getByText(/Chữ “đồng”/)).toBeVisible();
 const request=calls.find(c=>String(c.url).endsWith('/api/released-interpretations/v3'));expect(request.body.input).not.toHaveProperty('name');expect(request.body.selection).toEqual({starId:'tham_lang',palaceId:'phuc_duc'});
 expect(calls).toHaveLength(1);expect(screen.getByRole('button',{name:/Kiến thức chung về sao/})).toHaveAttribute('aria-expanded','false');
 await userEvent.click(view.container.querySelector('[data-star-key*=":tu_vi:"]'));
 await waitFor(()=>expect(screen.queryByRole('region',{name:/diễn giải đã phát hành/})).not.toBeInTheDocument());
 expect(screen.queryByText(/Toàn Thư ghi: Tham Lang/)).not.toBeInTheDocument();view.unmount();
},25000);

it('cohort panels render real HTTP synthetic approvals and clear stale selections',async()=>{
 vi.stubGlobal('fetch',(url,options={})=>new Promise((resolve,reject)=>{const request=http.request(host.url+'/api/released-interpretations/v3',{method:'POST',headers:options.headers,signal:options.signal},response=>{const chunks=[];response.on('data',part=>chunks.push(part));response.on('end',()=>resolve(new Response(Buffer.concat(chunks).toString(),{status:response.statusCode})));});request.on('error',reject);request.end(options.body);}));
 const cases=[
  [0,'vu_khuc','Vũ Khúc',/Hung/,/Chỉ cần một trong hai sao/],
  [1,'thien_luong','Thiên Lương',/Hung/,/Thiên Lương và Thiên Cơ phải cùng ở cung Nô Bộc/],
  [2,'thien_tuong','Thiên Tướng',/Cát hung lẫn lộn/,/Thiên Tướng và Vũ Khúc phải cùng ở cung Quan Lộc/],
  [3,'vu_khuc','Vũ Khúc',/Hung/,/Chỉ cần một trong hai sao/]
 ];
 for(const [i,key,name,polarity,condition] of cases){
  const view=render(<TuViChart {...host.charts[i]} userInfo={host.inputs[i]}/>);
  await userEvent.click(view.container.querySelector(`[data-star-key*=" :${key}:"]`.replace(' ','')));
  const panel=await screen.findByRole('region',{name:new RegExp(`${name} tại cung.*diễn giải đã phát hành`)});
  expect(within(panel).getByText(polarity)).toBeVisible();expect(within(panel).getByText(condition)).toBeVisible();
  if(key==='vu_khuc'){expect(within(panel).getByText('Sao nêu trong điều kiện: Thất Sát, Phá Quân.')).toBeVisible();expect(panel.textContent).not.toContain('Đồng cung: Thất Sát, Phá Quân');}
  for(const label of ['Điều kiện:','Loại trừ:','Lưu ý:'])expect(within(panel).getByText(label)).toBeVisible();
  expect(within(panel).getByText(/bản chép nguồn chưa được đối chiếu/)).toBeVisible();
  await userEvent.click(view.container.querySelector('[data-star-key*=" :tu_vi:"]'.replace(' ','')));
  await waitFor(()=>expect(screen.queryByRole('region',{name:/diễn giải đã phát hành/})).not.toBeInTheDocument());view.unmount();
 }
},25000);
