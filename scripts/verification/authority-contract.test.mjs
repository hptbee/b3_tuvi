// Explicit external-PR conformance test, never an authorization or an adoption.
// Run only with both B3_QA_REVIEW_ROOT and B3_QA_REVIEW_SHA naming a reviewed, clean checkout.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';

const root=process.env.B3_QA_REVIEW_ROOT,expected=process.env.B3_QA_REVIEW_SHA;
assert.ok(root&&path.isAbsolute(root)&&/^[a-f0-9]{40}$/.test(expected??''),'Explicit absolute B3_QA_REVIEW_ROOT and exact B3_QA_REVIEW_SHA are required');
const git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
assert.equal(git(['rev-parse','HEAD']),expected,'review target SHA');
assert.equal(git(['status','--porcelain','--untracked-files=no']),'','review target must have no tracked modifications');
const {authorizationStated,checkOverrides,resolvePolicy}=await import(pathToFileURL(path.join(root,'scripts/research/validate-research.mjs')));
assert.equal(typeof authorizationStated,'function','target must expose the reviewed authorization contract');

test('unfilled pending/template markers remain rejected (negative controls)',()=>{
    for(const marker of ['PENDING_OWNER_AUTHORIZATION','<OWNER>']){
        assert.equal(authorizationStated(marker),false,marker);
        assert.ok(checkOverrides({'synthetic/file.md':{sha256:'a'.repeat(64),reason:'NON_AUTHORITATIVE test fixture',authorizedBy:marker}}).length>0);
    }
});

test('whitespace is not an authorization statement or a valid frozen override',()=>{
    for(const marker of ['   ','\t\r\n','\u2003\u2003\u2003']){
        assert.equal(authorizationStated(marker),false,JSON.stringify(marker));
        assert.ok(checkOverrides({'synthetic/file.md':{sha256:'a'.repeat(64),reason:'NON_AUTHORITATIVE test fixture',authorizedBy:marker}}).length>0);
    }
});

test('a new declaration cannot authorize policy loosening with whitespace-only authorizedBy',()=>{
    const base={frozenOverrides:{},policyChanges:[]};
    const head={frozenOverrides:{'synthetic/file.md':{sha256:'a'.repeat(64),reason:'NON_AUTHORITATIVE test fixture',authorizedBy:'   '}},
        policyChanges:[{key:'frozenOverrides',reason:'NON_AUTHORITATIVE test fixture',authorizedBy:'   '}]};
    const actual=resolvePolicy(base,head);
    assert.ok(actual.problems.length>0,'Whitespace-only declaration must fail closed; this does not authenticate any other free-text value');
});
