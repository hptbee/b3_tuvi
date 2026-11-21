import {validateChartInput,invalidChartInputBody} from '../engine/chartInput.js';
import {releasedChartReadings} from '../knowledge/v3Release/v3ChartReadings.js';
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
export function createV3ChartReadingRoutes(runtime){
 return (req,res,next)=>{
  if(req.method!=='POST'||!/^\/?$/.test(req.path))return next();
  if(Buffer.byteLength(JSON.stringify(req.body??null))>8192||!exact(req.body,['input'])||!exact(req.body.input,['day','month','year','hour','gender']))
   return res.status(400).json({error:'Yêu cầu diễn giải không hợp lệ.',code:'INVALID_V3_REQUEST'});
  const parsed=validateChartInput(req.body.input);
  if(!parsed.ok)return res.status(400).json(invalidChartInputBody(parsed));
  return res.json(releasedChartReadings(parsed.value,runtime));
 };
}
