// Read-only normal research entrypoint. The fixed descriptor never grants publication.
import './build-pins.mjs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {loadP2SupportingToanThuWave3Context} from '../../../../backend/src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const loaded=loadP2SupportingToanThuWave3Context(root);
assert.deepEqual(loaded.inventory.map(row=>row.unitId),['P2:da_la:phu_mau:1','P2:da_la:tat_ach:1','P2:linh_tinh:phu_mau:1']);
assert.equal(loaded.handles.length,3);
assert(loaded.inventory.every(row=>row.compiled&&row.publication==='WITHHELD'&&!row.interpretationAllowed));
console.log(JSON.stringify({privateCompiledUnits:3,sourceFamily:'SUPPORTING_TOAN_THU',publication:'WITHHELD',editorialApproval:'NOT_PERFORMED',sourceAuthentication:'UNRESOLVED'}));
