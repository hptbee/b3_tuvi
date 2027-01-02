// Test-only successor proof. The two archived Wave 26 builders are also
// executed unchanged at their accepted fd2e436a snapshot by the parent suite.
// This runner verifies the separate Scope-009 and Phase13 private draft successors;
// no historical artifact or current publication authority is modified.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {
    buildFdP328HandoffArtifact, buildTier1AndTier2CohortsArtifact,
    buildWave26MasterArtifact, sha256Canonical,
} from '../../../docs/engineering/research-wave26/formation-lifecycle-and-pilots/build-and-verify.mjs';
import {buildWave26ControlledSynthesisArtifact} from '../../../docs/engineering/research-wave26/controlled-synthesis-and-handoffs/build-and-verify.mjs';
import {collectForbiddenEvaluativeKeys} from '../../../docs/engineering/research-wave24/formations-gaps-and-parity/build-and-verify.mjs';
import {datedEventProblems} from '../../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import {evaluateTenLevelControlledSynthesis} from '../../private/integrationHub/multiLevelSynthesisV26.js';
import {reconcile63FormationCatalogLifecycle} from '../../private/formationsV3Ext/canonicalLifecycleEngine.js';
import {defaultV3Release, loadPublishedDomainAuthority} from '../../src/knowledge/v3Release/v3Runtime.js';
import {HISTORICAL, LIVE, NEW_CANDIDATE_IDS, readHistoricalArtifact, readHistoricalLedger, assertHistoricalReleaseCheckpoint, assertWithheldOnlySuccessor} from './phase13ReleaseCheckpoint.mjs';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const read = p => readFileSync(path.join(ROOT,p));
const json = p => JSON.parse(read(p));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const git = (...args) => execFileSync('git', ['--no-replace-objects','-c','core.commitGraph=false',...args], {
    cwd:ROOT, stdio:['ignore','pipe','pipe'], timeout:120000, maxBuffer:64*1024*1024,
});
const expectLive=json('backend/scripts/testSupport/wave26VerifiedLiveSuccessor.json');
assert.equal(expectLive.schema,'b3.test.wave26-verified-live-successor/1');
assert.equal(expectLive.historicalHead,'fd2e436a4b0a9023782a28e009a58888f9455b1b');
assert.equal(expectLive.verifiedLiveHead,'03a0018a0f7f92f65162a86a67b62467c24e59bc');
git('merge-base','--is-ancestor',expectLive.historicalHead,'HEAD');
assert.equal(expectLive.verifiedBackendBase,'7b0438064d85a2ae7d72faff5c0c5cca07608b9e');
git('merge-base','--is-ancestor',expectLive.verifiedBackendBase,'HEAD');
const releasePath='backend/src/knowledge/v3Release/v3-release.v1.json';
const ledgerPath='docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json';
const oldRelease=git('show',expectLive.historicalHead+':'+releasePath);
assert.equal(sha(oldRelease),expectLive.historicalReleaseSha256);
// Authenticate the original accepted-main live successor separately. Do not
// replace its JSON, figures, or review provenance with a private draft.
const acceptedHead='0f96d3ff79fc2c26bf278a2ceb37cdaecead7dbc';
git('merge-base','--is-ancestor',acceptedHead,'HEAD');
const acceptedReleaseRaw=git('show',acceptedHead+':'+releasePath);
const acceptedLedgerRaw=git('show',acceptedHead+':'+ledgerPath);
assert.equal(sha(acceptedReleaseRaw),expectLive.liveReleaseSha256);
assert.equal(sha(acceptedLedgerRaw),expectLive.liveLedgerSha256);
const actualReleaseRaw=read(releasePath), actualLedgerRaw=read(ledgerPath);
const draftReleaseSha='db99224699b9870ed966fb02b439f5267e823c68849a6e7638fc989e989e81a2';
const draftLedgerSha='5a3ab98a9c6a46075e5c368b1f79f5c2b87491f3344a16907b133ac774b5afbb';
const isDraft=sha(actualReleaseRaw)===draftReleaseSha;
assert.equal(sha(actualReleaseRaw),isDraft?draftReleaseSha:expectLive.liveReleaseSha256);
assert.equal(sha(actualLedgerRaw),isDraft?draftLedgerSha:expectLive.liveLedgerSha256);
const liveArtifact=JSON.parse(actualReleaseRaw), liveLedger=JSON.parse(actualLedgerRaw);
assert.equal(liveArtifact.derivedFrom.aiLedgerSha256,sha(actualLedgerRaw));
const token=id=>'v3u-'+Buffer.from(id).toString('base64url');
const decoded=cid=>Buffer.from(cid.slice(4),'base64url').toString('utf8');
const byCandidate=artifact=>new Map(artifact.candidates.map(c=>[c.candidateId,c]));
const oldById=byCandidate(JSON.parse(oldRelease)), acceptedById=byCandidate(JSON.parse(acceptedReleaseRaw)), liveById=byCandidate(liveArtifact);
const acceptedLedger=new Map(JSON.parse(acceptedLedgerRaw).entries.map(e=>[e.starId,e]));
const ledger=new Map(liveLedger.entries.map(e=>[e.starId,e]));
const releasedIds=map=>[...map.values()].filter(c=>c.publication==='released').map(c=>decoded(c.candidateId)).sort();
const oldIds=releasedIds(oldById), acceptedIds=releasedIds(acceptedById), liveIds=releasedIds(liveById);
assert.equal(oldIds.length,1266);
assert.equal(acceptedIds.length,1593);
assert.equal(oldIds.filter(id=>!acceptedIds.includes(id)).length,0);
assert.equal(acceptedIds.filter(id=>!oldIds.includes(id)).length,327);
assert.equal(oldIds.filter(id=>oldById.get(token(id)).contentDigest!==acceptedById.get(token(id)).contentDigest).length,328);
assert.equal([...acceptedById.values()].filter(c=>c.publication==='withheld').length,23);
assert.equal(acceptedById.size,1616);
assert.deepEqual(liveIds,acceptedIds);
const draftChangedIds=new Set();
if(isDraft){
    // 224 registrations are exact blank holds, not new released units. The
    // pre-existing 60 WIP revision texts are bound to their historical draft
    // checkpoint, never represented as accepted-main editorial approval.
    assert.equal(HISTORICAL.base,'bc00046fcd3ffe5e7d07348f2c9566fc94506798');
    assert.equal(NEW_CANDIDATE_IDS.length,224);
    assertHistoricalReleaseCheckpoint(readHistoricalArtifact(),readHistoricalLedger());
    assertWithheldOnlySuccessor(liveArtifact,liveLedger);
    const revised=acceptedIds.map(token).filter(id=>acceptedById.get(id).contentDigest!==liveById.get(id).contentDigest).sort();
    assert.equal(revised.length,60);
    const delta=revised.map(id=>[id,acceptedById.get(id).contentDigest,liveById.get(id).contentDigest]);
    assert.equal(sha(JSON.stringify(delta)),'d9b9484125b201dbac4819beee7e23c7686bb28be951d13253955357f6610c2d');
    for(const id of revised)draftChangedIds.add(id);
    assert.equal(oldIds.filter(id=>oldById.get(token(id)).contentDigest!==liveById.get(token(id)).contentDigest).length,388);
    assert.equal(liveById.size,LIVE.registered);
}
assert.equal([...liveById.values()].filter(c=>c.publication==='withheld').length,isDraft?247:23);

