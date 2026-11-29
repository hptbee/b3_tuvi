import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { ROOT, SOURCES, prepEngine, makeRoot } from './fixtures/formationsV3Charts.mjs';
import { bindEvidence, loadFormationSources, isFormationEvidenceTable, getFormationEvidence } from '../src/knowledge/semantics/formationsV3/sources.js';
import { FORMATION_DEFINITIONS_V1, validateFormationDefinition } from '../src/knowledge/semantics/formationsV3/definitions.js';
import { evaluateFormation } from '../src/knowledge/semantics/formationsV3/evaluate.js';

const read = path => readFileSync(resolve(ROOT, path), 'utf8');
const research = JSON.parse(read('docs/knowledge/combination-research.json')).entries;
const passages = JSON.parse(read('docs/knowledge/combination-passages.json')).entries;
const def = id => FORMATION_DEFINITIONS_V1.find(d => d.definitionId === id);
const researchOf = d => structuredClone(research.find(r => r.combinationId === d.source.researchId));
const passageOf = d => passages.find(p => p.combinationName === research.find(r => r.combinationId === d.source.researchId).combinationName && p.located);
const asMap = table => new Map(table.keys().map(key => [key, table.get(key)]));
const D8 = () => prepEngine(1984, 4, 18, 1);   // Menh without a major star
const D10 = () => prepEngine(1984, 6, 7, 1);   // Thien Co at Menh
const FLANK = () => prepEngine(1994, 2, 0, 1); // Kinh at Mao, Da at Suu, Menh at Dan

test('S1: independent digest check, then every source-bound definition is COMPLETE and the unsourced peer is INCOMPLETE', () => {
    // Independent oracle: hash the trimmed span ourselves and compare with the stored digest.
    for (const id of ['FD-01', 'FD-02', 'FD-03', 'FD-04', 'FD-05', 'FD-06']) {
        const d = def(id), r = researchOf(d);
        const span = read(d.source.spanFile).replace(/\r\n/g, '\n').trim();
        assert.equal(createHash('sha256').update(span).digest('hex'), r.evidence.passageDigest, `${id} stored digest is over the trimmed span`);
        for (const literal of d.source.literal) assert.ok(span.includes(literal), `${id} literal`);
        // Independent check of the decision accounting: every condition of the accepted decision has a row, and no extra rows.
        const conditions = JSON.parse(read(d.source.decisionFile)).conditions;
        assert.deepEqual(Object.keys(d.decisionConditions).sort(), [...conditions].sort(), `${id} decision conditions`);
        const evidence = SOURCES.get(id);
        assert.equal(evidence.state, 'COMPLETE', id);
        assert.equal(evidence.digestVerified, true);
        assert.equal(evidence.literalFound, true);
        assert.equal(evidence.passageDigest, r.evidence.passageDigest);
        assert.deepEqual(evidence.limitations, r.limitations);
        assert.ok(evidence.limitations.length > 0);
        assert.equal(evidence.locator, d.source.locator);
        assert.equal(r.sourceStatus, 'SOURCE_LOCATED');
    }
    const peer = SOURCES.get('FD-P58');
    assert.equal(peer.state, 'INCOMPLETE');
    assert.equal(peer.digestVerified, false);
    assert.equal(peer.passageDigest, null);
    assert.deepEqual(peer.limitations, research.find(r => r.combinationId === 'combo_58').limitations);
    assert.equal(Object.isFrozen(SOURCES.get('FD-02')), true);
});

test('S1b: CRLF checkouts and untrimmed text: digest is over normalised trimmed text', () => {
    const d = def('FD-02');
    const crlf = path => read(path).replace(/\r?\n/g, '\r\n') + '\r\n';
    assert.equal(bindEvidence(d, researchOf(d), passageOf(d), crlf).digestVerified, true);
    const untrimmed = path => '\n\n' + read(path) + '\n\n';
    assert.equal(bindEvidence(d, researchOf(d), passageOf(d), untrimmed).digestVerified, true);
});

