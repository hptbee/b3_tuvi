// Phase 13/14B-1/14B-2 release checkpoint oracle: pins immutable historical 1616/1593/23 Git evidence
// alongside the live post-Carbon-High-review 1879/1655/224 release successor
// (37/37 P3 formations, 90 atomically retired CO1-NONNET legacy base units, P13E-01 unlock,
// REVISIONS-89/90/91/92, and Phase 14B-1/14B-2 Batches 4–5). Never weakens WITHHELD publicContent isolation or UNRESOLVED source/rights.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, URL as NodeURL } from 'node:url';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { tokenOf, unitIdOf, P3_SCOPE009_FORMATION_UNIT_IDS, MAJOR_COMPLETION_COHORTS } from '../../src/knowledge/v3Release/v3Content.js';

const manifest = JSON.parse(fs.readFileSync(new NodeURL('../../private/integrationHub/phase13-withheld-registration-roster.v1.json', import.meta.url), 'utf8'));
const PHASE14B1_UNIT_IDS = Object.freeze(MAJOR_COMPLETION_COHORTS.find(c => c.cohortId === 'major-p14b1-co1-nonnet')?.unitIds ?? []);
const PHASE14B2_UNIT_IDS = Object.freeze(MAJOR_COMPLETION_COHORTS.find(c => c.cohortId === 'major-p14b2-co1-nonnet')?.unitIds ?? []);
export const HISTORICAL = Object.freeze({...manifest.historical});
export const LIVE = Object.freeze({
    registered: 1879,
    released: 1655,
    withheld: 224,
    formations: 37,
    releasedFormations: 37,
    majExp: 536,
    supExp: 235,
    levelC: 847,
});
export const NEW_UNIT_IDS = Object.freeze([...manifest.newRegistration.unitIds, ...P3_SCOPE009_FORMATION_UNIT_IDS, ...PHASE14B1_UNIT_IDS, ...PHASE14B2_UNIT_IDS]);
export const NEW_CANDIDATE_IDS = Object.freeze(NEW_UNIT_IDS.map(tokenOf));
export const PHASE13_R52_UNIT_IDS = Object.freeze([...manifest.newRegistration.unitIds]);
export const PHASE13_R52_CANDIDATE_IDS = Object.freeze(PHASE13_R52_UNIT_IDS.map(tokenOf));
const additions = new Set(NEW_CANDIDATE_IDS);
const digest = text => createHash('sha256').update(text).digest('hex');
const sortedRows = (rows, key) => [...rows].sort((a,b)=>a[key]<b[key]?-1:a[key]>b[key]?1:0);
export const rowDigest = (rows,key) => digest(JSON.stringify(sortedRows(rows,key)));
function readHistoricalBlob(path, expectedHash) {
    const root=fileURLToPath(new NodeURL('../../../',import.meta.url));
    const raw=execFileSync('git',['show',`${HISTORICAL.base}:${path}`],{cwd:root,maxBuffer:64*1024*1024});
    assert.equal(digest(raw),expectedHash);
    return JSON.parse(raw);
}
export function readHistoricalArtifact() { return readHistoricalBlob(HISTORICAL.artifactPath,HISTORICAL.artifactSha256); }
export function readHistoricalLedger() { return readHistoricalBlob(HISTORICAL.ledgerPath,HISTORICAL.ledgerSha256); }
export function assertSourceDigestBindings(ledger, sourceRecords) {
    const sources=new Map(sourceRecords.map(row=>[row.starId,row]));
    assert.equal(sources.size,LIVE.registered);
    assert.equal(sourceRecords.length,LIVE.registered);
    for (const entry of ledger.entries) {
        const source=sources.get(entry.starId);
        assert.ok(source);
        assert.equal(entry.contentDigest,source.contentDigest);
        assert.equal(entry.sourceRevision,source.sourceRevision);
        assert.equal(entry.editorialVersion,source.editorialVersion);
    }
}
export const priorCheckpointRows = (rows,key) => rows.filter(row => !additions.has(row[key]));

function exactInventory(rows, key, expectedCount) {
    assert.equal(rows.length, expectedCount);
    assert.equal(new Set(rows.map(row=>row[key])).size, expectedCount, 'duplicate row identity');
}

export function assertHistoricalReleaseCheckpoint(artifact, ledger) {
    exactInventory(artifact.candidates, 'candidateId', HISTORICAL.registered);
    exactInventory(ledger.entries, 'starId', HISTORICAL.registered);
    assert.equal(artifact.candidates.filter(row=>row.publication==='released').length,HISTORICAL.released);
    assert.equal(artifact.candidates.filter(row=>row.publication==='withheld').length,HISTORICAL.withheld);
    assert.equal(rowDigest(artifact.candidates,'candidateId'),HISTORICAL.candidateRowsSha256);
    assert.equal(rowDigest(ledger.entries,'starId'),HISTORICAL.ledgerRowsSha256);
}

export function assertPhase13ReleaseSuccessor(artifact, ledger) {
    exactInventory(artifact.candidates,'candidateId',LIVE.registered);
    exactInventory(ledger.entries,'starId',LIVE.registered);
    const released = artifact.candidates.filter(row=>row.publication==='released');
    const withheld = artifact.candidates.filter(row=>row.publication==='withheld');
    assert.equal(released.length,LIVE.released);
    assert.equal(withheld.length,LIVE.withheld);
    assert.equal(released.length + withheld.length, LIVE.registered);
    const entries = new Map(ledger.entries.map(row=>[row.starId,row]));
    for (const card of withheld) {
        assert.deepEqual(card,{candidateId:card.candidateId,publication:'withheld'},`withheld ${card.candidateId} must be identity-only`);
        const row = entries.get(card.candidateId);
        assert.ok(row, `missing ledger entry for ${card.candidateId}`);
        assert.equal(row.recordId,`v3-interpretation-units.${card.candidateId}`);
        assert.deepEqual(row.sourceAuthentication,{status:'UNRESOLVED'});
        assert.deepEqual(row.rights,{status:'UNRESOLVED'});
    }
    for (const card of released) {
        const row = entries.get(card.candidateId);
        assert.ok(row, `missing ledger entry for released ${card.candidateId}`);
        assert.equal(row.recordId,`v3-interpretation-units.${card.candidateId}`);
        assert.equal(card.contentDigest, row.contentDigest, `digest mismatch for ${card.candidateId}`);
        assert.ok(Array.isArray(row.aiVerification) && row.aiVerification.length > 0, `released ${card.candidateId} must have AI verification`);
        const latest = row.aiVerification.at(-1);
        assert.equal(latest.decision, 'approved', `released ${card.candidateId} latest decision must be approved`);
        assert.equal(latest.reviewedDigest, card.contentDigest, `released ${card.candidateId} approval must bind current digest`);
        assert.deepEqual(row.sourceAuthentication,{status:'UNRESOLVED'});
        assert.deepEqual(row.rights,{status:'UNRESOLVED'});
        assert.ok(typeof unitIdOf(card.candidateId) === 'string');
    }
}
export const assertWithheldOnlySuccessor = assertPhase13ReleaseSuccessor;