// These 5 actual sampled trace records have exact historical->WIP digest
// changes, which are separately pinned below. No new candidate can serve.
const expectedDraftTraceIds=['P2:an_quang:phu_the:1','P2:bat_toa:menh:1','P2:quoc_an:tat_ach:1','P2:tam_thai:tai_bach:1','P2:thien_quy:phu_the:1'];
const expectedLiveTen=isDraft?'34597dc984167de052fc948f745d504db0434a03f6c1a2cb36de77f06abccce7':expectLive.liveDigests.liveTen;
const expectedGolden=isDraft?'c0bad3ec7a1a4d0eefac1ac94528f9e187c46dbbaa82f268961eb4221eab0142':expectLive.liveDigests.golden;
const verified=new Set();
const recordedEvidence=(id,digest)=>{
    const candidateId=token(id),c=liveById.get(candidateId),e=ledger.get(candidateId);
    assert.equal(c.publication,'released',id);
    assert.equal(c.contentDigest,digest,id);
    assert.equal(e.contentDigest,digest,id);
    const r=e.aiVerification.at(-1);
    assert.equal(r.decision,'approved',id);
    assert.equal(r.reviewedDigest,digest,id);
    if(!verified.has(id)){
        assert.equal(sha(read(r.reportPath)),r.reportSha256,id);
        if(draftChangedIds.has(candidateId)){
            // Keep the accepted-main receipt too, and bind existing WIP
            // recorded bytes to the historical draft. This cannot establish
            // an actual new independent QA/editorial reviewer identity.
            const ar=acceptedLedger.get(candidateId).aiVerification.at(-1);
            assert.equal(ar.decision,'approved',id);
            assert.equal(ar.reviewedDigest,acceptedById.get(candidateId).contentDigest,id);
            assert.equal(sha(git('show',acceptedHead+':'+ar.reportPath)),ar.reportSha256,id);
            assert.equal(sha(git('show',HISTORICAL.base+':'+r.reportPath)),r.reportSha256,id);
        }
        verified.add(id);
    }
};
const historicalReleaseByCommit=new Map();
function acceptedRelease(commit,id,digest){
    if(!historicalReleaseByCommit.has(commit)){
        git('merge-base','--is-ancestor',commit,'HEAD');
        historicalReleaseByCommit.set(commit,byCandidate(JSON.parse(git('show',commit+':'+releasePath))));
    }
    const c=historicalReleaseByCommit.get(commit).get(token(id));
    assert.equal(c.publication,'released',id);
    assert.equal(c.contentDigest,digest,id);
}
const p3Old=oldIds.filter(id=>id.startsWith('P3:')),p3Live=liveIds.filter(id=>id.startsWith('P3:'));
assert.equal(p3Old.length,21); assert.equal(p3Live.length,29);
assert.deepEqual(p3Live.filter(id=>!p3Old.includes(id)),expectLive.addedFormations.map(r=>r.unitId).sort());
assert.deepEqual([...liveById.values()].filter(c=>c.publication==='withheld'&&decoded(c.candidateId).startsWith('P3:')).map(c=>decoded(c.candidateId)),['P3:formation:tai_loc_giap_ma:1']);
for(const r of expectLive.addedFormations){
    acceptedRelease(r.acceptedCommit,r.unitId,r.digest);
    recordedEvidence(r.unitId,r.digest);
}
assert.equal(expectLive.revisedServed.length,28);
for(const r of expectLive.revisedServed){
    assert.equal(oldById.get(token(r.unitId)).contentDigest,r.oldDigest,r.unitId);
    acceptedRelease(r.acceptedCommit,r.unitId,r.newDigest);
    recordedEvidence(r.unitId,r.newDigest);
}

