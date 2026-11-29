import {API_BASE} from '../apiBase.js';
import {readBoundedJson} from './readBoundedJson.js';
import {normalizeV3PublicInterpretations} from './v3PublicInterpretations.js';
export async function loadV3PublicInterpretations(input,selection,{signal,fetcher=globalThis.fetch}={}){
 const controller=new AbortController(),abort=()=>controller.abort();signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)controller.abort();
 let timer,stop;const unavailable=()=>({status:'unavailable'});
 const cancelled=new Promise(resolve=>{stop=()=>resolve(unavailable());controller.signal.addEventListener('abort',stop,{once:true});});
 const deadline=new Promise(resolve=>{timer=setTimeout(()=>{controller.abort();resolve(unavailable());},15000);});
 const request=(async()=>{
  if(controller.signal.aborted)return unavailable();
  try{
   const response=await fetcher(`${API_BASE}/api/released-interpretations/v3`,{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',signal:controller.signal,
    headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify({input,selection})});
   if(!response.ok||controller.signal.aborted)return unavailable();
   return normalizeV3PublicInterpretations(await readBoundedJson(response,64*1024),selection);
  }catch{return unavailable();}
 })();
 try{return await Promise.race([request,deadline,cancelled]);}
 finally{clearTimeout(timer);controller.signal.removeEventListener('abort',stop);signal?.removeEventListener('abort',abort);}
}
