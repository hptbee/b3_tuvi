// node --test scripts/release/prepare-quan-loc-cohort.test.mjs
// Editorial integration of the seven Quan Lộc batch-1 units: pins, registration scope, tamper rejection, non-regression of
// every existing record, canonical exact-current review bundles, and the fact that nothing is reviewed, approved or released.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateQuanLocCohort,loadInputs,COHORT_PATH,PACKET_PATH,ROOT,BLOCKED_UNIT_IDS} from './validate-quan-loc-cohort.mjs';
import {preparePalaceCohort,preparationSummary,verifyQuanLocCohort,QUAN_LOC_COHORT,run} from './prepare-p2-palace-cohort.mjs';
import {buildV3Bundle} from './prepare-ai-review.mjs';
import {readV3Inputs,deriveV3Release,readV3Text,V3_LIBRARY} from '../../backend/scripts/buildV3Release.mjs';
import {deriveV3Packet,deriveQuanLocBatch1Records,derivePreparedPalaceCohort,V3_QUAN_LOC_BATCH1_REGISTRATION,V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS} from '../../backend/src/knowledge/v3Release/v3Inputs.js';
import {QUAN_LOC_BATCH1_UNIT_IDS,PREPARED_PALACE_UNIT_IDS,V3_UNIT_IDS,V3_RECORD_IDS,tokenOf,validPublicContent} from '../../backend/src/knowledge/v3Release/v3Content.js';
import {createPublishedP2Executor} from '../../backend/src/knowledge/v3Release/v3Execution.js';
import {loadPublishedDomainAuthority} from '../../backend/src/knowledge/v3Release/v3Runtime.js';
import {normalizedChartOf} from '../../backend/src/routes/contextualRoutes.js';
import {V3_COMMITTED_RELEASED_DIGESTS} from '../../backend/test/fixtures/v3CommittedRelease.mjs';

const read=p=>readV3Text(ROOT,p);
const inputs=readV3Inputs(),records=JSON.parse(inputs.packet).records;
const quan=records.filter(r=>QUAN_LOC_BATCH1_UNIT_IDS.includes(r.definition.unitId));
const unitsSource=JSON.parse(read(PACKET_PATH));
const clone=x=>structuredClone(x);
const valid=()=>loadInputs();
const mutated=change=>{const x=clone(valid());change(x);return validateQuanLocCohort(x);};

test('validator accepts the authored cohort and pins exactly the seven source-verified units', () => {
    assert.deepEqual(validateQuanLocCohort(valid()),[]);
    assert.deepEqual(QUAN_LOC_BATCH1_UNIT_IDS,unitsSource.units.map(u=>u.unitId));
    assert.deepEqual(Object.keys(V3_QUAN_LOC_BATCH1_REGISTRATION.contentDigests),QUAN_LOC_BATCH1_UNIT_IDS);
    assert.equal(unitsSource.notAuthored.length,1,'the withheld Thiên Cơ clause is not in the cohort');
});

