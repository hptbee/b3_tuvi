// node --test scripts/release/prepare-quan-loc-batch2-cohort.test.mjs
// Editorial integration of the r2 successor of P2:that_sat:quan_loc:2 (quan-loc-batch2-cohort): pins, in-place substitution under the
// same id, non-regression of every other record, tamper rejection, the executed definition, canonical exact-current review bundles,
// and the fact that nothing is reviewed, approved or released.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateQuanLocBatch2Cohort,loadInputs,COHORT_PATH,PACKET_PATH,ROOT,BLOCKED_UNIT_IDS} from './validate-quan-loc-batch2-cohort.mjs';
import {preparePalaceCohort,preparationSummary,verifyQuanLocBatch2Cohort,QUAN_LOC_BATCH2_COHORT,run} from './prepare-p2-palace-cohort.mjs';
import {buildV3Bundle} from './prepare-ai-review.mjs';
import {readV3Inputs,deriveV3Release,readV3Text} from '../../backend/scripts/buildV3Release.mjs';
import {deriveQuanLocBatch1Records,deriveQuanLocBatch1BaseRecords,V3_QUAN_LOC_BATCH1_REGISTRATION,V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS} from '../../backend/src/knowledge/v3Release/v3Inputs.js';
import {QUAN_LOC_BATCH1_UNIT_IDS,V3_RECORD_IDS,tokenOf,validPublicContent} from '../../backend/src/knowledge/v3Release/v3Content.js';
import {createPublishedP2Executor} from '../../backend/src/knowledge/v3Release/v3Execution.js';
import {normalizedChartOf} from '../../backend/src/routes/contextualRoutes.js';
import {V3_COMMITTED_RELEASED_DIGESTS} from '../../backend/test/fixtures/v3CommittedRelease.mjs';

const ID='P2:that_sat:quan_loc:2',TOKEN=tokenOf(ID),PEER='P2:liem_trinh:quan_loc:2';
const read=p=>readV3Text(ROOT,p);
const inputs=readV3Inputs(),records=JSON.parse(inputs.packet).records;
const packet=JSON.parse(read(PACKET_PATH)),unit=packet.units[0];
const valid=()=>loadInputs();
const mutated=change=>{const x=structuredClone(valid());change(x);return validateQuanLocBatch2Cohort(x);};
const has=(problems,code)=>assert.ok(problems.some(p=>p.startsWith(code)),`${code} in ${problems.join(' | ')}`);

test('validator accepts the authored cohort: one successor candidate, Phá Quân :3 never a candidate', () => {
    assert.deepEqual(validateQuanLocBatch2Cohort(valid()),[]);
    assert.deepEqual(valid().cohort.candidates.map(c=>c.unitId),[ID]);
    assert.deepEqual(BLOCKED_UNIT_IDS,['P2:pha_quan:quan_loc:3']);
    assert.deepEqual(V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS.map(r=>[r.unitId,r.baseDigest]),[
        [ID,V3_QUAN_LOC_BATCH1_REGISTRATION.contentDigests[ID]],
        ['P2:thai_duong:quan_loc:1',V3_QUAN_LOC_BATCH1_REGISTRATION.contentDigests['P2:thai_duong:quan_loc:1']],
        ['P2:tu_vi:quan_loc:1',V3_QUAN_LOC_BATCH1_REGISTRATION.contentDigests['P2:tu_vi:quan_loc:1']],
        ['P2:that_sat:quan_loc:1',V3_QUAN_LOC_BATCH1_REGISTRATION.contentDigests['P2:that_sat:quan_loc:1']],
        ['P2:thai_am:quan_loc:1',V3_QUAN_LOC_BATCH1_REGISTRATION.contentDigests['P2:thai_am:quan_loc:1']],
        ['P2:liem_trinh:quan_loc:1',V3_QUAN_LOC_BATCH1_REGISTRATION.contentDigests['P2:liem_trinh:quan_loc:1']]
    ]);
});

