import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';
import {checkEmbeddedSpans} from '../knowledge-first-batch-18/validate.mjs';
import {FORMULAS} from '../../../../backend/src/data/formulaV1.mjs';
export function checkFormations(data){
 const rows=JSON.parse(fs.readFileSync('docs/knowledge/combination-source-matrix.json','utf8')).rows;
 assert.equal(rows.length,63);assert.equal(FORMULAS.length,63);assert.equal(data.catalogCount,63);assert.equal(data.newApprovals,0);assert.equal(data.comparisons.length,6);assert.equal(new Set(data.comparisons.map(c=>c.combinationId)).size,6);
 for(const c of data.comparisons){const old=rows.find(r=>r.combinationId===c.combinationId);assert.ok(old);assert.equal(c.name,old.name);assert.equal(c.currentMatrixStateAsStored,old.verificationStatus);assert.equal(c.currentMatrixFormulaCheckedAgainstSource,old.formulaCheckedAgainstSource);
  for(const k of ['patternObservation','gradeQualifiers','contraryOrBreakingLimits','profileBoundary'])assert.ok(c[k]);assert.equal(c.sourceReview,'not_executed');assert.equal(c.runtimeApproval,'not_requested');assert.equal(c.publicRelease,'withheld_closed');assert.equal(c.sourceRelationship,'SAME_SOURCE_FAMILY');checkEmbeddedSpans(c);assert.equal(c.selected.path,c.governing.path);assert.ok(c.selected.startLine>=c.governing.startLine&&c.selected.endLine<=c.governing.endLine);
 }
}
export function checkEngineeringRead(data){for(const {file,sha256LF}of data.files)assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')).digest('hex'),sha256LF);}
