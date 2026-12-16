import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { prepareTemporalNatal } from '../src/knowledge/semantics/interpretationV3/temporalContext.js';
import { buildTemporalClauseReadiness, validateTemporalClauseReadiness } from '../src/knowledge/semantics/interpretationV3/temporalClauseReadiness.js';
import { getCachedPublishedDomainAuthority } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';

const liveAuthority = getCachedPublishedDomainAuthority();
assert.ok(liveAuthority, 'live Scope-005 combined AUTHORITY_V2 capability must load');
const fixtures = JSON.parse(readFileSync(new URL('../../docs/knowledge/research/v3-p7-temporal-domain/fixtures.authored.json', import.meta.url)));
const handle = id => { const f = fixtures.natal.find(x => x.id === id), [year, month, day] = f.solar.split('-').map(Number);
    const input = { year, month, day, hour: f.hourIndex * 2, gender: f.sex === 'female' ? -1 : 1 };
    return prepareTemporalNatal({ input, chartDigest: chartDigest(castLocalChart(input).normalizedChart), profile: LOCAL_PROFILE }).handle; };
const req = year => ({ schemaVersion:'b3.temporal-context-request/1', periodKind:'luu_thai_tue', calculationProfileId:'quanshu-ming-qing-year-branch-palace-v1', sourceProfileId:'P7-C-TAISUI', view:{timezone:'Asia/Ho_Chi_Minh', ...(year ? { date:{year,month:7,day:1} } : {})}, conventions:{ageConvention:'caller_supplied_nominal_age',yearBoundary:'lunar_new_year',leapMonth:'not_applied'} });
test('independent source witnesses expose certified operands without evaluating the clause', () => {
 for (const [id, year, menh, pointer] of [['REF001',2029,9,9],['REF001',2024,9,4],['F02-F03-PT',2022,2,2],['F02-F03-PT',2023,2,3]]) {
  const r=buildTemporalClauseReadiness(handle(id),req(year),'P7-T01');
  assert.deepEqual(r.operands.map(o=>[o.kind,o.value]),[['NATAL_MENH_BRANCH',menh],['PERIOD_POINTER_BRANCH',pointer]]);
  assert.equal(r.calculationReadiness,'READY'); assert.equal(r.predicateReadiness,'BLOCKED'); assert.equal(r.executionReadiness,'DENIED');
  assert.equal(r.interpretation,null); assert.equal(r.publicRelease,'WITHHELD'); assert.equal(r.method,'NONE');
 }
});
test('missing context, profile mismatch, operand injection and mixed chart or period fail closed', () => {
 const h=handle('REF001'), r=buildTemporalClauseReadiness(h,req(2024),'P7-T01');
 assert.equal(buildTemporalClauseReadiness(h,req(null),'P7-T01').calculationReadiness,'BLOCKED');
 const wrong=req(2024); wrong.sourceProfileId='P7-C-IZTRO'; assert.equal(buildTemporalClauseReadiness(h,wrong,'P7-T01').calculationReadiness,'BLOCKED');
 for (const change of [x=>x.operands[0].value++,x=>x.operands[1].originLayer='NATAL',x=>x.operands[0].evidenceRevision='other',x=>x.identity.natalRevision='other',x=>x.executionReadiness='READY']) {
  const x=structuredClone(r);change(x);assert.equal(validateTemporalClauseReadiness(x,h,req(2024),'P7-T01').valid,false);
 }
 assert.equal(validateTemporalClauseReadiness(r,h,req(2029),'P7-T01').valid,false);
 assert.equal(validateTemporalClauseReadiness(r,handle('F02-F03-PT'),req(2024),'P7-T01').valid,false);
 const t=buildTemporalClauseReadiness(h,req(2024),'P7-T05',2); assert.deepEqual(t.operands.map(o=>o.value),[2,'no_boc']); assert.equal(t.calculationReadiness,'BLOCKED');
 const annual=t.requiredAnnualOperand; assert.equal(annual.value,null); assert.equal(annual.calculationProfileId,'PROPOSED-T1-ANNUAL');
 for(const change of [x=>x.requiredAnnualOperand.value=2,x=>x.requiredAnnualOperand.originLayer='NATAL',x=>x.calculationReadiness='READY']) { const x=structuredClone(t);change(x);assert.equal(validateTemporalClauseReadiness(x,h,req(2024),'P7-T05',2).valid,false); }
});

