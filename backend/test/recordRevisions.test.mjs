// Per-record editorial revisions (backend/src/knowledge/stars/recordRevisions.js; docs/tuvi/RELEASE_GOVERNANCE_V2.md,
// "Per-record editorial revisions") and their wiring into the build. Every revision below is a SYNTHETIC TEST FIXTURE
// (placeholder Vietnamese, fixture author), applied to the RAW frozen packet in memory or in a temporary copy that is
// built without the committed revisions; nothing is ever written to the repository. The committed state itself (the
// real tu_vi.r1 in REVISIONS-1.json and tu_vi.r2 in REVISIONS-2.json, the r1 of every other main star in
// REVISIONS-3.json, the r2 of liem_trinh, pha_quan, tham_lang, cu_mon and thien_tuong in REVISIONS-4.json, the
// recorded rejections that motivated them and the approvals that release the eleven RELEASED_STAR_IDS at their revised
// digests) is pinned by the first test. The motivating report of a
// fixture revision is the committed review report of tu_vi at its raw digest.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildPublicContent, canonicalJson, contentDigestOf, sha256Hex } from '../src/knowledge/stars/starContent.js';
import { REASONS } from '../src/knowledge/stars/aiReleasePolicy.js';
import {
    RECORD_REVISIONS_SCHEMA, REVISION_REASONS as RR, applyRecordRevisions, effectiveLibraryText, recordLocatorIds, revisionFileNumber, revisionFilesProblem, revisionsDir
} from '../src/knowledge/stars/recordRevisions.js';
import { LIBRARIES, PATHS, REPO_ROOT, deriveRelease, effectivePacket, readInputs, serialize, syncAiLedger } from '../scripts/buildStarRelease.mjs';
import {SUPPORTING_ADDITION_FILES} from '../src/knowledge/stars/supportingRegistrations.js';
import { RELEASED_DIGESTS, RELEASED_REPORTS, RELEASED_STAR_IDS, TU_VI_RELEASED_DIGEST as RELEASED_DIGEST, TU_VI_RELEASED_REPORT as RELEASED_REPORT, removeApprovalsIn, withoutApprovals } from './fixtures/aiReleaseFixtures.mjs';

const MAIN = LIBRARIES.starLibraryV2;
const committed = readInputs();
const RAW = committed.rawPacket;
const packet = JSON.parse(RAW);
const TU_VI = packet.records.find((r) => r.starId === 'tu_vi');
const REPORT = `${MAIN.reviewsDir}/tu_vi-${TU_VI.contentDigest.slice(0, 12)}.json`;
const reports = committed.reports;
const file = (revisions) => serialize({ schema: RECORD_REVISIONS_SCHEMA, libraryId: 'star-library-v2', revisions });
const baseOf = (r) => ({ recordId: r.recordId, contentDigest: r.contentDigest, sourceRevision: r.sourceRevision, editorialVersion: r.editorialVersion });

/** A synthetic revision of tu_vi on `base` (the committed record by default). */
function revision({ id = 'tu_vi.r1', base = baseOf(TU_VI), patch, edit } = {}) {
    const rev = {
        revisionId: id, starId: 'tu_vi', base, editorialVersion: `${base.editorialVersion}+${id}`,
        motivatedBy: { reportPath: `${MAIN.reviewsDir}/tu_vi-${base.contentDigest.slice(0, 12)}.json`, reviewedDigest: base.contentDigest, decision: 'rejected' },
        patch: patch ?? { summaryVi: 'TEST FIXTURE: đoạn tóm tắt thay thế, theo sách cổ.', themeLabelsVi: { isolated_without_support: 'TEST FIXTURE: nhãn chủ đề thay thế' } },
        citationsUsed: ['W2:127-127', 'QA_tu_vi:3-3'],
        rationale: [{ finding: 'TEST FIXTURE finding', change: 'TEST FIXTURE change' }],
        author: { kind: 'ai-agent', agent: 'claude-code', model: 'claude-opus-5-5', method: 'TEST FIXTURE: synthetic revision' }
    };
    if (edit) edit(rev);
    return rev;
}
const apply = (revisions, opts = {}) => applyRecordRevisions(RAW, [file(revisions)], { reports, starIds: MAIN.starIds, ...opts });

