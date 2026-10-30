// Tests for the M7 / P7-T01 contract-readiness packet. Read-only: nothing in the repository is written.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { HERE, ROOT, loadJson, validate, sourceProblems, scenarioProblems, tetWindowProblems, adoptionPinProblems, independentOf, referenceOutcome, menhOf, pointerOf, hourBranch } from './validate-t01-contract-readiness.mjs';
import { observe, runtimeAvailable } from './observe-runtime.mjs';

const scenarios = () => loadJson('scenarios.json');
const pins = () => loadJson('source-pins.json');

test('committed packet validates (sources, upstream pins, oracle, reference outcomes, Tết window)', () => {
    assert.deepEqual(validate(), []);
});

test('oracle arithmetic is the plain TY_ZERO rule', () => {
    assert.equal(pointerOf(1984), 0); assert.equal(pointerOf(2025), 5); assert.equal(pointerOf(2031), 11);
    assert.equal(hourBranch(23), 0); assert.equal(hourBranch(0), 0); assert.equal(hourBranch(1), 1); assert.equal(hourBranch(22), 11);
    assert.equal(menhOf(1, 0), 2); // tháng Giêng, giờ Tý: Mệnh at Dần
    assert.equal(menhOf(4, 10), 0);
});

test('source drift, a missing source and a removed clause fail closed', () => {
    const real = p => readFileSync(resolve(ROOT, p));
    const q = 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt';
    assert.ok(sourceProblems(pins(), p => p === q ? Buffer.from(real(p).toString('utf8').replace('禍福尤緊', '禍福所定')) : real(p)).some(x => x.includes('file hash drift')));
    assert.ok(sourceProblems(pins(), p => { if (p === q) throw Error('gone'); return real(p); }).some(x => x.includes('missing source')));
    const edited = pins(); edited.files[0].spans[0].mustContain.push('癸生人方論');
    assert.ok(sourceProblems(edited).some(x => x.includes('lacks 癸生人方論')));
    const up = pins(); up.upstream[0].lfSha256 = '0'.repeat(64);
    assert.ok(sourceProblems(up).some(x => x.includes('upstream drift')));
});

test('scenario tampering is caught by the independent oracle or the reference outcome', () => {
    const cases = [
        ['observed Mệnh moved', d => { d.scenarios.find(s => s.id === 'S-P01').observed.natalMenhBranch = 1; }, /engine Mệnh/],
        ['observed pointer moved', d => { d.scenarios.find(s => s.id === 'S-N01').observed.pointerBranch = 0; }, /engine pointer/],
        ['negative relabelled as positive', d => { d.scenarios.find(s => s.id === 'S-N01').expected.status = 'APPLIES'; }, /reference/],
        ['uncertain natal made available', d => { d.scenarios.find(s => s.id === 'S-U01').expected.status = 'APPLIES'; }, /reference/],
        ['decisive convention dropped', d => { d.scenarios.find(s => s.id === 'S-P06').expected.decisiveConventions = []; }, /reference/],
        ['boundary decisiveness dropped', d => { d.scenarios.find(s => s.id === 'S-N02').expected.decisiveConventions = []; }, /reference/],
        ['forged binding accepted', d => { d.scenarios.find(s => s.id === 'S-R11').observed.mutationAccepted = true; }, /reference/],
        ['publication widened', d => { d.scenarios.find(s => s.id === 'S-P01').expected.publication = 'RELEASED'; }, /WITHHELD/],
        ['governance widened', d => { d.executionAuthorization = 'PRIVATE'; }, /governance field executionAuthorization/],
        ['natal date changed without new observation', d => { d.scenarios.find(s => s.id === 'S-P04').natal.day = 10; }, /independent menhBranch/],
        ['class floor', d => { d.scenarios = d.scenarios.filter(s => s.class !== 'UNKNOWN'); }, /class floor/],
        ['NOT_EVALUABLE without a reason', d => { const s = d.scenarios.find(x => x.id === 'S-U06'); s.expected.reasonCodes = []; s.expected.proposedOnly = []; }, /without a reason code/],
        ['reason from another outcome class', d => { d.scenarios.find(s => s.id === 'S-U05').expected.reasonCodes = ['CONFLICTING_VIEW_CAN_CHI']; }, /belongs to REJECTED_REQUEST/],
        ['proposed code claimed as emitted', d => { d.scenarios.find(s => s.id === 'S-R12').expected.proposedOnly = []; }, /lacks reason UNSUPPORTED_CONVENTION_VALUE/],
        ['unregistered convention accepted', d => { d.scenarios.find(s => s.id === 'S-R12').expected.status = 'APPLIES'; }, /reference/],
        ['pin mismatch treated as unavailable', d => { const s = d.scenarios.find(x => x.id === 'S-R15'); s.expected.status = 'NOT_EVALUABLE'; s.expected.reasonCodes = ['SOURCE_EVIDENCE_PIN_MISMATCH']; }, /reference|belongs to REJECTED_BINDING/],
        ['code evidence string removed', d => { d.scenarios.find(s => s.id === 'S-R15').codeEvidence.mustContain.push('NO_SUCH_CODE_PATH'); }, /code evidence lacks/],
    ];
    for (const [label, edit, pattern] of cases) { const d = scenarios(); edit(d); assert.match(scenarioProblems(d).join('\n'), pattern, label); }
    const d = scenarios(); d.tetWindow.earliest = '01-25';
    assert.match(tetWindowProblems(d).join('\n'), /Tết window/);
});

