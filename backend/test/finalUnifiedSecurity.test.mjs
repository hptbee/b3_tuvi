// Independent synthetic boundary cases for the private unified DTO.
// The oracle is the capability contract: caller data cannot mint provenance or publication authority.
import test from 'node:test';
import assert from 'node:assert/strict';
import {canonicalJson, sha256Hex} from '../src/knowledge/stars/starContent.js';
import {committed, REF001} from './helpers/m6Fixtures.mjs';
import {loadUnifiedEvidenceSource, prepareUnifiedChart, evaluateUnifiedEvidence,
    projectUnifiedEvidence, validateUnifiedEvidence, UNIFIED_LIMITS} from '../private/unifiedEvidence/index.js';

const request = committed(REF001).request;
const source = loadUnifiedEvidenceSource();
const chart = prepareUnifiedChart(request);
assert.equal(chart.valid, true);
const evaluation = evaluateUnifiedEvidence(source, chart.handle);
const dto = projectUnifiedEvidence(evaluation);
const clone = () => structuredClone(dto);
const rehash = value => {
    const {resultDigest, ...body} = value;
    value.resultDigest = sha256Hex(canonicalJson(body));
    return value;
};

test('coherently rehashed provenance and identity substitutions do not mint unified evidence', () => {
    assert.equal(validateUnifiedEvidence(dto, evaluation).valid, true);
    const mutations = [
        d => { d.claims.find(c => c.provenance.sourceRefs.length).provenance.sourceRefs[0].sourceId = 'forged-source'; },
        d => { d.claims.find(c => c.layer === 'M5' && c.provenance.sourceRefs.length).provenance.sourceRefs[0].passageDigest = '0'.repeat(64); },
        d => { d.identities.find(i => i.sourceRefs.length).sourceRefs[0].hash = '0'.repeat(64); },
        d => { d.claims.find(c => c.layer === 'M6').evidenceRef.layerDigest = '0'.repeat(64); },
        d => { d.claims.find(c => c.layer === 'M5').structural.evidenceClass = 'APPLICABLE'; },
        d => { d.crossLayer.unresolvedPeerRelations[0].status = 'BOUND'; },
        d => { d.claims[0].publication.grant = {reviewer: 'invented'}; },
    ];
    for (const [index, mutate] of mutations.entries()) {
        const candidate = clone();
        mutate(candidate);
        rehash(candidate);
        const {resultDigest, ...body} = candidate;
        assert.equal(resultDigest, sha256Hex(canonicalJson(body)), `coherent digest ${index}`);
        assert.notEqual(resultDigest, dto.resultDigest, `changed digest ${index}`);
        assert.equal(validateUnifiedEvidence(candidate, evaluation).valid, false, `forgery ${index}`);
    }
    assert.equal(validateUnifiedEvidence(dto, evaluation).valid, true);
});

test('hostile chart and DTO objects fail closed without caller getters or Proxy traps', () => {
    let calls = 0;
    const getter = Object.defineProperty({...request}, 'input', {enumerable: true, get() {calls++; throw Error('getter ran');}});
    const proxy = new Proxy({}, {get() {calls++; throw Error('get trap');}, ownKeys() {calls++; throw Error('keys trap');}});
    const cycle = {}; cycle.self = cycle;
    let deep = {}; for (let i = 0; i < 40; i++) deep = {deep};
    const pollution = JSON.parse('{"__proto__":{"polluted":true}}');
    const constructorPollution = JSON.parse('{"constructor":{"prototype":{"polluted":true}}}');
    const sparse = Array(1);
    const manySmallStrings = {filler: Array.from({length: 190}, () => 'x'.repeat(23000))};
    const hostile = [getter, proxy, cycle, deep, pollution, constructorPollution, sparse, manySmallStrings];
    for (const [index, value] of hostile.entries()) {
        assert.equal(prepareUnifiedChart(value).valid, false, `chart ${index}`);
        assert.deepEqual(validateUnifiedEvidence(value, evaluation), {valid: false}, `DTO ${index}`);
    }
    assert.equal(calls, 0);
    assert.equal({}.polluted, undefined);
    assert.ok(190 * 23000 > UNIFIED_LIMITS.bytes);
    assert.equal(validateUnifiedEvidence(dto, evaluation).valid, true);
});