// Reproduce every original Phase B hygiene check on the live returned objects,
// in addition to the unchanged historical builder's own --check.
function extraBanned(value,label='$',out=[]){
    if(value===null||typeof value!=='object')return out;
    if(Array.isArray(value)){value.forEach((v,i)=>extraBanned(v,`${label}[${i}]`,out));return out;}
    for(const k of Object.keys(value)){
        if(k.toLowerCase()==='when'||k.toLowerCase().startsWith('datedevent'))out.push(`${label}.${k}`);
        extraBanned(value[k],`${label}.${k}`,out);
    }
    return out;
}
function verifyCanonical(obj){
    const {artifactSha256,...body}=obj;
    assert.equal(sha256Canonical(body),artifactSha256);
}
function hygiene(obj){
    assert.deepEqual(collectForbiddenEvaluativeKeys(obj),[]);
    assert.deepEqual(extraBanned(obj),[]);
    assert.deepEqual(datedEventProblems(obj),[]);
    const text=JSON.stringify(obj,null,2)+'\n';
    assert.equal(text.includes('\r'),false);
    assert.doesNotMatch(text,/(?:[A-Za-z]:\\|\/Users\/|\/home\/|[A-Za-z]:\/(?:Users|Project)\/)/);
    verifyCanonical(obj);
}
const bDir='docs/engineering/research-wave26/formation-lifecycle-and-pilots/';
const gDir='docs/engineering/research-wave26/controlled-synthesis-and-handoffs/';
const archivedF=json(bDir+'fd-p3-28-release-ready-handoff.v1.json');
const archivedC=json(bDir+'tier1-d2p3-and-tier2-w1-cohorts.v1.json');
const archivedM=json(bDir+'wave26-formation-lifecycle-and-pilots.v1.json');
const archivedG=json(gDir+'wave26-controlled-synthesis-and-golden.v1.json');
const f=buildFdP328HandoffArtifact(), c=buildTier1AndTier2CohortsArtifact(), m=buildWave26MasterArtifact(f,c);
for(const obj of [f,c,m]){assert.equal(obj.ok,true);hygiene(obj);}
assert.equal(m.allChecksPassed,true);
assert.equal(m.publicToPrivateIsolationVerified,true);
// Construct the exact expected successor, never modify or normalize the
// observed live result. All unlisted fields must remain identical.
const expectedF=structuredClone(archivedF);
expectedF.verifiedPins.liveAuthorityV2Base='74af4ae876120e995cf869c94bcddac5d2725d35';
expectedF.artifactSha256=expectLive.liveDigests.fdP328;
assert.deepEqual(f,expectedF);
assert.deepEqual(c,archivedC);
assert.equal(c.artifactSha256,expectLive.liveDigests.cohorts);
const expectedM=structuredClone(archivedM), summary=expectedM.phaseB1Catalog63LifecycleSummary;
summary.liveReleasedP3FormationsCount=29;
summary.countsByClassification.RELEASED=11;
summary.mutuallyExclusivePrimaryCounts.RELEASED=11;
summary.mutuallyExclusivePrimaryCounts.EXTERNALLY_BLOCKED=47;
summary.reconciliationDigestSha256=expectLive.liveDigests.catalog;
expectedM.phaseB4FdP328HandoffPin.artifactSha256=expectLive.liveDigests.fdP328;
expectedM.artifactSha256=expectLive.liveDigests.master;
assert.deepEqual(m,expectedM);