test('the successor record replaces the batch-1 record in place under the same id and token; every other record is unchanged', () => {
    const base=deriveQuanLocBatch1BaseRecords(read),current=deriveQuanLocBatch1Records(read),[successor]=preparePalaceCohort(ROOT,QUAN_LOC_BATCH2_COHORT).records,[tdSuccessor]=preparePalaceCohort(ROOT,'quan-loc-thai-duong-r2-cohort').records,[tvSuccessor]=preparePalaceCohort(ROOT,'quan-loc-tu-vi-r2-cohort').records,[ts1Successor]=preparePalaceCohort(ROOT,'quan-loc-that-sat-1-r2-cohort').records,[ta1Successor]=preparePalaceCohort(ROOT,'quan-loc-thai-am-1-r2-cohort').records,[lt1Successor]=preparePalaceCohort(ROOT,'quan-loc-liem-trinh-1-r2-cohort').records;
    const byId=new Map([[ID,successor],['P2:thai_duong:quan_loc:1',tdSuccessor],['P2:tu_vi:quan_loc:1',tvSuccessor],['P2:that_sat:quan_loc:1',ts1Successor],['P2:thai_am:quan_loc:1',ta1Successor],['P2:liem_trinh:quan_loc:1',lt1Successor]]);
    assert.deepEqual(current.map(r=>r.definition.unitId),QUAN_LOC_BATCH1_UNIT_IDS);
    for(let i=0;i<base.length;i++){
        const expectedSucc=byId.get(base[i].definition.unitId);
        if(expectedSucc){assert.equal(current[i].contentDigest,expectedSucc.contentDigest);assert.notEqual(current[i].contentDigest,base[i].contentDigest);}
        else assert.deepEqual(current[i],base[i],base[i].definition.unitId);
    }
    assert.equal(successor.contentDigest,V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS[0].contentDigest);
    assert.equal(successor.starId,TOKEN);assert.equal(V3_RECORD_IDS.filter(t=>t===TOKEN).length,1);
    const d=successor.definition;
    for(const k of ['condition','exclusion','alternatives','conventions'])assert.deepEqual(d[k],unit[k],k);
    assert.equal(d.lineage.unit.supersedes.unitDigest,unit.supersedes.unitDigest);
    assert.equal(d.attributes.valence,'FAVOURABLE');assert.equal(successor.publicContent.polarity,'favourable');
    assert.equal(validPublicContent(successor.publicContent,ID),true);
    assert.deepEqual(d.lineage.relations.map(r=>[r.id,r.peerEffect]),[['QL1-REL-001','SHOWN_TOGETHER']]);
    for(const line of [753,744,756,757,758,760,761,762,763])assert.ok(d.lineage.sourceRefs.some(s=>s.startLine===line),line);
    assert.equal(records.find(r=>r.starId===TOKEN).contentDigest,V3_COMMITTED_RELEASED_DIGESTS[TOKEN],'the canonical packet carries the latest released successor (REVISIONS-39 V3-QA-161)');
    // The batch-1 pair partner record keeps its original digest; the canonical packet carries the latest released successor (updated by W12-2 prose hygiene).
    assert.equal(base.find(r=>r.starId===tokenOf(PEER)).contentDigest,V3_QUAN_LOC_BATCH1_REGISTRATION.contentDigests[PEER]);
    assert.equal(records.find(r=>r.starId===tokenOf(PEER)).contentDigest,V3_COMMITTED_RELEASED_DIGESTS[tokenOf(PEER)]);
});

test('registration is additive: existing released records byte-identical; the successor is released on its own review', () => {
    const {artifact,evaluation}=deriveV3Release(inputs);
    assert.deepEqual(Object.fromEntries(artifact.candidates.filter(c=>c.publication==='released').map(c=>[c.candidateId,c.contentDigest])),V3_COMMITTED_RELEASED_DIGESTS);
    assert.equal(artifact.candidates.filter(c=>c.publication==='released').length,Object.keys(V3_COMMITTED_RELEASED_DIGESTS).length); // exact pinned current release set, including later cohorts/rejections
    // Released on a fresh registered review of the successor digest (pair-atomic with Liêm Trinh:2).
    assert.equal(artifact.candidates.find(c=>c.candidateId===TOKEN).publication,'released');
    assert.deepEqual(evaluation.records.find(r=>r.starId===TOKEN).reasons,[]);
    const entry=JSON.parse(inputs.aiLedger).entries.find(e=>e.starId===TOKEN);
    assert.equal(entry.contentDigest,V3_COMMITTED_RELEASED_DIGESTS[TOKEN]);
    assert.equal(entry.aiVerification[0].decision,'approved');
    assert.equal(entry.aiVerification[0].reviewedDigest,V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS[0].contentDigest);
    assert.deepEqual(entry.aiVerification.at(-1).decision,'approved');
    assert.equal(entry.aiVerification.at(-1).reviewedDigest,V3_COMMITTED_RELEASED_DIGESTS[TOKEN]);
    assert.ok(Object.keys(inputs.reports).filter(p=>p.includes(TOKEN)).length>=1,'review reports exist for released successor chain');
    assert.ok(!artifact.candidates.some(c=>c.candidateId===tokenOf('P2:pha_quan:quan_loc:3')),'the blocked Phá Quân record is not registered');
});