test('S1c: a located span with a wrong path, a traversal path, or a thrown read is never COMPLETE', () => {
    const d = def('FD-02');
    const wrongPassage = { ...passageOf(d), spanFile: 'docs/knowledge/passages/tu-phu-dong-cung/span.txt' };
    assert.equal(bindEvidence(d, researchOf(d), wrongPassage, read).state, 'INCOMPLETE');
    const traversal = structuredClone(d);
    traversal.source.spanFile = 'docs/../backend/package.json';
    assert.equal(bindEvidence(traversal, researchOf(d), { ...passageOf(d), spanFile: traversal.source.spanFile }, read).state, 'INCOMPLETE');
    assert.equal(bindEvidence(d, researchOf(d), passageOf(d), () => { throw Error('boom'); }).state, 'INCOMPLETE');
    assert.equal(bindEvidence(d, null, passageOf(d), read).state, 'INCOMPLETE');
    const notLocated = researchOf(d);
    notLocated.sourceStatus = 'SOURCE_INACCESSIBLE';
    assert.equal(bindEvidence(d, notLocated, passageOf(d), read).state, 'INCOMPLETE');
    const unaccepted = researchOf(d);
    unaccepted.decision = 'PASSAGE_NOT_LOCATED';
    assert.equal(bindEvidence(d, unaccepted, passageOf(d), read).state, 'INCOMPLETE');
    assert.equal(bindEvidence(d, researchOf(d), passageOf(d), read).state, 'COMPLETE');
});

test('S1d: every condition of the accepted decision must be encoded or explicitly non-gating with a justification', () => {
    const d = def('FD-03');
    assert.equal(bindEvidence(d, researchOf(d), passageOf(d), read).state, 'COMPLETE');
    const without = key => { const c = structuredClone(d); delete c.decisionConditions[key]; return c; };
    // The old rule accepted "any grade declared"; the dropped bright condition must now be detected specifically.
    assert.equal(bindEvidence(without('bright'), researchOf(d), passageOf(d), read).state, 'INCOMPLETE');
    assert.equal(bindEvidence(without('branch_suu_mui'), researchOf(d), passageOf(d), read).state, 'INCOMPLETE');
    const extra = structuredClone(d);
    extra.decisionConditions.invented = { disposition: 'ENCODED', ref: 'x' };
    assert.equal(bindEvidence(extra, researchOf(d), passageOf(d), read).state, 'INCOMPLETE');
    const unjustified = structuredClone(d);
    delete unjustified.decisionConditions.strengthened_by_khoa_quyen_loc.justification;
    assert.equal(bindEvidence(unjustified, researchOf(d), passageOf(d), read).state, 'INCOMPLETE');
    const bare = structuredClone(d);
    bare.decisionConditions.bright = { disposition: 'ENCODED' };
    assert.equal(bindEvidence(bare, researchOf(d), passageOf(d), read).state, 'INCOMPLETE');
    const noFile = structuredClone(d);
    delete noFile.source.decisionFile;
    assert.equal(bindEvidence(noFile, researchOf(d), passageOf(d), read).state, 'INCOMPLETE');
    const badFile = structuredClone(d);
    badFile.source.decisionFile = 'docs/knowledge/decisions/../../combination-research.json';
    assert.equal(bindEvidence(badFile, researchOf(d), passageOf(d), read).state, 'INCOMPLETE');
});

test('S2: a tampered pinned digest makes FD-02 INCOMPLETE through the loader; positive degrades, negative does not', () => {
    const tampered = makeRoot(edit => edit('docs/knowledge/combination-research.json', text => {
        const rows = JSON.parse(text);
        rows.entries.find(r => r.combinationId === 'combo_32').evidence.passageDigest = '0'.repeat(64);
        return JSON.stringify(rows);
    }));
    try {
        const evidence = tampered.sources.get('FD-02');
        assert.equal(evidence.digestVerified, false);
        assert.equal(evidence.state, 'INCOMPLETE');
        const high = evaluateFormation('FD-02', D8().prepared.handle, { sources: tampered.sources });
        assert.equal(high.status, 'UNRESOLVED');
        assert.ok(high.reasonCodes.includes('SOURCE_EVIDENCE_INCOMPLETE'));
        assert.equal(high.evidence.digestVerified, false);
        assert.equal(evaluateFormation('FD-02', D10().prepared.handle, { sources: tampered.sources }).status, 'DOES_NOT_APPLY');
        assert.equal(tampered.sources.get('FD-03').state, 'COMPLETE', 'other definitions are unaffected');
    } finally { tampered.cleanup(); }
    assert.equal(evaluateFormation('FD-02', D8().prepared.handle, { sources: SOURCES }).status, 'APPLIES');
});

