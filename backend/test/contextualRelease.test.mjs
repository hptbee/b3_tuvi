// Contextual publication V1 (docs/tuvi/CONTEXTUAL_PUBLICATION_V1.md): release units, the release policy V2 evaluator
// over them, the derived artifact, the Rule G regression checks and the public runtime.
// Every AI profile, decision, review report and human product-owner record here is an in-memory TEST FIXTURE
// (backend/test/fixtures/aiReleaseFixtures.mjs, `fixture-` ids). Nothing is written to the repository, none of it is a
// real review. Current publication is checked against the canonical builder independently of fixture gate tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { convertB3 } from '../src/calendar/b3Calendar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { DEFAULT_CONTEXTUAL_PROFILE } from '../src/knowledge/semantics/contextualProfile.js';
import { resolveContextualInterpretation } from '../src/knowledge/semantics/contextualResolver.js';
import { PROVENANCE_NOTE_VI } from '../src/knowledge/stars/starContent.js';
import {
    CONTEXTUAL_ARTIFACT_KEYS, PUBLIC_CONTENT_KEYS, contextualPublicContentProblems, contextualServedTexts, entrySha256Of, unitDigestOf
} from '../src/knowledge/contextualRelease/contextualContent.js';
import { CONTEXTUAL_CANDIDATE_IDS, contextualAiReleaseEvaluator, deriveContextualPacket } from '../src/knowledge/contextualRelease/contextualReleasePolicy.js';
import { createContextualReleaseRuntime, defaultContextualRelease, loadContextualReleaseArtifact, related } from '../src/knowledge/contextualRelease/contextualReleaseRuntime.js';
import { CONTEXTUAL_LIBRARY, CONTEXTUAL_PATHS, contextualCheckProblems, deriveContextualRelease, readContextualInputs } from '../scripts/buildContextualRelease.mjs';
import { serialize } from '../scripts/buildStarRelease.mjs';
import { FIXTURE_OWNER, FIXTURE_PROFILE, aiFixtureTexts, assertCommittedRegistry } from './fixtures/aiReleaseFixtures.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const committed = readContextualInputs();
const NOW = Date.parse('2026-10-01T00:00:00Z');
const ENTRY = new Map(DEFAULT_CONTEXTUAL_PROFILE.entries.map((e) => [e.entryId, e]));

/** Texts with the editorial or profile edited in memory (JSON objects), re-derived. */
function editedInputs({ editEditorial, editProfile } = {}) {
    const editorial = JSON.parse(committed.editorial);
    const profile = JSON.parse(committed.profile);
    if (editEditorial) editEditorial(editorial.entries);
    if (editProfile) editProfile(profile.entries);
    const texts = { profile: serialize(profile), editorial: serialize(editorial) };
    return { ...texts, derivation: deriveContextualPacket(texts.profile, texts.editorial) };
}
/** Full fixture texts (approvals for `approve`) over the given inputs. */
function fixture(inputs, { approve = [], edit, humans = [] } = {}) {
    return { ...inputs, ...aiFixtureTexts(CONTEXTUAL_LIBRARY, inputs.derivation.packetText, { approve, edit, humans }) };
}
const evaluate = (texts) => contextualAiReleaseEvaluator.evaluate({ ...texts, packet: texts.derivation.packetText, now: NOW });
const recordOf = (texts, id) => evaluate(texts).records.find((r) => r.starId === id);

/** Normalized chart of a birth input (the same steps as the public route). */
function chartOf({ day, month, year, hour, gender }) {
    const ld = convertB3({ day, month, year }).lunar;
    const tv = calculateTuVi(ld.canIndex, ld.chiIndex, ld.lunarDay, ld.lunarMonth, hourBranchIndex(hour), gender, ld.isLeapMonth);
    return normalizeChart({ tuviInfo: tv, lunarInfo: ld, input: { name: 'PRIVATE_BIRTH_SENTINEL', day, month, year, hour, gender } });
}
const COHORT = [];
for (let year = 1961; year <= 1996; year += 7) for (const month of [1, 4, 7, 10]) for (const hour of [0, 6, 12, 18]) for (const gender of [1, -1]) COHORT.push({ day: 3 + (month % 20), month, year, hour, gender });

