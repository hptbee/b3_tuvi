#!/usr/bin/env node
// Internal provisional profile report (PROVISIONAL_AI_BOARD; engineering evidence only).
//
// Runs evaluateProvisionalProfile (backend/src/knowledge/semantics/provisionalProfile.js, not wired) over the fixed
// 1152-chart engineering cohort, with every profile decision on and with each decision on alone, and writes
//   docs/engineering/semantic-engine/provisional-profile-report.json
// Per claim: default (unchanged runtime) fires vs provisional fires, gained / lost synthetic cohort tuple ids, totals.
// No birth field, chart payload, wording or source locator is stored: claim ids, decision ids, tuple ids and counts.
//
// Cross-checks (any failure makes --write refuse and --check fail):
//   - default side identical to the legacy runtime as recorded in shadow-parity-report.json (per claim fires,
//     647 charts with any claim, 770 claim hits) and the cohort hashes (input, applicability output f6ba17c8...)
//   - each decision alone equals its diagnostics-report.json reading (fires, gained and lost tuple lists, nothing
//     unresolved); #14 with both decisions equals the 14P-T losses (union of 14B-host and 14V) and 56 fires
//   - provisional fires equal the adjudication JSON firesAfter and the board record (#2 22->28, #9 92->74,
//     #12 88->45, #13 96->56, #14 114->56); every other claim unchanged
//   - profile entries are exactly the DECISIONS.json decisions with implementInProvisionalProfile=true
//
// Modes
//   (default)  print the summary; writes nothing
//   --write    write the report (only when every cross-check passes)
//   --check    exit 1 if the committed report is stale or any cross-check fails; writes nothing
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import claimsDoc from '../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import {
    DEFAULT_PROVISIONAL_PROFILE, PROVISIONAL_GATE, PROVISIONAL_STATUS, QUARANTINE_REASON, evaluateProvisionalProfile, withEnabledDecisions
} from '../src/knowledge/semantics/provisionalProfile.js';
import { fixedCoverageInputs, interpretationApplicabilityReport } from './interpretationApplicability.mjs';
import { adjudicationExpectations, castChart, tupleOf } from './semanticDiagnosticsReport.mjs';

export const REPORT_SCHEMA = 'provisional-profile-report/v1';
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const REPORT_PATH = 'docs/engineering/semantic-engine/provisional-profile-report.json';
export const DIAGNOSTICS_PATH = 'docs/engineering/semantic-engine/diagnostics-report.json';
export const SHADOW_PATH = 'docs/engineering/semantic-engine/shadow-parity-report.json';
export const DECISIONS_PATH = 'docs/engineering/quality/adjudication-board/DECISIONS.json';
/** Board record cohort impact, claim number -> [default fires, provisional fires] (DECISIONS.json cohortImpact). */
export const EXPECTED_FIRES = Object.freeze({ 1: [2, 0], 2: [22, 28], 9: [92, 74], 12: [88, 45], 13: [96, 56], 14: [114, 56] });
/** Diagnostics / adjudication reading that the claim's full set of provisional decisions corresponds to (null: quarantine). */
export const COMBINED_READING = Object.freeze({ 1: null, 2: 'I2-B', 9: '9B', 12: '12B-host', 13: '13B-host', 14: '14P-T' });

const CLAIMS = claimsDoc.claims;
const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const readJson = (root, rel) => JSON.parse(readFileSync(join(root, rel), 'utf8'));
const sameList = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

function emptyRow() {
    return { defaultFires: 0, provisionalFires: 0, unavailable: 0, failClosed: 0, quarantined: 0, wordingFlagged: 0, disclosureFlagged: 0, gained: [], lost: [] };
}

function tallyRecords(rows, records, tuple, anyOf) {
    let anyDefault = false;
    let anyProvisional = false;
    records.forEach((rec, c) => {
        const row = rows[c];
        if (rec.defaultEligible === null) row.unavailable++;
        if (rec.defaultEligible === true) { row.defaultFires++; anyDefault = true; }
        if (rec.provisionalEligible) { row.provisionalFires++; anyProvisional = true; }
        if (rec.reasons.includes('PROVISIONAL_UNRESOLVED_FAIL_CLOSED')) row.failClosed++;
        if (rec.reasons.includes(QUARANTINE_REASON)) row.quarantined++;
        if (rec.wordingStatus) row.wordingFlagged++;
        if (rec.disclosureStatus) row.disclosureFlagged++;
        if (rec.defaultEligible === false && rec.provisionalEligible) row.gained.push(tuple);
        if (rec.defaultEligible === true && !rec.provisionalEligible) row.lost.push(tuple);
    });
    if (anyOf) { if (anyDefault) anyOf.default++; if (anyProvisional) anyOf.provisional++; }
}