test('records derive from the pinned cohort, match the source units and keep source polarity', () => {
    const prepared=preparePalaceCohort(ROOT,QUAN_LOC_COHORT).records;
    assert.deepEqual(prepared.map(r=>r.definition.unitId),QUAN_LOC_BATCH1_UNIT_IDS);
    for(const r of prepared){
        const u=unitsSource.units.find(x=>x.unitId===r.definition.unitId),d=r.definition;
        for(const k of ['condition','exclusion','alternatives','conventions'])assert.deepEqual(d[k],u[k]);
        assert.equal(d.attributes.valence,u.valence);
        assert.equal(r.publicContent.polarity,u.unitId==='P2:liem_trinh:quan_loc:2'?'neutral':'favourable');
        assert.deepEqual(r.publicContent.cohostStarIds,[u.cohostStarId]);
        assert.equal(r.publicContent.palace,'quan_loc');
        assert.equal(validPublicContent(r.publicContent,d.unitId),true);
        assert.equal(r.contentDigest,V3_QUAN_LOC_BATCH1_REGISTRATION.contentDigests[d.unitId]);
        assert.equal(d.sourceAuthentication,'UNRESOLVED');assert.equal(d.rights,'UNRESOLVED');
        assert.ok(d.lineage.sourceRefs.some(s=>s.startLine===u.locator.line&&s.original.includes(u.clause)));
        // Only the Thất Sát + Liêm Trinh pair carries a relation: the reviewed additive SHOWN_TOGETHER row (QL1-REL-001).
        const pair=['P2:that_sat:quan_loc:2','P2:liem_trinh:quan_loc:2'].includes(d.unitId);
        assert.deepEqual(d.lineage.relations.map(x=>x.id),pair?['QL1-REL-001']:[]);
        if(pair)assert.equal(d.lineage.relations[0].peerEffect,'SHOWN_TOGETHER');
    }
    assert.deepEqual(Object.fromEntries(prepared.map(r=>[r.definition.unitId,r.definition.lineage.cellDisputes.map(x=>x.id)])),{
        'P2:that_sat:quan_loc:1':[],'P2:that_sat:quan_loc:2':[],'P2:liem_trinh:quan_loc:1':[],'P2:liem_trinh:quan_loc:2':[],
        'P2:thai_am:quan_loc:1':['CSI-D-052'],'P2:thai_duong:quan_loc:1':['CSI-D-056'],'P2:tu_vi:quan_loc:1':['CSI-D-053']});
    // The canonical packet carries the prepared batch-1 records, except units replaced in place by their r2 successors
    // (CO-1 supporting-star exclusion); the batch-1 records above are the superseded bases and are never published.
    for(const successor of V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS){
        assert.equal(prepared.find(r=>r.definition.unitId===successor.unitId).contentDigest,successor.baseDigest);
    }
    const TD='P2:thai_duong:quan_loc:1',TD_EFFECTIVE_DIGEST='7e4064d79e0020d534ed2fad081991aa2e5c08e17aae0b8b4b0b4fd737673223';
    assert.deepEqual(quan.map(r=>r.contentDigest),prepared.map(r=>{
        if(r.definition.unitId===TD)return TD_EFFECTIVE_DIGEST; // REVISIONS-30 V3-QA-10 successor digest
        if(r.definition.unitId==='P2:that_sat:quan_loc:2')return V3_COMMITTED_RELEASED_DIGESTS[tokenOf('P2:that_sat:quan_loc:2')]; // REVISIONS-39 V3-QA-161 trine disclosure revision
        const s=V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS.find(x=>x.unitId===r.definition.unitId);
        return s?s.contentDigest:r.contentDigest;
    }));
});

test('registration is additive: existing records unchanged, the pair, Thái Dương:1, and Tử Vi:1 are released, and blocked units stay withheld', () => {
    assert.equal(inputs.revisionProblem,null);
    assert.equal(quan.length,7);
    const {artifact,evaluation}=deriveV3Release(inputs);
    assert.equal(artifact.candidates.length,V3_RECORD_IDS.length);// exact registered identities; later cohorts append independently
    assert.deepEqual(Object.fromEntries(artifact.candidates.filter(c=>c.publication==='released').map(c=>[c.candidateId,c.contentDigest])),V3_COMMITTED_RELEASED_DIGESTS);
    const tokens=QUAN_LOC_BATCH1_UNIT_IDS.map(tokenOf);
    const RELEASED=['P2:that_sat:quan_loc:1','P2:that_sat:quan_loc:2','P2:liem_trinh:quan_loc:1','P2:liem_trinh:quan_loc:2','P2:thai_am:quan_loc:1','P2:thai_duong:quan_loc:1','P2:tu_vi:quan_loc:1'].map(tokenOf);
    for(const t of RELEASED){
        assert.equal(artifact.candidates.find(c=>c.candidateId===t).publication,'released');
        const ver=JSON.parse(inputs.aiLedger).entries.find(e=>e.starId===t).aiVerification;
        assert.equal(ver.at(-1).decision,'approved');
    }
    for(const t of tokens.filter(t=>!RELEASED.includes(t))){
        assert.equal(artifact.candidates.find(c=>c.candidateId===t).publication,'withheld');
        assert.deepEqual(evaluation.records.find(r=>r.starId===t).reasons,['AI_NO_DECISION']);
        assert.deepEqual(JSON.parse(inputs.aiLedger).entries.find(e=>e.starId===t).aiVerification,[]);
        assert.ok(!Object.keys(inputs.reports).some(p=>p.includes(t)),'no review report exists for a withheld token');
    }
    assert.deepEqual(evaluation.records.filter(r=>!r.eligible).map(r=>r.starId),V3_RECORD_IDS.filter(id=>!Object.hasOwn(V3_COMMITTED_RELEASED_DIGESTS,id)));// includes the separately commissioned OD-PP-1 rejections
    // The four Tai Bach batch-2 records are appended after the Quan Loc batch-1 records.
    assert.deepEqual(V3_UNIT_IDS.slice(V3_UNIT_IDS.indexOf(QUAN_LOC_BATCH1_UNIT_IDS[0]),V3_UNIT_IDS.indexOf(QUAN_LOC_BATCH1_UNIT_IDS[0])+7),QUAN_LOC_BATCH1_UNIT_IDS,'appended after every earlier unit');
    assert.deepEqual(V3_RECORD_IDS.slice(V3_RECORD_IDS.indexOf(tokens[0]),V3_RECORD_IDS.indexOf(tokens[0])+7),tokens);
    assert.deepEqual(PREPARED_PALACE_UNIT_IDS,['P2:that_sat:thien_di:5'],'the earlier bounded registration is untouched');
});

