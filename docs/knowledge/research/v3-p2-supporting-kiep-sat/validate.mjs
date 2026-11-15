// Read-only normal research entrypoint. The fixed descriptor never grants publication.
import './build-pins.mjs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {loadP2SupportingKiepSatContext} from '../../../../backend/src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const loaded=loadP2SupportingKiepSatContext(root);
assert.deepEqual(loaded.inventory.map(row=>row.unitId),['P2:kiep_sat:menh:1','P2:kiep_sat:tat_ach:1']);
assert.equal(loaded.handles.length,2);
assert(loaded.inventory.every(row=>row.compiled&&row.publication==='WITHHELD'&&!row.interpretationAllowed));
console.log(JSON.stringify({privateCompiledUnits:2,publication:'WITHHELD',editorialApproval:'NOT_PERFORMED',p0PdfReplay:'NOT_RUN',sourceAuthentication:'UNRESOLVED'}));
