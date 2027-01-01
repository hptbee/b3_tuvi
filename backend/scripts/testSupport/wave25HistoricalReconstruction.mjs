// Test-only replay of the actual source provenance from before the #1201 rebase.
// No historical commit is claimed: reconstruct the accepted REV87 delta on the
// exact previously accepted main. Both original builders/artifacts stay unchanged.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {assertNoGrafts} from '../../../scripts/research/eol-correction-state.mjs';

const ROOT=path.resolve(fileURLToPath(new URL('../../../', import.meta.url)));
const BASE='079b64392a3f40e478d4140594bdd05a55b6d6f5';
const REBASE_PARENT='74af4ae876120e995cf869c94bcddac5d2725d35';
const REV87='aa0bba10271a21552d5f81972e492f66abdc2aa2';
const TREES=Object.freeze({
    [BASE]:'5ed26c41b6d0dcaa1926180849392c7d4c88db70',
    [REBASE_PARENT]:'c25bd2f556b38cf3ef82253ce3206e0f3ea4c997',
    [REV87]:'1fa430f635bc25eb1dc9d8d7ef3f2ebe97b0494d',
});
const RECONSTRUCTED_TREE='e3f03e8f2a552db1f0108d8f5ddb9750ad35d67d';
const FINGERPRINT='6e00e35ccae804f93cc42c106cbeb98369471f8ff9fd691c17bd7d5ad14ae5d2';
const W25='docs/engineering/research-wave25/integration-and-readiness/';
const W12='docs/engineering/research-wave12/m6m7-private-consistency/';
const ARCHIVES=Object.freeze({
    [W25+'wave25-integration-and-readiness.v1.json']:'19b8b53fd179b8325cd099a88209e66352ee615b9f2842fb5466480f9b2ee362',
    [W12+'m6m7-consistency-report.v1.json']:'42b447adfcc60eb0dda6c60d6ed190b26fdc6c0ea2f600c646db6852a4f4637d',
});
const INPUT_PINS=Object.freeze({
    ...ARCHIVES,
    [W25+'build-and-verify.mjs']:'86e7bed0ad48881a10a09f6e992ef634b776d65e9f9a319047cd74421b7326bd',
    [W12+'build-and-verify.mjs']:'572987f52099286d909609f4d93a26d4c0f6db15d9a4053414a973a1dcea1102',
    'backend/src/knowledge/v3Release/v3-release.v1.json':'1f1dde39029863b85e0c2e52deff1a43a78d00915bd3d85cd879e8dcc2503840',
    'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json':'4547ada7022516fb11b4cae87357264f6a663a0338c9c1f1b88613caabbac600',
    'docs/planning/adoption/v2/AUTHORITY_V2.scope-008.json':'192942cf22789a28618114e292705ce22dcb7b0b09ec956b8edb110252693021',
    'backend/package.json':'29a740048f61b1693c8cf80e8b8e01f5fc992306bfe501b3d6b2e598bce14361',
    'backend/package-lock.json':'2d2f1933d8e34c7c2eda94148992bbb6d3a9e1a6913fc711066af2c54aa49375',
});
const FIXTURES='docs/engineering/TEST_FIXTURES.md';
const sha=b=>createHash('sha256').update(b).digest('hex');
const git=(cwd,args,input)=>execFileSync('git',['--no-replace-objects','-c','core.commitGraph=false','-c','core.autocrlf=false',...args],{
    cwd,input,stdio:['pipe','pipe','pipe'],maxBuffer:64*1024*1024,timeout:120000,
});
const text=(cwd,...args)=>git(cwd,args).toString('utf8').trim();
const list=(cwd,...args)=>git(cwd,args).toString('utf8').split('\0').filter(Boolean);
const blob=(cwd,ref,file)=>git(cwd,['show',ref+':'+file]);
const read=(root,file)=>fs.readFileSync(path.join(root,file));

