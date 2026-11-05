// Bounded source/wording preparation, not canonical registration or a review.
import fs from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {parseStrictJson} from '../../backend/src/knowledge/stars/starReleaseGates.js';
import {buildSupportingPublicContent,supportingPublicContentProblems,contentDigestOf,canonicalJson} from '../../backend/src/knowledge/stars/supportingStarContent.js';
import {sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';
export const DIR='docs/engineering/release-preparation/supporting-tru-tho-1';
export const IDS=Object.freeze(['thien_tru','thien_tho']);
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
export function prepareSupportingTruTho(input=parseStrictJson(read(DIR+'/candidates.authored.json')),reader=read){
 const fail=s=>{throw Error('SUPPORTING_TRU_THO_'+s);};
 if(input.schema!=='b3.supporting-star-cohort-proposal/1'||input.scope!=='GENERAL_PRIVATE_PROPOSALS'||input.publicationIdentity!==null
  ||canonicalJson(input.cohort)!==canonicalJson(IDS)||canonicalJson(input.records?.map(r=>r.starId))!==canonicalJson(IDS))fail('IDENTITY');
 const expected={thien_tru:['Thiên Trù','THIEN_TRU'],thien_tho:['Thiên Thọ','THIEN_THO']};
 const records=input.records.map(r=>{
  const [name,key]=expected[r.starId],source=input.sources[key];
  if(r.recordId!=='proposal.supporting-tru-tho.'+r.starId||r.nameVi!==name||r.nameHan!==null||r.aliases.length
   ||r.classification.value!=='unclassified'||r.classification.groupVi!==null||canonicalJson(r.attributes.element.values)!=='["Thổ"]')fail('UNSOURCED_IDENTITY_ATTRIBUTE');
  if(source?.path!==`${DIR}/evidence/${r.starId}.txt`||source.sourceId!=='thai-thu-lang-tan-bien'||source.editionId!=='tan-bien-retypeset-277-cover-1956')fail('SOURCE_PATH');
  if(source.sourceAuthentication!=='UNRESOLVED'||source.rights!=='UNRESOLVED'||source.family!=='VN_TAN_BIEN'||source.witnessKind!=='fresh_pdf_text_extraction')fail('SOURCE_AUTHORITY');
  const text=reader(source.path);if(sha256Hex(text)!==source.fileLfSha256)fail('SOURCE_PIN');
  const visit=v=>{if(!v||typeof v!=='object')return;if(Object.hasOwn(v,'source')&&(v.source!==key||v.startLine!==1||v.endLine!==text.trimEnd().split('\n').length||v.lfSha256!==sha256Hex(text.trimEnd())))fail('LOCATOR');Object.values(v).forEach(visit);};for(const claim of [r.identity,r.classification,...Object.values(r.attributes),...r.themes,...r.excludedScopes]){if(!claim.evidence?.length)fail('MISSING_EVIDENCE');visit(claim);}
  if(r.status.source!=='SOURCE_LOCATED'||r.status.authoring!=='AUTHORED'||r.conditions.length||r.disputedReadings.length||r.themes.some(t=>t.polarity==='unfavourable')||r.status.canonicalRegistration!=='NOT_REGISTERED'||r.status.editorialReview!=='NOT_PERFORMED'||r.status.publication!=='WITHHELD')fail('FALSE_PROMOTION_OR_INVENTED_CONDITION');
  const content=buildSupportingPublicContent(r);if(supportingPublicContentProblems(content).length)fail('CONTENT');
  const {editorial,...sourceRecord}=r;
  return {starId:r.starId,proposalId:r.recordId,contentDigest:contentDigestOf(content),sourceRevision:sha256Hex(canonicalJson({record:{...sourceRecord,themes:r.themes.map(({labelVi,...t})=>t)},source})),editorialVersion:r.editorial.version,
   publicationIdentity:null,canonicalRegistration:'NOT_REGISTERED',editorialReview:'NOT_PERFORMED',releasePermission:'NONE',publication:'WITHHELD',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'};
 });
 return {schema:'b3.supporting-star-cohort-proposal-handoff/1',cohort:IDS,records,newCanonicalRecords:0,newEditorialApprovals:0,newReleased:0};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const text=JSON.stringify(prepareSupportingTruTho(),null,2)+'\n';
 if(process.argv[2]==='--check'){if(read(DIR+'/handoff.generated.json')!==text)throw Error('STALE_HANDOFF');}
 else if(process.argv[2]!=='--print')throw Error('Use --check or --print');
 process.stdout.write(text);
}
