// NON_AUTHORITATIVE helper simulations. No repository policy, authorization or manifest writes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { inspectEol, EOL_FILES, REGISTRATION } from './eol-audit.mjs';
import { checkFrozen, checkManifestChanges, resolvePolicy, applyOverrides, checkOverrides, bufferHashes } from '../research/validate-research.mjs';
import { pinBlobMismatches } from '../research/freeze-research.mjs';
const root = fileURLToPath(new URL('../../', import.meta.url));
const BASELINE = '3ea8ec01512ab4df21eb9713568b26084d939068';
const EXPECTED_LF = ['8fed5e3993dbf5e39cf0e36c5e6b5f2f5a5c8bed7084a59c96ddde35c0d2c981','ef8cc0a4f504a317bbfa2de04a8a753abf2391e047e0e8d0c9395a19eadb33f1','3b6f877b2a6bd6c65de82e9b8ddf14db90aa060767fe7e42534a19606fabe202'];
const EXPECTED_CRLF = ['7fcf82a9ec187609bd2286fab7860e10c12862dd0aa8fbcca742e934f5e40db3','01f1379f9480094f9a23252ae06cb82e745d045f5437c92dc273d35c2acb5890','7a3344016b9e7f128967371ee0ddea669e91b1dbab91019d5de90e618f89949c'];
const get = (ref, file) => execFileSync('git', ['cat-file','blob',`${ref}:${file}`], { cwd: root, maxBuffer: 16 << 20 });
const cfg = JSON.parse(get(BASELINE, 'scripts/research/research-ci.config.json'));
const trust = () => new Map(EOL_FILES.map((file, i) => [file, new Set([EXPECTED_CRLF[i]])]));
const hash = b => createHash('sha256').update(b).digest('hex');
const correctedTrust = overrides => { const copy = trust(); applyOverrides(copy, overrides); return copy; };
const simulation = () => Object.fromEntries(EOL_FILES.map((file, i) => [file, { sha256: EXPECTED_LF[i], reason: 'NON_AUTHORITATIVE isolated helper simulation, not an owner decision', authorizedBy: 'SIMULATION_ONLY_NOT_ADOPTED' }]));

test('literal historical three-file LF/CRLF registration evidence and original pins remain reproducible', () => {
    const report = inspectEol(root, BASELINE);
    assert.equal(report.historicalPinsPreserved, true);
    report.records.forEach((r, i) => {
        assert.equal(r.lfSha256, EXPECTED_LF[i]); assert.equal(r.crlfSha256, EXPECTED_CRLF[i]);
        assert.equal(r.historicalPin, EXPECTED_CRLF[i]); assert.equal(r.currentPin, EXPECTED_CRLF[i]);
        assert.equal(r.committedHasCR, false); assert.equal(r.utf8RoundTrip, true); assert.equal(r.sameAsRegistration, true);
        assert.ok(get(BASELINE,r.file).equals(get(REGISTRATION,r.file)));
    });
});