/** One deterministic pass over the cohort; returns { report, problems } as plain data (no I/O beyond reading inputs). */
export function computeProvisionalReport({ root = ROOT, inputs = fixedCoverageInputs() } = {}) {
    const problems = [];
    const profile = DEFAULT_PROVISIONAL_PROFILE;
    const entries = profile.entries.filter((e) => e.enabled);
    const singles = entries.map((e) => ({ entry: e, profile: withEnabledDecisions(profile, [e.decisionId]) }));
    const full = CLAIMS.map(emptyRow);
    const single = singles.map(() => CLAIMS.map(emptyRow));
    const any = { default: 0, provisional: 0 };

    for (const input of inputs) {
        const chart = castChart(input);
        const t = tupleOf(input);
        const res = evaluateProvisionalProfile(chart, { enabled: true });
        if (!res.ok || res.records.length !== CLAIMS.length) throw new Error(`provisional evaluation failed: ${res.errors.join('; ')}`);
        res.records.forEach((r, c) => { if (r.claimId !== CLAIMS[c].claimId) throw new Error('record order changed'); });
        tallyRecords(full, res.records, t, any);
        singles.forEach((s, k) => {
            const one = evaluateProvisionalProfile(chart, { enabled: true, profile: s.profile });
            if (!one.ok) throw new Error(`single-decision evaluation failed for ${s.entry.decisionId}`);
            tallyRecords(single[k], one.records, t, null);
        });
    }

    const nOf = (claimId) => CLAIMS.findIndex((c) => c.claimId === claimId) + 1;
    const diagnostics = readJson(root, DIAGNOSTICS_PATH);
    const shadow = readJson(root, SHADOW_PATH);
    const decisionsDoc = readJson(root, DECISIONS_PATH);
    const adjudication = adjudicationExpectations(root);
    const readingOf = (claimId, id) => diagnostics.claims.find((c) => c.claimId === claimId)?.readings.find((r) => r.id === id) ?? null;

    // Cohort identity.
    const applicability = interpretationApplicabilityReport();
    const cohort = {
        id: applicability.cohortId, charts: inputs.length, inputSha256: applicability.inputSha256,
        applicabilityOutputSha256: sha256(`${JSON.stringify(applicability, null, 2)}\n`)
    };
    if (cohort.inputSha256 !== diagnostics.cohort.inputSha256 || cohort.inputSha256 !== shadow.cohort.inputSha256) problems.push('cohort inputSha256 differs from the diagnostics / shadow reports');
    if (cohort.applicabilityOutputSha256 !== shadow.cohort.applicabilityOutputSha256) problems.push('applicability output sha256 differs from the shadow parity report');

    // Board record: profile entries are exactly the implementInProvisionalProfile decisions.
    const boardIds = decisionsDoc.decisions.filter((d) => d.implementInProvisionalProfile === true).map((d) => d.decisionId).sort();
    const profileIds = profile.entries.map((e) => e.decisionId).sort();
    if (decisionsDoc.status !== 'FINAL_AI_BOARD_V1') problems.push(`DECISIONS.json status ${decisionsDoc.status}`);
    if (!sameList(boardIds, profileIds)) problems.push(`profile decisions ${profileIds} differ from DECISIONS.json ${boardIds}`);
    for (const e of profile.entries) {
        const d = decisionsDoc.decisions.find((x) => x.decisionId === e.decisionId);
        if (!d) continue;
        if (d.verdict !== 'PROVISIONAL_B3_EDITORIAL') problems.push(`${e.decisionId}: verdict ${d.verdict}`);
        if (d.claims !== `#${nOf(e.claimId)}`) problems.push(`${e.decisionId}: claim ${d.claims} vs #${nOf(e.claimId)}`);
        const named = e.effect === 'QUARANTINES' ? String(d.reading).includes(QUARANTINE_REASON) : String(d.reading).startsWith(`${e.readingId}:`);
        if (!named) problems.push(`${e.decisionId}: reading ${e.readingId} not named by the board record`);
        if (e.confidence !== d.confidence || e.reversalConditions !== d.reversalConditions) problems.push(`${e.decisionId}: confidence / reversal differ from the board record`);
    }

    // Per claim (all decisions on).
    const claims = CLAIMS.map((claim, c) => {
        const n = c + 1;
        const row = full[c];
        const ids = entries.filter((e) => e.claimId === claim.claimId).map((e) => e.decisionId);
        const legacy = shadow.claims.find((x) => x.claimId === claim.claimId);
        if (!legacy || legacy.legacyEligible !== row.defaultFires) problems.push(`#${n}: default fires ${row.defaultFires} vs shadow legacy ${legacy?.legacyEligible}`);
        if (row.unavailable || row.failClosed) problems.push(`#${n}: ${row.unavailable} unavailable, ${row.failClosed} fail-closed`);
        const expected = EXPECTED_FIRES[n];
        let crossCheck = 'MATCH';
        if (expected && COMBINED_READING[n] === null) {
            // Quarantine: every baseline fire is lost, nothing is gained, every record carries the reason.
            const ok = row.defaultFires === expected[0] && row.provisionalFires === expected[1] && row.lost.length === row.defaultFires
                && !row.gained.length && row.quarantined === inputs.length;
            if (!ok) { crossCheck = 'MISMATCH'; problems.push(`#${n}: quarantine ${row.defaultFires}->${row.provisionalFires} vs ${expected.join('->')}`); }
        } else if (expected) {
            const reading = readingOf(claim.claimId, COMBINED_READING[n]);
            const adj = adjudication[claim.claimId]?.[COMBINED_READING[n]];
            const ok = row.defaultFires === expected[0] && row.provisionalFires === expected[1] && adj?.firesAfter === expected[1]
                && reading?.expected?.firesAfter === expected[1] && sameList(row.lost, reading?.lost ?? []) && sameList(row.gained, reading?.gained ?? []);
            if (!ok) { crossCheck = 'MISMATCH'; problems.push(`#${n}: ${row.defaultFires}->${row.provisionalFires} vs expected ${expected.join('->')} / ${COMBINED_READING[n]}`); }
        } else if (ids.length || row.provisionalFires !== row.defaultFires || row.gained.length || row.lost.length) {
            crossCheck = 'MISMATCH';
            problems.push(`#${n}: changed without a provisional decision`);
        }
        // #2: every gained chart (and only those) carries the wording flag; host-tail disclosure on every provisional fire.
        const wordingEntry = entries.some((e) => e.claimId === claim.claimId && e.wordingStatus);
        if (row.wordingFlagged !== (wordingEntry ? row.gained.length : 0)) problems.push(`#${n}: ${row.wordingFlagged} wording flags vs ${row.gained.length} gained`);
        const disclosureEntry = entries.some((e) => e.claimId === claim.claimId && e.disclosureStatus);
        if (row.disclosureFlagged !== (disclosureEntry ? row.provisionalFires : 0)) problems.push(`#${n}: ${row.disclosureFlagged} disclosure flags vs ${row.provisionalFires} fires`);
        return {
            claimId: claim.claimId, n, decisions: ids, defaultFires: row.defaultFires, provisionalFires: row.provisionalFires,
            gained: row.gained, lost: row.lost, quarantined: row.quarantined, wordingFlagged: row.wordingFlagged, disclosureFlagged: row.disclosureFlagged,
            reference: expected ? COMBINED_READING[n] ?? QUARANTINE_REASON : null, crossCheck
        };
    });

    // Each decision alone: equals its diagnostics reading; every other claim unchanged.
    const decisions = singles.map((s, k) => {
        const c = CLAIMS.findIndex((x) => x.claimId === s.entry.claimId);
        const row = single[k][c];
        const reading = readingOf(s.entry.claimId, s.entry.readingId);
        const adj = adjudication[s.entry.claimId]?.[s.entry.readingId];
        const others = single[k].every((r, j) => j === c || (r.provisionalFires === r.defaultFires && !r.gained.length && !r.lost.length));
        const ok = s.entry.effect === 'QUARANTINES'
            ? row.provisionalFires === 0 && row.lost.length === row.defaultFires && row.quarantined === inputs.length && others
            : reading !== null && reading.parity === 'MATCH' && reading.fires === row.provisionalFires && reading.unresolved.length === 0
                && sameList(reading.gained, row.gained) && sameList(reading.lost, row.lost) && adj?.firesAfter === row.provisionalFires && others;
        if (!ok) problems.push(`${s.entry.decisionId}: alone ${row.defaultFires}->${row.provisionalFires} does not equal diagnostics ${s.entry.readingId}`);
        return {
            decisionId: s.entry.decisionId, claimId: s.entry.claimId, n: c + 1, readingId: s.entry.readingId, kind: s.entry.kind, effect: s.entry.effect,
            confidence: s.entry.confidence, reversalConditions: s.entry.reversalConditions, wordingStatus: s.entry.wordingStatus, disclosureStatus: s.entry.disclosureStatus,
            defaultFires: row.defaultFires, provisionalFires: row.provisionalFires, gained: row.gained.length, lost: row.lost.length,
            otherClaimsUnchanged: others, reference: s.entry.readingId ?? QUARANTINE_REASON, crossCheck: ok ? 'MATCH' : 'MISMATCH'
        };
    });

    // #14 combined: union of the two single-decision losses = 14P-T losses (14P-T's own Liêm clause stays unevaluated).
    const c14 = CLAIMS.findIndex((x) => x.claimId === 'interp-quanshu-phu-the-thien-tuong-host');
    const pt = readingOf(CLAIMS[c14].claimId, '14P-T');
    const union = [...new Set(singles.flatMap((s, k) => (s.entry.claimId === CLAIMS[c14].claimId ? single[k][c14].lost : [])))];
    const order = new Map(inputs.map((input, i) => [tupleOf(input), i]));
    union.sort((a, b) => order.get(a) - order.get(b));
    const combinedOk = pt !== null && sameList(full[c14].lost, union) && sameList(full[c14].lost, pt.lost)
        && full[c14].provisionalFires === pt.fires + pt.unresolved.length && full[c14].provisionalFires === pt.expected.firesAfter;
    if (!combinedOk) problems.push('#14 combined does not equal the 14P-T losses / 56 fires');

    const sum = (key) => full.reduce((n, r) => n + (Array.isArray(r[key]) ? r[key].length : r[key]), 0);
    const totals = {
        claims: CLAIMS.length, charts: inputs.length,
        baseline: { chartsWithAnyClaim: any.default, claimHits: sum('defaultFires') },
        provisional: { chartsWithAnyClaim: any.provisional, claimHits: sum('provisionalFires') },
        gained: sum('gained'), lost: sum('lost'), quarantinedRecords: sum('quarantined'), wordingFlagged: sum('wordingFlagged'), disclosureFlagged: sum('disclosureFlagged')
    };
    if (totals.baseline.chartsWithAnyClaim !== shadow.totals.chartsWithAnyClaim || totals.baseline.claimHits !== shadow.totals.claimHits) {
        problems.push(`baseline totals ${totals.baseline.chartsWithAnyClaim}/${totals.baseline.claimHits} differ from the shadow parity baseline ${shadow.totals.chartsWithAnyClaim}/${shadow.totals.claimHits}`);
    }
    const expectedHits = Object.values(EXPECTED_FIRES).reduce((n, [before, after]) => n + after - before, totals.baseline.claimHits);
    if (totals.provisional.claimHits !== expectedHits) problems.push(`provisional claim hits ${totals.provisional.claimHits} vs ${expectedHits}`);

    const report = {
        schema: REPORT_SCHEMA,
        gate: PROVISIONAL_GATE,
        status: PROVISIONAL_STATUS,
        authority: profile.authority,
        note: 'Internal engineering evidence. Counts are on the fixed engineering cohort, not prevalence. "default" / "baseline" is the unchanged runtime eligibility; "provisional" applies the AI board provisional profile (FINAL_AI_BOARD_V1 record) inside the internal evaluation only. #1 is quarantined there (WORDING_QUARANTINED); #2 charts gained there carry wordingStatus NEEDS_UPDATE_NAMES_DIA_KHONG_DIA_KIEP; #12-#14 provisional fires carry disclosureStatus HOST_TAIL_EVALUATED_IN_PROFILE. Tuple ids are the synthetic cohort ids already used in diagnostics-report.json. Not an owner decision, Source Review score, expert verification, approval or release. No birth input, chart payload, wording or source locator is stored.',
        profile: {
            profileId: profile.profileId, version: profile.version, status: profile.status, decisionsRef: profile.decisionsRef,
            entries: profile.entries.map((e) => ({ decisionId: e.decisionId, claimId: e.claimId, readingId: e.readingId, kind: e.kind, effect: e.effect,
                confidence: e.confidence, wordingStatus: e.wordingStatus, disclosureStatus: e.disclosureStatus, enabled: e.enabled }))
        },
        cohort,
        claims,
        decisions,
        combined: [{
            claimId: CLAIMS[c14].claimId, n: c14 + 1, decisions: entries.filter((e) => e.claimId === CLAIMS[c14].claimId).map((e) => e.decisionId),
            reference: '14P-T', referenceFiresAfter: pt?.expected?.firesAfter ?? null, provisionalFires: full[c14].provisionalFires,
            lostEqualsUnionOfDecisions: sameList(full[c14].lost, union), note: '14P-T also carries the Liêm clause, which stays unevaluated (B3-ADJ-v1-008): its 15 Liêm co-host charts are UNRESOLVED there and fire here.',
            crossCheck: combinedOk ? 'MATCH' : 'MISMATCH'
        }],
        totals,
        crossChecks: { problems: problems.length, status: problems.length ? 'FAIL' : 'PASS' }
    };
    return { report, problems };
}

