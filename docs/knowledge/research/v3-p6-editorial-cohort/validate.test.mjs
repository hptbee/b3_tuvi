import test from 'node:test';
import assert from 'node:assert/strict';
import {inputs,validate,IDS,local,validateObservation} from './validate.mjs';
import {checkWitnesses,sourceMatch} from './source-witness.mjs';
import {checkReceipt} from './observe.mjs';

test('authored cohort validates against source and fixed contract',()=>assert.equal(validate().candidates,3));
for (const [index,id] of IDS.entries()) {
 const controls={
  'missing required input': d=>{delete d.candidates.candidates[index].condition;},
  'wrong source profile': d=>{d.candidates.candidates[index].schoolLimitations.sourceFamily='OTHER';},
  'changed host': d=>{d.candidates.candidates[index].anchors.hostStarId='other';},
  'changed cohost': d=>{d.candidates.candidates[index].anchors.cohostStarIds=['other'];},
  'wrong functional palace': d=>{d.candidates.candidates[index].anchors.functionPalaceId='menh';},
  'omitted condition': d=>{d.candidates.candidates[index].condition.items.pop();},
  'changed exclusion': d=>{d.candidates.candidates[index].exclusion={op:'false'};},
  'reversed polarity': d=>{d.candidates.candidates[index].attributes.valence='FAVOURABLE';},
  'wrong source pointer': d=>{d.identities.records[index].sourceUnitRef.pointer='/units/0';},
  'contradictory peer': d=>{d.candidates.candidates[index].relationships.policy='OVERRIDE_PEER';},
  'wrong publication identity': d=>{d.identities.records[index].proposedToken='v3u-forged';},
  'changed content version': d=>{d.candidates.candidates[index].editorialVersion='forged/2';},
  'changed content digest': d=>{d.identities.records[index].contentDigest='0'.repeat(64);},
 };
 for(const [name,mutate] of Object.entries(controls)) test(`${id}: rejects ${name}`,()=>{const d=structuredClone(inputs());mutate(d);assert.throws(()=>validate(d));});
}

test('source arithmetic independently reproduces saved natal facts and controls',()=>{
 const w=inputs().witnesses, facts=checkWitnesses(w);
 for(const c of w.candidateExpectations){
  const f=structuredClone(facts.get(c.positiveInputId));
  const p=c.sourcePredicate;
  assert.equal(sourceMatch(p,f,c.sourceProfile),'MATCH');
  delete f.main[p.host];
  assert.equal(sourceMatch(p,f,c.sourceProfile),'NOT_EVALUABLE');
  const moved=structuredClone(facts.get(c.positiveInputId));
  for(const star of p.samePalaceAll || p.samePalaceAny) moved.main[star]=(moved.main[p.host]+1)%12;
  assert.equal(sourceMatch(p,moved,c.sourceProfile),'NO_MATCH');
  assert.equal(sourceMatch(p,moved,'unknown'),'NOT_EVALUABLE');
 }
});

test('observation rejects stale, empty, or mismatched capture identity',()=>{
 const original=local('engine-observed.json'); assert.equal(checkReceipt(original),true);
 const mutations=[o=>o.charts=[],o=>o.baseline='other',o=>o.sourceCheckpoint='other',o=>o.calendarConvention='other',o=>o.sourceProfile='other',o=>o.engineVersion='other',o=>o.charts[0].solar='1994-03-10',o=>o.charts[0].lunar.day++,o=>o.charts[0].chartSha256='0'.repeat(64),o=>o.results[0].unitId='other',o=>o.results[0].positive.actual='DOES_NOT_APPLY'];
 for(const mutate of mutations){const o=structuredClone(original);mutate(o);assert.throws(()=>validateObservation(o));}
});