const catalog=reconcile63FormationCatalogLifecycle();
assert.equal(catalog.ok,true);
assert.equal(catalog.totalCatalogEntries,63);
assert.equal(catalog.primaryClassificationSum,63);
assert.equal(catalog.liveReleasedP3FormationsCount,29);
assert.equal(catalog.conflates63DispositionWith63Released,false);
assert.equal(catalog.reconciliationDigestSha256,expectLive.liveDigests.catalog);
assert.deepEqual(catalog.entries.filter(r=>r.lifecycleFlags.RELEASED).map(r=>r.combinationId),expectLive.liveReleasedCatalogIds);
assert.deepEqual(expectLive.liveReleasedCatalogIds.filter(id=>!expectLive.oldReleasedCatalogIds.includes(id)),['combo_06','combo_09','combo_33','combo_36','combo_58']);
assert.deepEqual(catalog.countsByClassification,summary.countsByClassification);
assert.deepEqual(catalog.mutuallyExclusivePrimaryCounts,summary.mutuallyExclusivePrimaryCounts);

const g=buildWave26ControlledSynthesisArtifact();
verifyCanonical(g);
assert.equal(g.allChecksPassed,true);
const expectedG=structuredClone(archivedG);
const G1='phaseG1_tenLevelControlledSynthesis', H='phaseH_goldenChartCorpusPhase2', hygieneKey='hygieneAndIsolation';
expectedG.sections[G1].liveSynthesisDigestSha256=expectedLiveTen;
expectedG.sections[G1].defaultSynthesisDigestSha256=expectLive.liveDigests.defaultTen;
Object.assign(expectedG.sections[G1].liveV3Counts,{releasedV3UnitCount:1593,servedContextualUnitCount:77,undeterminedContextualUnitCount:9});
expectedG.sections[H].corpusPhase2DigestSha256=expectedGolden;
const dims=expectedG.sections[H].dimensionStatuses;
dims.H02_FORMATIONS_COHORTS_AND_PERTURBATIONS.metrics.catalog63Released=29;
dims.H10_CROSS_SCHOOL_AND_SCOPE004_PARITY.metrics.liveActiveKeyCount=86;
Object.assign(dims.H11_NEGATIVE_MUTATION_AND_ADVERSARIAL_CONTROLS.metrics,{v3ReleasedUnitsCount:1593,v3WithheldCheckedCount:isDraft?247:23});
assert.deepEqual(Object.keys(g).sort(),Object.keys(expectedG).sort());
for(const k of Object.keys(expectedG)){
    if(k==='artifactSha256'||k==='sections')continue;
    assert.deepEqual(g[k],expectedG[k],k);
}
assert.deepEqual(Object.keys(g.sections).sort(),Object.keys(expectedG.sections).sort());
for(const k of Object.keys(expectedG.sections)){
    if(k===hygieneKey)continue;
    assert.deepEqual(g.sections[k],expectedG.sections[k],k);
}
// Keep the original live hygiene/monotonic inventory contract, not a
// historical equality requirement on increasing test/source file counts.
const isolation=g.sections[hygieneKey];
assert.equal(isolation.passed,true);
assert.ok(Object.values(isolation.checks).every(x=>x===true));
assert.equal(isolation.publicToPrivateIsolationVerified.passed,true);
assert.ok(isolation.backendTestFileCount>=696);
assert.ok(isolation.fileHygieneReports.every(r=>r.passed===true));
for(const name of ['README.md','ANTI1_PHASE2_MASTER_HANDOFF.md','ANTI2_PHASE2_SUPPORTING_REQUESTS.md','CARBON_HIGH_D4_ENTAILMENT_PROPOSAL.md']){
    const txt=read(gDir+name).toString('utf8');
    assert.equal(txt.includes('\r'),false,name);
    assert.ok(txt.includes(archivedG.artifactSha256),name);
}

