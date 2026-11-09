// Offline fixed-source compiler validation; no canonical or publication authority.
import './build-pins.mjs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {loadSupportingLuuHaPhaToaiSources} from '../../../../backend/src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
import {compileP2Placement} from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const sources=loadSupportingLuuHaPhaToaiSources(root),compiled=sources.contexts.flatMap(entry=>entry.packet.units.map(raw=>compileP2Placement({...entry.context,raw})));
assert.deepEqual(compiled.map(c=>c.unit?.unitId),['P2:luu_ha:menh:1','P2:luu_ha:menh:2','P2:pha_toai:menh:1']);
assert(compiled.every(c=>c.valid&&c.sourceFamily==='SUPPORTING_T1'&&c.unit.status.editorialRelease.state==='WITHHELD'&&c.dependencies.length===1&&c.dependencies[0].kind==='CALCULATION_IDENTITY'&&c.dependencies[0].required==='t1-tan-bien-8-31'));
console.log(JSON.stringify({privateCompiledUnits:3,publication:'WITHHELD',editorialApproval:'NOT_PERFORMED',requiredCalculationIdentity:{luuHaTable:'t1-tan-bien-8-31'},namedFormation:'UNRESOLVED_D2_OPEN',sourceAuthentication:'UNRESOLVED'}));
