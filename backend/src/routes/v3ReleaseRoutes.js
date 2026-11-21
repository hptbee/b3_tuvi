// Public approved-content gateway; entirely separate from the authenticated local research preview.
import {validateChartInput,invalidChartInputBody} from '../engine/chartInput.js';
import {getStarById} from '../engine/starCatalog.js';
import {PALACE_FUNCTION_ORDER} from '../engine/palaceCatalog.js';
import {defaultV3Release} from '../knowledge/v3Release/v3Runtime.js';
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const invalid={error:'Yêu cầu diễn giải không hợp lệ.',code:'INVALID_V3_REQUEST'};
export function createV3ReleaseRoutes(runtime=defaultV3Release){
 return (req,res,next)=>{
  if(req.method!=='POST'||!/^\/?$/.test(req.path))return next();
  const body=req.body;
  if(Buffer.byteLength(JSON.stringify(body??null))>8192||!exact(body,['input','selection'])||!exact(body.selection,['starId','palaceId'])
   ||typeof body.selection.starId!=='string'||!getStarById(body.selection.starId)||!PALACE_FUNCTION_ORDER.includes(body.selection.palaceId)
   ||!body.input||typeof body.input!=='object'||Array.isArray(body.input)||!Object.keys(body.input).every(k=>['name','day','month','year','hour','gender'].includes(k)))return res.status(400).json(invalid);
  const parsed=validateChartInput(body.input);if(!parsed.ok)return res.status(400).json(invalidChartInputBody(parsed));
  return res.json(runtime.interpret(parsed.value,body.selection));
 };
}
