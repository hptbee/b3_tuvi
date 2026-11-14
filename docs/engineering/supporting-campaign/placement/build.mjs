#!/usr/bin/env node
// Incremental evidence index: retained source comparisons never become current release authority.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {listCatalogStars} from '../../../../backend/src/engine/starCatalog.js';
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const directory='docs/engineering/supporting-campaign/placement';
const snapshotPaths=[
 'docs/knowledge/research/v3-f01-independent-placement-audit/audit.json',
 'docs/knowledge/research/v3-f01-supporting-placement-audit/supporting-audit.json',
 'docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/final-audit.json'
];
const TEST='backend/test/';
const oracles=[
 {ids:['kinh_duong','da_la','loc_ton','thien_khoi','thien_viet'],file:'calculationAudit.test.mjs',scope:'A3:60 sexagenary years x4 sampled births; Khôi/Việt is the explicitly selected modern Canh convention'},
 {ids:['hoa_tinh','linh_tinh','dia_khong','dia_kiep','van_xuong','van_khuc','ta_phu','huu_bat'],file:'calculationAudit.test.mjs',scope:'A4:all60 years; one-third month/hour grid xboth sexes; written rule oracle, not all lunar dates'},
 {ids:['hong_loan','thien_khoc','thien_hu','giai_than','co_than','qua_tu','thien_quan','thien_phuc','quoc_an','tam_thai','bat_toa','an_quang','dau_quan','thien_tai','thien_tho','thien_thuong','thien_su'],file:'supportingPlacementOracle.test.mjs',scope:'Source-derived year/stem tables and sampled day/month/hour grids; leap14/15/16 and wraparound; not all complete solar charts'},
 {ids:['thien_tru','thien_hinh','thien_dieu','thien_y'],file:'supportingPlacementAxes.test.mjs',scope:'All10 stems or12months; hour/sex controls; B3 leap convention separate from source month rule'},
 {ids:['dao_hoa','hong_loan','thien_hy'],file:'supportingFivePlacement.test.mjs',scope:'All12year branches and bounded hour/month/sex/leap variants;2023Tết and uncertain-date controls'},
 {ids:['duong_phu','hoa_cai'],file:'supportingCohortCPlacement.test.mjs',scope:'All10stems or12year branches; bounded month/hour/sex controls'},
 {ids:['thai_tue','thieu_duong','tang_mon','thieu_am','quan_phu_f9','tu_phu','tue_pha','long_duc','bach_ho','phuc_duc','dieu_khach','truc_phu'],file:'supportingCampaignPlacement.test.mjs',scope:'Complete12star source order x12birth-year branches xboth sexes xhour/month ends; source is natal only'},
 {ids:['thien_khong','dia_khong','thien_khoi','thien_viet','thien_quy'],file:'supportingIdentityPlacement.test.mjs',scope:'Distinct year/hour Không identities; Canh Khôi/Việt source variant;12hours x30days Quý arithmetic controls, not adjudication'},
 {ids:['luu_ha'],file:'luuHaProfile.test.mjs',scope:'All10stems, both named tables;10independent solar inputs via real HTTP plus1991Tết boundary; source-derived expectations, not source authentication'}
];
const limits={
 hoa_tinh:'T1 literal and modern forward source profiles disagree on selected rows; sampled matches do not authenticate a universal direction.',
 linh_tinh:'T1 literal and modern forward source profiles disagree on selected rows; sampled matches do not authenticate a universal direction.',
 thien_khoi:'Canh T1 Ngọ/Dần differs from current modern Sửu/Mùi; preserve named readings without adopting another default.',
 thien_viet:'Canh T1 Ngọ/Dần differs from current modern Sửu/Mùi; preserve named readings without adopting another default.',
 thien_quy:'SOURCE_AMBIGUOUS_NOT_VERIFIED: reverse day-count then retreat has competing retrace versus absolute-backward readings; source-closure Q1 did not resolve it.',
 thien_khong:'Birth-year Thiên Không is distinct from hour-based Địa Không even where classical 天空 wording overlaps. No global alias or meaning transfer.',
 dia_khong:'Hour-based Địa Không is distinct from birth-year Thiên Không. Classical 天空 textual identity is not resolved by geometric agreement.',
 thien_tru:'Quý=T1Tuất versus modernHợi remains a named source variant; current T1 row does not establish universality.',
 luu_ha:'Current T1 table is implemented under OD-CALC-LH-01. Frozen predecision mismatches concern the old default. Legacy table remains compatibility-only with unknown original authority; decision is a recorded delegated instruction, not human-authenticated evidence.',
 quan_phu_1ee7:'Quan Phủ in Lộc Tồn ring is not Quan Phù in Thái Tuế ring. A verified placement does not settle cross-source meaning attribution.'
};
export function checkedInputs(base=root, pins=JSON.parse(fs.readFileSync(path.join(base,directory,'input-pins.json'),'utf8')).inputs){
 const result=new Map();
 for(const pin of pins){
  if(typeof pin.path!=='string'||path.isAbsolute(pin.path)||pin.path.split(/[\\/]/u).includes('..'))throw Error('UNSAFE_INPUT_PATH');
  const absolute=path.join(base,pin.path),stat=fs.lstatSync(absolute);
  if(!stat.isFile()||stat.isSymbolicLink())throw Error('NONREGULAR_INPUT:'+pin.path);
  const bytes=fs.readFileSync(absolute);
  if(!['RAW','LF_TEXT'].includes(pin.hashMode))throw Error('UNKNOWN_HASH_MODE');
  const hashInput=pin.hashMode==='LF_TEXT'?bytes.toString('utf8').replaceAll('\r\n','\n'):bytes;
  if(createHash('sha256').update(hashInput).digest('hex')!==pin.sha256)throw Error('PIN_MISMATCH:'+pin.path);
  result.set(pin.path,bytes);
 }
 return result;
}
export function buildPlacementCoverage(base=root){
 const inputs=checkedInputs(base),catalog=listCatalogStars().filter(s=>s.category==='phu_tinh');
 if(catalog.length!==79||new Set(catalog.map(s=>s.starId)).size!==79)throw Error('CATALOG_IDENTITY_DRIFT');
 const byId=new Map(catalog.map(s=>[s.starId,[]]));
 const add=(id,entry)=>{if(byId.has(id))byId.get(id).push(entry);};
 for(const [sourceIndex,file]of snapshotPaths.entries()){
  const data=JSON.parse(inputs.get(file).toString('utf8')),key=sourceIndex===2?'primary':'rows';
  for(const [i,row]of data[key].entries()){
   if(sourceIndex===0){add(row[1],{file,pointer:`/${key}/${i}`,fixtureId:row[0],profile:row[2],classification:row[3]});}
   else if(sourceIndex===1&&row.kind==='STAR_INSTANCE'){add(row.fact,{file,pointer:`/${key}/${i}`,fixtureId:row.fixtureId,profile:row.profile,classification:row.classification});}
   else if(sourceIndex===2){add(row.starId,{file,pointer:`/${key}/${i}`,fixtureId:row.fixtureId,profile:row.profile,classification:row.classification});}
  }
 }
 const rows=catalog.map(star=>{
  const evidence=byId.get(star.starId),groups=new Map();
  for(const entry of evidence){
   const key=`${entry.profile}:${entry.classification}`;
   if(!groups.has(key))groups.set(key,{profile:entry.profile,classification:entry.classification,count:0,example:{file:entry.file,pointer:entry.pointer},fixtures:new Set()});
   const group=groups.get(key);group.count++;group.fixtures.add(entry.fixtureId);
  }
  return {starId:star.starId,nameVi:star.displayName,
   evidenceStatus:evidence.length?'FINITE_ARCHIVED_SOURCE_COMPARISONS':'WRITTEN_RULE_ORACLE_ONLY',
   archivedComparisons:[...groups.values()].map(g=>({...g,fixtureCount:g.fixtures.size,fixtures:undefined})),
   currentOracleScopes:oracles.filter(g=>g.ids.includes(star.starId)).map(({file,scope})=>({file:TEST+file,scope})),
   currentOracleLimit:limits[star.starId]??(evidence.length?'Retained comparisons cover named fixtures and source profiles only; no all-input, expert or source-authentication claim.':'Written rule checks independently derive arithmetic; inspect its cited source/profile limits before claiming edition-specific authority.'),
   profileOrFormulaChange:'NONE',interpretationOrReleaseAuthority:'NONE'};
 });
 return {schema:'b3.supporting-placement-coverage/1',baseline:'c52fb6cddd13001a6154a490a71c4c6a2421f6ce',hashConvention:'RAW frozen inputs; LF_TEXT policy reference only (see per-input mode)',
  summary:{identities:rows.length,archivedSourceComparisonIdentities:rows.filter(r=>r.archivedComparisons.length).length,writtenRuleOnlyIdentities:rows.filter(r=>!r.archivedComparisons.length).length,indexedExecutableOracleScopeIdentities:rows.filter(r=>r.currentOracleScopes.length).length,unresolvedQuyIdentities:1,newFormulas:0,newExpertGoldens:0},
  limits:['An archived comparison or current source-comparative test is finite evidence, not an authenticated complete chart or all-input proof.','Every historical comparison retains its original engine/profile epoch. Current adopted Lưu Hà default is recorded separately.','Oracle references are selected source-comparative checks, not an exhaustive test census. Empty currentOracleScopes does not mean no existing test. Tests listed are reproducible commands; this generated index does not claim execution in the current session.','Natal/year/hour rules grant no annual, palace-meaning, interaction, editorial or release authorization.'],
  inputs:JSON.parse(fs.readFileSync(path.join(base,directory,'input-pins.json'),'utf8')).inputs,rows};
}
export const serialize=report=>JSON.stringify(report,null,2)+'\n';
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)||process.argv.length!==3)throw Error('Use --write or --check');
 const text=serialize(buildPlacementCoverage()),target=path.join(root,directory,'coverage.generated.json');
 if(mode==='--write')fs.writeFileSync(target,text);else if(fs.readFileSync(target,'utf8').replaceAll('\r\n','\n')!==text)throw Error('STALE_PLACEMENT_COVERAGE');
 console.log('Supporting placement evidence index:79identities; no formula or release change.');
}
