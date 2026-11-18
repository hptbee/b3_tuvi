import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    PACKET_PATH,
    validateJielanRecord,
    validateLocalWitnessHashes,
    validateSourcesPacket,
    validateToyoBunkoRecord,
    validateTransmissionDependencies
} from './validate-toyo-bunko-jielan-v2.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const loadPacket = () => JSON.parse(readFileSync(join(ROOT, PACKET_PATH), 'utf8'));

test('validates the committed v2 research packet against preserved PR #711/#712 and W1/J2/J3 witness files', () => {
    const result = validateSourcesPacket(loadPacket(), ROOT);
    assert.equal(result.sourceAuthentication, 'UNRESOLVED');
    assert.equal(result.rights, 'UNRESOLVED');
    assert.equal(result.eligibility, 'BIBLIOGRAPHIC_RESEARCH_ONLY_NOT_SOURCE_READY');
    assert.equal(result.preservedHistoricalFiles, 3);
    assert.equal(result.localWitnessFiles, 14);
    assert.equal(result.jielanChainNodes, 4);
});

test('refuses to promote sourceAuthentication, rights, or eligibility', () => {
    const packet = loadPacket();
    assert.throws(() => validateSourcesPacket({ ...packet, sourceAuthentication: 'AUTHENTICATED' }, ROOT), /UNRESOLVED/);
    assert.throws(() => validateSourcesPacket({ ...packet, rights: 'PUBLIC_DOMAIN' }, ROOT), /UNRESOLVED/);
    assert.throws(() => validateSourcesPacket({ ...packet, eligibility: 'SOURCE_READY' }, ROOT), /eligibility invalid/);
});

test('refuses to drop Toyo Bunko unverified catalog fields, revert REC-TB-01..03, or promote Toyo Bunko status', () => {
    const packet = loadPacket();
    assert.throws(() => validateToyoBunkoRecord({ ...packet.toyoBunkoQuanji, rights: 'CLEARED' }), /UNRESOLVED/);
    assert.throws(() => validateToyoBunkoRecord({ ...packet.toyoBunkoQuanji, unverifiedFields: ['physicalDimensionsAndColumns'] }), /unverified catalog fields/);
    assert.throws(() => validateToyoBunkoRecord({ ...packet.toyoBunkoQuanji, luoHongxianPrefaceStatus: 'PRESENT_IN_CHEN_2021_TABLE' }), /ABSENT_IN_CHEN_2021_TABLE_ROWS_3_4/);
    assert.throws(() => validateToyoBunkoRecord({ ...packet.toyoBunkoQuanji, catalogRecordObserved: { ...packet.toyoBunkoQuanji.catalogRecordObserved, hasImage: true } }), /hasImage: false/);
    assert.throws(() => validateToyoBunkoRecord({ ...packet.toyoBunkoQuanji, catalogRecordObserved: { ...packet.toyoBunkoQuanji.catalogRecordObserved, editionType: '刊本' } }), /鈔本/);
    assert.throws(() => validateSourcesPacket({ ...packet, errata: [] }, ROOT), /REC-TB-01\.\.03/);
    const revertedComp = structuredClone(packet);
    revertedComp.structuralComparison.ToyoBunkoQuanji.luoPreface = 'PRESENT (per Chen Zhaoyin 2021 p. 60 table)';
    assert.throws(() => validateSourcesPacket(revertedComp, ROOT), /ABSENT_IN_CHEN_2021_TABLE_ROWS_3_4/);
});

test('enforces Jielan transmission dependencies and blocks counting mirrors as independent corroboration', () => {
    const packet = loadPacket();
    const chain = structuredClone(packet.jielan.transmissionChain);
    chain[2].independentCorroboration = true;
    assert.throws(() => validateTransmissionDependencies(chain), /independentCorroboration/);

    const missingDep = structuredClone(packet.jielan.transmissionChain);
    missingDep[3].dependsOn = [];
    assert.throws(() => validateTransmissionDependencies(missingDep), /must record dependencies/);

    const badTier = structuredClone(packet.jielan.transmissionChain);
    badTier[3].tier = 1;
    assert.throws(() => validateTransmissionDependencies(badTier), /tier must strictly exceed/);

    assert.throws(() => validateJielanRecord({ ...packet.jielan, wanli9Claim: { ...packet.jielan.wanli9Claim, sourceAuthentication: 'VERIFIED' } }), /UNRESOLVED/);
});

test('rejects modified local witness hashes and unsafe paths', () => {
    const packet = loadPacket();
    const first = packet.preservesHistoricalVersions[0];
    assert.throws(
        () => validateLocalWitnessHashes([first], ROOT, () => 'mutated historical v1 file'),
        /SHA-256 mismatch|Line count mismatch/
    );
    assert.throws(
        () => validateLocalWitnessHashes([{ ...first, path: '../outside/README.md' }], ROOT, () => ''),
        /Unsafe relative path/
    );
});
