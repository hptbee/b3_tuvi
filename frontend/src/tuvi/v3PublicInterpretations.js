// Strict public presentation only. No publication allowlist, private identity registry or research imports.
import {CONTEXT_STAR_NAMES} from './publicStarIdentities.js';
import {PALACE_LABELS} from '../components/structuredAnalysisContract.js';
import { normalizePublicProvenance } from './publicProvenance.js';
import { isSafePublicText } from './publicTextGuard.js';
const fields=['starId','palace','cohostStarIds','polarity','paragraphs','conditionVi','exclusionVi','cautionVi','sourceExplanationVi','relationNoticeVi','attributionVi','sourceDisclosureVi','applicability','provenance'];
const peerPolicyFields=['precedence','netting','suppression','polarityRead'];
const nonNettingFields=['netting','scoring','winner'];
const lifecycleFields=['thanhCach','phaCach','bienCach','cuuGiai'];
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const plain=v=>isSafePublicText(v,4000);
const validPeerPolicy=p=>exact(p,peerPolicyFields)&&p.precedence==='NONE'&&p.netting===false&&p.suppression===false&&p.polarityRead===false;
const validNonNetting=n=>exact(n,nonNettingFields)&&n.netting===false&&n.scoring==='NONE'&&n.winner===null;
const validFormationId=v=>typeof v==='string'&&v.length<=64&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)&&plain(v);
const validLifecycle=l=>exact(l,lifecycleFields)&&['SOURCE_BACKED','UNRESOLVED'].includes(l.thanhCach)&&['UNRESOLVED','QUALIFIER_HELD','DISPUTED_HELD'].includes(l.phaCach)&&l.bienCach==='UNRESOLVED'&&['UNRESOLVED','GATED_HELD'].includes(l.cuuGiai);
const freeze=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
function snapshot(input){
 let nodes=0;
 const copy=(v,depth=0)=>{
  if(++nodes>512||depth>8)throw Error();
  if(v===null||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v))return v;
  if(typeof v==='string'){if(v.length>4096)throw Error();return v;}
  if(!v||typeof v!=='object'||![Object.prototype,Array.prototype,null].includes(Object.getPrototypeOf(v)))throw Error();
  const array=Array.isArray(v),keys=Reflect.ownKeys(v);if(keys.length>32||array&&v.length>16)throw Error();
  if(array&&keys.length!==v.length+1)throw Error();
  const out=array?[]:Object.create(null);
  for(const k of keys){if(array&&k==='length')continue;if(typeof k!=='string'||k.length>64||['__proto__','prototype','constructor'].includes(k))throw Error();const d=Object.getOwnPropertyDescriptor(v,k);if(!d||!Object.hasOwn(d,'value'))throw Error();out[k]=copy(d.value,depth+1);}
  return out;
 };
 const data=copy(input);if(new TextEncoder().encode(JSON.stringify(data)).length>64*1024)throw Error();return data;
}
export function normalizeV3PublicInterpretations(payload,selection){
 try{
  const d=snapshot(payload);
  // /2: one or more released items; `undetermined` (only with `released`) says another released reading of this selection could not be determined on this chart.
  if(!exact(d,['schema','availability','selection','interpretations','undetermined'])||d.schema!=='b3.v3-public-interpretations/2'
   ||typeof d.undetermined!=='boolean'||(d.undetermined&&d.availability!=='released')
   ||!exact(d.selection,['starId','palaceId'])||d.selection.starId!==selection.starId||d.selection.palaceId!==selection.palaceId
   ||!Object.hasOwn(CONTEXT_STAR_NAMES,selection.starId)||!Object.hasOwn(PALACE_LABELS,selection.palaceId)
   ||!['none_released','no_applicable','not_evaluable','released'].includes(d.availability)||!Array.isArray(d.interpretations)
   ||(d.availability==='released')!==Boolean(d.interpretations.length))throw Error();
  const seen=new Set();
  for(const c of d.interpretations){
   const hasFormationId=Object.hasOwn(c,'formationId');
   const hasLifecycle=Object.hasOwn(c,'lifecycle');
   const formationKeys=[...fields,'formationName','regime','peerPolicy',...(hasFormationId?['formationId']:[]),...(hasLifecycle?['lifecycle']:[])];
   const isFormationPeer=exact(c,formationKeys)
    &&c.regime==='formation_peer'&&plain(c.formationName)&&validPeerPolicy(c.peerPolicy)
    &&(!hasFormationId||validFormationId(c.formationId))
    &&(!hasLifecycle||validLifecycle(c.lifecycle));
   const hasRegime=Object.hasOwn(c,'regime');
   const hasNonNetting=Object.hasOwn(c,'nonNetting');
   const standardKeys=[...fields,...(hasRegime?['regime']:[]),...(hasNonNetting?['nonNetting']:[])];
   const isStandard=exact(c,standardKeys)
    &&(!hasRegime||['explicit_rule','derived_rule','derived_fallback'].includes(c.regime))
    &&(!hasNonNetting||validNonNetting(c.nonNetting));
   const validKeys=isStandard||isFormationPeer;
   if(!validKeys||c.starId!==selection.starId||c.palace!==selection.palaceId||c.applicability!=='APPLIES'
    ||!['favourable','unfavourable','mixed','neutral'].includes(c.polarity)||!Array.isArray(c.cohostStarIds)||new Set(c.cohostStarIds).size!==c.cohostStarIds.length
    ||c.cohostStarIds.some(id=>id===c.starId||!Object.hasOwn(CONTEXT_STAR_NAMES,id))||!Array.isArray(c.paragraphs)||!c.paragraphs.length||c.paragraphs.length>8||!c.paragraphs.every(plain)
    ||!fields.filter(k=>k.endsWith('Vi')).every(k=>plain(c[k]))||!normalizePublicProvenance(c.provenance))throw Error();
   const key=JSON.stringify(c);if(seen.has(key))throw Error();seen.add(key);
  }
  return freeze({status:'available',...d});
 }catch{return {status:'invalid_response'};}
}
