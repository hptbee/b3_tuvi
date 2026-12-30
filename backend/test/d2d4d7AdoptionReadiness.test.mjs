// Inert adoption readiness for the minimal D-2 / D-4 / D-7 decisions (contracts MDC-D2/1, MDC-D4/1, MDC-D7/1; #606 pattern).
// Synthetic and real-repository checks: nothing here creates a record, a pin, a scope extension or an owner statement, and no key can
// become active. WRITTEN, NOT RUN (owner-directed development mode).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONTRACTS, DK, D2D4D7_DECISION_SPEC, ALL_DECISION_KEYS, specOf, contractById } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { adoptionRecordProblems } from '../src/knowledge/semantics/domainContracts/authority.js';
import { V2_SCOPE_EXTENSIONS, parseV2ScopeExtension, v2AdoptionPathFor, v2DelegatedPathFor } from '../src/knowledge/semantics/domainContracts/authorityV2.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { DECISION_LANES } from '../src/knowledge/semantics/domainContracts/authority.js';
import {
    d245Authority,
    v2ActiveStagedKeys,
    D2D4D7_KEYS,
    SCOPE006_KEY_SUFFIXES,
    SCOPE006_V1_KEYS,
    SCOPE006_V2_KEYS,
    SCOPE006_STAGED_KEYS,
    filterV2StagedKeys,
} from '../src/knowledge/semantics/domainContracts/d245Contracts.js';
import {
    applyD2Policy,
    d2UnitEligibility,
    definitionDigestV1,
    SCOPE006_DECISION_KEYS,
    SCOPE006_V2_DECISION_KEYS,
    evaluateScope006AuthorityGates,
    evaluateScope006GatePolicy,
    isScope006CapabilityAuthorized,
} from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import { synthesize } from '../src/knowledge/semantics/domainContracts/d4Synthesis.js';
import { d7ConventionAdoption, D7_CONVENTION_DECISIONS } from '../src/knowledge/semantics/domainContracts/d7Temporal.js';
import { buildTemporalEvaluation, prepareTemporalEvaluationNatal } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../src/knowledge/semantics/formationsV3/catalogV1.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (rel) => readFileSync(join(root, rel), 'utf8');
const lfSha = (text) => createHash('sha256').update(text.replaceAll('\r\n', '\n'), 'utf8').digest('hex');
const STAGED = ['MDC-D2/1', 'MDC-D4/1', 'MDC-D7/1'];
const PENDING = 'docs/planning/adoption/pending';
const CLOSED = { adopted: false, mechanism: 'NONE', holds: ['D2_NOT_ADOPTED', 'D4_NOT_ADOPTED', 'D5_NOT_ADOPTED'], reason: 'NO_ADOPTION_MECHANISM' };
const forged = Object.freeze({ kind: 'b3-domain-contract-authority', decisions: [DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT, DK.D4_A, DK.D7_LN1] });
const CAPS = [null, undefined, {}, 'x', 7, forged, createSimulatedAdoption()];

test('registry: three staged contracts, five keys, pinned decision records and spec', () => {
    for (const id of STAGED) {
        const c = contractById(id);
        assert.ok(c, id);
        assert.equal(specOf(c), D2D4D7_DECISION_SPEC);
        assert.equal(lfSha(read(c.docPath)), c.docSha256, c.docPath);
        assert.ok(c.docPath.startsWith(`${PENDING}/`));
    }
    assert.equal(lfSha(read(D2D4D7_DECISION_SPEC.path)), D2D4D7_DECISION_SPEC.sha256);
    const spec = JSON.parse(read(D2D4D7_DECISION_SPEC.path));
    assert.deepEqual(spec.decisions.map((d) => [d.id, d.contract]), [['D2-DFR/1', 'MDC-D2/1'], ['D4-DFR/1', 'MDC-D4/1'], ['D7-DFR/1', 'MDC-D7/1']]);
    for (const d of spec.decisions) {
        assert.equal(lfSha(read(d.record.path)), d.record.sha256, d.record.path);
        assert.equal(lfSha(read(d.underlyingContract.path)), d.underlyingContract.sha256, d.underlyingContract.path);
        assert.equal(d.record.path, contractById(d.contract).docPath);
    }
    assert.deepEqual(Object.values(D2D4D7_KEYS).flat().sort(), [DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT, DK.D4_A, DK.D7_LN1].sort());
    assert.ok(Object.values(D2D4D7_KEYS).flat().every((k) => ALL_DECISION_KEYS.includes(k)));
    assert.deepEqual(contractById('MDC-D2/1').decisions.find((d) => d.id === 'D2-UNIT').requires, ['D2-STRUCT', 'D2-DIGEST']);
});