const birth={year:1984,month:4,day:18,hour:1,gender:1}, viewDate={year:2026,month:2,day:17};
const v3Runtime=defaultV3Release, authority=loadPublishedDomainAuthority();
assert.equal(v3Runtime.releasedCount(),1593);
assert.deepEqual(v3Runtime.activeDecisionIds(),expectLive.authorityKeys);
const authorized=v3Runtime.authorizedSelections().map(s=>s.starId+'|'+s.palaceId).sort();
assert.equal(authorized.length,expectLive.authorizedCellCount);
assert.equal(sha(JSON.stringify(authorized)),expectLive.authorizedCellsSha256);
const td=evaluateTenLevelControlledSynthesis(birth,{viewDate,v3Runtime});
const tl=evaluateTenLevelControlledSynthesis(birth,{viewDate,authority,v3Runtime,includeV3SelectionEvaluation:true});
for(const [actual,digest] of [[td,expectLive.liveDigests.defaultTen],[tl,expectedLiveTen]]){
    assert.equal(actual.ok,true);
    assert.equal(actual.synthesisV26DigestSha256,digest);
    const {synthesisV26DigestSha256,...body}=actual;
    assert.equal(sha256Canonical(body),synthesisV26DigestSha256);
}
assert.deepEqual(tl.levels.L1_INDIVIDUAL_STAR.liveRuntimeCounts,expectedG.sections[G1].liveV3Counts);
const l1=tl.levels.L1_INDIVIDUAL_STAR, palaces=l1.perPalace;
const sampleCells=Object.values(palaces).flatMap(p=>p.stars.filter(s=>s.hasAuthorizedV3ContextualCell).map(s=>s.starId+'|'+s.palaceId)).sort();
assert.deepEqual(sampleCells,Object.keys(expectLive.traceCells).sort());
assert.equal(sampleCells.length,93);
const actualTraces=new Map(), draftTraceSeen=new Set();
for(const cell of sampleCells){
    const [starId,palaceId]=cell.split('|');
    const trace=v3Runtime.interpretIdentified(birth,{starId,palaceId});
    assert.equal(trace.traceStatus,'COMPLETE',cell);
    const {availability,undetermined}=trace.response;
    const actual={availability,undeterminedFlag:undetermined,served:trace.served.map(r=>r.unitId),undetermined:trace.undetermined.map(r=>r.unitId)};
    assert.deepEqual(actual,expectLive.traceCells[cell],cell);
    for(const row of [...trace.served,...trace.undetermined]){
        assert.equal(row.candidateId,token(row.unitId),cell);
        recordedEvidence(row.unitId,row.contentDigest);
        if(draftChangedIds.has(row.candidateId))draftTraceSeen.add(row.unitId);
        assert.ok(!NEW_CANDIDATE_IDS.includes(row.candidateId),'new held-only registry cannot appear in runtime traces');
        assert.ok((row.servedUnder??[]).every(k=>expectLive.authorityKeys.includes(k)),cell);
    }
    actualTraces.set(cell,actual);
}
assert.deepEqual([...draftTraceSeen].sort(),isDraft?expectedDraftTraceIds:[]);
assert.deepEqual(l1.servedUnitIds,[...expectLive.historicalServedIds,'P2:van_xuong:thien_di:2'].sort());
assert.deepEqual(l1.undeterminedUnitIds,[...expectLive.historicalUndeterminedIds.filter(id=>id!=='P2:thien_phu:tu_tuc:1'),'P2:ta_phu:dien_trach:2','P2:tham_lang:huynh_de:4'].sort());

