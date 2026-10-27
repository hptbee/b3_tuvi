// Authenticated private presentation only. No astrology evaluation or publication permission.
import {snapshotPreviewData,exactPreviewKeys as exact} from '../tuvi/v3PreviewData.js';
import {NATAL_UNIT_FINGERPRINTS} from './natalRegistry.js';
const canonical=v=>v&&typeof v==='object'?Array.isArray(v)?v.map(canonical):Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
const digest=async v=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(canonical(v)))))].map(b=>b.toString(16).padStart(2,'0')).join('');
const ids=Object.keys(NATAL_UNIT_FINGERPRINTS),facts=['BIRTH_YEAR_NAP_AM_ELEMENT','CUC_ELEMENT','NATIVE_HOUR_BRANCH','MENH_BRANCH'];
const kinds=['favourable','unfavourable','mixed','conditions','contested','unresolved','not_applicable','context'];
const primary=row=>({UNRESOLVED:'unresolved',NOT_EVALUABLE:'unresolved',DOES_NOT_APPLY:'not_applicable'})[row.applicability.result]
 ??({FAVOURABLE:'favourable',UNFAVOURABLE:'unfavourable'})[row.unit.statement.valence];
const branch=v=>Number.isInteger(v)&&v>=1&&v<=12;
const element=v=>v===null||['METAL','WATER','WOOD','FIRE','EARTH'].includes(v);
const text=v=>typeof v==='string'&&v.length>0&&v.length<=24000;
/** Bounded streaming decompression: never allocate an unbounded decoded response. */
export async function decodeNatalWire(wire){
 if(!exact(wire,['schemaVersion','encoding','uncompressedBytes','data'])||wire.schemaVersion!=='b3.natal-relation-wire/1'||wire.encoding!=='gzip-base64'
  ||!Number.isInteger(wire.uncompressedBytes)||wire.uncompressedBytes<1||wire.uncompressedBytes>32*1024
  ||typeof wire.data!=='string'||wire.data.length>10924||!/^([A-Za-z0-9+/]{4})*([A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(wire.data)
  ||typeof DecompressionStream!=='function')throw Error('Invalid natal encoding');
 const binary=atob(wire.data);if(binary.length<1||binary.length>8*1024)throw Error('Invalid natal encoding');
 const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
 const reader=new ReadableStream({start(c){c.enqueue(bytes);c.close();}}).pipeThrough(new DecompressionStream('gzip')).getReader();
 const chunks=[];let size=0;const deadline=Date.now()+2000;
 try{
  while(true){
   let timer;const next=await Promise.race([reader.read(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Natal decode timeout')),Math.max(0,deadline-Date.now()));})]).finally(()=>clearTimeout(timer));
   if(next.done)break;size+=next.value.byteLength;if(size>32*1024||size>wire.uncompressedBytes)throw Error('Natal decode limit');chunks.push(next.value);
  }
  if(size!==wire.uncompressedBytes)throw Error('Natal decode size');
  const out=new Uint8Array(size);let position=0;for(const c of chunks){out.set(c,position);position+=c.length;}
  return snapshotPreviewData(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(out)));
 }finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
}
function traceRows(rows,unit,n){
 if(!Array.isArray(rows)||rows.length>2)throw Error('Invalid natal trace');
 return rows.map(row=>{
  const required=['side','path','op','evidence','status','reasonCode','origin','originRef'];
  if(!required.every(k=>Object.hasOwn(row,k))||!Object.keys(row).every(k=>[...required,'operandsRef','relation'].includes(k))
   ||!['condition','exclusion'].includes(row.side)||row.path!=='$'||!['MATCH','NO_MATCH','UNRESOLVED'].includes(row.status)
   ||!(row.reasonCode===null||text(row.reasonCode)))throw Error('Invalid natal trace');
  const node=unit[row.side];
  if(row.op!==node.op||row.origin!==node.origin||!equal(row.originRef,node.originRef)||!equal(row.evidence,node.evidence))throw Error('Natal node origin');
  if(Object.hasOwn(row,'operandsRef')&&row.operandsRef!=='facts')throw Error('Natal operand reference');
  if(Object.hasOwn(row,'relation')){
   const r=row.relation;
   if(typeof r==='string'?!['SAME','GENERATES','GENERATED_BY','OVERCOMES','OVERCOME_BY'].includes(r):
    !exact(r,['left','right','operator'])||!['YANG','YIN'].includes(r.left)||!['YANG','YIN'].includes(r.right)||r.operator!==node.relation)throw Error('Natal relation');
  }
  const {operandsRef,...fields}=row;return {...fields,...(operandsRef?{operands:n.facts}:{})};
 });
}
export async function adaptNatalEvidence(wire,chart){
 const n=await decodeNatalWire(wire);
 if(!exact(n,['schemaVersion','unitIds','sourcePassageCount','calculationRevision','method','publication','units','sections','facts','missingMeanings','sources','sourceInputs'])
  ||n.schemaVersion!=='b3.natal-relation-preview/1'||!equal(n.unitIds,ids)||n.sourcePassageCount!==2||n.calculationRevision!==chart.calculationRevision
  ||n.method!=='NONE'||n.publication!=='WITHHELD'||!equal(Object.keys(n.units).sort(),[...ids].sort())
  ||!Array.isArray(n.sources)||n.sources.length<1||n.sources.length>8)throw Error('Invalid natal cohort');
 const f=n.facts,p=f?.provenance,v=f?.values;
 if(!exact(f,['values','provenance'])||!exact(v,facts)||!exact(p,['kind','calculationRevision','profile','operands'])
  ||p.kind!=='CURRENT_PREPARED_SERVER_CALCULATION'||p.calculationRevision!==chart.calculationRevision||!equal(p.profile,chart.chartRef)
  ||!element(v.BIRTH_YEAR_NAP_AM_ELEMENT)||!element(v.CUC_ELEMENT)
  ||!(v.NATIVE_HOUR_BRANCH===null||branch(v.NATIVE_HOUR_BRANCH))||!(v.MENH_BRANCH===null||branch(v.MENH_BRANCH))
  ||v.NATIVE_HOUR_BRANCH!==chart.chartRef.hourBranch||v.MENH_BRANCH!==chart.palaces.find(p=>p.palaceId==='menh').branchId
  ||!exact(p.operands,['napAm','yearStemIndex','yearBranchId','cuc','hourBranchId','menhBranchId'])
  ||!(p.operands.napAm===null||text(p.operands.napAm))
  ||!(p.operands.yearStemIndex===null||Number.isInteger(p.operands.yearStemIndex)&&p.operands.yearStemIndex>=0&&p.operands.yearStemIndex<=9)
  ||!(p.operands.yearBranchId===null||branch(p.operands.yearBranchId))
  ||!['yinYangSex','thuanLy'].every(id=>p.operands.yearStemIndex===chart.facts.find(f=>f.factId===id).provenance.operands.yearStemIndex)
  ||!['chuMenh','chuThan'].every(id=>p.operands.yearBranchId===chart.facts.find(f=>f.factId===id).provenance.operands.yearBranchId)
  ||!equal(p.operands.cuc,chart.facts.find(f=>f.factId==='cuc').value===null?null:Object.fromEntries(Object.entries(chart.facts.find(f=>f.factId==='cuc').value).filter(([k])=>k!=='element')))
  ||p.operands.hourBranchId!==v.NATIVE_HOUR_BRANCH||p.operands.menhBranchId!==v.MENH_BRANCH)throw Error('Natal calculation provenance');
 const born=chart.facts.find(f=>f.factId==='menhElement'),cuc=chart.facts.find(f=>f.factId==='cuc');
 const elements={Kim:'METAL','Mộc':'WOOD','Thủy':'WATER','Hỏa':'FIRE','Thổ':'EARTH'};
 if(p.operands.napAm!==(born.value?.napAm??null)
  ||v.BIRTH_YEAR_NAP_AM_ELEMENT!==null&&v.BIRTH_YEAR_NAP_AM_ELEMENT!==elements[born.value?.element]
  ||v.CUC_ELEMENT!==null&&v.CUC_ELEMENT!==elements[cuc.value?.element])throw Error('Natal element identity');
 const used=new Set();
 for(const id of ids){
  const row=n.units[id];
  if(!exact(row,['unit','applicability','calculationRevision'])||row.calculationRevision!==chart.calculationRevision)throw Error('Natal revision');
  const u=row.unit;
  if(!exact(u?.binding,['sourceProfile','calculationProfile','sourceRefs','witnessIndependence'])||!exact(u?.provenance,['packetRef','recordId','adoptionRef','sourceInputsRef'])||!Array.isArray(u?.binding?.sourceRefs)||u.binding.sourceRefs.length<1||u.binding.sourceRefs.length>8||u.provenance?.sourceInputsRef!=='sourceInputs')throw Error('Natal source references');
  const {sourceRefs,...binding}=u.binding,{sourceInputsRef:_sourceInputsRef,...provenance}=u.provenance;
  const sources=sourceRefs.map(i=>{if(!Number.isInteger(i)||i<0||!n.sources[i])throw Error('Natal source reference');used.add(i);return n.sources[i];});
  row.unit={...u,binding:{...binding,sources},provenance:{...provenance,sourceInputs:n.sourceInputs}};
  if(await digest(row.unit)!==NATAL_UNIT_FINGERPRINTS[id])throw Error('Natal source content mismatch');
  const a=row.applicability,keys=['unitId','result','determiningNodes','unresolved','maskedUnresolved','conventions','nonDecisiveConventions','peers','chartRefRef','alternativeChecks','uncomputableAlternatives','errors','intrinsicResult','cellDisputes'];
  if(!exact(a,keys)||a.unitId!==id||!['APPLIES','DOES_NOT_APPLY','UNRESOLVED','NOT_EVALUABLE'].includes(a.result)||a.intrinsicResult!==a.result||a.chartRefRef!=='chartRef'
   ||!['conventions','nonDecisiveConventions','peers','alternativeChecks','uncomputableAlternatives','cellDisputes'].every(k=>Array.isArray(a[k])&&!a[k].length)
   ||!Array.isArray(a.errors)||a.errors.length>4||!a.errors.every(e=>exact(e,['path','code'])&&({NATAL_REQUIRED_FACT_MISSING:'/chart/facts',REQUIRED_INPUT_MISSING:'/chart/input'})[e.code]===e.path))throw Error('Natal applicability');
  const {chartRefRef:_chartRefRef,...result}=a;
  row.applicability={...result,chartRef:chart.chartRef,determiningNodes:traceRows(a.determiningNodes,row.unit,n),unresolved:traceRows(a.unresolved,row.unit,n),maskedUnresolved:traceRows(a.maskedUnresolved,row.unit,n)};
  const condition=row.applicability.determiningNodes.find(r=>r.side==='condition')?.status,exclusion=row.applicability.determiningNodes.find(r=>r.side==='exclusion')?.status;
  if(a.result==='APPLIES'&&(condition!=='MATCH'||exclusion!=='NO_MATCH'||a.errors.length||a.unresolved.length)
   ||a.result==='DOES_NOT_APPLY'&&condition!=='NO_MATCH'
   ||a.result==='UNRESOLVED'&&condition!=='UNRESOLVED'
   ||a.result==='NOT_EVALUABLE'&&!a.errors.length)throw Error('Natal result/trace mismatch');
 }
 if(used.size!==n.sources.length||new Set(n.sources.map(s=>JSON.stringify(canonical(s)))).size!==n.sources.length)throw Error('Unreferenced natal source');
 if(!Array.isArray(n.sections)||new Set(n.sections.map(s=>s.kind)).size!==n.sections.length)throw Error('Natal sections');
 for(const s of n.sections)if(!exact(s,['kind','citedUnits'])||!kinds.includes(s.kind)||!Array.isArray(s.citedUnits)||!s.citedUnits.length)throw Error('Natal section');
 for(const kind of kinds){const expected=ids.filter(id=>kind==='conditions'||primary(n.units[id])===kind),actual=n.sections.find(s=>s.kind===kind)?.citedUnits??[];
  if(!equal([...actual].sort(),[...expected].sort()))throw Error('Natal section accounting');}
 if(!equal(n.missingMeanings,[{sourceProfile:'T1_TANBIEN',relation:'SAME',status:'NO_UNIT',meaning:'UNRESOLVED'},{sourceProfile:'T1_TANBIEN',relation:'OVERCOME_BY',status:'NO_UNIT',meaning:'UNRESOLVED'}]))throw Error('Natal missing meaning');
 return n;
}
