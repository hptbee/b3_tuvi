// Source/wording preparation only. PDF locators are not canonical UTF-8 source spans.
import fs from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {canonicalJson,contentDigestOf,buildSupportingPublicContent,supportingPublicContentProblems} from '../../backend/src/knowledge/stars/supportingStarContent.js';
import {regressionReasons,supportingServedTexts} from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
import {sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';
export const DIR='docs/engineering/release-preparation/supporting-ten-star-scope';
const root=fileURLToPath(new URL('../../',import.meta.url));
export const readJson=p=>JSON.parse(fs.readFileSync(root+p,'utf8'));
const expectedIds=['thien_quan','thien_phuc','tam_thai','bat_toa','giai_than','thien_tai','an_quang','thien_quy'];
const clauses=['mitigate_bad','reduce_good','bright_sun_or_moon','dim_sun_or_moon','triple_suu_mui'];
const polarities=['favourable','unfavourable','unfavourable','favourable','favourable'];
export function prepareThienTai(input=readJson(DIR+'/thien-tai.authored.json'),audit=readJson(DIR+'/source-audit.json')){
 const fail=s=>{throw Error('THIEN_TAI_'+s);};
 const same=(a,b)=>canonicalJson(a)===canonicalJson(b);
 const sourceKeys=['T1_THAI_TOA','T1_QUAN_PHUC','T1_GIAI','T1_QUANG_QUY','T1_TAI'];
 if(!same(Object.keys(audit.sources).sort(),sourceKeys.sort())||audit.records.some(r=>!Object.hasOwn(audit.sources,r.sourceRef))||!same(audit.sources.T1_QUANG_QUY.pdfPages1Based,[43,44])||audit.sources.T1_QUANG_QUY.startHeading!=='3.35'||audit.sources.T1_QUANG_QUY.endHeadingExclusive!=='3.36')fail('MISSING_OR_TRUNCATED_SOURCE');
 if(!same(audit.records.map(r=>r.starId),expectedIds)||audit.records.find(r=>r.starId==='thien_quy').placement!=='SOURCE_AMBIGUOUS_NOT_VERIFIED')fail('PLACEMENT_OR_SCOPE');
 const elements={thien_quan:'Hỏa',thien_phuc:'Thổ',tam_thai:'Thủy',bat_toa:'Mộc',giai_than:'Mộc',thien_tai:'Thổ',an_quang:'Mộc',thien_quy:'Thổ'};
 for(const row of audit.records)if(row.nameHan!==null||row.aliases.length||row.hanIdentity!=='NOT_ORIGINAL_T1_ATTESTATION'||row.modernNameCorrespondence?.scope!=='MODERN_BILINGUAL_NAME_KEY_ONLY_NOT_T1_HAN_OR_PLACEMENT_PROOF'||row.sourceHeaderElement?.scope!=='SOURCE_HEADER_ATTRIBUTE_ONLY'||row.sourceHeaderElement.valueVi!==elements[row.starId]||row.sourceHeaderElement.headerLfSha256!==audit.sources[row.sourceRef].headerLfSha256)fail('HEADER_OR_NAME_AUTHORITY');
 for(const row of audit.records)if(row.canonicalRegistration!=='NOT_REGISTERED'||row.editorialReview!=='NOT_PERFORMED'||row.publication!=='WITHHELD'||row.placementCredit!=='NO_NEW_VERIFICATION')fail('AUDIT_FALSE_PROMOTION');
 if(audit.sourceAuthentication!=='UNRESOLVED'||audit.rights!=='UNRESOLVED'||audit.sourceTextIncluded!==false)fail('FALSE_AUTHORITY');
 for(const s of Object.values(audit.sources))if(s.sourceId!=='thai-thu-lang-tan-bien'||s.editionId!=='tan-bien-retypeset-277-cover-1956'||s.family!=='VN_TAN_BIEN'||s.sourceAuthentication!=='UNRESOLVED'||s.rights!=='UNRESOLVED'||s.originalTextIncluded!==false)fail('SOURCE_AUTHORITY');
 if(input.schema!=='b3.supporting-star-cohort-proposal/1'||input.scope!=='GENERAL_PRIVATE_PROPOSALS'||input.publicationIdentity!==null||!same(input.cohort,['thien_tai'])||input.records.length!==1)fail('IDENTITY');
 const r=input.records[0],source=audit.sources.T1_TAI;
 if(r.starId!=='thien_tai'||r.recordId!=='proposal.supporting-ten.thien_tai'||r.nameVi!=='Thiên Tài'||r.nameHan!==null||r.aliases.length||r.classification.value!=='unclassified'||r.classification.groupVi!==null||!same(r.attributes.element.values,['Thổ']))fail('UNSOURCED_IDENTITY');
 if(!same(r.conditions.map(c=>c.key),clauses)||!same(r.themes.map(c=>c.key),clauses)||!same(r.themes.map(c=>c.polarity),polarities)||!same(r.conditions.map(c=>c.polarity),polarities)||r.conditions.some(c=>c.kind!=='SOURCE_PROSE_ONLY'||!same(Object.keys(c).sort(),['key','kind','summaryEn','polarity','evidence'].sort())))fail('DROPPED_OR_EXECUTABLE_CLAUSE');
 for(const list of [r.themes,r.conditions])for(const [i,c] of list.entries())for(const e of c.evidence)if(e.clauseIndex!==i+1||e.clauseLfSha256!==source.clauses[i].lfSha256)fail('CLAUSE_PIN');
 const claims=[r.identity,r.classification,...Object.values(r.attributes),...r.themes,...r.conditions,...r.excludedScopes];
 for(const c of claims){if(!c.evidence?.length)fail('MISSING_EVIDENCE');for(const e of c.evidence)if((Object.hasOwn(e,'clauseIndex')&&(source.clauses[e.clauseIndex-1]?.lfSha256!==e.clauseLfSha256))||e.source!=='T1_TAI'||e.pdfPage1Based!==46||e.section!=='3.56'||e.sectionLfSha256!==source.sectionLfSha256)fail('SOURCE_PIN');}
 if(r.status.source!=='SOURCE_LOCATED'||r.status.authoring!=='AUTHORED'||r.status.canonicalRegistration!=='NOT_REGISTERED'||r.status.editorialReview!=='NOT_PERFORMED'||r.status.publication!=='WITHHELD')fail('FALSE_PROMOTION');
 const content=buildSupportingPublicContent(r);if(supportingPublicContentProblems(content).length)fail('CONTENT');
 if(regressionReasons(supportingServedTexts(content)).length)fail('PUBLIC_TEXT_REGRESSION');
 const {editorial,...claimsRecord}=r;
 return {schema:'b3.supporting-pdf-source-proposal-handoff/1',starId:r.starId,proposalId:r.recordId,contentDigest:contentDigestOf(content),sourceRevision:sha256Hex(canonicalJson({record:{...claimsRecord,themes:r.themes.map(({labelVi,...v})=>v)},source})),editorialVersion:editorial.version,
  clauses:5,originalSource:'HASH_PINNED_PDF_NOT_EMBEDDED',canonicalReviewSourceSpans:'NOT_MATERIALIZED',canonicalRegistration:'NOT_REGISTERED',editorialReview:'NOT_PERFORMED',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',publication:'WITHHELD',releasePermission:'NONE'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const text=JSON.stringify(prepareThienTai(),null,2)+'\n';
 if(process.argv[2]==='--check'){if(fs.readFileSync(root+DIR+'/handoff.generated.json','utf8')!==text)throw Error('STALE_HANDOFF');}
 else if(process.argv[2]!=='--print')throw Error('Use --check or --print');
 process.stdout.write(text);
}
