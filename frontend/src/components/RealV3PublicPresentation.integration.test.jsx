/* global Buffer */
// Real public HTTP fixture -> strict client -> existing selected-star panel, no local/private preview transport.
import {beforeAll,afterAll,it,expect,vi} from 'vitest';
import {render,screen,waitFor,within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {fork} from 'node:child_process';
import {fileURLToPath,URL as NodeURL} from 'node:url';
import http from 'node:http';
import TuViChart from './TuViChart';
import {committedAuthorizedReleased,committedAuthorizedReleasedCount} from '../test/v3CommittedArtifact';
const canonicalReading=(starId,palace)=>{
 const record=committedAuthorizedReleased.find(c=>c.publicContent.starId===starId&&c.publicContent.palace===palace);
 expect(record).toBeDefined();
 return {...record.publicContent,applicability:'APPLIES',provenance:record.provenance};
};
let child,host;
beforeAll(async()=>{
 host=await new Promise((resolve,reject)=>{child=fork(fileURLToPath(new NodeURL('../test/v3PublicHost.mjs',import.meta.url)),[],{stdio:['ignore','ignore','pipe','ipc'],execArgv:[]});const timer=setTimeout(()=>{child.kill();reject(Error('Public fixture host startup deadline'));},90000);child.once('message',data=>{clearTimeout(timer);resolve(data);});child.once('exit',code=>{clearTimeout(timer);reject(Error(`Public fixture host exited ${code}`));});});
},95000);
afterAll(async()=>{vi.unstubAllGlobals();if(child&&!child.killed&&child.connected){try{const exited=new Promise(resolve=>child.once('exit',resolve));child.send('close');await exited;}catch{ /* IPC already closed */ }}});
it('renders canonical released source content from the real selected star with full adverse conditions',async()=>{
 expect(host.releasedCount).toBe(committedAuthorizedReleasedCount);
 const expected=canonicalReading('tham_lang','phuc_duc');const calls=[];
 vi.stubGlobal('fetch',(url,options={})=>{
  calls.push({url,body:JSON.parse(options.body??'null')});
  if(!String(url).endsWith('/api/released-interpretations/v3'))return Promise.resolve(new Response('{}',{status:404}));
  return new Promise((resolve,reject)=>{const request=http.request(host.url+'/api/released-interpretations/v3',{method:'POST',headers:options.headers,signal:options.signal},response=>{const chunks=[];response.on('data',part=>chunks.push(part));response.on('end',()=>{const text=Buffer.concat(chunks).toString();calls.at(-1).response=JSON.parse(text);resolve(new Response(text,{status:response.statusCode}));});});request.on('error',reject);request.end(options.body);});
 });
 const view=render(<TuViChart {...host.chart} userInfo={{...host.input,name:'PRIVATE_NAME_NOT_SENT'}}/>);
 await userEvent.click(view.container.querySelector('[data-star-key*=":tham_lang:"]'));
 const panel=await screen.findByRole('region',{name:/Tham Lang tại cung.*diễn giải đã phát hành/});
 expect(calls[0].response.interpretations).toContainEqual(expected);
 for(const paragraph of expected.paragraphs)expect(within(panel).getByText(paragraph)).toBeVisible();
 expect(within(panel).getByText(/Hung/)).toBeVisible();expect(within(panel).getByText(/^Toàn Thư ghi:/)).toBeVisible();
 expect(within(panel).getByText('Điều kiện:')).toBeVisible();expect(within(panel).getByText('Loại trừ:')).toBeVisible();expect(within(panel).getByText('Lưu ý:')).toBeVisible();
 expect(within(panel).getByText(/Tham Lang và Liêm Trinh cùng ở cung Phúc Đức/)).toBeVisible();
 expect(within(panel).getByText(/Còn điểm chưa thống nhất/)).toBeVisible();expect(within(panel).getByText(/bản chép nguồn chưa được đối chiếu/)).toBeVisible();
 expect(panel.textContent).not.toMatch(/P2:|CSI-v|v3u-|docs\/|reviewer|rights|勞心不安/u);
 const summary=within(panel).getByText('Chi tiết và nguồn');await userEvent.click(summary);expect(within(panel).getByText(/Chữ “đồng”/)).toBeVisible();
 const request=calls.find(c=>String(c.url).endsWith('/api/released-interpretations/v3'));expect(request.body.input).not.toHaveProperty('name');expect(request.body.selection).toEqual({starId:'tham_lang',palaceId:'phuc_duc'});
 expect(calls).toHaveLength(1);expect(screen.getByRole('button',{name:/Kiến thức chung về sao/})).toHaveAttribute('aria-expanded','false');
 await userEvent.click(view.container.querySelector('[data-star-key*=":tu_vi:"]'));
 await waitFor(()=>expect(screen.queryByRole('region',{name:/Tham Lang tại cung.*diễn giải đã phát hành/})).not.toBeInTheDocument());
 expect(screen.queryByText(/Toàn Thư ghi: Tham Lang/)).not.toBeInTheDocument();view.unmount();
},25000);

it('canonical cohort panels render real HTTP released source content and clear stale selections',async()=>{
 const responses=[];
 vi.stubGlobal('fetch',(url,options={})=>new Promise((resolve,reject)=>{const request=http.request(host.url+'/api/released-interpretations/v3',{method:'POST',headers:options.headers,signal:options.signal},response=>{const chunks=[];response.on('data',part=>chunks.push(part));response.on('end',()=>{const text=Buffer.concat(chunks).toString();responses.push(JSON.parse(text));resolve(new Response(text,{status:response.statusCode}));});});request.on('error',reject);request.end(options.body);}));
 const cases=[
  [0,'vu_khuc','thien_di','Vũ Khúc',/Hung/,/Chỉ cần một trong hai sao/],
  [1,'thien_luong','no_boc','Thiên Lương',/Hung/,/Thiên Lương và Thiên Cơ phải cùng ở cung Nô Bộc/],
  [2,'thien_tuong','quan_loc','Thiên Tướng',/Cát hung lẫn lộn/,/Thiên Tướng và Vũ Khúc phải cùng ở cung Quan Lộc/],
  [3,'vu_khuc','thien_di','Vũ Khúc',/Hung/,/Chỉ cần một trong hai sao/]
 ];
 for(const [i,key,palace,name,polarity,condition] of cases){
  const expected=canonicalReading(key,palace);
  const view=render(<TuViChart {...host.charts[i]} userInfo={host.inputs[i]}/>);
  await userEvent.click(view.container.querySelector(`[data-star-key*=" :${key}:"]`.replace(' ','')));
  const panel=await screen.findByRole('region',{name:new RegExp(`${name} tại cung.*diễn giải đã phát hành`)});
  expect(responses.at(-1).interpretations).toContainEqual(expected);
  for(const paragraph of expected.paragraphs)expect(within(panel).getByText(paragraph)).toBeVisible();
  expect(within(panel).getByText(polarity)).toBeVisible();expect(within(panel).getByText(condition)).toBeVisible();
  if(key==='vu_khuc'){expect(within(panel).getByText('Sao nêu trong điều kiện: Thất Sát, Phá Quân.')).toBeVisible();expect(panel.textContent).not.toContain('Đồng cung: Thất Sát, Phá Quân');}
  for(const label of ['Điều kiện:','Loại trừ:','Lưu ý:'])expect(within(panel).getByText(label)).toBeVisible();
  expect(within(panel).getByText(/bản chép nguồn chưa được đối chiếu/)).toBeVisible();
  await userEvent.click(view.container.querySelector('[data-star-key*=" :tu_vi:"]'.replace(' ','')));
  await waitFor(()=>expect(screen.queryByRole('region',{name:new RegExp(`${name} tại cung.*diễn giải đã phát hành`)})).not.toBeInTheDocument());
  for(const paragraph of expected.paragraphs)expect(screen.queryByText(paragraph)).not.toBeInTheDocument();view.unmount();
 }
},25000);
