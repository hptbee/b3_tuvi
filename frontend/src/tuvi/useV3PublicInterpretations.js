import {useEffect,useState} from 'react';
import {validateBirthInput} from './birthInput.js';
import {loadV3PublicInterpretations} from './v3PublicClient.js';
const NONE=Object.freeze({status:'ready',interpretations:[]}),LOADING=Object.freeze({status:'loading',interpretations:[]}),FAILED=Object.freeze({status:'error',interpretations:[]}),UNCERTAIN=Object.freeze({status:'uncertain',interpretations:[]});
export default function useV3PublicInterpretations(chart,birth,selection,loader=loadV3PublicInterpretations){
 const [snapshot,setSnapshot]=useState(null);
 // Use only committed calculation inputs; names are never sent or retained in this resource.
 const input=birth?Object.fromEntries(['day','month','year','hour','gender'].map(k=>[k,birth[k]])):null;
 const request=chart&&input&&!validateBirthInput({...input,name:''})&&selection?.starId&&selection?.palaceId?JSON.stringify({input,selection}):null;
 useEffect(()=>{
  if(!request)return undefined;
  const controller=new AbortController();let current=true;const {input,selection}=JSON.parse(request);
  Promise.resolve().then(()=>loader(input,selection,{signal:controller.signal})).then(result=>{
   if(current&&!controller.signal.aborted)setSnapshot({chart,request,result});
  },()=>{if(current&&!controller.signal.aborted)setSnapshot({chart,request,result:{status:'unavailable'}});});
  return()=>{current=false;controller.abort();};
 },[chart,request,loader]);
 if(!request)return NONE;
 if(snapshot?.chart!==chart||snapshot?.request!==request)return LOADING;
 const result=snapshot.result;
 if(result.status!=='available')return FAILED;
 if(result.availability==='not_evaluable')return UNCERTAIN;
 return {status:'ready',interpretations:result.interpretations,undetermined:result.undetermined===true};
}
