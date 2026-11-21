// OD-REV-CLAIMS-01 (docs/planning/adoption/OD-REV-CLAIMS-01.decision.md): the add-only structural claimsPatch of a
// supporting per-record revision (backend/src/knowledge/stars/recordRevisions.js). Every revision below except the
// committed REVISIONS-11 is a SYNTHETIC TEST FIXTURE applied in memory, motivated by an in-memory synthetic report;
// nothing is written to the repository and nothing here grants a review.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {REPO_ROOT, readSupportingInputs, readInputs, LIBRARIES, serialize} from '../scripts/buildStarRelease.mjs';
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {REVISION_REASONS as RR, applyRecordRevisions, effectiveLibraryText} from '../src/knowledge/stars/recordRevisions.js';
import {buildSupportingPublicContent, contentDigestOf, supportingReleaseContentProblems} from '../src/knowledge/stars/supportingStarContent.js';
import {aiReportPath} from '../src/knowledge/stars/aiReleasePolicy.js';
import {fixtureReport} from './fixtures/aiReleaseFixtures.mjs';

const R11 = 'docs/knowledge/releases/supporting-stars-v1/revisions/REVISIONS-11.json';
const read = p => fs.readFileSync(path.join(REPO_ROOT, p), 'utf8');
const inputs = readSupportingInputs();
const raw = composeSupportingPacket(inputs.rawPacket, p => { try { return read(p); } catch { return null; } });
const earlier = Object.entries(inputs.revisions).filter(([p]) => p !== R11).map(([, t]) => t);
const beforeText = effectiveLibraryText(raw, earlier, {reports: inputs.reports});
const before = JSON.parse(beforeText);
const LIB = before.libraryId;
const recordOf = (packet, starId) => packet.records.find(r => r.recordId === `${LIB}.${starId}`);
const HAN = /[㐀-鿿]/u;
const LH_EVIDENCE = {source: 'LH1-T1-EXCEPTION', startLine: 1, endLine: 5, lfSha256: '5c52e805b854ef90e6f1caebf21880117a35ec078b8a5df49a5d158a4c759da1'};
const DISPUTES_VI = 'TEST FIXTURE: chữ “Phá” chưa xác định, có hai cách hiểu; không chọn bên nào.';
const dispute = (extra = {}) => ({key: 'fixture_reading', affects: ['theme:pha_toai_menh_exception'], editorialKind: 'source_reading_uncertainty', note: 'TEST FIXTURE note', evidence: [LH_EVIDENCE], ...extra});
const cohost = (extra = {}) => ({conditionKey: 'pha_toai_menh_exception', cohostAlternatives: [['pha_toai'], ['pha_toai', 'pha_quan']], ...extra});

/** A synthetic luu_ha revision on `baseText` (the effective packet before REVISIONS-11 by default). */
function fixture({starId = 'luu_ha', baseText = beforeText, patch, citationsUsed = ['LH1-T1-EXCEPTION:1-5']} = {}) {
    const record = recordOf(JSON.parse(baseText), starId);
    const base = Object.fromEntries(['recordId', 'contentDigest', 'sourceRevision', 'editorialVersion'].map(k => [k, record[k]]));
    const reportPath = aiReportPath(LIB, starId, record.contentDigest);
    const rev = {revisionId: `${starId}.r9`, starId, base, editorialVersion: `${base.editorialVersion}+${starId}.r9`,
        motivatedBy: {reportPath, reviewedDigest: base.contentDigest, decision: 'rejected'}, patch, citationsUsed,
        rationale: [{finding: 'TEST FIXTURE finding', change: 'TEST FIXTURE change'}],
        author: {kind: 'ai-agent', agent: 'fixture-author', model: 'fixture-model', method: 'IN_MEMORY_TEST_ONLY'}};
    const reports = {[reportPath]: serialize(fixtureReport(LIB, starId, record.contentDigest, {decision: 'rejected'}))};
    return applyRecordRevisions(baseText, serialize({schema: 'b3.star-record-revisions/1', libraryId: LIB, revisions: [rev]}), {reports});
}
const claims = (claimsPatch, extra = {}) => fixture({patch: {claimsPatch, ...extra}});
const reasonOf = (out) => out.reason ?? 'OK';
/** Asserts that only `starId` changed, and returns [base, revised]. */
function onlyChanged(out, starId, {digestChanges = true} = {}) {
    assert.equal(out.reason, undefined, out.detail);
    const after = JSON.parse(out.text);
    assert.deepEqual(after.records.map(r => r.recordId), before.records.map(r => r.recordId));
    for (const r of before.records) if (r.recordId !== `${LIB}.${starId}`) assert.deepEqual(after.records.find(n => n.recordId === r.recordId), r, r.recordId);
    const base = recordOf(before, starId), next = recordOf(after, starId);
    assert.equal(next.contentDigest !== base.contentDigest, digestChanges);
    assert.notEqual(next.sourceRevision, base.sourceRevision);
    assert.deepEqual(next.publicContent, buildSupportingPublicContent(next));
    assert.equal(next.contentDigest, contentDigestOf(next.publicContent));
    for (const key of ['attributes', 'classification', 'gaps', 'status', 'excludedScopes', 'identity']) assert.deepEqual(next[key], base[key], key);
    // Polarity, conditionality and evidence of every theme are kept; only `disputed` may be added.
    assert.deepEqual(next.themes.map(({disputed, labelVi, ...t}) => t), base.themes.map(({labelVi, ...t}) => t));
    return [base, next];
}