test('committed state: REVISIONS-1..6.json and REVISIONS-5/6 OD-REV-CLAIMS-02 revisions; the approvals release exactly RELEASED_STAR_IDS (13/14, thien_luong withheld at r3)', () => {
    // Fixture premise: the review report of tu_vi at the RAW digest is committed (it motivated tu_vi.r1).
    assert.equal(typeof reports[REPORT], 'string', REPORT);
    assert.equal(JSON.parse(reports[REPORT]).decision, 'rejected');
    assert.equal(MAIN.revisionsDir, 'docs/knowledge/releases/star-library-v2/revisions');
    assert.equal(LIBRARIES.supportingStarsV1.revisionsDir, 'docs/knowledge/releases/supporting-stars-v1/revisions', 'same convention');
    const R1 = `${MAIN.revisionsDir}/REVISIONS-1.json`;
    const R2 = `${MAIN.revisionsDir}/REVISIONS-2.json`;
    const R3 = `${MAIN.revisionsDir}/REVISIONS-3.json`;
    const R4 = `${MAIN.revisionsDir}/REVISIONS-4.json`;
    const R5 = `${MAIN.revisionsDir}/REVISIONS-5.json`;
    const R6 = `${MAIN.revisionsDir}/REVISIONS-6.json`;
    assert.deepEqual(Object.keys(committed.revisions), [R1, R2, R3, R4, R5, R6]);
    const others = MAIN.starIds.filter((id) => id !== 'tu_vi');
    const r3 = JSON.parse(committed.revisions[R3]).revisions;
    assert.deepEqual(r3.map((r) => [r.revisionId, r.starId]), others.map((id) => [`${id}.r1`, id]), 'one r1 per other star, catalog order');
    const rawOf = (starId) => packet.records.find((r) => r.starId === starId);
    const rawReport = (starId) => `${MAIN.reviewsDir}/${starId}-${rawOf(starId).contentDigest.slice(0, 12)}.json`;
    for (const r of r3) {
        assert.deepEqual(r.base, baseOf(rawOf(r.starId)), r.revisionId);
        assert.equal(r.editorialVersion, `${rawOf(r.starId).editorialVersion}+${r.revisionId}`, r.revisionId);
        assert.deepEqual(r.motivatedBy, { reportPath: rawReport(r.starId), reviewedDigest: rawOf(r.starId).contentDigest, decision: 'rejected' }, r.revisionId);
        assert.equal(JSON.parse(reports[rawReport(r.starId)]).decision, 'rejected', `${r.revisionId}: motivating report committed`);
    }
    // REVISIONS-4.json: an r2 of five stars (on r1, motivated by rejection of r1).
    const R2_STARS = ['liem_trinh', 'tham_lang', 'cu_mon', 'thien_tuong', 'pha_quan'];
    const r4 = JSON.parse(committed.revisions[R4]).revisions;
    assert.deepEqual(r4.map((r) => r.starId).sort(), [...R2_STARS].sort());
    assert.deepEqual(r4.map((r) => r.revisionId), r4.map((r) => `${r.starId}.r2`));
    const afterR3 = JSON.parse(applyRecordRevisions(RAW, [R1, R2, R3].map((p) => committed.revisions[p]), { reports, starIds: MAIN.starIds }).text);
    const r1Of = (starId) => afterR3.records.find((r) => r.starId === starId);
    const r1Report = (starId) => `${MAIN.reviewsDir}/${starId}-${r1Of(starId).contentDigest.slice(0, 12)}.json`;
    for (const r of r4) {
        assert.equal(r1Of(r.starId).editorialVersion, `${rawOf(r.starId).editorialVersion}+${r.starId}.r1`, r.revisionId);
        assert.deepEqual(r.base, baseOf(r1Of(r.starId)), r.revisionId);
        assert.equal(r.editorialVersion, `${r1Of(r.starId).editorialVersion}+${r.revisionId}`, r.revisionId);
        assert.deepEqual(r.motivatedBy, { reportPath: r1Report(r.starId), reviewedDigest: r1Of(r.starId).contentDigest, decision: 'rejected' }, r.revisionId);
        assert.equal(JSON.parse(reports[r1Report(r.starId)]).decision, 'rejected', `${r.revisionId}: motivating report committed`);
    }
    // REVISIONS-5.json: OD-REV-CLAIMS-02 r2 revisions of thai_duong, thai_am, thien_luong (on r1, motivated by raw rejection).
    const R5_STARS = ['thai_duong', 'thai_am', 'thien_luong'];
    const r5 = JSON.parse(committed.revisions[R5]).revisions;
    assert.deepEqual(r5.map((r) => r.starId), R5_STARS);
    assert.deepEqual(r5.map((r) => r.revisionId), R5_STARS.map((id) => `${id}.r2`));
    for (const r of r5) {
        assert.deepEqual(r.base, baseOf(r1Of(r.starId)), r.revisionId);
        assert.equal(r.editorialVersion, `${r1Of(r.starId).editorialVersion}+${r.revisionId}`, r.revisionId);
        assert.deepEqual(r.motivatedBy, { reportPath: rawReport(r.starId), reviewedDigest: rawOf(r.starId).contentDigest, decision: 'rejected' }, r.revisionId);
    }
    // REVISIONS-6.json: thien_luong.r3 on r2, motivated by the committed rejection of thien_luong.r2.
    const afterR5 = JSON.parse(applyRecordRevisions(RAW, [R1, R2, R3, R4, R5].map((p) => committed.revisions[p]), { reports, starIds: MAIN.starIds }).text);
    const r2Of = (starId) => afterR5.records.find((r) => r.starId === starId);
    const r6 = JSON.parse(committed.revisions[R6]).revisions;
    assert.deepEqual(r6.map((r) => r.revisionId), ['thien_luong.r3']);
    const tlR2Report = `${MAIN.reviewsDir}/thien_luong-${r2Of('thien_luong').contentDigest.slice(0, 12)}.json`;
    assert.deepEqual(r6[0].base, baseOf(r2Of('thien_luong')));
    assert.deepEqual(r6[0].motivatedBy, { reportPath: tlR2Report, reviewedDigest: r2Of('thien_luong').contentDigest, decision: 'rejected' });
    assert.equal(JSON.parse(reports[tlR2Report]).decision, 'rejected');

    const [r1, ...more1] = JSON.parse(committed.revisions[R1]).revisions;
    const [r2, ...more2] = JSON.parse(committed.revisions[R2]).revisions;
    assert.deepEqual([more1, more2], [[], []], 'one revision per file');
    assert.equal(r1.revisionId, 'tu_vi.r1');
    assert.deepEqual(r1.base, baseOf(TU_VI));
    assert.deepEqual(r1.motivatedBy, { reportPath: REPORT, reviewedDigest: TU_VI.contentDigest, decision: 'rejected' });
    assert.equal(committed.revisionProblem, null);
    const afterR1 = JSON.parse(applyRecordRevisions(RAW, [committed.revisions[R1]], { reports, starIds: MAIN.starIds }).text).records.find((r) => r.starId === 'tu_vi');
    assert.equal(afterR1.editorialVersion, 'skv2-editorial-3+tu_vi.r1');
    assert.equal(r2.revisionId, 'tu_vi.r2');
    assert.deepEqual(r2.base, baseOf(afterR1));
    const R1_REPORT = `${MAIN.reviewsDir}/tu_vi-${afterR1.contentDigest.slice(0, 12)}.json`;
    assert.deepEqual(r2.motivatedBy, { reportPath: R1_REPORT, reviewedDigest: afterR1.contentDigest, decision: 'rejected' });
    const effective = JSON.parse(committed.packet);
    const effOf = (starId) => effective.records.find((r) => r.starId === starId);
    const revised = effOf('tu_vi');
    assert.equal(revised.editorialVersion, 'skv2-editorial-3+tu_vi.r1+tu_vi.r2');
    assert.equal(revised.contentDigest, RELEASED_DIGEST);
    assert.equal(contentDigestOf(revised.publicContent), RELEASED_DIGEST);
    for (const id of others) {
        const second = [...r4, ...r5].find((r) => r.starId === id);
        const third = r6.find((r) => r.starId === id);
        const expectedVer = `${rawOf(id).editorialVersion}+${id}.r1${second ? `+${id}.r2` : ''}${third ? `+${id}.r3` : ''}`;
        assert.equal(effOf(id).editorialVersion, expectedVer, id);
        assert.notEqual(effOf(id).contentDigest, rawOf(id).contentDigest, id);
        if (second) assert.notEqual(effOf(id).contentDigest, r1Of(id).contentDigest, id);
        if (third) assert.notEqual(effOf(id).contentDigest, r2Of(id).contentDigest, id);
        assert.equal(contentDigestOf(effOf(id).publicContent), effOf(id).contentDigest, id);
        assert.equal(effOf(id).recordId, rawOf(id).recordId, id);
        const rev = r3.find((r) => r.starId === id);
        const afterFirst = sha256Hex(`${rawOf(id).sourceRevision}\n${sha256Hex(canonicalJson(rev))}`);
        assert.equal(r1Of(id).sourceRevision, afterFirst, id);
        const afterSecond = second ? sha256Hex(`${afterFirst}\n${sha256Hex(canonicalJson(second))}`) : afterFirst;
        assert.equal(effOf(id).sourceRevision, third ? sha256Hex(`${afterSecond}\n${sha256Hex(canonicalJson(third))}`) : afterSecond, id);
    }
    for (const id of RELEASED_STAR_IDS) assert.equal(effOf(id).contentDigest, RELEASED_DIGESTS[id], id);
    const ledger = JSON.parse(committed.aiLedger);
    const entry = ledger.entries.find((e) => e.starId === 'tu_vi');
    assert.equal(entry.contentDigest, RELEASED_DIGEST);
    assert.deepEqual(entry.aiVerification.map((d) => [d.decision, d.reviewedDigest, d.reportPath]), [
        ['rejected', TU_VI.contentDigest, REPORT], ['rejected', afterR1.contentDigest, R1_REPORT], ['approved', RELEASED_DIGEST, RELEASED_REPORT]
    ]);
    const revisedReport = (id) => `${MAIN.reviewsDir}/${id}-${effOf(id).contentDigest.slice(0, 12)}.json`;
    const notReviewedOnRevision = ['thien_luong'];
    for (const id of others) {
        const e = ledger.entries.find((x) => x.starId === id);
        assert.equal(e.contentDigest, effOf(id).contentDigest, id);
        assert.equal(e.editorialVersion, effOf(id).editorialVersion, id);
        const expected = [['rejected', rawOf(id).contentDigest, rawReport(id)]];
        if (R2_STARS.includes(id)) expected.push(['rejected', r1Of(id).contentDigest, r1Report(id)]);
        if (id === 'thien_luong') expected.push(['rejected', r2Of(id).contentDigest, tlR2Report]);
        if (RELEASED_STAR_IDS.includes(id)) expected.push(['approved', RELEASED_DIGESTS[id], RELEASED_REPORTS[id]]);
        else assert(notReviewedOnRevision.includes(id), `${id}: every withheld star is one not reviewed on its revision`);
        if (RELEASED_STAR_IDS.includes(id)) assert.equal(RELEASED_REPORTS[id], revisedReport(id), `${id}: approval report at the effective digest`);
        assert.deepEqual(e.aiVerification.map((d) => [d.decision, d.reviewedDigest, d.reportPath]), expected, id);
    }
    // Exactly RELEASED_STAR_IDS released, each with its effective content; every other star withheld.
    const { evaluation, artifact } = deriveRelease(MAIN, committed);
    assert.deepEqual(evaluation.eligibleStarIds, RELEASED_STAR_IDS);
    for (const id of RELEASED_STAR_IDS) {
        assert.deepEqual(evaluation.records.find((r) => r.starId === id).reasons, [], id);
        assert.deepEqual(artifact.stars.find((s) => s.starId === id).publicContent, effOf(id).publicContent, id);
    }
    assert.deepEqual(artifact.stars.map((s) => s.publication), MAIN.starIds.map((id) => (RELEASED_STAR_IDS.includes(id) ? 'released' : 'withheld')));
    // Premise built in memory: without the approvals, every released star is withheld (the rejection of tu_vi's r1
    // does not count for r2, nor the rejection of any raw digest for its revision).
    const unapprovedRecords = deriveRelease(MAIN, withoutApprovals(committed)).evaluation.records;
    for (const id of RELEASED_STAR_IDS) assert.deepEqual(unapprovedRecords.find((r) => r.starId === id).reasons, [REASONS.AI_NO_DECISION], id);
});

