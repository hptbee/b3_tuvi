import test from 'node:test';
import assert from 'node:assert/strict';
import {verify,packet,provenance} from './verify.mjs';
test('forward-only successor preserves frozen predecessor and exact source correction',()=>assert.equal(verify().registration,'NOT_REGISTERED'));
test('source, successor identity, condition, witness and authority mutations are rejected',()=>{
 const mutations=[p=>p.releaseAuthority='GRANTED',p=>p.publication='RELEASED',p=>p.units[0].unitId='P2:thien_dong:phu_the:2',p=>p.units[0].supersedes.unitDigest='0'.repeat(64),p=>p.units[0].condition={op:'true'},p=>p.units[0].witnesses=[],p=>p.units[0].exclusion.items[1].items.at(-1).items[2]={op:'star_present',starId:'van_xuong',target:'phu_the'},p=>p.units[0].exclusion.items[1].items.at(-1).items[1].items.pop()];
 for(const mutate of mutations){const p=packet();mutate(p);assert.throws(()=>verify(p));}
});

test('all three frozen predecessor files and provenance authority fields are mandatory',()=>{
 for(const mutate of [m=>m.files.pop(),m=>m.files=[m.files[0]],m=>m.files[1]=m.files[0],m=>m.files.reverse(),m=>m.files[2].path='README.md',m=>m.scope='RELEASE',m=>m.method='ADOPTED',m=>m.releaseAuthority='GRANTED',m=>m.registration='REGISTERED',m=>m.publication='RELEASED',m=>m.allowedChangedFields.push('condition'),m=>m.source.line=593]){const m=provenance();mutate(m);assert.throws(()=>verify(packet(),m));}
});
