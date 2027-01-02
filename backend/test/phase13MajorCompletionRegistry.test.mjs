// R52 follow-up: a real loader failure in the already-registered Phase 13 source
// family must not poison historical released major units. Source registry preparation
// is distinct from editorial eligibility and never authorizes publication.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadPublishedP2MajorCompletion } from '../src/knowledge/semantics/interpretationV3/p2MajorCompletion.js';
import { compileP2Placement, majorCompletionPendingDecisions } from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { DK, MAJOR_COMPLETION_REACHABLE_DECISION_KEYS, MAJOR_COMPLETION_CO1_NONNET_REACHABLE_DECISION_KEYS } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { grantedAuthorityKeys, loadPublishedDomainAuthority } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { MAJOR_COMPLETION_UNIT_IDS, tokenOf } from '../src/knowledge/v3Release/v3Content.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const co1Cohorts=new Map([
    ['major-p13c1-co1-nonnet',25],
    ['major-p13c2-co1-nonnet',20],
    ['major-p13c3-co1-nonnet',24],
]);

test('actual major completion loader prepares all 509 exact pinned source units; 69 CO1 non-netting units get only their own pinned pending keys',()=>{
    const authority=loadPublishedDomainAuthority(root);
    const keys=grantedAuthorityKeys(authority);
    assert.equal(keys.size,86);
    for(const key of [DK.CO1_OPPOSING_NONNET,DK.BR_MV_PAIR,DK.P2_SHA]) assert.equal(keys.has(key),true);
    for(const key of [DK.CO1_OPPOSING_NONNET,DK.BR_MV_PAIR,DK.P2_SHA]) assert.equal(MAJOR_COMPLETION_REACHABLE_DECISION_KEYS.includes(key),false,'frozen old family remains unchanged');

    const loaded=loadPublishedP2MajorCompletion(root);
    assert.equal(loaded.inventory.length,509);
    assert.equal(loaded.handles.length,509);
    assert.deepEqual(loaded.inventory.map(r=>r.unitId).sort(),[...MAJOR_COMPLETION_UNIT_IDS].sort());
    assert.deepEqual([...loaded.closure.unitIds].sort(),[...MAJOR_COMPLETION_UNIT_IDS].sort());
    assert.equal(loaded.closure.relationCount,0);
    assert.equal(loaded.inventory.every(r=>r.publication==='WITHHELD'&&r.interpretationAllowed===false),true,'source preparation has no publication authority');

    const byCohort=loaded.sources.contexts.filter(c=>co1Cohorts.has(c.family.id));
    assert.equal(byCohort.length,3);
    let count=0;
    const release=JSON.parse(fs.readFileSync(new URL('../src/knowledge/v3Release/v3-release.v1.json',import.meta.url)));
    for(const {family,packet,context} of byCohort){
        assert.equal(packet.units.length,co1Cohorts.get(family.id));
        for(const raw of packet.units){
            count++;
            assert.ok(raw.blockers.includes(DK.CO1_OPPOSING_NONNET));
            assert.ok(raw.blockers.every(k=>MAJOR_COMPLETION_CO1_NONNET_REACHABLE_DECISION_KEYS.includes(k)&&keys.has(k)));
            assert.deepEqual(majorCompletionPendingDecisions(raw),[...raw.blockers].sort());
            // This source-only fix works before or after the separate R52 registration.
            // R52 explicitly tests that registered rows are present; here neither absence
            // nor registration can be interpreted as release.
            const card=release.candidates.find(c=>c.candidateId===tokenOf(raw.unitId));
            if(card!==undefined) assert.deepEqual(card,{candidateId:tokenOf(raw.unitId),publication:'withheld'});
        }
        const raw=packet.units[0];
        const wrongKey=structuredClone(raw);wrongKey.blockers.push(DK.P2_SHA);
        if(raw.blockers.includes(DK.P2_SHA)) wrongKey.blockers.push(DK.CO1_OPPOSING_NONNET);
        assert.throws(()=>majorCompletionPendingDecisions(wrongKey),/MAJOR_COMPLETION_DECISION_BLOCKER_INVALID/);
        const wrongId=structuredClone(raw);wrongId.unitId='P2:tham_lang:tai_bach:999';
        assert.throws(()=>majorCompletionPendingDecisions(wrongId),/MAJOR_COMPLETION_DECISION_BLOCKER_INVALID/);
        const wrongSource=structuredClone(raw);wrongSource.notes='altered registered source';
        assert.throws(()=>majorCompletionPendingDecisions(wrongSource),/MAJOR_COMPLETION_DECISION_BLOCKER_INVALID/);
        assert.equal(compileP2Placement({...context,raw:wrongSource}).valid,false);
    }
    assert.equal(count,69);
    const old=loaded.sources.contexts.find(c=>!co1Cohorts.has(c.family.id)).packet.units[0];
    const forged=structuredClone(old);forged.encodeStatus='READY_PENDING_DECISION';forged.blockers=[DK.CO1_OPPOSING_NONNET];
    assert.throws(()=>majorCompletionPendingDecisions(forged),/MAJOR_COMPLETION_DECISION_BLOCKER_INVALID/);
});
