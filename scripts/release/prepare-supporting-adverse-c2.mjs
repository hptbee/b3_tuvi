// Read-only source preparation. Proposed additions do not register themselves or grant approval.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {parseStrictJson} from '../../backend/src/knowledge/stars/starReleaseGates.js';
import {canonicalJson,sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';
import {C2_DIR,C2_IDS,C2_SOURCE_LIMITS,deriveC2Records} from '../../backend/src/knowledge/stars/supportingAdditionContent.js';
export const ROOT=fileURLToPath(new URL('../../',import.meta.url));
export const BASE_PACKET='docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json';
export function readSource(root,p){const base=fs.realpathSync(root),full=path.resolve(base,p);if(!full.startsWith(base+path.sep)||fs.realpathSync(full)!==full||!fs.lstatSync(full).isFile())throw Error('UNSAFE_SOURCE');return fs.readFileSync(full,'utf8').replaceAll('\r\n','\n');}
export function validateBlockedC2(rows,sources,read){
 const expected=[['co_than','Cô Thần','孤辰'],['qua_tu','Quả Tú','寡宿'],['thien_khoc','Thiên Khốc','天哭'],['thien_hu','Thiên Hư','天虛']];
 const same=(a,b)=>canonicalJson(a)===canonicalJson(b);
 if(!Array.isArray(rows)||!same(rows.map(r=>[r.starId,r.nameVi,r.nameHan]),expected))throw Error('C2_BLOCKED_IDENTITY');
 function locator(e,id){const s=sources[id];if(!e||!s||!same(Object.keys(e).sort(),['endLine','lfSha256','source','startLine'])||e.source!==id||e.startLine!==s.startLine||e.endLine!==s.endLine||e.lfSha256!==s.lfSha256||sha256Hex(read(s.path).split('\n').slice(e.startLine-1,e.endLine).join('\n'))!==e.lfSha256)throw Error('C2_BLOCKED_LOCATOR');}
 for(let i=0;i<rows.length;i++){
  const r=rows[i],cry=i>=2,keys=['starId','nameVi','nameHan','identityEvidence','placementEvidence','status','generalMeaning','individualApproval','publication','blocker','nextEvidence',...(cry?['sharedSource']:[])];
  if(!same(Object.keys(r).sort(),keys.sort())||r.status!==(cry?'SHARED_SOURCE_ATTRIBUTION_OPEN':'SOURCE_LIMITED')||r.generalMeaning!==null||r.individualApproval!=='NONE'||r.publication!=='WITHHELD')throw Error('C2_BLOCKED_SCOPE');
  if(!Array.isArray(r.identityEvidence)||r.identityEvidence.length!==2||!Array.isArray(r.placementEvidence)||r.placementEvidence.length!==1)throw Error('C2_BLOCKED_EVIDENCE');
  locator(r.identityEvidence[0],'C2-NAMES-zh-TW');locator(r.identityEvidence[1],'C2-NAMES-vi-VN');locator(r.placementEvidence[0],cry?'C2-T1-KHOC':'C2-T1-CO-QUA');
  if(cry){const shared=r.sharedSource;if(!shared||!same(Object.keys(shared).sort(),['evidence','execution','retainedQualifications','scope'])||shared.scope!=='PAIR_ONLY_NOT_INDIVIDUAL_APPROVAL'||shared.execution!=='NONE'||!same(shared.retainedQualifications,['惡曜 and source adverse clauses','丑卯申宮吉，遇祿名顯揚'])||shared.evidence?.length!==1)throw Error('C2_BLOCKED_PAIR');locator(shared.evidence[0],'C2-Q-KU-XU');}
 }
}
export function prepareC2(root=ROOT){
 const read=p=>readSource(root,p),sources=parseStrictJson(read(C2_DIR+'/sources.json')),authored=parseStrictJson(read(C2_DIR+'/ready-records.authored.json'));
 if(canonicalJson(Object.keys(sources).sort())!==canonicalJson(Object.keys(C2_SOURCE_LIMITS).sort()))throw Error('C2_SOURCE_SCOPE');
 validateBlockedC2(parseStrictJson(read(C2_DIR+'/blocked-records.authored.json')),sources,read);
 const records=deriveC2Records(authored,sources,read),cited=new Set();JSON.stringify(records,(k,v)=>{if(k==='source'&&typeof v==='string')cited.add(v);return v;});
 const sourceFiles=Object.fromEntries([...cited].sort().map(id=>[id,sources[id]]));
 const addition={schema:'b3.supporting-star-additions/1',libraryId:'supporting-stars-v1',version:1,basePacketLfSha256:sha256Hex(read(BASE_PACKET)),sourceFiles,records};
 const handoff={schema:'b3.supporting-star-addition-handoff/1',cohort:C2_IDS,notice:'Source-ready proposed identities, not proof of current registration, review or release.',records:records.map(r=>({starId:r.starId,recordId:r.recordId,contentDigest:r.contentDigest,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,sourceDefinition:r.sourceDefinition.clause,registeredEditorialReview:'NOT_PERFORMED',releasePermission:'NONE',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'})),additionLfSha256:sha256Hex(JSON.stringify(addition,null,2)+'\n')};
 return {addition,handoff};
}
export function checkC2(root=ROOT){const out=prepareC2(root);for(const [name,data] of [['ADDITIONS-1.json',out.addition],['handoff.generated.json',out.handoff]])if(readSource(root,C2_DIR+'/'+name)!==JSON.stringify(data,null,2)+'\n')throw Error('STALE_C2_'+name);return out;}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){if(process.argv.slice(2).join(' ')!=='--check')throw Error('Use --check');console.log(JSON.stringify(checkC2().handoff));}
