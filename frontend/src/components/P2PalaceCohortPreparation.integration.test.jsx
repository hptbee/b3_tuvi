/* global Buffer */
// Real /2 HTTP -> existing chart selection/panel. Synthetic authorization+dispatch is NOT canonical publication.
import {beforeAll,afterAll,afterEach,it,expect,vi} from 'vitest';
import {render,screen,within,cleanup,waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {fork} from 'node:child_process';
import {readFileSync} from 'node:fs';
import http from 'node:http';
import {fileURLToPath,URL as NodeURL} from 'node:url';
import TuViChart from './TuViChart';
import {committedAuthorizedReleased,committedReleased} from '../test/v3CommittedArtifact.js';
import {API_BASE} from '../apiBase.js';
const drafts=JSON.parse(readFileSync(fileURLToPath(new NodeURL('../../../docs/engineering/release-preparation/p2-palaces-cohort-1/candidates.authored.json',import.meta.url)),'utf8'));
let child,host;
beforeAll(async()=>{
 host=await new Promise((resolve,reject)=>{child=fork(fileURLToPath(new NodeURL('../test/p2PalaceCohortHost.mjs',import.meta.url)),[],{stdio:['ignore','ignore','pipe','ipc'],execArgv:[]});const timer=setTimeout(()=>{child.kill();reject(Error('Cohort fixture startup timeout'));},90000);child.once('message',d=>{clearTimeout(timer);resolve(d);});child.once('exit',code=>{clearTimeout(timer);reject(Error(`Cohort fixture exited ${code}`));});});
},95000);
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
afterAll(async()=>{if(child&&!child.killed&&child.connected){try{const exited=new Promise(resolve=>child.once('exit',resolve));child.send('close');await exited;}catch{ /* IPC already closed */ }}});
function bridge(base){return (url,options={})=>new Promise((resolve,reject)=>{expect(url).toBe(`${API_BASE}/api/released-interpretations/v3`);const target=new NodeURL(url,'http://localhost');expect(target.pathname+target.search).toBe('/api/released-interpretations/v3');expect(options.method).toBe('POST');const request=http.request(base+target.pathname,{method:options.method,headers:options.headers,signal:options.signal},response=>{const chunks=[];response.on('data',part=>chunks.push(part));response.on('end',()=>resolve(new Response(Buffer.concat(chunks).toString(),{status:response.statusCode})));});request.on('error',reject);request.end(options.body);});}
const positives=['thai_am-positive','cu_mon-positive'];
function clickStar(view,star){const element=view.container.querySelector(`[data-star-key*=":${star}:"]`);expect(element).toBeTruthy();return userEvent.click(element);}
it('canonical HTTP renders only approved content; preregistration drafts remain unavailable',async()=>{
 expect(host.canonicalReleasedCount).toBe(committedAuthorizedReleased.length);
 expect(host.canonicalReleased).toEqual(committedReleased);const calls=[],responses=[];
 vi.stubGlobal('fetch',async(url,options)=>{calls.push(JSON.parse(options.body));const response=await bridge(host.canonicalUrl)(url,options);responses.push(await response.clone().json());return response;});
 for(const [index,id] of positives.entries()){const f=host.cases.find(f=>f.id===id),view=render(<TuViChart {...host.charts[id]} userInfo={f.input}/>);await clickStar(view,f.starId);
  await waitFor(()=>expect(responses).toHaveLength(index+1),{timeout:10000});const allowed=host.canonicalReleased.filter(r=>r.publicContent.starId===f.starId&&r.publicContent.palace===f.facts.palaceId);
  if(!allowed.length){expect(responses[index].availability).toBe('no_applicable');expect(responses[index].interpretations).toEqual([]);await waitFor(()=>expect(screen.queryByRole('region',{name:/diễn giải đã phát hành/})).not.toBeInTheDocument());expect(view.container.textContent).not.toMatch(/Toàn Thư luận Liêm Trinh|cực mỹ|trước không có, về sau có/);}
  else {
   expect(['released','no_applicable','not_evaluable']).toContain(responses[index].availability);
   if(responses[index].availability==='released'){expect(responses[index].interpretations.length).toBeGreaterThan(0);for(const item of responses[index].interpretations)expect(allowed.some(r=>JSON.stringify(Object.fromEntries(Object.keys(r.publicContent).map(k=>[k,item[k]])))===JSON.stringify(r.publicContent))).toBe(true);}
   else{expect(responses[index].interpretations).toEqual([]);await waitFor(()=>expect(screen.queryByRole('region',{name:/diễn giải đã phát hành/})).not.toBeInTheDocument());expect(view.container.textContent).not.toMatch(/cực mỹ|trước không có, về sau có/);}
  }
  expect(screen.getByRole('button',{name:/Kiến thức chung về sao/})).toHaveAttribute('aria-expanded','false');view.unmount();
 }
 expect(calls).toHaveLength(2);for(const c of calls)expect(c.input.name).toBeUndefined();
});
it('synthetic test permission/dispatch shows both exact source clauses and qualifications through the existing panel',async()=>{
 vi.stubGlobal('fetch',bridge(host.syntheticUrl));
 const expected=[['thai_am','Thái Âm',/Cát/,/cực mỹ/],['cu_mon','Cự Môn',/Cát hung lẫn lộn/,/trước không có, về sau có/]];
 for(const [star,name,polarity,words] of expected){const f=host.cases.find(f=>f.id===star+'-positive'),view=render(<TuViChart {...host.charts[f.id]} userInfo={f.input}/>);await clickStar(view,star);
  const panel=await screen.findByRole('region',{name:new RegExp(name+' tại cung.*diễn giải đã phát hành')});expect(within(panel).getByText(polarity)).toBeVisible();const paragraph=drafts.candidates.find(c=>c.anchors.hostStarId===star).editorial.paragraphs[0];expect(within(panel).getByText(paragraph)).toBeVisible();expect(paragraph).toMatch(words);
  for(const label of ['Điều kiện:','Loại trừ:','Lưu ý:'])expect(within(panel).getByText(label)).toBeVisible();expect(within(panel).getByText(/bản chép nguồn chưa được đối chiếu/)).toBeVisible();
  expect(panel.textContent).not.toMatch(/P2:|CSI-D-|v3u-|docs\/|reviewer|源/u);
  await userEvent.click(within(panel).getByText('Chi tiết và nguồn'));expect(panel.querySelector('details')).toHaveAttribute('open');expect(panel.querySelector('details').textContent).toContain('không phải kết luận cho toàn cung');view.unmount();
 }
},25000);
it('chart change clears the selected-star result and cannot show stale source prose on another natal chart',async()=>{
 vi.stubGlobal('fetch',bridge(host.syntheticUrl));const positive=host.cases.find(f=>f.id==='thai_am-positive'),negative=host.cases.find(f=>f.id==='thai_am-negative');
 const view=render(<TuViChart {...host.charts[positive.id]} userInfo={positive.input}/>);await clickStar(view,'thai_am');await screen.findByRole('region',{name:/Thái Âm tại cung.*diễn giải đã phát hành/});
 view.rerender(<TuViChart {...host.charts[negative.id]} userInfo={negative.input}/>);await waitFor(()=>expect(screen.queryByText(/cực mỹ/)).not.toBeInTheDocument());
 await clickStar(view,'thai_am');await waitFor(()=>expect(screen.queryByRole('region',{name:/diễn giải đã phát hành/})).not.toBeInTheDocument());
});