test('committed REVISIONS-11: luu_ha.r1 and pha_toai.r2 add the dispute, the disputed theme and the unresolved co-host; nothing else changes', () => {
    const file = JSON.parse(read(R11));
    const out = applyRecordRevisions(beforeText, read(R11), {reports: inputs.reports});
    assert.equal(out.reason, undefined, out.detail);
    const after = JSON.parse(out.text);
    for (const r of before.records) if (!['luu_ha', 'pha_toai'].includes(r.starId) || r.recordId !== `${LIB}.${r.starId}`) assert.deepEqual(after.records.find(n => n.recordId === r.recordId), r, r.recordId);
    for (const [starId, themeKey, conditionKey] of [['luu_ha', 'pha_toai_menh_exception', 'pha_toai_menh_exception'], ['pha_toai', 'luu_pha_menh_pair', 'luu_pha_menh']]) {
        const base = recordOf(before, starId), next = recordOf(after, starId), rev = file.revisions.find(x => x.starId === starId);
        assert.notEqual(next.contentDigest, base.contentDigest);
        assert.equal(next.contentDigest, contentDigestOf(buildSupportingPublicContent(next)));
        assert.deepEqual(supportingReleaseContentProblems(next.publicContent), [], starId);
        assert.ok(!HAN.test(JSON.stringify(next.publicContent)), starId + ': no Han in public content');
        assert.deepEqual(next.disputedReadings.map(d => d.key), ['pha_abbreviation_reading']);
        assert.ok(next.disputedReadings[0].evidence.every(e => rev.citationsUsed.includes(`${e.source}:${e.startLine}-${e.endLine}`)));
        assert.equal(next.publicContent.facts.themes.find(t => t.key === themeKey).disputed, true);
        assert.ok(next.publicContent.facts.themes.filter(t => t.key !== themeKey).every(t => t.disputed === false));
        assert.deepEqual(next.publicContent.sections.map(s => s.key), ['overview', 'favourable', 'unfavourable', 'conditions', 'disputes', 'limitations']);
        const c = next.conditions.find(x => x.key === conditionKey), b = base.conditions.find(x => x.key === conditionKey);
        assert.deepEqual(c, {...b, cohostStarId: null, cohostAlternatives: [['pha_toai'], ['pha_toai', 'pha_quan']], cohostBinding: 'UNRESOLVED_SOURCE_ABBREVIATION'});
        assert.deepEqual(next.conditions.filter(x => x.key !== conditionKey), base.conditions.filter(x => x.key !== conditionKey));
        for (const key of ['attributes', 'classification', 'gaps', 'status', 'excludedScopes']) assert.deepEqual(next[key], base[key], `${starId}:${key}`);
        assert.deepEqual(next.themes.map(({disputed, labelVi, ...t}) => t), base.themes.map(({labelVi, ...t}) => t));
        // OD-SRC-TB-01: the other section is paraphrased, never quoted with its star list.
        assert.ok(!JSON.stringify(next.publicContent).includes('(Phá Toái, Phá Quân)'));
    }
});

