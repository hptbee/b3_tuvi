// Real disposable Git histories, not provider or reviewer fixtures.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {checkReviewBasePins as check} from '../../scripts/release/fresh-review-base.mjs';
import {bytesSha256} from '../../scripts/release/fresh-review-intake.mjs';
function withRepo(fn){
    const root=fs.mkdtempSync(path.join(os.tmpdir(),'b3-review-base-'));
    const git=(...args)=>execFileSync('git',['-C',root,...args],{stdio:['ignore','pipe','pipe']}).toString('utf8').trim();
    function put(file,contents,msg){
        fs.writeFileSync(path.join(root,file),contents);git('add',file);git('commit','-m',msg);return git('rev-parse','HEAD');
    }
    try{
        git('init','--initial-branch=main');git('config','user.name','Fixture User');git('config','user.email','fixture@example.invalid');
        git('config','commit.gpgsign','false');git('config','core.autocrlf','false');
        const genesis=put('readme.txt','initial\n','Initial fixture');
        const policyCommit=put('policy.json','{"fixture":"policy"}\n','Separate policy');
        const registryCommit=put('registry.json','{"fixture":"registry"}\n','Separate registration');
        const acceptedBase=put('readme.txt','base\n','Later candidate base');
        const opts={policyCommit,registryCommit,acceptedBase,policyPath:'policy.json',registryPath:'registry.json',
            policySha256:bytesSha256(fs.readFileSync(path.join(root,'policy.json'))),
            registrySha256:bytesSha256(fs.readFileSync(path.join(root,'registry.json')))};
        fn({root,git,put,opts,genesis});
    }finally{fs.rmSync(root,{recursive:true,force:true});}
}
test('real Git policy then registration sequence checks exact blob pins only',()=>withRepo(({root,opts})=>{
    const r=check(root,opts);assert.equal(r.status,'GIT_BASE_PINS_CHECKED_ONLY');
    assert.equal(r.authority,false);assert.equal(r.registration,false);assert.equal(r.publication,false);
}));
test('same commit not registration sequencing',()=>withRepo(({root,opts})=>{
    assert.throws(()=>check(root,{...opts,registryCommit:opts.policyCommit}),/DISTINCT_COMMITS/);
}));
test('unaccepted divergent registry cannot be treated as on main',()=>withRepo(({root,opts,git,put})=>{
    git('switch','--detach',opts.policyCommit);
    const divergent=put('registry.json','{"fixture":"different"}\n','Divergent registry');
    assert.throws(()=>check(root,{...opts,registryCommit:divergent}),/NOT_ANCESTRAL/);
}));
test('base before policy or registration fails',()=>withRepo(({root,opts})=>{
    assert.throws(()=>check(root,{...opts,acceptedBase:opts.policyCommit}),/NOT_ANCESTRAL/);
}));
test('modified accepted policy and registry blob bytes refuse stale pins',()=>withRepo(({root,opts,put})=>{
    const modifiedPolicy=put('policy.json','{"fixture":"new policy"}\n','Policy edit');
    assert.throws(()=>check(root,{...opts,acceptedBase:modifiedPolicy}),/POLICY_PIN_MISMATCH/);
    const editedRegistry=put('registry.json','{"fixture":"new registry"}\n','Registry edit');
    assert.throws(()=>check(root,{...opts,acceptedBase:editedRegistry}),/POLICY_PIN_MISMATCH/);
}));
test('modified registry alone refuses stale registry pin',()=>withRepo(({root,opts,put})=>{
    const altered=put('registry.json','{"fixture":"new registry"}\n','Registry edit');
    assert.throws(()=>check(root,{...opts,acceptedBase:altered}),/REGISTRY_PIN_MISMATCH/);
}));
test('unrelated commit cannot impersonate prior registration',()=>withRepo(({root,opts})=>{
    assert.throws(()=>check(root,{...opts,registryCommit:opts.acceptedBase}),/UNCHANGED_RECORD_COMMIT/);
}));
test('missing, malformed and traversal paths refused',()=>withRepo(({root,opts})=>{
    assert.throws(()=>check(root,{...opts,policyPath:'not-present.json'}),/REGULAR_BLOB_REQUIRED/);
    assert.throws(()=>check(root,{...opts,policyPath:'../policy.json'}),/PIN_SHAPE/);
    assert.throws(()=>check(root,{...opts,policySha256:'not sha'}),/PIN_SHAPE/);
}));