test('S2b: an untampered copy of the pinned files loads identically (the temp-root helper is faithful)', () => {
    const copy = makeRoot();
    try {
        for (const d of FORMATION_DEFINITIONS_V1) assert.deepEqual(copy.sources.get(d.definitionId), SOURCES.get(d.definitionId), d.definitionId);
    } finally { copy.cleanup(); }
});

test('S3: a literal edited by one character is not found, so the evidence is INCOMPLETE', () => {
    const d = structuredClone(def('FD-02'));
    d.source.literal = [d.source.literal[0].replace('Chính diệu', 'Chính diệv')];
    const evidence = bindEvidence(d, researchOf(d), passageOf(d), read);
    assert.equal(evidence.literalFound, false);
    assert.equal(evidence.digestVerified, true);
    assert.equal(evidence.state, 'INCOMPLETE');
    // The same through the pinned span: one character changed in the span breaks the digest.
    const edited = makeRoot(edit => edit('docs/knowledge/passages/menh-vo-chinh-dieu/span.txt', text => text.replace('Chính diệu', 'Chính diệv')));
    try {
        const evidence2 = edited.sources.get('FD-02');
        assert.equal(evidence2.digestVerified, false);
        assert.equal(evidence2.state, 'INCOMPLETE');
    } finally { edited.cleanup(); }
});

test('S4: a research CONFLICT is a CONFLICT state and a positive chart reports DEFINITION_DISPUTE', () => {
    for (const patch of [r => { r.formulaComparison = 'CONFLICT'; }, r => { r.decision = 'CONFLICT'; }]) {
        const root = makeRoot(edit => edit('docs/knowledge/combination-research.json', text => {
            const rows = JSON.parse(text);
            patch(rows.entries.find(r => r.combinationId === 'combo_32'));
            return JSON.stringify(rows);
        }));
        try {
            assert.equal(root.sources.get('FD-02').state, 'CONFLICT');
            const positive = evaluateFormation('FD-02', D8().prepared.handle, { sources: root.sources });
            assert.equal(positive.status, 'UNRESOLVED');
            assert.ok(positive.reasonCodes.includes('DEFINITION_DISPUTE'));
        } finally { root.cleanup(); }
    }
});

test('S5 (MEDIUM-1): bindEvidence output is never trusted: forged evidence for FD-02 yields UNRESOLVED', () => {
    const d = def('FD-02');
    const forged = bindEvidence(d, researchOf(d), passageOf(d), read);
    assert.equal(forged.state, 'COMPLETE', 'the pure helper really computes COMPLETE');
    const sources = asMap(SOURCES);
    sources.set('FD-02', forged);
    const r = evaluateFormation('FD-02', D8().prepared.handle, { sources });
    assert.equal(r.status, 'UNRESOLVED');
    assert.ok(r.reasonCodes.includes('SOURCE_EVIDENCE_INCOMPLETE'));
    assert.equal(r.evidence.state, 'INCOMPLETE');
    // Plain objects and missing sources are equally untrusted for a real definition.
    sources.set('FD-02', { state: 'COMPLETE', digestVerified: true, literalFound: true, researchId: 'combo_32' });
    assert.equal(evaluateFormation('FD-02', D8().prepared.handle, { sources }).status, 'UNRESOLVED');
    assert.equal(evaluateFormation('FD-02', D8().prepared.handle, {}).status, 'UNRESOLVED');
    assert.equal(evaluateFormation('FD-02', D8().prepared.handle, { sources: SOURCES }).status, 'APPLIES');
});

