// Explicit standalone conformance checks, not registered in the passing backend inventory.
// Run with B3_QA_REVIEW_ROOT=<clean checkout> B3_QA_REVIEW_SHA=<exact SHA> node --test <this file>.
// These fail on the reviewed baseline; no real policy/owner record is written.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join,isAbsolute} from 'node:path';
import {pathToFileURL} from 'node:url';
const root=process.env.B3_QA_REVIEW_ROOT,sha=process.env.B3_QA_REVIEW_SHA;
assert.ok(root&&isAbsolute(root)&&/^[a-f0-9]{40}$/.test(sha??''),'Explicit absolute review root and SHA required');
const git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
assert.equal(git(['rev-parse','HEAD']),sha);assert.equal(git(['status','--porcelain']),'','Review target must be clean');
const {resolvePolicy}=await import(pathToFileURL(join(root,'scripts/research/validate-research.mjs')));
const base=JSON.parse(readFileSync(join(root,'scripts/research/research-ci.config.json'),'utf8'));
assert.ok(base.policyChanges.length>=2,'Two historical declarations required for the reorder control');
assert.deepEqual(resolvePolicy(base,structuredClone(base)).problems,[],'Unchanged policy is the control');

test('policyChanges rejects reordering existing history',()=>{
    const head=structuredClone(base);head.policyChanges.reverse();
    assert.ok(resolvePolicy(base,head).problems.length>0,'An append-only history must preserve the existing prefix/order');
});
test('policyChanges rejects prepending to existing history',()=>{
    const head=structuredClone(base),extra=structuredClone(head.policyChanges[0]);
    extra.reason+=' [IN_MEMORY_QA_CONTROL_ONLY]';head.policyChanges.unshift(extra);
    assert.ok(resolvePolicy(base,head).problems.length>0,'A new declaration must append after the complete existing prefix');
});