test('identity without revisions; one revision changes only its record', () => {
    assert.equal(effectiveLibraryText(RAW, null), RAW);
    assert.equal(effectiveLibraryText(RAW, []), RAW);
    assert.equal(effectiveLibraryText(RAW, file([])), RAW);
    const rev = revision();
    const out = apply([rev]);
    assert.equal(out.reason, undefined, out.detail);
    assert.deepEqual(out.revisionIds, ['tu_vi.r1']);
    const next = JSON.parse(out.text);
    // Every other record, and every top-level key, is unchanged.
    for (const r of packet.records.filter((x) => x.starId !== 'tu_vi')) assert.equal(canonicalJson(next.records.find((x) => x.starId === r.starId)), canonicalJson(r), r.starId);
    for (const key of Object.keys(packet).filter((k) => k !== 'records')) assert.equal(canonicalJson(next[key]), canonicalJson(packet[key]), key);
    assert.deepEqual(next.records.map((r) => r.starId), packet.records.map((r) => r.starId));
    // The revised record.
    const r = next.records.find((x) => x.starId === 'tu_vi');
    assert.equal(r.editorial.summaryVi, rev.patch.summaryVi);
    assert.equal(r.editorial.wordingSha256, sha256Hex(rev.patch.summaryVi));
    assert.equal(r.themes.find((t) => t.key === 'isolated_without_support').labelVi, rev.patch.themeLabelsVi.isolated_without_support);
    assert.equal(r.editorial.themeLabelsVi.isolated_without_support, rev.patch.themeLabelsVi.isolated_without_support, 'themeLabelsVi kept in sync');
    assert.equal(r.editorialVersion, 'skv2-editorial-3+tu_vi.r1');
    assert.equal(r.sourceRevision, sha256Hex(`${TU_VI.sourceRevision}\n${sha256Hex(canonicalJson(rev))}`));
    assert.deepEqual(r.publicContent, buildPublicContent(r));
    assert.equal(r.contentDigest, contentDigestOf(r.publicContent));
    assert.notEqual(r.contentDigest, TU_VI.contentDigest);
    // Never patched: attributes, theme keys and polarity, disputes, gaps, status, evidence.
    for (const key of ['attributes', 'disputedReadings', 'gaps', 'status', 'excludedScopes', 'sourceCorrections']) assert.equal(canonicalJson(r[key]), canonicalJson(TU_VI[key]), key);
    assert.deepEqual(r.themes.map((t) => [t.key, t.polarity, canonicalJson(t.evidence)]), TU_VI.themes.map((t) => [t.key, t.polarity, canonicalJson(t.evidence)]));
    assert(recordLocatorIds(TU_VI).has('W2:127-127'));
});

