// Pre-registration review bundles for the batch-BR1 and Tật Ách g1 candidates (one file per unit under review-bundles/). Preparation only:
// no review was executed, no decision is recorded and the author (Claude, claude-opus-5-5) does not review its own content. The units are
// NOT registered, so no canonical contentDigest exists yet; an approval must bind the EFFECTIVE digest of the registered record, so after
// registration regenerate the bundle with `node scripts/release/prepare-ai-review.mjs --library v3 --star <candidate id>` and review THAT.
// These files give an independent registered reviewer the exact draft text, the encoded trees, every cited source line and the witnesses.
//   node docs/engineering/release-preparation/batch-br1-cohorts/build-review-bundles.mjs --write | --check
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {RUBRIC} from '../../../../scripts/release/prepare-ai-review.mjs';
import {AI_REVIEW_REPORT_SCHEMA,AI_RUBRIC_VERSION,DIMENSIONS,RELEASE_POLICY} from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';
import {COHORTS} from './build-candidates.mjs';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const OUTDIR='docs/engineering/release-preparation/batch-br1-cohorts/review-bundles/';
const lf=p=>readFileSync(ROOT+p,'utf8').replaceAll('\r\n','\n');
const RULES=['Preserve classical meaning and polarity; never drop an entry-level adverse tail or an adverse co-host clause; never serve an adverse reading weakened.',
 'Encode only conditions the source supports; anything else evaluates UNRESOLVED. Grade words are evaluated only through MDC-P2BR/1 (book\'s own W2 table at the branch of the function palace holding the star; strict 閑; Thái Dương only at 子 / 午 hours at Nô Bộc / Tài Bạch) once that contract is active; check that the text describes exactly that rule and no other.',
 'Public Vietnamese: no Han characters, no internal codes, no rights / review / authentication status; health, kin and wealth readings at source strength, never a certain prediction.',
 'Unreleased limbs of the same entry and unreleased peer pair clauses are named only by direction, never quoted.',
 'Every project convention is named with its alternative; school differences (Tân Biên vs the book\'s own table) are disclosed as attribution, never crosswalked.'];
const file=id=>OUTDIR+id.replaceAll(':','_')+'.bundle.json';
export function bundles(){
 const out=[];
 // r2 cohort successors are registered: their canonical bundles come from scripts/release/prepare-ai-review.mjs, not from here.
 for(const [cohortId,c] of Object.entries(COHORTS).filter(([,x])=>!x.r2)){
  const path=`docs/engineering/release-preparation/${cohortId}/candidates.authored.json`;
  const cohort=JSON.parse(lf(path)),packet=JSON.parse(lf(c.packet));
  for(const cand of cohort.candidates){
   const u=packet.units.find(x=>x.unitId===cand.unitId);
   out.push([cand.unitId,{schema:'b3.ai-review-bundle-preregistration/1',
    notice:'INTERNAL REVIEW MATERIAL - NOT PUBLICLY RELEASED. Pre-registration preparation only; no review was executed and no decision recorded. Do not serve.',
    policy:RELEASE_POLICY,unitId:cand.unitId,cohortId,editorialVersion:cand.editorialVersion,
    reviewInputReadiness:'PRE_REGISTRATION_DRAFT: no canonical contentDigest; bind any approval to the registered record\'s effective digest',
    servedUnder:cand.servedUnder,
    decisionState:(cand.servedUnder.adoptionRecordsPending??[]).length?`PENDING: ${cand.servedUnder.adoptionRecordsPending.join(', ')} has no adoption / AI_DELEGATED_DOMAIN_DECISION record; the unit evaluates UNRESOLVED until one is pinned on the trusted base`:'Decision records present at the AUTHORITY_V2 base (verify the pin at review time)',
    editorial:cand.editorial,anchors:cand.anchors,
    definition:{locator:u.locator,clause:u.clause,gloss:u.gloss,valence:u.valence,domains:u.domains,condition:u.condition,exclusion:u.exclusion,alternatives:u.alternatives,
     notComputable:u.notComputable,exclusionArms:u.exclusionArms,notes:u.notes,encodeStatus:u.encodeStatus,blockers:u.blockers,engineObservedBranchIds:u.engineObservedBranchIds},
    citations:cohort.sources.filter(s=>s.original!==undefined).map(s=>({id:s.id,path:s.path,line:s.startLine,lfLineSha256:s.sha256,text:s.original})),
    witnesses:u.witnesses,projectRules:RULES,rubric:RUBRIC,
    reportTemplate:{schema:AI_REVIEW_REPORT_SCHEMA,libraryId:'<v3 library id at registration>',starId:'<registered candidate token>',reviewedDigest:'<effective contentDigest of the registered record>',
     profileId:'<registered default-tier profileId>',model:'<exact registered model id>',rubricVersion:AI_RUBRIC_VERSION,reviewedAt:'<actual UTC review time>',decision:'<approved|rejected>',
     dimensions:Object.fromEntries(DIMENSIONS.map(k=>[k,{verdict:'<PASS|FAIL|NOT_APPLICABLE>',findings:[]}])),summary:'<actual independent review outcome>',
     provenanceEvidence:'<actual separate review session and request reference>',unresolved:{sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'}},
    next:'Register the unit (coordinator), regenerate the canonical bundle with prepare-ai-review.mjs --library v3, then obtain a separately authorized independent registered review of that digest. This file is not a review.'}]);
  }
 }
 return out;
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 let stale=0;mkdirSync(ROOT+OUTDIR,{recursive:true});
 for(const [id,b] of bundles()){const t=JSON.stringify(b,null,1)+'\n';
  if(mode==='--write')writeFileSync(ROOT+file(id),t);else if(!existsSync(ROOT+file(id))||lf(file(id))!==t){console.error('BUNDLE_STALE '+id);stale++;}
  console.log(file(id),mode==='--write'?'written':'checked');}
 if(stale)process.exit(1);
}
