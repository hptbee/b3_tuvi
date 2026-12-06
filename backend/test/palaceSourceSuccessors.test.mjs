// General same-ID palace source successor mechanism (palaceSuccessors.js, sameIdSuccessors.js, v3Inputs V3_PALACE_SOURCE_SUCCESSORS,
// buildV3Release palaceSourceSuccessorProblem) and its first registration, the Phu Thê d2 successor of P2:thien_dong:phu_the:1.
// Negative tests use SYNTHETIC in-memory variants of the committed registrations (or a temporary copy of pinned files); nothing in the
// repository is written. No review, approval or release is created.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {reviewedDigest} from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import {compileP2Placement} from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import {loadPalaceSources} from '../src/knowledge/semantics/interpretationV3/p2Palaces.js';
import {applyPalaceUnitSuccessors,loadPalaceSuccessorPackets,checkPalaceSuccessorRegistration,palaceSuccessorPins,palaceSuccessorStatusOk,palaceSuccessorFamily,PALACE_BASE_PINS_PATH} from '../src/knowledge/semantics/interpretationV3/palaceSuccessors.js';
import {applySameIdSuccessors} from '../src/knowledge/semantics/interpretationV3/sameIdSuccessors.js';
import {applyQuanLocUnitSuccessors,quanLocR2Pins} from '../src/knowledge/semantics/interpretationV3/quanLocSuccessors.js';
import {loadQuanLocSources,loadQuanLocR2Packets} from '../src/knowledge/semantics/interpretationV3/p2QuanLoc.js';
import {applyPalaceSourceSuccessors,derivePhuTheD2Records,V3_PALACE_SOURCE_SUCCESSORS,V3_PHU_THE_D2_REGISTRATION,V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS} from '../src/knowledge/v3Release/v3Inputs.js';
import {V3_COMMITTED_RELEASED_DIGESTS} from './fixtures/v3CommittedRelease.mjs';
import {readV3Inputs,readV3Text,V3_LIBRARY,palaceSourceSuccessorProblem} from '../scripts/buildV3Release.mjs';
import {appendOnlyProblem,releasedBaseProblem,buildPalaceSuccessorRegistration} from '../scripts/registerPalaceSuccessors.mjs';
import {tokenOf} from '../src/knowledge/v3Release/v3Content.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const lf=p=>fs.readFileSync(path.join(root,p),'utf8').replaceAll('\r\n','\n');
const read=p=>readV3Text(root,p);
const clone=x=>structuredClone(x);
const UNIT='P2:thien_dong:phu_the:1',TOKEN=tokenOf(UNIT);
const BASE_UNIT='a9ffd5914545b194080b3db308318beb94292d7c8733a7accf1adc2c8ce93ad9',NEXT_UNIT='66eb3b99b1034395748e6d80d5df8765d09238e4063c3780aaa25c1ef23c0867';
const BASE_RECORD='145e7882e1c27c756d53176b8ddf2dd64db99f67fadc1871de56b505711b2f82',NEXT_RECORD='a30ebd31769d32e4144344f38a747a5e68fbb467f17c30017f9c7aa3e0a05548';
const BASE_PACKET='docs/knowledge/research/v3-p2-phu-the-units-d2/phu-the-units-d2.json';
// `allPins` is the committed registry; `pins` is its first family (the Phu Thê d2 successor), the family these tests exercise. Later
// families (the batch-E r2 successors) are checked by the first test and by the append-only and governance tests.
const basePins=JSON.parse(lf(PALACE_BASE_PINS_PATH)),allPins=palaceSuccessorPins(),pins={...allPins,families:[allPins.families[0]]};
const BATCH_E_R2={noboce2:['P2:vu_khuc:no_boc:1','P2:thien_dong:no_boc:2','P2:thien_dong:no_boc:3'],dientrache2:['P2:vu_khuc:dien_trach:3'],huynhdee2:['P2:liem_trinh:huynh_de:3'],huynhdebr1r3:['P2:thien_co:huynh_de:1'],noboce3:['P2:thien_dong:no_boc:2'],nobocnodr2:['P2:liem_trinh:no_boc:1'],taibachnodr2:['P2:thien_luong:tai_bach:1']};
const base=loadPalaceSources(root),successors=loadPalaceSuccessorPackets(root,basePins);
/** A synthetic successor registration whose packet/unit digests are recomputed after `edit(unit)` (so only the rule under test fails). */
function variant(edit){
 const packet=clone(successors[0]);edit(packet.units[0]);
 const reg=clone(pins);reg.families[0].units={[packet.units[0].unitId]:reviewedDigest(packet.units[0])};reg.families[0].packet=reviewedDigest(packet);
 return {packet,reg};
}

