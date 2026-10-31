// Standalone SYNTHETIC structural counterexample to PR320's documented merge check.
// No real signature, owner approval, adoption or remote write is claimed or performed.
// Run: node scripts/verification/merge-content-contract.mjs <clean-review-root> <exact-sha>
// Nonzero means the documented name-only check accepted a changed merge tree.
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join,isAbsolute} from 'node:path';
import {tmpdir} from 'node:os';
const [root,sha]=process.argv.slice(2);
assert.ok(process.argv.length===4&&root&&isAbsolute(root)&&/^[a-f0-9]{40}$/.test(sha??''),'Explicit absolute review root and exact SHA required');
const targetGit=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
assert.equal(targetGit(['rev-parse','HEAD']),sha);assert.equal(targetGit(['status','--porcelain']),'','Review target must be clean');
const document=readFileSync(join(root,'docs/planning/OD_M1_FINAL_DECISIONS.md'),'utf8');
assert.ok(document.includes('git diff --name-only $HEAD $MERGE')&&document.includes('git diff --name-only $BASE $MERGE^1'),'Documented procedure changed; reassess this counterexample rather than assuming PASS');
const temp=mkdtempSync(join(tmpdir(),'b3-merge-content-'));
const git=args=>execFileSync('git',['-c','user.name=Synthetic Test','-c','user.email=synthetic@example.invalid',...args],{cwd:temp,encoding:'utf8',stdio:'pipe'}).trim();
const put=lines=>writeFileSync(join(temp,'control.txt'),lines.join('\n')+'\n');
try{
    git(['init','-q','-b','main']);const baseLines=Array.from({length:20},(_,i)=>`base-${i}`);put(baseLines);git(['add','.']);git(['commit','-qm','SYNTHETIC base']);const base=git(['rev-parse','HEAD']);
    git(['checkout','-qb','reviewed']);const headLines=[...baseLines];headLines[0]='reviewed-head-content';put(headLines);git(['add','.']);git(['commit','-qm','SYNTHETIC reviewed head, no signature claimed']);const head=git(['rev-parse','HEAD']);
    git(['checkout','-q','main']);const mainLines=[...baseLines];mainLines[19]='legitimate-main-side-content';put(mainLines);git(['add','.']);git(['commit','-qm','SYNTHETIC main-side change']);const main=git(['rev-parse','HEAD']);
    const expectedTree=git(['merge-tree','--write-tree',main,head]).split('\n')[0];
    const evil=[...headLines];evil[19]=mainLines[19];evil[10]='UNREVIEWED_MERGE_CONTENT';put(evil);git(['add','.']);const evilTree=git(['write-tree']);
    const merge=git(['commit-tree',evilTree,'-p',main,'-p',head,'-m','SYNTHETIC altered merge tree']);
    const parentMatches=git(['rev-parse',`${merge}^2`])===head;
    const left=git(['diff','--name-only',head,merge]),right=git(['diff','--name-only',base,`${merge}^1`]);
    const pathListsMatch=left===right,treeMatches=evilTree===expectedTree;
    assert.equal(parentMatches,true);assert.equal(pathListsMatch,true);assert.equal(treeMatches,false);
    console.log(JSON.stringify({fixture:'SYNTHETIC structural merge counterexample; no signature/owner authorization verified',reviewedSha:sha,parentMatches,pathListsMatch,paths:left.split('\n'),expectedTree,actualMergeTree:evilTree,treeMatches},null,2));
    assert.equal(parentMatches&&pathListsMatch,false,'The documented guards accepted merged bytes different from the clean expected merge');
}finally{rmSync(temp,{recursive:true,force:true});}
