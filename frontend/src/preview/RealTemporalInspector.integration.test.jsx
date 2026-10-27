/* global Buffer */
// Actual authenticated worker data. Independent position expectations reuse frozen #223, never the frontend mapper.
import { beforeAll, afterAll, afterEach, it, expect, vi } from 'vitest';
import { fork } from 'node:child_process';
import http from 'node:http';
import { webcrypto } from 'node:crypto';
import { fileURLToPath, URL as NodeURL } from 'node:url';
import { readFileSync } from 'node:fs';
import { render, renderHook, screen, within, waitFor, cleanup, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TuViChart from '../components/TuViChart';
import { createPreviewRequest } from './localProvider';
import { adaptTemporalPreview, makeTemporalPeriod } from './temporalPreview';
import { TEMPORAL_PROFILES } from './temporalRegistry';
import useV3PreviewResource, { PREVIEW_TIMEOUT_MS } from './useV3PreviewResource';
let child,host;
const source=JSON.parse(readFileSync(new NodeURL('../../../docs/knowledge/research/v3-p7-temporal-domain/fixtures.authored.json',import.meta.url)));
beforeAll(async()=>{
 child=fork(fileURLToPath(new NodeURL('./test/realEvaluatorHost.mjs',import.meta.url)),[],{stdio:['ignore','ignore','pipe','ipc'],execArgv:[]});
 host=await new Promise((resolve,reject)=>{child.once('message',resolve);child.once('error',reject);child.once('exit',code=>reject(Error(`Host exited ${code}`)));});
},45000);
afterAll(async()=>{if(child?.connected){const exited=new Promise(resolve=>child.once('exit',resolve));child.send('close');await exited;}});
afterEach(()=>{cleanup();vi.useRealTimers();vi.unstubAllEnvs();vi.unstubAllGlobals();});
const committed=record=>({chart:record.chart,input:record.input});
const selected=(profile,age='13',date='',requestId=crypto.randomUUID())=>({kind:'temporal',chartId:'temporal-chart',requestId,period:makeTemporalPeriod(profile,age,date)});
async function provider(args){
 const request=await createPreviewRequest(args);
 return new Promise((resolve,reject)=>{
  const req=http.request(host.url,{method:'POST',headers:{authorization:`Bearer ${host.token}`,'content-type':'application/json'},signal:args.signal},res=>{
   const parts=[];res.on('data',p=>parts.push(p));res.on('end',()=>{try{if(res.statusCode!==200)throw Error(`HTTP ${res.statusCode}`);resolve(JSON.parse(Buffer.concat(parts)));}catch(e){reject(e);}});
  });req.on('error',reject);req.end(JSON.stringify(request));
 });
}
const fetchTemporal=(selection,record=host)=>provider({selection,committed:committed(record)});
it('strict temporal mapper accepts all four real profiles and rejects altered chart/period/source/status/release shapes',async()=>{
 vi.stubGlobal('crypto',webcrypto);
 const age13=source.major.find(c=>c.fixtureId==='REF001'&&c.nominalAge===13),age1=source.minor.find(c=>c.fixtureId==='REF001'&&c.age===1);
 const expected=[age13.classicalBranch,age13.modernBranch,age1.branch,source.views.find(c=>c.id==='TET-AT').yearBranch];
 let baseline,selection;
 for(const [i,p]of TEMPORAL_PROFILES.entries()){
  const s=selected(p.sourceProfileId,p.periodKind==='tieu_han'?'1':'13',p.periodKind==='luu_thai_tue'?'2024-02-10':''),wire=await fetchTemporal(s);
  const model=await adaptTemporalPreview(wire,s,committed(host));expect(model.state).toBe('ready');expect(model.context.physicalBranch.index).toBe(expected[i]);
  expect(model.context.interpretation).toBeNull();expect(model.context.publicRelease).toBe('WITHHELD');
  // Mutate actual server output only: these duplicate/status facts must agree without recalculating placements.
  for(const mutate of [c=>c.evidenceStatus='SUPPORTED',c=>c.nativeStatus='INVALID_INPUT',c=>c.nativeStatus=null,c=>c.provenance.capabilitySources=[]]){
   const altered=structuredClone(wire);mutate(altered.context);expect((await adaptTemporalPreview(altered,s,committed(host))).state).toBe('invalid_response');
  }
  const factMutations=p.periodKind==='luu_thai_tue'?
   [c=>c.periodIdentity.yearBranch='Hợi',c=>c.periodIdentity.viewingLunarYear=2025,c=>c.periodIdentity.viewingLunarYear=null,c=>c.periodIdentity.yearStem=null,c=>c.periodIdentity.yearBranch=null]:
   [c=>c.periodIdentity.viewingLunarYear=2024,c=>c.periodIdentity.yearBranch='Thìn',c=>c.periodIdentity.yearStem='Giáp'];
  for(const mutate of factMutations){const altered=structuredClone(wire);mutate(altered.context);expect((await adaptTemporalPreview(altered,s,committed(host))).state).toBe('invalid_response');}
  if(i===0){baseline=wire;selection=s;}
 }
 for(const change of [x=>x.selection.requestId='stale',x=>x.selection.chartId='other',x=>x.selection.period.view.nominalAge++,x=>x.context.natal.revision='0'.repeat(64),
  x=>x.context.natal.calculationProfile.schoolId='other',x=>x.context.sourceProfileId='P7-C-IZTRO',x=>x.context.originLayer='NATAL',x=>x.context.profileEvidenceDigest='0'.repeat(64),
  x=>x.context.contextId='temporal:stale',x=>x.context.periodIdentity.id='period:stale',x=>x.context.provenance.sourceRefs=[],x=>x.context.provenance.evidencePins=[],
  x=>x.context.physicalBranch.index++,x=>x.context.natalFunctionMapping.functionId='menh',x=>x.context.publicRelease='RELEASED',x=>x.context.interpretation='INJECTED',
  x=>x.context.calculationStatus='APPLIES',x=>x.context.availability='UNRESOLVED',x=>x.context.evidenceStatus='BLOCKED',x=>x.context.boundaries.flowYearMenhRotation='ROTATED',
  x=>x.context.reasonCodes=['personal prediction'],x=>x.context.extra='private',x=>x.payload='x'.repeat(40000),x=>x.context.annualStarInstances=[{starId:'thien_ma'}]]){
  const x=structuredClone(baseline);change(x);expect((await adaptTemporalPreview(x,selection,committed(host))).state).toBe('invalid_response');
 }
 // Real refusals keep their canonical evidence class, rather than accepting arbitrary blocked/unknown labels.
 for(const [s,status,evidence,wrong]of [
  [selected('P7-C-CLASSICAL',''),'INSUFFICIENT_INPUT','UNRESOLVED','BLOCKED'],
  [selected('P7-C-TAISUI','','2117-02-01'),'UNRESOLVED','UNRESOLVED','BLOCKED'],
  [selected('P7-C-MINOR-IZTRO','125'),'INVALID_INPUT','BLOCKED','UNRESOLVED'],
  [selected('P7-C-CLASSICAL','2'),'NOT_APPLIED','BLOCKED','UNRESOLVED'],
 ]){
  const wire=await fetchTemporal(s);expect(wire.context.calculationStatus).toBe(status);expect(wire.context.evidenceStatus).toBe(evidence);
  expect((await adaptTemporalPreview(wire,s,committed(host))).state).toBe('ready');
  const altered=structuredClone(wire);altered.context.evidenceStatus=wrong;expect((await adaptTemporalPreview(altered,s,committed(host))).state).toBe('invalid_response');
 }
 // Engineering range regression: the earliest admitted civil date can still belong to lunar1959.
 // This real worker receipt is not a new independently verified natal golden or calendar formula.
 const boundarySelection=selected('P7-C-TAISUI','','1960-01-01'),boundaryWire=await fetchTemporal(boundarySelection,host.boundary);
 expect(boundaryWire.context.calculationStatus).toBe('SUPPORTED');expect(boundaryWire.context.evidenceStatus).toBe('SUPPORTED_WITH_CONVENTION');
 expect(boundaryWire.context.periodIdentity.viewingLunarYear).toBe(1959);
 expect((await adaptTemporalPreview(boundaryWire,boundarySelection,committed(host.boundary))).state).toBe('ready');
 for(const year of [1958,1961]){const altered=structuredClone(boundaryWire);altered.context.periodIdentity.viewingLunarYear=year;
  expect((await adaptTemporalPreview(altered,boundarySelection,committed(host.boundary))).state).toBe('invalid_response');}
 expect(makeTemporalPeriod('P7-C-TAISUI','','1959-12-31')).toBeNull();
 expect((await adaptTemporalPreview(baseline,selection,committed(host.alternate))).state).toBe('invalid_response');
 let invoked=false;const hostile={};Object.defineProperty(hostile,'context',{enumerable:true,get(){invoked=true;throw Error('PRIVATE');}});
 expect((await adaptTemporalPreview(hostile,selection,committed(host))).state).toBe('invalid_response');expect(invoked).toBe(false);
},45000);
it('existing chart owner preserves explicit period selection across palace navigation; real positions, Tết and missing evidence render without claims',async()=>{
 vi.stubEnv('MODE','internal-preview');vi.stubGlobal('crypto',webcrypto);
 const props=record=>({...record.chart,userInfo:record.input,internalPreviewContext:{chartData:record.chart,userInfo:record.input,provider,chartProvider:provider,palaceProvider:provider,temporalProvider:provider}});
 const view=render(<TuViChart {...props(host)} />);
 await userEvent.click(screen.getByRole('button',{name:'Tổng quan lá số'}));
 await waitFor(()=>expect(screen.getByRole('region',{name:'Tổng quan chứng cứ V3'})).toBeInTheDocument(),{timeout:7000});
 await userEvent.click(screen.getByText('Thời hạn — chỉ vị trí tính toán'));
 let panel=screen.getByRole('region',{name:'Chứng cứ thời hạn nội bộ'});
 expect(within(panel).getByLabelText('Hồ sơ tính thời hạn')).toHaveValue('');expect(within(panel).getByRole('button',{name:'Kiểm tra thời hạn'})).toBeDisabled();
 await userEvent.selectOptions(within(panel).getByLabelText('Hồ sơ tính thời hạn'),'P7-C-CLASSICAL');
 await userEvent.click(within(panel).getByRole('button',{name:'Kiểm tra thời hạn'}));
 await waitFor(()=>expect(within(panel).getByRole('article',{name:'Kết quả vị trí thời hạn'})).toHaveTextContent('MISSING_NOMINAL_AGE'),{timeout:7000});
 expect(panel.textContent).toContain('NOT_EVALUABLE');
 await userEvent.type(within(panel).getByLabelText('Tuổi mụ nhập trực tiếp'),'13');expect(within(panel).queryByRole('article')).not.toBeInTheDocument();
 await userEvent.click(within(panel).getByRole('button',{name:'Kiểm tra thời hạn'}));
 await waitFor(()=>expect(within(panel).getByRole('article')).toHaveTextContent('Địa chi: Mùi'),{timeout:7000});
 expect(within(panel).getByRole('article')).toHaveTextContent('quanshu-classical-major-v1');
 await userEvent.click(within(panel).getByRole('button',{name:'Mở cung nguyên cục Phu thê'}));
 await waitFor(()=>expect(screen.getByRole('region',{name:'Chứng cứ cung V3 nội bộ'})).toBeInTheDocument(),{timeout:7000});
 await userEvent.click(screen.getByRole('button',{name:'Về tổng quan'}));
 await waitFor(()=>expect(screen.getByRole('region',{name:'Chứng cứ thời hạn nội bộ',hidden:true})).toBeInTheDocument(),{timeout:7000});
 await userEvent.click(screen.getByText('Thời hạn — chỉ vị trí tính toán'));panel=screen.getByRole('region',{name:'Chứng cứ thời hạn nội bộ'});
 expect(within(panel).getByLabelText('Hồ sơ tính thời hạn')).toHaveValue('P7-C-CLASSICAL');expect(within(panel).getByLabelText('Tuổi mụ nhập trực tiếp')).toHaveValue(13);
 await waitFor(()=>expect(within(panel).getByRole('article')).toHaveTextContent('Địa chi: Mùi'),{timeout:7000});
 await userEvent.selectOptions(within(panel).getByLabelText('Hồ sơ tính thời hạn'),'P7-C-IZTRO');expect(within(panel).queryByRole('article')).not.toBeInTheDocument();
 await userEvent.click(within(panel).getByRole('button',{name:'Kiểm tra thời hạn'}));
 await waitFor(()=>expect(within(panel).getByRole('article')).toHaveTextContent('Địa chi: Thân'),{timeout:7000});
 expect(within(panel).getByRole('article')).not.toHaveTextContent('quanshu-classical-major-v1');
 await userEvent.selectOptions(within(panel).getByLabelText('Hồ sơ tính thời hạn'),'P7-C-MINOR-IZTRO');
 await userEvent.clear(within(panel).getByLabelText('Tuổi mụ nhập trực tiếp'));await userEvent.type(within(panel).getByLabelText('Tuổi mụ nhập trực tiếp'),'1');
 await userEvent.click(within(panel).getByRole('button',{name:'Kiểm tra thời hạn'}));
 await waitFor(()=>expect(within(panel).getByRole('article')).toHaveTextContent('iztro-pinned-age1-sex-triad'),{timeout:7000});
 await userEvent.selectOptions(within(panel).getByLabelText('Hồ sơ tính thời hạn'),'P7-C-TAISUI');
 for(const [date,branch]of [['2024-02-09','Mão'],['2024-02-10','Thìn'],['2117-02-01',null]]){
  const dateInput=within(panel).getByLabelText('Ngày xem theo lịch B3 UTC+7');await userEvent.clear(dateInput);await userEvent.type(dateInput,date);
  expect(within(panel).queryByRole('article')).not.toBeInTheDocument();await userEvent.click(within(panel).getByRole('button',{name:'Kiểm tra thời hạn'}));
  await waitFor(()=>expect(within(panel).getByRole('article')).toHaveTextContent(branch?`Địa chi: ${branch}`:'UNRESOLVED'),{timeout:7000});
 }
 expect(within(panel).getByRole('article')).toHaveTextContent('interpretation: null');expect(within(panel).getByRole('article')).toHaveTextContent('publicRelease: WITHHELD');
 view.rerender(<TuViChart {...props(host.alternate)} />);expect(screen.queryByRole('region',{name:'Chứng cứ thời hạn nội bộ'})).not.toBeInTheDocument();
 await userEvent.click(screen.getByRole('button',{name:'Tổng quan lá số'}));await waitFor(()=>expect(screen.getByText('Thời hạn — chỉ vị trí tính toán')).toBeInTheDocument(),{timeout:7000});
 await userEvent.click(screen.getByText('Thời hạn — chỉ vị trí tính toán'));panel=screen.getByRole('region',{name:'Chứng cứ thời hạn nội bộ'});
 expect(within(panel).getByLabelText('Hồ sơ tính thời hạn')).toHaveValue('');expect(within(panel).queryByRole('article')).not.toBeInTheDocument();
},90000);
it('period resource rejects stale A→B→A responses even when a provider ignores abort; edits hide synchronously',async()=>{
 vi.stubGlobal('crypto',webcrypto);
 const pending=[];const deferred=async args=>{const dto=await provider(args);return new Promise(resolve=>pending.push({...args,dto,resolve}));};
 const a=selected('P7-C-CLASSICAL'),b=selected('P7-C-IZTRO'),again=selected('P7-C-CLASSICAL');
 const c=committed(host),view=renderHook(({selection})=>useV3PreviewResource(selection,c,deferred),{initialProps:{selection:a}});
 await waitFor(()=>expect(pending).toHaveLength(1));
 for(const selection of [b,again]){
  const old=pending.at(-1);view.rerender({selection});expect(view.result.current.state).toBe('loading');
  await waitFor(()=>expect(pending.at(-1).selection.requestId).toBe(selection.requestId));expect(old.signal.aborted).toBe(true);
  await act(async()=>old.resolve(old.dto));expect(view.result.current.state).toBe('loading');
 }
 await act(async()=>pending.at(-1).resolve(pending.at(-1).dto));await waitFor(()=>expect(view.result.current.response?.state).toBe('ready'));
 view.rerender({selection:null});expect(view.result.current).toBeUndefined();expect(pending.at(-1).signal.aborted).toBe(true);
},30000);
it('temporal timeout remains unavailable, aborts and never exposes provider diagnostics',async()=>{
 vi.stubGlobal('crypto',webcrypto);vi.useFakeTimers();let signal;
 const hanging=args=>{signal=args.signal;return new Promise(()=>{});},s=selected('P7-C-CLASSICAL'),c=committed(host);
 const view=renderHook(()=>useV3PreviewResource(s,c,hanging));await act(async()=>{});await act(async()=>vi.advanceTimersByTime(PREVIEW_TIMEOUT_MS));
 expect(signal.aborted).toBe(true);expect(view.result.current.response.state).toBe('evaluation_failure');expect(view.result.current.response.context).toBeNull();
});