test('canonical review input bundles are exact, intact and unapproved for withheld units', () => {
    for(const id of QUAN_LOC_BATCH1_UNIT_IDS.filter(id=>!['P2:that_sat:quan_loc:1','P2:that_sat:quan_loc:2','P2:liem_trinh:quan_loc:1','P2:liem_trinh:quan_loc:2','P2:thai_am:quan_loc:1','P2:thai_duong:quan_loc:1','P2:tu_vi:quan_loc:1'].includes(id))){
        const b=buildV3Bundle(tokenOf(id),{root:ROOT}),r=quan.find(x=>x.definition.unitId===id);
        assert.equal(b.contentDigest,r.contentDigest);
        assert.deepEqual(b.definition,r.definition);
        assert.ok(b.citations.every(c=>!c.unavailable));
        assert.equal(b.currentEvaluation.checks.integrity,true);
        assert.equal(b.currentEvaluation.checks.aiVerification,false);
        assert.deepEqual(b.currentEvaluation.reasons,['AI_NO_DECISION']);
    }
});

test('tampering with the cohort, packet, source line or pinned inputs fails the whole derivation closed', () => {
    const files=[COHORT_PATH,PACKET_PATH,'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt','docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md',
        'docs/knowledge/research/v3-domain-rulings-p1/relations.json','docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json'];
    for(const f of files){
        const changed=deriveV3Packet(p=>p===f?read(p)+' ':read(p));
        assert.equal(changed.packet,null,f);
    }
    assert.throws(()=>deriveQuanLocBatch1Records(p=>p===COHORT_PATH?read(p).replace('Quan Lộc','Quan Lộc '):read(p)),/V3_QUAN_LOC_COHORT_PIN/);
    // A sibling-only or reordered cohort cannot register: ids and digests are pinned as a set.
    assert.throws(()=>derivePreparedPalaceCohort(p=>p===COHORT_PATH?read(p).replace('"P2:tu_vi:quan_loc:1"','"P2:tu_vi:quan_loc:9"'):read(p),QUAN_LOC_COHORT),/^Error: P2_COHORT_IDENTITY$/);
    let outside=false;
    assert.throws(()=>derivePreparedPalaceCohort(p=>{
        if(p==='/etc/passwd'){outside=true;throw Error('outside');}
        if(p==='docs/knowledge/research/contextual-stars-v2/SPECS.json'){const d=JSON.parse(read(p));d.sources.J2.path='/etc/passwd';return JSON.stringify(d);}
        return read(p);
    },QUAN_LOC_COHORT),/^Error: P2_COHORT_SOURCE_SCOPE$/);
    assert.equal(outside,false);
    // The Quan Lộc source packet is selectable only through the named cohort; the earlier cohorts still read the Ref001 packet.
    assert.throws(()=>derivePreparedPalaceCohort(read,'quan-loc-unknown'),/^Error: P2_COHORT_UNKNOWN_COHORT$/);
    assert.equal(derivePreparedPalaceCohort(read,'p2-palaces-cohort-1').records.length,2);
});