test('the committed registration supersedes exactly the frozen base unit, by digest, under the same id',()=>{
 assert.deepEqual(allPins.families.map(f=>[f.id,Object.keys(f.units)]),[['phuthed2r2',[UNIT]],...Object.entries(BATCH_E_R2)]);
 assert.equal(pins.families[0].units[UNIT],NEXT_UNIT);
 assert.deepEqual(pins.families[0].supersedes[UNIT],{familyId:'phuthed2',packetRef:BASE_PACKET,packetFileSha256:'2a06cc2631e10e6cd5c34332e10a0dedaf61bf0b12347a24b71368b8f50b06bf',unitDigest:BASE_UNIT});
 assert.equal(basePins.families.find(f=>f.id==='phuthed2').units[UNIT],BASE_UNIT,'the frozen base registration is unchanged');
 assert.equal(sha(lf(BASE_PACKET)),'2a06cc2631e10e6cd5c34332e10a0dedaf61bf0b12347a24b71368b8f50b06bf','the frozen base packet is byte-identical');
 assert.equal(JSON.stringify(buildPalaceSuccessorRegistration(),null,2)+'\n',lf('backend/src/knowledge/semantics/interpretationV3/palace-successor-pins.v1.json'),'registration is current');
 const effective=applyPalaceUnitSuccessors(base.packets,successors,basePins);
 const units=effective.flatMap(p=>p.units),u=units.find(x=>x.unitId===UNIT);
 assert.equal(reviewedDigest(u),NEXT_UNIT);assert.deepEqual(u.supersedes,{unitDigest:BASE_UNIT},'the successor records the superseded original');
 assert.equal(units.length,base.packets.flatMap(p=>p.units).length,'in place: no unit added or dropped');
 assert.equal(reviewedDigest(base.packets.flatMap(p=>p.units).find(x=>x.unitId===UNIT)),BASE_UNIT,'the frozen base packet object is not mutated');
});

test('the compiler resolves base and successor bytes to their own registrations (id AND digest); an unpinned successor is refused',()=>{
 const raw=base.packets.flatMap(p=>p.units).find(x=>x.unitId===UNIT),next=successors[0].units[0];
 const a=compileP2Placement({...base.context,raw}),b=compileP2Placement({...base.context,raw:next});
 assert.ok(a.valid&&b.valid&&a.wave===5&&b.wave===5);
 assert.equal(a.unit.provenance.unitDigest,BASE_UNIT);assert.equal(b.unit.provenance.unitDigest,NEXT_UNIT);
 assert.deepEqual(b.pendingDecisions,['MDC-P2SETS/1#P2-SISHA']);
 assert.equal(b.unit.statement.editorialRefs[0],'v3-p2-phu-the-units-d2-r2');
 assert.equal(palaceSuccessorFamily(UNIT,BASE_UNIT),null);
 const unpinned=clone(next);unpinned.notes=[...(unpinned.notes??[]),'SYNTHETIC unpinned edit'];
 assert.deepEqual(compileP2Placement({...base.context,raw:unpinned}).errors.map(e=>e.code),['P2_REGISTRY_MISMATCH']);
 // An unpinned successor packet (digest not in the registration) is refused by the substitution too.
 const packet=clone(successors[0]);packet.units[0]=unpinned;
 assert.throws(()=>applyPalaceUnitSuccessors(base.packets,[packet],basePins,pins),/PALACE_SUCCESSOR_PACKET_MISMATCH/);
 const reg=clone(pins);reg.families[0].packet=reviewedDigest(packet);
 assert.throws(()=>applyPalaceUnitSuccessors(base.packets,[packet],basePins,reg),/PALACE_SUCCESSOR_SUPERSEDES_BASE/);
});