test('NON_AUTHORITATIVE byte simulation cannot authorize a correction and preserves manifest history', () => {
    const before = JSON.stringify([...trust()].map(([p,h]) => [p,[...h]]));
    const overrides = simulation(), head = structuredClone(cfg);
    head.frozenOverrides = { ...head.frozenOverrides, ...overrides };
    head.policyChanges = [...head.policyChanges, { key: 'frozenOverrides', reason: 'NON_AUTHORITATIVE synthetic declared correction', authorizedBy: 'SIMULATION_ONLY_NOT_ADOPTED' }];
    const policy = resolvePolicy(cfg, head);
    assert.ok(policy.problems.some(p => p.includes('Undeclared loosening')));
    assert.equal(policy.changes.find(c => c.key === 'frozenOverrides').accepted, false);
    assert.deepEqual(policy.policy.frozenOverrides, cfg.frozenOverrides, 'invalid authorization cannot change effective policy');
    assert.equal(checkOverrides(overrides).length, EOL_FILES.length, 'every simulation marker is rejected');
    // applyOverrides below is only a byte-matching helper simulation; it grants no authorization.
    assert.deepEqual(checkFrozen(correctedTrust(overrides), [], cfg.frozenScope, f => bufferHashes(get(BASELINE,f)), () => true), []);
    assert.equal(JSON.stringify([...trust()].map(([p,h]) => [p,[...h]])), before);
    const fakeGit = { show: (_sha, f) => get(BASELINE, f) };
    const manifest = Object.fromEntries(EOL_FILES.map((f,i) => [f, EXPECTED_CRLF[i]]));
    assert.deepEqual(checkManifestChanges({ baseManifest: manifest, headManifest: { ...manifest }, base: BASELINE, git: fakeGit }).problems, []);
    const rewritten = { ...manifest, [EOL_FILES[0]]: EXPECTED_LF[0] };
    assert.ok(checkManifestChanges({ baseManifest: manifest, headManifest: rewritten, base: BASELINE, git: fakeGit }).problems.some(p => p.includes('rewritten')));
});

test('NON_AUTHORITATIVE correction does not forgive content drift, deletion, wrong hashes or unrelated tamper', () => {
    const corrected = correctedTrust(simulation());
    for (const file of EOL_FILES) {
        const changed = checkFrozen(corrected, [], cfg.frozenScope, f => f === file ? [hash(Buffer.concat([get(BASELINE,f),Buffer.from('TAMPER')]))] : bufferHashes(get(BASELINE,f)), () => true);
        assert.equal(changed.length, 1); assert.ok(changed[0].includes(file));
        assert.ok(checkFrozen(corrected, [], cfg.frozenScope, f => bufferHashes(get(BASELINE,f)), f => f !== file).some(p => p.includes('deleted')));
    }
    const bad = simulation(); bad[EOL_FILES[0]].sha256 = '0'.repeat(64);
    assert.equal(checkFrozen(correctedTrust(bad), [], cfg.frozenScope, f => bufferHashes(get(BASELINE,f)), () => true).length, 1);
    const other = 'docs/knowledge/research/SYNTHETIC_OTHER.txt'; corrected.set(other, new Set([hash('original')]));
    assert.ok(checkFrozen(corrected, [], cfg.frozenScope, f => f === other ? [hash('changed')] : bufferHashes(get(BASELINE,f)), () => true).some(p => p.includes(other)));
});

test('NON_AUTHORITATIVE invalid metadata and undeclared loosening are rejected by existing helpers', () => {
    const bad = simulation(); delete bad[EOL_FILES[0]].authorizedBy; assert.ok(checkOverrides(bad).length);
    const head = structuredClone(cfg); head.frozenOverrides = { ...head.frozenOverrides, ...simulation() };
    // Existing Batch37 declaration is per key; remove it explicitly for an undeclared-change negative.
    head.policyChanges = head.policyChanges.filter(c => c.key !== 'frozenOverrides');
    assert.ok(resolvePolicy(cfg, head).problems.some(p => p.includes('Undeclared loosening')));
});