test('any change to the batch-2 cohort, the r2 packet or the base digest fails the derivation closed', () => {
    assert.throws(()=>deriveQuanLocBatch1Records(p=>p===COHORT_PATH?read(p).replace('Quan Lộc','Quan Lộc '):read(p)),/V3_QUAN_LOC_SUCCESSOR_COHORT_PIN/);
    assert.throws(()=>deriveQuanLocBatch1Records(p=>p===PACKET_PATH?read(p).replace('"FAVOURABLE"','"MIXED"'):read(p)),/P2_COHORT_PACKET_PIN|P2_COHORT/);
    assert.throws(()=>deriveQuanLocBatch1Records(p=>p==='docs/engineering/release-preparation/quan-loc-batch1-cohort/candidates.authored.json'?read(p).replace('Quan Lộc','Quan Lộc '):read(p)),/V3_QUAN_LOC_COHORT_PIN/);
});

test('validator rejects editorial and scope mutations (tamper tests)', () => {
    const edit=(field,fn)=>x=>{const e=x.cohort.candidates[0].editorial;e[field]=Array.isArray(e[field])?e[field].map(fn):fn(e[field]);};
    has(mutated(edit('paragraphs',t=>t.replace('Tử Vi Đẩu Số Toàn Thư','một cuốn sách'))),'ATTRIBUTION');
    has(mutated(edit('paragraphs',t=>t+' Bạn sẽ có quyền thế.')),'CERTAIN_PREDICTION');
    has(mutated(edit('detailVi',t=>t+' Điều này cũng đúng ở cung Thiên Di.')),'CROSS_PALACE');
    has(mutated(edit('conditionVi',t=>t.replace('Liêm Trinh','Tham Lang'))),'STAR_CONDITION');
    has(mutated(edit('cautionVi',t=>t.replaceAll('không phải','là'))),'CAUTION_NEGATION');
    has(mutated(edit('paragraphs',t=>t.replaceAll('hiển đạt','bình thường').replace('thành tựu','kết quả'))),'POLARITY');
    // The public text must disclose every star that withholds the reading, and the unadopted basis.
    for(const star of ['Hỏa Tinh','Địa Kiếp','Hữu Bật','Đà La'])has(mutated(edit('exclusionVi',t=>t.replaceAll(star,'sao kia'))),'EXCLUSION_DISCLOSURE');
    has(mutated(edit('exclusionVi',t=>t.replace('chưa được thông qua','đã được thông qua'))),'EXCLUSION_BASIS');
    has(mutated(edit('exclusionVi',t=>t+' Theo quy ước CO-1.')),'PRIVATE_TEXT');
    has(mutated(edit('sourceDisclosureVi',()=>'Nội dung diễn giải từ sách cổ Tử Vi; bản chép chưa được xác thực với bản gốc và quyền sử dụng nguồn chưa được xác nhận.')),'DISCLOSURE');
    has(mutated(edit('cautionVi',t=>t+' Bản quyền nguồn chưa rõ.')),'RIGHTS_WORDING');
    has(mutated(x=>{x.cohort.candidates[0].editorial.detailVi+=' đổi';}),'SENTENCE_MAP_DIGEST');
    has(mutated(x=>{x.cohort.candidates[0].sentenceMap.find(m=>m.field==='exclusionVi').sourceIds=['J2-753','P2-PACKET'];}),'EXCLUSION_MAP_SOURCES');
    has(mutated(x=>{x.cohort.sources=x.cohort.sources.filter(s=>s.id!=='J2-762');}),'EXCLUSION_LINE_NOT_CITED');
    // A sentence copied from the superseded batch-1 text is rejected.
    const borrowed=valid().others[0].candidates.find(c=>c.unitId===ID).editorial.cautionVi;
    has(mutated(x=>{x.cohort.candidates[0].editorial.cautionVi=borrowed;}),'COPIED_SENTENCE');
    has(mutated(x=>{x.packet.units[0].exclusion=null;}),'SOURCE_UNIT_NOT_SUCCESSOR');
    has(mutated(x=>{x.packet.units[0].supersedes.unitDigest='0'.repeat(64);}),'SOURCE_UNIT_NOT_SUCCESSOR');
    has(mutated(x=>{x.cohort.candidates.push({...x.cohort.candidates[0],unitId:'P2:pha_quan:quan_loc:3'});}),'BLOCKED_UNIT_IN_COHORT');
    has(mutated(x=>{x.cohort.candidates[0].approval={decision:'approved'};}),'FORBIDDEN_RECORD_KEY');
    has(mutated(x=>{x.cohort.author.registeredEditorialReview=true;}),'AUTHOR_CLAIM');
    has(mutated(x=>{x.packetSha256='0'.repeat(64);}),'PACKET_PIN');
    has(mutated(x=>{x.artifact.candidates.find(c=>c.candidateId===TOKEN).publication='bogus';}),'UNIT_IN_RELEASE_ARTIFACT');
    has(mutated(x=>{x.relationSuccessors.successors=[];}),'PAIR_RELATION_MISSING');
});

