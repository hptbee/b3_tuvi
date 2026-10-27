import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createTemporalPreview } from '../src/knowledge/semantics/interpretationV3/preview/temporal.js';
import { temporalPreviewProfiles } from '../src/knowledge/semantics/interpretationV3/temporalContext.js';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
const fixtures=JSON.parse(readFileSync(new URL('../../docs/knowledge/research/v3-p7-temporal-domain/fixtures.authored.json',import.meta.url)));
const date=s=>{const [year,month,day]=s.split('-').map(Number);return {year,month,day};};
const input=f=>({...date(f.solar),hour:f.hourIndex*2,gender:f.sex==='female'?-1:1});
const profiles=temporalPreviewProfiles(),profile=id=>profiles.find(p=>p.sourceProfileId===id);
const request=(id,view={},fixture=fixtures.natal[0])=>{const p=profile(id),birth=input(fixture);return {input:birth,profile:LOCAL_PROFILE,chartDigest:chartDigest(castLocalChart(birth).normalizedChart),
 selection:{kind:'temporal',chartId:'opaque-committed',requestId:'request-1',period:{schemaVersion:'b3.temporal-context-request/1',periodKind:p.periodKind,
 calculationProfileId:p.calculationProfileId,sourceProfileId:p.sourceProfileId,view:{timezone:'Asia/Ho_Chi_Minh',...view},
 conventions:{ageConvention:'caller_supplied_nominal_age',yearBoundary:'lunar_new_year',leapMonth:'not_applied'}}}};};
const canonical=x=>x&&typeof x==='object'?Array.isArray(x)?x.map(canonical):Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const hash=x=>createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
const metadata=c=>({schemaVersion:c.schemaVersion,periodKind:c.periodKind,originLayer:c.originLayer,calculationProfileId:c.calculationProfileId,sourceProfileId:c.sourceProfileId,
 profileEvidenceDigest:c.profileEvidenceDigest,sourceRefs:c.provenance.sourceRefs,sourceEvidenceVerified:c.provenance.sourceEvidenceVerified,evidencePins:c.provenance.evidencePins,
 requiredOperands:c.provenance.requiredOperands,limitations:c.limitations});