test('chaining: a later revision bases on the previous output; a stale base fails closed', () => {
    const r1 = revision();
    const after1 = JSON.parse(apply([r1]).text).records.find((x) => x.starId === 'tu_vi');
    // r2 is motivated by a review of the r1 digest: a synthetic report for it, in memory only.
    const r1Report = { ...JSON.parse(reports[REPORT]), reviewedDigest: after1.contentDigest };
    const r1ReportPath = `${MAIN.reviewsDir}/tu_vi-${after1.contentDigest.slice(0, 12)}.json`;
    const r2 = revision({ id: 'tu_vi.r2', base: baseOf(after1), patch: { limitationsVi: ['TEST FIXTURE: giới hạn thay thế.'] } });
    const chained = apply([r1, r2], { reports: { ...reports, [r1ReportPath]: serialize(r1Report) } });
    assert.equal(chained.reason, undefined, chained.detail);
    const after2 = JSON.parse(chained.text).records.find((x) => x.starId === 'tu_vi');
    assert.equal(after2.editorialVersion, 'skv2-editorial-3+tu_vi.r1+tu_vi.r2');
    assert.deepEqual(after2.limitationsVi, ['TEST FIXTURE: giới hạn thay thế.']);
    assert.equal(after2.editorial.summaryVi, r1.patch.summaryVi, 'r1 stays applied');
    // Two files apply in order (REVISIONS-1.json, then REVISIONS-2.json).
    assert.equal(applyRecordRevisions(RAW, [file([r1]), file([r2])], { reports: { ...reports, [r1ReportPath]: serialize(r1Report) }, starIds: MAIN.starIds }).text, chained.text);
    // r2 against the committed record (not r1's output) is stale.
    assert.equal(apply([r1, revision({ id: 'tu_vi.r2' })]).reason, RR.REVISION_BASE_STALE);
});

