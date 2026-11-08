// Normal research-CI entrypoint; check existing pinned compiler inputs without writing or granting authority.
import './build-pins.mjs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {loadP2SupportingContext} from '../../../../backend/src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const loaded=loadP2SupportingContext(root);
assert.deepEqual(loaded.inventory.map(row=>row.unitId),['P2:giai_than:dien_trach:1','P2:giai_than:tai_bach:1']);
assert.equal(loaded.handles.length,2);
assert.ok(loaded.inventory.every(row=>row.compiled&&row.publication==='WITHHELD'&&row.interpretationAllowed===false));
console.log(JSON.stringify({privateCompiledUnits:2,editorialApproval:'NOT_PERFORMED',publication:'WITHHELD',sourceAuthentication:'UNRESOLVED'}));
