/* global Buffer */
// Actual canonical HTTP -> strict supporting client -> existing React selected-star disclosure.
import {beforeAll,afterAll,it,expect} from 'vitest';
import http from 'node:http';
import {readFileSync} from 'node:fs';
import {fileURLToPath,URL as NodeURL} from 'node:url';
import {createRequire} from 'node:module';
import {render,screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StarQuickView from './StarQuickView';
import {createStarKnowledgeClient} from '../tuvi/starKnowledge';
const loadApp=createRequire(import.meta.url)('../../../backend/test/fixtures/loadApp.cjs');
let server,url;
beforeAll(async()=>{const {createApp}=await loadApp();server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});url=`http://127.0.0.1:${server.address().port}`;});
afterAll(async()=>{if(server)await new Promise(resolve=>server.close(resolve));});
// The committed canonical artifact decides which of these stars are released; nothing here grants publication.
const ARTIFACT=JSON.parse(readFileSync(fileURLToPath(new NodeURL('../../../backend/src/knowledge/stars/supporting-star-release.v1.json',import.meta.url)),'utf8'));
const RECORDS=new Map(ARTIFACT.stars.map(record=>[record.starId,record]));
const PLACEHOLDER='Nội dung ý nghĩa sao này đang được hoàn thiện.';
// Pre-release content probes: absent from the page unless the released public content itself contains them.
const CONTENT_PROBES=["giảm bớt cái hay","giàu có lớn","Tân Biên"];
const INTERNALS=/reviewer|contentDigest|sourceRevision/;
const PRIVATE_FIELDS=/reviewer|contentDigest|sourceRevision|sourcePath|rights|locator|authenticationStatus|draft/i;
const HAN=/\p{Script=Han}/u;
it.each([['thien_tai','Thiên Tài'],['giai_than','Giải Thần'],['quoc_an','Quốc Ấn'],['thien_tru','Thiên Trù'],['thien_tho','Thiên Thọ']])('serves canonical %s through real HTTP and React exactly as the committed artifact publishes it',async(starId,name)=>{
 const record=RECORDS.get(starId);expect(record).toBeDefined();
 const responses=[],bodies=[];
 const client=createStarKnowledgeClient({fetcher:(endpoint,options)=>new Promise((resolve,reject)=>{const request=http.request(endpoint,{method:options.method,headers:options.headers,signal:options.signal},response=>{const chunks=[];response.on('data',part=>chunks.push(part));response.on('end',()=>{const text=Buffer.concat(chunks).toString();bodies.push(text);responses.push(JSON.parse(text));resolve(new Response(text,{status:response.statusCode,headers:response.headers}));});});request.on('error',reject);request.end();}),endpointForSupportingStar:id=>`${url}/api/supporting-stars/${id}`});
 const star={key:'1:'+starId,starId,name,list:'minor',category:'phu_tinh'};
 const view=render(<StarQuickView star={star} palace={{id:1,cungName:'MỆNH',branchName:'Tý'}} client={client}/>);
 await userEvent.click(screen.getByRole('button',{name:/Kiến thức chung về sao/}));
 const text=()=>view.container.textContent;
 if(record.publication==='released'){
  const {sections}=record.publicContent;
  expect(await screen.findByText(sections.find(section=>section.key==='overview').paragraphs[0])).toBeVisible();
  expect(responses).toHaveLength(1);expect(responses[0].publication).toEqual({state:'released',audience:'public'});
  expect(Object.keys(responses[0]).sort()).toEqual(['content','contentVersion','displayName','provenance','publication','schema','scope','starId']);
  expect(responses[0]).toEqual({schema:'b3.public-supporting-star-knowledge/1',starId,displayName:name,scope:'general',
   publication:{state:'released',audience:'public'},contentVersion:ARTIFACT.contentVersion,provenance:record.provenance,content:record.publicContent});
  for(const section of sections)expect(screen.getAllByText(section.paragraphs[0]).length).toBeGreaterThan(0);
  expect(screen.getAllByText(record.publicContent.facts.themes[0].labelVi,{exact:false}).length).toBeGreaterThan(0);
  if(record.provenance.sourceAuthentication==='unverified'){const notes=screen.getAllByText(record.provenance.noteVi);expect(notes).toHaveLength(1);expect(notes[0]).toBeVisible();}
  expect(screen.queryByText(PLACEHOLDER)).toBeNull();
  expect(bodies[0]).not.toContain(record.contentDigest);expect(text()).not.toContain(record.contentDigest);
  const publicText=JSON.stringify(record.publicContent);
  for(const probe of CONTENT_PROBES)if(!publicText.includes(probe))expect(text()).not.toContain(probe);
 }else{
  expect(record.publication).toBe('withheld');expect(record.publicContent).toBeUndefined();
  expect(await screen.findByText(PLACEHOLDER)).toBeVisible();
  expect(responses).toHaveLength(1);expect(responses[0].publication.state).toBe('withheld');
  expect(Object.keys(responses[0]).sort()).toEqual(['displayName','publication','schema','scope','starId']);
  for(const probe of CONTENT_PROBES)expect(text()).not.toContain(probe);
 }
 expect(text()).not.toMatch(INTERNALS);expect(text()).not.toMatch(HAN);
 expect(bodies[0]).not.toMatch(PRIVATE_FIELDS);expect(bodies[0]).not.toMatch(HAN);
 view.unmount();
});
