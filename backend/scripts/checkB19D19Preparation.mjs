// Read-only check of a CLOSED preparation artifact. This is not an adoption loader, evaluator or release builder.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {reviewedDigest} from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';
export const ROOT=fileURLToPath(new URL('../../',import.meta.url));
export const DIR='docs/engineering/release-preparation/b19d19-layer';
export const FROZEN='docs/knowledge/research/v3-m3-menh-wave2e-thien-dong-units/wave2e-units.json';
const MANIFEST='docs/knowledge/research/independent-source-research-claude/witness-image-manifest.json';
const OWNER='docs/planning/B19D19_OWNER_DIRECTION_2026-11-02.md';
const lf=p=>fs.readFileSync(path.join(ROOT,p),'utf8').replaceAll('\r\n','\n');
const sha=s=>createHash('sha256').update(s).digest('hex');
export const readPreparation=()=>JSON.parse(lf(`${DIR}/successor.proposed.json`));
export const readObservation=()=>JSON.parse(lf(`${DIR}/image-observation.json`));
const FIELDS=['unitId','source','starId','palace','kind','layer','locator','clause','clauseSha256','glossVi','valence','condition','exclusion','conventions','disputes','encodeStatus','blockers','status','publication','relations'];
const project=u=>Object.fromEntries(FIELDS.filter(k=>Object.hasOwn(u,k)).map(k=>[k,u[k]]));
const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&isDeepStrictEqual(Object.keys(o).sort(),[...keys].sort());

