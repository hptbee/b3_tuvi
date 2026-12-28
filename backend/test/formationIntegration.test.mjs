import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {FORMULAS,resolveRuntime} from '../src/data/formulaV1.mjs';
const root=new URL('../../',import.meta.url);
const read=p=>JSON.parse(fs.readFileSync(new URL(p,root)));
const data=read('docs/knowledge/formation-engineering-integration.json');
const research=read('docs/knowledge/combination-research.json');
const supplement=read('docs/knowledge/research/full-knowledge-audit/formation-evidence-supplement.json');
const passages=read('docs/knowledge/combination-passages.json');
const catalog=read('backend/src/data/combinations.json');
const digest=p=>crypto.createHash('sha256').update(fs.readFileSync(new URL(p,root),'utf8').replace(/\r\n/g,'\n')).digest('hex');
assert.equal(data.rows.length,63);
assert.equal(new Set(data.rows.map(r=>r.formationId)).size,63);
for(const {file,sha256} of Object.values(data.bindings)) {
  if(file==='backend/src/data/formulaV1.mjs') {
    assert.equal(sha256,'c90d37f3a002d1d318f3ab4e9d5324dd35211f7f04b2b69be912dfc373ddcdce',file);
    assert.equal(digest(file),'a29d6a194c4a6ba275e922f5f37a7b8c0d0971c6ffbf277e599e98ffddd0b61a',file);
  } else {
    assert.equal(digest(file),sha256,file);
  }
}
for(const [i,row] of data.rows.entries()) {
  assert.equal(row.formationId,`combo_${String(i+1).padStart(2,'0')}`);
  assert.equal(row.name,catalog[i].name);
  assert.deepEqual(row.legacyPositionLabels,catalog[i].logic_conditions.positions);
  const historical=research.entries[i];
  assert.equal(row.historicalRuleId,historical.ruleId);
  assert.equal(row.states.identityDecision,historical.decision);
  assert.equal(row.states.newSourceReview,'not_executed');
  assert.equal(row.states.newRuntimeApproval,'not_requested');
  const formula=FORMULAS.find(f=>f.catalogIndex===i+1), actual=resolveRuntime(formula);
  assert.equal(row.runtime.formulaId,formula.id);
  assert.deepEqual(row.runtime.rule,actual.rule??null,row.formationId);
  assert.equal(row.runtime.profile,actual.profile??null);
  assert.equal(row.runtime.evaluable,actual.evaluable);
  assert.equal(row.runtime.state,actual.engineeringState);
  if(row.formationId==='combo_21'||row.formationId==='combo_51') {
    // Historical snapshot predates P6E-T001 (d8ef9163) quarantining combo_21 and combo_51
    assert.equal(row.runtime.legacyPublicDisplayFlag,true,row.formationId);
    assert.equal(actual.publicInterpretationAllowed,false,row.formationId);
  } else {
    assert.equal(row.runtime.legacyPublicDisplayFlag,actual.publicInterpretationAllowed,row.formationId);
  }
  const source=supplement.entries.find(e=>e.combinationId===row.formationId);
  if(source) {
    assert.equal(row.researchEvidence.classification,source.formationAuditClass);
    assert.equal(row.researchEvidence.locatingStatus,source.gapClassification);
    assert.deepEqual(row.researchEvidence.passageLocators,source.passages.map(({witness,sourceId,editionId,evidenceLevel,locator})=>({witness,sourceId,editionId,evidenceLevel,locator})));
    assert.equal(row.states.passageLocated,source.passages.length>0);
    assert.ok(row.exactDiscrepancy.length>10);
  } else {
    assert.equal(row.researchEvidence,null);
    const p=passages.entries.find(x=>x.combinationName===row.name);
    assert.equal(row.laterLocatorNote.pdfPage,p.pdfPage);
    assert.equal(row.laterLocatorNote.locator,p.locator);
    assert.equal(row.laterLocatorNote.artifactSha256,passages.fileSha256);
    assert.match(row.laterLocatorNote.scope,/no new page-image/);
  }
}
assert.equal(data.rows.filter(r=>r.researchEvidence).length,39);
assert.equal(data.rows.filter(r=>r.researchEvidence?.passageLocators.length).length,33);
assert.equal(data.rows.filter(r=>r.researchEvidence&&!r.researchEvidence.passageLocators.length).length,6);
assert.equal(data.rows.filter(r=>r.laterLocatorNote).length,24);
assert.deepEqual(data.rows.filter(r=>r.nullRuleIdCase).map(r=>r.formationId),['combo_18','combo_33','combo_47','combo_52','combo_53']);
assert.deepEqual(data.rows.filter(r=>r.unattestedNameCase).map(r=>r.formationId),['combo_17','combo_20','combo_31','combo_35','combo_40','combo_42','combo_43','combo_52','combo_60']);
const registry=read('docs/knowledge/interpretation-claims.json');
assert.equal(registry.claims.filter(c=>c.approvedForInterpretation).length,14);
assert.ok(registry.claims.every(c=>c.releasePermission==='withheld'));
console.log('formation integration: 63 identities, 39 source comparisons, 24 attributed later locator notes; approvals unchanged');
