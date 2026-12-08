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
import {SUPPORTING_STARS,createStarKnowledgeClient} from '../tuvi/starKnowledge';
import StarQuickView from './StarQuickView';

const artifact=JSON.parse(readFileSync(new NodeURL('../../../backend/src/knowledge/stars/supporting-star-release.v1.json',import.meta.url),'utf8'));
const rows=new Map(artifact.stars.map(row=>[row.starId,row]));
const birth={day:10,month:3,year:1993,hour:12,gender:1,name:'PRIVATE_CAMPAIGN_NAME'};
const uncertainBirth={...birth,day:20,month:7,year:1967};
// ENGINE_CAST negative_other_palace from v3-p2-supporting-giai-than/engine-controls.json: Giải Thần outside both of its released
// function palaces (Điền Trạch, Tài Bạch), so the contextual reading stays unsupported for this chart.
// Constructed input and observed placement, not independent source/placement verification.
const giaiBirth={...birth,day:1,month:1,hour:22};
const v3Artifact=JSON.parse(readFileSync(new NodeURL('../../../backend/src/knowledge/v3Release/v3-release.v1.json',import.meta.url),'utf8'));
const v3Candidate=unitId=>v3Artifact.candidates.find(c=>c.candidateId==='v3u-'+Buffer.from(unitId).toString('base64url'));
const releasedRegion=name=>new RegExp(`^${name} tại cung .* — diễn giải đã phát hành$`,'u');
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
 // Pay the documented shared published-executor cold start once with the existing M2 major-star cell (Vũ Khúc × Thiên Di on this
 // same constructed birth), as m2PrerequisiteHost does; no supporting selection is warmed.
 const {name:_name,...warmInput}=birth;
 const warm=await fetchHttp(`${url}/api/released-interpretations/v3`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input:warmInput,selection:{starId:'vu_khuc',palaceId:'thien_di'}})});
 expect(warm.ok).toBe(true);exchanges.length=0;
},60000);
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
 // Every canonical record is now released through its recorded approvals, including Quan Phủ (quan_phu_1ee7, OD-SUP-QPHU-01).
 // The withheld and unregistered general-knowledge UI is covered with fixtures elsewhere (StarQuickView, SupportingStarMeaning).
 ['loc_ton','released'],['thien_quan','released'],['luu_ha','released'],['quan_phu_1ee7','released'],
 ['giai_than','released']
])('keeps real-chart %s general knowledge separate from its function-palace contextual reading',async(starId,state)=>{
 vi.stubGlobal('fetch',fetchHttp);
 const activeBirth=(starId==='giai_than'||starId==='loc_ton')?giaiBirth:birth;
 const activeChart=(starId==='giai_than'||starId==='loc_ton')?await cast(activeBirth):chart;
 const {star,palace}=selected(activeChart,starId);const selection={starId,palaceId:functionPalaceId(palace)};
 if(starId==='giai_than'){expect(activeChart.calendar.certainty).toBe('COMPUTED');expect(['dien_trach','tai_bach']).not.toContain(selection.palaceId);}
 if(starId==='loc_ton'){expect(activeChart.calendar.certainty).toBe('COMPUTED');expect(['dien_trach','phu_mau','phuc_duc','thien_di']).not.toContain(selection.palaceId);}
 expect(selection.palaceId).not.toBeNull();
 expect(rows.get(starId).publication).toBe(state);
 const client=createStarKnowledgeClient({fetcher:fetchHttp,endpointForSupportingStar:id=>`${url}/api/supporting-stars/${id}`});
 const view=render(<StarQuickView star={star} palace={palace} committedChart={activeChart} committedBirth={activeBirth} client={client}/>);
 await waitFor(()=>expect(exchanges.some(e=>e.path==='/api/released-interpretations/v3'&&e.request.selection.starId===starId)).toBe(true),{timeout:10000});
 const exchange=exchanges.find(e=>e.path==='/api/released-interpretations/v3');
 expect(exchange.request.selection).toEqual(selection);expect(exchange.request.input).not.toHaveProperty('name');
 const isReleasedContext=exchange.response.availability==='released';
 let context;
 if(isReleasedContext){
  expect(exchange.response.interpretations.length).toBeGreaterThan(0);
  expect(exchange.response.interpretations.every(item=>item.starId===starId&&item.palace===selection.palaceId)).toBe(true);
  context=await screen.findByRole('region',{name:releasedRegion(star.name)},{timeout:10000});
 }else{
  await waitFor(()=>expect(screen.getByText(missingContext)).toBeVisible());
  context=screen.getByRole('region',{name:`${star.name} tại cung ${palaceTitle(palace)}`});
  expect(exchange.response).toEqual({schema:'b3.v3-public-interpretations/2',availability:'no_applicable',selection,interpretations:[],undetermined:false});
 }
 expect(exchanges.some(e=>e.path.startsWith('/api/supporting-stars/'))).toBe(false);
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
  if(!isReleasedContext)expect(within(context).getByText(missingContext)).toBeVisible();
  expect(screen.queryByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeNull();
  const served=exchanges.find(e=>e.path===`/api/supporting-stars/${starId}`).response;
  expect(served.content).toEqual(record.publicContent);expect(served.provenance).toEqual(record.provenance);
  expect(served.publication).toEqual({state:'released',audience:'public'});
  const text=view.container.textContent;expect(text).not.toContain(record.contentDigest);
  const generalSection=view.container.querySelector('.star-quick-general');
  if(record.provenance.sourceAuthentication==='unverified'){const notes=within(generalSection).getAllByText(record.provenance.noteVi);expect(notes).toHaveLength(1);expect(notes[0]).toBeVisible();}
  // Only the platform's canonical provenance disclosure may speak about the source; no rights/review/status wording.
  expect(generalSection.textContent.split(record.provenance.noteVi??'\u0000').join('')).not.toMatch(/review|rights|bản quyền|duyệt|xác thực|xác minh|authentic|draft|bản nháp|withheld|released|đã phát hành/i);
 }
 const general=exchanges.find(e=>e.path===`/api/supporting-stars/${starId}`);
 expect(general.request).toBeNull();expect(general.response.publication.state).toBe(state);
 if(state==='withheld')expect(Object.keys(general.response).sort()).toEqual(['schema','starId','displayName','scope','publication'].sort());
 expect(JSON.stringify(general.response)).not.toMatch(/contentDigest|sourceRevision|reviewerId|sourcePath|locator|predicate|privateAst|reviewReport|\p{Script=Han}/u);
 expect(view.container.textContent).not.toMatch(/contentDigest|sourceRevision|reviewerId|sourcePath|locator|\p{Script=Han}/u);
 expect(exchanges.map(e=>{const parsed=new NodeURL(e.url);return parsed.pathname+parsed.search;}).join('\n')).not.toMatch(/PRIVATE_CAMPAIGN_NAME|1993|1967/);
 if(!isReleasedContext)expect(screen.getByText(missingContext)).toBeVisible();view.unmount();
});