// Four status changes, independently bound to accepted source packets and
// explicit chart facts. The first three are newly approved records; the last
// is a pure, already adopted negative EX-1 settlement of unchanged content.
const starIds=p=>palaces[p].stars.map(s=>s.starId);
const allOf=(p,ids)=>ids.every(s=>starIds(p).includes(s));
const sat6=['kinh_duong','da_la','hoa_tinh','linh_tinh','dia_khong','dia_kiep'];
for(const spec of expectLive.changedStatusControls){
    assert.deepEqual(actualTraces.get(spec.cell),spec.liveTrace,spec.cell);
    assert.equal(sha(read(spec.sourcePacket)),spec.packetSha256,spec.unitId);
    const unit=json(spec.sourcePacket).units.find(u=>u.unitId===spec.unitId);
    assert.deepEqual(unit.locator,spec.sourceLocator,spec.unitId);
    const loc=unit.locator, source=read(loc.path).toString('utf8').replaceAll('\r\n','\n');
    assert.equal(sha(source.split('\n').slice(loc.line-1,loc.endLine??loc.line).join('\n')),loc.lfSpanSha256??loc.lfLineSha256,spec.unitId);
    recordedEvidence(spec.unitId,spec.digest);
    if(spec.unitId!=='P2:thien_phu:tu_tuc:1'){
        assert.notEqual(oldById.get(token(spec.unitId))?.publication,'released');
        acceptedRelease(spec.acceptedCommit,spec.unitId,spec.digest);
        if(spec.unitId==='P2:tham_lang:huynh_de:4'){
            assert.ok(unit.condition.items.some(n=>n.op==='brightness'&&n.star==='tham_lang'&&n.grades.length===1&&n.grades[0]==='H'));
            assert.match(liveById.get(token(spec.unitId)).publicContent.conditionVi,/Dần hoặc Thìn.*chưa giải quyết/u);
        }else{
            const tail=unit.condition.items.find(n=>n.op==='supctx_zone_tail');
            assert.equal(tail.mode,'adverse_only');
            assert.deepEqual(tail.tailStars,sat6);
        }
    }else{
        git('merge-base','--is-ancestor',spec.acceptedCommit,'HEAD');
        assert.equal(oldById.get(token(spec.unitId)).contentDigest,spec.digest);
        assert.ok(expectLive.authorityKeys.includes('MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL'));
        assert.ok(unit.alternatives.some(a=>a.convention==='EX-1'&&a.alternative.startsWith('PAIR_LEVEL')));
        assert.ok(!unit.alternatives.some(a=>a.convention==='EX-1'&&a.alternative.startsWith('ENTRY_LEVEL')));
    }
}
assert.equal(palaces.thien_di.branchId,10); assert.ok(allOf('thien_di',['van_xuong','linh_tinh']));
assert.equal(palaces.dien_trach.branchId,7); assert.ok(allOf('dien_trach',['ta_phu'])&&allOf('tu_tuc',['dia_kiep']));
assert.ok(starIds('dien_trach').every(s=>!sat6.includes(s)));
assert.equal(palaces.huynh_de.branchId,3); assert.ok(allOf('huynh_de',['tham_lang','loc_ton']));
assert.equal(palaces.tu_tuc.branchId,1); assert.ok(allOf('tu_tuc',['thien_phu','vu_khuc','dia_kiep']));
assert.ok(!starIds('tu_tuc').some(s=>['ta_phu','loc_ton'].includes(s)));
assert.equal(actualTraces.get('thien_phu|tu_tuc').availability,'no_applicable');
assert.deepEqual(actualTraces.get('thien_phu|tu_tuc').served,[]);
console.log('PASS Wave 26 exact live successor: 93 cells, 77 served, 9 undetermined; all functional and hygiene checks retained');
