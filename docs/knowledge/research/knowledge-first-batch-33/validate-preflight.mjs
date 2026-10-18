// Research preparation checks only; no source-approval authority.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {checkEmbeddedSpans} from '../knowledge-first-batch-18/validate.mjs';
const root='docs/knowledge/research',dir=`${root}/knowledge-first-batch-33`,canonical=`${root}/KNOWLEDGE_RECORD_INDEX.json`;
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),hash=s=>crypto.createHash('sha256').update(s).digest('hex');
export function checkScreen(data){
 assert.equal(data.screenedCount,4);assert.equal(data.screenedScopes.length,4);assert.equal(data.eligibleCandidateCount,0);assert.equal(data.result,'NO_ELIGIBLE_CANDIDATE');assert.equal(data.sourceReviewExecuted,false);assert.equal(data.runtimeApprovalRequested,false);assert.equal(data.actualNewFixtures,0);
 const sources=read('docs/knowledge/sources.json');
 for(const [i,s] of data.screenedScopes.entries()){
  assert.equal(s.scopeId,`B33S0${i+1}`);assert.equal(s.criteria.length,10);assert.equal(s.candidateEligible,false);assert.equal(s.disposition,'SCREENED_EXCLUDED_PENDING_EVIDENCE');assert.equal(s.sourceReview,'not_executed');assert.equal(s.runtimeApproval,'not_requested');assert.equal(s.publicRelease,'withheld_closed');
  assert.ok(sources.sources.some(x=>x.sourceId===s.sourceIdentity.sourceId));assert.ok(sources.editions.some(x=>x.editionId===s.sourceIdentity.editionId&&x.sourceId===s.sourceIdentity.sourceId));
  checkEmbeddedSpans(s);const p=s.selected;assert.equal(s.exactQuotation,fs.readFileSync(p.path,'utf8').split(/\r?\n/).slice(p.startLine-1,p.endLine).join('\n'));assert.ok(s.meaningVi);
  s.criteria.forEach((c,j)=>{assert.equal(c.criterion,j+1);for(const key of ['name','result','evidenceAvailable','exactMissingEvidence','predicateImpact','resolvableFromExistingCorpus','externalIndependentEvidenceRequired'])assert.ok(typeof c[key]==='string'&&c[key].length>5);assert.ok(c.evidenceLocator.length>0);assert.ok(c.blockerClasses.length>0&&c.blockerClasses.every(x=>'ABCDEFG'.includes(x)));});
  assert.equal(s.criteria[8].result,'NOT_SATISFIED');assert.equal(s.criteria[9].result,'NOT_SATISFIED');
  const f=s.fixtureDesignApproaches;assert.equal(f.actualBirthInputsCreated,0);assert.equal(f.expertVerifiedCasesClaimed,0);assert.equal(f.independentDesignCompleted,false);assert.equal(f.reachableExamplesEstablishedForThisScope,false);for(const k of ['positive','negative','boundary','syntheticRegression','expertGolden'])assert.ok(f[k]?.length>20);
 }
}
export function checkConsolidation(inv){
 const idx=read(canonical),m=inv.metrics,cov=read(`${dir}/coverage.json`);
 for(const [a,z]of [['totalResearchRecords','persistedRecords'],['starPalaceRecords','starPalaceRecords'],['nonCellRecords','nonCellRecords'],['contextualCells','contextualCells'],['locatorOnlyCells','locatedOnlyCells']])assert.equal(m[a],idx.metrics[z]);
 assert.equal(m.denominator,168);assert.equal(m.comparisonObjects,cov.comparisonObjects);assert.deepEqual(m.comparisonKinds,cov.comparisonKinds);assert.equal(m.historicallyAttributedAuthoredObjects,46);assert.equal(m.historicallyAuthoredComparedCellsIncludingPartialDisputed,41);assert.equal(m.newIndependentExactComparisons,0);assert.equal(m.openDispositions,20);assert.equal(m.resolvedWithEvidence,0);assert.equal(m.formationIdentitiesTraceable,63);assert.equal(m.deepFormationCasesThisRun,8);assert.equal(m.modifierGroups,6);assert.equal(m.crossPalacePreflights,6);assert.equal(m.screenedScopes,4);assert.equal(m.eligibleNewCandidates,0);assert.equal(m.newRuntimeClaims,0);assert.equal(m.publicRelease,'withheld_closed');
 const expected=read(`${root}/knowledge-first-batch-31/missing-cell-audit.json`).cells.filter(c=>!c.newContextualRecordAdded);assert.equal(inv.remainingCells.length,17);assert.deepEqual(inv.remainingCells.map(c=>c.cellId),expected.map(c=>c.cellId));assert.deepEqual(inv.remainingCells.map(c=>c.evidenceSpans),expected.map(c=>c.evidenceSpans));assert.deepEqual(inv.remainingCells.map(c=>c.localClassification),expected.map(c=>c.classification));
 const counts={};for(const c of inv.remainingCells){assert.ok(!idx.cells.some(x=>x.cellId===c.cellId));counts[c.localClassification]=(counts[c.localClassification]??0)+1;}assert.equal(counts.READABLE_STANDALONE_READY,m.remainingReadableUnselected);assert.equal(counts.READABLE_BUT_SEMANTICALLY_INCOMPLETE,m.remainingLayerAnalysis);assert.equal(counts.COHOST_ONLY+counts.NO_STANDALONE_ENTRY_FOUND_IN_INSPECTED_SECTION,m.remainingNoStandaloneEvidence);
 const claims=read('docs/knowledge/interpretation-claims.json').claims;assert.equal(claims.length,14);assert.ok(claims.every(c=>c.approvedForInterpretation===true));assert.equal(m.existingInternalApprovedClaims,claims.length);checkEmbeddedSpans(inv);
}
export function validatePreflight(){
 checkScreen(read(`${dir}/source-review-preflight.json`));checkConsolidation(read(`${dir}/inventory.json`));
 const e=read(`${dir}/evidence.json`),current=fs.readFileSync(canonical);assert.equal(hash(current),e.canonicalIndexSha256LF);assert.deepEqual(current,execFileSync('git',['show',`${e.baseCommit}:${canonical}`]));for(const n of [31,32,33])assert.deepEqual(current,fs.readFileSync(`${root}/knowledge-first-batch-${n}/index-snapshot.json`));
 const contracts=read(`${dir}/engineering-contracts.json`);assert.equal(contracts.existingInternalClaims,14);assert.equal(contracts.newBindings,0);assert.equal(contracts.newRuntimeClaims,0);assert.equal(contracts.releasePermission,'unchanged_closed');assert.equal(contracts.contracts.length,8);assert.equal(contracts.regressionTestsInspected.length,9);for(const r of [...contracts.contracts,...contracts.regressionTestsInspected])assert.equal(hash(fs.readFileSync(r.file,'utf8').replace(/\r\n/g,'\n')),r.sha256LF);assert.ok(contracts.regressionTestsInspected.every(x=>x.executionThisBatch==='NOT_RUN_RESEARCH_ONLY'));
 const blocks=read(`${dir}/blockers.json`).classes;assert.deepEqual(blocks.map(x=>x.class),[...'ABCDEFG']);for(const b of blocks)for(const k of ['question','exactMissingEvidence','impact','nextBoundedAction','recovery'])assert.ok(b[k]?.length>20);
 const checklist=fs.readFileSync(`${dir}/CLAUDE_INTEGRATION_CHECKLIST.md`,'utf8');for(const label of ['ACCEPT_AS_NEW_RESEARCH_EVIDENCE','ACCEPT_AS_PARTIAL_COMPARISON','DEPENDENT_WITNESS_ONLY','BIBLIOGRAPHIC_LEAD_ONLY','REQUIRES_MORE_EVIDENCE','REJECT_UNSUPPORTED'])assert.ok(checklist.includes(label));
 return {screenedScopes:4,criteriaEvaluated:40,eligibleCandidates:0,remainingCells:17,canonicalIndexUnchanged:true,newBindings:0};
}