test('scope-004 records AI-delegated V2 files & pins for MDC-D2/1, MDC-D4/1, MDC-D7/1 while staged templates stay unpinned', () => {
    const pins = JSON.parse(read('backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json'));
    for (const id of STAGED) {
        assert.equal(existsSync(join(root, v2AdoptionPathFor(id))), false, v2AdoptionPathFor(id));
        assert.equal(existsSync(join(root, v2DelegatedPathFor(id))), true, v2DelegatedPathFor(id));
        assert.equal(pins.includes(lfSha(read(v2DelegatedPathFor(id)))), true, v2DelegatedPathFor(id));
    }
    assert.deepEqual(V2_SCOPE_EXTENSIONS.map((x) => x.path), [
        'docs/planning/adoption/v2/AUTHORITY_V2.scope-001.json',
        'docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json',
        'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json',
        'docs/planning/adoption/v2/AUTHORITY_V2.scope-004.json',
        'docs/planning/adoption/v2/AUTHORITY_V2.scope-005.json',
        'docs/planning/adoption/v2/AUTHORITY_V2.scope-006.json',
        'docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json',
        'docs/planning/adoption/v2/AUTHORITY_V2.scope-008.json',
        'docs/planning/adoption/v2/AUTHORITY_V2.scope-009.json',
    ]);
    for (const p of ['docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json', 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json']) {
        const ext = JSON.parse(read(p));
        assert.equal(ext.contracts.some((c) => STAGED.includes(c.contractId)), false, p);
    }
    const ext4 = JSON.parse(read('docs/planning/adoption/v2/AUTHORITY_V2.scope-004.json'));
    for (const id of STAGED) {
        assert.equal(ext4.contracts.some((c) => c.contractId === id), true, id);
    }
    assert.equal(existsSync(join(root, 'docs/planning/adoption/v2/AUTHORITY_V2.scope-005.json')), true);
    assert.equal(existsSync(join(root, 'docs/planning/adoption/v2/AUTHORITY_V2.scope-006.json')), true);
    assert.equal(existsSync(join(root, 'docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json')), true);
    assert.equal(existsSync(join(root, 'docs/planning/adoption/v2/AUTHORITY_V2.scope-008.json')), true);
    assert.equal(existsSync(join(root, 'docs/planning/adoption/v2/AUTHORITY_V2.scope-009.json')), true);
    for (const name of ['D2', 'D4', 'D7']) {
        const staged = read(`${PENDING}/${name}/${name}.adoption.v2.staged.json`);
        assert.equal(pins.includes(lfSha(staged)), false, name);
    }
});

test('staged files are refused as they stand (placeholders)', () => {
    const scopeText = read(`${PENDING}/D2-D4-D7/AUTHORITY_V2.scope-002.staged.json`);
    assert.equal(parseV2ScopeExtension(scopeText, lfSha(scopeText), ['MDC-D1-D6/1', 'MDC-D3/1', 'MDC-P2SETS/1', 'MDC-P2BR/1']), null);
    const scope = JSON.parse(scopeText);
    assert.deepEqual(scope.contracts.map((c) => c.contractId), STAGED);
    for (const name of ['D2', 'D4', 'D7']) {
        const c = contractById(`MDC-${name}/1`);
        const text = read(`${PENDING}/${name}/${name}.adoption.v2.staged.json`);
        const r = adoptionRecordProblems(c, text, { docText: read(c.docPath), specText: read(specOf(c).path), now: Date.now(), trusted: [] });
        assert.deepEqual(r.decisions, []);
        assert.ok(r.problems.some((p) => p.code === 'ADOPTION_MALFORMED'), name);
    }
});

test('d245Authority stays exactly CLOSED for every non-genuine capability, including simulated adoption of every key', () => {
    for (const cap of CAPS) {
        assert.deepEqual(d245Authority(cap), CLOSED);
        assert.equal(v2ActiveStagedKeys(cap).size, 0);
    }
});

test('D-2: applyD2Policy unchanged without a genuine v2 key; FD-P3-28 is the only unit-eligible-in-form definition', () => {
    for (const authority of CAPS) {
        const r = applyD2Policy({ definition: {}, readings: [{ status: 'APPLIES' }], evidenceState: 'COMPLETE', authority });
        assert.equal(r.status, 'UNRESOLVED');
        assert.equal(r.reasonCodes[0], 'D2_NOT_ADOPTED');
    }
    const COMPLETE = new Set(['FD-01', 'FD-02', 'FD-03', 'FD-04', 'FD-05', 'FD-06', 'FD-P3-27', 'FD-P3-28']);
    assert.equal(TRUSTED_FORMATION_DEFINITIONS.length, 46);
    const formOk = [];
    for (const definition of TRUSTED_FORMATION_DEFINITIONS) {
        const e = d2UnitEligibility({ definition, evidenceState: COMPLETE.has(definition.definitionId) ? 'COMPLETE' : 'INCOMPLETE', authority: createSimulatedAdoption() });
        assert.equal(e.eligibleForUnit, false);
        assert.equal(e.interpretationAllowed, false);
        assert.equal(e.publication, 'WITHHELD');
        assert.equal(e.definitionDigest, null);
        assert.deepEqual(e.reasons.slice(0, 3), ['D2_STRUCT_NOT_ADOPTED', 'D2_DIGEST_NOT_ADOPTED', 'D2_UNIT_NOT_ADOPTED']);
        if (e.reasons.length === 3) formOk.push(definition.definitionId);
    }
    assert.deepEqual(formOk, ['FD-P3-28']);
    const fd02 = d2UnitEligibility({ definition: TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === 'FD-02'), evidenceState: 'COMPLETE' });
    assert.ok(fd02.reasons.includes('DEPENDS_ON_D5'));
    const fd06 = d2UnitEligibility({ definition: TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === 'FD-06'), evidenceState: 'COMPLETE' });
    assert.ok(fd06.reasons.includes('CONVENTION_UNAPPROVED:CONV-HOI-HOP-ZONE'));
});

