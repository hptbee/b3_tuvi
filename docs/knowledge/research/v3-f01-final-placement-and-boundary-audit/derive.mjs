// Source-only reference: no backend/src, external chart or observation import.
import{anchors as priorAnchors}from'../v3-f01-supporting-placement-audit/derive.mjs';
export const mod=n=>(n%12+12)%12;
const req=(v,lo,hi,key)=>{if(!Number.isInteger(v)||v<lo||v>hi)throw Error('INPUT_NOT_EVALUABLE:'+key);};
export function monthFor(f,profile){req(f.lunar?.month,1,12,'month');req(f.lunar?.day,1,30,'day');if(typeof f.lunar?.leap!=='boolean')throw Error('INPUT_NOT_EVALUABLE:leap');if(!['B3_DECLARED_DAY15','IZTRO_AFTER15'].includes(profile))throw Error('SOURCE_AMBIGUOUS:month_profile');if(!f.lunar.leap)return f.lunar.month;const advance=profile==='B3_DECLARED_DAY15'?f.lunar.day>=15:f.lunar.day>15;return advance?f.lunar.month%12+1:f.lunar.month;}
export function inputs(f,anchorRules,{monthConvention}={}){
 req(f.stem,0,9,'stem');req(f.branch,0,11,'year_branch');if(f.stem%2!==f.branch%2)throw Error('INPUT_NOT_EVALUABLE:sexagenary_pair');req(f.hourIndex,0,11,'hour');req(f.lunar?.day,1,30,'day');req(f.lunar?.month,1,12,'month');if(typeof f.lunar.leap!=='boolean')throw Error('INPUT_NOT_EVALUABLE:leap');
 if(f.lunar.leap&&!monthConvention)throw Error('SOURCE_AMBIGUOUS:unselected_leap_month');
 const month=monthConvention?monthFor(f,monthConvention):f.lunar.month,a=priorAnchors({...f,lunar:{...f.lunar,month,leap:false}},anchorRules),ta=mod(4+month-1),huu=mod(10-month+1),xuong=mod(10-f.hourIndex),khuc=mod(4+f.hourIndex),loc=anchorRules.locTonByStem[f.stem];
 return{...a,month,day:f.lunar.day,hour:f.hourIndex,year:f.branch,stem:f.stem,ta,huu,xuong,khuc,loc,sourceMonthClass:monthConvention?'CONVENTION_CONDITIONAL':'REGULAR_SOURCE_INPUT'};
}
export function calculate(f,r,anchorRules,familyId,profile,options){
 const fam=r.families.find(f=>f.id===familyId);if(!fam?.profiles.includes(profile))throw Error('SOURCE_AMBIGUOUS:source_profile');
 const a={},needMonth=['THAI_TOA','HINH_DIEU_Y','GIAI','THUONG_SU','DAU_QUAN'].includes(familyId),needDay=['THAI_TOA','QUANG_QUY'].includes(familyId),needHour=['QUANG_QUY','THUONG_SU','DAU_QUAN'].includes(familyId),needStem=['AN_PHU','QUAN_PHUC','LUU_HA','THIEN_TRU','VAN_TINH'].includes(familyId),needYear=['DUC','GIAI','CO_QUA','KIEP_SAT','PHA_TOAI','DAU_QUAN'].includes(familyId);
 if(needMonth){req(f?.lunar?.month,1,12,'month');if(typeof f.lunar.leap!=='boolean')throw Error('INPUT_NOT_EVALUABLE:leap');if(f.lunar.leap&&!options?.monthConvention)throw Error('SOURCE_AMBIGUOUS:unselected_leap_month');a.month=options?.monthConvention?monthFor(f,options.monthConvention):f.lunar.month;}
 if(needDay){req(f?.lunar?.day,1,30,'day');a.day=f.lunar.day;}
 if(needHour){req(f?.hourIndex,0,11,'hour');a.hour=f.hourIndex;}
 if(needStem){req(f?.stem,0,9,'stem');a.stem=f.stem;a.loc=anchorRules.locTonByStem[f.stem];}
 if(needYear){req(f?.branch,0,11,'year_branch');a.year=f.branch;}
 if(familyId==='THAI_TOA'){a.ta=mod(4+a.month-1);a.huu=mod(10-a.month+1);}
 if(familyId==='QUANG_QUY'){a.xuong=mod(10-a.hour);a.khuc=mod(4+a.hour);}
 if(familyId==='THUONG_SU')a.menh=mod(a.month+1-a.hour);
 const{day:d,month:m,year:b,stem:s,hour:h}=a;let values={},ambiguous=[];
 switch(familyId){
 case'THAI_TOA':values={tam_thai:mod(a.ta+d-1),bat_toa:mod(a.huu-d+1)};break;
 case'QUANG_QUY':values={an_quang:mod(a.xuong+d-2),thien_quy:profile==='MODERN_SETUP'?mod(a.khuc+d-2):null};if(profile==='T1_TANBIEN')ambiguous=['thien_quy'];break;
 case'DUC':values={thien_duc:mod(9+b),nguyet_duc:mod(5+b)};break;
 case'HINH_DIEU_Y':values={thien_hinh:mod(9+m-1),thien_dieu:mod(1+m-1),thien_y:mod(1+m-1)};break;
 case'AN_PHU':values={quoc_an:mod(a.loc+8),duong_phu:mod(a.loc-7)};break;
 case'GIAI':values={thien_giai:mod(8+m-1),dia_giai:mod(7+m-1),giai_than:mod(10-b)};break;
 case'THUONG_SU':values={thien_thuong:mod(a.menh-7),thien_su:mod(a.menh-5)};break;
 case'LA_VONG':values={thien_la:4,dia_vong:10};break;
 case'QUAN_PHUC':values={thien_quan:r.quanByStem[s],thien_phuc:r.phucByStem[s]};break;
 case'CO_QUA':values={co_than:r.coByBranch[b],qua_tu:r.quaByBranch[b]};break;
 case'KIEP_SAT':values={kiep_sat:r.kiepByBranch[b]};break;
 case'PHA_TOAI':values={pha_toai:r.phaByBranch[b]};break;
 case'LUU_HA':values={luu_ha:r.luuHaByStem[s]};break;
 case'THIEN_TRU':values={thien_tru:(profile==='T1_TANBIEN'?r.truByStem:r.modernTruByStem)[s]};break;
 case'VAN_TINH':values={van_tinh:r.vanByStem[s]};break;
 case'DAU_QUAN':values={dau_quan:mod(b-(m-1)+h)};break;
 default:throw Error('NOT_VERIFIED:family');}
 return{familyId,profile,values,ambiguous,trace:a,quyAlternatives:familyId==='QUANG_QUY'?{RETRACE:mod(a.khuc-d+2),ABSOLUTE_BACKWARD:mod(a.khuc-d),MODERN_FORWARD:mod(a.khuc+d-2)}:null};
}
export function classify(expected,observed,{ambiguous=false,variants=[]}={}){if(ambiguous)return'SOURCE_AMBIGUOUS';if(expected==null)return'INPUT_NOT_EVALUABLE';if(observed==null)return'NOT_VERIFIED';if(expected===observed)return'MATCH';return variants.some(v=>v.value===observed&&v.profile&&v.sourceRef)?'SCHOOL_VARIANT':'MISMATCH';}
