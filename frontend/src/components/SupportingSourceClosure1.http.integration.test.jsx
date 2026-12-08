/* global Buffer */
// Actual canonical HTTP -> chart -> selected function palace -> strict supporting client -> existing React selected-star disclosure.
// The committed canonical artifact decides publication; nothing here grants editorial or source approval.
import {beforeAll,afterAll,afterEach,it,expect,vi} from 'vitest';
import http from 'node:http';
import {readFileSync} from 'node:fs';
import {fileURLToPath,URL as NodeURL} from 'node:url';
import {startSupportingHost} from '../test/supportingHost';
import {render,screen,waitFor,within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StarQuickView from './StarQuickView';
import {createStarKnowledgeClient} from '../tuvi/starKnowledge';
import {mapChart,palaceTitle} from '../tuvi/chartModel';
import {functionPalaceId} from '../tuvi/contextualInterpretations';
const ARTIFACT=JSON.parse(readFileSync(fileURLToPath(new NodeURL('../../../backend/src/knowledge/stars/supporting-star-release.v1.json',import.meta.url)),'utf8'));
const RECORDS=new Map(ARTIFACT.stars.map(record=>[record.starId,record]));
const PLACEHOLDER='Nội dung ý nghĩa sao này đang được hoàn thiện.';
const MISSING_CONTEXT='Chưa có diễn giải theo sách cổ cho sao này tại cung này.';
// Pre-release content probes: absent from the page unless the released public content itself contains them.
const CONTENT_PROBES=['phúc nguyên','cát thần','Tước lộc','Tân Biên'];
const INTERNALS=/reviewer|contentDigest|sourceRevision|sourcePath|locator|predicate|privateAst|reviewReport/;
const PRIVATE_FIELDS=/reviewer|contentDigest|sourceRevision|sourcePath|rights|locator|authenticationStatus|draft|predicate|privateAst|reviewReport/i;
// Status/rights/review wording that must not appear outside the platform's canonical provenance disclosure.
const STATUS_WORDING=/review|rights|bản quyền|duyệt|xác thực|xác minh|authentic|draft|bản nháp|withheld|released|đã phát hành/i;
const HAN=/\p{Script=Han}/u;
const birth={day:10,month:3,year:1993,hour:12,gender:1,name:'PRIVATE_CLOSURE_NAME'};
let host,url,chart;
const exchanges=[];
function fetchHttp(endpoint,options={}) {
 const target=new NodeURL(endpoint,url);target.hostname='127.0.0.1';target.port=new NodeURL(url).port;target.protocol='http:';
 return new Promise((resolve,reject)=>{
  const request=http.request(target,{method:options.method,headers:options.headers,signal:options.signal},response=>{
   const chunks=[];response.on('data',part=>chunks.push(part));response.on('end',()=>{
    const text=Buffer.concat(chunks).toString();exchanges.push({path:target.pathname,url:target.href,request:options.body?JSON.parse(options.body):null,body:text,response:JSON.parse(text)});
    resolve(new Response(text,{status:response.statusCode,headers:response.headers}));
   });
  });request.on('error',reject);if(options.body)request.write(options.body);request.end();
 });
}
function selected(raw,starId) {
 const palace=Object.values(mapChart(raw).palaces).find(p=>p.stars.some(s=>s.starId===starId));
 expect(palace,`${starId} is actually placed`).toBeDefined();
 return {star:palace.stars.find(s=>s.starId===starId),palace};
}
const client=()=>createStarKnowledgeClient({fetcher:fetchHttp,endpointForSupportingStar:id=>`${url}/api/supporting-stars/${id}`});
// Cold start loads the committed V3 release and verifies trusted Git history.
beforeAll(async()=>{
 host=startSupportingHost();url=(await host.ready).url;
 const response=await fetchHttp(`${url}/api/charts/generate`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(birth)});
 expect(response.ok).toBe(true);chart=await response.json();
 const {name:_name,...warmInput}=birth;
 const warm=await fetchHttp(`${url}/api/released-interpretations/v3`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input:warmInput,selection:{starId:'vu_khuc',palaceId:'thien_di'}})});
 expect(warm.ok).toBe(true);exchanges.length=0;
},60000);
afterAll(async()=>{await host?.close();});
afterEach(()=>{vi.unstubAllGlobals();exchanges.length=0;});
function expectNoLeaks(view) {
 const text=view.container.textContent;
 expect(text).not.toMatch(INTERNALS);expect(text).not.toMatch(HAN);
 for(const exchange of exchanges){expect(exchange.body).not.toMatch(PRIVATE_FIELDS);expect(exchange.body).not.toMatch(HAN);}
 expect(exchanges.map(e=>{const parsed=new NodeURL(e.url);return parsed.pathname+parsed.search;}).join('\n')).not.toMatch(/PRIVATE_CLOSURE_NAME|1993/);
}
async function renderSelected(starId) {
 vi.stubGlobal('fetch',fetchHttp);
 const {star,palace}=selected(chart,starId);const selection={starId,palaceId:functionPalaceId(palace)};
 expect(selection.palaceId).not.toBeNull();
 const view=render(<StarQuickView star={star} palace={palace} committedChart={chart} committedBirth={birth} client={client()}/>);
 await waitFor(()=>expect(exchanges.some(e=>e.path==='/api/released-interpretations/v3'&&e.request.selection.starId===starId)).toBe(true),{timeout:10000});
 const exchange=exchanges.find(e=>e.path==='/api/released-interpretations/v3');
 expect(exchange.request.selection).toEqual(selection);expect(exchange.request.input).not.toHaveProperty('name');
 const isReleasedContext=exchange.response.availability==='released';
 let context;
 if(isReleasedContext){
  expect(exchange.response.interpretations.length).toBeGreaterThan(0);
  expect(exchange.response.interpretations.every(item=>item.starId===starId&&item.palace===selection.palaceId)).toBe(true);
  context=await screen.findByRole('region',{name:new RegExp(`^${star.name} tại cung .* — diễn giải đã phát hành$`,'u')},{timeout:10000});
 }else{
  await waitFor(()=>expect(screen.getByText(MISSING_CONTEXT)).toBeVisible());
  expect(exchange.response).toEqual({schema:'b3.v3-public-interpretations/2',availability:'no_applicable',selection,interpretations:[],undetermined:false});
  context=screen.getByRole('region',{name:`${star.name} tại cung ${palaceTitle(palace)}`});
 }
 // General knowledge is loaded only on request, never as a contextual substitute.
 expect(exchanges.some(e=>e.path.startsWith('/api/supporting-stars/'))).toBe(false);
 expect(screen.getByRole('button',{name:/Kiến thức chung về sao/})).toHaveAttribute('aria-expanded','false');
 await userEvent.click(screen.getByRole('button',{name:/Kiến thức chung về sao/}));
 return {view,star,context,isReleasedContext};
}
it.each(['thien_quan','phuong_cac','long_tri','thien_phuc'])('serves canonical %s general knowledge through real HTTP and React separate from its function-palace reading',async starId=>{
 const record=RECORDS.get(starId);expect(record).toBeDefined();expect(record.publication).toBe('released');
 const {view,star,context,isReleasedContext}=await renderSelected(starId);
 const {sections}=record.publicContent;
 expect(await screen.findByText(sections.find(section=>section.key==='overview').paragraphs[0])).toBeVisible();
 const general=exchanges.filter(e=>e.path===`/api/supporting-stars/${starId}`);
 expect(general).toHaveLength(1);expect(general[0].request).toBeNull();
 expect(general[0].response).toEqual({schema:'b3.public-supporting-star-knowledge/1',starId,displayName:star.name,scope:'general',
  publication:{state:'released',audience:'public'},contentVersion:ARTIFACT.contentVersion,provenance:record.provenance,content:record.publicContent});
 for(const section of sections){
  expect(screen.getAllByText(section.paragraphs[0]).length).toBeGreaterThan(0);
  for(const paragraph of section.paragraphs)expect(within(context).queryByText(paragraph)).not.toBeInTheDocument();
 }
 for(const theme of record.publicContent.facts.themes){
  expect(screen.getAllByText(theme.labelVi,{exact:false}).length).toBeGreaterThan(0);
  expect(within(context).queryByText(theme.labelVi,{exact:false})).not.toBeInTheDocument();
 }
 if(!isReleasedContext)expect(within(context).getByText(MISSING_CONTEXT)).toBeVisible();
 const text=view.container.textContent;
 const generalSection=view.container.querySelector('.star-quick-general');
 if(record.provenance.sourceAuthentication==='unverified'){const notes=within(generalSection).getAllByText(record.provenance.noteVi);expect(notes).toHaveLength(1);expect(notes[0]).toBeVisible();}
 expect(generalSection.textContent.split(record.provenance.noteVi??'\u0000').join('')).not.toMatch(STATUS_WORDING);
 expect(screen.queryByText(PLACEHOLDER)).toBeNull();
 expect(general[0].body).not.toContain(record.contentDigest);expect(text).not.toContain(record.contentDigest);
 const publicText=JSON.stringify(record.publicContent);
 for(const probe of CONTENT_PROBES)if(!publicText.includes(probe))expect(generalSection.textContent).not.toContain(probe);
 expectNoLeaks(view);view.unmount();
});
it('keeps a genuinely withheld artifact star withheld through real HTTP and React',async()=>{
 const placed=new Set(Object.values(mapChart(chart).palaces).flatMap(p=>p.stars.map(s=>s.starId)));
 const record=ARTIFACT.stars.find(row=>row.publication==='withheld'&&placed.has(row.starId));
 if(!record){
  // Every canonical record is now released through its recorded approvals, so no withheld artifact star exists to place;
  // state that explicitly (never a silent pass). The withheld disclosure stays covered by withheld fixtures in StarQuickView tests.
  expect(ARTIFACT.stars.length).toBeGreaterThan(0);
  for(const row of ARTIFACT.stars){expect(row.publication,row.starId).toBe('released');expect(row.publicContent,row.starId).toBeDefined();}
  return;
 }
 expect(record.publicContent).toBeUndefined();
 const {view,context}=await renderSelected(record.starId);
 expect(await screen.findByText(PLACEHOLDER)).toBeVisible();expect(within(context).queryByText(PLACEHOLDER)).not.toBeInTheDocument();
 const general=exchanges.filter(e=>e.path===`/api/supporting-stars/${record.starId}`);
 expect(general).toHaveLength(1);expect(general[0].response.publication.state).toBe('withheld');
 expect(Object.keys(general[0].response).sort()).toEqual(['displayName','publication','schema','scope','starId']);
 const text=view.container.textContent;
 for(const probe of CONTENT_PROBES)expect(text).not.toContain(probe);
 expect(text).not.toMatch(STATUS_WORDING);
 expectNoLeaks(view);view.unmount();
});
