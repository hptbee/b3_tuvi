// Isolated unsigned Git histories only. No actual Owner decision or canonical pin is created.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { makeTrustedBase } from '../../scripts/trust/oa1-adapter.mjs';
import { CONTRACTS, DECISION_SPEC, adoptionPathFor } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { ADOPTION_PINS_PATH, parseAdoptionPins } from '../src/knowledge/semantics/domainContracts/authority.js';
const root = fileURLToPath(new URL('../../', import.meta.url));
const D8 = CONTRACTS[0], recordPath = adoptionPathFor(D8.id);
const hash = s => createHash('sha256').update(s.replaceAll('\r\n', '\n')).digest('hex');
const NOW = Date.parse('2026-11-02T00:00:00Z');
function fixture(t, {mutate = r => r, beforeReview = false, crlfContract = false} = {}) {
    const dir = mkdtempSync(join(tmpdir(), 'b3-decision-fixture-')); t.after(() => rmSync(dir, {recursive: true, force: true}));
    const git = (...args) => execFileSync('git', args, {cwd: dir, encoding: 'utf8', stdio: 'pipe'}).trim();
    const put = (p, text) => {mkdirSync(dirname(join(dir, p)), {recursive: true});writeFileSync(join(dir, p), text);};
    const commit = () => {git('add', '.');git('-c', 'commit.gpgsign=false', '-c', 'user.name=Synthetic Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'SYNTHETIC decision test only');return git('rev-parse', 'HEAD');};
    git('init', '-q', '-b', 'main');
    if (crlfContract) git('config', 'core.autocrlf', 'input');
    cpSync(join(root, 'backend/src'), join(dir, 'backend/src'), {recursive: true});put('backend/package.json', '{"type":"module"}');
    // The synthetic history starts before any adoption: an empty pin list, whatever the repository pins today.
    put(ADOPTION_PINS_PATH, '[]' + String.fromCharCode(10));
    for (const p of [DECISION_SPEC.path, ...CONTRACTS.map(c => c.docPath)]) put(p, readFileSync(join(root, p), 'utf8'));
    if (crlfContract) put(D8.docPath, readFileSync(join(dir, D8.docPath), 'utf8').replaceAll('\r\n','\n').replaceAll('\n','\r\n'));
    const correctDoc = readFileSync(join(dir, D8.docPath), 'utf8');
    if (beforeReview) put(D8.docPath, 'earlier unrelated contract');
    const reviewed = commit();
    if (beforeReview) put(D8.docPath, correctDoc);
    const r = mutate({id: 'M3-D8.adoption', schema: 'b3.owner-adoption/1', status: 'ADOPTED',
        decisionRef: {spec: DECISION_SPEC.path, specSha256: DECISION_SPEC.sha256, decisionId: D8.decisionId, reviewedContract: D8.docPath},
        decision: 'ADOPT', statementsAdopted: ['S1', 'S2'], owner: {kind: 'owner', login: 'hptbee'}, adoptedAt: '2026-10-01T00:00:00.000Z',
        reviewedCommit: reviewed, ownerStatement: {kind: 'github-issue', url: 'https://github.com/hptbee/b3_tuvi/issues/999999'}, answers: {}});
    const text = JSON.stringify(r, null, 2)+'\n', sha = hash(text);
    put(recordPath, text);
    put(ADOPTION_PINS_PATH, JSON.stringify([sha]));
    const accepted = commit();git('update-ref', 'refs/remotes/origin/main', accepted);
    const base = (revision = accepted, more = {}) => makeTrustedBase({repoRoot: dir, revision, ...more});
    const load = async (tb = base()) => {
        const module = await import(pathToFileURL(join(dir, 'backend/src/knowledge/semantics/domainContracts/loadAuthority.js')));
        return module.loadDomainContractAuthority(dir, NOW, {trustedBase: tb});
    };
    return {dir, git, put, commit, reviewed, accepted, text, sha, base, load};
}
const codes = result => result.report.contracts[D8.id].problems.map(p => p.code);

test('unsigned accepted decision: exact record/contract pins, reviewed bytes, ancestry and immutable history activate only named scope', async t => {
    const f = fixture(t), b = f.base();
    assert.equal(f.git('log', '-1', '--format=%G?', f.accepted), 'N');
    assert.deepEqual(b.recordHistoryProblems(recordPath, f.sha), []);
    assert.equal(b.oa1, undefined);
    assert.equal(b.readText(recordPath), f.text);
    assert.equal(b.readTextAt(f.reviewed, D8.docPath), readFileSync(join(root, D8.docPath), 'utf8').replaceAll('\r\n', '\n'));
    const r = await f.load();
    assert.equal(r.report.adopted, true);
    assert.deepEqual(r.report.decisions, ['MDC-D8/1#D8-REG']);
    for (const c of CONTRACTS.slice(1)) assert.equal(r.report.contracts[c.id].adopted, false);
});

test('explicit Owner-supplied written instruction is pinned inside the accepted record', async t => {
    const f = fixture(t, {mutate: r => ({...r, ownerStatement: {kind: 'owner-written-decision', text: `ADOPT ${r.decisionRef.decisionId} at ${r.reviewedCommit}: S1, S2.`}})});
    assert.equal((await f.load()).report.adopted, true);
});

test('ordinary merge acceptance preserves immutable record history without requiring signatures or linear adoption', async t => {
    const f = fixture(t);
    f.git('branch', 'adoption', f.accepted);f.git('reset', '--hard', f.reviewed);
    f.put('unrelated.txt', 'main advance');f.commit();
    f.git('-c', 'commit.gpgsign=false', '-c', 'user.name=Synthetic Fixture', '-c', 'user.email=fixture@example.invalid', 'merge', '--no-ff', '-m', 'synthetic merge', 'adoption');
    const merge = f.git('rev-parse', 'HEAD');f.git('update-ref', 'refs/remotes/origin/main', merge);
    assert.equal((await f.load(f.base(merge))).report.adopted, true);
});

for (const [name, mutate, expected] of [
    ['proposal', r => ({...r,status:'PROPOSED_NOT_ADOPTED'}), 'ADOPTION_PROPOSAL_NOT_RECORD'],
    ['wrong contract', r => ({...r,decisionRef:{...r.decisionRef,reviewedContract:CONTRACTS[1].docPath}}), 'ADOPTION_MALFORMED'],
    ['wrong decision', r => ({...r,decisionRef:{...r.decisionRef,decisionId:'M3-DFR-D3/1'}}), 'ADOPTION_MALFORMED'],
    ['changed spec hash', r => ({...r,decisionRef:{...r.decisionRef,specSha256:'0'.repeat(64)}}), 'DECISION_SPEC_CHANGED'],
    ['missing hash', r => ({...r,decisionRef:{...r.decisionRef,specSha256:undefined}}), 'ADOPTION_MALFORMED'],
    ['unrelated reviewed commit', r => ({...r,reviewedCommit:'f'.repeat(40)}), 'REVIEWED_COMMIT_NOT_ON_TRUSTED_BASE'],
    ['unknown actor', r => ({...r,owner:{kind:'owner',login:'not-owner'}}), 'ADOPTION_NOT_OWNER'],
    ['empty evidence', r => ({...r,ownerStatement:{kind:'owner-written-decision',text:''}}), 'ADOPTION_STATEMENT_INVALID'],
    ['negated written evidence', r => ({...r,ownerStatement:{kind:'owner-written-decision',text:'DO NOT ADOPT M3-DFR-D8/1 S1 and S2. Explicitly declined.'}}), 'ADOPTION_STATEMENT_INVALID'],
    ['wrong written scope', r => ({...r,ownerStatement:{kind:'owner-written-decision',text:`ADOPT ${r.decisionRef.decisionId} at ${r.reviewedCommit}: S3.`}}), 'ADOPTION_STATEMENT_INVALID'],
    ['fake repo evidence', r => ({...r,ownerStatement:{kind:'github-issue',url:'https://github.com/other/repo/issues/1'}}), 'ADOPTION_STATEMENT_INVALID'],
    ['duplicate adopted statement', r => ({...r,statementsAdopted:['S1','S1','S2']}), 'ADOPTION_MALFORMED'],
    ['contradictory decision', r => ({...r,decision:'DECLINE'}), 'ADOPTION_NOT_PLAIN_ADOPT'],
]) test(`accepted base still refuses ${name}`, async t => {const f = fixture(t,{mutate});assert.ok(codes(await f.load()).includes(expected));});

test('reviewed ancestor with different contract bytes is stale even when base/head now match', async t => {
    const f = fixture(t,{beforeReview:true});assert.ok(codes(await f.load()).includes('REVIEWED_CONTENT_CHANGED'));
});

test('head-only pin/record and missing/untrusted base cannot self-authorize', async t => {
    const f = fixture(t);f.git('update-ref','refs/remotes/origin/main',f.reviewed);
    assert.throws(() => f.base(), /NOT_ACCEPTED/);
    assert.throws(() => f.base(f.accepted,{trustedRef:'refs/heads/main'}), /TRUSTED_REF/);
    const r = await f.load(f.base(f.reviewed));assert.equal(r.report.adopted,false);assert.ok(codes(r).includes('ADOPTION_NOT_ON_TRUSTED_BASE'));assert.ok(codes(r).includes('ADOPTION_PIN_NOT_ON_TRUSTED_BASE'));
    assert.ok(codes(await f.load(null)).includes('TRUSTED_BASE_UNAVAILABLE'));
});

test('changed head record or contract, absent/malformed record and duplicate pins fail closed', async t => {
    const f = fixture(t);
    f.put(recordPath,f.text+' ');assert.ok(codes(await f.load()).includes('ADOPTION_BASE_HEAD_DIFFER'));
    f.put(recordPath,f.text);f.put(D8.docPath,'changed contract');assert.ok(codes(await f.load()).includes('CONTRACT_TEXT_CHANGED'));
    f.put(recordPath,'{}');assert.ok(codes(await f.load()).includes('ADOPTION_MALFORMED'));
    rmSync(join(f.dir,recordPath));assert.deepEqual(codes(await f.load()),['ADOPTION_RECORD_ABSENT']);
    const auth=readFileSync(join(f.dir,ADOPTION_PINS_PATH),'utf8');assert.equal(parseAdoptionPins(JSON.stringify([f.sha,f.sha])),null);
});

for (const mode of ['edit', 'delete-readd', 'remove-pin']) test(`accepted ${mode} history is rejected even if final bytes are restored`, async t => {
    const f=fixture(t);
    if(mode==='edit') f.put(recordPath,f.text+' ');
    if(mode==='delete-readd') rmSync(join(f.dir,recordPath));
    if(mode==='remove-pin') f.put(ADOPTION_PINS_PATH,'[]');
    f.commit();f.put(recordPath,f.text);
    f.put(ADOPTION_PINS_PATH,JSON.stringify([f.sha]));
    const restored=f.commit();f.git('update-ref','refs/remotes/origin/main',restored);
    assert.ok(codes(await f.load(f.base(restored))).includes('ADOPTION_HISTORY_INVALID'));
});

test('independently duplicated introductions across branches are not silently chosen', async t => {
    const f=fixture(t);f.git('branch','first',f.accepted);f.git('reset','--hard',f.reviewed);
    f.put(recordPath,f.text);f.put(ADOPTION_PINS_PATH,JSON.stringify([f.sha]));f.put('branch.txt','independent duplicate');f.commit();
    f.git('-c','commit.gpgsign=false','-c','user.name=Synthetic Fixture','-c','user.email=fixture@example.invalid','merge','--no-ff','-m','duplicate test','first');
    const merge=f.git('rev-parse','HEAD');f.git('update-ref','refs/remotes/origin/main',merge);
    assert.ok(codes(await f.load(f.base(merge))).includes('ADOPTION_HISTORY_INVALID'));
});

test('immutable readers reject paths, symlinks, working edits and unrelated revisions', t => {
    const f=fixture(t),b=f.base();
    f.put(recordPath,'working tamper');assert.equal(b.readText(recordPath),f.text);
    for(const p of ['../outside','/etc/passwd','backend\\src','docs//x','docs/./x','docs/../x','']) assert.equal(b.readText(p),null);
    assert.equal(b.readTextAt('f'.repeat(40),D8.docPath),null);
    // The immutable reader checks Git object modes, not working-tree symlink privileges.
    // Same portable fixture pattern as scripts/trust/run-at-base.test.mjs.
    const linkHash=execFileSync('git',['hash-object','-w','--stdin'],{cwd:f.dir,encoding:'utf8',input:'outside'}).trim();
    f.git('add','.');f.git('update-index','--add','--cacheinfo',`120000,${linkHash},link`);
    f.git('-c','commit.gpgsign=false','-c','user.name=Synthetic Fixture','-c','user.email=fixture@example.invalid','commit','-qm','SYNTHETIC decision test only');
    const rev=f.git('rev-parse','HEAD');assert.match(f.git('ls-tree',rev,'link'),/^120000 blob /);
    f.git('update-ref','refs/remotes/origin/main',rev);assert.equal(f.base(rev).readText('link'),null);
});

test('replaced or shallow history and invalid base inputs fail closed',t=>{
    const f=fixture(t);assert.throws(()=>f.base('HEAD'),/REVISION/);assert.throws(()=>f.base('f'.repeat(40)),/REVISION/);
    assert.throws(()=>f.base(f.accepted,{evaluatedRevision:f.reviewed}),/NOT_EVALUATED_ANCESTOR/);
    f.git('update-ref',`refs/replace/${f.reviewed}`,f.accepted);assert.throws(()=>f.base(),/REPOSITORY_INTEGRITY/);
    f.git('update-ref','-d',`refs/replace/${f.reviewed}`);writeFileSync(join(f.dir,'.git/shallow'),f.reviewed+'\n');assert.throws(()=>f.base(),/REPOSITORY_INTEGRITY/);
});

test('CRLF synthetic working contract agrees with canonical Git LF history without changing pins', async t => {
 const f=fixture(t,{crlfContract:true});
 assert.ok(readFileSync(join(f.dir,D8.docPath),'utf8').includes('\r\n'));
 assert.equal(f.base().readTextAt(f.reviewed,D8.docPath),readFileSync(join(f.dir,D8.docPath),'utf8').replaceAll('\r\n','\n'));
 assert.equal((await f.load()).report.adopted,true);
});

test('memoised Git readers answer repeat calls identically and stay fail-closed for tampered and unrelated inputs', async t => {
    const f=fixture(t),b=f.base();
    for(let i=0;i<3;i++){
        assert.deepEqual(b.recordHistoryProblems(recordPath,f.sha),[]);
        assert.deepEqual(b.recordHistoryProblems(recordPath,'0'.repeat(64)),['RECORD_HISTORY_CHANGED','RECORD_HISTORY_DUPLICATE']);
        assert.equal(b.readText(recordPath),f.text);
        assert.equal(b.readTextAt('f'.repeat(40),D8.docPath),null);
        assert.equal(b.readText('../outside'),null);
    }
    // A caller cannot poison the shared answer by mutating a returned list.
    const problems=b.recordHistoryProblems(recordPath,'0'.repeat(64));problems.length=0;
    assert.deepEqual(b.recordHistoryProblems(recordPath,'0'.repeat(64)),['RECORD_HISTORY_CHANGED','RECORD_HISTORY_DUPLICATE']);
    // A working-tree edit after a read is still never observed (readers are bound to immutable Git objects).
    f.put(recordPath,'working tamper');assert.equal(b.readText(recordPath),f.text);
    // A new trusted base (a later accepted commit) is a separate reader: a changed record history is refused there.
    f.put(recordPath,f.text.replace('S2','S2 ')); const later=f.commit();f.git('update-ref','refs/remotes/origin/main',later);
    assert.ok(codes(await f.load(f.base(later))).includes('ADOPTION_HISTORY_INVALID'));
});