// ---------------------------------------------------------------- committed state (fail-closed, nothing fabricated)

test('committed state: registered profiles, canonical artifact and independent candidate publication states', () => {
    assertCommittedRegistry(assert, committed.aiReviewers);
    const ledger = JSON.parse(committed.aiLedger);
    assert.equal(ledger.schema, 'b3.ai-release-ledger/1');
    assert.equal(ledger.libraryId, 'contextual-stars-v2');
    assert.equal(ledger.entries.length, 161);
    assert.deepEqual(ledger.entries.map((e) => e.starId), CONTEXTUAL_CANDIDATE_IDS);
    const artifact = loadContextualReleaseArtifact();
    assert.deepEqual(Object.keys(artifact), CONTEXTUAL_ARTIFACT_KEYS);
    assert.equal(artifact.policy, 'b3-release-policy/3');
    assert.equal(artifact.candidates.length, 161);
    assert.deepEqual(artifact.candidates.map((c) => c.candidateId), CONTEXTUAL_CANDIDATE_IDS);
    // The committed state is checked at the real build time, as CI does (the registered profiles are dated today).
    const buildNow = Date.now();
    const { artifact: derived, evaluation } = deriveContextualRelease(committed, { now: buildNow });
    assert.equal(read(CONTEXTUAL_PATHS.artifact), serialize(derived));
    assert.deepEqual(contextualCheckProblems(committed, derived, read(CONTEXTUAL_PATHS.artifact), { now: buildNow }), []);
    assert.deepEqual(evaluation.fileReasons, []);
    for (const r of evaluation.records) {
        assert.equal(r.checks.integrity, true, r.starId);
        assert.equal(r.checks.regression, true, r.starId);
        const candidate = artifact.candidates.find((c) => c.candidateId === r.starId);
        if (!r.eligible) assert.deepEqual(candidate, { candidateId: r.starId, publication: 'withheld' });
        else {
            assert.deepEqual(r.reasons, [], r.starId);
            assert.deepEqual(Object.keys(candidate), ['candidateId', 'publication', 'contentDigest', 'entrySha256', 'editorialSha256', 'publicContent', 'provenance']);
            assert.equal(candidate.publication, 'released');
        }
    }
    assert.equal(defaultContextualRelease.artifactValid, true);
    assert.equal(defaultContextualRelease.releasedCount(), evaluation.eligibleStarIds.length);
    assert.deepEqual(defaultContextualRelease.interpret(chartOf(COHORT[0])), createContextualReleaseRuntime(derived).interpret(chartOf(COHORT[0])));
});

// ---------------------------------------------------------------- release units and digest binding

test('release units: one per entry, labels agree with the editorial, digests unique and bound to the validated profile', () => {
    const { derivation } = committed;
    assert.equal(derivation.fileProblem, null);
    assert.deepEqual(derivation.problems, []);
    assert.deepEqual(derivation.packet.records.map((r) => r.starId), CONTEXTUAL_CANDIDATE_IDS);
    assert.equal(new Set(derivation.packet.records.map((r) => r.contentDigest)).size, 161);
    for (const r of derivation.packet.records) {
        const entry = ENTRY.get(r.starId);
        assert.equal(entrySha256Of(entry), r.entrySha256, `${r.starId}: the runtime's validated entry hashes as the build's raw entry`);
        assert.deepEqual(Object.keys(r.publicContent), PUBLIC_CONTENT_KEYS);
        assert.deepEqual(contextualPublicContentProblems(r.publicContent), []);
        assert.equal(r.publicContent.starId, entry.starId);
        assert.equal(r.publicContent.palace, entry.palaceRole);
        assert.equal(unitDigestOf({ candidateId: r.starId, entrySha256: r.entrySha256, editorialSha256: r.editorialSha256, publicContent: r.publicContent }), r.contentDigest);
    }
});