test('a frozen-file edit is refused: base packet bytes, base digest or an unpinned base packet',()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'b3-palace-successor-'));
 try{
  for(const p of Object.keys(pins.files)){fs.mkdirSync(path.dirname(path.join(tmp,p)),{recursive:true});fs.writeFileSync(path.join(tmp,p),lf(p));}
  assert.equal(loadPalaceSuccessorPackets(tmp,basePins).length,allPins.families.length);
  fs.writeFileSync(path.join(tmp,BASE_PACKET),lf(BASE_PACKET).replace('"READY_PENDING_DECISION"','"READY_PENDING_DECISION" '));
  assert.throws(()=>loadPalaceSuccessorPackets(tmp,basePins),/PALACE_SUCCESSOR_FILE_HASH_MISMATCH/);
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
 const moved=clone(basePins);moved.families.find(f=>f.id==='phuthed2').units[UNIT]='0'.repeat(64);
 assert.throws(()=>checkPalaceSuccessorRegistration(pins,moved),/PALACE_SUCCESSOR_BASE_MISMATCH/);
 assert.throws(()=>applyPalaceUnitSuccessors(base.packets,successors,moved),/PALACE_SUCCESSOR_BASE_MISMATCH/);
 const unpinned=clone(pins);delete unpinned.files[BASE_PACKET];
 assert.throws(()=>checkPalaceSuccessorRegistration(unpinned,basePins),/PALACE_SUCCESSOR_FROZEN_BASE_UNPINNED/);
 const tampered=clone(base.packets);tampered.find(p=>p.units.some(u=>u.unitId===UNIT)).units.find(u=>u.unitId===UNIT).notes=['SYNTHETIC'];
 assert.throws(()=>applyPalaceUnitSuccessors(tampered,successors,basePins),/PALACE_SUCCESSOR_SUPERSEDES_BASE/);
});

test('encode status: READY_PENDING_DECISION only on P2-reachable keys; the D1 key, unknown keys and bad blockers are refused',()=>{
 assert.equal(palaceSuccessorStatusOk(successors[0].units[0]),true);
 for(const blockers of [['MDC-D1-D6/1#D1'],['MDC-P2SETS/1#P2-SISHA','MDC-D1-D6/1#D1'],[],['MDC-P2SETS/1#P2-SISHA','MDC-P2SETS/1#P2-SISHA'],['MDC-P2SETS/1#P2-UNKNOWN']]){
  const {packet,reg}=variant(u=>{u.blockers=blockers;});
  assert.equal(palaceSuccessorStatusOk(packet.units[0]),false,JSON.stringify(blockers));
  assert.throws(()=>applyPalaceUnitSuccessors(base.packets,[packet],basePins,reg),/PALACE_SUCCESSOR_INVALID_ANCHOR/,JSON.stringify(blockers));
 }
 const ready=variant(u=>{u.encodeStatus='READY';});assert.throws(()=>applyPalaceUnitSuccessors(base.packets,[ready.packet],basePins,ready.reg),/PALACE_SUCCESSOR_INVALID_ANCHOR/,'READY with blockers');
 const blocked=variant(u=>{u.encodeStatus='BLOCKED_RESEARCH';});assert.throws(()=>applyPalaceUnitSuccessors(base.packets,[blocked.packet],basePins,blocked.reg),/PALACE_SUCCESSOR_INVALID_ANCHOR/);
 const moved=variant(u=>{u.palace='huynh_de';});assert.throws(()=>applyPalaceUnitSuccessors(base.packets,[moved.packet],basePins,moved.reg),/PALACE_SUCCESSOR_INVALID_ANCHOR/,'another palace');
});

