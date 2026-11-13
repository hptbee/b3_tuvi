// Offline proposed-successor binding only. This grants no runtime or publication authority.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {reviewedDigest} from '../../../../backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js';
const root=fileURLToPath(new URL('../../../../',import.meta.url)),here=new URL('./',import.meta.url);
export const packet=()=>JSON.parse(fs.readFileSync(new URL('phu-the-d2-successor.proposed.json',here),'utf8'));
const sha=x=>createHash('sha256').update(x).digest('hex');
const historical=(rev,p)=>execFileSync('git',['show',`${rev}:${p}`],{cwd:root});
export const provenance=()=>JSON.parse(fs.readFileSync(new URL('provenance.json',here),'utf8'));
export function verify(p=packet(),m=provenance()){
 assert.equal(m.schema,'b3.phu-the-d2-successor-provenance/1');
 assert.equal(m.scope,'RESEARCH_ONLY');assert.equal(m.method,'NONE');assert.equal(m.releaseAuthority,'NONE');
 const prefix='docs/knowledge/research/v3-p2-phu-the-units-d2/';
 assert.deepEqual(m.files.map(r=>r.path),['phu-the-units-d2.json','units.src.mjs','tools/search-witnesses.mjs'].map(p=>prefix+p));
 assert.equal(new Set(m.files.map(r=>r.path)).size,3);
 assert.deepEqual(m.allowedChangedFields,['exclusion','conventions','alternatives','nodes','exclusionArms']);
 assert.equal(m.source.path,'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt');assert.equal(m.source.line,592);
 assert.equal(m.predecessorCommit,'5bd73fd9deff2c33ec8e1e59680786f94ed4c44d');
 assert.equal(m.proposalCommit,'83ff3b1d648b9961e762f1e0491f78afe72c2bab');
 assert.equal(m.registration,'NOT_REGISTERED');assert.equal(m.publication,'WITHHELD');
 assert.equal(p.schema,'b3.p2-palace-units/1');assert.equal(p.scope,'RESEARCH_ONLY');assert.equal(p.method,'NONE');assert.equal(p.releaseAuthority,'NONE');
 for(const r of m.files){assert.equal(sha(historical(m.predecessorCommit,r.path)),r.sha256);assert.equal(sha(fs.readFileSync(root+r.path)),r.sha256,'frozen current bytes');assert.equal(sha(historical(m.proposalCommit,r.path)),r.proposedSha256);}
 const base=JSON.parse(historical(m.predecessorCommit,m.files[0].path)),proposal=JSON.parse(historical(m.proposalCommit,m.files[0].path));
 assert.equal(p.units.length,1);const u=p.units[0],old=base.units[0];
 assert.equal(u.unitId,'P2:thien_dong:phu_the:1');
 assert.deepEqual(u.supersedes,{unitDigest:reviewedDigest(old)});
 const expected=structuredClone(proposal.units[0]);expected.supersedes={unitDigest:reviewedDigest(old)};
 assert.deepEqual(u,expected,'exact proposed correction capture');assert.equal(reviewedDigest(u),m.successorUnitDigest);
 const changed=['exclusion','conventions','alternatives','nodes','exclusionArms'];
 assert.deepEqual(Object.keys(u).sort(),[...Object.keys(old),'supersedes'].sort());
 for(const k of Object.keys(old))if(!changed.includes(k))assert.deepEqual(u[k],old[k],`unchanged ${k}`);
 for(const k of Object.keys(base))if(!['units','about'].includes(k))assert.deepEqual(p[k],base[k],`packet unchanged ${k}`);
 assert.deepEqual(Object.keys(p).sort(),Object.keys(base).sort());
 const text=fs.readFileSync(root+m.source.path,'utf8').replaceAll('\r\n','\n');assert.equal(sha(text),m.source.lfSha256);assert.equal(text.split('\n')[591],m.source.original);
 assert(m.source.original.includes('加羊陀火鈴空劫深忌'));
 const added=u.exclusion.items.at(-1).items.at(-1);
 assert.deepEqual(added,{op:'and',items:[{op:'star_present',target:'phu_the',starId:'van_xuong'},{op:'or',items:['kinh_duong','da_la','hoa_tinh','linh_tinh','dia_khong','dia_kiep'].map(starId=>({op:'star_present',target:'phu_the',starId}))},{op:'unresolved',operand:'formation'}]});
 assert.deepEqual({...u.exclusion,items:[u.exclusion.items[0],{...u.exclusion.items[1],items:u.exclusion.items[1].items.slice(0,-1)}]},old.exclusion,'only one new exclusion arm');
 return {unitId:u.unitId,predecessorDigest:reviewedDigest(old),successorDigest:reviewedDigest(u),registration:'NOT_REGISTERED',scope:'RESEARCH_ONLY'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(verify()));
