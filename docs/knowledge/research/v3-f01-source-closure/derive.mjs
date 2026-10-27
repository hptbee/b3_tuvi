// Source-only arithmetic. No production engine or observation imports.
export const mod=n=>(n%12+12)%12;
const integer=(v,min,max,k)=>{if(!Number.isInteger(v)||v<min||v>max)throw Error('INPUT_NOT_EVALUABLE:'+k);};
export function monthFor(lunar,profile){integer(lunar?.month,1,12,'month');integer(lunar?.day,1,30,'day');if(typeof lunar.leap!=='boolean')throw Error('INPUT_NOT_EVALUABLE:leap');if(!['B3_DECLARED_DAY15','IZTRO_AFTER15'].includes(profile))throw Error('SOURCE_AMBIGUOUS:calendar_profile');if(!lunar.leap)return lunar.month;return (profile==='B3_DECLARED_DAY15'?lunar.day>=15:lunar.day>15)?lunar.month%12+1:lunar.month;}
export function anchors(lunar,hour,profile){integer(hour,0,11,'hour');const month=monthFor(lunar,profile);return {menh:mod(month+1-hour),than:mod(month+1+hour)};}
export function quyCandidates(khuc,day,profile){integer(khuc,0,11,'khuc');integer(day,1,30,'day');if(profile!=='T1_TANBIEN')throw Error('SOURCE_AMBIGUOUS:source_profile');return {endpoint:mod(khuc-day+1),retrace:mod(khuc-day+2),absoluteBackward:mod(khuc-day),status:'SOURCE_AMBIGUOUS'};}
export function boundaryControl(c){
 if(c?.calendarProfile!=='b3-vietnamese-utc7/v1:REUSED_PUBLISHED_ASTRONOMY_CONTROL')throw Error('INPUT_NOT_EVALUABLE:calendar_profile');
 integer(c?.effectiveMonth,1,12,'effectiveMonth');integer(c?.hourBranchIndex,0,11,'hour');
 const p=c.sourceProfile;
 if(!['T1_ANCHORS_CONDITIONAL_EFFECTIVE_MONTH_2','T1_ANCHORS_PLUS_MODERN_HELPER_AFTER15','T1_ANCHORS_CONDITIONAL_PRODUCT_DAY15_POLICY','T1_ANCHORS_PLUS_MODERN_RAW_HELPER_INDEX12','T1_ANCHORS_CIVIL_LUNAR_INPUT','T1_ANCHORS_CONDITIONAL_CIVIL_RETENTION','T1_ANCHORS_CONDITIONAL_NEXT_DATE'].includes(p))throw Error('SOURCE_AMBIGUOUS:source_profile');
 let expectedMonth;
 if(p==='T1_ANCHORS_PLUS_MODERN_RAW_HELPER_INDEX12') {if(c.clock!=='23:00'||c.lunar?.leap!==true)throw Error('INPUT_NOT_EVALUABLE:raw_helper');expectedMonth=c.lunar.month;}
 else if(p==='T1_ANCHORS_CONDITIONAL_PRODUCT_DAY15_POLICY')expectedMonth=monthFor(c.lunar,'B3_DECLARED_DAY15');
 else if(p==='T1_ANCHORS_PLUS_MODERN_HELPER_AFTER15')expectedMonth=monthFor(c.lunar,'IZTRO_AFTER15');
 else if(p==='T1_ANCHORS_CONDITIONAL_EFFECTIVE_MONTH_2') {if(c.lunar?.leap!==true)throw Error('INPUT_NOT_EVALUABLE:conditional_leap');expectedMonth=2;}
 else {if(c.lunar?.leap!==false)throw Error('INPUT_NOT_EVALUABLE:civil_input');expectedMonth=monthFor(c.lunar,'B3_DECLARED_DAY15');}
 if(expectedMonth!==c.effectiveMonth)throw Error('INPUT_NOT_EVALUABLE:effective_month_profile');
 return {menh:mod(c.effectiveMonth+1-c.hourBranchIndex),than:mod(c.effectiveMonth+1+c.hourBranchIndex)};
}
const STEMS=['Giáp','Ất','Bính','Đinh','Mậu','Kỷ','Canh','Tân','Nhâm','Quý'];
const BRANCHES=['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
export function napAm(rows,input,profile){
 if(profile!=='Q3-T1-NAPAM')throw Error('SOURCE_AMBIGUOUS:source_profile');
 const stem=STEMS.indexOf(input?.can),branch=BRANCHES.indexOf(input?.chi);
 if(stem<0||branch<0||(stem%2)!==(branch%2))throw Error('INPUT_NOT_EVALUABLE:sexagenary_pair');
 const cycle=Array.from({length:60},(_,i)=>i).find(i=>i%10===stem&&i%12===branch);
 const matches=rows.filter(r=>r.cycleIndex===cycle&&r.can===input.can&&r.chi===input.chi);
 if(matches.length!==1)throw Error('INPUT_NOT_EVALUABLE:source_identity');
 return matches[0];
}
export function grade(rows,input,profile){
 if(!BRANCHES.includes(input?.branch))throw Error('INPUT_NOT_EVALUABLE:branch');
 const matches=rows.filter(r=>r.starId===input?.starId&&r.sourceId===profile);
 if(matches.length!==1)throw Error('SOURCE_AMBIGUOUS:source_profile');
 const r=matches[0];return {gradeLabel:r.branches.includes(input.branch)?r.gradeLabel:null,predicateEligible:false};
}
// Bind any proposed comparison to its source-only witness before comparing values.
export function bindWitness(control,context){
 if(context?.sourceProfile!==control.sourceProfile)throw Error('SOURCE_AMBIGUOUS:source_profile');
 if(context?.calendarProfile!==control.calendarProfile)throw Error('INPUT_NOT_EVALUABLE:calendar_profile');
 if(context?.chartRevision!=='2e6c5801e6eeef5ca7dd218f2ed0cdaf920614d9'||context?.observationBaseline!=='7f5da6802fa8d1602e6006d824ef8b02e644fe45')throw Error('INPUT_NOT_EVALUABLE:chart_revision');
 if(context?.solar!==control.solar||context?.clock!==control.clock||JSON.stringify(context?.lunar)!==JSON.stringify(control.lunar)||context?.hourBranchIndex!==control.hourBranchIndex)throw Error('INPUT_NOT_EVALUABLE:natal_identity');
 return boundaryControl(control);
}
export function bindQuy(control,context){
 if(context?.sourceProfile!=='T1_TANBIEN')throw Error('SOURCE_AMBIGUOUS:source_profile');
 if(context?.calendarProfile!=='b3-vietnamese-utc7/v1')throw Error('INPUT_NOT_EVALUABLE:calendar_profile');
 if(context?.chartRevision!=='2e6c5801e6eeef5ca7dd218f2ed0cdaf920614d9'||context?.observationBaseline!=='7f5da6802fa8d1602e6006d824ef8b02e644fe45')throw Error('INPUT_NOT_EVALUABLE:chart_revision');
 const o=control?.operands;
 if(control?.id!=='Q1-REF001'||context?.solar!==o?.solar||context?.civilHour!==o?.civilHour||context?.hourIndex!==o?.hourIndex||context?.lunarDay!==o?.lunarDay)throw Error('INPUT_NOT_EVALUABLE:natal_identity');
 integer(o.hourIndex,0,11,'hour');return quyCandidates(mod(4+o.hourIndex),o.lunarDay,'T1_TANBIEN');
}