test('validator rejects editorial mutations (tamper tests)', () => {
    const edit=(i,field,fn)=>x=>{const e=x.cohort.candidates[i].editorial;e[field]=Array.isArray(e[field])?e[field].map(fn):fn(e[field]);};
    const has=(problems,code)=>assert.ok(problems.some(p=>p.startsWith(code)),`${code} in ${problems.join(' | ')}`);
    has(mutated(edit(0,'paragraphs',t=>t.replace('Tử Vi Đẩu Số Toàn Thư','một cuốn sách'))),'ATTRIBUTION');
    has(mutated(edit(0,'paragraphs',t=>t+' Bạn sẽ có quyền thế.')),'CERTAIN_PREDICTION');
    has(mutated(edit(1,'detailVi',t=>t+' Điều này cũng đúng ở cung Thiên Di.')),'CROSS_PALACE');
    has(mutated(edit(0,'conditionVi',t=>t.replace('Vũ Khúc','Tham Lang'))),'STAR_CONDITION');
    has(mutated(edit(0,'conditionVi',t=>t.replace('Quan Lộc','cung khác'))),'PALACE_CONDITION');
    has(mutated(edit(0,'cautionVi',t=>t.replaceAll('không phải','là'))),'CAUTION_NEGATION');
    has(mutated(edit(3,'paragraphs',t=>t+' Đây là cách quý hiển.')),'POLARITY_NEUTRAL');
    has(mutated(edit(2,'paragraphs',t=>t+' Đây là cách hung hại.')),'POLARITY');
    has(mutated(edit(0,'sourceDisclosureVi',()=>'Nội dung diễn giải từ sách cổ.')),'DISCLOSURE');
    // Rights status is internal: the legacy two-part disclosure, and any served string that names rights, must fail.
    has(mutated(edit(0,'sourceDisclosureVi',()=>'Nội dung diễn giải từ sách cổ Tử Vi; bản chép chưa được xác thực với bản gốc và quyền sử dụng nguồn chưa được xác nhận.')),'DISCLOSURE');
    has(mutated(edit(0,'sourceDisclosureVi',()=>'Nội dung diễn giải từ sách cổ Tử Vi; bản chép chưa được xác thực với bản gốc và quyền sử dụng nguồn chưa được xác nhận.')),'RIGHTS_WORDING');
    for(const [field,word] of [['cautionVi',' Bản quyền nguồn chưa rõ.'],['detailVi',' Quyền sử dụng chưa được xác nhận.'],['relationNoticeVi',' Rights are unresolved.'],['exclusionVi',' Copyright chưa rõ.']])
        has(mutated(edit(2,field,t=>t+word)),'RIGHTS_WORDING');
    has(mutated(edit(1,'paragraphs',t=>t+' Giấy phép sử dụng chưa rõ.')),'RIGHTS_WORDING');
    has(mutated(x=>{x.cohort.candidates[0].editorial.detailVi+=' đổi';}),'SENTENCE_MAP_DIGEST');
    has(mutated(x=>{x.cohort.candidates[0].sentenceMap[0].sourceIds=['P2-PACKET'];}),'SENTENCE_MAP_SOURCES');
    has(mutated(x=>{x.cohort.candidates[0].anchors.cohostStarIds=['liem_trinh'];}),'ANCHORS');
    has(mutated(x=>{x.cohort.candidates.reverse();}),'UNIT_SCOPE');
    has(mutated(x=>{x.cohort.candidates.pop();}),'UNIT_SCOPE');
    has(mutated(x=>{x.cohort.candidates[0].approval={decision:'approved'};}),'FORBIDDEN_RECORD_KEY');
    has(mutated(x=>{x.cohort.author.registeredEditorialReview=true;}),'AUTHOR_CLAIM');
    has(mutated(x=>{x.cohort.sources[0].original+='x';}),'SOURCE_SPAN');
    has(mutated(x=>{x.packetSha256='0'.repeat(64);}),'PACKET_PIN');
    has(mutated(x=>{x.packet.units[0].exclusion={op:'star_present',target:'quan_loc',starId:'kinh_duong'};}),'SOURCE_UNIT_NOT_PLAIN');
    // A sentence copied from another cohort is rejected.
    const borrowed=valid().others[1].candidates[0].editorial.cautionVi;
    has(mutated(x=>{x.cohort.candidates[0].editorial.cautionVi=borrowed+' không phải';}),'COPIED_SENTENCE');
    has(mutated(x=>{x.cohort.candidates[0].editorial.paragraphs=[];}),'EDITORIAL_SHAPE');
});