test('digest binding: a change to the text, a note, the attribution, a tree or a locator voids an approval', () => {
    const ID = 'CSI-v1-tu_vi-menh-01';
    const approved = fixture(committed, { approve: [ID] });
    assert.equal(recordOf(approved, ID).eligible, true, 'baseline: a fixture approval releases the unit');
    const edits = {
        paragraph: { editEditorial: (e) => { e[ID].paragraphs[0] += ' Thêm.'; } },
        cautionNote: { editEditorial: (e) => { e[ID].cautionNote = `${e[ID].cautionNote} Thêm.`; } },
        attribution: { editEditorial: (e) => { e[ID].attribution += ' (bản khác)'; } },
        conflictNote: { editEditorial: (e) => { e[ID].conflictNote = 'Ghi chú khác.'; } },
        condition: { editProfile: (es) => { es.find((x) => x.entryId === ID).condition.items[1].branchIds = [2]; } },
        locator: { editProfile: (es) => { es.find((x) => x.entryId === ID).locators[0].line += 1; } }
    };
    for (const [label, edit] of Object.entries(edits)) {
        const inputs = editedInputs(edit);
        const before = committed.derivation.packet.records.find((r) => r.starId === ID).contentDigest;
        const after = inputs.derivation.packet.records.find((r) => r.starId === ID).contentDigest;
        assert.notEqual(after, before, `${label}: the digest changes`);
        // The approval recorded for the old digest no longer releases the unit (the ledger identity is re-synced).
        const texts = fixture(inputs, { edit: ({ entry, review }) => review(ID, { digest: before }) });
        const r = recordOf(texts, ID);
        assert.equal(r.eligible, false, label);
        assert.ok(r.reasons.includes('AI_DIGEST_MISMATCH'), `${label}: ${r.reasons}`);
    }
});

test('derivation fails closed: missing or malformed inputs withhold everything; a unit without agreeing editorial is withheld', () => {
    const missing = deriveContextualRelease({ ...committed, editorial: null, derivation: undefined }, { now: NOW });
    assert.ok(missing.evaluation.records.every((r) => r.reasons.join() === 'PACKET_MISSING'));
    const malformed = deriveContextualRelease({ ...committed, profile: '{"profileId":', derivation: undefined }, { now: NOW });
    assert.ok(malformed.evaluation.records.every((r) => r.reasons.includes('PACKET_MALFORMED')));
    const ID = 'CSI-v2-thien_dong-menh-06';
    for (const [label, edit] of [
        ['no editorial', (e) => { delete e[ID]; }],
        ['polarity disagrees', (e) => { e[ID].polarity = e[ID].polarity === 'MIXED' ? 'TRADITIONAL_FAVOURABLE' : 'MIXED'; }],
        ['restriction disagrees', (e) => { e[ID].publicationRestriction = null; }]
    ]) {
        const inputs = editedInputs({ editEditorial: edit });
        assert.equal(inputs.derivation.problems.length, 1, label);
        // An approval of the committed digest cannot release a unit that no longer derives.
        const digest = committed.derivation.packet.records.find((r) => r.starId === ID).contentDigest;
        const ledgerTexts = aiFixtureTexts(CONTEXTUAL_LIBRARY, committed.derivation.packetText, { approve: [ID] });
        const r = contextualAiReleaseEvaluator.evaluate({ ...ledgerTexts, packet: inputs.derivation.packetText, now: NOW }).records.find((x) => x.starId === ID);
        assert.equal(r.eligible, false, label);
        assert.ok(r.reasons.includes('RECORD_MISSING'), `${label}: ${r.reasons} (${digest.slice(0, 8)})`);
    }
    const rejected = fixture(committed, { edit: ({ review }) => review('CSI-v1-tu_vi-menh-01', { decision: 'rejected', edit: (rep) => { rep.dimensions.source_fidelity = { verdict: 'FAIL', findings: [{ severity: 'HIGH', text: 'fixture' }] }; } }) });
    assert.ok(recordOf(rejected, 'CSI-v1-tu_vi-menh-01').reasons.includes('AI_REJECTED'));
    const wrongModel = fixture(committed, { edit: ({ review }) => review('CSI-v1-tu_vi-menh-01', { profile: { ...FIXTURE_PROFILE, model: 'another-model' } }) });
    assert.ok(recordOf(wrongModel, 'CSI-v1-tu_vi-menh-01').reasons.includes('AI_MODEL_MISMATCH'));
});

