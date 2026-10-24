// Engineering scope regressions against recorded evidence; never historical authentication or approval.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { ROOT, PROPOSAL_PATH, loadProposal, deriveCandidate, validateProposal } from './validate-proposal.mjs';
import { assemble } from '../supporting-stars-v1/assemble-supporting-stars.mjs';
import { contentDigestOf } from '../../../../backend/src/knowledge/stars/supportingStarContent.js';

const source = relative => fs.readFileSync(path.join(ROOT, relative), 'utf8').replace(/\r\n/g, '\n');
const packetPath = 'docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json';
const packet = JSON.parse(source(packetPath));
const original = packet.records[7];
const proposal = loadProposal();
const clone = () => structuredClone(proposal);
// Updating the candidate content/digest must NOT hide lost qualifiers or an unsupported classification.
const regenerate = p => { const value = deriveCandidate(p, original); p.candidatePublicContent = value.content; p.candidateContentDigest = value.digest; return p; };
const rejected = (p, pattern) => { const problems = validateProposal(p); assert.ok(problems.length > 0); if (pattern) assert.match(problems.join('\n'), pattern); };
const line = (id) => { const ref = proposal.evidence.find(item => item.id === id); return source(ref.path).replace(/\n$/, '').split('\n').slice(ref.startLine - 1, ref.endLine).join('\n'); };

test('valid proposal is isolated, derives all six sections and changes only the candidate digest', () => {
    assert.deepEqual(validateProposal(proposal), []);
    const derived = deriveCandidate(proposal, original);
    assert.deepEqual(derived.content.sections.map(s => s.key), ['overview','favourable','unfavourable','conditions','disputes','limitations']);
    assert.equal(derived.digest, contentDigestOf(derived.content));
    assert.notEqual(derived.digest, original.contentDigest);
    assert.equal(original.contentDigest, '3373bf190a4ef073fd17becb41ec1dd491e7ca3e54172cc09182ee7adf8910b3');
    assert.equal(original.sourceRevision, 'eafa0040a6a6d0e2cd1d10f2615159645dd5948b0799a6b034b3078d50a4ed5d');
    assert.equal(proposal.canonicalActivation, false);
});

test('V02 independently recorded clauses separate illness, empty fame and wandering', () => {
    assert.match(line('illness'), /陷地獨守加殺帶疾，亦能延壽/u);
    assert.match(line('empty-fame-qing'), /昌曲陷宮.*虛譽.*羊陀空劫/u);
    assert.match(line('toil-qing'), /昌曲破軍臨虎兔殺羊沖破奔波.*寅卯/u);
    assert.match(line('toil-ming'), /定奔波.*\[午\/寅\?\]卯/u);
    assert.deepEqual(proposal.scopes.illness.requirements, ['fallen','alone','malefics']);
    assert.equal(proposal.scopes.emptyFame.subject, 'chang_qu_pair');
    assert.deepEqual(proposal.scopes.wandering.qingBranches, ['dan','mao']);
    assert.equal(proposal.scopes.wandering.attackConjunctionState, 'UNRESOLVED_NO_BOOLEAN_RULE');
    assert.equal(proposal.scopes.wandering.mingBranchState, 'UNRESOLVED');
    assert.notEqual(proposal.scopes.illness.outcome, proposal.scopes.wandering.outcome);
});

for (const [label, mutate] of [
    ['generic hãm/malefic overview', p => { p.proposedEditorial.overviewVi = 'Văn Xương hãm gặp sát tinh thì vất vả, phiêu bạt.'; }],
    ['adverse meaning removed', p => { p.proposedEditorial.unfavourableVi.splice(3, 1); }],
    ['illness and toil merged', p => { p.proposedEditorial.unfavourableVi[0] += ' Trường hợp nào cũng bôn ba.'; }],
    ['invented AND connective', p => { p.proposedEditorial.unfavourableVi[3] = p.proposedEditorial.unfavourableVi[3].replace('sát/Kình Dương', 'sát tinh và Kình Dương'); }]
]) test('V02 rejects regenerated wording regression: ' + label, () => rejected(regenerate(mutateReturn(mutate)), /wording/));
function mutateReturn(mutate) { const p = clone(); mutate(p); return p; }

test('V02 rejects missing branches, attacking condition or pair scope even when prose/digest unchanged', () => {
    for (const [key, value] of [['qingBranches',[]],['attack','any_malefic'],['subject','van_xuong'],['mingBranchState','RESOLVED']]) {
        const p = clone(); p.scopes.wandering[key] = value; rejected(p, /scope/);
    }
});

