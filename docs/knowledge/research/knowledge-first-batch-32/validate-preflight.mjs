import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';import {execFileSync} from 'node:child_process';
import {FORMULAS} from '../../../../backend/src/data/formulaV1.mjs';import {checkEmbeddedSpans} from '../knowledge-first-batch-18/validate.mjs';
const root='docs/knowledge/research',dir=`${root}/knowledge-first-batch-32`,read=p=>JSON.parse(fs.readFileSync(p,'utf8')),hash=s=>crypto.createHash('sha256').update(s).digest('hex');
export function checkInventory(data){
 const matrix=read('docs/knowledge/combination-source-matrix.json').rows,research=read('docs/knowledge/combination-research.json').entries;assert.equal(data.count,63);assert.equal(data.rows.length,63);assert.equal(data.newApprovals,0);assert.equal(new Set(data.rows.map(r=>r.combinationId)).size,63);
 for(const s of data.sourceFiles)assert.equal(hash(fs.readFileSync(s.file,'utf8').replace(/\r\n/g,'\n')),s.sha256LF);
 data.rows.forEach((r,i)=>{const f=FORMULAS[i],m=matrix[i],old=research.find(x=>x.combinationId===m.combinationId);assert.equal(r.combinationId,m.combinationId);assert.equal(r.name,f.combination);assert.equal(r.liveFormulaId,f.id);assert.equal(r.liveEngineeringState,f.engineeringState);assert.equal(r.liveIdentityStatus,f.identityStatus);assert.equal(r.liveDefaultProfile,f.defaultProfile??null);assert.equal(r.liveSourceRefAsStored,f.sourceRef);assert.deepEqual(r.liveVariants.map(v=>v.profile),f.variants.map(v=>v.profile));assert.deepEqual(r.liveVariants.map(v=>v.unsupportedAsStored),f.variants.map(v=>v.unsupported??null));assert.equal(r.gradeCompleteAsStored,f.grade?.complete??null);assert.equal(r.gradeNoteAsStored,f.grade?.note??null);
  assert.equal(r.historicalMatrixStateAsStored,m.verificationStatus);assert.equal(r.historicalFormulaAsStored,m.formula);assert.deepEqual(r.historicalMissingBreakingAsStored,m.missingBreaking);assert.equal(r.historicalResearchStatusAsStored,old.researchStatus);assert.equal(r.historicalReviewDecisionAsStored,old.decision);assert.deepEqual(r.historicalEvidencePointerAsStored,old.evidence??null);
  assert.equal(r.preciseNewInterpretationAllowed,false);assert.equal(r.newSourceReview,'not_executed');assert.equal(r.newRuntimeApproval,'not_requested');for(const k of ['formationVersusBreaking','sourceAmbiguity','independentAuthoredComparison','missingNewInterpretationEvidence'])assert.ok(r[k]);checkEmbeddedSpans(r);for(const s of [...r.localEvidenceFiles,...(r.existingDecisionRef?[r.existingDecisionRef]:[])])assert.equal(hash(fs.readFileSync(s.file,'utf8').replace(/\r\n/g,'\n')),s.sha256LF);
 });
}
export function checkDeep(data){
 assert.equal(data.cases.length,8);assert.equal(new Set(data.cases.map(c=>c.combinationId)).size,8);assert.equal(data.newApprovals,0);
 const ids=read('docs/knowledge/combination-source-matrix.json').rows.map(r=>r.combinationId);
 for(const c of data.cases){assert.ok(ids.includes(c.combinationId));for(const k of ['pattern','grade','adverseAndContrary','missingEvidence','provenanceLimits'])assert.ok(c[k]);assert.equal(c.newSourceReview,'not_executed');assert.equal(c.runtimeApproval,'not_requested');assert.equal(c.publicRelease,'withheld_closed');checkEmbeddedSpans(c);assert.equal(hash(fs.readFileSync(c.sourceArtifact.file,'utf8').replace(/\r\n/g,'\n')),c.sourceArtifact.sha256LF);}
}
export function checkUnchangedIndex(e){
 const p=`${root}/KNOWLEDGE_RECORD_INDEX.json`,current=fs.readFileSync(p);assert.equal(hash(current),e.canonicalIndexSha256LF);assert.deepEqual(current,execFileSync('git',['show',`${e.baseCommit}:${p}`]));assert.deepEqual(current,fs.readFileSync(`${dir}/index-snapshot.json`));
}
export function validatePreflight(){
 checkInventory(read(`${dir}/catalog-traceability.json`));checkDeep(read(`${dir}/formation-preflight.json`));checkUnchangedIndex(read(`${dir}/evidence.json`));
 const old=read(`${root}/knowledge-first-batch-29/relation-evidence.json`).findings,relations=read(`${dir}/cross-palace-preflight.json`).rows;assert.equal(relations.length,6);assert.equal(new Set(relations.map(r=>r.findingId)).size,6);for(const r of relations){const o=old.find(o=>o.findingId===r.findingId);assert.ok(o);assert.deepEqual(r.selected,o.selected);assert.deepEqual(r.governing,o.governing);assert.equal(r.structuralDescriptionOnly,true);assert.equal(r.runtimeRuleApprovedByThisPreflight,false);checkEmbeddedSpans(r);}
 const mods=read(`${dir}/modifier-preflight.json`).rows;assert.equal(mods.length,6);for(const m of mods){assert.ok(m.uncertainty&&m.requiredEvidence);assert.equal(m.newSourceReview,'not_executed');checkEmbeddedSpans(m);}
 return {catalogIdentities:63,deepCases:8,modifierGroups:6,crossPalaceExamples:6,canonicalIndexUnchanged:true};
}
