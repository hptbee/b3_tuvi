// Research expectations only: no backend/src imports, engine snapshots or external chart calls.
export const mod=(n,b=12)=>(n%b+b)%b;
export const BRANCHES=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
export const STARS={'紫微':'tu_vi','天機':'thien_co','太陽':'thai_duong','武曲':'vu_khuc','天同':'thien_dong','廉貞':'liem_trinh','天府':'thien_phu','太陰':'thai_am','貪狼':'tham_lang','巨門':'cu_mon','天相':'thien_tuong','天梁':'thien_luong','七殺':'that_sat','破軍':'pha_quan','文昌':'van_xuong','文曲':'van_khuc','左輔':'ta_phu','右弼':'huu_bat'};
export const VN={'Tử Vi':'tu_vi','Thiên Cơ':'thien_co','Thái Dương':'thai_duong','Vũ Khúc':'vu_khuc','Thiên Đồng':'thien_dong','Liêm Trinh':'liem_trinh','Thiên Phủ':'thien_phu','Thái Âm':'thai_am','Tham Lang':'tham_lang','Cự Môn':'cu_mon','Thiên Tướng':'thien_tuong','Thiên Lương':'thien_luong','Thất Sát':'that_sat','Phá Quân':'pha_quan','Văn Xương':'van_xuong','Văn Khúc':'van_khuc','Tả Phù':'ta_phu','Tả Phụ':'ta_phu','Hữu Bật':'huu_bat'};
export function operands(f){
 for(const [k,n] of [['stem',10],['branch',12],['hourIndex',12]])if(!Number.isInteger(f?.[k])||f[k]<0||f[k]>=n)throw Error('INPUT_NOT_EVALUABLE:'+k);
 if(!['male','female'].includes(f.sex)||f.stem%2!==f.branch%2)throw Error('INPUT_NOT_EVALUABLE:sex_or_sexagenary_parity');
}
export function group(branch,r){const i=r.yearGroups.findIndex(a=>a.includes(branch));if(i<0)throw Error('INPUT_NOT_EVALUABLE:year_group');return i;}
export function hlinh(f,r,profile){operands(f);const p=r.profiles.find(p=>p.id===profile);if(!p)throw Error('SOURCE_AMBIGUOUS:unknown_profile');const starts=p.hlinhStarts[group(f.branch,r)];const forward=(f.sex==='male')===(f.stem%2===0);const directions=p.direction==='BOTH_FORWARD'?[1,1]:[forward?1:-1,forward?-1:1];return{hoa_tinh:mod(starts[0]+directions[0]*f.hourIndex),linh_tinh:mod(starts[1]+directions[1]*f.hourIndex),trace:{starts,directions,steps:f.hourIndex,yearGroup:group(f.branch,r)}};}
export function markers(f,r){operands(f);const start=mod(f.branch-f.stem);if(!Object.hasOwn(r.tuanByGiapStart,start))throw Error('INPUT_NOT_EVALUABLE:cycle');return{tuan:r.tuanByGiapStart[start],triet:r.trietByStemPair[f.stem%5],trace:{giapStart:start}};}
export function horse(f,r){operands(f);return r.thienMa[group(f.branch,r)];}
export function period(f,core){operands(f);if(!core||!Number.isInteger(core.menh)||core.menh<0||core.menh>11||![2,3,4,5,6].includes(core.cuc))throw Error('NOT_VERIFIED:period_core');const direction=(f.sex==='male')===(f.stem%2===0)?1:-1;return Object.fromEntries(Array.from({length:12},(_,i)=>[mod(core.menh+direction*i),core.cuc+10*i]));}
export function smallPeriod(f,r){operands(f);const start=[10,7,4,1][group(f.branch,r)],direction=f.sex==='male'?1:-1;return Array.from({length:12},(_,ageMinusOne)=>({nominalAge:ageMinusOne+1,branch:mod(start+direction*ageMinusOne)}));}
export function carrier(row,profile,slot){const name=row?.profiles?.[profile]?.stars?.[slot];if(!Object.hasOwn(VN,name))throw Error('SOURCE_AMBIGUOUS:carrier');return VN[name];}
export function carrierPlacement(core,id){const n=core?.main?.[id]??core?.supporting?.[id];return Number.isInteger(n)?n:null;}
export const gradeLetter=raw=>({'miếu':'M','vượng':'V','đắc':'Đ','bình hòa':'B','hãm':'H'})[raw]??null;
