import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { after, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));

const WAVE26_VERIFIERS = Object.freeze([
  {
    name: 'PR #1057 — Trung Chau 60 Tinh He & VCD/D5',
    script: 'docs/engineering/research-wave26/trung-chau-60-and-vcd-d5/build-and-verify.mjs',
  },
  {
    name: 'PR #1060 — Formation Lifecycle & FD-P3-28 / Next Cohorts',
    script: 'docs/engineering/research-wave26/formation-lifecycle-and-pilots/build-and-verify.mjs',
    historical: true,
  },
  {
    name: 'PR #1058 — Tu Hoa, Phi Tinh & Lai Nhan Cung',
    script: 'docs/engineering/research-wave26/tuhoa-phitinh-lainhan/build-and-verify.mjs',
  },
  {
    name: 'PR #1059 — Temporal Multi-Plate Overlay & D7 Package',
    script: 'docs/engineering/research-wave26/temporal-multiplate-engine/build-and-verify.mjs',
  },
  {
    name: 'PR #1061 — Controlled Synthesis, Golden Corpus & Handoffs',
    script: 'docs/engineering/research-wave26/controlled-synthesis-and-handoffs/build-and-verify.mjs',
    historical: true,
  },
]);

// Exact last synchronized, accepted snapshot of the two frozen packages.
// Their original --check commands must still execute, including full
// historical functional/hygiene checks and actual byte equality.
const HISTORICAL_HEAD='fd2e436a4b0a9023782a28e009a58888f9455b1b';
const PREFIX='docs/engineering/research-wave26/';
const ARCHIVE_PINS={
  [PREFIX+'formation-lifecycle-and-pilots/fd-p3-28-release-ready-handoff.v1.json']:'dd743430e55be7cd2643b5825ef119dfa78d304c85545def185caa855814f19c',
  [PREFIX+'formation-lifecycle-and-pilots/tier1-d2p3-and-tier2-w1-cohorts.v1.json']:'404f8d0d26cd337ff8e5d05ff034ebb78b7ac0c99e49c80afbf4bd1135420fa1',
  [PREFIX+'formation-lifecycle-and-pilots/wave26-formation-lifecycle-and-pilots.v1.json']:'d96cbe79c1c9c4c5677b656a13656a3ac853b7887f157becb80b4dda554dd7b5',
  [PREFIX+'controlled-synthesis-and-handoffs/wave26-controlled-synthesis-and-golden.v1.json']:'139ff566d7b70f391d662fa1628c6f53cf17a334df2b14ae9ae1940451244bde',
};
const HISTORICAL_PINS={
  ...ARCHIVE_PINS,
  [PREFIX+'formation-lifecycle-and-pilots/build-and-verify.mjs']:'d348400c153ce2096e79c8e3cc232c69cce4553eabf65dc914f58642428c9e1e',
  [PREFIX+'controlled-synthesis-and-handoffs/build-and-verify.mjs']:'eb98ba561144f5dd1fafdefa5e0380db916cc58e28b3ed3182aa9bf2f1e31e9e',
  'backend/src/knowledge/v3Release/v3-release.v1.json':'2af76b79e7bc19d9cba648cf08896d5609eaa2d0eedcbb7afdada0e48f4aa3e2',
  'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json':'269851831c40b9e730b110567501318500d05f885ecc3613966d7e646589448a',
  'docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json':'453d81bcdaadcefd46782526f622a330464bb790ca52c8555401905b8878b50d',
};
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const git=(...args)=>execFileSync('git',['--no-replace-objects','-c','core.commitGraph=false',...args],{
  cwd:REPO_ROOT, stdio:['ignore','pipe','pipe'], maxBuffer:64*1024*1024, timeout:120000,
});
let snapshot=null, parent=null, added=false;
const links=[];
function cleanupHistorical(){
  for(const link of links.splice(0))fs.unlinkSync(link);
  if(added){git('worktree','remove','--force',snapshot);added=false;}
  if(parent){fs.rmSync(parent,{recursive:true,force:true});parent=null;}
  snapshot=null;
}
function historicalRoot(){
  if(snapshot)return snapshot;
  assert.equal(git('rev-parse',HISTORICAL_HEAD+'^{commit}').toString().trim(),HISTORICAL_HEAD);
  git('merge-base','--is-ancestor',HISTORICAL_HEAD,'HEAD');
  for(const [file,digest] of Object.entries(ARCHIVE_PINS)){
    assert.equal(sha(fs.readFileSync(path.join(REPO_ROOT,file))),digest,file);
  }
  parent=fs.mkdtempSync(path.join(os.tmpdir(),'b3-wave26-snapshot-'));
  const target=path.join(parent,'repo');
  try{
    git('-c','core.autocrlf=false','worktree','add','--detach','--quiet',target,HISTORICAL_HEAD);
    snapshot=target;
    added=true;
    for(const [file,digest] of Object.entries(HISTORICAL_PINS)){
      assert.equal(sha(fs.readFileSync(path.join(snapshot,file))),digest,file);
    }
    for(const dir of ['backend','frontend']){
      for(const file of ['package.json','package-lock.json']){
        const rel=dir+'/'+file;
        assert.deepEqual(git('show',HISTORICAL_HEAD+':'+rel),git('show','HEAD:'+rel),rel);
        const lf=root=>fs.readFileSync(path.join(root,rel),'utf8').replaceAll('\r\n','\n');
        assert.equal(lf(snapshot),lf(REPO_ROOT),rel);
      }
      const local=path.join(REPO_ROOT,dir,'node_modules'), link=path.join(snapshot,dir,'node_modules');
      if(dir==='backend'||fs.existsSync(local)){fs.symlinkSync(local,link,'junction');links.push(link);}
    }
    return snapshot;
  }catch(error){cleanupHistorical();throw error;}
}
function assertVerifierOutput(out,label){
  const trimmed=out.trim();
  assert.ok(trimmed.length>0,`${label} produced empty output`);
  if(trimmed.startsWith('{')){
    const parsed=JSON.parse(trimmed);
    assert.equal(parsed.ok===true||parsed.passed===true,true,`${label} reported non-ok status`);
  }else assert.match(trimmed,/\bPASS\b/,`${label} output missing PASS marker`);
}
describe('Wave 26 Phase 2 Deterministic Verifiers (--check)', () => {
  after(cleanupHistorical);
  for(const entry of WAVE26_VERIFIERS){
    it(`verifies ${entry.name}${entry.historical?' on its exact frozen snapshot':''}`,()=>{
      const root=entry.historical?historicalRoot():REPO_ROOT;
      const out=execFileSync(process.execPath,['--v8-pool-size=1',entry.script,'--check'],{
        cwd:root, encoding:'utf8', maxBuffer:16*1024*1024, timeout:420000,
      });
      assertVerifierOutput(out,entry.script);
    });
  }
  it('verifies exact live Scope-009 successor of the two frozen Wave 26 packages',()=>{
    // The archived builder is not edited or bypassed. Separately test the
    // actual current return values and trace identities against the proven
    // accepted successor, with every originally checked field preserved.
    const expectedBuilders={
      [PREFIX+'formation-lifecycle-and-pilots/build-and-verify.mjs']:HISTORICAL_PINS[PREFIX+'formation-lifecycle-and-pilots/build-and-verify.mjs'],
      [PREFIX+'controlled-synthesis-and-handoffs/build-and-verify.mjs']:'9d143044ce57e09c2bb86280ab69d1f70acda9ad30af4fb354ff56cb17683e52',
    };
    for(const [file,digest] of Object.entries(expectedBuilders)){
      assert.equal(sha(fs.readFileSync(path.join(REPO_ROOT,file),'utf8').replaceAll('\r\n','\n')),digest,file);
    }
    const out=execFileSync(process.execPath,['--v8-pool-size=1','backend/scripts/testSupport/wave26VerifiedLiveSuccessor.mjs'],{
      cwd:REPO_ROOT, encoding:'utf8', maxBuffer:16*1024*1024, timeout:420000,
    });
    assertVerifierOutput(out,'live Wave 26 successor');
  });
});