test('fail closed: every malformed, stale or unanchored revision', () => {
    const cases = [
        ['unknown star', revision({ edit: (r) => { r.starId = 'loc_ton'; r.revisionId = 'loc_ton.r1'; } }), RR.REVISION_UNKNOWN_STAR],
        ['non-whitelisted key (attributes)', revision({ patch: { attributes: { element: { values: ['Hỏa'] } } } }), RR.REVISION_PATCH_NOT_ALLOWED],
        ['non-whitelisted key (themes)', revision({ patch: { themes: [] } }), RR.REVISION_PATCH_NOT_ALLOWED],
        ['empty patch', revision({ patch: {} }), RR.REVISION_PATCH_NOT_ALLOWED],
        ['unknown theme key', revision({ patch: { themeLabelsVi: { invented_theme: 'x' } } }), RR.REVISION_PATCH_INVALID],
        ['explainer not a list', revision({ patch: { explainerVi: 'one string' } }), RR.REVISION_PATCH_INVALID],
        ['public content problem', revision({ patch: { summaryVi: 'Đoạn <b>đậm</b>.' } }), RR.REVISION_CONTENT_INVALID],
        ['stale base (digest)', revision({ edit: (r) => { r.base.contentDigest = 'f'.repeat(64); } }), RR.REVISION_BASE_STALE],
        ['stale base (source revision)', revision({ edit: (r) => { r.base.sourceRevision = 'e'.repeat(64); } }), RR.REVISION_BASE_STALE],
        ['wrong editorialVersion', revision({ edit: (r) => { r.editorialVersion = 'skv2-editorial-4'; } }), RR.REVISION_VERSION_INVALID],
        ['motivating report missing', revision({ edit: (r) => { r.motivatedBy.reportPath = `${MAIN.reviewsDir}/tu_vi-000000000000.json`; } }), RR.REVISION_REPORT_MISMATCH],
        ['motivating decision differs', revision({ edit: (r) => { r.motivatedBy.decision = 'approved'; } }), RR.REVISION_REPORT_MISMATCH],
        ['new citation', revision({ edit: (r) => { r.citationsUsed = ['W2:999-999']; } }), RR.REVISION_CITATION_UNKNOWN],
        ['no citation', revision({ edit: (r) => { r.citationsUsed = []; } }), RR.REVISION_MALFORMED],
        ['human author', revision({ edit: (r) => { r.author.kind = 'human'; } }), RR.REVISION_MALFORMED],
        ['extra key', revision({ edit: (r) => { r.approved = true; } }), RR.REVISION_MALFORMED],
        ['revision id not of the star', revision({ edit: (r) => { r.revisionId = 'thien_co.r1'; r.editorialVersion = `${r.base.editorialVersion}+thien_co.r1`; } }), RR.REVISION_MALFORMED]
    ];
    for (const [label, rev, reason] of cases) assert.equal(apply([rev]).reason, reason, label);
    assert.equal(apply([revision(), revision()]).reason, RR.REVISION_DUPLICATE);
    assert.equal(applyRecordRevisions(RAW, [file([revision()])], { reports: {}, starIds: MAIN.starIds }).reason, RR.REVISION_REPORT_MISSING, 'the report is not committed');
    assert.equal(applyRecordRevisions(RAW, ['{'], { reports }).reason, RR.REVISIONS_MALFORMED);
    assert.equal(applyRecordRevisions(RAW, [serialize({ schema: RECORD_REVISIONS_SCHEMA, libraryId: 'supporting-stars-v1', revisions: [] })], { reports }).reason, RR.REVISIONS_MALFORMED, 'another library');
    assert.throws(() => effectiveLibraryText(RAW, [file([revision({ patch: { attributes: {} } })])], { reports }), /REVISION_PATCH_NOT_ALLOWED/);
    // The build turns any problem into a fail-closed library: PACKET_MALFORMED for every record, and the reason.
    const failed = effectivePacket(MAIN, RAW, { [`${MAIN.revisionsDir}/REVISIONS-1.json`]: file([revision({ patch: { attributes: {} } })]) }, reports);
    assert.equal(failed.packet, '{}');
    assert.match(failed.revisionProblem, /REVISION_PATCH_NOT_ALLOWED/);
    assert(MAIN.evaluator.evaluate({ ...committed, packet: failed.packet }).fileReasons.includes(REASONS.PACKET_MALFORMED));
});

