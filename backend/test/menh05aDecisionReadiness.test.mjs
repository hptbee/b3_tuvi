import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {loadP2Wave2} from '../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {prepareV3Chart,evaluateV3Batch} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {reviewedDigest} from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {loadDomainContractAuthority,activeDecisions} from '../src/knowledge/semantics/domainContracts/index.js';
import {readV3Inputs,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {V3_RECORD_IDS} from '../src/knowledge/v3Release/v3Content.js';
import {V3_COMMITTED_RELEASED,releasedIdsOf} from './fixtures/v3CommittedRelease.mjs';
import {evaluateAll} from '../../docs/knowledge/research/v3-m3-menh-wave2c-units/tools/eval-lib.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const fixtures=read('backend/test/fixtures/menh05aDiscriminators.json');
const draft=read('docs/engineering/release-preparation/tham-lang-05a-unlock/preparation.json');
const wave=loadP2Wave2(root),units=wave.sources.contexts.flatMap(c=>c.packet.units);
const id='M3:menh:tham_lang:05a',sun='M3:menh:thai_duong:05a';
const raw=id=>units.find(u=>u.unitId===id);
function evaluate(cast,ids){
    const {normalizedChart:chart,calendar}=castLocalChart(cast);
    assert.equal(calendar.certainty,'COMPUTED');
    const p=prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(cast.hour)});
    assert.equal(p.valid,true);
    // Use the full registry whenever a requested continuation has relations; never omit its context.
    const hasPeers=wave.sources.relations.relations.some(r=>ids.includes(r.left)||ids.includes(r.right));
    const handles=hasPeers?wave.handles:wave.handles.filter(h=>ids.includes(h.unitId));
    const result=evaluateV3Batch(handles,p.handle);
    assert.equal(result.valid,true);
    return {chart,by:id=>result.results.find(r=>r.unitId===id)};
}
test('one neutral source identity cannot acquire authority from a draft editorial handoff',()=>{
    assert.equal(draft.unitId,id);
    for(const key of ['clause','clauseSha256','valence'])assert.equal(draft[key],raw(id)[key]);
    assert.deepEqual(draft.sourceLocator,raw(id).locator);
    assert.equal(reviewedDigest(raw(id)),draft.sourceRecordDigest);
    assert.equal(raw(id).valence,'NEUTRAL');assert.equal(raw(id).clause,'女命平常');
    assert.equal(wave.inventory.find(r=>r.unitId===id).interpretationAllowed,false);
    assert.equal(activeDecisions(loadDomainContractAuthority(root)).size,0);
    assert.equal(draft.status,'BLOCKED_PENDING_UNIT_SCOPED_DOMAIN_DECISION');
    assert.equal(draft.registeredEditorialReview,null);assert.equal(draft.publication,'WITHHELD');
});
test('six distinct solo seats remain held even though the recorded ADD/REPLACE operands agree',()=>{
    const solo=fixtures.thamLang.filter(f=>f.main.length===1);
    assert.deepEqual(solo.map(f=>f.branch).sort((a,b)=>a-b),[1,3,5,7,9,11]);
    assert.ok(raw(id).notComputable.includes('SCOPE-1/DIRECTIONAL (NOT_COMPUTABLE_YET)'));
    for(const f of solo){
        const {chart,by}=evaluate(f.cast,[id]);const m=chart.palaces.find(p=>p.functionId==='menh');
        assert.equal(m.branchId,f.branch);
        assert.deepEqual(m.stars.filter(s=>s.category==='chinh_tinh').map(s=>s.starId),['tham_lang']);
        const research=evaluateAll({units:[raw(id)],relations:[]},chart,hourBranchIndex(f.cast.hour)).get(id);
        assert.equal(research.result,'APPLIES','research MATCH is not production authority');
        assert.deepEqual(Object.values(research.alternativeResults),['APPLIES','APPLIES']);
        assert.equal(by(id).result,'UNRESOLVED','analytic solo exception is not adopted');
    }
});
test('all three main-cohost families preserve unresolved scope, including Liêm Trinh',()=>{
    const pairs=fixtures.thamLang.filter(f=>f.main.length===2);
    assert.deepEqual(pairs.map(f=>f.main.find(s=>s!=='tham_lang')).sort(),['liem_trinh','tu_vi','vu_khuc']);
    for(const f of pairs){
        const {chart,by}=evaluate(f.cast,[id]);
        assert.deepEqual(chart.palaces.find(p=>p.functionId==='menh').stars.filter(s=>s.category==='chinh_tinh').map(s=>s.starId).sort(),f.main);
        const research=evaluateAll({units:[raw(id)],relations:[]},chart,hourBranchIndex(f.cast.hour)).get(id);
        assert.deepEqual(Object.values(research.alternativeResults).sort(),['APPLIES','DOES_NOT_APPLY']);
        assert.equal(by(id).result,'UNRESOLVED');
    }
});
test('written sex and missing-host negatives remain false independently of unresolved scope',()=>{
    for(const name of ['negative_sex','negative_host_absent']){
        const w=raw(id).witnesses.find(w=>w.id===name);
        assert.equal(evaluate(w.cast,[id]).by(id).result,'DOES_NOT_APPLY');
    }
});
test('same-source adverse continuation is unresolved, not erased or a fabricated contested peer',()=>{
    const w=raw(id).witnesses.find(w=>w.id==='positive');
    const {by}=evaluate(w.cast,[id,'M3:menh:tham_lang:05b']);
    assert.equal(by('M3:menh:tham_lang:05b').result,'UNRESOLVED');
    assert.equal(by(id).result,'UNRESOLVED');assert.deepEqual(by(id).peers,[]);
    assert.ok(draft.editorialDraft.cautionVi.some(s=>s.includes('hãm địa')));
    // CONTESTED is not reachable with this unit's empty relation registry; no synthetic conflict is authored.
});
test('year-only and hour-only Sun examples discriminate readings but do not select one',()=>{
    for(const f of fixtures.sun){
        const {chart,by}=evaluate(f.cast,[sun]);const m=chart.palaces.find(p=>p.functionId==='menh');
        assert.equal(m.branchId,12);assert.deepEqual(m.stars.filter(s=>s.category==='chinh_tinh').map(s=>s.starId),['thai_duong']);
        assert.equal(chart.lunar.chiIndex,f.yearBranch);assert.equal(hourBranchIndex(f.cast.hour),f.hourBranch);
        assert.equal(f.yearBranch===9,f.hypotheticalYear);assert.equal(f.hourBranch===9,f.hypotheticalHour);
        assert.equal(by(sun).result,'UNRESOLVED','a discriminating fact is not source-reading authorization');
    }
});
test('handoff binds the draft Vietnamese wording and exact evidence, without a publication digest claim',()=>{
    const {handoffDigest,...content}=draft;assert.equal(reviewedDigest(content),handoffDigest);
    for(const [p,pin] of Object.entries(draft.evidencePins)){
        const text=fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8').replaceAll('\r\n','\n');
        assert.equal(createHash('sha256').update(text).digest('hex'),pin,p);
    }
    for(const mutate of [d=>d.valence='FAVOURABLE',d=>d.editorialDraft.paragraphs[0]+=' changed',d=>d.sourceRecordDigest='0'.repeat(64),d=>d.evidencePins={}]){
        const changed=structuredClone(content);mutate(changed);assert.notEqual(reviewedDigest(changed),handoffDigest);
    }
    assert.equal(Object.hasOwn(draft,'contentDigest'),false,'not a canonical review/publication bundle');
});
test('the preparation preserves the canonical artifact and existing publication regression fixture',()=>{
    const {artifact}=deriveV3Release(readV3Inputs());
    assert.deepEqual(artifact,read('backend/src/knowledge/v3Release/v3-release.v1.json'));
    assert.deepEqual(artifact.candidates.map(c=>c.candidateId),V3_RECORD_IDS);
    assert.deepEqual(releasedIdsOf(artifact),[...V3_COMMITTED_RELEASED]);
});