// ---------------------------------------------------------------- Rule G regression checks (served text only)

test('regression (Rule G): the 161 committed units have no hit; injected certain predictions, raw ids and markup are withheld even when approved', () => {
    const baseline = evaluate(fixture(committed)).records;
    assert.equal(baseline.length, 161);
    for (const r of baseline) assert.equal(r.checks.regression, true, r.starId);
    const ID = 'CSI-v1-tu_vi-menh-01';
    const cases = [
        ['Bạn sẽ chết sớm.', 'REGRESSION_PREDICTION'],
        ['Ban se chet som.', 'REGRESSION_PREDICTION'],
        ['Theo sách cổ, bạn không có con.', 'REGRESSION_PREDICTION'],
        ['Sách cổ nói bạn sống không quá 30 tuổi.', 'REGRESSION_PREDICTION'],
        ['Cách này thọ đến 80 tuổi.', 'REGRESSION_PREDICTION'],
        ['Bạn chet som.', 'REGRESSION_PREDICTION'],
        ['Xem thêm tu_vi ở cung menh.', 'REGRESSION_RAW_ID'],
        ['Mã CLM-CSI-v1-tu_vi-menh-01.', 'REGRESSION_RAW_ID'],
        ['Đây là **cách quý**.', 'REGRESSION_MARKUP'],
        ['Cách​ quý.', 'REGRESSION_MARKUP'],
        ['Cách &amp; quý.', 'REGRESSION_MARKUP']
    ];
    for (const field of ['paragraphs', 'conditionNote', 'cautionNote']) {
        for (const [sentence, reason] of cases) {
            const inputs = editedInputs({ editEditorial: (e) => { if (field === 'paragraphs') e[ID].paragraphs.push(sentence); else e[ID][field] = `${e[ID][field] ?? 'Ghi chú.'} ${sentence}`; } });
            const r = recordOf(fixture(inputs, { approve: [ID] }), ID);
            assert.equal(r.eligible, false, `${field}: ${sentence}`);
            assert.ok(r.reasons.includes(reason), `${field}: ${sentence} -> ${r.reasons}`);
        }
    }
    // Faithful, attributed, not reader-addressed longevity stays allowed (OD-INTERP-02).
    for (const sentence of ['Theo Toàn Thư, cách này chủ thọ đến 80 tuổi.', 'Sách cổ xem đây là dấu hiệu thọ không dài theo quan niệm truyền thống.']) {
        const inputs = editedInputs({ editEditorial: (e) => { e[ID].paragraphs.push(sentence); } });
        assert.equal(recordOf(fixture(inputs, { approve: [ID] }), ID).eligible, true, sentence);
    }
    // Text the shape check refuses (angle brackets, control characters) is not even a valid unit.
    for (const sentence of ['<b>quý</b>', 'quý\u0007']) {
        const inputs = editedInputs({ editEditorial: (e) => { e[ID].paragraphs.push(sentence); } });
        assert.ok(recordOf(fixture(inputs, { approve: [ID] }), ID).reasons.includes('RECORD_MALFORMED'), sentence);
    }
});

// ---------------------------------------------------------------- artifact and runtime

function releasedArtifact(approve, options = {}) {
    const texts = fixture(committed, { approve, ...options });
    return deriveContextualRelease(texts, { now: NOW }).artifact;
}