test('generated preparation and engineering verification are current, withheld and grant no permission', () => {
    const summary=preparationSummary(ROOT,QUAN_LOC_COHORT);
    const file=p=>fs.readFileSync(path.join(ROOT,'docs/engineering/release-preparation/quan-loc-batch1-cohort',p),'utf8').replaceAll('\r\n','\n');
    assert.equal(file('prepared-records.generated.json'),JSON.stringify(summary,null,2)+'\n');
    assert.equal(summary.publication,'WITHHELD');assert.equal(summary.releaseDecisionsWritten,0);
    assert.ok(summary.candidates.every(c=>c.registered));
    const verification=verifyQuanLocCohort(ROOT);
    assert.equal(file('verification.generated.json'),JSON.stringify(verification,null,2)+'\n');
    assert.equal(verification.releasePermission,'NONE');assert.equal(verification.casesChecked,42);
    assert.ok(verification.units.every(u=>u.engineeringVerification==='VERIFIED'&&u.sourceAuthentication==='UNRESOLVED'&&u.rights==='UNRESOLVED'));
    for(const u of verification.units){
        const roles=u.witnessOutcomes.map(o=>o.role);
        for(const need of ['positive_a','positive_b','negative_host_only','negative_host_absent','uncertain'])assert.ok(roles.includes(need),`${u.unitId} ${need}`);
        assert.ok(u.witnessOutcomes.filter(o=>o.role.startsWith('positive')).every(o=>o.actual==='APPLIES'));
    }
    assert.equal(run(['--check','--cohort='+QUAN_LOC_COHORT]).publication,'WITHHELD');
    assert.throws(()=>run(['--check-verification','--cohort=nope']),/^Error: P2_COHORT_UNKNOWN_COHORT$/);
});

test('the published executor runs the six non-blocked candidates (three plain, three decision-keyed r2) and still never executes the blocked unit', () => {
    const repoRoot=fileURLToPath(new URL('../../',import.meta.url));
    const capability=loadPublishedDomainAuthority(repoRoot);
    const execute=createPublishedP2Executor(repoRoot,{capability});
    const r2TdUnits=JSON.parse(read('docs/engineering/release-preparation/quan-loc-thai-duong-r2-units/quan-loc-thai-duong-units-r2.json')).units;
    const r2TvUnits=JSON.parse(read('docs/engineering/release-preparation/quan-loc-tu-vi-r2-units/quan-loc-tu-vi-units-r2.json')).units;
    const r2Ts1Units=JSON.parse(read('docs/engineering/release-preparation/quan-loc-that-sat-1-r2-units/quan-loc-that-sat-1-units-r2.json')).units;
    const r2Ta1Units=JSON.parse(read('docs/engineering/release-preparation/quan-loc-thai-am-1-r2-units/quan-loc-thai-am-1-units-r2.json')).units;
    const r2Lt1Units=JSON.parse(read('docs/engineering/release-preparation/quan-loc-liem-trinh-1-r2-units/quan-loc-liem-trinh-1-units-r2.json')).units;
    const decisionRoles={'P2:tu_vi:quan_loc:1':'positive_dan','P2:that_sat:quan_loc:1':'positive_a','P2:thai_am:quan_loc:1':'positive_a','P2:liem_trinh:quan_loc:1':'positive_a'};
    for(const id of QUAN_LOC_BATCH1_UNIT_IDS){
        const unit=(id==='P2:thai_duong:quan_loc:1'?r2TdUnits:id==='P2:tu_vi:quan_loc:1'?r2TvUnits:id==='P2:that_sat:quan_loc:1'?r2Ts1Units:id==='P2:thai_am:quan_loc:1'?r2Ta1Units:id==='P2:liem_trinh:quan_loc:1'?r2Lt1Units:unitsSource.units).find(u=>u.unitId===id);
        const positive=unit.witnesses.find(w=>w.role===(decisionRoles[id]??'positive_a'));
        assert.ok(positive);
        if(BLOCKED_UNIT_IDS.includes(id)){
            assert.equal(execute(normalizedChartOf(positive.cast),id,'COMPUTED'),null,id);
        }else if(decisionRoles[id]){
            const result=execute(normalizedChartOf(positive.cast),id,'COMPUTED',{underDecision:true});
            assert.equal(result.unitId,id);assert.equal(result.result,'APPLIES_UNDER_CONVENTION',id);assert.equal(result.domainContracts?.lifted,true,id);assert.deepEqual(result.conventions,[]);
        }else{
            const result=execute(normalizedChartOf(positive.cast),id,'COMPUTED');
            assert.equal(result.unitId,id);assert.equal(result.result,'APPLIES',id);assert.deepEqual(result.conventions,[]);
        }
    }
});

