import {API_BASE} from '../apiBase.js';
import {readBoundedJson} from './readBoundedJson.js';
import {normalizeV3PublicInterpretations} from './v3PublicInterpretations.js';

const ENDPOINT_PATH='/api/released-interpretations/v3';
const REQUEST_TIMEOUT_MS=15000;
const MAX_CACHE_ENTRIES=64;
const INPUT_KEYS=['day','month','year','hour','gender'];
const V3_CACHE_BY_FETCHER=new WeakMap();
const V3_INFLIGHT_BY_FETCHER=new WeakMap();

const unavailable=()=>({status:'unavailable'});

function sanitizeInput(input){
 if(!input||typeof input!=='object')return null;
 return Object.fromEntries(INPUT_KEYS.map(key=>[key,input[key]]));
}

function buildCacheKey(sanitizedInput,selection){
 if(!sanitizedInput||!selection||typeof selection!=='object')return null;
 const {palaceId,starId}=selection;
 if(!palaceId||!starId)return null;
 return JSON.stringify({
  endpoint:ENDPOINT_PATH,
  day:sanitizedInput.day,
  month:sanitizedInput.month,
  year:sanitizedInput.year,
  hour:sanitizedInput.hour,
  gender:sanitizedInput.gender,
  palaceId,
  starId,
 });
}

function getFetcherCacheMeta(fetcher){
 let meta=V3_CACHE_BY_FETCHER.get(fetcher);
 if(!meta){
  meta={map:new Map(),generation:0};
  V3_CACHE_BY_FETCHER.set(fetcher,meta);
 }
 return meta;
}

function getFetcherInflight(fetcher){
 let map=V3_INFLIGHT_BY_FETCHER.get(fetcher);
 if(!map){
  map=new Map();
  V3_INFLIGHT_BY_FETCHER.set(fetcher,map);
 }
 return map;
}

function readCache(cache,key){
 if(!cache.has(key))return null;
 const value=cache.get(key);
 // Refresh recency so eviction removes the least-recently-used entry.
 cache.delete(key);
 cache.set(key,value);
 return value;
}

function writeCache(cache,key,value){
 if(cache.has(key))cache.delete(key);
 cache.set(key,value);
 while(cache.size>MAX_CACHE_ENTRIES){
  const oldestKey=cache.keys().next().value;
  cache.delete(oldestKey);
 }
}

function raceWithCaller(entry,key,inflightMap,signal){
 if(signal?.aborted){
  if(entry&&entry.waiters===0){
   if(inflightMap&&inflightMap.get(key)===entry)inflightMap.delete(key);
   entry.sharedController.abort();
  }
  return Promise.resolve(unavailable());
 }
 entry.waiters+=1;
 return new Promise(resolve=>{
  let settled=false;
  let timer;
  const cleanup=()=>{
   clearTimeout(timer);
   signal?.removeEventListener('abort',onAbort);
  };
  const cancelWaiter=()=>{
   if(settled)return;
   settled=true;
   cleanup();
   entry.waiters-=1;
   if(entry.waiters<=0){
    if(inflightMap&&inflightMap.get(key)===entry)inflightMap.delete(key);
    entry.sharedController.abort();
   }
   resolve(unavailable());
  };
  const onAbort=()=>cancelWaiter();
  signal?.addEventListener('abort',onAbort,{once:true});
  timer=setTimeout(cancelWaiter,REQUEST_TIMEOUT_MS);
  entry.promise.then(value=>{
   if(settled)return;
   settled=true;
   cleanup();
   resolve(value);
  },()=>{
   if(settled)return;
   settled=true;
   cleanup();
   resolve(unavailable());
  });
 });
}

export function clearV3PublicInterpretationsCache(fetcher=globalThis.fetch){
 if(!fetcher||(typeof fetcher!=='function'&&typeof fetcher!=='object'))return;
 const meta=V3_CACHE_BY_FETCHER.get(fetcher);
 if(meta){
  meta.map.clear();
  meta.generation+=1;
 }
 const inflight=V3_INFLIGHT_BY_FETCHER.get(fetcher);
 if(inflight)inflight.clear();
}

export async function loadV3PublicInterpretations(input,selection,{signal,fetcher=globalThis.fetch,bypassCache=false}={}){
 if(signal?.aborted)return unavailable();
 if(typeof fetcher!=='function')return unavailable();
 const sanitizedInput=sanitizeInput(input);
 if(!sanitizedInput)return unavailable();
 const key=buildCacheKey(sanitizedInput,selection);
 const meta=key?getFetcherCacheMeta(fetcher):null;
 if(meta&&!bypassCache){
  const cached=readCache(meta.map,key);
  if(cached)return cached;
 }
 const inflightMap=key?getFetcherInflight(fetcher):null;
 if(!bypassCache&&inflightMap?.has(key)){
  return raceWithCaller(inflightMap.get(key),key,inflightMap,signal);
 }
 const startGeneration=meta?meta.generation:0;
 // Shared request is detached while multiple callers await it so one caller aborting
 // does not abort or poison another caller; once the last waiter aborts, abort upstream.
 const sharedController=new AbortController();
 let timer;
 let entry=null;
 const body=JSON.stringify({
  input:sanitizedInput,
  selection:selection&&typeof selection==='object'?{starId:selection.starId,palaceId:selection.palaceId}:selection,
 });
 const deadline=new Promise(resolve=>{
  timer=setTimeout(()=>{sharedController.abort();resolve(unavailable());},REQUEST_TIMEOUT_MS);
 });
 const request=(async()=>{
  try{
   const response=await fetcher(`${API_BASE}${ENDPOINT_PATH}`,{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',signal:sharedController.signal,
    headers:{Accept:'application/json','Content-Type':'application/json'},body});
   if(!response.ok||sharedController.signal.aborted)return unavailable();
   const normalized=normalizeV3PublicInterpretations(await readBoundedJson(response,64*1024),selection);
   // Cache valid available responses including availability: "not_evaluable"; never cache errors, aborts, or invalid_response.
   if(key&&meta&&!sharedController.signal.aborted&&meta.generation===startGeneration&&normalized?.status==='available'){
    writeCache(meta.map,key,normalized);
   }
   return normalized;
  }catch{return unavailable();}
 })();
 const sharedPromise=Promise.race([request,deadline]).finally(()=>{
  clearTimeout(timer);
  if(inflightMap&&entry&&inflightMap.get(key)===entry)inflightMap.delete(key);
 });
 entry={promise:sharedPromise,sharedController,waiters:0};
 if(inflightMap)inflightMap.set(key,entry);
 return raceWithCaller(entry,key,inflightMap,signal);
}