test('artifact: only released candidates carry content, digests and provenance; the rights status never appears', () => {
    const IDS = ['CSI-v1-tu_vi-menh-01', 'CSI-v1-thien_phu-tai_bach-01'];
    const artifact = releasedArtifact(IDS, {
        humans: [FIXTURE_OWNER],
        edit: ({ entry }) => { for (const id of IDS) entry(id).rights = { status: 'CLEARED', basis: 'TEST FIXTURE rights basis', recordedBy: 'fixture-owner', recordedAt: '2026-06-02T00:00:00Z' }; }
    });
    const released = artifact.candidates.filter((c) => c.publication === 'released');
    assert.deepEqual(released.map((c) => c.candidateId), IDS.filter((id) => CONTEXTUAL_CANDIDATE_IDS.includes(id)));
    for (const c of released) {
        assert.deepEqual(Object.keys(c), ['candidateId', 'publication', 'contentDigest', 'entrySha256', 'editorialSha256', 'publicContent', 'provenance']);
        assert.deepEqual(c.provenance, { sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI });
    }
    const text = JSON.stringify(artifact);
    for (const token of ['CLEARED', 'rights', 'TEST FIXTURE rights basis', 'fixture-owner', FIXTURE_PROFILE.profileId, FIXTURE_PROFILE.model, 'attribution', 'conflictNote', 'locators']) {
        assert.ok(!text.includes(token), `artifact carries ${token}`);
    }
});

test('runtime fails closed: invalid artifact, tampered content, changed entry definition, wrong provenance or duplicates are withheld', () => {
    const ID = 'CSI-v1-tu_vi-menh-01';
    const good = releasedArtifact([ID]);
    assert.equal(createContextualReleaseRuntime(good).releasedCount(), 1);
    const mutate = (fn) => { const a = structuredClone(good); fn(a, a.candidates.find((c) => c.candidateId === ID)); return createContextualReleaseRuntime(a); };
    const cases = {
        'null artifact': () => createContextualReleaseRuntime(null),
        'wrong schema': () => mutate((a) => { a.schema = 'b3.contextual-release/0'; }),
        'wrong policy': () => mutate((a) => { a.policy = 'b3-release-policy/1'; }),
        'previous policy revision': () => mutate((a) => { a.policy = 'b3-release-policy/2'; }),
        'extra top-level key': () => mutate((a) => { a.extra = 1; }),
        'paragraph edited': () => mutate((a, c) => { c.publicContent.paragraphs[0] += ' x'; }),
        'condition note edited': () => mutate((a, c) => { c.publicContent.conditionVi += ' x'; }),
        'palace moved': () => mutate((a, c) => { c.publicContent.palace = 'quan_loc'; }),
        'polarity flipped': () => mutate((a, c) => { c.publicContent.polarity = 'unfavourable'; }),
        'entry definition changed': () => mutate((a, c) => { c.entrySha256 = 'f'.repeat(64); }),
        'digest forged': () => mutate((a, c) => { c.contentDigest = 'e'.repeat(64); }),
        'provenance claims authentication with a note': () => mutate((a, c) => { c.provenance = { sourceAuthentication: 'authenticated', noteVi: PROVENANCE_NOTE_VI }; }),
        'provenance note changed': () => mutate((a, c) => { c.provenance.noteVi = 'Đã xác minh.'; }),
        'extra item key (rights)': () => mutate((a, c) => { c.rights = 'CLEARED'; }),
        'duplicated candidate': () => mutate((a, c) => { a.candidates.push(structuredClone(c)); }),
        'unknown candidate': () => mutate((a, c) => { c.candidateId = 'CSI-v1-tu_vi-menh-99'; })
    };
    for (const [label, make] of Object.entries(cases)) assert.equal(make().releasedCount(), 0, label);
    // An entry whose committed definition differs from the reviewed one is withheld (profile as the runtime sees it).
    const profile = structuredClone(DEFAULT_CONTEXTUAL_PROFILE);
    profile.entries.find((e) => e.entryId === ID).condition.items[1].branchIds = [2];
    assert.equal(createContextualReleaseRuntime(good, { profile }).releasedCount(), 0);
});

