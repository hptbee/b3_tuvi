// Existing canonical review tool is authoritative; this stores bindings, never source prose or an approval.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {buildBundle} from '../../../../scripts/release/prepare-ai-review.mjs';
import {canonicalJson,sha256Hex} from '../../../../backend/src/knowledge/stars/starContent.js';
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const bundle=buildBundle('supporting','luu_ha',{root});
if(!bundle.citations.length||bundle.citations.some(c=>c.unavailable||c.lfSha256Matches!==true))throw Error('SOURCE_SPAN_MISMATCH');
if(bundle.currentEvaluation.checks.integrity!==true||bundle.currentEvaluation.checks.regression!==true||bundle.currentEvaluation.checks.aiVerification!==false||JSON.stringify(bundle.currentEvaluation.reasons)!=='["AI_NO_DECISION"]')throw Error('EXPECTED_WITHHELD_UNREVIEWED');
const handoff={schema:'b3.supporting-canonical-review-handoff/1',starId:bundle.starId,recordId:bundle.recordId,sourceRevision:bundle.sourceRevision,editorialVersion:bundle.editorialVersion,contentDigest:bundle.contentDigest,canonicalBundleSha256:sha256Hex(canonicalJson(bundle)),bundleLfSha256:sha256Hex(JSON.stringify(bundle,null,2)+'\n'),review:'REVIEW_NOT_PERFORMED',publication:'WITHHELD',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',prepare:'node scripts/release/prepare-ai-review.mjs --library supporting --star luu_ha',placementEvidence:'backend/test/luuHaProfile.test.mjs',limitations:['One working Tân Biên edition; no independently authenticated Han identity.','General source prose with conditional clauses is not contextual/runtime authority.','No eligible Claude/Fable session was invoked; engineering verification grants no editorial approval.']};
const target=fileURLToPath(new URL('./handoff.json',import.meta.url)),text=JSON.stringify(handoff,null,2)+'\n';
if(process.argv[2]==='--write')fs.writeFileSync(target,text);else if(process.argv.length!==2||fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n')!==text)throw Error('HANDOFF_STALE_OR_ARGUMENT');
console.log(JSON.stringify({starId:handoff.starId,contentDigest:handoff.contentDigest,review:handoff.review,publication:handoff.publication}));
