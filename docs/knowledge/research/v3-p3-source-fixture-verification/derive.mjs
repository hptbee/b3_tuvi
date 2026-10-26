// Limited source-rule derivation for regular-month fixtures with lunar day divisible by Cục.
// This is not a general chart engine and never evaluates interpretation trees.
export const mod=(n,b=12)=>(n%b+b)%b;
export const BRANCHES=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
export const FUNCTIONS=['menh','huynh_de','phu_the','tu_tuc','tai_bach','tat_ach','thien_di','no_boc','quan_loc','dien_trach','phuc_duc','phu_mau'];
export const LORDS=['tham_lang','cu_mon','loc_ton','van_khuc','liem_trinh','vu_khuc','pha_quan','vu_khuc','liem_trinh','van_khuc','loc_ton','cu_mon'];
export const MAIN_NAMES={'紫微':'tu_vi','天機':'thien_co','太陽':'thai_duong','武曲':'vu_khuc','天同':'thien_dong','廉貞':'liem_trinh','天府':'thien_phu','太陰':'thai_am','貪狼':'tham_lang','巨門':'cu_mon','天相':'thien_tuong','天梁':'thien_luong','七殺':'that_sat','破軍':'pha_quan'};
export function derive(lunar,hourIndex,stemIndex,yearBranch,profile='MODERN_CAPTURE'){
 if(!lunar||lunar.leap!==false||!Number.isInteger(lunar.month)||lunar.month<1||lunar.month>12||!Number.isInteger(lunar.day)||lunar.day<1||lunar.day>30)throw Error('BLOCKED_LUNAR_INPUT_OUTSIDE_RESEARCH_SCOPE');
 if(!Number.isInteger(hourIndex)||hourIndex<0||hourIndex>11||!Number.isInteger(stemIndex)||stemIndex<0||stemIndex>9||!Number.isInteger(yearBranch)||yearBranch<0||yearBranch>11)throw Error('NOT_EVALUABLE_REQUIRED_INPUT');
 if(!['MODERN_CAPTURE','T1_P11'].includes(profile))throw Error('BLOCKED_UNKNOWN_PROFILE');
 const menh=mod(lunar.month+1-hourIndex),than=mod(lunar.month+1+hourIndex);
 const yinStem=mod((stemIndex%5)*2+2,10),menhStem=mod(yinStem+mod(menh-2),10);
 const stemNumber=Math.floor(menhStem/2)+1,branchNumber=[1,1,2,2,3,3,1,1,2,2,3,3][menh];
 const elementNumber=mod(stemNumber+branchNumber-1,5)+1,cuc=[null,3,4,2,6,5][elementNumber];
 if(lunar.day%cuc!==0)throw Error('BLOCKED_NON_DIVISIBLE_ZIWEI_RULE_NOT_IMPLEMENTED');
 const quotient=lunar.day/cuc,ziwei=mod(2+quotient-1),phu=mod(4-ziwei);
 const main={tu_vi:ziwei,thien_co:mod(ziwei-1),thai_duong:mod(ziwei-3),vu_khuc:mod(ziwei-4),thien_dong:mod(ziwei-5),liem_trinh:mod(ziwei-8),thien_phu:phu,thai_am:mod(phu+1),tham_lang:mod(phu+2),cu_mon:mod(phu+3),thien_tuong:mod(phu+4),thien_luong:mod(phu+5),that_sat:mod(phu+6),pha_quan:mod(phu+10)};
 const khoiViet=[[1,7],[0,8],[11,9],[11,9],[1,7],[0,8],[1,7],[6,2],[3,5],[3,5]].map(x=>[...x]);if(profile==='T1_P11')khoiViet[6]=[6,2];
 const[khoi,viet]=khoiViet[stemIndex],loc=[2,3,5,6,5,6,8,9,11,0][stemIndex];
 const supporting={thien_khoi:khoi,thien_viet:viet,ta_phu:mod(4+lunar.month-1),huu_bat:mod(10-lunar.month+1),van_khuc:mod(4+hourIndex),van_xuong:mod(10-hourIndex),dia_kiep:mod(11+hourIndex),dia_khong:mod(11-hourIndex),loc_ton:loc,kinh_duong:mod(loc+1),da_la:mod(loc-1)};
 return {menh,than,palaces:Object.fromEntries(FUNCTIONS.map((id,i)=>[id,mod(menh-i)])),cuc,main,supporting,chuMenh:{yearChi:LORDS[yearBranch],menhChi:LORDS[menh]},trace:{monthBase:mod(lunar.month+1),hourIndex,stemIndex,yearBranch,yinStem,menhStem,stemNumber,branchNumber,elementNumber,quotient,ziwei,phu,profile}};
}
// Geometry checks only. None supplies a formation interpretation or an applicability result.
export function geometry(f){
 const {main:m,supporting:s,menh,than,palaces:p}=f||{};
 if(![menh,than,m?.thien_phu,m?.thien_tuong,s?.thien_khoi,s?.thien_viet,p?.quan_loc,p?.tai_bach].every(n=>Number.isInteger(n)&&n>=0&&n<12))throw Error('NOT_EVALUABLE_REQUIRED_PLACEMENT');
 const zone=[menh,mod(menh+4),mod(menh+6),mod(menh+8)];
 const flanks=[mod(menh-1),mod(menh+1)],pair=[s.thien_khoi,s.thien_viet];
 const hostOpposite=target=>(pair[0]===target&&pair[1]===mod(target+6))||(pair[1]===target&&pair[0]===mod(target+6));
 return {phuTuongTaiQuan:m.thien_phu===p.quan_loc&&m.thien_tuong===p.tai_bach,phuTuongReverse:m.thien_phu===p.tai_bach&&m.thien_tuong===p.quan_loc,t1HostBroad:[menh,p.quan_loc].some(t=>(m.thien_phu===t&&[4,8].includes(mod(m.thien_tuong-t)))||(m.thien_tuong===t&&[4,8].includes(mod(m.thien_phu-t)))),t1HostOpposition:[menh,p.quan_loc].some(t=>(m.thien_phu===t&&mod(m.thien_tuong-t)===6)||(m.thien_tuong===t&&mod(m.thien_phu-t)===6)),khoiVietFlank:pair[0]!==pair[1]&&pair.every(b=>flanks.includes(b)),khoiVietHost:pair.includes(menh),khoiVietHostBroad:((pair[0]===menh&&[4,6,8].includes(mod(pair[1]-menh)))||(pair[1]===menh&&[4,6,8].includes(mod(pair[0]-menh)))),khoiVietHostOppositeMenh:hostOpposite(menh),khoiVietHostOppositeMenhOrThan:hostOpposite(menh)||hostOpposite(than),modernBothInZone:pair.every(b=>zone.includes(b))};
}
