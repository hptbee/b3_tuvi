import test, { mock } from 'node:test';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const sourceFixtures = JSON.parse(readFileSync(new URL('../../docs/knowledge/research/v3-p7-d7-annual-ma-readiness/fixtures.authored.json', import.meta.url)));
import { annualMaBranch } from '../src/knowledge/semantics/interpretationV3/annualMa.js';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { prepareTemporalNatal, buildProposedAnnualMa, validateProposedAnnualMa } from '../src/knowledge/semantics/interpretationV3/temporalContext.js';
import { buildTemporalClauseReadiness } from '../src/knowledge/semantics/interpretationV3/temporalClauseReadiness.js';
const handle = hour => { const input = {year:1993,month:3,day:10,hour,gender:1}; return prepareTemporalNatal({ input, chartDigest:chartDigest(castLocalChart(input).normalizedChart), profile:LOCAL_PROFILE }).handle; };
const req = (year=2024,month=7,day=1) => ({schemaVersion:'b3.temporal-context-request/1',periodKind:'annual_star',sourceProfileId:'tan-bien-annual-ma-working-edition-v1',calculationProfileId:'P7-C-T1-ANNUAL',view:{date:{year,month,day},timezone:'Asia/Ho_Chi_Minh'},conventions:{yearBoundary:'lunar_new_year'}});
test('source table in Ty-zero order and invalid indexes', () => {
 assert.deepEqual(Array.from({length:12},(_,i)=>annualMaBranch(i)),[2,11,8,5,2,11,8,5,2,11,8,5]);
 assert.equal(sourceFixtures.independence.freshEngineObservationUsed,false);
 for(const c of sourceFixtures.sourceRuleControls) assert.equal(annualMaBranch(c.yearBranchIndex),c.expectedBranchIndex);
 for(const c of sourceFixtures.triadDiscriminators) assert.deepEqual([annualMaBranch(c.leftYearBranchIndex),annualMaBranch(c.rightYearBranchIndex)],[c.leftExpectedBranchIndex,c.rightExpectedBranchIndex]);
 for (const v of [-1,12,1.5,'1',null]) assert.equal(annualMaBranch(v),null);
});
test('independent dated witnesses, two natal mappings and Tet', () => {
 for (const [hour,date,year,branch,output,fn] of [[12,[2024,7,1],2024,4,2,'no_boc'],[12,[2025,7,1],2025,5,11,'phuc_duc'],[2,[2024,7,1],2024,4,2,'menh'],[2,[2025,7,1],2025,5,11,'tu_tuc'],[12,[2024,2,9],2023,3,5,'tai_bach'],[12,[2024,2,10],2024,4,2,'no_boc'],[12,[2023,3,22],2023,3,5,'tai_bach']]) {
  const r=buildProposedAnnualMa(handle(hour),req(...date)); assert.ok(r.instance,JSON.stringify(r));
  assert.deepEqual([r.instance.viewingLunarYear,r.instance.viewingYearBranch,r.instance.physicalBranch,r.instance.functionId],[year,branch,output,fn]);
  assert.equal(r.instance.schemaVersion,'b3.annual-ma-instance-proposal/1');assert.equal(r.instance.calendarProvenance.origin,'DATE_CONVERTED');assert.equal(r.calculationReadiness,'BLOCKED');assert.equal(r.interpretation,null);assert.equal(r.publicRelease,'WITHHELD');
 }
});
test('full identity rederivation rejects same-branch substitutions and missing inputs', () => {
 const h=handle(12), q=req(), r=buildProposedAnnualMa(h,q); assert.ok(r.instance);
 for(const mutate of [x=>x.instance.physicalBranch++,x=>x.instance.viewingYearBranch=8,x=>x.instance.originLayer='NATAL',x=>x.instance.instanceId='other',x=>x.instance.functionId='menh',x=>x.natalRevision='other',x=>x.contextId='other',x=>x.periodId='other',x=>x.profileEvidenceDigest='other',x=>x.instance.sourceProfileId='P7-C-T1-ANNUAL']) {const c=structuredClone(r);mutate(c);assert.equal(validateProposedAnnualMa(c,h,q).valid,false);}
 assert.equal(validateProposedAnnualMa(r,h,req(2028)).valid,false);assert.equal(validateProposedAnnualMa(r,handle(2),q).valid,false);
 for(const mutate of [x=>delete x.view.date,x=>x.view.yearBranch='Tỵ',x=>x.sourceProfileId='P7-C-T1-ANNUAL',x=>x.calculationProfileId='PROPOSED-T1-ANNUAL',x=>x.view.timezone='UTC']) {const c=structuredClone(q);mutate(c);assert.equal(buildProposedAnnualMa(h,c).instance,null);}
 for (const mutate of [x=>x.view.year=2025,x=>x.view.date.year=1950,x=>x.conventions.yearBoundary='other',x=>x.conventions.leapMonth='other']) { const c=structuredClone(q);mutate(c); try { assert.equal(buildProposedAnnualMa(h,c).instance,null); } catch (e) { assert.match(e.message,/INVALID_TEMPORAL_REQUEST/); } }
 const getter=structuredClone(r);Object.defineProperty(getter,'contextId',{enumerable:true,get(){throw Error('getter invoked');}});assert.equal(validateProposedAnnualMa(getter,h,q).valid,false);
 const cycle=structuredClone(r);cycle.extra=cycle;assert.equal(validateProposedAnnualMa(cycle,h,q).valid,false);
 const readiness=buildTemporalClauseReadiness(h,q,'P7-T05',2); assert.equal(readiness.calculationReadiness,'BLOCKED'); assert.ok(readiness.proposedAnnual.instance);
});

test('independent uncertain lunar-year dates never create an instance',()=>{
 const calendar=JSON.parse(readFileSync(new URL('../../docs/engineering/calendar/b3-calendar-v1-expected.json',import.meta.url)));
 const dates=calendar.uncertainSpans.flatMap(x=>x.lunarYearChangesOn).filter(x=>x>='1993-03-10');
 assert.ok(dates.length); for(const date of dates){const [y,m,d]=date.split('-').map(Number);assert.equal(buildProposedAnnualMa(handle(12),req(y,m,d)).instance,null,date);}
});

test('each source pin closes on read failure or drift and recovers after restoration', () => {
 const h=handle(12), q=req();
 const original=fs.readFileSync;
 for (const name of ['t05-source.authored.json','source-profile.authored.json','annual-ma-section.txt']) {
  for (const mode of ['missing','drift']) {
   const m=mock.method(fs,'readFileSync',function(path,...args) {
    if (String(path).endsWith(name)) { if (mode === 'missing') throw Error('missing'); return Buffer.from('changed'); }
    return original.call(this,path,...args);
   });
   syncBuiltinESMExports();
   try { const r=buildProposedAnnualMa(h,q);assert.equal(r.sourceEvidenceVerified,false);assert.equal(r.instance,null);assert.equal(r.calculationReadiness,'BLOCKED'); }
   finally { m.mock.restore();syncBuiltinESMExports(); }
   assert.ok(buildProposedAnnualMa(h,q).instance);
  }
 }
});