test('S6 (HIGH-1): evidence is bound to its own definition: swapped or borrowed evidence cannot lift a status', () => {
    // FD-02 evidence under the FD-P58 key on a real Kinh/Da flank chart: an unsourced peer is never positive.
    const borrowed = asMap(SOURCES);
    borrowed.set('FD-P58', SOURCES.get('FD-02'));
    const flank = evaluateFormation('FD-P58', FLANK().prepared.handle, { sources: borrowed });
    assert.equal(flank.intrinsicResult, 'UNRESOLVED');
    assert.equal(flank.status, 'UNRESOLVED');
    assert.ok(flank.reasonCodes.includes('SOURCE_EVIDENCE_INCOMPLETE'));
    // Swapped between two source-bound definitions: identity mismatch makes both INCOMPLETE.
    const swapped = asMap(SOURCES);
    swapped.set('FD-02', SOURCES.get('FD-06'));
    swapped.set('FD-06', SOURCES.get('FD-02'));
    const positive = evaluateFormation('FD-02', D8().prepared.handle, { sources: swapped });
    assert.equal(positive.status, 'UNRESOLVED');
    assert.equal(positive.evidence.researchId, 'combo_32');
    assert.equal(positive.evidence.state, 'INCOMPLETE');
    const fd06 = evaluateFormation('FD-06', prepEngine(1984, 1, 6, 1).prepared.handle, { sources: swapped });
    assert.equal(fd06.status, 'UNRESOLVED');
});

test('S7 (MEDIUM-2): the pinned evidence table is read-only', () => {
    assert.equal(typeof SOURCES.get, 'function');
    assert.equal(typeof SOURCES.has, 'function');
    assert.equal(typeof SOURCES.keys, 'function');
    assert.equal(SOURCES.set, undefined);
    assert.equal(SOURCES.delete, undefined);
    assert.equal(SOURCES.clear, undefined);
    assert.throws(() => SOURCES.set('FD-02', {}), TypeError);
    assert.throws(() => { 'use strict'; SOURCES.extra = 1; }, TypeError);
    assert.throws(() => { 'use strict'; SOURCES.get = () => ({ state: 'COMPLETE' }); }, TypeError);
    assert.equal(Object.isFrozen(SOURCES), true);
    assert.deepEqual(Object.keys(SOURCES), []);
    assert.equal(SOURCES.has('FD-02'), true);
    assert.equal(SOURCES.has('FD-XX'), false);
    assert.equal(evaluateFormation('FD-02', D8().prepared.handle, { sources: SOURCES }).status, 'APPLIES');
});

test('S8 (round 2): a tampered span with its digest updated everywhere in the copied files is still rejected by the in-code pin', () => {
    const forgedText = 'Nếu cung an Mệnh không có Chính diệu, gọi là Mệnh vô Chính diệu (forged)';
    const forgedDigest = createHash('sha256').update(forgedText).digest('hex');
    const root = makeRoot(edit => {
        edit('docs/knowledge/passages/menh-vo-chinh-dieu/span.txt', () => forgedText);
        edit('docs/knowledge/combination-research.json', text => {
            const rows = JSON.parse(text);
            rows.entries.find(r => r.combinationId === 'combo_32').evidence.passageDigest = forgedDigest;
            return JSON.stringify(rows);
        });
        edit('docs/knowledge/decisions/menh-vo-chinh-dieu.json', text => {
            const decision = JSON.parse(text);
            decision.sourceDigest = forgedDigest;
            return JSON.stringify(decision);
        });
    });
    try {
        const evidence = root.sources.get('FD-02');
        assert.equal(evidence.state, 'INCOMPLETE');
        assert.equal(evidence.digestVerified, false);
        assert.equal(evaluateFormation('FD-02', D8().prepared.handle, { sources: root.sources }).status, 'UNRESOLVED');
        assert.equal(root.sources.get('FD-03').state, 'COMPLETE');
    } finally { root.cleanup(); }
    assert.match(def('FD-02').source.passageDigest, /^[0-9a-f]{64}$/);
    assert.equal(def('FD-02').source.passageDigest, researchOf(def('FD-02')).evidence.passageDigest, 'the pin equals the repository digest');
});

