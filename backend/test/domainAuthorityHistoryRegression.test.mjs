// Real accepted Git history, read only: acceptance ancestry does not authorize rewritten decisions.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {makeTrustedBase} from '../../scripts/trust/oa1-adapter.mjs';
import {loadDomainContractAuthority} from '../src/knowledge/semantics/domainContracts/loadAuthority.js';
import {activeDecisions,inspectAuthority} from '../src/knowledge/semantics/domainContracts/authority.js';
import {adoptionPathFor} from '../src/knowledge/semantics/domainContracts/contracts.js';
import {delegatedPathFor} from '../src/knowledge/semantics/domainContracts/delegatedDecision.js';
import {loadPublishedDomainAuthority} from '../src/knowledge/v3Release/v3Runtime.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const accepted='57eee2073cd44fc8c19cfb8aad15f92f2804af3f';
const rewritten='5bd73fd9deff2c33ec8e1e59680786f94ed4c44d';
const digest=text=>createHash('sha256').update(text.replaceAll('\r\n','\n')).digest('hex');

test('accepted ancestry with rewritten record and pin history grants no active public domain decision',()=>{
 const trustedBase=makeTrustedBase({repoRoot:root,revision:rewritten});
 for(const [recordPath,expected] of [
  [delegatedPathFor('MDC-D1-D6/1'),['RECORD_HISTORY_CHANGED','RECORD_HISTORY_DUPLICATE','PIN_HISTORY_REWRITTEN']],
  [adoptionPathFor('MDC-D8/1'),['PIN_HISTORY_REWRITTEN']]
 ]){
  const text=trustedBase.readText(recordPath);assert.equal(typeof text,'string');
  assert.deepEqual(trustedBase.recordHistoryProblems(recordPath,digest(text)).sort(),expected.sort(),recordPath);
 }
 const loaded=loadDomainContractAuthority(root,Date.now(),{trustedBase});
 assert.equal(loaded.report.adopted,false);
 assert.deepEqual([...activeDecisions(loaded.capability)],[]);
 assert.deepEqual(Object.keys(loaded.report.contracts).sort(),['MDC-D8/1','MDC-D1-D6/1','MDC-D3/1','MDC-D8A/1','MDC-P2SETS/1','MDC-P2BR/1','MDC-D2/1','MDC-D4/1','MDC-D7/1'].sort(),'all six audited contracts and the three staged ones must be present');
 for(const [id,contract] of Object.entries(loaded.report.contracts)){
  assert.equal(contract.adopted,false);
  assert.deepEqual(contract.decisions,[]);
  // MDC-P2BR/1 (OD-D1D6-P2-01) has no record at all, at this base or anywhere: it is simply absent, never adopted.
  // The staged MDC-D2/1, MDC-D4/1 and MDC-D7/1 contracts (inert, D2-D4-D7-DFR/1) likewise have no record anywhere.
  if(['MDC-P2BR/1','MDC-D2/1','MDC-D4/1','MDC-D7/1'].includes(id)){assert.deepEqual(contract.problems.map(p=>p.code),['ADOPTION_RECORD_ABSENT']);continue;}
  assert(contract.problems.some(p=>p.code==='ADOPTION_HISTORY_INVALID'));
 }
 assert.equal(loadPublishedDomainAuthority(root,Date.now(),rewritten),null,'public wrapper must not mint authority from this historical base');
});

test('earlier intact accepted runtime base remains a valid two-decision control',()=>{
 // v1 lane alone (explicit null v2 base): this is the v1 history control; the production v2 lane is tested in domainAuthorityV2Wiring.
 const capability=loadPublishedDomainAuthority(root,Date.now(),accepted,null);
 assert.ok(capability,'a blanket authority refusal is not a passing control');
 const report=inspectAuthority(capability);
 assert.equal(report.trustedBaseRevision,accepted);assert.equal(report.adopted,true);assert.equal(report.simulated,false);
 assert.deepEqual([...activeDecisions(capability)].sort(),['MDC-D8/1#D8-REG','MDC-D8A/1#D8A-SOLO'].sort());
});
