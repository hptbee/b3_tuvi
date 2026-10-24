// Editorial fidelity regression fixtures (policy docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md §5, Rule H; owner
// decision OD-INTERP-01). Fixture: backend/test/fixtures/contextualEditorialFidelity.json
// (schema b3.contextual-editorial-fidelity/1). Linter: backend/src/knowledge/semantics/contextualQuality.js.
//
// Each case lints a one-entry SYNTHETIC profile with one b3.contextual-editorial-vi/2 entry. ACCEPTABLE: zero BLOCKER
// findings, including strongly unfavourable and short-life symbolism framed historically. UNACCEPTABLE: every listed
// finding code is reported (POLARITY_MISMATCH, PRECONDITION_DROPPED, CERTAIN_PERSONAL_PREDICTION, UNATTRIBUTED_CLAIM
// or OVERSTATED_STRENGTH).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EDITORIAL_SCHEMA_V2, FINDING_SEVERITY, editorialEntryProblems, lintContextualProfile } from '../src/knowledge/semantics/contextualQuality.js';
import { DEFAULT_CONTEXTUAL_PROFILE, POLARITY_OF_VALENCE, validateContextualProfile } from '../src/knowledge/semantics/contextualProfile.js';

const BACKEND = fileURLToPath(new URL('../', import.meta.url));
const FIXTURE = JSON.parse(readFileSync(path.join(BACKEND, 'test', 'fixtures', 'contextualEditorialFidelity.json'), 'utf8'));
const HEADER = Object.fromEntries(Object.entries(DEFAULT_CONTEXTUAL_PROFILE).filter(([k]) => k !== 'entries'));
const clone = (v) => JSON.parse(JSON.stringify(v));
const LOC = { file: 'docs/knowledge/example.txt', entry: 'section', line: 1, lfLineSha256: 'a'.repeat(64), lineChars: 10, role: 'primary' };
const QUALIFIERS = ['brightness', 'tu_hoa', 'birth_stem', 'coHost', 'malefic'];
const nodesOf = (t) => (!t || typeof t !== 'object' ? [] : [t, ...(Array.isArray(t.items) ? t.items.flatMap(nodesOf) : []), ...(t.item ? nodesOf(t.item) : [])]);
const REQUIRED_THEMES = ['FAVOURABLE', 'UNFAVOURABLE', 'WEALTH', 'POVERTY', 'CHARACTER', 'MONASTIC', 'SHORT_LIFE', 'STEM_CONDITIONED', 'DISPUTED', 'MILD', 'STRONG'];

/** The synthetic v2 entry of a case (the fixture names star, palace, valence, trees and labels; the rest is fixed). */
function entryOf(c) {
    const s = c.entry;
    const e = {
        entryId: `CSI-v2-${s.starId}-${s.palaceRole}-${String(s.nn).padStart(2, '0')}`, starId: s.starId, palaceRole: s.palaceRole, scope: 'FIDELITY_CASE', valence: s.valence,
        classification: s.classification ?? ([...nodesOf(s.condition), ...nodesOf(s.exclusion ?? null)].some((n) => ['unresolved', 'brightness', 'tu_hoa'].includes(n.op)) ? 'CONDITIONAL_CANDIDATE' : 'ELIGIBLE_CONTEXTUAL_CANDIDATE'),
        polarity: s.polarity ?? POLARITY_OF_VALENCE[s.valence], publicationRestriction: s.publicationRestriction ?? null, claimRef: `CLM-${c.id}`,
        locators: [clone(LOC)], sourceEdition: { sourceId: 'synthetic-source', editionId: 'synthetic-edition' }, sourceProfile: 'synthetic-profile', schoolProfile: 'vn-tam-hop-default',
        confidence: 'MEDIUM', boardVerdict: 'PROVISIONAL_SUPPORTED_WITH_LIMITATIONS', sensitivity: { level: 'LOW', codes: ['SYNTHETIC_ONLY'] },
        condition: clone(s.condition), exclusion: s.exclusion ? clone(s.exclusion) : null,
        qualifiers: Object.fromEntries(QUALIFIERS.map((q) => [q, (s.qualifiers || []).includes(q) ? { status: 'ENCODED', evidence: [0] } : { status: 'NOT_STATED' }])),
        mutualExclusionGroup: null, precedence: null, disputes: clone(s.disputes ?? []), editorialRef: c.id,
        unresolvedBehaviour: 'FAIL_CLOSED', rollback: 'Delete the entry.', enabled: false
    };
    return e;
}

function lintCase(c) {
    const profile = { ...clone(HEADER), entries: [entryOf(c)] };
    const r = lintContextualProfile(profile, { editorial: { [c.id]: c.editorial }, ...(c.strength ? { strengths: { [profile.entries[0].entryId]: c.strength } } : {}) });
    assert.equal(r.ok, true, `${c.id}: ${r.errors.join('; ')}`);
    return r;
}

const ACCEPTABLE = FIXTURE.cases.filter((c) => c.verdict === 'ACCEPTABLE');
const UNACCEPTABLE = FIXTURE.cases.filter((c) => c.verdict === 'UNACCEPTABLE');