test('each allowed operation works alone and changes only that record and its digest', () => {
    let [base, next] = onlyChanged(claims({markThemesDisputed: ['pha_toai_menh_exception']}), 'luu_ha');
    assert.deepEqual(next.themes.map(t => t.disputed ?? false), base.themes.map(t => t.key === 'pha_toai_menh_exception'));
    assert.deepEqual(next.conditions, base.conditions); assert.deepEqual(next.disputedReadings, base.disputedReadings);
    // Conditions are not public content: the record and its sourceRevision change, the public digest does not.
    [base, next] = onlyChanged(claims({markCohostUnresolved: [cohost()]}), 'luu_ha', {digestChanges: false});
    assert.equal(next.conditions[2].cohostStarId, null); assert.equal(next.conditions[2].operandBinding, 'SOURCE_PROSE_ONLY_NOT_EXECUTABLE');
    assert.deepEqual(next.conditions.slice(0, 2), base.conditions.slice(0, 2)); assert.deepEqual(next.themes, base.themes);
    [base, next] = onlyChanged(claims({addDisputedReadings: [dispute()]}, {disputesVi: DISPUTES_VI}), 'luu_ha');
    assert.deepEqual(next.disputedReadings, [dispute()]);
    assert.equal(next.publicContent.facts.themes.find(t => t.key === 'pha_toai_menh_exception').disputed, true);
    assert.deepEqual(next.publicContent.sections.find(s => s.key === 'disputes').paragraphs, [DISPUTES_VI]);
});

test('structural changes outside the three add-only operations fail closed', () => {
    const cases = [
        // unknown or empty claimsPatch keys; trying to write structured fields directly
        [{claimsPatch: {}}, RR.REVISION_CLAIMS_NOT_ALLOWED],
        [{claimsPatch: {removeDisputedReadings: ['x']}}, RR.REVISION_CLAIMS_NOT_ALLOWED],
        [{claimsPatch: {themes: [], markThemesDisputed: ['pha_toai_menh_exception']}}, RR.REVISION_CLAIMS_NOT_ALLOWED],
        [{claimsPatch: {status: {publication: 'RELEASED'}}}, RR.REVISION_CLAIMS_NOT_ALLOWED],
        [{claimsPatch: {disputedReadings: []}}, RR.REVISION_CLAIMS_NOT_ALLOWED],
        [{claimsPatch: ['markThemesDisputed']}, RR.REVISION_CLAIMS_NOT_ALLOWED],
        [{status: {publication: 'RELEASED'}}, RR.REVISION_PATCH_NOT_ALLOWED],
        [{conditions: []}, RR.REVISION_PATCH_NOT_ALLOWED],
        // true -> false is not expressible; a non-list or unknown theme fails
        [{claimsPatch: {markThemesDisputed: {pha_toai_menh_exception: false}}}, RR.REVISION_CLAIMS_INVALID],
        [{claimsPatch: {markThemesDisputed: ['no_such_theme']}}, RR.REVISION_CLAIMS_INVALID],
        [{claimsPatch: {markThemesDisputed: ['pha_toai_menh_exception', 'pha_toai_menh_exception']}}, RR.REVISION_CLAIMS_INVALID],
        // disputes: exact keys (no polarity/status), known markers, a kind from the vocabulary, existing citations only
        [{claimsPatch: {addDisputedReadings: [dispute({polarity: 'unfavourable'})]}, disputesVi: DISPUTES_VI}, RR.REVISION_CLAIMS_NOT_ALLOWED],
        [{claimsPatch: {addDisputedReadings: [dispute({affects: ['theme:invented']})]}, disputesVi: DISPUTES_VI}, RR.REVISION_CLAIMS_INVALID],
        [{claimsPatch: {addDisputedReadings: [dispute({affects: ['dipper']})]}, disputesVi: DISPUTES_VI}, RR.REVISION_CLAIMS_INVALID],
        [{claimsPatch: {addDisputedReadings: [dispute({editorialKind: 'resolved'})]}, disputesVi: DISPUTES_VI}, RR.REVISION_CLAIMS_INVALID],
        [{claimsPatch: {addDisputedReadings: [dispute(), dispute()]}, disputesVi: DISPUTES_VI}, RR.REVISION_CLAIMS_INVALID],
        [{claimsPatch: {addDisputedReadings: [dispute({evidence: [{...LH_EVIDENCE, source: 'NEW-SOURCE'}]})]}, disputesVi: DISPUTES_VI}, RR.REVISION_CITATION_UNKNOWN],
        [{claimsPatch: {addDisputedReadings: [dispute({evidence: [{...LH_EVIDENCE, lfSha256: '0'.repeat(64)}]})]}, disputesVi: DISPUTES_VI}, RR.REVISION_CITATION_UNKNOWN],
        [{claimsPatch: {addDisputedReadings: [dispute({evidence: [{...LH_EVIDENCE, note: 'x'}]})]}, disputesVi: DISPUTES_VI}, RR.REVISION_CLAIMS_INVALID],
        // the disputes section requires disputesVi in the same patch
        [{claimsPatch: {addDisputedReadings: [dispute()]}}, RR.REVISION_CLAIMS_INVALID],
        // co-host: exact keys (no binding override = never executable), an existing condition with one co-host,
        // alternatives that keep the former co-host, at least two distinct lists
        [{claimsPatch: {markCohostUnresolved: [cohost({operandBinding: 'EXECUTABLE'})]}}, RR.REVISION_CLAIMS_NOT_ALLOWED],
        [{claimsPatch: {markCohostUnresolved: [cohost({conditionKey: 'menh_sex_condition'})]}}, RR.REVISION_CLAIMS_INVALID],
        [{claimsPatch: {markCohostUnresolved: [cohost({conditionKey: 'missing'})]}}, RR.REVISION_CLAIMS_INVALID],
        [{claimsPatch: {markCohostUnresolved: [cohost({cohostAlternatives: [['pha_quan'], ['thien_khoc']]})]}}, RR.REVISION_CLAIMS_INVALID],
        [{claimsPatch: {markCohostUnresolved: [cohost({cohostAlternatives: [['pha_toai']]})]}}, RR.REVISION_CLAIMS_INVALID],
        [{claimsPatch: {markCohostUnresolved: [cohost({cohostAlternatives: [['pha_toai'], ['pha_toai']]})]}}, RR.REVISION_CLAIMS_INVALID],
        [{claimsPatch: {markCohostUnresolved: [cohost(), cohost()]}}, RR.REVISION_CLAIMS_INVALID]
    ];
    for (const [patch, reason] of cases) assert.equal(reasonOf(fixture({patch})), reason, JSON.stringify(patch));
});

