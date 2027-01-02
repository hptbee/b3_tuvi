import test from 'node:test';
import assert from 'node:assert/strict';
import {readRepo,validatePhase13Packet} from './phase13-packet-validator.mjs';
export function registerPhase13PacketTests(packet,filenames,count){
 const first='docs/knowledge/research/'+packet+'/'+filenames[0];
 const unit=JSON.parse(readRepo(first)).units[0];
 const token='v3u-'+Buffer.from(unit.unitId,'utf8').toString('base64url');
 test('exact source packet records are canonical WITHHELD only',()=>{
  assert.deepEqual(validatePhase13Packet(packet),{
   packet,units:count,source:packet.includes('supporting')?'J1':'J2',publication:'WITHHELD',releasePermission:'NONE'
  });
 });
 test('raw packet mutation, resolved rights and wrong packet scope fail closed',()=>{
  for(const file of filenames){
   const relative='docs/knowledge/research/'+packet+'/'+file;
   assert.throws(()=>validatePhase13Packet(packet,p=>p===relative?readRepo(p)+' ':readRepo(p)));
   assert.throws(()=>validatePhase13Packet(packet,p=>{
    if(p!==relative)return readRepo(p);
    const j=JSON.parse(readRepo(p));j.units[0].status.rights='CLEARED';return JSON.stringify(j);
   }));
  }
  assert.throws(()=>validatePhase13Packet(packet+'-wrong'),/PHASE13_RESEARCH_PACKET_SCOPE/);
 });
 test('a forged approval or non-WITHHELD artifact cannot be treated as draft verification',()=>{
  const ledger='docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json';
  const artifact='backend/src/knowledge/v3Release/v3-release.v1.json';
  assert.throws(()=>validatePhase13Packet(packet,p=>{
   const raw=readRepo(p);
   if(p!==ledger)return raw;
   const j=JSON.parse(raw);j.entries.find(e=>e.starId===token).aiVerification=[{decision:'approved'}];
   return JSON.stringify(j);
  }));
  assert.throws(()=>validatePhase13Packet(packet,p=>{
   const raw=readRepo(p);
   if(p!==artifact)return raw;
   const j=JSON.parse(raw);j.candidates.find(e=>e.candidateId===token).publication='released';return JSON.stringify(j);
  }));
 });
}