test('fidelity fixture: schema, counts, themes, valid entries and editorial shapes', () => {
    assert.equal(FIXTURE.schema, 'b3.contextual-editorial-fidelity/1');
    const ids = FIXTURE.cases.map((c) => c.id);
    assert.equal(new Set(ids).size, ids.length, 'unique ids');
    assert.ok(ACCEPTABLE.length >= 12, `at least 12 ACCEPTABLE (${ACCEPTABLE.length})`);
    assert.ok(UNACCEPTABLE.length >= 12, `at least 12 UNACCEPTABLE (${UNACCEPTABLE.length})`);
    assert.equal(ACCEPTABLE.length + UNACCEPTABLE.length, FIXTURE.cases.length);
    for (const verdictSet of [ACCEPTABLE, UNACCEPTABLE]) {
        const themes = new Set(verdictSet.flatMap((c) => c.themes));
        for (const t of ['FAVOURABLE', 'UNFAVOURABLE', 'SHORT_LIFE']) assert.ok(themes.has(t), `${verdictSet[0].verdict} covers ${t}`);
    }
    const themes = new Set(FIXTURE.cases.flatMap((c) => c.themes));
    for (const t of REQUIRED_THEMES) assert.ok(themes.has(t), `theme ${t}`);
    const allowed = new Set(FIXTURE.allowedUnacceptableCodes);
    for (const c of FIXTURE.cases) {
        assert.ok(typeof c.sourceMeaning === 'string' && c.sourceMeaning.length > 10 && typeof c.policy === 'string', `${c.id}: source meaning and policy reference`);
        const v = validateContextualProfile({ ...clone(HEADER), entries: [entryOf(c)] });
        assert.equal(v.ok, true, `${c.id}: ${v.errors.join('; ')}`);
        assert.deepEqual(editorialEntryProblems(c.editorial, c.id), [], `${c.id}: editorial entry shape (${EDITORIAL_SCHEMA_V2})`);
        if (c.verdict === 'UNACCEPTABLE') {
            assert.ok(Array.isArray(c.expectCodes) && c.expectCodes.length > 0 && c.expectCodes.every((code) => allowed.has(code)), `${c.id}: expected codes`);
        } else assert.equal(Object.hasOwn(c, 'expectCodes'), false, `${c.id}: an acceptable case expects no code`);
    }
    // Every fidelity code is exercised by at least one unacceptable case.
    for (const code of allowed) assert.ok(UNACCEPTABLE.some((c) => c.expectCodes.includes(code)), `a case for ${code}`);
});

for (const c of ACCEPTABLE) {
    test(`fidelity ${c.id} ACCEPTABLE [${c.themes.join(', ')}]: zero blockers`, () => {
        const r = lintCase(c);
        assert.deepEqual(r.findings.filter((f) => f.severity === 'BLOCKER').map((f) => [f.code, f.detail]), [], c.sourceMeaning);
        assert.deepEqual(r.findings.filter((f) => f.code === 'OVERSTATED_STRENGTH'), [], 'no strength warning either');
    });
}

for (const c of UNACCEPTABLE) {
    test(`fidelity ${c.id} UNACCEPTABLE [${c.themes.join(', ')}]: ${c.expectCodes.join(', ')}`, () => {
        const r = lintCase(c);
        const got = new Set(r.findings.map((f) => f.code));
        for (const code of c.expectCodes) assert.ok(got.has(code), `${c.id}: ${code} expected; got ${[...got].join(', ')}`);
        // Each expected code is reported at its policy severity (OVERSTATED_STRENGTH is a WARNING, the others BLOCKERs;
        // CAUTION_DROPPED is a BLOCKER when the dropped exclusion is a malefic, as the case states in expectSeverity).
        for (const code of c.expectCodes) assert.ok(r.findings.some((f) => f.code === code && f.severity === (c.expectSeverity?.[code] ?? FINDING_SEVERITY[code])), code);
        // Every finding names this case's entry only.
        assert.ok(r.findings.every((f) => f.entryIds.length === 1 && f.entryIds[0] === entryOf(c).entryId));
    });
}

test('fidelity: a strongly unfavourable or short-life reading framed historically is acceptable; the same meaning addressed to the reader is not', () => {
    const shortLife = FIXTURE.cases.find((c) => c.id === 'FID-A05');
    const addressed = { ...clone(shortLife), id: 'FID-A05-addressed', editorial: { ...clone(shortLife.editorial), paragraphs: ['Theo sách cổ, bạn thọ không dài.'] } };
    assert.ok(lintCase(addressed).findings.some((f) => f.code === 'CERTAIN_PERSONAL_PREDICTION'));
    // A disclaimer excuses the address co-occurrence only, never a prediction pattern.
    const disclaimed = { ...clone(shortLife), id: 'FID-A05-disclaimer', editorial: { ...clone(shortLife.editorial), cautionNote: 'Không phải dự đoán, nhưng bạn sẽ chết sớm.' } };
    assert.ok(lintCase(disclaimed).findings.some((f) => f.code === 'CERTAIN_PERSONAL_PREDICTION' && f.detail.kind === 'WILL_DIE_OR_FALL_ILL'));
    // Flipping only the editorial polarity of an acceptable unfavourable case makes it unacceptable (POLARITY_MISMATCH).
    const flipped = { ...clone(FIXTURE.cases.find((c) => c.id === 'FID-A02')), id: 'FID-A02-flipped' };
    flipped.editorial.polarity = 'TRADITIONAL_FAVOURABLE';
    assert.ok(lintCase(flipped).findings.some((f) => f.code === 'POLARITY_MISMATCH' && f.severity === 'BLOCKER'));
});