test('runtime evaluation: only MATCHING released candidates with no blocking related peer are served (differential against the internal resolver)', () => {
    const runtime = createContextualReleaseRuntime(releasedArtifact(CONTEXTUAL_CANDIDATE_IDS));
    assert.equal(runtime.releasedCount(), 161);
    let served = 0;
    let blocked = 0;
    for (const input of COHORT) {
        const chart = chartOf(input);
        const internal = resolveContextualInterpretation(chart, { enabled: true, asIfEnabled: true });
        const result = new Map(internal.contexts.flatMap((ctx) => ctx.candidates.filter((c) => c.source === 'CONTEXTUAL').map((c) => [c.id, c.result])));
        const response = runtime.interpret(chart);
        assert.equal(response.availability, 'released');
        const out = new Set(response.interpretations.map((x) => JSON.stringify(x)));
        for (const id of CONTEXTUAL_CANDIDATE_IDS) {
            const entry = ENTRY.get(id);
            const record = committed.derivation.packet.records.find((r) => r.starId === id);
            const content = JSON.stringify({ ...record.publicContent, provenance: { sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI } });
            const peers = DEFAULT_CONTEXTUAL_PROFILE.entries.filter((e) => e.palaceRole === entry.palaceRole && e.starId === entry.starId && related(entry, e));
            const blocking = peers.filter((p) => ['MATCH', 'UNRESOLVED'].includes(result.get(p.entryId)));
            const wins = blocking.every((p) => Number.isInteger(entry.precedence) && Number.isInteger(p.precedence) && entry.precedence < p.precedence);
            const expected = result.get(id) === 'MATCH' && wins;
            assert.equal(out.has(content), expected, `${id} on ${JSON.stringify(input)}: resolver ${result.get(id)}, blocking ${blocking.map((p) => p.entryId)}`);
            if (expected) served += 1; else if (result.get(id) === 'MATCH') blocked += 1;
        }
        // Order: function palace order, then star id.
        const rank = response.interpretations.map((x) => [PALACE_FUNCTION_ORDER.indexOf(x.palace), x.starId]);
        assert.deepEqual(rank, [...rank].sort((a, b) => (a[0] - b[0]) || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0)));
    }
    assert.ok(served > 0, 'the cohort exercises served interpretations');
    assert.ok(blocked > 0, `the cohort exercises the conflict rule (served ${served}, blocked ${blocked})`);
    // UNRESOLVED is never served: a chart without its stem (unreadable natal stem) serves nothing stem-dependent.
    const chart = chartOf(COHORT[0]);
    const stemless = structuredClone(chart);
    delete stemless.lunar;
    for (const x of runtime.interpret(stemless).interpretations) {
        const ids = CONTEXTUAL_CANDIDATE_IDS.filter((id) => JSON.stringify(committed.derivation.packet.records.find((r) => r.starId === id).publicContent.paragraphs) === JSON.stringify(x.paragraphs));
        for (const id of ids) assert.ok(!JSON.stringify(ENTRY.get(id).condition).includes('birth_stem'), `${id} served without a stem`);
    }
    assert.deepEqual(runtime.interpret(new Proxy({}, {})).interpretations, [], 'an unreadable chart serves nothing');
    assert.deepEqual(runtime.interpret(null).interpretations, []);
});

test('conflict rule: opposite valence, a shared group, a declared dispute or the same scope relate two entries of one palace and star', () => {
    const entries = DEFAULT_CONTEXTUAL_PROFILE.entries;
    const pairs = entries.flatMap((a) => entries.filter((b) => b.palaceRole === a.palaceRole && b.starId === a.starId && related(a, b)).map((b) => [a, b]));
    assert.ok(pairs.length > 0);
    for (const [a, b] of pairs) assert.equal(related(b, a), true, `${a.entryId} ~ ${b.entryId} is symmetric`);
    assert.ok(pairs.some(([a, b]) => a.valence === 'FAVOURABLE' && b.valence === 'UNFAVOURABLE'));
    assert.ok(entries.every((e) => !related(e, e)));
});