test('source-only profile metadata admits exactly four existing bindings and matches actual context attribution',()=>{
 assert.deepEqual(profiles.map(p=>p.sourceProfileId),['P7-C-CLASSICAL','P7-C-IZTRO','P7-C-MINOR-IZTRO','P7-C-TAISUI']);
 for(const p of profiles){assert.ok(Object.isFrozen(p));assert.equal(Object.hasOwn(p,'algorithm'),false);assert.equal(Object.hasOwn(p,'handle'),false);
  const dto=createTemporalPreview(request(p.sourceProfileId,p.periodKind==='luu_thai_tue'?{date:date('2024-02-10')}:{nominalAge:13}));
  assert.equal(hash(metadata(dto.context)),p.metadataFingerprints.verified);assert.notEqual(p.metadataFingerprints.blocked,p.metadataFingerprints.verified);
  assert.equal(dto.schemaVersion,'v3-temporal-preview/1');assert.equal(dto.context.interpretation,null);assert.equal(dto.context.publicRelease,'WITHHELD');assert.equal(dto.context.method,'NONE');
  assert.equal(dto.context.natal.revision,request(p.sourceProfileId).chartDigest);assert.ok(Buffer.byteLength(JSON.stringify(dto))<32768);
 }
});
test('private adapter retains all19 major/12 minor/four dated source expectations without interpreting research predicates',()=>{
 for(const cell of fixtures.major)for(const [id,key] of [['P7-C-CLASSICAL','classicalBranch'],['P7-C-IZTRO','modernBranch']]){
  const c=createTemporalPreview(request(id,{nominalAge:cell.nominalAge},fixtures.natal.find(f=>f.id===cell.fixtureId))).context;
  assert.equal(c.physicalBranch.index,cell[key],`${cell.fixtureId}/${id}/${cell.nominalAge}`);
 }
 for(const cell of fixtures.minor){const c=createTemporalPreview(request('P7-C-MINOR-IZTRO',{nominalAge:cell.age},fixtures.natal.find(f=>f.id===cell.fixtureId))).context;assert.equal(c.physicalBranch.index,cell.branch);}
 for(const cell of fixtures.views){const r=request('P7-C-TAISUI',{date:date(cell.solar)});r.selection.period.conventions.ageConvention='lunar_year_difference_plus_one';
  const c=createTemporalPreview(r).context;assert.equal(c.physicalBranch.index,cell.yearBranch);assert.equal(c.periodIdentity.nominalAge,cell.nominalAge);assert.equal(c.periodIdentity.viewingLunarYear,cell.lunarYear);
  assert.equal(Object.hasOwn(c,'applicability'),false);assert.deepEqual(c.annualStarInstances,[]);
 }
});
test('strict request refuses forged chart/profile/source/envelopes, unknown annual units and hostile plain data',()=>{
 const original=request('P7-C-CLASSICAL',{nominalAge:13});
 for(const mutate of [r=>r.chartDigest='0'.repeat(64),r=>r.profile.schoolId='other',r=>r.input.hour=2,r=>r.context={publicRelease:'RELEASED'},
  r=>r.selection.extra=true,r=>r.selection.requestId='',r=>r.selection.chartId='a'.repeat(129),r=>r.selection.period.sourceProfileId='P7-C-T1-ADJACENT',
  r=>r.selection.period.periodKind='annual_star',r=>r.selection.period.condition={op:'all'},r=>r.selection.period.view.nominalAge=null]){
  const r=structuredClone(original);mutate(r);assert.throws(()=>createTemporalPreview(r),e=>!e.message.includes('1993')&&!e.message.includes('docs/knowledge/'));
 }
 let touched=false;const hostile={};Object.defineProperty(hostile,'selection',{enumerable:true,get(){touched=true;throw Error('PRIVATE');}});
 assert.throws(()=>createTemporalPreview(hostile),/INVALID_TEMPORAL_PREVIEW_REQUEST/);assert.equal(touched,false);
 assert.throws(()=>createTemporalPreview(new Proxy(original,{get(){touched=true;throw Error('PRIVATE');}})),/INVALID_TEMPORAL_PREVIEW_REQUEST/);assert.equal(touched,false);
});
test('missing, invalid, uncertain and leap-incompatible inputs stay unavailable with their canonical evidence axes',()=>{
 const missing=createTemporalPreview(request('P7-C-CLASSICAL')).context;assert.equal(missing.availability,'NOT_EVALUABLE');assert.ok(missing.reasonCodes.includes('MISSING_NOMINAL_AGE'));assert.equal(missing.physicalBranch,null);
 const invalid=createTemporalPreview(request('P7-C-MINOR-IZTRO',{nominalAge:125})).context;assert.equal(invalid.calculationStatus,'INVALID_INPUT');assert.equal(invalid.evidenceStatus,'BLOCKED');
 const uncertain=createTemporalPreview(request('P7-C-TAISUI',{date:date('2117-02-01')})).context;assert.equal(uncertain.availability,'UNRESOLVED');assert.equal(uncertain.physicalBranch,null);
 const leap=request('P7-C-CLASSICAL',{nominalAge:13},{solar:fixtures.leap.solar,hourIndex:6,sex:'male'});
 assert.ok(createTemporalPreview(leap).context.reasonCodes.includes('LEAP_MONTH_NATAL_CONVENTION_CONFLICT'));
});
test('chart/period changes create independent identities; request correlation never changes deterministic calculation identity',()=>{
 const a=request('P7-C-CLASSICAL',{nominalAge:13}),c=createTemporalPreview(a).context;
 const retry=structuredClone(a);retry.selection.requestId='request-2';assert.deepEqual(createTemporalPreview(retry).context,c);
 for(const mutate of [r=>r.selection.period.view.nominalAge++,r=>{const p=profile('P7-C-IZTRO');r.selection.period.sourceProfileId=p.sourceProfileId;r.selection.period.calculationProfileId=p.calculationProfileId;}]){
  const r=structuredClone(a);mutate(r);assert.notEqual(createTemporalPreview(r).context.contextId,c.contextId);
 }
 assert.notEqual(createTemporalPreview(request('P7-C-CLASSICAL',{nominalAge:13},fixtures.natal[1])).context.contextId,c.contextId);
});
