// Pure, bounded source/content derivation for C2. This module grants no registration or release permission.
import {canonicalJson,sha256Hex} from './starContent.js';
import {buildSupportingPublicContent,supportingPublicContentProblems,contentDigestOf} from './supportingStarContent.js';
export const C2_DIR='docs/knowledge/research/supporting-stars-c2';
export const C2_IDS=Object.freeze(['thien_thuong','thien_su']);
export const C2_SOURCE_LIMITS=Object.freeze({
 'C2-Q-SHANG-SHI':[C2_DIR+'/evidence/qing-shang-shi.txt',1,5,'QING_QUANSHU','pinned_transcription'],
 'C2-Q-KU-XU':[C2_DIR+'/evidence/qing-ku-xu.txt',1,5,'QING_QUANSHU','pinned_transcription'],
 'C2-Q-SHANG-ADVERSE':['docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',536,537,'QING_QUANSHU','pinned_transcription'],
 'C2-M-SHANG-ADVERSE':['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt',24,25,'MING_NAJ','ai_image_transcription'],
 'C2-T1-PALACE':['docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/evidence/n-t1-palace.txt',1,3,'TAN_BIEN','retained_working_edition'],
 'C2-T1-KHOC':['docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-khoc.txt',1,9,'TAN_BIEN','retained_working_edition'],
 'C2-T1-CO-QUA':['docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/evidence/n-t1-quan-co.txt',10,17,'TAN_BIEN','retained_working_edition'],
 'C2-NAMES-zh-TW':[C2_DIR+'/evidence/names-zh-TW.txt',1,6,'MODERN_IZTRO','software_dictionary'],
 'C2-NAMES-vi-VN':[C2_DIR+'/evidence/names-vi-VN.txt',1,6,'MODERN_IZTRO','software_dictionary'],
 'C2-Q-SPELLING':['docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt',93,93,'QING_QUANSHU','pinned_transcription'],
});
const same=(a,b)=>canonicalJson(a)===canonicalJson(b);
const keys=(v,ks)=>v&&typeof v==='object'&&!Array.isArray(v)&&same(Object.keys(v).sort(),[...ks].sort());
const fail=s=>{throw Error('SUPPORTING_ADDITION_'+s);};
const lf=s=>s.replaceAll('\r\n','\n');
export function validateC2Sources(sources,read){
 if(!sources||typeof sources!=='object'||Array.isArray(sources)||Object.keys(sources).some(id=>!Object.hasOwn(C2_SOURCE_LIMITS,id)))fail('SOURCE_SCOPE');
 const texts={};for(const [id,s] of Object.entries(sources)){
  const [p,a,b,f,k]=C2_SOURCE_LIMITS[id];
  if(!keys(s,['path','startLine','endLine','lfSha256','fileLfSha256','family','witnessKind','sourceAuthentication','rights'])||!same([s.path,s.startLine,s.endLine,s.family,s.witnessKind],[p,a,b,f,k])||s.sourceAuthentication!=='UNRESOLVED'||s.rights!=='UNRESOLVED')fail('SOURCE_IDENTITY');
  const raw=read(p);if(typeof raw!=='string')fail('SOURCE_MISSING');const text=lf(raw),span=text.split('\n').slice(a-1,b).join('\n');
  if(sha256Hex(text)!==s.fileLfSha256||sha256Hex(span)!==s.lfSha256)fail('SOURCE_PIN');texts[id]=text;
 }
 return texts;
}
export function deriveC2Records(records,sources,read){
 const texts=validateC2Sources(sources,read);
 if(!Array.isArray(records)||!same(records.map(r=>r.starId),C2_IDS))fail('RECORD_SCOPE');
 return records.map(r=>{
  if(!keys(r,['recordId','starId','nameVi','nameHan','sourceSpellings','aliases','identity','classification','attributes','sourceFamilies','sourceDefinition','themes','conditions','disputedReadings','excludedScopes','gaps','editorial','status']))fail('RECORD_SHAPE');
  const expected=r.starId==='thien_thuong'?['Thiên Thương','天傷','天傷乃上天虛耗之神']:['Thiên Sứ','天使','天使乃上天傳使之神'];
  if(r.recordId!=='supporting-stars-v1.'+r.starId||!same([r.nameVi,r.nameHan,r.sourceDefinition?.clause],expected)||r.sourceDefinition.scope!=='GENERAL_INDIVIDUAL'||!same(r.sourceSpellings,[expected[1]])||!same(r.aliases,[]))fail('IDENTITY_OR_DEFINITION');
  if(r.classification?.value!=='unclassified'||r.classification.groupVi!==null||!same(r.attributes,{}))fail('UNSOURCED_CLASSIFICATION');
  if(!same(r.status,{researchStorage:'accepted_for_bounded_research_with_uncertainty',sourceReview:'engineering_source_review_not_registered_editorial',runtimeApproval:'not_requested',publicRelease:'withheld_closed',interpretationStatus:'unreviewed',secondReview:'pending'}))fail('NON_GRANTING_STATE');
  if(r.editorial?.method!=='source_visible_bounded_editorial'||r.editorial.sourceTextVisibleToAuthor!==true||r.editorial.author!=='codex-agent2'||r.editorial.version!=='supporting-stars-c2.1'||r.status?.publicRelease!=='withheld_closed'||r.status?.interpretationStatus!=='unreviewed')fail('NON_GRANTING_STATE');
  const cited=new Set();const claims=[r.identity,r.sourceDefinition,...r.themes,...r.conditions,...r.disputedReadings,...r.excludedScopes];
  for(const c of claims){
   if(!Array.isArray(c?.evidence)||!c.evidence.length)fail('CLAIM_EVIDENCE');
   for(const e of c.evidence){if(!keys(e,['source','startLine','endLine','lfSha256']))fail('LOCATOR');const s=sources[e.source];if(!s||!Number.isInteger(e.startLine)||!Number.isInteger(e.endLine)||e.startLine<s.startLine||e.endLine<e.startLine||e.endLine>s.endLine||sha256Hex(texts[e.source].split('\n').slice(e.startLine-1,e.endLine).join('\n'))!==e.lfSha256)fail('LOCATOR');cited.add(e.source);}
  }
  if(!r.sourceDefinition.evidence.every(e=>e.source==='C2-Q-SHANG-SHI'&&e.startLine===3&&e.endLine===3)||!texts['C2-Q-SHANG-SHI']?.split('\n')[2].includes(expected[2]))fail('DEFINITION_SOURCE');
  for(const c of r.conditions)if(!keys(c,['key','kind','summaryEn','polarity','evidence'])||c.kind!=='source_condition')fail('NO_EXECUTION_AST');
  const themeKeys=r.starId==='thien_thuong'?['symbolic_depletion','adverse_allusion']:['symbolic_messenger'];
  if(!same(r.themes.map(t=>t.key),themeKeys))fail('THEME_SCOPE');
  for(const t of r.themes){const adverse=t.key==='adverse_allusion',source=adverse?'C2-Q-SHANG-ADVERSE':'C2-Q-SHANG-SHI',range=adverse?[536,537]:[3,3];if(t.conditional!==adverse||!t.evidence.every(e=>e.source===source&&e.startLine===range[0]&&e.endLine===range[1]))fail('THEME_SOURCE');}
  if(r.starId==='thien_su'&&(r.conditions.length||r.themes[0].polarity!=='neutral'))fail('SU_NON_INFERENCE');
  if(r.starId==='thien_thuong'&&(r.themes.some(t=>t.polarity!=='unfavourable')||r.conditions.length!==1||r.conditions[0].polarity!=='unfavourable'||!r.conditions[0].evidence.every(e=>e.source==='C2-Q-SHANG-ADVERSE'&&e.startLine===536&&e.endLine===537||e.source==='C2-M-SHANG-ADVERSE'&&e.startLine===24&&e.endLine===25)))fail('SHANG_CONDITION');
  const families=[...new Set([...cited].map(id=>sources[id].family))].sort();if(!same([...r.sourceFamilies].sort(),families))fail('FAMILY_SCOPE');
  const publicContent=buildSupportingPublicContent(r);if(supportingPublicContentProblems(publicContent).length)fail('CONTENT_SHAPE');
  const {editorial,...sourceRecord}=r;const sourceRevision=sha256Hex(canonicalJson({...sourceRecord,themes:r.themes.map(({labelVi,...t})=>t),sourceFiles:[...cited].sort().map(id=>({id,...sources[id]}))}));
  return {...r,editorialVersion:editorial.version,sourceRevision,publicContent,contentDigest:contentDigestOf(publicContent)};
 });
}
