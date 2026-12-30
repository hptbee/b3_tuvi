// Real accepted Git history, read only: acceptance ancestry does not authorize rewritten decisions.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {makeTrustedBase} from '../../scripts/trust/oa1-adapter.mjs';
import {loadDomainContractAuthority} from '../src/knowledge/semantics/domainContracts/loadAuthority.js';
import {activeDecisions,inspectAuthority} from '../src/knowledge/semantics/domainContracts/authority.js';
import {CONTRACTS,adoptionPathFor} from '../src/knowledge/semantics/domainContracts/contracts.js';
import {delegatedPathFor} from '../src/knowledge/semantics/domainContracts/delegatedDecision.js';
import {loadPublishedDomainAuthority} from '../src/knowledge/v3Release/v3Runtime.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const accepted='57eee2073cd44fc8c19cfb8aad15f92f2804af3f';
const rewritten='5bd73fd9deff2c33ec8e1e59680786f94ed4c44d';
const digest=text=>createHash('sha256').update(text.replaceAll('\r\n','\n')).digest('hex');

const HISTORICAL_REWRITTEN_AT_BASE=Object.freeze(['MDC-D8/1','MDC-D1-D6/1','MDC-D3/1','MDC-D8A/1','MDC-P2SETS/1']);
const UNADOPTED_MAJOR_AND_TEMPORAL_AT_BASE=Object.freeze(['MDC-P2BR/1','MDC-D2/1','MDC-D4/1','MDC-D7/1']);
const UNADOPTED_SUPPORTING_AT_BASE=Object.freeze(['MDC-SUPBR/1','MDC-SUPCTX/1','MDC-SUPGRP/1','MDC-SUPSET/1']);
const UNADOPTED_SCOPE004_AND_005_AT_BASE=Object.freeze([
 'MDC-P2-HAO/1','MDC-COSTAR/1','MDC-SUPBR-EXT/1','MDC-SPEC-AUX-VAR/1','MDC-LEVELC/1',
 'MDC-D2P3/1','MDC-D5/1','MDC-SUPCTX-S4/1','MDC-CT13/1','MDC-LEVELC-MAJOR/1','MDC-D4-ENTAIL/1','MDC-D3-TUHOA/1','MDC-TINHHE-DERIVED/1',
 'MDC-LEVELC/2','MDC-SCOPE006-FORM/2','MDC-D4-SUMMARY/1','MDC-D5-MENH-STRUCT/1','MDC-D7-ASSESS/1',
 'MDC-BR-COMPLETE/1','MDC-SCOPE007-FORM/1',
 'MDC-P2-SCOPE1/1','MDC-P2-EX1/1','MDC-CO1-NONNET/1',
 'MDC-SCOPE009-FORM/1','MDC-LEVELC-MAJOR/2','MDC-MENH-RULE-E-NONNET/1','MDC-P2BR-DN-EXT/1','MDC-CT13-06-J1-SUP/1'
]);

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
 assert.equal(activeDecisions(loaded.capability).size,0);
 assert.deepEqual([...activeDecisions(loaded.capability)],[]);
 assert.deepEqual(inspectAuthority(loaded.capability).decisions,[]);
 const allExpectedAtBase=[...HISTORICAL_REWRITTEN_AT_BASE,...UNADOPTED_MAJOR_AND_TEMPORAL_AT_BASE,...UNADOPTED_SUPPORTING_AT_BASE,...UNADOPTED_SCOPE004_AND_005_AT_BASE];
 assert.deepEqual(Object.keys(loaded.report.contracts),CONTRACTS.map(c=>c.id),'loaded report contracts must match CONTRACTS registry order');
 assert.deepEqual(Object.keys(loaded.report.contracts).sort(),[...allExpectedAtBase].sort(),'all five historical rewritten contracts, four unadopted major/temporal contracts, four unadopted supporting contracts, and twenty-eight unadopted Scope-004/005/006/007/008/009 contracts must be present');
 const unadoptedAtBase=new Set([...UNADOPTED_MAJOR_AND_TEMPORAL_AT_BASE,...UNADOPTED_SUPPORTING_AT_BASE,...UNADOPTED_SCOPE004_AND_005_AT_BASE]);
 for(const [id,contract] of Object.entries(loaded.report.contracts)){
  assert.equal(contract.adopted,false,`${id} must remain unadopted`);
  assert.deepEqual(contract.decisions,[],`${id} must grant zero decisions`);
  const problemCodes=contract.problems.map(p=>p.code);
  // MDC-P2BR/1 (OD-D1D6-P2-01), staged MDC-D2/1, MDC-D4/1, MDC-D7/1 (D2-D4-D7-DFR/1), and draft supporting contracts
  // MDC-SUPBR/1, MDC-SUPCTX/1, MDC-SUPGRP/1, MDC-SUPSET/1 have no adoption record at this base or anywhere.
  if(unadoptedAtBase.has(id)){
   assert.deepEqual(problemCodes,['ADOPTION_RECORD_ABSENT'],`${id} must fail closed with ADOPTION_RECORD_ABSENT`);
   continue;
  }
  assert(HISTORICAL_REWRITTEN_AT_BASE.includes(id),`unexpected contract classification for ${id}`);
  assert(problemCodes.includes('ADOPTION_HISTORY_INVALID'),`${id} must include ADOPTION_HISTORY_INVALID`);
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
