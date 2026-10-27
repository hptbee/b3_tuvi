// Source-rule reference only. No production/chart engine, observed snapshot or external implementation imports.
export const mod=n=>(n%12+12)%12;
const ok=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
const req=(v,n,k)=>{if(!ok(v,n))throw Error('INPUT_NOT_EVALUABLE:'+k);return v;};
export function direction(f){req(f.stem,10,'stem');req(f.branch,12,'branch');if(f.stem%2!==f.branch%2||!['male','female'].includes(f.sex))throw Error('INPUT_NOT_EVALUABLE:sex_or_year_pair');return(f.sex==='male')===(f.stem%2===0)?1:-1;}
export function anchors(f,r){
 req(f.stem,10,'stem');req(f.lunar?.month-1,12,'month');req(f.hourIndex,12,'hour');
 if(f.lunar.leap!==false)throw Error('INPUT_NOT_EVALUABLE:leap_profile');
 const monthBase=mod(f.lunar.month+1),menh=mod(monthBase-f.hourIndex),than=mod(monthBase+f.hourIndex);
 const row=r.cucRows.find(x=>x.branches.includes(menh));if(!row)throw Error('SOURCE_AMBIGUOUS:cuc_row');
 const cuc=row.values[f.stem%5];if(![2,3,4,5,6].includes(cuc))throw Error('SOURCE_AMBIGUOUS:cuc_value');
 return{menh,than,cuc,monthBase};
}
export function calculate(f,r,familyId,profile){
 const family=r.families.find(x=>x.id===familyId);if(!family||!family.profiles.includes(profile))throw Error('SOURCE_AMBIGUOUS:profile_family');
 let start,sign,values={},trace={},ambiguous=[];
 const year=()=>req(f.branch,12,'year_branch');
 const ring=(ids,s,d)=>Object.fromEntries(ids.map((id,i)=>[id,mod(s+d*i)]));
 switch(familyId){
 case'THAI_TUE':start=year();sign=1;values=ring(r.tue,start,sign);break;
 case'BAC_SI':sign=direction(f);start=r.locTonByStem[f.stem];values=ring(r.bac,start,sign);if(profile==='T1_TANBIEN')ambiguous=['quan_phu_1ee7'];break;
 case'KHOC_HU':values={thien_khoc:mod(6-year()),thien_hu:mod(6+year())};break;
 case'LONG_PHUONG':values={long_tri:mod(4+year()),phuong_cac:mod(10-year())};break;
 case'THAI_CAO':req(f.hourIndex,12,'hour');values={thai_phu:mod(6+f.hourIndex),phong_cao:mod(2+f.hourIndex)};break;
 case'TAI_THO':{const a=anchors(f,r);values={thien_tai:mod(a.menh+year()),thien_tho:mod(a.than+year())};trace=a;break;}
 case'DAO_HOA':values={dao_hoa:r.daoByYearBranch[year()]};break;
 case'HOA_CAI':values={hoa_cai:r.hoaCaiByYearBranch[year()]};break;
 case'THIEN_KHONG':values={thien_khong:mod(year()+1)};break;
 case'HONG_HY':year();if(profile==='T1_TANBIEN'){values={hong_loan:null,thien_hy:null};ambiguous=family.stars;}else{const hong=mod(3-f.branch);values={hong_loan:hong,thien_hy:mod(hong+6)};}break;
 case'TRANG_SINH':{sign=direction(f);const a=anchors(f,r);start=r.stageStartByCuc[a.cuc];trace=a;
  if(profile==='T1_TANBIEN'){values=Object.fromEntries(r.stages.map(s=>[s,null]));ambiguous=[...r.stages];}
  else values=ring(r.stages,start,sign);break;}
 default:throw Error('NOT_VERIFIED:family');
 }
 return{familyId,profile,evidenceClass:'SOURCE_RULE_DERIVED',values,ambiguous,trace:{...trace,...(start!==undefined?{start}:{}),...(sign!==undefined?{direction:sign}:{})}};
}
export function classify(expected,observed,{ambiguous=false,variants=[]}={}){
 if(ambiguous)return'SOURCE_AMBIGUOUS';
 if(expected===null||expected===undefined)return'INPUT_NOT_EVALUABLE';
 if(observed===null||observed===undefined)return'NOT_VERIFIED';
 if(expected===observed)return'MATCH';
 return variants.some(v=>v.value===observed&&v.sourceRef&&v.profile)?'SCHOOL_VARIANT':'MISMATCH';
}
