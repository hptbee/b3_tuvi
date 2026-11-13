import test from 'node:test';
import assert from 'node:assert/strict';
import {auditHistory,diagnoseEdge} from './audit-domain-history.mjs';
const old='455b10b440c7492758d15d1706ed612cedb00aa389dfba1c05df878d614a602f';
const next='77007cff8a4465b34e863a0d296c10d5c60df397e9c4ec803126e5a5bcfdda51';
test('actual Git edge removes the old record pin and replaces record bytes',()=>{
 const report=auditHistory();
 assert.equal(report.scope,'READ_ONLY_DIAGNOSTIC_NO_AUTHORITY');
 assert.deepEqual(report.removedPins,[old]);assert.deepEqual(report.addedPins,[next]);
 assert.equal(report.record.beforeSha256,old);assert.equal(report.record.afterSha256,next);
 assert.equal(report.appendOnly,false);assert.equal(report.record.changed,true);
});
test('pin restoration later cannot erase the diagnosed historical removal',()=>{
 const sample={beforePins:JSON.stringify([old]),afterPins:JSON.stringify([next]),beforeRecord:'{"v":1}',afterRecord:'{"v":2}'};
 assert.equal(diagnoseEdge(sample).appendOnly,false);
 assert.equal(diagnoseEdge({...sample,afterPins:JSON.stringify([old,next])}).appendOnly,true);
 assert.equal(diagnoseEdge(sample).appendOnly,false,'the earlier edge still fails independently of a later append');
});
test('malformed, duplicate and missing evidence cannot produce a clean diagnostic',()=>{
 const sample={beforePins:JSON.stringify([old]),afterPins:JSON.stringify([old,next]),beforeRecord:'{}',afterRecord:'{}'};
 assert.equal(diagnoseEdge(sample).appendOnly,true);
 for(const patch of [{beforePins:'null'},{afterPins:JSON.stringify([next,next])},{afterPins:'[] decoy'},{beforeRecord:''},{afterRecord:'not JSON'},{afterRecord:'null'},{afterRecord:'[]'},{afterRecord:'{"a":1,"a":2}'}])assert.throws(()=>diagnoseEdge({...sample,...patch}));
});