test('ambient GIT_DIR cannot redirect read-only pin checks',()=>withRepo(({root,opts})=>{
    const saved=process.env.GIT_DIR;
    try{process.env.GIT_DIR=path.join(root,'missing-git-dir');assert.equal(check(root,opts).status,'GIT_BASE_PINS_CHECKED_ONLY');}
    finally{if(saved===undefined)delete process.env.GIT_DIR;else process.env.GIT_DIR=saved;}
}));
test('simultaneous topic policy/registration merge is not two accepted main changes',()=>withRepo(({root,opts,git,put,genesis})=>{
    git('switch','--detach',genesis);
    put('readme.txt','main divergent\n','Main before topic');
    git('merge','--no-ff','-m','Merge topic policy and registry at once',opts.registryCommit);
    const merged=git('rev-parse','HEAD');
    assert.throws(()=>check(root,{...opts,acceptedBase:merged}),/NOT_FIRST_PARENT_ACCEPTANCE/);
}));

test('local info/grafts cannot forge acceptance of divergent registry commit',()=>withRepo(({root,opts,git,put})=>{
    git('switch','--detach',opts.policyCommit);
    const divergent=put('registry.json','{"fixture":"registry"}\n','Same registry bytes on divergent topic');
    const grafts=path.join(root,'.git','info','grafts');
    fs.writeFileSync(grafts,opts.acceptedBase+' '+divergent+'\n');
    // Prove the actual attack changes Git's ancestry view despite replacement handling disabled.
    assert.equal(execFileSync('git',['-C',root,'rev-list','--parents','-n','1',opts.acceptedBase],{
        env:{...process.env,GIT_NO_REPLACE_OBJECTS:'1'},stdio:['ignore','pipe','pipe']
    }).toString().trim(),opts.acceptedBase+' '+divergent);
    assert.throws(()=>check(root,{...opts,registryCommit:divergent}),/GRAFTS_FORBIDDEN/);
    fs.unlinkSync(grafts);
    assert.throws(()=>check(root,{...opts,registryCommit:divergent}),/NOT_ANCESTRAL/);
}));
test('linked worktree rejects the shared common gitdir graft file',()=>withRepo(({root,opts,git})=>{
    const worktree=path.join(root,'linked');
    git('worktree','add','--detach',worktree,opts.acceptedBase);
    assert.equal(check(worktree,opts).status,'GIT_BASE_PINS_CHECKED_ONLY');
    const grafts=path.join(root,'.git','info','grafts');
    fs.writeFileSync(grafts,'# even an empty/comment graft file is refused\n');
    assert.throws(()=>check(worktree,opts),/GRAFTS_FORBIDDEN/);
    fs.unlinkSync(grafts);
    assert.equal(check(worktree,opts).status,'GIT_BASE_PINS_CHECKED_ONLY');
}));
test('linked worktree rejects its private gitdir graft path too',()=>withRepo(({root,opts,git})=>{
    const worktree=path.join(root,'linked');
    git('worktree','add','--detach',worktree,opts.acceptedBase);
    const metadata=execFileSync('git',['-C',worktree,'rev-parse','--absolute-git-dir'],{stdio:['ignore','pipe','pipe']}).toString().trim();
    const info=path.join(metadata,'info');fs.mkdirSync(info,{recursive:true});
    fs.writeFileSync(path.join(info,'grafts'),'# private worktree graft\n');
    assert.throws(()=>check(worktree,opts),/GRAFTS_FORBIDDEN/);
}));
