import {useEffect,useRef,useState} from 'react';
import {API_BASE} from '../apiBase.js';
import {readBoundedJson} from './readBoundedJson.js';
import {validateBirthInput} from './birthInput.js';
import {normalizeChartReadings} from './chartReadings.js';
export async function loadChartReadings(input,{signal}={}){
 try{
  const response=await fetch(`${API_BASE}/api/released-interpretations/v3/chart`,{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',signal,
   headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({input})});
  return response.ok?normalizeChartReadings(await readBoundedJson(response,256*1024)):{status:'unavailable'};
 }catch{return {status:'unavailable'};}
}
export default function useChartReadings(chart,birth,loader=loadChartReadings){
 const active=useRef(null),[snapshot,setSnapshot]=useState(null);
 const [attempt,setAttempt]=useState(0);
 const input=birth?Object.fromEntries(['day','month','year','hour','gender'].map(k=>[k,birth[k]])):null;
 const body=chart&&input&&!validateBirthInput({...input,name:''})?JSON.stringify(input):null;
 useEffect(()=>{
  if(!body)return undefined;
  let entry=active.current;
  if(!entry||entry.chart!==chart||entry.body!==body||entry.loader!==loader||entry.attempt!==attempt||entry.controller.signal.aborted){
   const controller=new AbortController();
   entry={chart,body,loader,attempt,controller,users:0};
   // One bounded request; the timeout also covers reading the response body.
   entry.promise=Promise.race([Promise.resolve().then(()=>loader(JSON.parse(body),{signal:controller.signal})),
    new Promise(resolve=>{entry.timer=setTimeout(()=>{controller.abort();resolve({status:'unavailable'});},15000);})])
    .catch(()=>({status:'unavailable'})).finally(()=>clearTimeout(entry.timer));
   active.current=entry;
  }
  entry.users++;let subscribed=true;
  entry.promise.then(result=>{if(subscribed&&active.current===entry)setSnapshot({chart,body,loader,attempt,result});});
  return()=>{subscribed=false;entry.users--;queueMicrotask(()=>{if(!entry.users){entry.controller.abort();clearTimeout(entry.timer);}});};
 },[chart,body,loader,attempt]);
 if(!body)return {status:'idle'};
 const result=snapshot?.chart===chart&&snapshot?.body===body&&snapshot?.loader===loader&&snapshot?.attempt===attempt?snapshot.result:{status:'loading'};
 return {...result,retry:()=>setAttempt(n=>n+1)};
}
