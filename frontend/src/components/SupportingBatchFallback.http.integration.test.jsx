/* global Buffer */
// ENGINE_CAST geometry + SYNTHETIC_SERVER_PERMISSION_NOT_EDITORIAL only.
// Source applicability uses the production executor; backend suites own full release-policy gates.
// No source authentication, real editorial approval, new release artifact or private mutation is claimed.
import {beforeAll,afterAll,afterEach,describe,it,expect,vi} from 'vitest';
import {act,cleanup,render,screen,waitFor} from '@testing-library/react';
import {fork} from 'node:child_process';
import {fileURLToPath,URL as NodeURL} from 'node:url';
import http from 'node:http';
import StarQuickView from './StarQuickView';
import {mapChart} from '../tuvi/chartModel';
import {functionPalaceId} from '../tuvi/contextualInterpretations';
import {normalizeChartReadings} from '../tuvi/chartReadings';
import {readFileSync} from 'node:fs';
const v3Artifact=JSON.parse(readFileSync(new NodeURL('../../../backend/src/knowledge/v3Release/v3-release.v1.json',import.meta.url),'utf8'));
const v3Candidate=unitId=>v3Artifact.candidates.find(c=>c.candidateId==='v3u-'+Buffer.from(unitId).toString('base64url'));
let canonicalTuong;
const paths=[];
const remote=(base,path,options={})=>new Promise((resolve,reject)=>{
 const request=http.request(base+path,{method:options.method??'GET',headers:options.headers,signal:options.signal},response=>{
  const chunks=[];response.on('data',part=>chunks.push(part));response.on('end',()=>resolve(new Response(Buffer.concat(chunks),{status:response.statusCode})));
 });request.on('error',reject);request.end(options.body);
});
const post=async(base,path,body)=>{
 const response=await remote(base,path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
 expect(response.ok).toBe(true);return response.json();
};
async function castAndBatch(base,input,starId){
 const chart=await post(base,'/api/charts/generate',input);
 expect(chart.calendar.certainty).toBe('COMPUTED');
 const palace=Object.values(mapChart(chart).palaces).find(p=>p.stars.some(s=>s.starId===starId));
 expect(palace).toBeDefined();expect(functionPalaceId(palace)).toBe('menh');
 const batch=normalizeChartReadings(await post(base,'/api/released-interpretations/v3/chart',{input}));
 expect(batch.status).toBe('available');
 expect(batch.palaces.flatMap(p=>p.readings).some(r=>r.selection.starId===starId)).toBe(false);
 return {star:palace.stars.find(s=>s.starId===starId),palace,committedChart:chart,committedBirth:input,releasedChartResource:batch};
}
function transport(base){
 vi.stubGlobal('fetch',(url,options={})=>{
  const path=new NodeURL(url,'http://localhost').pathname;
  paths.push({path,body:JSON.parse(options.body??'null')});return remote(base,path,options);
 });
}
function start(mode) {
 const fixture={};
 beforeAll(async()=>{
  fixture.host=await new Promise((resolve,reject)=>{
   // Reuse only the verified module bootstrap. Each server keeps its own runtime,
   // permission set, capability and executor; no supporting source is warmed here.
   fixture.child=mode ? canonical.child : fork(fileURLToPath(new NodeURL('../test/m2PrerequisiteHost.mjs',import.meta.url)),['--supporting-selection-cohort'],{stdio:['ignore','ignore','pipe','ipc'],execArgv:[]});
   const phase=mode ? 'synthetic-supporting' : 'canonical';
   const cleanup=()=>{clearTimeout(timer);fixture.child.off('message',onMessage);fixture.child.off('exit',onExit);};
   const onExit=code=>{cleanup();reject(Error(`Supporting selection fixture exit ${code}`));};
   const onMessage=value=>{if(value?.fixturePhase!==phase)return;cleanup();resolve(value);};
   const timer=setTimeout(()=>{cleanup();fixture.child.kill();reject(Error('Supporting selection fixture host deadline'));},90000);
   fixture.child.on('message',onMessage);fixture.child.once('exit',onExit);
   if(mode)fixture.child.send('start-supporting-selection-fixture');
  });
 },95000);
 afterAll(async()=>{if(!mode&&fixture.child&&!fixture.child.killed&&fixture.child.connected){try{const exited=new Promise(resolve=>fixture.child.once('exit',resolve));fixture.child.send('close');await exited;}catch{ /* IPC already closed */ }}});
 return fixture;
}
afterEach(()=>{cleanup();vi.unstubAllGlobals();paths.length=0;});
const cases=[
 // Phase 9H used 1980-01-13 04h F as a COMPUTED chart with no released main readings.
 // Later legitimate releases can change the canonical batch. Keep the real ENGINE_CAST
 // Tướng Quân placement; separately model all-unresolved main readings at the UI boundary.
 ['female Tướng Quân','tuong_quan',{year:1980,month:1,day:13,hour:4,gender:-1},'P2:tuong_quan:menh:1'],
 ['male Lưu Hà','luu_ha',{year:1984,month:3,day:10,hour:12,gender:1},'P2:luu_ha:menh:1'],
 ['female Lưu Hà','luu_ha',{year:1984,month:3,day:10,hour:12,gender:-1},'P2:luu_ha:menh:2']
];
// Exact ENGINE_CAST unresolved rows observed with the released Phá Quân on a6a2631e.
const unresolvedMajorSelections=[
 {starId:'thien_tuong',palaceId:'menh'},
 {starId:'thien_phu',palaceId:'tai_bach'},
 {starId:'tham_lang',palaceId:'phu_the'},
];
// Keep the actual canonical batch available independently of test filtering/order.
const canonical=start(false);
beforeAll(async()=>{canonicalTuong=await castAndBatch(canonical.host.url,cases[0][2],'tuong_quan');});
describe('canonical released selection through actual major-only batch',()=>{
it.each(cases)('canonical RELEASED %s displays exactly its committed reading through the missing batch selection path',async(_label,starId,input,unitId)=>{
 const host=canonical.host,candidate=v3Candidate(unitId);
 expect(candidate.publication).toBe('released');
 const props=starId==='tuong_quan'?canonicalTuong:await castAndBatch(host.url,input,starId);transport(host.url);render(<StarQuickView {...props}/>);
 if(starId==='tuong_quan'){
  // At a6a2631e this exact COMPUTED natal chart serves an independently registered
  // Phá Quân/Thiên Di release while three other main selections remain unresolved.
  // Aggregate availability is not the supporting selection's own applicability.
  expect(props.releasedChartResource.availability).toBe('released');
  const major=v3Candidate('P2:pha_quan:thien_di:2');
  expect(major.publication).toBe('released');
  expect(major.contentDigest).toBe('c06a60ae5521d6600da6267070044f7758b162ac9c673267d13f477ec601eba4');
  const majorReading=props.releasedChartResource.palaces.find(p=>p.palaceId==='thien_di').readings.find(r=>r.selection.starId==='pha_quan');
  expect(majorReading).toMatchObject({selection:{starId:'pha_quan',palaceId:'thien_di'},availability:'released',undetermined:false});
  expect(majorReading.interpretations).toHaveLength(1);
  expect(majorReading.interpretations[0]).toMatchObject({...major.publicContent,applicability:'APPLIES',provenance:major.provenance});
  for(const selection of unresolvedMajorSelections){
   const reading=props.releasedChartResource.palaces.find(p=>p.palaceId===selection.palaceId).readings.find(r=>r.selection.starId===selection.starId);
   expect(reading).toMatchObject({selection,availability:'not_evaluable',interpretations:[],undetermined:false});
  }
 }
 await waitFor(()=>expect(screen.getByRole('region',{name:/diễn giải đã phát hành/})).toBeVisible(),{timeout:10000});
 for(const paragraph of candidate.publicContent.paragraphs)expect(screen.getByText(paragraph)).toBeVisible();
 // The other-sex Lưu Hà reading is never shown.
 for(const other of cases.filter(c=>c[1]===starId&&c[3]!==unitId))for(const p of v3Candidate(other[3]).publicContent.paragraphs)expect(screen.queryByText(p)).not.toBeInTheDocument();
 expect(screen.getAllByText(candidate.provenance.noteVi)).toHaveLength(1);
 expect(document.body.textContent).not.toMatch(/contentDigest|sourceRevision|reviewerId|P2:|v3u-|\p{Script=Han}/u);
 expect(screen.queryByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.')).not.toBeInTheDocument();
 expect(paths).toEqual([{path:'/api/released-interpretations/v3',body:{input,selection:{starId,palaceId:'menh'}}}]);
 expect(screen.getByRole('button',{name:/Kiến thức chung về sao/})).toHaveAttribute('aria-expanded','false');
});
it('canonical male Tướng Quân chart (same star and function palace, wrong sex) serves no contextual reading',async()=>{
 const host=canonical.host,negativeInput={year:1985,month:3,day:10,hour:8,gender:1};
 const negative=await castAndBatch(host.url,negativeInput,'tuong_quan');transport(host.url);render(<StarQuickView {...negative}/>);
 await screen.findByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.',{},{timeout:10000});
 expect(screen.queryByRole('region',{name:/diễn giải đã phát hành/})).not.toBeInTheDocument();
 for(const p of v3Candidate('P2:tuong_quan:menh:1').publicContent.paragraphs)expect(screen.queryByText(p)).not.toBeInTheDocument();
 expect(paths).toEqual([{path:'/api/released-interpretations/v3',body:{input:negativeInput,selection:{starId:'tuong_quan',palaceId:'menh'}}}]);
});
});

describe('SYNTHETIC future selection through actual major-only batch',()=>{
const synthetic=start(true);
beforeAll(()=>{expect(synthetic.host.fixtureMode).toBe('SYNTHETIC_SERVER_PERMISSION_NOT_EDITORIAL');});
it.each(cases)('SYNTHETIC future %s displays source content through the missing batch selection path',async(_label,starId,input)=>{
 const host=synthetic.host;
 const props=await castAndBatch(host.url,input,starId);expect(props.releasedChartResource.availability).not.toBe('not_evaluable');transport(host.url);
 render(<StarQuickView {...props}/>);
 const expected=host.syntheticItems.filter(c=>c.starId===starId);
 await waitFor(()=>expect(screen.getByRole('region',{name:/diễn giải đã phát hành/})).toBeVisible());
 const displayed=expected.filter(c=>c.paragraphs.some(p=>screen.queryByText(p)));
 expect(displayed).toHaveLength(1);
 expect(displayed[0].conditionVi).toMatch(input.gender === 1 ? /nam/ : /nữ|Đàn bà/);
 for(const c of expected.filter(c=>c!==displayed[0]))for(const p of c.paragraphs)expect(screen.queryByText(p)).not.toBeInTheDocument();
 for(const paragraph of displayed[0].paragraphs)expect(screen.getByText(paragraph)).toBeVisible();
 expect(paths).toEqual([{path:'/api/released-interpretations/v3',body:{input,selection:{starId,palaceId:'menh'}}}]);
 expect(screen.getByRole('button',{name:/Kiến thức chung về sao/})).toHaveAttribute('aria-expanded','false');
});
it('SYNTHETIC committed opposite-sex Tướng Quân chart clears the former source reading with the same selection',async()=>{
 const host=synthetic.host;
 const input=cases[0][2],positive=await castAndBatch(host.url,input,'tuong_quan');
 // ENGINE_CAST negative: same actual star and function palace, male Tướng Quân at Mệnh.
 const negativeInput={year:1985,month:3,day:10,hour:8,gender:1};
 const negative=await castAndBatch(host.url,negativeInput,'tuong_quan');transport(host.url);
 const view=render(<StarQuickView {...positive}/>);await screen.findByRole('region',{name:/diễn giải đã phát hành/});
 view.rerender(<StarQuickView {...negative}/>);
 expect(screen.queryByRole('region',{name:/diễn giải đã phát hành/})).not.toBeInTheDocument();
 await screen.findByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.');
 for(const c of host.syntheticItems.filter(c=>c.starId==='tuong_quan'))for(const p of c.paragraphs)expect(screen.queryByText(p)).not.toBeInTheDocument();
 expect(paths).toHaveLength(2);expect(paths[1].body.input).toEqual(negativeInput);
});
// SYNTHETIC_UI_BATCH_ONLY: preserve the original all-unresolved main-star UI
// counterexample independently of the evolving canonically approved release inventory.
// Project only the three observed unresolved detail rows; omit all released rows.
// This is a structural UI test, not an assertion that the real chart has no release.
function unresolvedMainBatch(includeDetails){
 const {committedChart, releasedChartResource}=canonicalTuong;
 const placed=committedChart.normalizedChart.palaces;
 const withheld={availability:'withheld',interpretation:null,method:'NONE'};
 const palaces=releasedChartResource.palaces.map(({palaceId,readings})=>({
  palaceId,readings:includeDetails?readings.filter(r=>unresolvedMajorSelections.some(s=>s.palaceId===palaceId&&s.starId===r.selection.starId)).map(({status,...wire})=>{
   expect(status).toBe('available');
   expect(wire).toMatchObject({availability:'not_evaluable',interpretations:[],undetermined:false});
   expect(placed.find(p=>p.functionId===palaceId).stars.some(s=>s.starId===wire.selection.starId&&s.category==='chinh_tinh')).toBe(true);
   return wire;
  }):[],
  supportingSummary:{releasedCount:0,explicitCount:0,derivedCount:0,favourableCount:0,
    unfavourableCount:0,mixedOrNeutralCount:0,notEvaluableCount:0,stars:[],explicitStars:[]}
 }));
 const batch=normalizeChartReadings({schema:'b3.v3-public-chart-readings/2',availability:'not_evaluable',palaces,formations:withheld,synthesis:withheld});
 expect(batch.status).toBe('available');
 expect(batch.availability).toBe('not_evaluable');
 expect(batch.palaces).toHaveLength(12);
 const readings=batch.palaces.flatMap(p=>p.readings);
 expect(readings.map(r=>r.selection)).toEqual(includeDetails?unresolvedMajorSelections:[]);
 expect(readings.every(r=>r.availability==='not_evaluable'&&r.selection.starId!=='tuong_quan'&&r.interpretations.length===0)).toBe(true);
 return batch;
}
it('SYNTHETIC future female Tướng Quân ignores unrelated unresolved main readings on a COMPUTED natal date',async()=>{
 const host=synthetic.host;
 expect(canonicalTuong.committedChart.calendar.certainty).toBe('COMPUTED');
 const releasedChartResource=unresolvedMainBatch(true);
 transport(host.url);render(<StarQuickView {...canonicalTuong} releasedChartResource={releasedChartResource}/>);
 const expected=host.syntheticItems.find(c=>c.starId==='tuong_quan');
 for(const paragraph of expected.paragraphs)expect(await screen.findByText(paragraph)).toBeVisible();
 expect(screen.queryByText('Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao này tại cung này.')).not.toBeInTheDocument();
 expect(paths).toEqual([{path:'/api/released-interpretations/v3',body:{input:cases[0][2],selection:{starId:'tuong_quan',palaceId:'menh'}}}]);
});
it('SYNTHETIC empty chart-wide not_evaluable batch suppresses supporting selection fallback',async()=>{
 const host=synthetic.host;
 expect(canonicalTuong.committedChart.calendar.certainty).toBe('COMPUTED');
 transport(host.url);render(<StarQuickView {...canonicalTuong} releasedChartResource={unresolvedMainBatch(false)}/>);
 await act(async()=>{});
 expect(screen.getByText('Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao này tại cung này.')).toBeVisible();
 expect(screen.queryByRole('region',{name:/diễn giải đã phát hành/})).not.toBeInTheDocument();
 for(const paragraph of host.syntheticItems.find(c=>c.starId==='tuong_quan').paragraphs)expect(screen.queryByText(paragraph)).not.toBeInTheDocument();
 expect(paths).toEqual([]);
});
});
