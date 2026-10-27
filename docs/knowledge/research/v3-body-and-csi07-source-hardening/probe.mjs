// Research-only guard-ablation probes, not an InterpretationUnit evaluator.
// No runtime imports, source selection, school decisions or APPLIES output.
const truthAll=xs=>xs.includes('NO_MATCH')?'NO_MATCH':xs.includes('UNKNOWN')?'UNKNOWN':'MATCH';
const equal=(a,b)=>a===b?'MATCH':'NO_MATCH';
const names=['tu_vi','thien_co','thai_duong','vu_khuc','thien_dong','liem_trinh','thien_phu','thai_am','tham_lang','cu_mon','thien_tuong','thien_luong','that_sat','pha_quan'];
export function baseTruth(id,f){
 if(!['J-BODY-01','J-BODY-02','J-CSI07'].includes(id))throw Error('NO_PROBE_FOR_UNRESOLVED_CANDIDATE');
 const stars=id==='J-BODY-02'?names:id==='J-BODY-01'?['thai_am']:['tu_vi','tham_lang'];
 const required=[f?.menh,f?.than,...stars.map(n=>f?.main?.[n])];
 if(id!=='J-BODY-02')required.push(f?.palaces?.phu_the);
 if(required.some(n=>n==null))return'NOT_EVALUABLE';
 if(!required.every(n=>Number.isInteger(n)&&n>=0&&n<12))throw Error('INVALID_BRANCH');
 if(id==='J-BODY-01'){
  return truthAll([equal(f.than,f.palaces.phu_the),equal(f.main.thai_am,f.than)]);
 }
 if(id==='J-BODY-02'){
  return truthAll([equal(f.menh,f.than),[1,4,7,10].includes(f.menh)?'MATCH':'NO_MATCH',names.every(n=>f.main[n]!==f.menh)?'MATCH':'NO_MATCH']);
 }
 if(id==='J-CSI07'){
  // Prior research branch IDs are one-based: [4,10] = Mão,Dậu; derive uses Tý=0.
  return truthAll([equal(f.main.tu_vi,f.palaces.phu_the),equal(f.main.tham_lang,f.palaces.phu_the),[4,10].includes(f.palaces.phu_the+1)?'MATCH':'NO_MATCH']);
 }
}
export function probe(id,f,{profile,semanticGate='UNKNOWN'}={}){
 const expected=id==='J-CSI07'?'quanshu-iztro-2f00e2ab':'T1_TANBIEN';
 if(profile!==expected)return{base:'NOT_EVALUABLE',candidate:'NOT_EVALUABLE',reason:'MISSING_OR_WRONG_SOURCE_PROFILE'};
 if(!['MATCH','NO_MATCH','UNKNOWN'].includes(semanticGate))throw Error('INVALID_SYNTHETIC_GATE');
 const base=baseTruth(id,f);
 if(base==='NOT_EVALUABLE')return{base,candidate:'NOT_EVALUABLE',reason:'MISSING_CHART_FACT'};
 if(base==='NO_MATCH')return{base,candidate:'DOES_NOT_APPLY',maskedUnresolved:semanticGate==='UNKNOWN'};
 if(id==='J-BODY-02')return{base,candidate:'UNRESOLVED',rescue:semanticGate,reason:'MITIGATION_EFFECT_NOT_ADOPTED'};
 const combined=truthAll([base,semanticGate]);
 return{base,candidate:combined==='UNKNOWN'?'UNRESOLVED':combined==='NO_MATCH'?'DOES_NOT_APPLY':'CONDITION_MATCH_ONLY_NOT_APPLICABILITY'};
}