export function checkPreparation(draft=readPreparation(),observation=readObservation(),{imagesDir}={}){
 const problems=[],check=(ok,code)=>{if(!ok)problems.push(code);};
 const expectedKeys=['schema','status','purpose','finalAdoption','registration','execution','publication','originalPacket','originalUnitDigest','imageObservationDigest','pins','relatedUnits','proposedUnit','qaCandidate','compatibility','missingAuthority'];
 check(exact(draft,expectedKeys),'DRAFT_SHAPE');
 check(draft?.schema==='b19d19-successor-preparation/1'&&draft?.status==='PROPOSED_NOT_ADOPTED'&&draft?.purpose==='PREPARATION_ONLY','DRAFT_NOT_CLOSED');
 check(draft?.finalAdoption===null&&draft?.registration==='NOT_REGISTERED'&&draft?.execution==='NONE'&&draft?.publication==='WITHHELD','AUTHORITY_FORGERY');
 check(draft?.originalPacket===FROZEN,'FROZEN_SOURCE_CHANGED');
 const packet=JSON.parse(lf(FROZEN)),unit=packet.units.find(u=>u.unitId==='M3:menh:thien_dong:04a');
 check(isDeepStrictEqual(draft?.proposedUnit,project(unit))&&draft?.originalUnitDigest===reviewedDigest(unit),'SUCCESSOR_PREMATURE_CHANGE');
 // Literal boundary independent of a draft status/flag: Hợi is branch12, not Dậu branch10.
 check(isDeepStrictEqual(unit.condition,{op:'and',items:[{op:'star_present',target:'menh',starId:'thien_dong'},{op:'branch',target:'menh',branchIds:[12]},{op:'birth_stem',stems:['Canh']}]}),'PROSE_OPERAND_DRIFT');
 check(unit.clause==='若在亥地庚生人下局'&&unit.encodeStatus==='ENCODABLE_PENDING_RESEARCH'&&unit.disputes.includes('B19D19'),'FROZEN_HOLD_LOST');
 const related=Object.fromEntries(['04a','04b','13b'].map(n=>{const u=packet.units.find(x=>x.unitId===`M3:menh:thien_dong:${n}`);return [u.unitId,{digest:reviewedDigest(u),encodeStatus:u.encodeStatus,blockers:u.blockers,relations:u.relations}];}));
 check(isDeepStrictEqual(draft?.relatedUnits,related),'RELATED_UNITS_DROPPED_OR_CHANGED');
 check(exact(draft?.pins,[FROZEN,MANIFEST,OWNER]),'PIN_SET_CHANGED');
 for(const p of [FROZEN,MANIFEST,OWNER])check(draft?.pins?.[p]===sha(lf(p)),`PIN_MISMATCH:${p}`);
 check(isDeepStrictEqual(draft?.qaCandidate,{candidateId:'B19D19-QA-CANH-DAU',layer:'Q_AND_A',text:'不宜六庚生人居酉地，終身不守',branch:'酉',birthStem:'六庚',outcome:'終身不守',scope:'UNREGISTERED_QA_LAYER',contextOnly:true,registration:'NOT_REGISTERED',execution:'NONE',publication:'WITHHELD'}),'QA_PROMOTED_OR_MERGED');
 check(isDeepStrictEqual(draft?.compatibility,{frozenPacket:'UNCHANGED',retirement:'NOT_APPLIED',activeRegistry:'UNCHANGED',peerPolicy:'PRESERVE_04b_AND_13b_NOT_DETERMINABLE_WHERE_UNRESOLVED'}),'COMPATIBILITY_NOT_CLOSED');
 check(isDeepStrictEqual(draft?.missingAuthority,['EXPLICIT_FINAL_DR_B19D19_LAYER_ADOPTION','REVIEWED_SUCCESSOR_REGISTRATION_AND_SINGLE_IDENTITY_PROJECTION','DIGEST_BOUND_EDITORIAL_REVIEW_AND_RELEASE']),'MISSING_GATES_HIDDEN');
 check(exact(observation,['schema','purpose','baseline','observedAtUtc','method','humanVerification','sourceAuthentication','rightsClearance','catalog','regions','contexts','edges','readings','limitations','domainReview'])&&observation?.schema==='b19d19-image-observation/1'&&observation?.purpose==='RESEARCH_PREPARATION_ONLY'&&observation?.method==='NON_BLIND_AI_IMAGE_INSPECTION','OBSERVATION_SHAPE');
 check(draft?.imageObservationDigest===reviewedDigest(observation),'OBSERVATION_PIN_MISMATCH');
 if(!['regions','contexts','edges','readings','limitations'].every(k=>Array.isArray(observation?.[k])))return {valid:false,problems:[...problems,'OBSERVATION_ARRAYS'],adoption:'NONE',execution:'NONE',publication:'WITHHELD',unitStatus:unit.encodeStatus,imageBytesChecked:false};
 check(observation?.humanVerification===null&&observation?.sourceAuthentication==='NOT_ESTABLISHED'&&observation?.rightsClearance==='NOT_ESTABLISHED','AUTHENTICATION_FORGERY');
 check(exact(observation?.domainReview,['method','agent','verdict','sourceAuthentication','editorialApproval','ownerAdoption','scope'])&&observation?.domainReview?.method==='INDEPENDENT_NON_BLIND_AI_REVIEW'&&observation?.domainReview?.verdict==='TWO_LITERAL_STATEMENTS_SUPPORTED_NOT_ADOPTED'&&observation.domainReview.ownerAdoption===false&&observation.domainReview.editorialApproval===false&&observation.domainReview.sourceAuthentication===false,'REVIEW_IS_NOT_AUTHORITY');
 check(isDeepStrictEqual(observation.readings.map(r=>[r?.layer,r?.exactText,r?.branch,r?.outcome]),[['STAR_PROSE','若在亥地庚生人下局','亥','下局'],['Q_AND_A','不宜六庚生人居酉地，終身不守','酉','終身不守']]),'LAYER_READING_CHANGED');
 check(isDeepStrictEqual(observation.readings.map(r=>r?.glossVi),['Nếu [Thiên Đồng] ở Hợi, người sinh năm Canh: hạ cục.','Không hợp với người sinh năm Canh khi [Thiên Đồng] ở Dậu; trọn đời không giữ được [đối tượng không được văn bản nêu rõ].']),'REVIEWED_GLOSS_CHANGED');
 check(isDeepStrictEqual(observation.readings.map(r=>r?.frames),[['0095','0096'],['0019','0020']]),'FRAME_LOCATOR_CHANGED');
 const manifest=JSON.parse(lf(MANIFEST)).filter(r=>/^W1-R0[1-7]$/u.test(r.id));
 check(observation?.regions?.length===7,'SOURCE_REGIONS_INCOMPLETE');
 for(const expected of manifest){const r=observation.regions.find(x=>x?.id===expected.id);check(r?.status===200&&r.url===expected.iiifImageUrl&&r.bytes===expected.bytes&&r.sha256===expected.sha256&&r.matches===true,`ORIGINAL_IMAGE_PIN:${expected.id}`);}
 check(isDeepStrictEqual(observation.contexts.map(r=>r?.id).sort(),['W1-QA19-context','W1-QA20-context','W1-prose95-context','W1-prose96-context'].sort()),'CONTEXT_INCOMPLETE');
 if(imagesDir)for(const r of [...(observation?.regions??[]),...(observation?.contexts??[]),...(observation?.edges??[])]){
  if(!/^[A-Za-z0-9-]+$/u.test(r?.id??'')){check(false,'IMAGE_ID_INVALID');continue;}
  try{const bytes=fs.readFileSync(path.join(imagesDir,`${r.id}.jpg`));check(bytes.length===r.bytes&&sha(bytes)===r.sha256,`IMAGE_BYTES:${r.id}`);}catch{check(false,`IMAGE_MISSING:${r.id}`);}
 }
 return {valid:problems.length===0,problems,adoption:'NONE',execution:'NONE',publication:'WITHHELD',unitStatus:unit.encodeStatus,imageBytesChecked:Boolean(imagesDir)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const args=process.argv.slice(2);if(!args.every(a=>a==='--check'||a.startsWith('--images-dir=')))throw Error('Use --check [--images-dir=local-directory]');
 const imagesDir=args.find(a=>a.startsWith('--images-dir='))?.slice('--images-dir='.length),result=checkPreparation(undefined,undefined,{imagesDir});
 console.log(JSON.stringify(result));if(!result.valid)process.exitCode=1;
}