test('S9 (LOW-N1): the decision file must be AI_ACCEPTED for this locator and digest, matching the research entry', () => {
    const d = def('FD-03');
    const readWith = patch => path => {
        const text = read(path);
        if (!path.endsWith('decisions/ta-huu-dong-cung.json')) return text;
        const decision = JSON.parse(text);
        patch(decision);
        return JSON.stringify(decision);
    };
    assert.equal(bindEvidence(d, researchOf(d), passageOf(d), readWith(() => {})).state, 'COMPLETE');
    for (const [name, patch] of Object.entries({
        'not accepted': x => { x.decision = 'CONFLICT'; },
        'other locator': x => { x.locator = 'phu-giai/110'; },
        'other digest': x => { x.sourceDigest = '1'.repeat(64); },
        'no decision field': x => { delete x.decision; }
    })) assert.equal(bindEvidence(d, researchOf(d), passageOf(d), readWith(patch)).state, 'INCOMPLETE', name);
    // The research entry must agree with the decision as well.
    const shifted = researchOf(d);
    shifted.evidence.locator = 'phu-giai/110';
    assert.equal(bindEvidence(d, shifted, passageOf(d), read).state, 'INCOMPLETE');
});

test('S10 (LOW-N2): qualifier-encoded decision conditions use the QUALIFIER disposition and must name a real qualifier', () => {
    for (const id of ['FD-04', 'FD-05']) {
        const d = def(id);
        const rows = Object.entries(d.decisionConditions).filter(([key]) => key.startsWith('avoid_'));
        assert.ok(rows.length >= 3, id);
        for (const [key, row] of rows) {
            assert.equal(row.disposition, 'QUALIFIER', `${id} ${key}`);
            assert.ok(d.qualifiers.some(q => q.qualifierId === row.ref), `${id} ${key} points at an existing qualifier`);
        }
        const dangling = structuredClone(d);
        dangling.decisionConditions[rows[0][0]].ref = 'Q-NOPE';
        assert.equal(validateFormationDefinition(dangling, {}).valid, false);
        assert.equal(validateFormationDefinition(d, {}).valid, true);
    }
});

test('loader reads only validated repository paths and returns one entry per definition', () => {
    const loaded = loadFormationSources(ROOT);
    assert.deepEqual(loaded.keys(), FORMATION_DEFINITIONS_V1.map(d => d.definitionId));
    assert.equal(loaded.size, 7);
    assert.throws(() => loadFormationSources(resolve(ROOT, 'backend')), /ENOENT/);
});


test('loader table accessor is non-spoofable, read-only and ignores mutable prototypes', () => {
    const loaded = loadFormationSources(ROOT);
    const original = loaded.get('FD-01');
    assert.equal(isFormationEvidenceTable(loaded), true);
    assert.equal(Object.isFrozen(loaded), true);
    assert.equal(Object.isFrozen(original), true);
    assert.equal(getFormationEvidence(loaded, 'FD-01'), original);
    assert.equal(getFormationEvidence(loaded, 'not-found'), undefined);
    assert.throws(() => { original.state = 'COMPLETE'; }, TypeError);
    let calls = 0;
    const proxy = new Proxy(loaded, { get() { calls++; throw new Error('getter'); }, getPrototypeOf() { calls++; throw new Error('prototype'); } });
    assert.equal(isFormationEvidenceTable(proxy), false);
    assert.equal(getFormationEvidence(proxy, 'FD-01'), undefined);
    assert.equal(calls, 0);
    const fake = Object.create(Object.getPrototypeOf(loaded));
    assert.equal(isFormationEvidenceTable(fake), false);
    const descriptor = Object.getOwnPropertyDescriptor(Map.prototype, 'get');
    try {
        Object.defineProperty(Map.prototype, 'get', { configurable: true, value() { throw new Error('tampered Map.prototype.get'); } });
        assert.equal(getFormationEvidence(loaded, 'FD-01'), original);
    } finally { Object.defineProperty(Map.prototype, 'get', descriptor); }
});