test('a duplicate successor is refused (registration, substitution core and release registry)',()=>{
 const twice=clone(pins);twice.families.push({...clone(pins.families[0]),id:'phuthed2r3'});
 assert.throws(()=>checkPalaceSuccessorRegistration(twice,basePins),/PALACE_SUCCESSOR_DUPLICATE_SUCCESSOR/);
 const sameId=clone(pins);sameId.families.push(clone(pins.families[0]));
 assert.throws(()=>checkPalaceSuccessorRegistration(sameId,basePins),/PALACE_SUCCESSOR_DUPLICATE_FAMILY/);
 // The pure core refuses two successors of one id even without the registration check.
 const two={...clone(successors[0]),units:[successors[0].units[0],successors[0].units[0]]},reg=clone(pins);reg.families[0].packet=reviewedDigest(two);
 reg.families[0].units={[UNIT]:NEXT_UNIT,'P2:synthetic:x:1':'0'.repeat(64)};
 assert.throws(()=>applySameIdSuccessors(base.packets,[two],basePins,reg,{code:'X',anchorOk:()=>true,blocked:()=>[]}),/X_DUPLICATE_SUCCESSOR/);
 const baseRecords=derivePhuTheD2Records(read);
 assert.throws(()=>applyPalaceSourceSuccessors(read,baseRecords,[V3_PALACE_SOURCE_SUCCESSORS[0],V3_PALACE_SOURCE_SUCCESSORS[0]]),/V3_SOURCE_SUCCESSOR_DUPLICATE/);
 assert.throws(()=>applyPalaceSourceSuccessors(read,baseRecords,[{...V3_PALACE_SOURCE_SUCCESSORS[0],unitId:V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS[0].unitId}]),/V3_SOURCE_SUCCESSOR_DUPLICATE/,'the Quan Lộc successor id keeps its own path');
});

test('the registry is append-only and a new successor of a released unit is refused at registration',()=>{
 assert.equal(appendOnlyProblem(pins,pins),null);
 assert.equal(appendOnlyProblem(pins,{...pins,families:[...pins.families,{id:'next',units:{}}]}),null,'appending is allowed');
 assert.equal(appendOnlyProblem(pins,{...pins,families:[]}),'PALACE_SUCCESSOR_REGISTRY_NOT_APPEND_ONLY','removal');
 const edited=clone(pins);edited.families[0].units[UNIT]='0'.repeat(64);
 assert.equal(appendOnlyProblem(pins,edited),'PALACE_SUCCESSOR_REGISTRY_NOT_APPEND_ONLY','rewrite');
 assert.equal(releasedBaseProblem({families:[]},pins,new Set()),null);
 assert.equal(releasedBaseProblem({families:[]},pins,new Set([TOKEN])),'PALACE_SUCCESSOR_OF_RELEASED_UNIT');
 assert.equal(releasedBaseProblem(pins,pins,new Set([TOKEN])),null,'an already-registered family is not re-judged once its own successor is released');
 // The committed artifact now releases P2:thien_dong:phu_the:1 (its REVISIONS-20 successor text was approved): registering it afresh is refused,
 // while the already-committed registry is not re-judged.
 assert.equal(releasedBaseProblem({families:[]},pins),'PALACE_SUCCESSOR_OF_RELEASED_UNIT','a fresh successor of the now-released unit is refused');
 assert.equal(releasedBaseProblem(pins,pins),null,'the committed registry is not re-judged');
});

