// Research-only, in-memory controls. No registry, report, or release decision is written.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { V3_LIBRARY, readV3Inputs, readV3Text } from '../../../../backend/scripts/buildV3Release.mjs';
import { DIMENSIONS, BLOCKING_SEVERITIES, REVIEWER_MODEL_POLICY, RECORDED_DELEGATIONS, readAiReviewers, decisionProblem, decisionFromReport, aiReportPath, reportConsistencyProblem } from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';
import { readReviewers } from '../../../../backend/src/knowledge/stars/starReleaseGates.js';
const here = new URL('./', import.meta.url);
const read = name => JSON.parse(fs.readFileSync(new URL(name, here), 'utf8'));
const pins = read('source-pins.json');
const now = Date.parse('2026-10-28T23:59:59Z');
const humans = readReviewers(fs.readFileSync('docs/knowledge/releases/authorized-reviewers.json','utf8'), now).value;
const registry = JSON.parse(fs.readFileSync('docs/knowledge/releases/ai-reviewers.json','utf8'));
const checkRegistry = p => readAiReviewers(JSON.stringify({schema: registry.schema, profiles:[p]}), humans, now);
const clone = o => structuredClone(o);
const opus = registry.profiles[0];

test('raw-byte baseline pins and mutation control', () => {
  for (const [path, hash] of Object.entries(pins.files)) {
    const bytes = fs.readFileSync(path);
    const digest = b => crypto.createHash('sha256').update(b).digest('hex');
    assert.equal(digest(bytes), hash, path);
    assert.notEqual(digest(Buffer.concat([bytes, Buffer.from('mutation')])), hash, path);
  }
});
test('canonical V3 evaluation yields four withheld with no decisions', () => {
  const inputs = readV3Inputs();
  assert.equal(inputs.revisionProblem, null);
  const result = V3_LIBRARY.evaluator.evaluate({...inputs, now});
  assert.deepEqual(result.fileReasons, []);
  assert.equal(result.records.length, 4);
  for (const r of result.records) { assert.equal(r.eligible, false); assert.deepEqual(r.reasons, ['AI_NO_DECISION']); }
});
test('a tampered pinned V3 source fails actual derivation and withholds all records', () => {
  const target='docs/knowledge/research/v3-p6-editorial-cohort/candidates.authored.json';
  const inputs=readV3Inputs(V3_LIBRARY, process.cwd(), {read:p => {
    const value=readV3Text(process.cwd(),p);
    return p===target ? value+' ' : value;
  }});
  assert.equal(inputs.revisionProblem, 'V3_SOURCE_OR_DEFINITION_INVALID');
  const result=V3_LIBRARY.evaluator.evaluate({...inputs, now});
  assert.equal(result.records.length,4);
  assert.ok(result.records.every(r=>!r.eligible));
});
test('seven dimensions and HIGH/MEDIUM blocking criteria remain intact', () => {
  assert.deepEqual(DIMENSIONS, ['source_fidelity','conditional_applicability','polarity_preservation','vietnamese_accuracy','disputes_and_gaps','unsupported_assertions','provenance_and_rights_constraints']);
  assert.deepEqual(BLOCKING_SEVERITIES, ['HIGH','MEDIUM']);
});
test('current profile controls and frozen delegation scope', () => {
  assert.equal(checkRegistry(opus).value.get(opus.profileId).authorized, true);
  assert.equal(REVIEWER_MODEL_POLICY.provider, 'anthropic');
  assert.deepEqual(RECORDED_DELEGATIONS['OD-P2-02'].models, ['claude-opus-5-5','claude-fable-5-1','claude-sonnet-5-5']);
  assert.deepEqual(RECORDED_DELEGATIONS['OD-P2-02'].modelPolicy.tiers, {default:['claude-opus-5-5','claude-sonnet-5-5'], escalation:['claude-fable-5-1']});
  for (const patch of [{provider:'openai', model:'unresolved'}, {model:'unknown-model'}, {model:'claude-fable-5-1', tier:'default'}]) {
    const p = Object.assign(clone(opus), patch); assert.equal(checkRegistry(p).value.get(p.profileId).authorized, false);
  }
  const fakeHuman = clone(opus); fakeHuman.profileId = 'hptbee';
  assert.equal(checkRegistry(fakeHuman).reason, 'AI_REVIEWERS_MALFORMED');
});
test('in-memory decision bindings reject mutations; provenance text is only a claim', () => {
  const libraryId='research-only', starId='case-a', digest='a'.repeat(64);
  const report={schema:'b3.ai-review-report/1', libraryId, starId, reviewedDigest:digest, profileId:opus.profileId, model:opus.model, rubricVersion:opus.rubricVersion, reviewedAt:'2026-10-25T00:00:00Z', decision:'approved', dimensions:Object.fromEntries(DIMENSIONS.map(d=>[d,{verdict:'PASS',findings:[]}])), summary:'Research fixture only', unresolved:{sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'}, provenanceEvidence:'self-reported session claim'};
  const text=JSON.stringify(report), d=decisionFromReport(report,text), path=aiReportPath(libraryId,starId,digest);
  const profiles=checkRegistry(opus).value;
  const ctx={libraryId,starId,contentDigest:digest,profiles,reports:{[path]:text},now};
  assert.equal(decisionProblem(d,ctx),null); // Syntax and bindings do not prove identity or independence.
  assert.equal(decisionProblem(d,{...ctx,contentDigest:'b'.repeat(64)}),'AI_DIGEST_MISMATCH');
  assert.equal(decisionProblem(d,{...ctx,starId:'case-b'}),'AI_REPORT_PATH_INVALID');
  assert.equal(decisionProblem({...d,model:'unknown-model'},ctx),'AI_MODEL_MISMATCH');
  assert.equal(decisionProblem(d,{...ctx,reports:{[path]:text+' '}}),'AI_REPORT_HASH_MISMATCH');
  const changed=clone(report); changed.dimensions.source_fidelity.findings.push({severity:'HIGH',text:'unresolved'});
  assert.equal(reportConsistencyProblem(changed,d,{libraryId,starId}),'AI_REPORT_INCONSISTENT');
  changed.dimensions.source_fidelity.findings[0].severity='MEDIUM';
  assert.equal(reportConsistencyProblem(changed,d,{libraryId,starId}),'AI_REPORT_INCONSISTENT');
  // Same claim-shaped metadata can be forged or written by the candidate author: outside repository proof.
  const forged=clone(report); forged.provenanceEvidence='forged session claim';
  const forgedText=JSON.stringify(forged), forgedDecision=decisionFromReport(forged,forgedText);
  assert.equal(decisionProblem(forgedDecision,{...ctx,reports:{[path]:forgedText}}),null);
});
test('adversarial cases specify a detection layer, including human-only semantic review', () => {
  const cases=read('adversarial-cases.json').cases;
  assert.equal(cases.length,11);
  for(const c of cases){assert.ok(c.layer);assert.ok(DIMENSIONS.includes(c.dimension));assert.ok(c.before && c.after && c.before!==c.after);assert.equal(c.expected,'FAIL');assert.ok(c.scope);}
});

test('OR to AND and synthetic exclusion mutations have independent truth witnesses', () => {
  const cohort=JSON.parse(fs.readFileSync('docs/knowledge/research/v3-p6-editorial-cohort/candidates.authored.json','utf8'));
  const unit=cohort.candidates.find(c=>c.unitId==='P2:vu_khuc:thien_di:2');
  assert.equal(unit.anchors.functionPalaceId,'thien_di');
  assert.equal(unit.condition.items[1].op,'or');
  assert.deepEqual(unit.condition.items[1].items.map(x=>x.starIds[1]),['that_sat','pha_quan']);
  // Witness the logical distinction, independent of implementation of the V3 evaluator.
  for(const [sat,pha] of [[true,false],[false,true]]) {
    assert.equal(sat || pha,true);
    assert.equal(sat && pha,false);
  }
  // Synthetic exclusion; baseline candidates do not claim one.
  assert.ok(cohort.candidates.every(c=>c.exclusion===null));
  const active=true, excluded=true;
  assert.equal(active && !excluded,false);
  assert.equal(active,true); // dropping exclusion incorrectly admits the witness.
});
