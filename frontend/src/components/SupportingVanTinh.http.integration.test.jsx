/* global Buffer */
// Actual canonical HTTP -> strict supporting client -> existing React selected-star disclosure.
import {beforeAll,afterAll,it,expect} from 'vitest';
import http from 'node:http';
import fs from 'node:fs';
import {URL as NodeURL} from 'node:url';
import {createRequire} from 'node:module';
import {render,screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StarQuickView from './StarQuickView';
import {createStarKnowledgeClient} from '../tuvi/starKnowledge';
const loadApp=createRequire(import.meta.url)('../../../backend/test/fixtures/loadApp.cjs');
// The committed artifact decides each star's publication state, so a test cannot drift from it.
const ARTIFACT=JSON.parse(fs.readFileSync(new NodeURL('../../../backend/src/knowledge/stars/supporting-star-release.v1.json',import.meta.url),'utf8'));
const RELEASED=new Set(ARTIFACT.stars.filter(s=>s.publication==='released').map(s=>s.starId));
const committed=starId=>ARTIFACT.stars.find(s=>s.starId===starId);
let server,url;
beforeAll(async()=>{const {createApp}=await loadApp();server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});url=`http://127.0.0.1:${server.address().port}`;});
afterAll(async()=>{if(server)await new Promise(resolve=>server.close(resolve));});
it.each([['van_tinh','Văn Tinh']])('keeps canonical %s current publication state through real HTTP and React',async(starId,name)=>{
 const responses=[];
 const client=createStarKnowledgeClient({fetcher:(endpoint,options)=>new Promise((resolve,reject)=>{const request=http.request(endpoint,{method:options.method,headers:options.headers,signal:options.signal},response=>{const chunks=[];response.on('data',part=>chunks.push(part));response.on('end',()=>{const text=Buffer.concat(chunks).toString();responses.push(JSON.parse(text));resolve(new Response(text,{status:response.statusCode,headers:response.headers}));});});request.on('error',reject);request.end();}),endpointForSupportingStar:id=>`${url}/api/supporting-stars/${id}`});
 const star={key:'1:'+starId,starId,name,list:'minor',category:'phu_tinh'};
 const view=render(<StarQuickView star={star} palace={{id:1,cungName:'MỆNH',branchName:'Tý'}} client={client}/>);
 await userEvent.click(screen.getByRole('button',{name:/Kiến thức chung về sao/}));
 if(RELEASED.has(starId)){
  expect(committed(starId).publication).toBe('released');
  const overview=committed(starId).publicContent.sections.find(s=>s.key==='overview').paragraphs[0];
  expect(await screen.findByText(overview)).toBeVisible();
  expect(responses).toHaveLength(1);expect(responses[0].publication.state).toBe('released');
  expect(responses[0].content.sections.find(s=>s.key==='overview').paragraphs[0]).toBe(overview);
 }else{
  expect(committed(starId).publication).toBe('withheld');
  expect(await screen.findByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeVisible();
  expect(responses).toHaveLength(1);expect(responses[0].publication.state).toBe('withheld');
  expect(Object.keys(responses[0]).sort()).toEqual(['displayName','publication','schema','scope','starId']);
 }
 expect(view.container.textContent).not.toMatch(/reviewer|contentDigest|sourceRevision/);
 if(!RELEASED.has(starId))expect(view.container.textContent).not.toMatch(/chuộng bằng sắc|Tân Biên/);
 view.unmount();
});
