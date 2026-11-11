/* global Buffer */
// ENGINE_CAST regression evidence: chart -> selected function palace -> real canonical HTTP -> React.
// These observations do not independently verify placement formulas or grant editorial/source approval.
import {beforeAll,afterAll,afterEach,it,expect,vi} from 'vitest';
import http from 'node:http';
import {readFileSync} from 'node:fs';
import {URL as NodeURL} from 'node:url';
import {render,screen,waitFor,within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {startSupportingHost} from '../test/supportingHost';
import {mapChart,palaceTitle} from '../tuvi/chartModel';
import {functionPalaceId} from '../tuvi/contextualInterpretations';
import {createStarKnowledgeClient} from '../tuvi/starKnowledge';
import StarQuickView from './StarQuickView';

const artifact=JSON.parse(readFileSync(new NodeURL('../../../backend/src/knowledge/stars/supporting-star-release.v1.json',import.meta.url),'utf8'));
const rows=new Map(artifact.stars.map(row=>[row.starId,row]));
const birth={day:10,month:3,year:1993,hour:12,gender:1,name:'PRIVATE_CAMPAIGN_NAME'};
const uncertainBirth={...birth,day:20,month:7,year:1967};
// ENGINE_CAST positive_dien from v3-p2-supporting-giai-than/engine-controls.json.
// Constructed input and observed placement, not independent source/placement verification.
const giaiBirth={...birth,day:1,month:1,hour:4};
const missingContext='Chưa có diễn giải theo sách cổ cho sao này tại cung này.';
const uncertainContext='Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao này tại cung này.';
let host,url,chart,uncertainChart;
const exchanges=[];
function fetchHttp(endpoint,options={}) {
 const target=new NodeURL(endpoint,url);target.hostname='127.0.0.1';target.port=new NodeURL(url).port;target.protocol='http:';
 return new Promise((resolve,reject)=>{
  const request=http.request(target,{method:options.method,headers:options.headers,signal:options.signal},response=>{
   const chunks=[];response.on('data',part=>chunks.push(part));response.on('end',()=>{
    const text=Buffer.concat(chunks).toString();exchanges.push({path:target.pathname,url:target.href,request:options.body?JSON.parse(options.body):null,response:JSON.parse(text)});
    resolve(new Response(text,{status:response.statusCode,headers:response.headers}));
   });
  });request.on('error',reject);if(options.body)request.write(options.body);request.end();
 });
}
async function cast(input) {
 const response=await fetchHttp(`${url}/api/charts/generate`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(input)});
 expect(response.ok).toBe(true);return response.json();
}
function selected(raw,starId) {
 const palace=Object.values(mapChart(raw).palaces).find(p=>p.stars.some(s=>s.starId===starId));
 expect(palace,`${starId} is actually placed`).toBeDefined();
 return {star:palace.stars.find(s=>s.starId===starId),palace};
}
beforeAll(async()=>{
 host=startSupportingHost();url=(await host.ready).url;
 chart=await cast(birth);uncertainChart=await cast(uncertainBirth);
},35000);
afterAll(async()=>{await host?.close();});
afterEach(()=>{vi.unstubAllGlobals();exchanges.length=0;});

it('preserves the complete committed supporting publication index through canonical HTTP',async()=>{
 const response=await fetchHttp(`${url}/api/supporting-stars`);expect(response.ok).toBe(true);
 const index=await response.json();expect(index.stars.map(row=>row.starId)).toEqual(artifact.stars.map(row=>row.starId));
 for(const row of index.stars){
  expect(row.publication.state).toBe(rows.get(row.starId).publication);
  expect(row.scope).toBe('general');
  expect(Object.keys(row).sort()).toEqual((row.publication.state==='released'
   ?['schema','starId','displayName','scope','publication','content','contentVersion','provenance']
   :['schema','starId','displayName','scope','publication']).sort());
 }
 expect(JSON.stringify(index)).not.toMatch(/contentDigest|sourceRevision|reviewerId|sourcePath|locator|\p{Script=Han}/u);
});