export function verifyFrozenWave25Bytes(file, bytes){
    const expected=ARCHIVES[file];
    assert.ok(expected,'unknown frozen Wave25/Wave12 archive');
    assert.equal(sha(bytes),expected,'frozen archive bytes changed');
}

export function assertWave25ReconstructionIdentity({base,tree,paths,unstaged,untracked}){
    assert.equal(base,BASE,'pre-rebase base mismatch');
    assert.equal(tree,RECONSTRUCTED_TREE,'reconstructed tree mismatch');
    assert.equal(paths,132,'accepted REV87 path count mismatch');
    assert.equal(unstaged,0,'unstaged reconstruction drift');
    assert.equal(untracked,0,'untracked reconstruction drift');
}

export function assertWave25Fingerprint(fingerprint){
    assert.deepEqual(fingerprint,{scope:'BACKEND_SOURCE_DATA_AND_P4_P5_HELPERS_LF_V1',fileCount:417,lfSha256:FINGERPRINT},'pre-rebase source fingerprint mismatch');
}

function authenticateHistory(){
    assertNoGrafts(ROOT,(...args)=>text(ROOT,...args));
    assert.equal(text(ROOT,'rev-parse','--is-shallow-repository'),'false');
    assert.equal(text(ROOT,'replace','-l'),'');
    for(const [commit,tree] of Object.entries(TREES)){
        assert.equal(text(ROOT,'rev-parse',commit+'^{commit}'),commit);
        assert.equal(text(ROOT,'rev-parse',commit+'^{tree}'),tree);
        git(ROOT,['merge-base','--is-ancestor',commit,'HEAD']);
    }
    assert.equal(text(ROOT,'rev-parse',REV87+'^'),REBASE_PARENT);
    assert.equal(text(ROOT,'rev-parse',REBASE_PARENT+'^1'),BASE);
    for(const file of Object.keys(ARCHIVES)){
        verifyFrozenWave25Bytes(file,blob(ROOT,REV87,file));
        verifyFrozenWave25Bytes(file,read(ROOT,file));
    }
    const expected=list(ROOT,'diff','--name-only','-z',REBASE_PARENT,REV87);
    assert.equal(expected.length,132);
    return {expected,patch:git(ROOT,['diff','--no-ext-diff','--no-textconv','--binary','--full-index',REBASE_PARENT,REV87])};
}

// Only TEST_FIXTURES.md has adjacent-context conflict on the earlier base:
// #1200 appended a line there between the two commits. Reconstruct the exact
// one-line REV87 addition from authentic blobs, not a handwritten substitute.
function applyDocumentDelta(snapshot){
    const before=blob(ROOT,REBASE_PARENT,FIXTURES), after=blob(ROOT,REV87,FIXTURES);
    const base=blob(ROOT,BASE,FIXTURES);
    assert.equal(sha(base),'3f08d6a0cceaa53f1858bb5b619c2594f9151763994f4919b5a284365f284d9c');
    assert.equal(sha(before),'7c625c072440211b122ade69cc167a659a3d11d7120569da91443cc76aa3ecb2');
    assert.equal(sha(after),'7b4a9bfccdde1c962f93bfeda580f0afbadf59eda36bd64ce2659c1cbedb8193');
    assert.ok(after.subarray(0,before.length).equals(before));
    assert.ok(before.subarray(0,base.length).equals(base));
    const delta=after.subarray(before.length);
    assert.match(delta.toString('utf8'),/^- `phase13iRev87Quality\.test\.mjs`:[^\r\n]+\n$/);
    assert.deepEqual(read(snapshot,FIXTURES),base);
    const result=Buffer.concat([base,delta]);
    assert.equal(sha(result),'50e7a5f01e9ffcb179abeead19a6ce8acf73d5f09fdb1242bccd18a29290f302');
    fs.writeFileSync(path.join(snapshot,FIXTURES),result);
    git(snapshot,['add','--',FIXTURES]);
}

