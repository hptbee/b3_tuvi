// Source-comparative ENGINE_CAST regressions, not independently authenticated golden charts.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadP2Wave2} from '../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import {wave2Pins, loadWave2Sources, WAVE2_REMAINING_RELATIONS_PATH} from '../src/knowledge/semantics/interpretationV3/wave2Sources.js';
import {prepareV3Chart, evaluateV3Batch} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {castLocalChart, LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {resolveRuleE} from '../src/knowledge/semantics/interpretationV3/peers.js';
import {reviewedDigest} from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';

const root=fileURLToPath(new URL('../../',import.meta.url)), wave=loadP2Wave2(root);
const units=wave.sources.contexts.flatMap(c=>c.packet.units), raw=id=>units.find(u=>u.unitId===id);
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const stars=['thien_co','thai_duong','tham_lang','thien_luong','that_sat'];
const positive=new Set(['APPLIES','APPLIES_UNDER_CONVENTION','CONTESTED']);
function evaluate(id,witnessId){
    const w=raw(id).witnesses.find(w=>w.id===witnessId);
    assert.ok(w,`${id}/${witnessId}`);
    return evaluateCast(id,w.cast);
}
function evaluateCast(id,cast){
    const {normalizedChart:chart,calendar}=castLocalChart(cast);
    assert.equal(calendar.certainty,'COMPUTED');
    const prepared=prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(cast.hour)});
    assert.equal(prepared.valid,true);
    const batch=evaluateV3Batch(wave.handles,prepared.handle);assert.equal(batch.valid,true);
    const by=id=>batch.results.find(r=>r.unitId===id);
    return {chart,result:by(id),by};
}
test('all 142 authored units retain source bytes, conditions and closed positive authority',()=>{
    const selected=wave.inventory.filter(r=>stars.includes(r.starId));
    assert.deepEqual(stars.map(s=>selected.filter(r=>r.starId===s).length),[21,44,27,23,27]);
    assert.equal(selected.filter(r=>r.compiled).length,138);
    assert.equal(selected.filter(r=>r.interpretationAllowed).length,0);
    for(const {packet,family} of wave.sources.contexts){
        if(!['wave2a','wave2b','wave2c'].includes(family))continue;
        const original=read(wave2Pins().families.find(f=>f.id===family).packetRef);
        assert.deepEqual(packet,original,'relations are additive; frozen units are not rewritten');
    }
    assert.equal(selected.filter(r=>r.encodeStatus==='READY').length,1);
    assert.ok(selected.find(r=>r.unitId==='M3:menh:thien_luong:06b').withheldReason);
    assert.ok(selected.every(r=>r.publication==='WITHHELD'));
});
test('dated source disposition snapshot accounts for every identity and exact frozen digest',()=>{
    const audit=read('docs/engineering/release-preparation/remaining-menh-five/source-dispositions.json');
    const selected=units.filter(u=>stars.includes(u.starId));
    assert.equal(audit.units.length,selected.length);
    assert.equal(new Set(audit.units.map(u=>u.unitId)).size,selected.length);
    for(const row of audit.units){
        const u=raw(row.unitId);assert.ok(u&&stars.includes(u.starId));
        assert.equal(row.sourceRecordDigest,reviewedDigest(u));
        assert.equal(row.line,u.locator.line);assert.equal(row.clauseSha256,u.clauseSha256);
        assert.equal(row.encodeStatus,u.encodeStatus);assert.deepEqual(row.blockers,u.blockers);
        assert.equal(row.predicateQuestion,u.predicateQuestion);
        assert.ok(read(row.packet).units.some(x=>x.unitId===u.unitId));
    }
    assert.equal(audit.newlyVerified,0);assert.equal(audit.publication,'WITHHELD');
});
test('new diagnostics only add unresolved LIVE_PEER qualifiers and retain historical relations',()=>{
    const additions=read(WAVE2_REMAINING_RELATIONS_PATH).successors;
    assert.equal(additions.length,9);
    for(const a of additions){
        assert.deepEqual([a.op,a.type,a.peerEffect,a.relationStatus],['add','qualifies','LIVE_PEER','UNRESOLVED']);
        assert.ok(wave.sources.relations.relations.some(r=>r.id===a.id&&r.left===a.left&&r.right===a.right));
    }
    const old=wave.sources.relations.relations.find(r=>r.left==='M3:menh:thien_co:09'&&r.right==='M3:menh:thien_co:17');
    assert.equal(old.peerEffect,'LIVE_PEER');
    const together=wave.sources.relations.relations.filter(r=>[r.left,r.right].includes('M3:menh:thien_luong:06b')&&r.peerEffect==='SHOWN_TOGETHER');
    assert.ok(together.length>0,'supportive context is not removed or netted');
});
test('missing, removed or forged diagnostic peers cannot bypass pinned loading',t=>{
    const temp=fs.mkdtempSync(path.join(os.tmpdir(),'remaining-menh-'));
    t.after(()=>fs.rmSync(temp,{recursive:true,force:true}));
    for(const file of Object.keys(wave2Pins().files)){
        const dest=path.join(temp,file);fs.mkdirSync(path.dirname(dest),{recursive:true});
        fs.copyFileSync(path.join(root,file),dest);
    }
    assert.equal(loadWave2Sources(temp).contexts.length,6);
    const target=path.join(temp,WAVE2_REMAINING_RELATIONS_PATH),original=read(WAVE2_REMAINING_RELATIONS_PATH);
    for(const mutate of [s=>s.successors=[],s=>s.successors[0].peerEffect='NONE',s=>s.successors[0].right='M3:menh:thien_dong:04a']){
        const changed=structuredClone(original);mutate(changed);fs.writeFileSync(target,JSON.stringify(changed));
        assert.throws(()=>loadWave2Sources(temp),/WAVE2_FILE_HASH_MISMATCH/);
    }
    fs.unlinkSync(target);assert.throws(()=>loadWave2Sources(temp),/ENOENT/);
});
test('TC17 outside its own table stems still has unresolved cohost evidence, never plain APPLIES',()=>{
    const {chart,result}=evaluate('M3:menh:thien_co:17','positive_0');
    const m=chart.palaces.find(p=>p.functionId==='menh');
    assert.equal(chart.lunar.canName,'Tân');assert.equal(m.branchId,9);
    assert.deepEqual(m.stars.filter(s=>s.category==='chinh_tinh').map(s=>s.starId).sort(),['thai_am','thien_co']);
    assert.equal(result.result,'UNRESOLVED');
    for(const id of ['15a','15b']){
        const p=result.peers.find(p=>p.unitId===`M3:menh:thai_am:${id}`);
        assert.equal(p.result,'UNRESOLVED');assert.equal(p.live,true);
    }
    assert.equal(result.peers.find(p=>p.unitId==='M3:menh:thien_co:09').live,false);
    // Rule E would contest a future authorized intrinsic hit; this grants no authority.
    assert.equal(resolveRuleE('APPLIES',result.peers),'CONTESTED');
});
test('TC17 overlap preserves original peer; a false sex condition stays DOES_NOT_APPLY',()=>{
    const overlap=evaluate('M3:menh:thien_co:17','contested_1').result;
    assert.equal(overlap.result,'UNRESOLVED');
    assert.ok(overlap.peers.some(p=>p.unitId==='M3:menh:thien_co:09'&&p.live));
    assert.equal(evaluate('M3:menh:thien_co:17','negative_2').result.result,'DOES_NOT_APPLY');
});
test('TL06b source-complete stem/seat hit retains necessary-condition and attachment dependencies',()=>{
    const {chart,result}=evaluate('M3:menh:thien_luong:06b','positive_0');
    assert.equal(chart.lunar.canName,'Nhâm');
    assert.equal(chart.palaces.find(p=>p.functionId==='menh').branchId,4);
    assert.equal(result.result,'UNRESOLVED');
    assert.equal(result.peers.find(p=>p.unitId==='M3:menh:thien_luong:05a').live,true);
    assert.deepEqual(result.peers.filter(p=>p.relationId.startsWith('W2A-TL06B-')).map(p=>p.unitId).sort(),
        ['05a','05b','06a'].map(n=>`M3:menh:thien_luong:${n}`));
    assert.equal(raw('M3:menh:thien_luong:06a').valence,'MIXED','attachment is not a fabricated polarity contradiction');
    assert.equal(evaluate('M3:menh:thien_luong:06b','negative_1').result.result,'DOES_NOT_APPLY');
});
test('TL03 shared-palace hit can mask its own unknown but cannot erase opposite cohost evidence',()=>{
    const id='M3:menh:thien_luong:03',base=raw(id).witnesses.find(w=>w.id==='positive_0').cast;
    for(const [gender,peer] of [[1,'15'],[-1,'06']]){
        // Real recasts; distinct recorded sex gates: female RD-10 context and explicit male source heading.
        const {chart,result}=evaluateCast(id,{...base,gender});
        const m=chart.palaces.find(p=>p.functionId==='menh');
        assert.deepEqual(m.stars.filter(s=>s.category==='chinh_tinh').map(s=>s.starId).sort(),['thien_co','thien_luong']);
        const p=result.peers.find(p=>p.unitId===`M3:menh:thien_co:${peer}`);
        assert.equal(p.result,'UNRESOLVED');assert.equal(p.live,true);
        assert.equal(result.result,'UNRESOLVED');
        assert.equal(resolveRuleE('APPLIES',result.peers),'CONTESTED');
    }
    assert.equal(evaluate(id,'unresolved_1').result.result,'UNRESOLVED');
    assert.equal(evaluate(id,'negative_2').result.result,'DOES_NOT_APPLY');
});
test('no-sát Thất Sát08a chart does not resolve every recorded literal counter-clause',()=>{
    const {chart,result,by}=evaluate('M3:menh:that_sat:08a','positive');
    const m=chart.palaces.find(p=>p.functionId==='menh');
    assert.equal(chart.lunar.canName,'Canh');assert.equal(m.branchId,5);
    // Literal independent offsets 0,4,8,6; never use the production relation helper as the oracle.
    const branches=[5,9,1,11];
    assert.equal(chart.palaces.filter(p=>branches.includes(p.branchId)).flatMap(p=>p.stars).some(s=>['kinh_duong','da_la','hoa_tinh','linh_tinh'].includes(s.starId)),false);
    assert.equal(by('M3:menh:that_sat:08b').result,'DOES_NOT_APPLY');
    assert.ok(raw('M3:menh:that_sat:08a').notComputable.some(s=>s.includes('every adverse own-entry')));
    for(const n of ['05','17a','17b'])assert.equal(by(`M3:menh:that_sat:${n}`).result,'UNRESOLVED');
    assert.equal(result.result,'UNRESOLVED');
    assert.equal(evaluate('M3:menh:that_sat:08a','negative_vary_birth_stem').result.result,'DOES_NOT_APPLY');
});
test('Tham Lang female reading stays blocked by source scope; male is false, not unknown',()=>{
    assert.equal(evaluate('M3:menh:tham_lang:05a','positive').result.result,'UNRESOLVED');
    assert.equal(evaluate('M3:menh:tham_lang:05a','negative_sex').result.result,'DOES_NOT_APPLY');
    assert.ok(raw('M3:menh:tham_lang:05a').blockers.some(b=>b.includes('SCOPE-1')));
});
test('Sun birth-branch proposal retains year-versus-hour source ambiguity',()=>{
    const u=raw('M3:menh:thai_duong:05a');
    assert.match(u.predicateQuestion,/year branch/);assert.match(u.predicateQuestion,/申 hour/);
    assert.equal(evaluate(u.unitId,'positive').result.result,'UNRESOLVED');
    assert.equal(evaluate(u.unitId,'negative_seat').result.result,'DOES_NOT_APPLY');
    assert.equal(positive.has(evaluate(u.unitId,'negative_host_absent').result.result),false);
});
