// Private, exact-base wording proposal only. Does NOT apply a revision or generate a reviewer verdict.
import fs from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {readSupportingInputs} from '../../backend/scripts/buildStarRelease.mjs';
import {buildSupportingPublicContent,contentDigestOf} from '../../backend/src/knowledge/stars/supportingStarContent.js';
import {releasePredictionFindings,supportingServedTexts,textRegressionReasons} from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
export const THUONG_BASE_DIGEST='76961f8583292f72b0f9bb502a9f813046ac2f7c1d3cdba2750833332d422170';
export const THUONG_SENTENCE='Đây là lời bất lợi có điều kiện của bản chép, không phải dự báo mất của, bệnh tật hay cái chết của người xem.';
export const THUONG_REPLACEMENT='Đây là lời bất lợi có điều kiện của bản chép; lời luận truyền thống này không xác định sự kiện thực tế của một cá nhân.';
export const DIR='docs/engineering/release-preparation/supporting-cohort-b-2';
export function prepareThuongCorrection(record){
 if(record?.starId!=='thien_thuong'||record.recordId!=='supporting-stars-v1.thien_thuong'
  ||record.contentDigest!==THUONG_BASE_DIGEST||contentDigestOf(buildSupportingPublicContent(record))!==THUONG_BASE_DIGEST)throw Error('THUONG_BASE_MISMATCH');
 const old=record.editorial.unfavourableVi;
 if(typeof old!=='string'||old.split(THUONG_SENTENCE).length!==2)throw Error('THUONG_SENTENCE_MISMATCH');
 const proposed=structuredClone(record);
 proposed.editorial.unfavourableVi=old.replace(THUONG_SENTENCE,THUONG_REPLACEMENT);
 const content=buildSupportingPublicContent(proposed);
 const reasons=[...new Set(supportingServedTexts(content).flatMap(textRegressionReasons))];
 if(reasons.length)throw Error('THUONG_PROPOSAL_REGRESSION');
 return {schema:'b3.supporting-editorial-correction-proposal/1',starId:record.starId,
  base:{recordId:record.recordId,contentDigest:record.contentDigest,sourceRevision:record.sourceRevision,editorialVersion:record.editorialVersion},
  diagnostic:{classification:'NEGATED_DISCLAIMER_FALSE_POSITIVE',sentence:THUONG_SENTENCE,findings:releasePredictionFindings(THUONG_SENTENCE),
   rule:'readerAddressedTriple: người xem + không + bệnh/tật/chết; personalPredictionHits ADDRESS_WITH_TOPIC'},
  proposedEditorial:{unfavourableVi:proposed.editorial.unfavourableVi},proposedContentDigest:contentDigestOf(content),
  proposedRegressionReasons:reasons,canonicalApplied:false,canonicalContentDigest:record.contentDigest,
  sourceAndOtherEditorialFields:'UNCHANGED',registeredReview:'NOT_PERFORMED',releasePermission:'NONE',publication:'WITHHELD',
  blockers:['GENUINE_REGISTERED_BASE_REVIEW_REQUIRED','EXISTING_REVISION_PATCH_HAS_NO_SUPPORTING_UNFAVOURABLE_SECTION','EXISTING_REVISION_CITATION_ID_GRAMMAR_REJECTS_C2_IDS'],
  nextAction:'Obtain a genuine registered review of the exact base, then add narrowly reviewed supporting-section revision support and existing hyphenated C2 citation IDs within the existing lifecycle; apply a new editorial version/digest and request fresh eligible review. No fabricated report or detector exemption.'};
}
export function currentThuongCorrection(){const inputs=readSupportingInputs();if(inputs.revisionProblem)throw Error(inputs.revisionProblem);return prepareThuongCorrection(JSON.parse(inputs.packet).records.find(r=>r.starId==='thien_thuong'));}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const text=JSON.stringify(currentThuongCorrection(),null,2)+'\n';
 if(process.argv[2]==='--check'){if(fs.readFileSync(fileURLToPath(new URL('../../'+DIR+'/thuong-correction.json',import.meta.url)),'utf8')!==text)throw Error('STALE_THUONG_CORRECTION');}
 else if(process.argv[2]!=='--print')throw Error('Use --check or --print');
 process.stdout.write(text);
}
