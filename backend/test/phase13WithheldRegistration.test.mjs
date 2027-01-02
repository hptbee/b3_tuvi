// R52/R58 independent row/digest checkpoint, no reviewer authority or new publication.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { HISTORICAL, LIVE, NEW_CANDIDATE_IDS, PHASE13_R52_CANDIDATE_IDS, assertHistoricalReleaseCheckpoint, assertWithheldOnlySuccessor, assertSourceDigestBindings } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import { V3_RECORD_IDS } from '../src/knowledge/v3Release/v3Content.js';
import { readV3Inputs } from '../scripts/buildV3Release.mjs';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const snapshot = path => execFileSync('git',['show',`${HISTORICAL.base}:${path}`],{cwd:ROOT,maxBuffer:64*1024*1024});
const sha256 = raw => createHash('sha256').update(raw).digest('hex');
const artifact = JSON.parse(fs.readFileSync(new URL('../../'+HISTORICAL.artifactPath,import.meta.url)));
const ledger = JSON.parse(fs.readFileSync(new URL('../../'+HISTORICAL.ledgerPath,import.meta.url)));

test('historical 1616/1593/23 checkpoint is exact immutable Git evidence, not live artifact',()=>{
    const ar = snapshot(HISTORICAL.artifactPath), le = snapshot(HISTORICAL.ledgerPath);
    assert.equal(sha256(ar),HISTORICAL.artifactSha256);
    assert.equal(sha256(le),HISTORICAL.ledgerSha256);
    assertHistoricalReleaseCheckpoint(JSON.parse(ar),JSON.parse(le));
    const old = new Set(JSON.parse(ar).candidates.map(row=>row.candidateId));
    assert.equal(PHASE13_R52_CANDIDATE_IDS.length,224);
    assert.equal(NEW_CANDIDATE_IDS.length,251);
    assert.equal(new Set(NEW_CANDIDATE_IDS).size,251);
    assert.ok(NEW_CANDIDATE_IDS.every(id=>!old.has(id)));
    assert.deepEqual([...V3_RECORD_IDS].sort(),[...old,...NEW_CANDIDATE_IDS].sort(),'exact independently registered source roster');
});

test('live 1867/1655/212 successor preserves historical archive and enforces Carbon High approval + WITHHELD isolation',()=>{
    assertWithheldOnlySuccessor(artifact,ledger);
    const inputs = readV3Inputs();
    assert.equal(inputs.revisionProblem,null);
    const packet = JSON.parse(inputs.packet);
    assertSourceDigestBindings(ledger,packet.records);
    const altered=structuredClone(ledger);
    altered.entries.find(e=>e.starId===NEW_CANDIDATE_IDS[0]).contentDigest='0'.repeat(64);
    assert.throws(()=>assertSourceDigestBindings(altered,packet.records));
    assert.equal(defaultV3Release.warm(),true);
    assert.equal(defaultV3Release.releasedCount(),LIVE.released);
    assert.equal(defaultV3Release.readinessStatus(),'ready');
    assert.deepEqual(defaultV3Release.bootDiagnostics(),[]);
});

test('live exact inventory rejects missing, substituted, duplicate, old digest change, approval and withheld public leak',()=>{
    const fresh=()=>[structuredClone(artifact),structuredClone(ledger)];
    const withheldCards=artifact.candidates.filter(c=>c.publication==='withheld');
    const newId=withheldCards[0].candidateId, another=withheldCards[1].candidateId;
    const releasedId=artifact.candidates.find(c=>c.publication==='released').candidateId;
    const card=(a,id=newId)=>a.candidates.find(c=>c.candidateId===id);
    const entry=(l,id=newId)=>l.entries.find(e=>e.starId===id);
    const cases=[
        (a)=>a.candidates.splice(a.candidates.findIndex(c=>c.candidateId===newId),1),
        (a)=>{card(a).candidateId='unexpected';},
        (a)=>{card(a).candidateId=another;},
        (a)=>{card(a).publication='released';},
        (a)=>{card(a).publicContent={leak:true};},
        (a)=>{a.candidates.find(c=>c.publication==='released').contentDigest='0'.repeat(64);},
        (a,l)=>{entry(l,releasedId).aiVerification.push({decision:'rejected',reviewedDigest:card(a,releasedId).contentDigest});},
        (a,l)=>{entry(l).sourceAuthentication={status:'AUTHENTICATED'};},
        (a,l)=>{entry(l).rights={status:'CLEARED'};},
        (a,l)=>{l.entries.splice(l.entries.findIndex(e=>e.starId===newId),1);},
    ];
    for (const mutate of cases) {
        const [a,l]=fresh();
        mutate(a,l);
        assert.throws(()=>assertWithheldOnlySuccessor(a,l));
    }
});