test('already-disputed themes, existing dispute keys, resolved-again co-hosts and executable conditions fail closed', () => {
    // Base variants built in memory (same identity fields, so the revision still names the record as it stands).
    const variant = (edit) => { const p = structuredClone(before); edit(recordOf(p, 'luu_ha')); return `${JSON.stringify(p, null, 2)}\n`; };
    const flagged = variant(r => { r.themes.find(t => t.key === 'pha_toai_menh_exception').disputed = true; });
    assert.equal(reasonOf(fixture({baseText: flagged, patch: {claimsPatch: {markThemesDisputed: ['pha_toai_menh_exception']}}})), RR.REVISION_CLAIMS_INVALID);
    const withDispute = variant(r => { r.disputedReadings = [dispute()]; r.editorial.disputesVi = DISPUTES_VI; });
    // a theme a dispute already flags is already disputed; a dispute key is never re-added (disputes are never edited)
    assert.equal(reasonOf(fixture({baseText: withDispute, patch: {claimsPatch: {markThemesDisputed: ['pha_toai_menh_exception']}}})), RR.REVISION_CLAIMS_INVALID);
    assert.equal(reasonOf(fixture({baseText: withDispute, patch: {claimsPatch: {addDisputedReadings: [dispute({note: 'edited'})]}}})), RR.REVISION_CLAIMS_INVALID);
    // with an existing dispute, a new one appends and keeps the old one first
    const appended = fixture({baseText: withDispute, patch: {claimsPatch: {addDisputedReadings: [dispute({key: 'second_reading'})]}}});
    assert.equal(appended.reason, undefined, appended.detail);
    assert.deepEqual(recordOf(JSON.parse(appended.text), 'luu_ha').disputedReadings.map(d => d.key), ['fixture_reading', 'second_reading']);
    const unresolved = variant(r => { Object.assign(r.conditions[2], {cohostStarId: null, cohostAlternatives: [['pha_toai'], ['pha_toai', 'pha_quan']], cohostBinding: 'UNRESOLVED_SOURCE_ABBREVIATION'}); });
    assert.equal(reasonOf(fixture({baseText: unresolved, patch: {claimsPatch: {markCohostUnresolved: [cohost()]}}})), RR.REVISION_CLAIMS_INVALID);
    const executable = variant(r => { r.conditions[2].operandBinding = 'EXECUTABLE'; });
    assert.equal(reasonOf(fixture({baseText: executable, patch: {claimsPatch: {markCohostUnresolved: [cohost()]}}})), RR.REVISION_CLAIMS_INVALID);
    const flaggedExecutable = variant(r => { r.conditions[2].executable = true; });
    assert.equal(reasonOf(fixture({baseText: flaggedExecutable, patch: {claimsPatch: {markCohostUnresolved: [cohost()]}}})), RR.REVISION_CLAIMS_INVALID);
    // a citation the record has but citationsUsed does not list is refused
    assert.equal(reasonOf(fixture({patch: {claimsPatch: {addDisputedReadings: [dispute({evidence: [recordOf(before, 'luu_ha').themes[0].evidence[0]]})]}, disputesVi: DISPUTES_VI}})), RR.REVISION_CITATION_UNKNOWN);
});