test('governance: a successor of a released or once-approved record is refused by the build (ledger gate)',()=>{
 const pin=V3_PALACE_SOURCE_SUCCESSORS[0],X='e'.repeat(64);
 const ledgerOf=decisions=>({value:new Map([[TOKEN,{aiVerification:decisions}]])});
 const rejected={...pin.baseDecisions[0],profileId:'claude-opus-editorial'};
 const ok=(decisions,msg,regs=[pin],chain)=>assert.equal(palaceSourceSuccessorProblem(ledgerOf(decisions),regs,chain),null,msg);
 const no=(decisions,code,msg,regs=[pin],chain)=>assert.equal(palaceSourceSuccessorProblem(ledgerOf(decisions),regs,chain),code,msg);
 ok([rejected],'exactly the declared history');
 ok([rejected,{decision:'approved',reviewedDigest:NEXT_RECORD}],'a later approval of the successor itself');
 ok([rejected,{decision:'rejected',reviewedDigest:NEXT_RECORD},{decision:'approved',reviewedDigest:X}],'an approval of a text revision of the successor',[pin],new Map([[TOKEN,new Set([NEXT_RECORD,X])]]));
 no([rejected,{decision:'approved',reviewedDigest:BASE_RECORD}],'V3_SOURCE_SUCCESSOR_BASE_APPROVED','approval of the base');
 no([{decision:'approved',reviewedDigest:BASE_RECORD}],'V3_SOURCE_SUCCESSOR_BASE_APPROVED','approved base only');
 // Review bypass 1: an approval of another (earlier) digest before the declared rejection.
 no([{decision:'approved',reviewedDigest:X},rejected],'V3_SOURCE_SUCCESSOR_BASE_APPROVED','[approved@X, rejected@base] with declaration [rejected@base]');
 // Review bypass 2: an approval of another digest with an empty declaration.
 no([{decision:'approved',reviewedDigest:X}],'V3_SOURCE_SUCCESSOR_BASE_APPROVED','[approved@X] with baseDecisions []',[{...pin,baseDecisions:[]}]);
 no([{decision:'rejected',reviewedDigest:X}],'V3_SOURCE_SUCCESSOR_BASE_HISTORY','a non-declared rejection of another digest',[{...pin,baseDecisions:[]}]);
 no([],'V3_SOURCE_SUCCESSOR_BASE_HISTORY','the declared history must be in the ledger');
 no([rejected],'V3_SOURCE_SUCCESSOR_BASE_HISTORY','an undeclared base decision',[{...pin,baseDecisions:[]}]);
 no([{...rejected,reportSha256:'0'.repeat(64)}],'V3_SOURCE_SUCCESSOR_BASE_HISTORY','the declared report sha256 must match');
 no([rejected,{decision:'rejected',reviewedDigest:BASE_RECORD}],'V3_SOURCE_SUCCESSOR_BASE_HISTORY','a later decision bound to the base');
 no([rejected,{decision:'rejected',reviewedDigest:X}],'V3_SOURCE_SUCCESSOR_BASE_HISTORY','a later decision bound to a non-successor digest');
 no([{...rejected,decision:'approved'}],'V3_SOURCE_SUCCESSOR_BASE_APPROVED','an approved base can never be declared',[{...pin,baseDecisions:[{...pin.baseDecisions[0],decision:'approved'}]}]);
 no([rejected],'V3_SOURCE_SUCCESSOR_BASE_APPROVED','a malformed declaration',[{...pin,baseDecisions:[{decision:'rejected',reviewedDigest:BASE_RECORD}]}]);
 assert.equal(palaceSourceSuccessorProblem({reason:'X'}),'V3_SOURCE_SUCCESSOR_LEDGER_UNREADABLE');
 // End to end: a declaration that does not match the committed ledger withholds the whole V3 library (fail closed).
 const refused=readV3Inputs(V3_LIBRARY,root,{sourceSuccessors:[{...pin,baseDecisions:[]}]});
 assert.equal(refused.revisionProblem,'V3_SOURCE_SUCCESSOR_BASE_HISTORY');assert.equal(refused.packet,'{}');
});

test('append-only: the committed successor registry extends the registry at the merge base with the parent branch',t=>{
 const git=(...a)=>{const r=spawnSync('git',['-c','core.longpaths=true',...a],{cwd:root,encoding:'utf8'});return r.status===0?r.stdout:null;};
 const parent=['origin/feature/chinhtinh-remaining','origin/main'].find(b=>git('rev-parse','--verify','-q',b)!==null);
 const base=parent&&git('merge-base','HEAD',parent)?.trim();
 if(!base){t.skip('no git history or parent branch available (tarball or shallow checkout)');return;}
 const at=git('show',`${base}:backend/src/knowledge/semantics/interpretationV3/palace-successor-pins.v1.json`);
 assert.equal(appendOnlyProblem(at===null?null:JSON.parse(at),allPins),null,`registry at ${base} must be a prefix of the committed one`);
});