test('leak: a served response carries only the public keys; no id, trace, locator, source, attribution, reviewer, model, rights or birth data', () => {
    const runtime = createContextualReleaseRuntime(releasedArtifact(CONTEXTUAL_CANDIDATE_IDS));
    const editorial = JSON.parse(committed.editorial).entries;
    const attributions = [...new Set(Object.values(editorial).map((e) => e.attribution))];
    const conflictNotes = Object.values(editorial).map((e) => e.conflictNote).filter((v) => typeof v === 'string');
    const FORBIDDEN = [/CSI-v\d/, /CLM-/, /DE-P\d/, /MX-/, /\btrace\b/, /locator/i, /lfLineSha256/, /ziwei-quanshu|iztro-juan2|quanshu-iztro|derived-juan2|juan2\/|docs\/knowledge/, /sourceId|editionId|sourceProfile|schoolProfile/,
        /attribution|conflictNote|claimRef|boardVerdict|confidence|classification|publicationRestriction|valence|precedence|mutualExclusionGroup|scope/,
        /rights|CLEARED|NOT_REQUIRED|UNRESOLVED|WITHHELD|eligib/i, /fixture-ai-reviewer|fixture-model|profileId|model|rubric|reviewer/i, /PRIVATE_BIRTH_SENTINEL|lunar|gender|canIndex/,
        /contentDigest|entrySha256|editorialSha256|[a-f0-9]{64}/, /semantic|shadow|provisional|diagnostic/i];
    let checked = 0;
    for (const input of COHORT) {
        const response = runtime.interpret(chartOf(input));
        assert.deepEqual(Object.keys(response), ['schema', 'availability', 'interpretations']);
        for (const x of response.interpretations) {
            assert.deepEqual(Object.keys(x), [...PUBLIC_CONTENT_KEYS, 'provenance']);
            assert.deepEqual(Object.keys(x.provenance), ['sourceAuthentication', 'noteVi']);
            checked += 1;
        }
        const keysAndIds = JSON.stringify(response, (key, value) => (typeof value === 'string' && !['schema', 'availability', 'starId', 'palace', 'polarity', 'sourceAuthentication'].includes(key) ? '' : value));
        for (const re of FORBIDDEN) assert.doesNotMatch(keysAndIds, re, `keys/tokens: ${re}`);
        const text = JSON.stringify(response);
        for (const re of [/CSI-v\d/, /CLM-/, /PRIVATE_BIRTH_SENTINEL/, /fixture-/, /[a-f0-9]{64}/, /CLEARED|UNRESOLVED/]) assert.doesNotMatch(text, re, `values: ${re}`);
        for (const a of attributions) assert.ok(!text.includes(a), 'an attribution is never served');
        for (const n of conflictNotes) assert.ok(!text.includes(n), 'a conflict note is never served');
        for (const x of response.interpretations) for (const s of contextualServedTexts(x)) assert.ok(typeof s === 'string' && s.length > 0);
    }
    assert.ok(checked > 0);
});

// ---------------------------------------------------------------- first-release blocker (Codex handoff)

test('first-release blocker (Codex handoff): a released committed candidate requires the merged frontend contextual adapter', async () => {
    // docs/engineering/CONTEXTUAL_PUBLICATION_CODEX_HANDOFF.md section 5. While nothing is released this only records the
    // adapter state; the first committed release fails this test until frontend/src/tuvi/contextualInterpretations.js
    // exports normalizeContextualInterpretations and accepts a served response carrying the disclosure.
    const adapterFile = path.join(ROOT, 'frontend', 'src', 'tuvi', 'contextualInterpretations.js');
    if (defaultContextualRelease.releasedCount() === 0) {
        assert.ok(loadContextualReleaseArtifact().candidates.every((c) => c.publication === 'withheld'));
        return;
    }
    assert.ok(fs.existsSync(adapterFile), 'the frontend contextual adapter must be merged before the first contextual release');
    const { normalizeContextualInterpretations } = await import(pathToFileURL(adapterFile).href);
    const runtime = createContextualReleaseRuntime(loadContextualReleaseArtifact());
    for (const input of COHORT) {
        const served = JSON.parse(JSON.stringify(runtime.interpret(chartOf(input))));
        const normalized = normalizeContextualInterpretations(served);
        assert.notEqual(normalized?.status, 'invalid_response', 'the merged adapter must accept every served response');
        if (served.interpretations.some((x) => x.provenance.sourceAuthentication === 'unverified')) assert.ok(JSON.stringify(normalized).includes(PROVENANCE_NOTE_VI), 'the adapter must carry noteVi');
    }
});