test('a claimsPatch never reaches a secondary record, and the main library rejects supporting-only claimsPatch keys', () => {
    const secondaryId = `${LIB}.tuong_quan.toan_thu`;
    const primary = recordOf(before, 'tuong_quan'), theme = primary.themes.find(t => !buildSupportingPublicContent(primary).facts.themes.find(x => x.key === t.key).disputed);
    assert.ok(theme && before.records.some(r => r.recordId === secondaryId));
    const out = fixture({starId: 'tuong_quan', citationsUsed: [`${theme.evidence[0].source}:${theme.evidence[0].startLine}-${theme.evidence[0].endLine}`], patch: {claimsPatch: {markThemesDisputed: [theme.key]}}});
    assert.equal(out.reason, undefined, out.detail);
    const after = JSON.parse(out.text);
    assert.deepEqual(after.records.find(r => r.recordId === secondaryId), before.records.find(r => r.recordId === secondaryId));
    assert.equal(recordOf(after, 'tuong_quan').themes.find(t => t.key === theme.key).disputed, true);
    // Main library (OD-REV-CLAIMS-02): supporting-only markThemesDisputed is rejected as REVISION_CLAIMS_NOT_ALLOWED.
    const main = readInputs(), packet = JSON.parse(main.rawPacket), tuVi = packet.records.find(r => r.starId === 'tu_vi');
    const base = Object.fromEntries(['recordId', 'contentDigest', 'sourceRevision', 'editorialVersion'].map(k => [k, tuVi[k]]));
    const reportPath = aiReportPath(packet.libraryId, 'tu_vi', tuVi.contentDigest);
    const rev = {revisionId: 'tu_vi.r9', starId: 'tu_vi', base, editorialVersion: `${base.editorialVersion}+tu_vi.r9`,
        motivatedBy: {reportPath, reviewedDigest: base.contentDigest, decision: 'rejected'}, patch: {claimsPatch: {markThemesDisputed: [tuVi.themes[0].key]}},
        citationsUsed: ['W2:127-127'], rationale: [{finding: 'TEST FIXTURE', change: 'TEST FIXTURE'}],
        author: {kind: 'ai-agent', agent: 'fixture-author', model: 'fixture-model', method: 'IN_MEMORY_TEST_ONLY'}};
    const res = applyRecordRevisions(main.rawPacket, serialize({schema: 'b3.star-record-revisions/1', libraryId: packet.libraryId, revisions: [rev]}),
        {reports: {[reportPath]: serialize(fixtureReport(packet.libraryId, 'tu_vi', tuVi.contentDigest, {decision: 'rejected'}))}, starIds: LIBRARIES.starLibraryV2.starIds});
    assert.equal(res.reason, RR.REVISION_CLAIMS_NOT_ALLOWED);
});
