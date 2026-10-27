// Bounded source arithmetic: no engine imports, calendar conversion, or publication claim.
import assert from 'node:assert/strict';
import {derive} from '../v3-p3-source-fixture-verification/derive.mjs';

export function sourceMatch(predicate, facts, profile) {
 if(profile !== 'ziwei-quanshu-iztro-transcription' || !predicate || !facts?.main || !facts?.palaces) return 'NOT_EVALUABLE';
 const {host,functionalPalace,samePalaceAll,samePalaceAny}=predicate;
 const cohosts=samePalaceAll || samePalaceAny;
 const valid=n=>Number.isInteger(n)&&n>=0&&n<12;
 if(!Array.isArray(cohosts)||!cohosts.length||!valid(facts.main[host])||!valid(facts.palaces[functionalPalace])||!cohosts.every(s=>valid(facts.main[s]))) return 'NOT_EVALUABLE';
 const branch=facts.main[host];
 return branch===facts.palaces[functionalPalace] && (samePalaceAll ? cohosts.every(s=>facts.main[s]===branch) : cohosts.some(s=>facts.main[s]===branch)) ? 'MATCH' : 'NO_MATCH';
}

export function checkWitnesses(w) {
 assert.equal(w.calendarConvention,'b3-vietnamese-utc7/v1');
 const facts=new Map();
 for(const input of w.inputs) {
  assert.equal(input.lunar.year,1993); assert.equal(input.lunar.leap,false);
  assert.equal(input.civilHour,input.hourIndex*2);
  const f=derive(input.lunar,input.hourIndex,9,9);
  for(const key of ['menh','than','cuc']) assert.equal(f[key],input.expectedFacts[key],`${input.id} ${key}`);
  for(const key of ['main','palaces']) for(const [name,value] of Object.entries(input.expectedFacts[key])) assert.equal(f[key][name],value,`${input.id} ${key}.${name}`);
  facts.set(input.id,f);
 }
 for(const c of w.candidateExpectations) {
  assert.equal(sourceMatch(c.sourcePredicate,facts.get(c.positiveInputId),c.sourceProfile),c.expectedPositive);
  assert.equal(sourceMatch(c.sourcePredicate,facts.get(c.negativeInputId),c.sourceProfile),c.expectedNegative);
 }
 return facts;
}