it('registers every catalog supporting identity and keeps an id outside every catalog absent over canonical HTTP',async()=>{
 // No catalog supporting star is left unregistered; the absent path is exercised with an invented, syntactically valid id.
 expect(Object.keys(SUPPORTING_STARS).filter(id=>!rows.has(id))).toEqual([]);
 const absent=await fetchHttp(`${url}/api/supporting-stars/khong_co_sao`);expect(absent.status).toBe(404);
 expect(await absent.json()).toEqual({error:'Không tìm thấy sao.',code:'STAR_NOT_FOUND'});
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

// Literal ENGINE_CAST positives of the released supporting contextual units (engine-controls.json of v3-p2-supporting-giai-than,
// thien-khong-menh, tue-cai-tuong-menh and luu-ha-pha-toai-context; Phá Toái :1 from its r2 successor's all-three witness, Lưu Hà
// and Phá Quân both in Mệnh). Each unit was released after two independent approvals (Phá Toái :1 on approvals of its successor digest).
it.each([
 ['Giải Thần Điền Trạch','giai_than',{year:1993,month:1,day:1,hour:4,gender:1},null,'P2:giai_than:dien_trach:1','dien_trach'],
 ['Giải Thần Tài Bạch','giai_than',{year:1993,month:1,day:1,hour:14,gender:1},null,'P2:giai_than:tai_bach:1','tai_bach'],
 ['Không–Đào','thien_khong',{year:1986,month:3,day:10,hour:0,gender:1},'dao_hoa','P2:thien_khong:menh:1','menh'],
 ['Tuế–Cái','thai_tue',{year:1985,month:3,day:10,hour:4,gender:1},'hoa_cai','P2:thai_tue:menh:1','menh'],
 ['female Tướng Quân','tuong_quan',{year:1985,month:3,day:10,hour:16,gender:-1},null,'P2:tuong_quan:menh:1','menh'],
 ['male Lưu Hà','luu_ha',{year:1984,month:3,day:10,hour:12,gender:1},null,'P2:luu_ha:menh:1','menh'],
 ['female Lưu Hà','luu_ha',{year:1984,month:3,day:10,hour:12,gender:-1},null,'P2:luu_ha:menh:2','menh'],
 ['Phá Toái + Lưu Hà + Phá Quân','pha_toai',{year:2004,month:3,day:15,hour:12,gender:1},['luu_ha','pha_quan'],'P2:pha_toai:menh:1','menh']
])('%s actual matching chart displays exactly the released contextual reading',async(label,starId,input,cohost,unitId,palaceId)=>{
 vi.stubGlobal('fetch',fetchHttp);
 const actual=await cast(input),{star,palace}=selected(actual,starId),candidate=v3Candidate(unitId);
 expect(actual.calendar.certainty).toBe('COMPUTED');expect(functionPalaceId(palace)).toBe(palaceId);
 for(const c of [cohost??[]].flat())expect(palace.stars.some(s=>s.starId===c)).toBe(true);
 expect(candidate.publication).toBe('released');
 const view=render(<StarQuickView star={star} palace={palace} committedChart={actual} committedBirth={input}/>);
 const region=await screen.findByRole('region',{name:releasedRegion(star.name)},{timeout:10000});
 const exchange=exchanges.find(e=>e.path==='/api/released-interpretations/v3');
 expect(exchange.request.selection).toEqual({starId,palaceId});expect(exchange.request.input).not.toHaveProperty('name');
 expect(exchange.response.availability).toBe('released');expect(exchange.response.interpretations).toHaveLength(1);
 const [item]=exchange.response.interpretations;
 expect(item.starId).toBe(starId);expect(item.palace).toBe(palaceId);expect(item.paragraphs).toEqual(candidate.publicContent.paragraphs);
 for(const paragraph of candidate.publicContent.paragraphs)expect(within(region).getByText(paragraph)).toBeVisible();
 // The other Lưu Hà sex reading is never shown on this chart.
 if(starId==='luu_ha')for(const other of ['P2:luu_ha:menh:1','P2:luu_ha:menh:2'].filter(id=>id!==unitId))
  for(const paragraph of v3Candidate(other).publicContent.paragraphs)expect(screen.queryByText(paragraph)).not.toBeInTheDocument();
 // Only the canonical provenance note speaks about the source, exactly once; no internals and no Han.
 expect(within(region).getAllByText(candidate.provenance.noteVi)).toHaveLength(1);
 expect(JSON.stringify(exchange.response)).not.toMatch(/contentDigest|reviewedDigest|sourceRevision|reviewerId|reportPath|aiVerification|native_sex|luuHaTable|rights|P2:|v3u-|docs\//u);
 expect(view.container.textContent).not.toMatch(/contentDigest|sourceRevision|reviewerId|P2:|v3u-|\p{Script=Han}/u);
 expect(screen.queryByText(missingContext)).not.toBeInTheDocument();
 expect(screen.getByRole('button',{name:/Kiến thức chung về sao/})).toHaveAttribute('aria-expanded','false');
 expect(exchanges.some(e=>e.path.startsWith('/api/supporting-stars/'))).toBe(false);
 view.unmount();
},20000);

// Literal ENGINE_CAST non-matching controls (host in Mệnh without the source condition): no contextual prose is displayed and no
// general star knowledge is substituted.
it.each([
 ['Thiên Không without Đào Hoa','thien_khong',{year:1987,month:3,day:10,hour:22,gender:1},null,'P2:thien_khong:menh:1'],
 ['Thái Tuế without Hoa Cái','thai_tue',{year:1986,month:3,day:10,hour:2,gender:1},null,'P2:thai_tue:menh:1'],
 ['male Tướng Quân','tuong_quan',{year:1985,month:3,day:10,hour:8,gender:1},null,'P2:tuong_quan:menh:1']
])('%s actual Mệnh chart cannot display contextual prose',async(label,starId,input,cohost,unitId)=>{
 vi.stubGlobal('fetch',fetchHttp);
 const actual=await cast(input),{star,palace}=selected(actual,starId);
 expect(actual.calendar.certainty).toBe('COMPUTED');expect(functionPalaceId(palace)).toBe('menh');
 if(cohost)expect(palace.stars.some(s=>s.starId===cohost)).toBe(true);
 const view=render(<StarQuickView star={star} palace={palace} committedChart={actual} committedBirth={input}/>);
 await waitFor(()=>expect(exchanges.some(e=>e.path==='/api/released-interpretations/v3')).toBe(true));
 expect(await screen.findByText(missingContext,{},{timeout:10000})).toBeVisible();
 const exchange=exchanges.find(e=>e.path==='/api/released-interpretations/v3');
 expect(exchange.request.selection).toEqual({starId,palaceId:'menh'});
 expect(exchange.request.input).not.toHaveProperty('name');
 expect(exchange.response.interpretations).toEqual([]);expect(exchange.response.availability).toBe('no_applicable');
 expect(JSON.stringify(exchange.response)).not.toMatch(/contentDigest|sourceRevision|reviewerId|reportPath|native_sex|P2:|docs\//u);
 const candidate=v3Candidate(unitId);
 for(const paragraph of candidate.publicContent.paragraphs)expect(screen.queryByText(paragraph)).not.toBeInTheDocument();
 expect(screen.queryByRole('region',{name:releasedRegion(star.name)})).not.toBeInTheDocument();
 expect(screen.getByRole('button',{name:/Kiến thức chung về sao/})).toHaveAttribute('aria-expanded','false');
 expect(exchanges.some(e=>e.path.startsWith('/api/supporting-stars/'))).toBe(false);
 view.unmount();
},20000);

// The actual Lưu–Phá pair chart (Lưu Hà and Phá Toái in Mệnh, Phá Quân absent): the released Phá Toái r2 successor leaves this case
// UNRESOLVED (the book does not say which reading of "Phá" applies), so it is shown as not evaluable, never as the reading and never
// as an absence; no general star knowledge is substituted.
it('Lưu–Phá pair without Phá Quân actual Mệnh chart shows the released Phá Toái reading as not evaluable, with no prose',async()=>{
 vi.stubGlobal('fetch',fetchHttp);
 const input={year:2004,month:3,day:10,hour:12,gender:1},actual=await cast(input),{star,palace}=selected(actual,'pha_toai');
 expect(actual.calendar.certainty).toBe('COMPUTED');expect(functionPalaceId(palace)).toBe('menh');
 expect(palace.stars.some(s=>s.starId==='luu_ha')).toBe(true);expect(palace.stars.some(s=>s.starId==='pha_quan')).toBe(false);
 const candidate=v3Candidate('P2:pha_toai:menh:1');expect(candidate.publication).toBe('released');
 const view=render(<StarQuickView star={star} palace={palace} committedChart={actual} committedBirth={input}/>);
 expect(await screen.findByText(uncertainContext,{},{timeout:10000})).toBeVisible();
 const exchange=exchanges.find(e=>e.path==='/api/released-interpretations/v3');
 expect(exchange.request.selection).toEqual({starId:'pha_toai',palaceId:'menh'});expect(exchange.request.input).not.toHaveProperty('name');
 expect(exchange.response.availability).toBe('not_evaluable');expect(exchange.response.interpretations).toEqual([]);
 expect(JSON.stringify(exchange.response)).not.toMatch(/contentDigest|sourceRevision|reviewerId|reportPath|native_sex|P2:|docs\//u);
 for(const paragraph of candidate.publicContent.paragraphs)expect(screen.queryByText(paragraph)).not.toBeInTheDocument();
 expect(screen.queryByText(missingContext)).not.toBeInTheDocument();
 expect(screen.queryByRole('region',{name:releasedRegion(star.name)})).not.toBeInTheDocument();
 expect(screen.getByRole('button',{name:/Kiến thức chung về sao/})).toHaveAttribute('aria-expanded','false');
 expect(exchanges.some(e=>e.path.startsWith('/api/supporting-stars/'))).toBe(false);
 view.unmount();
},20000);