test('NON_AUTHORITATIVE temporary Git fixture reproduces index mismatch and retained-pin override behavior', t => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'b3-eol-simulation-')); t.after(() => fs.rmSync(tmp,{recursive:true,force:true}));
    fs.mkdirSync(path.join(tmp,'packet'));
    fs.writeFileSync(path.join(tmp,'.gitattributes'),'packet/** text eol=lf\n');
    const lf = Buffer.from('SYNTHETIC fixture\nSecond line\n'), crlf = Buffer.from(lf.toString().replace(/\n/g,'\r\n'));
    fs.writeFileSync(path.join(tmp,'packet/file.txt'),lf);
    const run = args => execFileSync('git',args,{cwd:tmp,stdio:'pipe'});
    run(['init','-q']);run(['add','.']);
    const pins = { 'packet/file.txt': hash(crlf) };
    const local = { frozenScope:['packet'], mutablePaths:[], frozenManifest:'manifest.json', frozenOverrides:{} };
    assert.deepEqual(pinBlobMismatches(pins,local,{cwd:tmp}),['packet/file.txt']);
    const simulated = { ...local, frozenOverrides:{'packet/file.txt':{sha256:hash(lf),reason:'NON_AUTHORITATIVE fixture',authorizedBy:'SIMULATION_ONLY'}} };
    assert.deepEqual(pinBlobMismatches(pins,simulated,{cwd:tmp}),[]);
    fs.appendFileSync(path.join(tmp,'packet/file.txt'),'TAMPER\n');run(['add','.']);
    assert.deepEqual(pinBlobMismatches(pins,simulated,{cwd:tmp}),['packet/file.txt']);
    assert.equal(pins['packet/file.txt'],hash(crlf));
});


test('EOL authority/config evidence is commit-bound despite dirty working-tree metadata',()=>{
    const head=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
    const adopted='783bd7a64aaad07314aaf4a5b6ed8aecb40037d4';
    execFileSync('git',['merge-base','--is-ancestor',adopted,head],{cwd:root,stdio:'pipe'});
    const temp=fs.mkdtempSync(path.join(os.tmpdir(),'b3-eol-commit-bound-'));
    try{
        execFileSync('git',['init','-q'],{cwd:temp,stdio:'pipe'});
        const common=execFileSync('git',['rev-parse','--path-format=absolute','--git-common-dir'],{cwd:root,encoding:'utf8'}).trim();
        fs.writeFileSync(path.join(temp,'.git/objects/info/alternates'),path.join(common,'objects')+'\n');
        const put=(file,bytes)=>{const p=path.join(temp,file);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,bytes);};
        // Deliberately invalid working metadata in a disposable fixture. No authorization is created.
        put('scripts/research/research-ci.config.json',JSON.stringify({frozenOverrides:{[EOL_FILES[0]]:{sha256:'0'.repeat(64)}}}));
        put('docs/planning/OD_RESEARCH_FREEZE_EOL_CORRECTION.md','SYNTHETIC working metadata, no owner adoption.');
        // Exercise the historical unapplied and current committed states independently of dirty metadata.
        // Presence of an override is observed data, never proof of owner authentication.
        for (const target of new Set([BASELINE, adopted, head])) {
            for(const file of EOL_FILES)put(file,get(target,file));
            const committed=JSON.parse(get(target,'scripts/research/research-ci.config.json'));
            const expected=EOL_FILES.map(file=>committed.frozenOverrides?.[file]??null);
            const configured=expected.some(value=>value!==null);
            if(target!==BASELINE) {
                assert.equal(configured,true,'post-correction history must retain the adopted override scope');
                assert.deepEqual(expected.map(value=>value?.sha256),EXPECTED_LF,'all three adopted LF hashes must remain present');
                assert.deepEqual(expected.map(value=>value?.supersedesPin),EXPECTED_CRLF,'the historical manifest pins remain explicit');
            }
            const report=inspectEol(temp,target);
            assert.equal(report.commit,target);
            assert.equal(report.status,configured?'AUTHORITY_REVIEW_REQUIRED':'BASELINE_BLOCKED');
            assert.ok(report.records.every(r=>r.workingMatchesCommit));
            assert.deepEqual(report.records.map(r=>r.override),expected,'audit must read committed overrides, not dirty working metadata');
            assert.deepEqual(report.authority,{proposalAtCommit:true,proposalStillProposed:true,correctionConfigured:configured,adoptionVerified:false});
            if(target===BASELINE) assert.equal(configured,false,'historical baseline really is unapplied');
        }
        const old=inspectEol(temp,REGISTRATION);
        assert.equal(old.authority.proposalAtCommit,false);assert.equal(old.authority.proposalStillProposed,null);
    }finally{fs.rmSync(temp,{recursive:true,force:true});}
});
