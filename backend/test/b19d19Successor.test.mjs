import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {loadWave2Sources,applyWave2UnitSuccessors,WAVE2_UNIT_SUCCESSOR_PATH} from '../src/knowledge/semantics/interpretationV3/wave2Sources.js';
import {wave2Pins} from '../src/knowledge/semantics/interpretationV3/wave2Sources.js';
import {readV3Inputs,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {V3_COMMITTED_RELEASED} from './fixtures/v3CommittedRelease.mjs';
import {compileP2Placement} from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const original=read('docs/knowledge/research/v3-m3-menh-wave2e-thien-dong-units/wave2e-units.json');
const successor=read(WAVE2_UNIT_SUCCESSOR_PATH),id='M3:menh:thien_dong:04a';
test('one effective 04a; original source and every other unit remain unchanged',()=>{
 const sources=loadWave2Sources(root),packet=sources.contexts.find(c=>c.family==='wave2e').packet;
 assert.equal(packet.units.filter(u=>u.unitId===id).length,1);
 assert.equal(packet.units.find(u=>u.unitId===id).encodeStatus,'READY');
 assert.equal(original.units.find(u=>u.unitId===id).encodeStatus,'ENCODABLE_PENDING_RESEARCH');
 for(const u of original.units.filter(u=>u.unitId!==id))assert.deepEqual(packet.units.find(e=>e.unitId===u.unitId),u);
 assert.deepEqual(packet.relations,original.relations);
 assert.equal(sources.contexts.flatMap(c=>c.packet.units).filter(u=>u.unitId===id).length,1);
 assert.equal(wave2Pins().families.filter(f=>f.positiveUnitIds.includes(id)).length,1);
 const context=sources.contexts.find(c=>c.family==='wave2e').context;
 assert.equal(compileP2Placement({...context,raw:original.units.find(u=>u.unitId===id)}).valid,false,'retired original projection cannot self-register against the successor pin');
});
test('successor cannot change semantics, peers, unrelated blockers, evidence shape or publication',()=>{
 const mutations=[s=>s.units.push(s.units[0]),s=>s.originalUnitDigest='0'.repeat(64),s=>s.evidencePins={},
  s=>s.units[0].condition.items[1].branchIds=[10],s=>s.units[0].condition.items[2].stems=['Bính'],
  s=>s.units[0].clause='不宜六庚生人居酉地',s=>s.units[0].publication='RELEASED',
  s=>s.units[0].relations=[],s=>s.relations=[],s=>s.units[0].unitId='M3:menh:thien_dong:04b',
  s=>s.units[0].status.rights='CLEARED',s=>s.units[0].nodes=[],s=>s.extra=true];
 for(const mutate of mutations){const changed=structuredClone(successor);mutate(changed);assert.throws(()=>applyWave2UnitSuccessors([original],changed));}
});
test('canonical release serves the revised digest only after a recorded rejection and a fresh independent approval',()=>{
 const inputs=readV3Inputs(),{artifact,evaluation}=deriveV3Release(inputs);
 assert.equal(inputs.revisionProblem,null);assert.equal(inputs.derivation.problem,null);
 // 30 on main before the Tai Bach batch, 36 on main with it; 43 with the seven withheld Quan Loc batch-1 records; 50 with the seven D-8a Menh cohort-2 records; 58 with the Tai Bach batch-2 and batch-4 records on main. The released set follows the committed fixture.
 assert.equal(artifact.candidates.length,157); // +4 batch-G palace units (all WITHHELD); +10 batch-F palace units (all WITHHELD); +16 batch-E palace units (all WITHHELD); +10 decisions-2 palace units (all WITHHELD); +1 Huynh De batch-2 (That Sat :1 released); +5 Tat Ach batch-1 (four released, Thien Phu :1 rejected); plus the No Boc batch-2 unit; plus the two Quan Loc batch-3 pair units; // plus the four Thien Di batch-2 solo openings; +5 Tu Tuc, +4 Phu Mau batch-1 (OD-H5-SCOPE-01); plus the two Dien Trach batch-1 units; plus the four Phuc Duc batch-2 units; plus the four Phu The batch-1 units; plus Thien Co 03a (D8-REG), Thien Phu / Tai Bach 2, the four Thien Di and the four No Boc batch-1 units
 const target=artifact.candidates.find(c=>c.candidateId==='v3u-TTM6bWVuaDp0aGllbl9kb25nOjA0YQ');
 // The V3_PUBLIC_RIGHTS_WORDING gate (OD-REL-03) withheld the approved ffd4ac61 digest; post-release correction V3-QA-02
 // (REVISIONS-15) fixed its public wording, and the corrected 77393c5e digest is served only after its own fresh approval.
 assert.equal(target.publication,'released');
 const record=evaluation.records.find(r=>r.starId===target.candidateId);
 assert.deepEqual(record.reasons,[]);assert.equal(record.contentDigest.slice(0,12),'77393c5e4373');
 const ledger=JSON.parse(inputs.aiLedger).entries.find(e=>e.starId===target.candidateId);
 assert.deepEqual(ledger.aiVerification.map(d=>[d.decision,d.profileId,d.reviewedDigest.slice(0,12)]),
  [['rejected','claude-opus-editorial','231e8db46fc2'],['approved','claude-opus-editorial','ffd4ac612b20'],['approved','claude-opus-editorial','77393c5e4373']]);
 assert.deepEqual(artifact.candidates.filter(c=>c.publication==='released').map(c=>c.candidateId),[...V3_COMMITTED_RELEASED]);
});