test('V03 literal sources require commentary context, Qing-only named trio and separate civil/military reading', () => {
    assert.match(line('versatile-qing'), /四墓，卯酉巳亥身命。論三方科權祿/u);
    assert.match(line('versatile-ming'), /四墓卯酉巳亥身命論三方/u);
    assert.doesNotMatch(line('versatile-ming'), /科權祿/u);
    assert.match(line('civil-military-qing'), /文正兼備/u);
    assert.match(line('civil-military-ming'), /文武兼備/u);
    assert.deepEqual(proposal.scopes.versatility.commentaryTerms, ['tu_mo','mao','dau','ti','hoi','than_menh','tam_phuong']);
    assert.deepEqual(proposal.scopes.versatility.qingAdditionalTerms, ['khoa','quyen','loc']);
    assert.deepEqual(proposal.scopes.versatility.mingAdditionalTerms, []);
    assert.notDeepEqual(proposal.scopes.versatility.evidence, proposal.scopes.civilMilitary.evidence);
});

test('V03 rejects regenerated co-star-only prose and conflated favourable clauses', () => {
    for (const text of ['Cùng Vũ Khúc thì học rộng, giỏi nhiều việc.', 'Cùng Vũ Khúc là văn võ kiêm toàn và học rộng.']) {
        const p = clone(); p.proposedEditorial.favourableVi[1] = text; rejected(regenerate(p), /wording/);
    }
    for (const key of ['commentaryTerms','qingAdditionalTerms','mingAdditionalTerms','conjunctionState']) {
        const p = clone(); p.scopes.versatility[key] = key === 'conjunctionState' ? 'AND_RULE' : ['vu_khuc']; rejected(p, /scope/);
    }
});

test('V04 retains attestation uncertainty and does not substitute another traditional grouping', () => {
    assert.equal(original.classification.groupAttested, false);
    assert.equal(original.classification.groupVi, null);
    assert.match(line('classification-1'), /六夾.*紫府左右昌曲魁鉞科權祿日月/u);
    assert.match(line('classification-4'), /一十八星/u);
    assert.equal(proposal.scopes.classification.decision, 'OMIT_UNSUPPORTED_PUBLIC_GROUP_ASSERTION');
    assert.equal(proposal.scopes.classification.notConclusion, 'NOT_PROOF_GROUP_IS_FALSE');
    assert.equal(proposal.candidatePublicContent.facts.classification.groupVi, null);
    for (const claim of ['Văn Xương thuộc Lục cát.', 'Văn Xương thuộc nhóm sáu sao cát đã được xác minh.']) {
        const p = clone(); p.proposedEditorial.overviewVi += claim; rejected(regenerate(p), /wording|group assertion/);
    }
});

test('all unaffected facts, themes, neutral/negative scopes, conditions and disputes remain original', () => {
    const derived = deriveCandidate(proposal, original);
    assert.deepEqual(derived.content.facts, original.publicContent.facts);
    for (const key of ['conditions','disputes']) assert.deepEqual(derived.content.sections.find(s => s.key === key), original.publicContent.sections.find(s => s.key === key));
    assert.deepEqual(proposal.proposedEditorial.limitationsVi.slice(0,2), original.editorial.limitationsVi.slice(0,2));
    assert.deepEqual(derived.content.facts.themes.map(t => [t.key,t.polarity,t.conditional,t.disputed]), original.publicContent.facts.themes.map(t => [t.key,t.polarity,t.conditional,t.disputed]));
    const before = structuredClone(packet); deriveCandidate(proposal, original); assert.deepEqual(packet,before);
    assert.equal(packet.records.filter(r => r.starId !== 'van_xuong').length, 11);
});

test('wrong target/version/schema, injected activation and unexpected editorial keys fail closed', () => {
    for (const mutate of [p=>{p.original.starId='van_khuc';},p=>{p.libraryId='star-library-v2';},p=>{p.schema='b3.unknown/9';},p=>{p.publication='RELEASED';},p=>{p.canonicalActivation=true;},p=>{p.original.sourceRevision='a'.repeat(64);},p=>{p.proposedEditorial.conditionsVi=['unrequested'];},p=>{p.proposedEditorial.author='human';},p=>{p.extra=true;}]) {
        const p=clone(); mutate(p); rejected(p);
    }
});

test('malformed/empty prose, missing sections and tampered candidate digest fail canonical validation', () => {
    for (const mutate of [p=>{p.proposedEditorial.overviewVi='';},p=>{p.proposedEditorial.favourableVi=[];},p=>{p.proposedEditorial.unfavourableVi[0]=123;},p=>{p.candidatePublicContent.sections.pop();},p=>{p.candidateContentDigest='f'.repeat(64);},p=>{p.candidatePublicContent.facts.classification.groupVi='invented';}]) { const p=clone(); mutate(p); rejected(p); }
    for(const p of [null,[],{},'bad']) rejected(p);
});

test('invented/missing/duplicate/redirected locators and changed spans cannot masquerade as existing evidence', () => {
    for(const mutate of [p=>{p.evidence.pop();},p=>{p.evidence[1]=p.evidence[0];},p=>{p.evidence[0].path='../outside';},p=>{p.evidence[0].startLine=370;},p=>{p.evidence[0].lfSha256='a'.repeat(64);},p=>{p.evidence[0].family='INDEPENDENT_NEW';},p=>{p.traceability[0].finding='V-01';}]) { const p=clone();mutate(p);rejected(p); }
    const sourcePath=proposal.evidence[0].path;
    const problems=validateProposal(proposal,{read:rel=>rel===sourcePath?source(rel).replace('殺羊沖破奔波','changed'):source(rel)});
    assert.match(problems.join('\n'),/Source file hash mismatch|Source span hash mismatch/);
});