it.each([
 ['loc_ton','released'],['thien_quan','released'],['luu_ha','released'],['tam_thai','unregistered'],
 ['giai_than','withheld']
])('keeps real-chart %s general knowledge separate from its unsupported contextual reading',async(starId,state)=>{
 vi.stubGlobal('fetch',fetchHttp);
 const activeBirth=starId==='giai_than'?giaiBirth:birth;
 const activeChart=starId==='giai_than'?await cast(activeBirth):chart;
 const {star,palace}=selected(activeChart,starId);const selection={starId,palaceId:functionPalaceId(palace)};
 if(starId==='giai_than'){expect(activeChart.calendar.certainty).toBe('COMPUTED');expect(selection.palaceId).toBe('dien_trach');}
 expect(selection.palaceId).not.toBeNull();
 if(state!=='unregistered')expect(rows.get(starId).publication).toBe(state);else expect(rows.has(starId)).toBe(false);
 const client=createStarKnowledgeClient({fetcher:fetchHttp,endpointForSupportingStar:id=>`${url}/api/supporting-stars/${id}`});
 const view=render(<StarQuickView star={star} palace={palace} committedChart={activeChart} committedBirth={activeBirth} client={client}/>);
 await waitFor(()=>expect(exchanges.some(e=>e.path==='/api/released-interpretations/v3'&&e.request.selection.starId===starId)).toBe(true));
 await waitFor(()=>expect(screen.getByText(missingContext)).toBeVisible());
 const context=screen.getByRole('region',{name:`${star.name} tại cung ${palaceTitle(palace)}`});
 const exchange=exchanges.find(e=>e.path==='/api/released-interpretations/v3');
 expect(exchange.request.selection).toEqual(selection);expect(exchange.request.input).not.toHaveProperty('name');
 expect(exchange.response).toEqual({schema:'b3.v3-public-interpretations/2',availability:'no_applicable',selection,interpretations:[],undetermined:false});
 expect(exchanges.some(e=>e.path.startsWith('/api/supporting-stars/'))).toBe(false);
 if(state==='unregistered'){
  expect(screen.queryByRole('button',{name:/Kiến thức chung về sao/})).not.toBeInTheDocument();
  expect(screen.getByText('Sao này chưa có trong thư viện ý nghĩa.')).toBeVisible();
  const absent=await fetchHttp(`${url}/api/supporting-stars/${starId}`);expect(absent.status).toBe(404);
  expect(await absent.json()).toEqual({error:'Không tìm thấy sao.',code:'STAR_NOT_FOUND'});
 }else{
  expect(screen.getByRole('button',{name:/Kiến thức chung về sao/})).toHaveAttribute('aria-expanded','false');
  await userEvent.click(screen.getByRole('button',{name:/Kiến thức chung về sao/}));
  if(state==='withheld')expect(await screen.findByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeVisible();
  else{
   const record=rows.get(starId),paragraph=record.publicContent.sections[0].paragraphs[0];
   expect(await screen.findByText(paragraph)).toBeVisible();expect(within(context).queryByText(paragraph)).not.toBeInTheDocument();
   // Every released section is general knowledge only: shown in the disclosure, never substituted into the palace reading.
   for(const section of record.publicContent.sections){
    expect(screen.getAllByText(section.paragraphs[0]).length).toBeGreaterThan(0);
    for(const text of section.paragraphs)expect(within(context).queryByText(text)).not.toBeInTheDocument();
   }
   for(const theme of record.publicContent.facts.themes)expect(within(context).queryByText(theme.labelVi,{exact:false})).not.toBeInTheDocument();
   expect(within(context).getByText(missingContext)).toBeVisible();
   expect(screen.queryByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeNull();
   const served=exchanges.find(e=>e.path===`/api/supporting-stars/${starId}`).response;
   expect(served.content).toEqual(record.publicContent);expect(served.provenance).toEqual(record.provenance);
   expect(served.publication).toEqual({state:'released',audience:'public'});
   const text=view.container.textContent;expect(text).not.toContain(record.contentDigest);
   if(record.provenance.sourceAuthentication==='unverified'){const notes=screen.getAllByText(record.provenance.noteVi);expect(notes).toHaveLength(1);expect(notes[0]).toBeVisible();}
   // Only the platform's canonical provenance disclosure may speak about the source; no rights/review/status wording.
   expect(text.split(record.provenance.noteVi??'\u0000').join('')).not.toMatch(/review|rights|bản quyền|duyệt|xác thực|xác minh|authentic|draft|bản nháp|withheld|released|đã phát hành/i);
  }
  const general=exchanges.find(e=>e.path===`/api/supporting-stars/${starId}`);
  expect(general.request).toBeNull();expect(general.response.publication.state).toBe(state);
  if(state==='withheld')expect(Object.keys(general.response).sort()).toEqual(['schema','starId','displayName','scope','publication'].sort());
  expect(JSON.stringify(general.response)).not.toMatch(/contentDigest|sourceRevision|reviewerId|sourcePath|locator|predicate|privateAst|reviewReport|\p{Script=Han}/u);
 }
 expect(view.container.textContent).not.toMatch(/contentDigest|sourceRevision|reviewerId|sourcePath|locator|\p{Script=Han}/u);
 expect(exchanges.map(e=>{const parsed=new NodeURL(e.url);return parsed.pathname+parsed.search;}).join('\n')).not.toMatch(/PRIVATE_CAMPAIGN_NAME|1993|1967/);
 expect(screen.getByText(missingContext)).toBeVisible();view.unmount();
});

it('shows a valid uncertain-calendar result as uncertainty rather than a failed request',async()=>{
 vi.stubGlobal('fetch',fetchHttp);
 const {star,palace}=selected(uncertainChart,'thien_luong');
 expect(functionPalaceId(palace)).toBe('menh');expect(uncertainChart.calendar.certainty).toBe('BOUNDARY_UNCERTAIN');
 const view=render(<StarQuickView star={star} palace={palace} committedChart={uncertainChart} committedBirth={uncertainBirth}/>);
 expect(await screen.findByText(uncertainContext)).toBeVisible();
 const exchange=exchanges.find(e=>e.path==='/api/released-interpretations/v3');
 expect(exchange.response.availability).toBe('not_evaluable');expect(exchange.response.interpretations).toEqual([]);
 expect(screen.queryByText('Chưa tải được diễn giải theo sách cổ cho lá số này.')).not.toBeInTheDocument();
 expect(screen.getByRole('button',{name:/Kiến thức chung về sao/})).toHaveAttribute('aria-expanded','false');view.unmount();
});

// Literal ENGINE_CAST inputs from reviewed source packets; matching geometry grants no editorial permission.
it.each([
 ['Không–Đào','thien_khong',{year:1986,month:3,day:10,hour:0,gender:1},'dao_hoa'],
 ['Tuế–Cái','thai_tue',{year:1985,month:3,day:10,hour:4,gender:1},'hoa_cai'],
 ['female Tướng Quân','tuong_quan',{year:1985,month:3,day:10,hour:16,gender:-1},null],
 ['male Lưu Hà','luu_ha',{year:1984,month:3,day:10,hour:12,gender:1},null],
 ['female Lưu Hà','luu_ha',{year:1984,month:3,day:10,hour:12,gender:-1},null],
 ['Lưu–Phá primitive','pha_toai',{year:2004,month:3,day:10,hour:12,gender:1},'luu_ha']
])('%s actual Mệnh chart cannot display unreviewed contextual prose',async(label,starId,input,cohost)=>{
 vi.stubGlobal('fetch',fetchHttp);
 const actual=await cast(input),{star,palace}=selected(actual,starId);
 expect(actual.calendar.certainty).toBe('COMPUTED');expect(functionPalaceId(palace)).toBe('menh');
 if(cohost)expect(palace.stars.some(s=>s.starId===cohost)).toBe(true);
 const view=render(<StarQuickView star={star} palace={palace} committedChart={actual} committedBirth={input}/>);
 await waitFor(()=>expect(exchanges.some(e=>e.path==='/api/released-interpretations/v3')).toBe(true));
 expect(await screen.findByText(missingContext)).toBeVisible();
 const exchange=exchanges.find(e=>e.path==='/api/released-interpretations/v3');
 expect(exchange.request.selection).toEqual({starId,palaceId:'menh'});
 expect(exchange.request.input).not.toHaveProperty('name');
 expect(exchange.response.interpretations).toEqual([]);expect(exchange.response.availability).toBe('no_applicable');
 expect(JSON.stringify(exchange.response)).not.toMatch(/contentDigest|sourceRevision|reviewerId|reportPath|native_sex|P2:|docs\//u);
 expect(screen.getByRole('button',{name:/Kiến thức chung về sao/})).toHaveAttribute('aria-expanded','false');
 expect(exchanges.some(e=>e.path.startsWith('/api/supporting-stars/'))).toBe(false);
 view.unmount();
});