test('release: the successor record replaces the frozen base record in place and, once its own digest is approved, is released citing AUTHORITY_V2',()=>{
 const inputs=readV3Inputs(V3_LIBRARY,root);assert.equal(inputs.revisionProblem,null);
 const r=JSON.parse(inputs.packet).records.find(x=>x.starId===TOKEN);
 // The registered successor digest was rejected and then revised in text only (REVISIONS-20): the effective record chains to it.
 assert.equal(r.contentDigest,'4005f715361b7a73d6a873e841cb90d8fbdfe09aa7deedb270294dde749faece');assert.equal(r.definition.unitId,UNIT);
 assert.equal(r.editorialDefinition.revision.baseDigest,NEXT_RECORD);
 assert.deepEqual([...inputs.supersededByRecord.get(TOKEN)],[NEXT_RECORD],'only the successor digest is superseded, never the base');
 const ledger=JSON.parse(lf('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json')).entries.find(e=>e.starId===TOKEN);
 // Base rejected, successor rejected, then the REVISIONS-20 text of the successor approved: no decision ever approves the base.
 assert.deepEqual(ledger.aiVerification.map(d=>[d.decision,d.reviewedDigest]),[['rejected',BASE_RECORD],['rejected',NEXT_RECORD],['approved',r.contentDigest]]);
 assert.ok(!ledger.aiVerification.some(d=>d.decision==='approved'&&d.reviewedDigest===BASE_RECORD));
 assert.equal(palaceSourceSuccessorProblem({value:new Map([[TOKEN,ledger]])},[V3_PALACE_SOURCE_SUCCESSORS[0]],new Map([[TOKEN,new Set([NEXT_RECORD,r.contentDigest])]])),null);
 assert.deepEqual(r.definition.lineage.unit.supersedes,{unitDigest:BASE_UNIT},'the record names the superseded original');
 assert.deepEqual(r.editorialDefinition.servedUnder,{decisions:['MDC-P2SETS/1#P2-SISHA'],adoptionRecordSha256s:['557dbe290c9ce05522a3e74734a9f13e774afbba904be3db0a6f991c67db0e67']});
 const cited=r.definition.lineage.sourceRefs.find(s=>s.id==='DECISION-RECORD:P2-SETS');
 assert.equal(cited.path,'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json');
 assert.ok(!JSON.stringify(r.editorialDefinition.servedUnder).includes('MDC-D1-D6'),'no D1 key');
 assert.ok(JSON.stringify(r.definition.exclusion).includes('"dia_khong"'),'the J2:592 Không/Kiếp limb is in the definition');
 // The frozen base cohort is still derived and verified at its pinned digest.
 assert.equal(derivePhuTheD2Records(read)[0].contentDigest,BASE_RECORD);
 assert.equal(sha(lf(V3_PHU_THE_D2_REGISTRATION.cohort)),V3_PHU_THE_D2_REGISTRATION.cohortSha256);
 // The trine-disclosure lint exempts it: the zone is named and evaluated (tam_phuong_tu_chinh over each 四殺 member).
 const zone=JSON.stringify(r.definition.exclusion).match(/"op":"tam_phuong_tu_chinh","target":"phu_the","starIds":\["(kinh_duong|da_la|hoa_tinh|linh_tinh)"\]/g)??[];
 assert.equal(zone.length,4);
});

test('release: a wrong base digest, a changed cohort file or a successor not in the encoding registry is refused',()=>{
 const pin=V3_PALACE_SOURCE_SUCCESSORS[0],baseRecords=derivePhuTheD2Records(read);
 assert.equal(applyPalaceSourceSuccessors(read,baseRecords,[pin])[0].contentDigest,NEXT_RECORD);
 assert.throws(()=>applyPalaceSourceSuccessors(read,baseRecords,[{...pin,baseDigest:'0'.repeat(64)}]),/V3_SOURCE_SUCCESSOR_IDENTITY/);
 assert.throws(()=>applyPalaceSourceSuccessors(read,baseRecords,[{...pin,contentDigest:'0'.repeat(64)}]),/V3_SOURCE_SUCCESSOR_IDENTITY/);
 assert.throws(()=>applyPalaceSourceSuccessors(p=>p===pin.cohort?read(p)+' ':read(p),baseRecords),/V3_SOURCE_SUCCESSOR_COHORT_PIN/);
 assert.throws(()=>applyPalaceSourceSuccessors(read,baseRecords,[{...pin,baseUnitDigest:'0'.repeat(64)}]),/V3_SOURCE_SUCCESSOR_UNIT_IDENTITY/);
 const emptyRegistry=p=>p===pin.cohort||!p.endsWith('palace-successor-pins.v1.json')?read(p):JSON.stringify({...pins,families:[]});
 assert.throws(()=>applyPalaceSourceSuccessors(emptyRegistry,baseRecords),/V3_SOURCE_SUCCESSOR_UNIT_IDENTITY/);
 assert.throws(()=>applyPalaceSourceSuccessors(read,[]),/V3_SOURCE_SUCCESSOR_IDENTITY/,'no base record');
});

