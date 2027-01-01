/** Inactive preflight tests. All execution evidence below is expressly fictitious test material.
 * The actual native report formats/parsers are used; no test supplies or establishes provider authority.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { bytesSha256 as sha, preflightFreshReview as preflight, INTAKE_SCHEMA }
    from '../../scripts/release/fresh-review-intake.mjs';
import { DIMENSIONS, AI_RUBRIC_VERSION } from '../src/knowledge/stars/aiReleasePolicy.js';
import { tokenOf } from '../src/knowledge/v3Release/v3Content.js';

const bytes = s => Buffer.from(typeof s === 'string' ? s : JSON.stringify(s));
const id = x => ({actor:'fixture-actor-'+x,accountableActor:'fixture-account-'+x,canonicalIdentity:'fixture-id-'+x,aliases:['fixture-alias-'+x]});
const old='a'.repeat(40), next='b'.repeat(40), policy='c'.repeat(40), registry='d'.repeat(40);
const stamp = minute => '2027-01-01T00:'+String(minute).padStart(2,'0')+':00.000Z';
function fixture(role='qa',phase='old_digest',n=1) {
    const r = { schema:INTAKE_SCHEMA,role,phase,repo:'fixture/repo',queue:sha(bytes('fixture queue')),
        unit:'P2:fixture:fixture:1',libraryId:'v3-interpretation-units',starId:tokenOf('P2:fixture:fixture:1'),
        commit:phase==='new_digest'?next:old,digest:sha(bytes(phase==='new_digest'?'next':'old')),
        source:'',bundle:'',rubric:'',rubricVersion:role==='editorial'?AI_RUBRIC_VERSION:'fixture-rubric/'+role+'/1',
        profileId:'fixture-profile-'+n,provider:'google',model:'gemini-4-carbon-high',identity:id(n),
        assignment:'fixture-assignment-'+n,session:'fixture-session-'+n,task:'fixture-task-'+n,turn:'fixture-turn-'+n,
        execution:'fixture-execution-'+n,reviewedAt:stamp(n===1?10:30),
        verdict:role==='qa'?'defect_confirmed':role==='editorial'?'approved':'analysis_only',reportSha256:'',qaReceipt:null };
    const c = { sourceBytes:bytes('fixture source'),bundleBytes:bytes('fixture bundle'),
        rubricBytes:bytes('fixture rubric '+role),executionEvidenceBytes:bytes('NOT HOST EVIDENCE '+n),priorEvents:[] };
    for(const k of ['source','bundle','rubric'])r[k]=sha(c[k+'Bytes']);
    let report;
    if(role==='qa')report={schema:'b3.v3-qa-finding/1',libraryId:r.libraryId,unitId:r.unit,starId:r.starId,
        reviewedDigest:r.digest,bundleSha256:r.bundle,allegedDefect:'Illustrative alleged defect',
        verdict:r.verdict,findings:[{defect:'Illustrative defect',evidence:'Fixture evidence',severity:'HIGH',servingUnsafe:true}],
        recommendedFix:'Illustrative fix',fixNeedsConditionChange:false,
        reviewer:{kind:'ai-agent',provider:r.provider,model:r.model,agentId:r.identity.actor},reviewedAt:r.reviewedAt};
    if(role==='editorial')report={schema:'b3.ai-review-report/1',libraryId:r.libraryId,starId:r.starId,reviewedDigest:r.digest,
        profileId:r.profileId,model:r.model,rubricVersion:r.rubricVersion,reviewedAt:r.reviewedAt,decision:r.verdict,
        dimensions:Object.fromEntries(DIMENSIONS.map(d=>[d,{verdict:'PASS',findings:[]}])),
        summary:'Illustrative report',provenanceEvidence:'Fixture claim, NOT model provenance',
        unresolved:{sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'}};
    if(role==='domain') { r.unit='fixture-domain-unit';r.libraryId=null;r.starId=null;report='Illustrative primary/adversarial analysis '+n; }
    c.reportBytes=bytes(report);r.reportSha256=sha(c.reportBytes);
    const a={id:r.assignment,...Object.fromEntries(['role','phase','repo','queue','unit','libraryId','starId','commit',
        'digest','source','bundle','rubric','rubricVersion'].map(k=>[k,r[k]])),issuedAt:stamp(n===1?5:25),
        hold:false,authorIdentities:[id('author')],authorSessions:['fixture-author-session'],
        oldDigest:null,transitionId:null,domainRecordSha256:null};
    const p={id:r.profileId,...Object.fromEntries(['role','provider','model','rubric','rubricVersion','identity'].map(k=>[k,structuredClone(r[k])])),
        tier:role==='editorial'?'default':null,registeredAt:stamp(1),registryCommit:registry,policyCommit:policy};
    const e={...Object.fromEntries(['role','assignment','task','turn','execution','session','provider','bundle','reportSha256','identity'].map(k=>[k,structuredClone(r[k])])),
        requestedModel:r.model,executedModel:r.model,status:'COMPLETED',fallback:false,startedAt:stamp(n===1?6:26),
        completedAt:r.reviewedAt,executionEvidenceSha256:sha(c.executionEvidenceBytes)};
    c.trust={repo:r.repo,queue:r.queue,acceptedBase:old,policyCommit:policy,registryCommit:registry,now:stamp(40),
        maxAgeMs:86400000,profiles:[p],assignments:[a],completed:[e],transitions:[]};
    return {r,c,a,p,e,report,run:()=>preflight(r,c),repin:()=>{
        c.reportBytes=bytes(report);r.reportSha256=e.reportSha256=sha(c.reportBytes);
    }};
}
function chain() {
    const q=fixture(), oldEvent=q.run().event;
    const f=fixture('editorial','new_digest',2);
    f.r.qaReceipt=oldEvent.receipt;f.a.oldDigest=q.r.digest;f.a.transitionId='fixture-transition';
    f.c.priorEvents=[oldEvent];f.c.revisionEvidenceBytes=bytes('fixture revision bytes');
    f.c.trust.transitions=[{id:f.a.transitionId,repo:f.r.repo,queue:f.r.queue,unit:f.r.unit,libraryId:f.r.libraryId,starId:f.r.starId,
        oldCommit:q.r.commit,newCommit:f.r.commit,oldDigest:q.r.digest,newDigest:f.r.digest,oldSource:q.r.source,newSource:f.r.source,
        oldBundle:q.r.bundle,newBundle:f.r.bundle,oldAssignment:q.r.assignment,newAssignment:f.r.assignment,
        qaReceipt:oldEvent.receipt,revisionAt:stamp(20),revisionEvidenceSha256:sha(f.c.revisionEvidenceBytes)}];
    return {q,f,t:f.c.trust.transitions[0]};
}
function domainPair(){
    const p=fixture('domain','domain_primary',1),a=fixture('domain','domain_adversarial',2);
    const rec={id:p.r.unit,schema:'b3.ai-delegated-domain-decision/1',decisionKind:'AI_DELEGATED_DOMAIN_DECISION',
        reviewedCommit:old,decisionRef:{specSha256:p.r.digest},analyses:{
            primary:{role:'PRIMARY_ANALYSIS',agentId:p.r.identity.actor,model:p.r.model,path:'docs/fixture-primary.md',sha256:p.r.reportSha256},
            adversarial:{role:'INDEPENDENT_ADVERSARIAL_REVIEW',agentId:a.r.identity.actor,model:a.r.model,path:'docs/fixture-adversarial.md',sha256:a.r.reportSha256}}};
    for(const f of [p,a]){f.c.domainSpecBytes=bytes('old');f.c.domainRecordBytes=bytes(rec);f.a.domainRecordSha256=sha(f.c.domainRecordBytes);}
    a.c.priorEvents=[p.run().event];
    return {p,a,rec};
}
test('native QA report shape and raw pins produce a nonauthorizing proposal only',()=>{
    const f=fixture(), x=f.run();
    assert.equal(x.status,'STRUCTURALLY_VALID_PENDING_AUTHORITY');
    for(const k of ['publication','authority','sourceAuthentication','rights','registration'])assert.equal(x[k],false);
    assert.deepEqual(f.c.priorEvents,[]); // no writes
    assert.equal(x.event.receipt,f.run().event.receipt);
});
test('native editorial approval and separate QA→new digest adapter paths',()=>{
    assert.equal(fixture('editorial','candidate_digest').run().event.verdict,'approved');
    const {f}=chain();assert.equal(f.run().event.role,'editorial');
});
test('native domain analysis pinned separately from the decision record',()=>{
    const {p,a}=domainPair();assert.equal(p.run().event.phase,'domain_primary');assert.equal(a.run().event.phase,'domain_adversarial');
});
const bad=(name,mutate,code,builder=fixture)=>test(name,()=>{const f=builder();mutate(f);assert.throws(f.run,new RegExp(code));});
bad('missing independent trust snapshot',f=>delete f.c.trust,'TRUST_CONTEXT');
bad('missing durable-state input',f=>delete f.c.priorEvents,'REPLAY_STATE_REQUIRED');
bad('body byte alteration (whitespace also matters)',f=>f.c.reportBytes=Buffer.concat([f.c.reportBytes,bytes(' ')]),'RAW_BYTES_PIN_MISMATCH');
bad('altered evidence bytes',f=>f.c.executionEvidenceBytes=bytes('different'),'RAW_BYTES_PIN_MISMATCH');
bad('altered rubric bytes',f=>f.c.rubricBytes=bytes('different'),'RAW_BYTES_PIN_MISMATCH');
bad('altered source bytes',f=>f.c.sourceBytes=bytes('different'),'RAW_BYTES_PIN_MISMATCH');
bad('altered bundle bytes',f=>f.c.bundleBytes=bytes('different'),'RAW_BYTES_PIN_MISMATCH');
bad('queued hold',f=>f.a.hold=true,'ASSIGNMENT_BINDING');
bad('unbound source pin',f=>f.a.source='f'.repeat(64),'ASSIGNMENT_BINDING');
bad('same registration and policy commit',f=>f.c.trust.policyCommit=f.c.trust.registryCommit,'TRUST_CONTEXT');
bad('profile from different policy',f=>f.p.policyCommit='f'.repeat(40),'PRIOR_ROLE_REGISTRATION');
bad('cross role profile',f=>f.p.role='editorial','PRIOR_ROLE_REGISTRATION');
bad('provider mismatch even with rebuilt claims',f=>{f.r.provider=f.p.provider=f.e.provider='unregistered-provider';f.report.reviewer.provider=f.r.provider;f.repin();},'QA_MODEL_POLICY');
for(const model of ['gpt-6.2-astra','gpt-6.3-astra','gpt-6-astra'])bad(model+' owner-authorized but still policy pending',f=>{
    f.r.model=f.p.model=f.e.requestedModel=f.e.executedModel=f.report.reviewer.model=model;f.repin();
},'ASTRA_ROLE_POLICY_PENDING');
bad('unlisted similarly named model',f=>{f.r.model=f.p.model=f.e.requestedModel=f.e.executedModel=f.report.reviewer.model='gpt-6-fake';f.repin();},'QA_MODEL_POLICY');
bad('requested model alone is insufficient',f=>delete f.e.executedModel,'COMPLETED_EXECUTION_BINDING');
bad('runtime fallback',f=>f.e.fallback=true,'COMPLETED_EXECUTION_BINDING');
bad('incomplete execution',f=>f.e.status='FAILED','COMPLETED_EXECUTION_BINDING');
bad('task turn mismatch',f=>f.e.turn='other-turn','COMPLETED_EXECUTION_BINDING');
bad('completion report mismatch',f=>f.e.reportSha256='f'.repeat(64),'COMPLETED_EXECUTION_BINDING');
bad('duplicate trusted execution',f=>f.c.trust.completed.push(structuredClone(f.e)),'TRUST_DUPLICATE');
bad('registration issued too late',f=>f.p.registeredAt=f.a.issuedAt,'TIME_BINDING');
bad('stale review',f=>f.c.trust.now='2027-01-03T00:40:00.000Z','TIME_BINDING');
bad('future review',f=>f.c.trust.now=stamp(6),'TIME_BINDING');
bad('invalid timestamp accepted by Date parser alone',f=>f.r.reviewedAt='2027-02-30T00:10:00.000Z','PROPOSAL_SHAPE');
bad('author alias collision',f=>f.a.authorIdentities[0].aliases.push(f.r.identity.accountableActor),'SELF_REVIEW');
bad('swapped reviewer actor and author accountable actor',f=>f.a.authorIdentities[0].accountableActor=f.r.identity.actor,'SELF_REVIEW');
bad('author same session',f=>f.a.authorSessions.push(f.r.session),'SELF_REVIEW');
bad('refuted QA report cannot establish finding',f=>{f.r.verdict=f.report.verdict='defect_refuted';f.repin();},'QA_REPORT_BINDING');
bad('QA valid JSON but missing concrete evidence',f=>{f.report.findings[0].evidence='';f.repin();},'QA_NOT_CONFIRMING');
bad('QA no MEDIUM/HIGH finding',f=>{f.report.findings[0].severity='LOW';f.repin();},'QA_NOT_CONFIRMING');
bad('QA attempts source status claim',f=>{f.report.sourceAuthentication='AUTHENTICATED';f.repin();},'QA_REPORT_SCHEMA');
bad('native editorial source status claim',f=>{f.report.unresolved.rights='CLEARED';f.repin();},'AI_REPORT_CLAIMS_STATUS',()=>fixture('editorial','candidate_digest'));
bad('native editorial approval with blocking finding',f=>{f.report.dimensions.source_fidelity.findings=[{severity:'HIGH',text:'defect'}];f.repin();},'EDITORIAL_BLOCKING_FINDING',()=>fixture('editorial','candidate_digest'));
bad('editorial escalation requires reason',f=>{f.r.model=f.p.model=f.e.requestedModel=f.e.executedModel=f.report.model='gemini-4-carbon-medium';f.p.tier='escalation';f.repin();},'EDITORIAL_ESCALATION_REASON',()=>fixture('editorial','candidate_digest'));
bad('editorial tier mismatch',f=>f.p.tier='escalation','EDITORIAL_MODEL_POLICY',()=>fixture('editorial','candidate_digest'));
bad('editorial cannot use domain report as native report',f=>{f.c.reportBytes=bytes('domain analysis');f.r.reportSha256=f.e.reportSha256=sha(f.c.reportBytes);},'AI_REPORT_MALFORMED',()=>fixture('editorial','candidate_digest'));
bad('replay event with same completed execution/session/item',f=>f.c.priorEvents.push(f.run().event),'REPLAY');
bad('persisted replay across reconstructed state and queue',f=>{
    f.c.priorEvents=[JSON.parse(JSON.stringify(fixture().run().event))];
    f.r.queue=f.a.queue=f.c.trust.queue=sha(bytes('another queue'));
    f.r.assignment=f.a.id=f.e.assignment='another assignment';
    for(const k of ['task','turn','session','execution'])f.r[k]=f.e[k]='other '+k;
},'REPLAY');
bad('cross-role same task and turn fail, even with different session/execution',f=>{
    f.c.priorEvents=[fixture().run().event];f.r.task=f.e.task='fixture-task-1';f.r.turn=f.e.turn='fixture-turn-1';
},'REPLAY',()=>fixture('editorial','candidate_digest',2));
bad('prior event duplicate corruption fails closed',f=>{const e=f.run().event;f.c.priorEvents=[e,e];},'REPLAY_STATE_DUPLICATE');
for(const [name,mutate,code] of [
    ['missing prior QA',({f})=>f.c.priorEvents=[],'QA_NEW_DIGEST_CHAIN'],
    ['wrong prior QA receipt',({f})=>f.r.qaReceipt='f'.repeat(64),'QA_NEW_DIGEST_CHAIN'],
    ['cross-queue QA',({f,t})=>{f.r.queue=f.a.queue=f.c.trust.queue=t.queue=sha(bytes('other queue'));},'QA_NEW_DIGEST_CHAIN'],
    ['cross-stage reviewer alias',({q,f})=>{for(const x of [f.r,f.p,f.e])x.identity.aliases.push(q.r.identity.canonicalIdentity);},'QA_NEW_DIGEST_CHAIN'],
    ['cross-stage author session',({q,f})=>f.a.authorSessions.push(q.r.session),'QA_NEW_DIGEST_CHAIN'],
    ['same old and new commit',({f,t})=>f.r.commit=f.a.commit=t.newCommit=old,'QA_NEW_DIGEST_CHAIN'],
    ['transition binds wrong new commit',({t})=>t.newCommit='f'.repeat(40),'TRUSTED_REVISION_TRANSITION'],
    ['transition binds wrong old bundle',({t})=>t.oldBundle='f'.repeat(64),'TRUSTED_REVISION_TRANSITION'],
    ['revision evidence altered',({f})=>f.c.revisionEvidenceBytes=bytes('altered'),'RAW_BYTES_PIN_MISMATCH'],
])test(name,()=>{const x=chain();mutate(x);assert.throws(x.f.run,new RegExp(code));});
test('separate second revision cannot reuse a consumed QA receipt',()=>{
    const {f}=chain(), first=f.run().event;
    const x=chain();x.f.c.priorEvents.push(first);
    x.f.r.digest=x.f.a.digest=x.t.newDigest=x.f.report.reviewedDigest=sha(bytes('third digest'));
    x.f.r.commit=x.f.a.commit=x.t.newCommit='e'.repeat(40);
    x.f.r.assignment=x.f.a.id=x.f.e.assignment=x.t.newAssignment='third assignment';
    for(const k of ['task','turn','session','execution'])x.f.r[k]=x.f.e[k]='third '+k;
    x.f.repin();assert.throws(x.f.run,/QA_RECEIPT_REUSED/);
});
test('domain adversarial review cannot use same accountable identity',()=>{
    const {p,a}=domainPair();for(const x of [a.r,a.p,a.e])x.identity.aliases.push(p.r.identity.accountableActor);
    assert.throws(a.run,/DOMAIN_REVIEW_NOT_INDEPENDENT/);
});
test('domain analysis cannot serve as approval',()=>{
    const {a}=domainPair();a.r.verdict='approved';assert.throws(a.run,/DOMAIN_NOT_EDITORIAL/);
});
test('domain record byte or analysis path substitution refused',()=>{
    const {a,rec}=domainPair();rec.analyses.adversarial.sha256='f'.repeat(64);a.c.domainRecordBytes=bytes(rec);
    a.a.domainRecordSha256=sha(a.c.domainRecordBytes);assert.throws(a.run,/DOMAIN_ANALYSIS_BINDING/);
});

test('missing exact domain spec bytes refused',()=>{
    const {a}=domainPair();delete a.c.domainSpecBytes;assert.throws(a.run,/RAW_BYTES_PIN_MISMATCH/);
});
test('record substitution cannot link two otherwise valid domain reviews',()=>{
    const {a,rec}=domainPair();rec.leadSelection={rationale:'changed composite record'};
    a.c.domainRecordBytes=bytes(rec);a.a.domainRecordSha256=sha(a.c.domainRecordBytes);
    assert.throws(a.run,/DOMAIN_REVIEW_NOT_INDEPENDENT/);
});

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readPrivateReviewJournal as readJournal, appendPrivateReviewProposal as appendJournal }
    from '../../scripts/release/fresh-review-journal.mjs';
function journalTest(name,fn,options={}){
    test(name,options,()=>{
        const dir=fs.mkdtempSync(path.join(os.tmpdir(),'b3-review-preflight-'));
        try{fn(dir);}finally{fs.rmSync(dir,{recursive:true,force:true});}
    });
}
function journalInputs(f){const {priorEvents,...inputs}=f.c;return inputs;}
journalTest('actual append-only journal persists replay state across fresh reads and rejects re-use',dir=>{
    const q=fixture(), saved=appendJournal(dir,null,q.r,journalInputs(q));
    assert.equal(saved.sequence,1);assert.equal(saved.authority,false);
    const fresh=readJournal(dir,saved.head);assert.deepEqual(fresh.events,[saved.event]);
    assert.throws(()=>appendJournal(dir,saved.head,q.r,journalInputs(q)),/REPLAY/);
    assert.throws(()=>appendJournal(dir,null,q.r,journalInputs(q)),/JOURNAL_EXPECTED_HEAD_MISMATCH/);
    assert.equal(fs.readdirSync(dir).length,1);
});
journalTest('actual journal records only the structured event, and chains QA to new digest',dir=>{
    const {q,f}=chain();
    const first=appendJournal(dir,null,q.r,journalInputs(q));
    const second=appendJournal(dir,first.head,f.r,journalInputs(f));
    assert.equal(second.sequence,2);assert.equal(second.authority,false);
    const state=readJournal(dir,second.head);assert.equal(state.events.length,2);
    assert.equal(state.events[1].qaReceipt,state.events[0].receipt);
    for(const file of fs.readdirSync(dir)){
        const raw=fs.readFileSync(path.join(dir,file),'utf8');
        assert.ok(!raw.includes('NOT HOST EVIDENCE')&&!raw.includes('Fixture evidence'));
    }
});
journalTest('malformed proposals leave journal unchanged',dir=>{
    const q=fixture();q.e.fallback=true;
    assert.throws(()=>appendJournal(dir,null,q.r,journalInputs(q)),/COMPLETED_EXECUTION_BINDING/);
    assert.deepEqual(fs.readdirSync(dir),[]);
});
journalTest('caller cannot supply its own replay history to journal',dir=>{
    const q=fixture();assert.throws(()=>appendJournal(dir,null,q.r,q.c),/JOURNAL_CALLER_HISTORY_FORBIDDEN/);
});
journalTest('existing lock refused; never deleted automatically',dir=>{
    fs.mkdirSync(path.join(dir,'.lock'));
    assert.throws(()=>readJournal(dir,null),/JOURNAL_LOCKED_NO_AUTOMATIC_RECOVERY/);
    assert.ok(fs.statSync(path.join(dir,'.lock')).isDirectory());
});
journalTest('altered stored event bytes fail closed',dir=>{
    const q=fixture(),x=appendJournal(dir,null,q.r,journalInputs(q));
    const f=path.join(dir,fs.readdirSync(dir)[0]);fs.appendFileSync(f,' ');
    assert.throws(()=>readJournal(dir,x.head),/JOURNAL_HASH_MISMATCH/);
});
journalTest('deletion cannot reset a protected expected head',dir=>{
    const q=fixture(),x=appendJournal(dir,null,q.r,journalInputs(q));
    fs.unlinkSync(path.join(dir,fs.readdirSync(dir)[0]));
    assert.throws(()=>readJournal(dir,x.head),/JOURNAL_EXPECTED_HEAD_MISMATCH/);
});
journalTest('hardlinked event refused',dir=>{
    const q=fixture(),x=appendJournal(dir,null,q.r,journalInputs(q)),extra=dir+'-link';
    try{fs.linkSync(path.join(dir,fs.readdirSync(dir)[0]),extra);
        assert.throws(()=>readJournal(dir,x.head),/JOURNAL_UNSAFE_ENTRY/);
    }finally{if(fs.existsSync(extra))fs.unlinkSync(extra);}
});
journalTest('symlinked event refused',dir=>{
    const q=fixture(),x=appendJournal(dir,null,q.r,journalInputs(q)),f=path.join(dir,fs.readdirSync(dir)[0]);
    const extra=dir+'-original';
    try{fs.renameSync(f,extra);fs.symlinkSync(extra,f);assert.throws(()=>readJournal(dir,x.head),/JOURNAL_UNSAFE_ENTRY/);}
    finally{if(fs.existsSync(extra))fs.unlinkSync(extra);}
},{skip:process.platform==='win32'});
journalTest('non-private journal directory rejected on POSIX',dir=>{
    fs.chmodSync(dir,0o755);
    assert.throws(()=>readJournal(dir,null),/JOURNAL_PRIVATE_PERMISSIONS_REQUIRED/);
},{skip:process.platform==='win32'});

test('proposal schema enumerates every exact fixture envelope key',()=>{
    const schema=JSON.parse(fs.readFileSync(new URL('../../scripts/release/fresh-review-proposal.schema.json',import.meta.url),'utf8'));
    for(const f of [fixture(),fixture('editorial','candidate_digest'),fixture('domain','domain_primary')]){
        assert.deepEqual(Object.keys(f.r).sort(),[...schema.required].sort());
        assert.equal(schema.additionalProperties,false);
    }
});

test('QA receipt cannot be transplanted to another star token with unchanged unit and digest',()=>{
    const {f}=chain();
    f.r.starId=f.a.starId=f.report.starId=tokenOf('P2:other:other:1');
    f.repin();assert.throws(f.run,/ROLE_TARGET_BINDING/);
});
test('QA receipt cannot be transplanted to another canonical unit and star',()=>{
    const {f,t}=chain();
    f.r.unit=f.a.unit=t.unit='P2:other:other:1';
    f.r.starId=f.a.starId=f.report.starId=t.starId=tokenOf(f.r.unit);
    f.repin();assert.throws(f.run,/QA_NEW_DIGEST_CHAIN/);
});
test('new-digest editorial may not switch the old V3 library',()=>{
    const {f}=chain();
    f.r.libraryId=f.a.libraryId=f.report.libraryId='other-library';
    f.repin();assert.throws(f.run,/ROLE_TARGET_BINDING/);
});
test('transition independently pins the original library and canonical star',()=>{
    const {f,t}=chain();t.starId=tokenOf('P2:other:other:1');
    assert.throws(f.run,/TRUSTED_REVISION_TRANSITION/);
});
test('journal event must retain library/star lineage; old incomplete event refused',()=>{
    const {f}=chain();
    const [prior]=f.c.priorEvents;delete prior.starId;
    assert.throws(f.run,/REPLAY_STATE_INVALID/);
});
test('domain adversarial assignment and completion cannot predate primary',()=>{
    const {a}=domainPair();
    a.a.issuedAt=stamp(5);a.e.startedAt=stamp(6);a.r.reviewedAt=a.e.completedAt=stamp(7);
    assert.throws(a.run,/DOMAIN_REVIEW_NOT_AFTER_PRIMARY/);
});
test('domain adversarial must be commissioned strictly after primary completion',()=>{
    const {a,p}=domainPair();a.a.issuedAt=p.r.reviewedAt;
    assert.throws(a.run,/DOMAIN_REVIEW_NOT_AFTER_PRIMARY/);
});
