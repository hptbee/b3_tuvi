// R52/R58: independently pinned prior draft snapshot + exact additive source registry roster.
// This is a test oracle, not generated from the current artifact or ledger under test.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, URL as NodeURL } from 'node:url';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { tokenOf } from '../../src/knowledge/v3Release/v3Content.js';

const manifest = JSON.parse(fs.readFileSync(new NodeURL('../../private/integrationHub/phase13-withheld-registration-roster.v1.json', import.meta.url), 'utf8'));
export const HISTORICAL = Object.freeze({...manifest.historical});
export const LIVE = Object.freeze({...manifest.successor});
export const NEW_UNIT_IDS = Object.freeze([...manifest.newRegistration.unitIds]);
export const NEW_CANDIDATE_IDS = Object.freeze(NEW_UNIT_IDS.map(tokenOf));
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

export function assertWithheldOnlySuccessor(artifact, ledger) {
    exactInventory(artifact.candidates,'candidateId',LIVE.registered);
    exactInventory(ledger.entries,'starId',LIVE.registered);
    assert.equal(artifact.candidates.filter(row=>row.publication==='released').length,LIVE.released);
    assert.equal(artifact.candidates.filter(row=>row.publication==='withheld').length,LIVE.withheld);
    assertHistoricalReleaseCheckpoint(
        {candidates:priorCheckpointRows(artifact.candidates,'candidateId')},
        {entries:priorCheckpointRows(ledger.entries,'starId')},
    );
    const cards = new Map(artifact.candidates.map(row=>[row.candidateId,row]));
    const entries = new Map(ledger.entries.map(row=>[row.starId,row]));
    for (const id of NEW_CANDIDATE_IDS) {
        assert.deepEqual(cards.get(id),{candidateId:id,publication:'withheld'},'new card must be identity-only withheld');
        const row = entries.get(id);
        assert.ok(row, 'missing registration');
        assert.equal(row.recordId,`v3-interpretation-units.${id}`);
        assert.deepEqual(row.aiVerification,[]);
        assert.deepEqual(row.sourceAuthentication,{status:'UNRESOLVED'});
        assert.deepEqual(row.rights,{status:'UNRESOLVED'});
    }
}