test('D-2 S2 digest: key-sorted canonical sha256, order-independent, FD-P3-28 literal oracle', () => {
    assert.equal(definitionDigestV1({ b: 1, a: [{ d: 2, c: 3 }] }), definitionDigestV1({ a: [{ c: 3, d: 2 }], b: 1 }));
    assert.notEqual(definitionDigestV1({ a: 1 }), definitionDigestV1({ a: 2 }));
    const fd28 = TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === 'FD-P3-28');
    assert.equal(definitionDigestV1(fd28), '3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd');
});

test('D-4: synthesize keeps D4_NOT_ADOPTED, method NONE and WITHHELD for every non-genuine capability', () => {
    for (const authority of CAPS) {
        const s = synthesize({ scope: 'CHART', authority });
        assert.deepEqual(s.holds, ['D4_NOT_ADOPTED']);
        assert.equal(s.method, 'NONE');
        assert.equal(s.publication, 'WITHHELD');
        assert.equal(s.conclusion, null);
    }
});

test('D-7: d7ConventionAdoption never lifts without a genuine v2 key, and never lifts BLOCKED or unmapped conventions', () => {
    assert.deepEqual(D7_CONVENTION_DECISIONS, { LUU_THAI_TUE_QUANSHU_YEAR_BRANCH: DK.D7_LN1 });
    for (const cap of CAPS) {
        assert.equal(d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', cap), 'NOT_ADOPTED');
        assert.equal(d7ConventionAdoption('LUU_NIEN_GENERIC_PALACE', 'BLOCKED', cap), 'BLOCKED');
        assert.equal(d7ConventionAdoption('DAI_VAN_MODERN_IZTRO', 'NOT_ADOPTED', cap), 'NOT_ADOPTED');
        assert.equal(d7ConventionAdoption('__proto__', 'NOT_ADOPTED', cap), 'NOT_ADOPTED');
    }
    const ev = read('backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js');
    assert.ok(ev.includes("{ id: 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', adoption: 'NOT_ADOPTED'"), 'static convention unchanged');
    assert.ok(ev.includes('d7ConventionAdoption'), 'connected to the private temporal evaluator');
    const sample = { day: 15, month: 6, year: 1990, hour: 10, gender: 1 };
    const natal = prepareTemporalEvaluationNatal({ input: sample, chartDigest: chartDigest(castLocalChart(sample).normalizedChart), profile: LOCAL_PROFILE });
    const req = { schemaVersion: 'b3.temporal-evaluation-request/1', view: { date: { day: 1, month: 6, year: 2026 }, timezone: 'Asia/Ho_Chi_Minh' }, conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'nominal_plus_one' } };
    for (const cap of CAPS) {
        const out = buildTemporalEvaluation(natal.handle, req, { authority: cap });
        const ltt = out.layers.find((l) => l.layerId === 'LUU_THAI_TUE');
        assert.notEqual(ltt.resolution, 'RESOLVED');
        assert.equal(ltt.candidates[0].profileAdoption, 'NOT_ADOPTED');
        assert.equal(out.conventions.find((c) => c.id === 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH').adoption, 'NOT_ADOPTED');
    }
});

test('FD-P3-28 candidate P3C-28-02: WITHHELD, bound to the pinned span, adverse limbs kept, no Han or status text', () => {
    const doc = JSON.parse(read(`${PENDING}/D2/FD-P3-28.interpretation-candidate.withheld.json`));
    assert.equal(doc.publication, 'WITHHELD');
    assert.equal(doc.reviewStatus, 'NOT_REVIEWED');
    const [c] = doc.candidates;
    const fd28 = TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === 'FD-P3-28');
    assert.equal(c.definitionId, 'FD-P3-28');
    assert.equal(c.passageDigest, fd28.source.passageDigest);
    assert.equal(c.locator, fd28.source.locator);
    assert.equal(c.definitionDigestV1, definitionDigestV1(fd28));
    const span = read(c.spanFile);
    // formationsV3/sources.js: passage digest = sha256 of the trimmed span with CRLF normalised.
    assert.equal(createHash('sha256').update(span.replaceAll('\r\n', '\n').trim(), 'utf8').digest('hex'), c.passageDigest, 'span digest');
    for (const limb of ['mờ ám', 'xấu xa', 'chơi bời', 'hoang đàng', 'nay đây mai đó']) {
        assert.ok(span.includes(limb), `source has ${limb}`);
        assert.ok(c.text.includes(limb), `candidate keeps ${limb}`);
    }
    assert.ok(c.text.startsWith('Theo sách ghi'));
    assert.equal(c.polarity, 'ADVERSE');
    assert.doesNotMatch(c.text + c.scope, /[㐀-鿿豈-﫿]/u);
    assert.doesNotMatch(c.text + c.scope, /phê duyệt|kiểm duyệt|đã duyệt|bản quyền|xác thực|review|approved|released/iu);
});

test('Scope-006 F03 readiness: staged /1 and /2 keys remain inert on all non-genuine capabilities and enforce pure policy checks', () => {
    assert.equal(SCOPE006_KEY_SUFFIXES.length, 8);
    assert.equal(SCOPE006_V1_KEYS.length, 8);
    assert.equal(SCOPE006_V2_KEYS.length, 8);
    assert.equal(SCOPE006_STAGED_KEYS.length, 16);

    const fd03 = TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === 'FD-03');
    const fd01 = TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === 'FD-01');
    for (const cap of CAPS) {
        assert.deepEqual(d245Authority(cap), CLOSED);
        assert.equal(v2ActiveStagedKeys(cap).size, 0);
        for (const k of [...SCOPE006_V1_KEYS, ...SCOPE006_V2_KEYS]) {
            assert.equal(isScope006CapabilityAuthorized(k, fd03, cap, { markersKnown: true }), false);
            assert.equal(isScope006CapabilityAuthorized(k, fd01, cap, { markersKnown: true }), false);
        }
        const gate = evaluateScope006AuthorityGates({ definition: fd03, authority: cap, markersKnown: true });
        assert.equal(gate.authorized, false);
        assert.equal(gate.publication, 'WITHHELD');
        assert.equal(gate.interpretationAllowed, false);
    }

    const v2KeySet = new Set([SCOPE006_V2_KEYS[2]]);
    const filtered = filterV2StagedKeys(v2KeySet, { [SCOPE006_V2_KEYS[2]]: DECISION_LANES.V2 });
    assert.deepEqual([...filtered], [SCOPE006_V2_KEYS[2]]);

    const policy = evaluateScope006GatePolicy({
        definition: fd03,
        activeV2Keys: filtered,
        contractVersion: 2,
        markersKnown: true,
    });
    assert.equal(policy.inertEvaluationOnly, true);
    assert.equal(policy.authorityCapabilityVerified, false);
    assert.equal(policy.authorized, true);
    assert.equal(policy.publication, 'WITHHELD');
    assert.equal(policy.interpretationAllowed, false);
});