test('directory rules: REVISIONS-1.json ... REVISIONS-<n>.json without gaps, nothing else', () => {
    assert.equal(revisionFilesProblem([]), null, 'absent or empty directory');
    assert.equal(revisionFilesProblem(['a/REVISIONS-1.json', 'a/REVISIONS-2.json']), null);
    assert.match(revisionFilesProblem(['a/REVISIONS-2.json']), /numbered REVISIONS-1\.json to REVISIONS-1\.json with no gap/);
    assert.match(revisionFilesProblem(['a/REVISIONS-1.json', 'a/REVISIONS-3.json']), /no gap/);
    for (const bad of ['REVISIONS.json', 'REVISIONS-0.json', 'REVISIONS-01.json', 'revisions-1.json', 'notes.json']) assert.match(revisionFilesProblem([bad]), /unexpected file/, bad);
    assert.equal(revisionFileNumber('x/REVISIONS-12.json'), 12);
    assert.equal(revisionsDir('star-library-v2'), 'docs/knowledge/releases/star-library-v2/revisions');
    // The build refuses a gap or a misnamed file and withholds the library.
    assert.match(effectivePacket(MAIN, RAW, { [`${MAIN.revisionsDir}/REVISIONS-2.json`]: file([]) }, reports).revisionProblem, /REVISIONS_MALFORMED/);
    assert.equal(effectivePacket(MAIN, RAW, { [`${MAIN.revisionsDir}/REVISIONS.json`]: file([]) }, reports).packet, '{}');
});

test('build: with a fixture r1, tu_vi has a new digest and stays withheld (AI_NO_DECISION); the ledger syncs and keeps the rejections as history', () => {
    const effective = effectivePacket(MAIN, RAW, { [`${MAIN.revisionsDir}/REVISIONS-1.json`]: file([revision()]) }, reports);
    assert.equal(effective.revisionProblem, null);
    const newDigest = JSON.parse(effective.packet).records.find((r) => r.starId === 'tu_vi').contentDigest;
    assert.notEqual(newDigest, RELEASED_DIGEST);
    // With the committed ledger, the approval of the committed r2 digest does not carry over to the fixture digest.
    const withApproval = syncAiLedger(MAIN, effective.packet, committed.aiLedger);
    const stale = deriveRelease(MAIN, { ...committed, packet: effective.packet, aiLedger: serialize(withApproval), revisions: { [`${MAIN.revisionsDir}/REVISIONS-1.json`]: file([revision()]) } }).evaluation;
    assert.deepEqual(stale.records.find((r) => r.starId === 'tu_vi').reasons, [REASONS.AI_DIGEST_MISMATCH]);
    assert.deepEqual(stale.eligibleStarIds, []);
    // Premise built in memory: the committed inputs with the approval removed (two rejections only).
    const unapproved = withoutApprovals(committed);
    const texts = { ...unapproved, packet: effective.packet, revisions: { [`${MAIN.revisionsDir}/REVISIONS-1.json`]: file([revision()]) } };
    // Before --sync-ledger: the ledger identity is stale.
    let tuVi = deriveRelease(MAIN, texts).evaluation.records.find((r) => r.starId === 'tu_vi');
    assert(tuVi.reasons.includes(REASONS.AI_LEDGER_ENTRY_STALE));
    // After --sync-ledger: identity moved, the rejected decision kept; no decision exists for the new digest.
    const synced = syncAiLedger(MAIN, effective.packet, unapproved.aiLedger);
    const entry = synced.entries.find((e) => e.starId === 'tu_vi');
    assert.equal(entry.contentDigest, newDigest);
    assert.equal(entry.editorialVersion, 'skv2-editorial-3+tu_vi.r1');
    const before = JSON.parse(unapproved.aiLedger).entries.find((e) => e.starId === 'tu_vi').aiVerification;
    assert.deepEqual(entry.aiVerification, before, 'the rejection stays as history');
    assert.equal(before.at(-1).decision, 'rejected');
    const { artifact, evaluation } = deriveRelease(MAIN, { ...texts, aiLedger: serialize(synced) });
    tuVi = evaluation.records.find((r) => r.starId === 'tu_vi');
    assert.deepEqual(tuVi.reasons, [REASONS.AI_NO_DECISION], 'the old rejection does not count for the new digest');
    assert.equal(tuVi.contentDigest, newDigest);
    assert.deepEqual(evaluation.eligibleStarIds, []);
    assert.deepEqual(artifact.stars.find((s) => s.starId === 'tu_vi'), { starId: 'tu_vi', publication: 'withheld' });
    assert.equal(artifact.derivedFrom.packetSha256, sha256Hex(effective.packet), 'packetSha256 hashes the effective packet (the committed one when no revision applies)');
    assert.match(artifact.derivedFrom.revisionsSha256, /^[a-f0-9]{64}$/);
    assert.notEqual(artifact.derivedFrom.revisionsSha256, deriveRelease(MAIN, committed).artifact.derivedFrom.revisionsSha256);
});