export const render = (doc) => `${JSON.stringify(doc, null, 2)}\n`;

function summary(report) {
    const lines = [];
    for (const c of report.claims) {
        const mark = c.decisions.length ? `  [${c.decisions.join(', ')}] vs ${c.reference} ${c.crossCheck}` : '';
        lines.push(`#${String(c.n).padStart(2)} default ${String(c.defaultFires).padStart(3)} -> provisional ${String(c.provisionalFires).padStart(3)}  +${c.gained.length} -${c.lost.length}${mark}`);
    }
    for (const d of report.decisions) lines.push(`${d.decisionId} alone (#${d.n} ${d.reference}, ${d.confidence}): ${d.defaultFires} -> ${d.provisionalFires} ${d.crossCheck}`);
    const t = report.totals;
    lines.push(`baseline: charts with any claim ${t.baseline.chartsWithAnyClaim}, claim hits ${t.baseline.claimHits}`);
    lines.push(`provisional: charts with any claim ${t.provisional.chartsWithAnyClaim}, claim hits ${t.provisional.claimHits}; gained ${t.gained}, lost ${t.lost}; wording flags ${t.wordingFlagged}, disclosure flags ${t.disclosureFlagged}`);
    lines.push(`cohort inputSha256 ${report.cohort.inputSha256}; applicability output sha256 ${report.cohort.applicabilityOutputSha256}`);
    return lines.join('\n');
}

function main(argv) {
    const write = argv.includes('--write');
    const check = argv.includes('--check');
    if (write && check) { console.error('Use either --write or --check, not both.'); return 2; }
    const { report, problems } = computeProvisionalReport();
    console.log(summary(report));
    if (problems.length) console.error(`cross-check problems:\n${problems.join('\n')}`);
    const text = render(report);
    if (write) {
        if (problems.length) { console.error('not written'); return 1; }
        writeFileSync(join(ROOT, REPORT_PATH), text);
        console.log(`wrote ${REPORT_PATH}`);
        return 0;
    }
    if (check) {
        const file = join(ROOT, REPORT_PATH);
        if (!existsSync(file)) problems.push(`${REPORT_PATH}: missing (run --write)`);
        else if (readFileSync(file, 'utf8').replace(/\r\n?/g, '\n') !== text) problems.push(`${REPORT_PATH}: stale (run --write)`);
        if (problems.length) { console.error(problems.join('\n')); return 1; }
        console.log('provisional profile report OK');
        return 0;
    }
    return problems.length ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    process.exitCode = main(process.argv.slice(2));
}
