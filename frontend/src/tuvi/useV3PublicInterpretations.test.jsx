import {it,expect,vi} from 'vitest';
import {renderHook,act,waitFor} from '@testing-library/react';
import useV3PublicInterpretations from './useV3PublicInterpretations.js';
import {clearV3PublicInterpretationsCache,loadV3PublicInterpretations} from './v3PublicClient.js';
import {birth,selection,payload} from '../test/v3PublicFixtures.js';
const result=()=>({status:'available',...payload()});
it('keeps late results out of a changed chart/selection and strips names',async()=>{
 const calls=[],loader=vi.fn((input,selection,options)=>new Promise(resolve=>calls.push({input,selection,...options,resolve})));
 const a={},b={};const view=renderHook(({chart,birth,selection})=>useV3PublicInterpretations(chart,birth,selection,loader),{initialProps:{chart:a,birth:{...birth,name:'SYN private name'},selection}});
 await waitFor(()=>expect(calls).toHaveLength(1));expect(calls[0].input).not.toHaveProperty('name');
 view.rerender({chart:b,birth:{...birth,hour:2},selection});expect(view.result.current.interpretations).toEqual([]);
 await waitFor(()=>expect(calls).toHaveLength(2));expect(calls[0].signal.aborted).toBe(true);
 await act(async()=>calls[0].resolve(result()));expect(view.result.current.status).toBe('loading');
 await act(async()=>calls[1].resolve(result()));expect(view.result.current.interpretations).toHaveLength(1);
 view.rerender({chart:b,birth:{...birth,hour:2},selection:{starId:'tu_vi',palaceId:'phu_the'}});expect(view.result.current.interpretations).toEqual([]);view.unmount();
 expect(calls[1].signal.aborted).toBe(true);
});
it('missing input makes no request, empty state stays empty and failures remain distinct',async()=>{
 const loader=vi.fn(async()=>({status:'available',...payload('none_released',[])}));const chart={};
 const view=renderHook(({input})=>useV3PublicInterpretations(chart,input,selection,loader),{initialProps:{input:null}});expect(loader).not.toHaveBeenCalled();expect(view.result.current.status).toBe('ready');
 view.rerender({input:birth});await waitFor(()=>expect(view.result.current.status).toBe('ready'));expect(view.result.current.interpretations).toEqual([]);
 loader.mockResolvedValue({status:'invalid_response'});view.rerender({input:{...birth,hour:2}});await waitFor(()=>expect(view.result.current.status).toBe('error'));
});
it('keeps a valid not_evaluable result distinct from transport failure and no matching released unit',async()=>{
 const loader=vi.fn(async()=>({status:'available',...payload('not_evaluable',[])}));const chart={};
 const view=renderHook(({input})=>useV3PublicInterpretations(chart,input,selection,loader),{initialProps:{input:birth}});
 await waitFor(()=>expect(view.result.current.status).toBe('uncertain'));expect(view.result.current.availability).toBe('not_evaluable');expect(view.result.current.interpretations).toEqual([]);
 loader.mockResolvedValue({status:'available',...payload('no_applicable',[])});view.rerender({input:{...birth,hour:2}});
 expect(view.result.current.status).toBe('loading');await waitFor(()=>expect(view.result.current.status).toBe('ready'));
 expect(view.result.current.availability).toBe('no_applicable');expect(view.result.current.interpretations).toEqual([]);
 loader.mockResolvedValue({status:'available',...payload('none_released',[])});view.rerender({input:{...birth,hour:6}});
 expect(view.result.current.status).toBe('loading');await waitFor(()=>expect(view.result.current.status).toBe('ready'));
 expect(view.result.current.availability).toBe('none_released');expect(view.result.current.interpretations).toEqual([]);
 loader.mockResolvedValue({status:'unavailable'});view.rerender({input:{...birth,hour:4}});
 await waitFor(()=>expect(view.result.current.status).toBe('error'));expect(view.result.current.interpretations).toEqual([]);
});
it('retry() after an error refetches and recovers without retaining stale error state',async()=>{
 const loader=vi.fn().mockResolvedValueOnce({status:'unavailable'}).mockResolvedValueOnce(result());
 const chart={};const view=renderHook(()=>useV3PublicInterpretations(chart,birth,selection,loader));
 await waitFor(()=>expect(view.result.current.status).toBe('error'));
 expect(view.result.current.interpretations).toEqual([]);
 expect(typeof view.result.current.retry).toBe('function');
 act(()=>view.result.current.retry());
 expect(view.result.current.status).toBe('loading');
 await waitFor(()=>expect(view.result.current.status).toBe('ready'));
 expect(view.result.current.interpretations).toHaveLength(1);
 expect(loader).toHaveBeenCalledTimes(2);
});
it('clears stale failed state to loading immediately when revisiting the same star/chart after deselecting',async()=>{
 const calls=[];const loader=vi.fn((input,selection,options)=>new Promise(resolve=>calls.push({input,selection,...options,resolve})));
 const chart={};
 const view=renderHook(({active})=>useV3PublicInterpretations(active?chart:null,birth,selection,loader),{initialProps:{active:true}});
 await waitFor(()=>expect(calls).toHaveLength(1));
 await act(async()=>calls[0].resolve({status:'unavailable'}));
 expect(view.result.current.status).toBe('error');
 view.rerender({active:false});
 expect(view.result.current.status).toBe('ready');
 expect(view.result.current.interpretations).toEqual([]);
 view.rerender({active:true});
 expect(view.result.current.status).toBe('loading');
 await waitFor(()=>expect(calls).toHaveLength(2));
 expect(view.result.current.status).toBe('loading');
 await act(async()=>calls[1].resolve(result()));
 expect(view.result.current.status).toBe('ready');
 expect(view.result.current.interpretations).toHaveLength(1);
});