test('CLI (temporary copy): r1 makes the artifact and the ledger stale; --sync-ledger and --write fix them; a broken revision fails --check', (t) => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-record-revisions-'));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    const put = (rel, text) => { fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true }); fs.writeFileSync(path.join(tmp, rel), text); };
    for (const lib of Object.values(LIBRARIES)) for (const rel of Object.values(lib.paths)) if (fs.existsSync(path.join(REPO_ROOT, rel))) put(rel, fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'));
    for (const [rel, text] of Object.entries(reports)) put(rel, text);
    for (const rel of SUPPORTING_ADDITION_FILES) put(rel,fs.readFileSync(path.join(REPO_ROOT,rel),'utf8'));
    // Premise built in the copy: the committed approvals (tu_vi's of the r2 digest first) and their reports are removed there.
    assert.deepEqual(removeApprovalsIn(tmp, MAIN), RELEASED_STAR_IDS.map((id) => RELEASED_REPORTS[id]));
    const script = path.join(REPO_ROOT, 'backend/scripts/buildStarRelease.mjs');
    const run = (...args) => spawnSync(process.execPath, [script, ...args], { env: { ...process.env, STAR_RELEASE_ROOT: tmp }, encoding: 'utf8' });
    // Premise built in the copy: no committed revision is copied, so the raw packet applies; --sync-ledger resets the
    // ledger identity of tu_vi to the raw record (its decisions stay as history).
    assert.equal(fs.existsSync(path.join(tmp, MAIN.revisionsDir)), false);
    put(`${MAIN.revisionsDir}/REVISIONS-1.json`, file([]));
    assert.equal(run('--sync-ledger').status, 0);
    assert.equal(JSON.parse(fs.readFileSync(path.join(tmp, PATHS.aiLedger), 'utf8')).entries.find((e) => e.starId === 'tu_vi').contentDigest, TU_VI.contentDigest);
    assert.equal(run('--write').status, 0);
    assert.equal(run('--check').status, 0);
    put(`${MAIN.revisionsDir}/REVISIONS-1.json`, file([revision()]));
    let out = run('--check');
    assert.equal(out.status, 1);
    assert.match(out.stderr, /ai-release-ledger\.json is out of sync with the packet/);
    assert.match(out.stderr, /star-release\.v2\.json is stale \(derivedFrom changed: the packet; the per-record editorial revisions\)/);
    assert.equal(run('--sync-ledger').status, 0);
    assert.equal(run('--write').status, 0);
    out = run('--check');
    assert.equal(out.status, 0, out.stderr);
    assert.match(run().stdout, /tu_vi\s+WITHHELD\s+AI_NO_DECISION/);
    const ledger = JSON.parse(fs.readFileSync(path.join(tmp, PATHS.aiLedger), 'utf8'));
    assert.equal(ledger.entries.find((e) => e.starId === 'tu_vi').editorialVersion, 'skv2-editorial-3+tu_vi.r1');
    // A broken revision: --check and --write fail and name the reason.
    put(`${MAIN.revisionsDir}/REVISIONS-1.json`, file([revision({ patch: { attributes: {} } })]));
    out = run('--check');
    assert.equal(out.status, 1);
    assert.match(out.stderr, /per-record revisions refused, every record of star-library-v2 withheld: REVISION_PATCH_NOT_ALLOWED/);
    assert.equal(run('--write').status, 1);
});

