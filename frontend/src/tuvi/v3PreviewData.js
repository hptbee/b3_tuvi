// Bounded plain-data copy for authenticated internal evidence DTOs. Never executes getters or interprets predicates.
export function snapshotPreviewData(input) {
 let nodes=0,bytes=0;
 const encoder=new TextEncoder();
 function copy(v,depth=0){
  if(++nodes>30000||depth>48)throw Error('Preview limit');
  if(v===null||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v)){bytes+=8;return v;}
  if(typeof v==='string'){
   if(v.length>256*1024)throw Error('Preview limit');
   bytes+=encoder.encode(JSON.stringify(v)).length;if(bytes>300000)throw Error('Preview limit');return v;
  }
  if(!v||typeof v!=='object'||![Object.prototype,Array.prototype,null].includes(Object.getPrototypeOf(v))||Array.isArray(v)&&v.length>30000)throw Error('Invalid preview');
  const keys=Reflect.ownKeys(v);if(keys.length>4096)throw Error('Preview limit');
  const out=Array.isArray(v)?[]:Object.create(null);
  for(const key of keys){
   if(Array.isArray(v)&&key==='length')continue;
   if(typeof key!=='string'||['__proto__','prototype','constructor','score','weight','rank','prediction','overallVerdict'].includes(key))throw Error('Invalid preview');
   const d=Object.getOwnPropertyDescriptor(v,key);if(!d||!Object.hasOwn(d,'value'))throw Error('Invalid preview');
   bytes+=key.length+4;out[key]=copy(d.value,depth+1);
  }
  return out;
 }
 const data=copy(input);if(encoder.encode(JSON.stringify(data)).length>256*1024)throw Error('Preview limit');return data;
}
export const exactPreviewKeys=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).sort().join('|')===[...keys].sort().join('|');
export function validPreviewChartRef(p){
 return (exactPreviewKeys(p,['engineVersion','schoolId','calendarConvention','brightnessProfile','tuHoaTable','chuMenhBy','hourBranch'])
   ||exactPreviewKeys(p,['engineVersion','schoolId','calendarConvention','brightnessProfile','tuHoaTable','chuMenhBy','hourBranch','luuHaTable'])
     &&['t1-tan-bien-8-31','b3-legacy-initial'].includes(p.luuHaTable))
  &&p.engineVersion==='b3-normalized-natal-v1'&&p.schoolId==='vn-tam-hop-default'&&p.calendarConvention==='b3-vietnamese-utc7/v1'
  &&p.brightnessProfile===null&&p.tuHoaTable==='RUNTIME_ENGINE'&&p.chuMenhBy==='yearChi'&&Number.isInteger(p.hourBranch)&&p.hourBranch>=1&&p.hourBranch<=12;
}
