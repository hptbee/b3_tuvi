import {useEffect,useRef,useState} from 'react';
import {validateBirthInput} from './birthInput.js';
import {clearV3PublicInterpretationsCache,loadV3PublicInterpretations} from './v3PublicClient.js';
const NONE=Object.freeze({status:'ready',interpretations:[]}),LOADING=Object.freeze({status:'loading',interpretations:[]}),FAILED=Object.freeze({status:'error',interpretations:[]}),UNCERTAIN=Object.freeze({status:'uncertain',availability:'not_evaluable',interpretations:[]});
export default function useV3PublicInterpretations(chart,birth,selection,loader=loadV3PublicInterpretations){
 const [snapshot,setSnapshot]=useState(null);
 const [attempt,setAttempt]=useState(0);
 // Use only committed calculation inputs; names are never sent or retained in this resource.
 const input=birth?Object.fromEntries(['day','month','year','hour','gender'].map(k=>[k,birth[k]])):null;
 const birthKey=input?JSON.stringify(input):null;
 const prevBirthKeyRef=useRef(birthKey);
 useEffect(()=>{
  if(loader===loadV3PublicInterpretations&&prevBirthKeyRef.current!==null&&birthKey!==null&&prevBirthKeyRef.current!==birthKey){
   clearV3PublicInterpretationsCache();
  }
  prevBirthKeyRef.current=birthKey;
 },[birthKey,loader]);
 const request=chart&&input&&!validateBirthInput({...input,name:''})&&selection?.starId&&selection?.palaceId?JSON.stringify({input,selection}):null;
 const [token,setToken]=useState(()=>({chart,request,loader,attempt}));
 if(token.chart!==chart||token.request!==request||token.loader!==loader||token.attempt!==attempt){
  setToken({chart,request,loader,attempt});
 }
 useEffect(()=>{
  if(!token.request)return undefined;
  const controller=new AbortController();let current=true;const {input,selection}=JSON.parse(token.request);
  Promise.resolve()
   .then(()=>{
    if(!current||controller.signal.aborted)return undefined;
    const options=token.attempt>0?{signal:controller.signal,bypassCache:true}:{signal:controller.signal};
    return token.loader(input,selection,options);
   })
   .then(result=>{
    if(result&&current&&!controller.signal.aborted)setSnapshot({token,result});
   },()=>{if(current&&!controller.signal.aborted)setSnapshot({token,result:{status:'unavailable'}});});
  return()=>{current=false;controller.abort();};
 },[token]);
 if(!request)return NONE;
 const retry=()=>setAttempt(n=>n+1);
 if(snapshot?.token!==token)return {...LOADING,retry};
 const result=snapshot.result;
 if(result.status!=='available')return {...FAILED,retry};
 if(result.availability==='not_evaluable')return {...UNCERTAIN,retry};
 return {status:'ready',availability:result.availability,interpretations:result.interpretations,undetermined:result.undetermined===true,retry};
}
