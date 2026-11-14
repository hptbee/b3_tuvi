// Read-only normal research entrypoint. The fixed descriptor never grants publication.
import './build-pins.mjs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {loadP2SupportingTueCaiTuongContext} from '../../../../backend/src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const loaded=loadP2SupportingTueCaiTuongContext(root);
assert.deepEqual(loaded.inventory.map(row=>row.unitId),['P2:thai_tue:menh:1','P2:tuong_quan:menh:1']);assert.equal(loaded.handles.length,2);
assert(loaded.inventory.every(row=>row.compiled&&row.publication==='WITHHELD'&&!row.interpretationAllowed));
console.log(JSON.stringify({privateCompiledUnits:2,publication:'WITHHELD',editorialApproval:'NOT_PERFORMED',generalTuongRecord:'UNCHANGED_AND_SEPARATELY_BLOCKED',sourceAuthentication:'UNRESOLVED'}));