test('reference outcome encodes the proposed precedence', () => {
    const d = scenarios();
    const by = id => d.scenarios.find(s => s.id === id);
    assert.equal(referenceOutcome(by('S-P01')).status, 'APPLIES');
    assert.equal(referenceOutcome(by('S-N02')).status, 'DOES_NOT_APPLY');
    assert.deepEqual(referenceOutcome(by('S-N02')).decisiveConventions, ['YEAR_BOUNDARY_TET_VN_CONVENTION']);
    // A non-match stays DOES_NOT_APPLY even when a decisive convention would flip it (convention retained, not applied).
    assert.equal(referenceOutcome(by('S-N07')).status, 'DOES_NOT_APPLY');
    assert.equal(independentOf(by('S-N07')).alternativeMenh.NATAL_LEAP_MONTH_CONVENTION, by('S-N07').observed.pointerBranch);
    for (const s of d.scenarios) if (['APPLIES', 'APPLIES_UNDER_CONVENTION'].includes(s.expected.status)) assert.equal(s.expected.publication, 'WITHHELD');
});

test('engine re-observation of every scenario matches the recorded observation', async t => {
    if (!runtimeAvailable()) { t.skip('UNKNOWN / INCOMPLETE: backend dependencies (ajv) are not installed; run `npm ci --prefix backend` to re-observe. Static oracle checks above still ran.'); return; }
    for (const s of scenarios().scenarios) {
        if (s.observationKind === 'CODE_INSPECTION') continue; // S-R15: pins cannot be broken read-only; checked statically
        const now = await observe(s);
        assert.deepEqual(now, s.observed, `${s.id} observation drifted`);
        if (now.governance) assert.deepEqual(now.governance, { executionAuthorization: 'NONE', interpretation: null, publication: 'WITHHELD', method: 'NONE' }, s.id);
        // Wherever the canonical binding is AVAILABLE its ordered operands equal the observed pointer and Mệnh.
        if (now.bindingAvailability === 'AVAILABLE') {
            assert.equal(now.bindingOperands.PERIOD_POINTER_BRANCH, now.pointerBranch, s.id);
            assert.equal(now.bindingOperands.NATAL_MENH_BRANCH, now.natalMenhBranch, s.id);
        }
    }
});

test('D-T01-1 pins the exact delta bytes', () => {
    assert.deepEqual(adoptionPinProblems(), []);
    assert.match(adoptionPinProblems(name => name === 'CONTRACT_READINESS.md' ? Buffer.from('changed delta') : readFileSync(resolve(HERE, name))).join(), /does not pin/);
});

test('README keeps the proposal and withheld status explicit', () => {
    const readme = readFileSync(resolve(HERE, 'README.md'), 'utf8');
    assert.match(readme, /PROPOSED_NOT_ADOPTED/);
    assert.match(readme, /WITHHELD/);
});