test('OD-REV-CLAIMS-02 main claimsPatch: bounded updates and fail-closed validation', () => {
    const tl = packet.records.find((r) => r.starId === 'thien_luong');
    const tlR1 = JSON.parse(committed.revisions[`${MAIN.revisionsDir}/REVISIONS-3.json`]).revisions.find((r) => r.starId === 'thien_luong');
    const validR2 = {
        revisionId: 'thien_luong.r2', starId: 'thien_luong',
        base: { recordId: tl.recordId, contentDigest: '', sourceRevision: '', editorialVersion: 'skv2-editorial-3+thien_luong.r1' },
        editorialVersion: 'skv2-editorial-3+thien_luong.r1+thien_luong.r2',
        motivatedBy: { reportPath: `${MAIN.reviewsDir}/thien_luong-${tl.contentDigest.slice(0, 12)}.json`, reviewedDigest: tl.contentDigest, decision: 'rejected' },
        patch: {
            claimsPatch: {
                governsOtherVi: 'Bảng tra không ghi cung chủ nào cho Thiên Lương, chỉ ghi câu chủ về thọ.',
                themePolarities: { weighty_refined_bearing: 'favourable' },
                disputeNotes: { 'governs.palace': null },
                dropExternalDisputes: true,
                gaps: ['no IZQA (諸星問答…) excerpt in repo for 天梁']
            }
        },
        citationsUsed: ['W2:78-78', 'W2:332-332', 'W1_K:134-134'],
        rationale: [{ finding: 'TEST FIXTURE finding', change: 'TEST FIXTURE change' }],
        author: { kind: 'ai-agent', agent: 'claude-code', model: 'claude-opus-5-5', method: 'TEST FIXTURE: OD-REV-CLAIMS-02' }
    };
    const after1 = JSON.parse(applyRecordRevisions(RAW, [file([tlR1])], { reports, starIds: MAIN.starIds }).text).records.find((r) => r.starId === 'thien_luong');
    validR2.base = baseOf(after1);
    const runTl = (editPatch, extra = {}) => {
        const cloneR2 = JSON.parse(JSON.stringify(validR2));
        if (editPatch) editPatch(cloneR2);
        return applyRecordRevisions(RAW, [file([tlR1]), file([cloneR2])], { reports, starIds: MAIN.starIds, ...extra });
    };
    const ok = runTl();
    assert.equal(ok.reason, undefined, ok.detail);
    const updated = JSON.parse(ok.text).records.find((r) => r.starId === 'thien_luong');
    assert.equal(updated.publicContent.facts.governs.otherVi, 'Bảng tra không ghi cung chủ nào cho Thiên Lương, chỉ ghi câu chủ về thọ.');
    assert.equal(updated.publicContent.facts.themes.find((t) => t.key === 'weighty_refined_bearing').polarity, 'favourable');
    assert.equal(updated.disputedReadings.length, 1);
    assert.equal(updated.publicContent.facts.governs.disputed, true, 'committed-source dispute still flags governs');
    assert.equal(Object.hasOwn(updated.editorial.disputeNotes, 'governs.palace'), false);
    assert.deepEqual(updated.gaps, ['no IZQA (諸星問答…) excerpt in repo for 天梁']);
    // Fail-closed checks:
    assert.equal(runTl((r) => { r.patch.claimsPatch = { bogus: 1 }; }).reason, RR.REVISION_CLAIMS_NOT_ALLOWED);
    assert.equal(runTl((r) => { r.patch.claimsPatch = {}; }).reason, RR.REVISION_CLAIMS_NOT_ALLOWED);
    assert.equal(runTl((r) => { r.patch.claimsPatch.governsOtherVi = '<b>bad</b>'; }).reason, RR.REVISION_CLAIMS_INVALID);
    assert.equal(runTl((r) => { r.patch.claimsPatch.themePolarities = { weighty_refined_bearing: 'mixed' }; }).reason, RR.REVISION_CLAIMS_INVALID);
    assert.equal(runTl((r) => { r.patch.claimsPatch.dropExternalDisputes = false; }).reason, RR.REVISION_CLAIMS_INVALID);
    assert.equal(runTl((r) => { r.patch.claimsPatch.gaps = ['invented new gap']; }).reason, RR.REVISION_CLAIMS_INVALID);
    assert.equal(runTl((r) => { r.citationsUsed = ['W2:78-78']; }).reason, RR.REVISION_CITATION_UNKNOWN);
    // Ancestor rejection report without claimsPatch is refused:
    assert.equal(runTl((r) => { r.patch = { summaryVi: 'TEST FIXTURE: chỉ sửa văn bản.' }; }).reason, RR.REVISION_REPORT_MISMATCH);
});