it('caches valid responses (including not_evaluable) in a 64-entry WeakMap-isolated LRU cache, strips name PII, never caches errors, and detaches in-flight aborts',async()=>{
 const jsonResponse=body=>new Response(JSON.stringify(body),{status:200,headers:{'Content-Type':'application/json'}});
 // 1. Same chart key hits cache and strips name PII from both key and POST body
 const fetcherA=vi.fn(async()=>jsonResponse(payload()));
 const first=await loadV3PublicInterpretations({...birth,name:'PRIVATE_ONE'},selection,{fetcher:fetcherA});
 const second=await loadV3PublicInterpretations({...birth,name:'PRIVATE_TWO'},selection,{fetcher:fetcherA});
 expect(first.status).toBe('available');
 expect(second).toBe(first);
 expect(fetcherA).toHaveBeenCalledTimes(1);
 expect(JSON.parse(fetcherA.mock.calls[0][1].body).input).not.toHaveProperty('name');

 // 2. WeakMap isolates different fetchers
 const fetcherB=vi.fn(async()=>jsonResponse(payload('not_evaluable',[])));
 const ne1=await loadV3PublicInterpretations(birth,selection,{fetcher:fetcherB});
 const ne2=await loadV3PublicInterpretations(birth,selection,{fetcher:fetcherB});
 expect(ne1.status).toBe('available');
 expect(ne1.availability).toBe('not_evaluable');
 expect(ne2).toBe(ne1);
 expect(fetcherB).toHaveBeenCalledTimes(1);

 // 3. Errors and invalid_response are NOT cached
 const flaky=vi.fn()
  .mockResolvedValueOnce(new Response('{}',{status:500}))
  .mockResolvedValueOnce(new Response('{"bad":true}',{status:200}))
  .mockResolvedValueOnce(jsonResponse(payload()));
 expect((await loadV3PublicInterpretations(birth,selection,{fetcher:flaky})).status).toBe('unavailable');
 expect((await loadV3PublicInterpretations(birth,selection,{fetcher:flaky})).status).toBe('invalid_response');
 expect((await loadV3PublicInterpretations(birth,selection,{fetcher:flaky})).status).toBe('available');
 expect((await loadV3PublicInterpretations(birth,selection,{fetcher:flaky})).status).toBe('available');
 expect(flaky).toHaveBeenCalledTimes(3);

 // 4. Detached in-flight dedup: caller 1 aborting does not abort or poison caller 2
 let resolveShared;
 let sharedSignal;
 const dedupFetcher=vi.fn((_url,opts)=>{
  sharedSignal=opts.signal;
  return new Promise(resolve=>{resolveShared=resolve;});
 });
 const c1=new AbortController();
 const p1=loadV3PublicInterpretations(birth,selection,{fetcher:dedupFetcher,signal:c1.signal});
 const p2=loadV3PublicInterpretations(birth,selection,{fetcher:dedupFetcher});
 expect(dedupFetcher).toHaveBeenCalledTimes(1);
 c1.abort();
 expect((await p1).status).toBe('unavailable');
 expect(sharedSignal.aborted).toBe(false);
 resolveShared(jsonResponse(payload()));
 expect((await p2).status).toBe('available');
 // Result was also written to cache for subsequent calls
 expect((await loadV3PublicInterpretations(birth,selection,{fetcher:dedupFetcher})).status).toBe('available');
 expect(dedupFetcher).toHaveBeenCalledTimes(1);

 // 5. Clear helper wipes only target fetcher cache
 clearV3PublicInterpretationsCache(dedupFetcher);
 const p3=loadV3PublicInterpretations(birth,selection,{fetcher:dedupFetcher});
 resolveShared(jsonResponse(payload()));
 expect((await p3).status).toBe('available');
 expect(dedupFetcher).toHaveBeenCalledTimes(2);
 // fetcherA cache stays intact
 await loadV3PublicInterpretations(birth,selection,{fetcher:fetcherA});
 expect(fetcherA).toHaveBeenCalledTimes(1);

 // 6. 64-entry LRU eviction: refreshing entry 0 keeps it and evicts entry 1
 const lruFetcher=vi.fn(async()=>jsonResponse(payload()));
 const makeBirth=i=>({...birth,year:1950+i});
 for(let i=0;i<64;i+=1){
  await loadV3PublicInterpretations(makeBirth(i),selection,{fetcher:lruFetcher});
 }
 expect(lruFetcher).toHaveBeenCalledTimes(64);
 // Touch entry 0 so entry 1 becomes least recently used
 await loadV3PublicInterpretations(makeBirth(0),selection,{fetcher:lruFetcher});
 expect(lruFetcher).toHaveBeenCalledTimes(64);
 // Insert entry 64 -> evicts entry 1, keeps entry 0
 await loadV3PublicInterpretations(makeBirth(64),selection,{fetcher:lruFetcher});
 expect(lruFetcher).toHaveBeenCalledTimes(65);
 await loadV3PublicInterpretations(makeBirth(0),selection,{fetcher:lruFetcher});
 expect(lruFetcher).toHaveBeenCalledTimes(65);
 await loadV3PublicInterpretations(makeBirth(1),selection,{fetcher:lruFetcher});
 expect(lruFetcher).toHaveBeenCalledTimes(66);
});

