// Regression guard for the 04a chart-request stall: the published executor builds Quan Lộc with the executor and shares the
// Tài Bạch execution corpus instead of re-loading it lazily inside the first chart request. Sharing must change nothing: the same
// frozen corpus object is used read-only and the compiled inventory and effective relations equal a stand-alone load.
import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {loadP2QuanLoc} from '../src/knowledge/semantics/interpretationV3/p2QuanLoc.js';
import {loadP2ExecutionCorpus} from '../src/knowledge/semantics/interpretationV3/p2Corpus.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const options={relationSuccessors:true,unitSuccessors:true};

test('Quan Lộc load with a shared execution corpus equals a stand-alone load and reuses the frozen corpus',()=>{
 const corpus=loadP2ExecutionCorpus(root);
 const shared=loadP2QuanLoc(root,{...options,corpus}),alone=loadP2QuanLoc(root,options);
 assert.equal(shared.corpus,corpus);assert.ok(Object.isFrozen(corpus));
 assert.deepEqual(shared.inventory,alone.inventory);
 assert.deepEqual(shared.relations,alone.relations);
 assert.equal(shared.handles.length,alone.handles.length);
});