test('the published executor runs the SUCCESSOR definition: only clean charts APPLY convention-free; CO-1 arms never yield APPLIES', () => {
    const execute=createPublishedP2Executor(ROOT);
    const want={positive_a:'APPLIES',positive_b:'APPLIES',excluded_hoa_tinh:'EXCLUDED',excluded_minor_malefic:'EXCLUDED',former_positive_b:'EXCLUDED',
        unresolved_kinh_duong:'UNRESOLVED',unresolved_linh_tinh:'UNRESOLVED',unresolved_da_la:'UNRESOLVED',unresolved_huu_bat:'UNRESOLVED',
        under_convention_opposite:'APPLIES_UNDER_CONVENTION',negative_host_only:'DOES_NOT_APPLY',negative_cohost_opposite:'DOES_NOT_APPLY',negative_host_absent:'DOES_NOT_APPLY'};
    for(const w of unit.witnesses.filter(w=>w.role!=='uncertain')){
        const result=execute(normalizedChartOf(w.cast),ID,'COMPUTED');
        assert.equal(result.unitId,ID);assert.equal(result.result,want[w.role],w.role);
        if(result.result==='APPLIES')assert.deepEqual(result.conventions,[],w.role);else if(result.result!=='DOES_NOT_APPLY')assert.ok(result.conventions.length,w.role);
    }
});

test('canonical review input bundle is exact, intact and approved for the successor and its pair partner', () => {
    for(const id of [ID,PEER]){
        const b=buildV3Bundle(tokenOf(id),{root:ROOT}),r=records.find(x=>x.starId===tokenOf(id));
        assert.equal(b.contentDigest,r.contentDigest);assert.deepEqual(b.definition,r.definition);
        assert.ok(b.citations.every(c=>!c.unavailable));
        assert.equal(b.currentEvaluation.checks.integrity,true);assert.equal(b.currentEvaluation.checks.aiVerification,true);
        assert.deepEqual(b.currentEvaluation.reasons,[]);
    }
});

test('generated preparation and engineering verification are current, withheld and grant no permission', () => {
    const file=p=>fs.readFileSync(path.join(ROOT,'docs/engineering/release-preparation/quan-loc-batch2-cohort',p),'utf8').replaceAll('\r\n','\n');
    const summary=preparationSummary(ROOT,QUAN_LOC_BATCH2_COHORT);
    assert.equal(file('prepared-records.generated.json'),JSON.stringify(summary,null,2)+'\n');
    assert.equal(summary.publication,'WITHHELD');assert.equal(summary.releaseDecisionsWritten,0);
    assert.deepEqual(summary.candidates.map(c=>[c.unitId,c.registered,c.contentDigest]),[[ID,true,V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS[0].contentDigest]]);
    const verification=verifyQuanLocBatch2Cohort(ROOT);
    assert.equal(file('verification.generated.json'),JSON.stringify(verification,null,2)+'\n');
    assert.equal(verification.releasePermission,'NONE');assert.equal(verification.casesChecked,14);
    assert.equal(run(['--check','--cohort='+QUAN_LOC_BATCH2_COHORT]).publication,'WITHHELD');
});
