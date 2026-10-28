// Research contract validator: these guards describe a proposed contract, not existing release-policy enforcement.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {build} from './build.mjs';
const here=new URL('./',import.meta.url);
const json=name=>JSON.parse(fs.readFileSync(new URL(name,here),'utf8'));
function proposalProblems(p) {
  const errors=[];
  const equal=(a,b,label)=>{if(JSON.stringify(a)!==JSON.stringify(b))errors.push(label);};
  equal(Object.keys(p).sort(),['activationRequirements','compatibility','delegationConstraint','effect','proposalId','reviewer','rubric','schema','status'].sort(),'proposal keys');
  equal(p.schema,'b3-gpt-reviewer-policy-proposal/1','schema');
  equal(p.proposalId,'GPT-SOL-EDITORIAL-REVIEWER-V1','proposal id');
  equal(p.status,'RESEARCH_ONLY_BLOCKED','status');
  equal(p.reviewer,{provider:'openai',proposedHostModelId:'gpt-6.1-sol',displayName:'GPT 6.1 Sol',reasoning:'medium',role:'ai_editorial_verification',tier:'default'},'reviewer');
  equal(p.compatibility,'b3-release-policy/3','policy');
  equal(p.rubric,'b3-ai-editorial-rubric/1','rubric');
  equal(p.activationRequirements, [
    'independently evidenced exact provider model identifier and session provenance',
    'explicit recorded owner authorization of exact identity and policy change',
    'separate registration and independent review before use',
    'separation of editorial author and reviewer supported by independently checked evidence'
  ],'activation requirements');
  equal(p.delegationConstraint,'OD-P2-02 remains limited to its existing Anthropic provider, models and tier bindings; widening the shared REVIEWER_MODEL_POLICY object must not widen that delegation.','delegation');
  equal(p.effect,'No authorization, registration, review, approval or release decision is created by this proposal.','effect');
  return errors;
}
const proposal=json('proposal.json');
assert.deepEqual(proposalProblems(proposal),[]);
for(const mutate of [
  p=>p.reviewer.provider='anthropic', p=>p.reviewer.proposedHostModelId='unknown',
  p=>p.reviewer.tier='escalation', p=>p.status='AUTHORIZED',
  p=>p.activationRequirements.pop(), p=>p.delegationConstraint='OD-P2-02 covers GPT',
  p=>p.compatibility='weaker-policy', p=>p.reviewer.author='candidate-author'
]) {const p=structuredClone(proposal); mutate(p); assert.ok(proposalProblems(p).length,'mutation must be rejected');}
const expected=json('baseline.json');
assert.deepEqual(build(),expected,'baseline drift');
assert.equal(expected.records.length,4);
assert.ok(expected.records.every(r=>r.publication==='WITHHELD' && JSON.stringify(r.reasons)==='["AI_NO_DECISION"]'));
const tests=spawnSync(process.execPath,['--test',new URL('policy-research.test.mjs',here).pathname],{stdio:'inherit'});
if(tests.error) throw tests.error;
if(tests.status!==0) throw Error('research tests failed');
console.log('Research contract, source pins, deterministic baseline and proposal mutation controls passed.');
