// Research-only source predicates. No runtime/chart evaluator import and no synthesis algorithm.
const elements=new Set(['METAL','WATER','WOOD','FIRE','EARTH']);
export const CUC_ELEMENT={2:'WATER',3:'WOOD',4:'METAL',5:'EARTH',6:'FIRE'};
// T1 p24 §§11.1.1/11.1.2, explicit directed cycles, not a rule about good/bad by themselves.
export const GENERATES={METAL:'WATER',WATER:'WOOD',WOOD:'FIRE',FIRE:'EARTH',EARTH:'METAL'};
export const OVERCOMES={METAL:'WOOD',WOOD:'EARTH',EARTH:'WATER',WATER:'FIRE',FIRE:'METAL'};
// Qing names these branches, source order preserved here; numerical encoding Tý=0.
export const YANG=[2,6,10,8,0,4],YIN=[5,9,1,11,3,7];
export function branchClass(n){if(n===null||n===undefined)return null;if(!Number.isInteger(n)||n<0||n>11)throw Error('INVALID_BRANCH');return YANG.includes(n)?'YANG':YIN.includes(n)?'YIN':null;}
export function relation(a,b){if(a==null||b==null)return null;if(!elements.has(a)||!elements.has(b))throw Error('UNKNOWN_ELEMENT');if(a===b)return'SAME';if(GENERATES[a]===b)return'GENERATES';if(GENERATES[b]===a)return'GENERATED_BY';if(OVERCOMES[a]===b)return'OVERCOMES';if(OVERCOMES[b]===a)return'OVERCOME_BY';throw Error('UNDEFINED_RELATION');}
export function sourceTruth(id,f,profile){
 const required=id.startsWith('H-MC-')?'T1_TANBIEN':'QING_QUANSHU';if(profile!==required)return'NOT_EVALUABLE';
 let yes;
 if(id.startsWith('H-MC-')){const r=relation(f.birthElement,f.cucElement);if(r===null)return'NOT_EVALUABLE';const wanted={'H-MC-01':'GENERATES','H-MC-02':'GENERATED_BY','H-MC-03':'OVERCOMES'}[id];if(!wanted)throw Error('UNKNOWN_PROPOSAL');yes=r===wanted;}
 else if(id==='H-HOUR-01'||id==='H-HOUR-02'){const a=branchClass(f.hourIndex),b=branchClass(f.menh);if(a===null||b===null)return'NOT_EVALUABLE';yes=id==='H-HOUR-01'?a===b:a!==b;}
 else throw Error('BLOCKED_OR_UNKNOWN_PROPOSAL');
 return yes?'MATCH':'NO_MATCH';
}