test('F05 temporal authority integrity: genuine Scope-005 capability only; forged pointerAuthorityAdoption, simulated/forged authority, Proxy and hostile getters fail closed', () => {
 const h = handle('REF001');
 const r = req(2024);
 const baseline = buildTemporalClauseReadiness(h, r, 'P7-T01');
 const adopted = buildTemporalClauseReadiness(h, r, 'P7-T01', null, { authority: liveAuthority });
 assert.equal(baseline.pointerAuthorityAdoption, undefined);
 assert.equal(adopted.pointerAuthorityAdoption, 'OWNER_ADOPTED');
 assert.equal(adopted.calculationReadiness, 'READY');
 assert.equal(adopted.predicateReadiness, 'BLOCKED');
 assert.equal(adopted.executionReadiness, 'DENIED');
 assert.equal(adopted.publicationReadiness, 'WITHHELD');
 assert.equal(adopted.interpretation, null);
 assert.equal(adopted.publicRelease, 'WITHHELD');
 assert.equal(validateTemporalClauseReadiness(adopted, h, r, 'P7-T01', null, { authority: liveAuthority }).valid, true);

 const forgedCandidate = { ...structuredClone(baseline), pointerAuthorityAdoption: 'OWNER_ADOPTED' };
 assert.equal(validateTemporalClauseReadiness(forgedCandidate, h, r, 'P7-T01').valid, false);
 assert.equal(validateTemporalClauseReadiness(forgedCandidate, h, r, 'P7-T01', null, { authority: null }).valid, false);

 // Forged caller-controlled pointerAuthorityAdoption option is ignored on build and rejected by validator even when candidate matches baseline.
 const forgedOpt = { pointerAuthorityAdoption: 'OWNER_ADOPTED' };
 assert.equal(buildTemporalClauseReadiness(h, r, 'P7-T01', null, forgedOpt).pointerAuthorityAdoption, undefined);
 assert.equal(validateTemporalClauseReadiness(baseline, h, r, 'P7-T01', null, forgedOpt).valid, false);
 assert.equal(validateTemporalClauseReadiness(forgedCandidate, h, r, 'P7-T01', null, forgedOpt).valid, false);
 assert.equal(validateTemporalClauseReadiness(adopted, h, r, 'P7-T01', null, { authority: liveAuthority, pointerAuthorityAdoption: 'OWNER_ADOPTED' }).valid, false);

 // Non-genuine authority capabilities, Proxies, non-plain options and hostile throwing getters fail closed.
 const hostileGetterOpt = Object.defineProperty({}, 'authority', { enumerable: true, get() { throw new Error('hostile getter'); } });
 const proxyAuthority = new Proxy(liveAuthority, {});
 const proxyOptions = new Proxy({ authority: liveAuthority }, {
  get() { throw new Error('hostile proxy get'); },
  getOwnPropertyDescriptor() { throw new Error('hostile proxy descriptor'); },
 });
 const protoOptions = Object.create({ authority: liveAuthority });
 const negativeOptions = [
  { authority: { kind: 'b3-domain-contract-authority', decisions: ['MDC-D7/1#D7-LN1'] } },
  { authority: createSimulatedAdoption({ decisions: [DK.D7_LN1] }) },
  { authority: proxyAuthority },
  proxyOptions,
  hostileGetterOpt,
  protoOptions,
 ];
 for (const opt of negativeOptions) {
  const built = buildTemporalClauseReadiness(h, r, 'P7-T01', null, opt);
  assert.equal(built.pointerAuthorityAdoption, undefined);
  assert.equal(validateTemporalClauseReadiness(forgedCandidate, h, r, 'P7-T01', null, opt).valid, false);
 }
 for (const nonPlainOpt of [proxyOptions, protoOptions, ['authority'], 'OWNER_ADOPTED']) {
  assert.equal(validateTemporalClauseReadiness(baseline, h, r, 'P7-T01', null, nonPlainOpt).valid, false);
 }

 // Genuine liveAuthority never lifts P7-T05.
 const annualReq = { ...r, periodKind: 'annual_star', sourceProfileId: 'tan-bien-annual-ma-working-edition-v1', calculationProfileId: 'P7-C-T1-ANNUAL' };
 const p7t05 = buildTemporalClauseReadiness(h, annualReq, 'P7-T05', 2, { authority: liveAuthority });
 assert.equal(p7t05.pointerAuthorityAdoption, undefined);
 assert.equal(p7t05.calculationReadiness, 'BLOCKED');
 assert.equal(p7t05.predicateReadiness, 'BLOCKED');
 assert.equal(p7t05.executionReadiness, 'DENIED');
 assert.equal(p7t05.publicationReadiness, 'WITHHELD');
 assert.equal(p7t05.interpretation, null);
 assert.equal(p7t05.publicRelease, 'WITHHELD');
 assert.equal(validateTemporalClauseReadiness(p7t05, h, annualReq, 'P7-T05', 2, { authority: liveAuthority }).valid, true);
 assert.equal(validateTemporalClauseReadiness({ ...structuredClone(p7t05), pointerAuthorityAdoption: 'OWNER_ADOPTED' }, h, annualReq, 'P7-T05', 2, { authority: liveAuthority }).valid, false);
});