test('Quan Lộc: the r2 successor goes through the same core with its historical codes and results',()=>{
 const qBase=loadQuanLocSources(root),r2=loadQuanLocR2Packets(root),qPins=JSON.parse(lf('backend/src/knowledge/semantics/interpretationV3/quan-loc-registry-pins.v1.json'));
 const effective=applyQuanLocUnitSuccessors(qBase.packets,r2,qPins),u=effective.flatMap(p=>p.units).find(x=>x.unitId==='P2:that_sat:quan_loc:2');
 assert.equal(reviewedDigest(u),quanLocR2Pins().families[0].units['P2:that_sat:quan_loc:2']);
 assert.throws(()=>applyQuanLocUnitSuccessors(qBase.packets,[],qPins),/QUAN_LOC_R2_FAMILY_SCOPE/);
 const palaceMoved=clone(r2);palaceMoved[0].units[0].palace='phu_the';
 assert.throws(()=>applyQuanLocUnitSuccessors(qBase.packets,palaceMoved,qPins),/QUAN_LOC_R2_PACKET_MISMATCH/);
 const inputs=readV3Inputs(V3_LIBRARY,root),q=JSON.parse(inputs.packet).records.find(x=>x.definition.unitId==='P2:that_sat:quan_loc:2');
 assert.equal(q.contentDigest,V3_COMMITTED_RELEASED_DIGESTS[tokenOf('P2:that_sat:quan_loc:2')]);
});

test('builder-only gateRevisions: a pre-revision read stays refused by the production path and every bypass case is still refused with the option',async()=>{
 const {readRevisions}=await import('../scripts/buildStarRelease.mjs');
 const {revisionFileNumber}=await import('../src/knowledge/stars/recordRevisions.js');
 const all=readRevisions(V3_LIBRARY,root),pin=V3_PALACE_SOURCE_SUCCESSORS[0];
 const earlier=Object.fromEntries(Object.entries(all).filter(([k])=>revisionFileNumber(k.split('/').pop())<20));
 assert.ok(Object.keys(earlier).length<Object.keys(all).length,'the committed set holds revision files numbered 20 or above');
 // The production reader (no option) derives the chain from the applied revisions only: the truncated read is refused by the strict gate.
 const strict=readV3Inputs(V3_LIBRARY,root,{revisions:earlier});
 assert.equal(strict.revisionProblem,'V3_SOURCE_SUCCESSOR_BASE_APPROVED');assert.equal(strict.packet,'{}');
 // The builder option evaluates the unchanged gate against the chain of the full committed set and leaves the packet read untouched.
 const built=readV3Inputs(V3_LIBRARY,root,{revisions:earlier,gateRevisions:all});
 assert.equal(built.revisionProblem,null);assert.notEqual(built.packet,'{}');
 // The option does not relax any other rule: a declaration that does not match the committed ledger is still refused with the option set.
 const wrongHistory=readV3Inputs(V3_LIBRARY,root,{revisions:earlier,gateRevisions:all,sourceSuccessors:[{...pin,baseDecisions:[]}]});
 assert.equal(wrongHistory.revisionProblem,'V3_SOURCE_SUCCESSOR_BASE_HISTORY');assert.equal(wrongHistory.packet,'{}');
 // An approval of the base digest is refused whatever chain is supplied (the chain only ever adds successor digests).
 const ledger={value:new Map([[TOKEN,{aiVerification:[{...pin.baseDecisions[0]},{decision:'approved',reviewedDigest:BASE_RECORD}]}]])};
 assert.equal(palaceSourceSuccessorProblem(ledger,[pin],new Map([[TOKEN,new Set([NEXT_RECORD])]])),'V3_SOURCE_SUCCESSOR_BASE_APPROVED');
});
