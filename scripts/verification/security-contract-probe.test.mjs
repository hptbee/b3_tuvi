// Synthetic probe-oracle controls only; never proves actual M1 enforcement or owner adoption.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync,spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const probe=fileURLToPath(new URL('./target-tip-contract.mjs',import.meta.url));
test('target-tip probe accepts only the intended fail-closed diagnostic, never a crash or ACTIVE success',()=>{
    for(const sample of [
        {label:'intended-invalid',status:1,stdout:'FAIL ADOPTION_BRANCH_PREDATES fixture mismatch\nattestation enforcement INVALID (base synthetic): FAILED (1 problem(s))',accepted:true},
        {label:'unrelated-crash',status:1,stdout:'',accepted:false},
        {label:'malformed-fixture',status:1,stdout:'FAIL ADOPTION_MALFORMED fixture\nattestation enforcement INVALID (base synthetic): FAILED (1 problem(s))',accepted:false},
        {label:'active-success',status:0,stdout:'attestation enforcement ACTIVE (base synthetic): PASSED (0 problem(s))',accepted:false}
    ]){
        const root=mkdtempSync(join(tmpdir(),'b3-probe-oracle-'));
        try{
            mkdirSync(join(root,'scripts/release'),{recursive:true});
            writeFileSync(join(root,'scripts/release/validate-attestation-enforce.mjs'),`// SYNTHETIC probe-oracle fixture only\nconsole.log(${JSON.stringify(sample.stdout)});process.exit(${sample.status});\n`);
            const git=args=>execFileSync('git',['-c','user.name=Synthetic Test','-c','user.email=synthetic@example.invalid',...args],{cwd:root,encoding:'utf8',stdio:'pipe'}).trim();
            git(['init','-q']);git(['add','.']);git(['commit','-qm','SYNTHETIC probe control']);
            const result=spawnSync(process.execPath,[probe,root,git(['rev-parse','HEAD'])],{encoding:'utf8'});
            assert.ifError(result.error);assert.equal(result.status===0,sample.accepted,sample.label);
        }finally{rmSync(root,{recursive:true,force:true});}
    }
});