it('clears the default v3 public cache when committed birth input changes',async()=>{
 const defaultFetch=vi.fn(async()=>new Response(JSON.stringify(payload()),{status:200,headers:{'Content-Type':'application/json'}}));
 vi.stubGlobal('fetch',defaultFetch);
 try{
  const chartA={},chartB={};
  const view=renderHook(({chart,b})=>useV3PublicInterpretations(chart,b,selection),{initialProps:{chart:chartA,b:birth}});
  await waitFor(()=>expect(view.result.current.status).toBe('ready'));
  expect(defaultFetch).toHaveBeenCalledTimes(1);
  // Switching birth clears default cache
  view.rerender({chart:chartB,b:{...birth,hour:2}});
  await waitFor(()=>expect(defaultFetch).toHaveBeenCalledTimes(2));
  // Revisiting original birth re-fetches because birth-change rotated cache
  view.rerender({chart:chartA,b:birth});
  await waitFor(()=>expect(defaultFetch).toHaveBeenCalledTimes(3));
 }finally{
  clearV3PublicInterpretationsCache(defaultFetch);
  vi.unstubAllGlobals();
 }
});

it('T4-01/T4-02/T4-03: fails closed on non-object input, clears in-flight entries on cache clear, and retry() bypasses cached not_evaluable',async()=>{
 const jsonResponse=body=>new Response(JSON.stringify(body),{status:200,headers:{'Content-Type':'application/json'}});

 // T4-01: primitive/null input fails closed without calling fetcher
 const neverCalled=vi.fn();
 for(const badInput of [null,undefined,'bad-string',123,true]){
  expect((await loadV3PublicInterpretations(badInput,selection,{fetcher:neverCalled})).status).toBe('unavailable');
 }
 expect(neverCalled).not.toHaveBeenCalled();

 // T4-02: clearV3PublicInterpretationsCache clears pending in-flight map so post-clear caller does not join pre-clear request
 const resolvers=[];
 const inflightFetcher=vi.fn(()=>new Promise(resolve=>{resolvers.push(resolve);}));
 const preClear=loadV3PublicInterpretations(birth,selection,{fetcher:inflightFetcher});
 expect(inflightFetcher).toHaveBeenCalledTimes(1);
 clearV3PublicInterpretationsCache(inflightFetcher);
 const postClear=loadV3PublicInterpretations(birth,selection,{fetcher:inflightFetcher});
 expect(inflightFetcher).toHaveBeenCalledTimes(2);
 resolvers[0](jsonResponse(payload('not_evaluable',[])));
 resolvers[1](jsonResponse(payload()));
 await preClear;
 const fresh=await postClear;
 expect(fresh.status).toBe('available');
 expect(fresh.availability).toBe('released');
 // Cache holds post-clear fresh result, not stale pre-clear not_evaluable
 expect((await loadV3PublicInterpretations(birth,selection,{fetcher:inflightFetcher})).availability).toBe('released');
 expect(inflightFetcher).toHaveBeenCalledTimes(2);

 // T4-03: retry() passes bypassCache: true and escapes a cached not_evaluable response
 const retryFetch=vi.fn()
  .mockResolvedValueOnce(jsonResponse(payload('not_evaluable',[])))
  .mockResolvedValueOnce(jsonResponse(payload()));
 vi.stubGlobal('fetch',retryFetch);
 try{
  const chart={};
  const view=renderHook(()=>useV3PublicInterpretations(chart,birth,selection));
  await waitFor(()=>expect(view.result.current.status).toBe('uncertain'));
  expect(view.result.current.availability).toBe('not_evaluable');
  expect(retryFetch).toHaveBeenCalledTimes(1);
  // Explicit retry bypasses cached not_evaluable and fetches released reading
  act(()=>view.result.current.retry());
  await waitFor(()=>expect(view.result.current.status).toBe('ready'));
  expect(view.result.current.interpretations).toHaveLength(1);
  expect(retryFetch).toHaveBeenCalledTimes(2);
 }finally{
  clearV3PublicInterpretationsCache(retryFetch);
  vi.unstubAllGlobals();
 }
});