test('input mutations and pin rewriting cannot change frozen content, ledgers or artifact state', () => {
    for(const file of Object.keys(proposal.filePins)) {
        assert.match(validateProposal(proposal,{read:rel=>source(rel)+(rel===file?' ': '')}).join('\n'),/input changed/);
    }
    const p=clone(); p.filePins[packetPath]='a'.repeat(64); rejected(p,/pins/);
    assert.equal(execFileSync('git',['diff',proposal.baseline,'--name-only','--','docs/knowledge/research/supporting-stars-v1','docs/knowledge/releases','backend/src/knowledge/stars','frontend'],{cwd:ROOT,encoding:'utf8'}),'');
});

test('V01, image, rights, missing policy and genuine human review blockers cannot be silently cleared', () => {
    for(const key of Object.keys(proposal.remainingBlockers)) {const p=clone();p.remainingBlockers[key]='RESOLVED';rejected(p,/blockers/);}
});

test('read-only validation and canonical derivation are deterministic and leave all input bytes unchanged', () => {
    const before=Object.fromEntries(Object.keys(proposal.filePins).map(file=>[file,source(file)]));
    assert.deepEqual(deriveCandidate(proposal,original),deriveCandidate(proposal,original));
    assert.deepEqual(validateProposal(proposal),validateProposal(proposal));
    assert.deepEqual(Object.fromEntries(Object.keys(before).map(file=>[file,source(file)])),before);
});

test('CLI accepts no write/output/approval flags and does not leak proposed paragraphs on failure', () => {
    for(const flags of [['--write'],['--output','frontend/public'],['--approve']]) {
        const result=spawnSync(process.execPath,[path.join(ROOT,PROPOSAL_PATH.replace('EDITORIAL_PROPOSAL.json','validate-proposal.mjs')),...flags],{encoding:'utf8'});
        assert.equal(result.status,1);assert.equal(result.stdout,'');assert.doesNotMatch(result.stderr,/Sách cổ|Riêng câu/);
    }
});


test('isolated assembler proves one-record content scope but a global editorial version bump affects all12 identities', () => {
    const evidence=JSON.parse(source('docs/knowledge/research/supporting-stars-v1/inputs/source-evidence.json'));
    const editorial=JSON.parse(source('docs/knowledge/research/supporting-stars-v1/inputs/editorial-vi.json'));
    const input=structuredClone(editorial);
    Object.assign(input.stars.find(record=>record.starId==='van_xuong'),structuredClone(proposal.proposedEditorial));
    const scoped=assemble({evidence,editorial:input,root:ROOT}).packet;
    for(const record of scoped.records) {
        if(record.starId==='van_xuong') assert.equal(record.contentDigest,proposal.candidateContentDigest);
        else assert.deepEqual(record,packet.records.find(original=>original.starId===record.starId));
    }
    input.version=proposal.candidateEditorialVersion;
    const bumped=assemble({evidence,editorial:input,root:ROOT}).packet;
    assert.equal(bumped.records.filter(record=>record.editorialVersion!==packet.records.find(original=>original.starId===record.starId).editorialVersion).length,12);
    assert.equal(bumped.records.filter(record=>record.sourceRevision!==packet.records.find(original=>original.starId===record.starId).sourceRevision).length,12);
    assert.deepEqual(JSON.parse(source('docs/knowledge/research/supporting-stars-v1/inputs/editorial-vi.json')),editorial);
});

test('human-readable candidate cannot drift from the canonical-derived proposal', () => {
    const file=PROPOSAL_PATH.replace('EDITORIAL_PROPOSAL.json','PROPOSED_WORDING.md');
    assert.match(validateProposal(proposal,{read:relative=>source(relative)+(relative===file?'changed':'')}).join('\n'),/Human-readable wording/);
});


test('traceability binds each source to its own clause and cannot conflate adverse/versatility variants', () => {
    const adverse=proposal.traceability.find(row=>row.finding==='V-02');
    const favourable=proposal.traceability.find(row=>row.finding==='V-03');
    assert.deepEqual(adverse.evidenceBindings.illness,['overview:0','unfavourable:0']);
    assert.deepEqual(adverse.evidenceBindings['empty-fame-qing'],['overview:0','unfavourable:1']);
    assert.deepEqual(adverse.evidenceBindings['toil-qing'],['overview:0','unfavourable:3']);
    assert.deepEqual(favourable.evidenceBindings['versatile-qing'],['favourable:1']);
    assert.deepEqual(favourable.evidenceBindings['civil-military-qing'],['favourable:2']);
    const p=clone();p.traceability[0].evidenceBindings.illness.push('unfavourable:3');rejected(p,/traceability/);
});
