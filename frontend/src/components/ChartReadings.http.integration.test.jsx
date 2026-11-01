/* global Buffer */
// Actual mounted HTTP -> strict public client -> chart/selected-star/time UI.
// Canonical committed release, without synthetic approvals or publication changes.
import {beforeAll,afterAll,it,expect,vi} from 'vitest';
import {cleanup,render,screen,within,waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {fork} from 'node:child_process';
import http from 'node:http';
import {fileURLToPath,URL as NodeURL} from 'node:url';
import TuViWorkspace from './TuViWorkspace';
import {committedReleasedCount} from '../test/v3CommittedArtifact';
import {openAdvancedTools} from '../test/uxControls';
import {TIME_TEXT} from '../tuvi/vocabulary';
let child,host;
beforeAll(async()=>{
 host=await new Promise((resolve,reject)=>{
  child=fork(fileURLToPath(new NodeURL('../test/m2PrerequisiteHost.mjs',import.meta.url)),[],{stdio:['ignore','ignore','pipe','ipc'],execArgv:[]});
  const timer=setTimeout(()=>{child.kill();reject(Error('Public fixture host deadline'));},30000);
  child.once('message',value=>{clearTimeout(timer);resolve(value);});child.once('exit',code=>{clearTimeout(timer);reject(Error(`Fixture host exit ${code}`));});
 });
},35000);
afterAll(async()=>{cleanup();vi.unstubAllGlobals();if(child?.connected){const exited=new Promise(resolve=>child.once('exit',resolve));child.send('close');await exited;}});
it('shows real source-bound chart readings, reuses them in the inspector and keeps computed periods separate from temporal prose',async()=>{
 const calls=[];
 vi.stubGlobal('fetch',(url,options={})=>{
  const pathname=new URL(url,'http://localhost').pathname;
  calls.push({pathname,body:JSON.parse(options.body??'null')});
  return new Promise((resolve,reject)=>{
   const request=http.request(host.url+pathname,{method:options.method??'GET',headers:options.headers,signal:options.signal},response=>{
    const chunks=[];response.on('data',part=>chunks.push(part));response.on('end',()=>resolve(new Response(Buffer.concat(chunks),{status:response.statusCode,headers:{'content-type':'application/json'}})));
   });request.on('error',reject);request.end(options.body);
  });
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
