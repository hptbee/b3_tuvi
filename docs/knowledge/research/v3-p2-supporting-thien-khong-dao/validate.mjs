// Normal research entrypoint: checks the fixed successor descriptor and existing compiler, never writes.
import './build-pins.mjs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {loadP2SupportingThienKhongDaoContext} from '../../../../backend/src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const loaded=loadP2SupportingThienKhongDaoContext(root);
assert.deepEqual(loaded.inventory.map(row=>row.unitId),['P2:thien_khong:menh:1']);assert.equal(loaded.handles.length,1);
assert(loaded.inventory.every(row=>row.compiled&&row.publication==='WITHHELD'&&!row.interpretationAllowed));
console.log(JSON.stringify({privateCompiledUnits:1,excludedHongRule:'NOT_REGISTERED',editorialApproval:'NOT_PERFORMED',publication:'WITHHELD',sourceAuthentication:'UNRESOLVED'}));
