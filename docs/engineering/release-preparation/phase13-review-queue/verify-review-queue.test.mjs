import assert from 'node:assert/strict';
import { test } from 'node:test';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const verifier=path.join(here,'verify-review-queue.mjs');
const manifest='review-queue.metadata.v1.json';
const sha=b=>createHash('sha256').update(b).digest('hex');
const run=extra=>spawnSync(process.execPath,[verifier,...extra],{encoding:'utf8',maxBuffer:4*1024*1024});
function mutate(t,mod){
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'b3-phase13-r55-'));
 t.after(()=>fs.rmSync(temp,{force:true,recursive:true}));
 const m=JSON.parse(fs.readFileSync(path.join(here,manifest)));
 for(const shard of Object.values(m.rowShards))fs.copyFileSync(path.join(here,shard.fileName),path.join(temp,shard.fileName));
 mod(m,temp);
 const file=path.join(temp,manifest);fs.writeFileSync(file,JSON.stringify(m));return file;
}
function editShard(m,temp,key,fn){
 const s=m.rowShards[key],p=path.join(temp,s.fileName);
 const rows=JSON.parse(fs.readFileSync(p));fn(rows);const b=Buffer.from(JSON.stringify(rows));fs.writeFileSync(p,b);s.sha256=sha(b);
}
test('actual checkpoint metadata validates without pretending to verify omitted candidate and private packets',()=>{
 const r=run([]);assert.equal(r.status,0,r.stderr);const info=JSON.parse(r.stdout);
 assert.equal(info.result,'METADATA_VALID');assert.equal(info.uniqueQueueIds,352);assert.equal(info.candidatePacket,'NOT_RUN_NO_PATH');assert.equal(info.privatePackets,'NOT_RUN_NO_PATH');assert.equal(info.newReleases,0);
});
test('altered shard bytes fail even with parseable JSON',t=>{
 const file=mutate(t,(m,dir)=>fs.appendFileSync(path.join(dir,m.rowShards.R25.fileName),'\n'));
 const r=run(['--manifest',file]);assert.equal(r.status,1);assert.match(r.stderr,/AssertionError.*R25/s);
});
test('duplicate identity fails even when row shard hash is recomputed',t=>{
 const file=mutate(t,(m,dir)=>editShard(m,dir,'R25',rows=>{rows[1]=rows[0];}));
 const r=run(['--manifest',file]);assert.equal(r.status,1);assert.match(r.stderr,/351 !== 352|351 !== 352/s);
});
test('new approval in existing private-draft target fails even with a valid shard hash',t=>{
 const file=mutate(t,(m,dir)=>editShard(m,dir,'R25',rows=>{rows[0].approval=true;}));
 const r=run(['--manifest',file]);assert.equal(r.status,1);assert.match(r.stderr,/true !== null/);
});