test('the pair relation is required: validator rejects a missing successor row or an uncited notice', () => {
    const has=(problems,code)=>assert.ok(problems.some(p=>p.startsWith(code)),`${code} in ${problems.join(' | ')}`);
    has(mutated(x=>{x.relationSuccessors.successors=[];}),'PAIR_RELATION_MISSING');
    has(mutated(x=>{x.relationSuccessors.successors[0].peerEffect='LIVE_PEER';}),'PAIR_RELATION_MISSING');
    has(mutated(x=>{const m=x.cohort.candidates.find(c=>c.unitId==='P2:that_sat:quan_loc:2').sentenceMap.find(s=>s.field==='relationNoticeVi');m.sourceIds=m.sourceIds.filter(i=>i!=='QUAN-LOC-RELATIONS');}),'PAIR_RELATION_NOT_CITED');
});

test('the release artifact is checked through decoded tokens: the pair, Thái Dương:1, and Tử Vi:1 are released, and blocked/unreviewed units stay withheld', () => {
    assert.deepEqual(validateQuanLocCohort(valid()),[]);
    assert.deepEqual(BLOCKED_UNIT_IDS,[]);
    const has=(problems,code)=>assert.ok(problems.some(p=>p.startsWith(code)),`${code} in ${problems.join(' | ')}`);
    const flip=(id,pub='released')=>x=>{x.artifact.candidates.find(c=>c.candidateId===tokenOf(id)).publication=pub;};
    has(mutated(flip('P2:tu_vi:quan_loc:1','bogus')),'UNIT_IN_RELEASE_ARTIFACT');
    has(mutated(flip('P2:that_sat:quan_loc:1','bogus')),'UNIT_IN_RELEASE_ARTIFACT');
    has(mutated(flip('P2:liem_trinh:quan_loc:1','bogus')),'UNIT_IN_RELEASE_ARTIFACT');
    has(mutated(flip('P2:thai_am:quan_loc:1','bogus')),'UNIT_IN_RELEASE_ARTIFACT');
    has(mutated(flip('P2:thai_duong:quan_loc:1','bogus')),'UNIT_IN_RELEASE_ARTIFACT');
    // All 7 Quan Lộc batch-1 units are released; a withheld state for them is valid too (validator tolerates released only for RELEASED_UNIT_IDS).
    assert.deepEqual(mutated(x=>{for(const id of ['P2:that_sat:quan_loc:1','P2:that_sat:quan_loc:2','P2:liem_trinh:quan_loc:1','P2:liem_trinh:quan_loc:2','P2:thai_am:quan_loc:1','P2:thai_duong:quan_loc:1','P2:tu_vi:quan_loc:1'])x.artifact.candidates.find(c=>c.candidateId===tokenOf(id)).publication='withheld';}),[]);
    has(mutated(x=>{x.artifact.candidates=x.artifact.candidates.filter(c=>c.candidateId!==tokenOf('P2:that_sat:quan_loc:2'));}),'ARTIFACT_UNIT_MISSING');
    has(mutated(x=>{x.artifact.candidates[0].candidateId='v3u-!!';}),'ARTIFACT_TOKEN');
});