function verifySnapshot(snapshot,expected){
    const paths=list(snapshot,'diff','--cached','--name-only','-z');
    assert.deepEqual(paths,expected,'accepted REV87 delta inventory mismatch');
    assertWave25ReconstructionIdentity({
        base:text(snapshot,'rev-parse','HEAD'),tree:text(snapshot,'write-tree'),paths:paths.length,
        unstaged:list(snapshot,'diff','--name-only','-z').length,
        untracked:list(snapshot,'ls-files','--others','--exclude-standard','-z').length,
    });
    assert.equal(fs.existsSync(path.join(snapshot,'docs/planning/adoption/v2/AUTHORITY_V2.scope-009.json')),false);
    for(const [file,digest] of Object.entries(INPUT_PINS)){
        assert.equal(sha(read(snapshot,file)),digest,file);
        assert.equal(sha(blob(snapshot,'',file)),digest,file);
    }
    const finger=JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',
        "import {fingerprintM6Software} from './backend/src/knowledge/semantics/m6Evidence/fingerprint.js';console.log(JSON.stringify(fingerprintM6Software()));"],{
        cwd:snapshot,encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:30000,
    }));
    assertWave25Fingerprint(finger);
}

export function verifyHistoricalWave25(mode='--check'){
    assert.ok(mode==='--check'||mode==='--check-wave12','unknown historical verifier mode');
    const {expected,patch}=authenticateHistory(), parent=fs.mkdtempSync(path.join(os.tmpdir(),'b3-wave25-replay-'));
    const snapshot=path.join(parent,'repo'), depPath=path.join(snapshot,'backend','node_modules');
    let added=false,linked=false;
    try{
        git(ROOT,['worktree','add','--detach','--quiet',snapshot,BASE]);
        added=true;
        git(snapshot,['apply','--check','--index','--exclude='+FIXTURES,'-'],patch);
        git(snapshot,['apply','--index','--exclude='+FIXTURES,'-'],patch);
        applyDocumentDelta(snapshot);
        verifySnapshot(snapshot,expected);
        // Worktree/source/lock checks precede the only dependency junction, and
        // historical code loads exclusively from the reconstructed checkout.
        for(const file of ['backend/package.json','backend/package-lock.json']){
            assert.equal(sha(blob(ROOT,'HEAD',file)),INPUT_PINS[file],file);
            assert.equal(sha(Buffer.from(read(ROOT,file).toString('utf8').replaceAll('\r\n','\n'))),INPUT_PINS[file],file);
        }
        fs.symlinkSync(path.join(ROOT,'backend','node_modules'),depPath,'junction');
        linked=true;
        const script=(mode==='--check'?W25:W12)+'build-and-verify.mjs';
        const output=execFileSync(process.execPath,['--v8-pool-size=1',script,'--check'],{
            cwd:snapshot,encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:16*1024*1024,timeout:420000,
        });
        if(mode==='--check')assert.match(output,/Wave 25 integration & readiness CHECK PASSED \(allChecksPassed=true, 62\/62 #989 \+ 18\/18 #1001 \+ 0\/0\/0 M6\/M7 gaps, sha256=0eedcabc795be47488deadc0bcf11decee6a48126fc863c183a0961891797de8\)/);
        else assert.match(output,/Wave 12 M6\/M7 consistency report CHECK PASSED \(7 charts, 0 private gaps, 0 Anti 1 shared-runtime gaps, 0 invariant violations, digest=00bfc9d4906e33c8\.\.\.\)/);
        verifySnapshot(snapshot,expected);
        return output;
    }finally{
        if(linked)fs.unlinkSync(depPath);
        if(added)git(ROOT,['worktree','remove','--force',snapshot]);
        fs.rmSync(parent,{recursive:true,force:true});
    }
}

if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
    assert.ok(process.argv.length<=3);
    process.stdout.write(verifyHistoricalWave25(process.argv[2]));
}
