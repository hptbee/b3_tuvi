#!/usr/bin/env node
// Internal domain candidate report (PROVISIONAL_INTERNAL_CANDIDATE; engineering evidence only).
//
// Runs evaluateDomainCandidates (backend/src/knowledge/semantics/candidateProfile.js, not wired) over the fixed
// 1152-chart engineering cohort of interpretationApplicability.mjs with EVERY entry evaluated as if enabled, and writes
//   docs/engineering/semantic-engine/domain-candidates-report.json
// Per entry: positives (condition met: MATCH + EXCLUDED + UNRESOLVED-by-exclusion), exclusionHits (EXCLUDED), unresolved, net (MATCH = positives - exclusionHits - unresolved), overlapWithEligible (MATCH
// charts that already have a default-eligible claim) and gain (MATCH charts with none). Also the default totals of the
// unchanged runtime (must stay 647 charts / 770 hits, applicability output sha256 f6ba17c8...) to show default
// eligibility is untouched. No birth field, chart payload, wording or locator is stored.
//
// Cross-checks (any failure makes --write refuse and --check fail):
//   - default totals equal 647 charts / 770 hits and the shadow-parity cohort hashes
//   - each committed entry's cohortDelta equals the computed one
//   - committed entries are all enabled false
//
// Modes
//   (default)  print the summary; writes nothing
//   --write    write the report (only when every cross-check passes)
//   --check    exit 1 if the committed report is stale or any cross-check fails; writes nothing
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    CANDIDATE_GATE, CANDIDATE_STATUS, DEFAULT_CANDIDATE_PROFILE, evaluateDomainCandidates, withEnabledEntries
} from '../src/knowledge/semantics/candidateProfile.js';
import { evaluateSemanticCondition, factsForChart } from '../src/knowledge/semantics/condition.js';
import { fixedCoverageInputs, interpretationApplicabilityReport } from './interpretationApplicability.mjs';
import { castChart } from './semanticDiagnosticsReport.mjs';

export const REPORT_SCHEMA = 'domain-candidates-report/v1';
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const REPORT_PATH = 'docs/engineering/semantic-engine/domain-candidates-report.json';
export const SHADOW_PATH = 'docs/engineering/semantic-engine/shadow-parity-report.json';
export const EXPECTED_DEFAULT = Object.freeze({ chartsWithAnyClaim: 647, claimHits: 770 });
const EXPECTED_SHA_PREFIX = 'f6ba17c8';

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const readJson = (root, rel) => JSON.parse(readFileSync(join(root, rel), 'utf8'));
const DELTA_KEYS = ['positives', 'exclusionHits', 'unresolved', 'net', 'overlapWithEligible', 'gain', 'intensifierHits'];

/** One deterministic pass over the cohort; returns { report, problems } as plain data. */
export function computeCandidateReport({ root = ROOT, inputs = fixedCoverageInputs(), profile = DEFAULT_CANDIDATE_PROFILE } = {}) {
    const problems = [];
    const applicability = interpretationApplicabilityReport();
    const shadow = readJson(root, SHADOW_PATH);
    const asEnabled = withEnabledEntries(profile, profile.entries.map((e) => e.entryId));
    const rows = profile.entries.map(() => ({ positives: 0, exclusionHits: 0, unresolved: 0, net: 0, overlapWithEligible: 0, gain: 0, intensifierHits: 0 }));
    const union = { net: 0, gain: 0 };
    const extra = profile.entries.map(() => ({ intensifierOnNet: 0 }));

    if (rows.length) {
        inputs.forEach((input, c) => {
            const eligible = applicability.chartMatches[c].eligibleClaimIds.length > 0;
            if (JSON.stringify(applicability.chartMatches[c].input) !== JSON.stringify(input)) throw new Error('cohort order changed');
            const chart = castChart(input);
            const facts = factsForChart(chart);
            const res = evaluateDomainCandidates(chart, { enabled: true, profile: asEnabled });
            if (!res.ok || res.entries.length !== rows.length) throw new Error(`candidate evaluation failed: ${res.errors.join('; ')}`);
            let anyMatch = false;
            res.entries.forEach((r, k) => {
                const row = rows[k];
                if (r.entryId !== profile.entries[k].entryId) throw new Error('entry order changed');
                if (r.reasons.includes('CONDITION_MET')) row.positives++;
                // intensifierHits: positives (condition met) where the optional intensifier tree matches; intensifierOnNet: the MATCH subset (reason code).
                if (r.reasons.includes('CONDITION_MET') && asEnabled.entries[k].intensifier !== null && evaluateSemanticCondition(asEnabled.entries[k].intensifier, facts).status === 'MATCH') row.intensifierHits++;
                if (r.result === 'MATCH' && r.reasons.includes('INTENSIFIER_PRESENT')) extra[k].intensifierOnNet++;
                if (r.result === 'MATCH') anyMatch = true;
                if (r.result === 'EXCLUDED') row.exclusionHits++;
                if (r.result === 'UNRESOLVED') row.unresolved++;
                if (r.result === 'MATCH') { row.net++; if (eligible) row.overlapWithEligible++; else row.gain++; }
            });
            if (anyMatch) { union.net++; if (!eligible) union.gain++; }
        });
    }

    profile.entries.forEach((e, k) => {
        for (const key of DELTA_KEYS) {
            if (e.cohortDelta[key] !== rows[k][key]) problems.push(`${e.entryId}: committed cohortDelta.${key} ${e.cohortDelta[key]} vs computed ${rows[k][key]}`);
        }
        if (e.enabled !== false) problems.push(`${e.entryId}: committed entry is enabled`);
    });

    const cohort = {
        id: applicability.cohortId, charts: inputs.length, inputSha256: applicability.inputSha256,
        applicabilityOutputSha256: sha256(`${JSON.stringify(applicability, null, 2)}\n`)
    };
    if (cohort.inputSha256 !== shadow.cohort.inputSha256) problems.push('cohort inputSha256 differs from the shadow parity report');
    if (cohort.applicabilityOutputSha256 !== shadow.cohort.applicabilityOutputSha256 || !cohort.applicabilityOutputSha256.startsWith(EXPECTED_SHA_PREFIX)) {
        problems.push('applicability output sha256 differs from the shadow parity report');
    }
    const defaults = { chartsWithAnyClaim: applicability.summary.chartsWithAnyClaim, claimHits: applicability.summary.claimHits };
    if (defaults.chartsWithAnyClaim !== EXPECTED_DEFAULT.chartsWithAnyClaim || defaults.claimHits !== EXPECTED_DEFAULT.claimHits) {
        problems.push(`default totals ${defaults.chartsWithAnyClaim}/${defaults.claimHits} differ from ${EXPECTED_DEFAULT.chartsWithAnyClaim}/${EXPECTED_DEFAULT.claimHits}`);
    }

    const report = {
        schema: REPORT_SCHEMA,
        gate: CANDIDATE_GATE,
        status: CANDIDATE_STATUS,
        authority: profile.authority,
        note: 'Internal engineering evidence. Counts are on the fixed engineering cohort, not prevalence. Every entry is evaluated as if enabled; committed entries stay enabled false. positives = condition met (MATCH + EXCLUDED + UNRESOLVED by exclusion); net = MATCH = positives - exclusionHits - unresolved; intensifierHits = positives where the optional intensifier matches and intensifierOnNet its MATCH subset (reason code INTENSIFIER_PRESENT only; it never changes the result); union = charts with at least one MATCH; gain = MATCH on charts with no default-eligible claim. defaultTotals are the unchanged runtime. Not a source approval, expert verification, owner decision or release. No birth input, chart payload, wording or locator is stored.',
        profile: { profileId: profile.profileId, version: profile.version, status: profile.status, researchRef: profile.researchRef },
        cohort,
        defaultTotals: defaults,
        union: { ...union, hypotheticalCoverage: defaults.chartsWithAnyClaim + union.gain },
        entries: profile.entries.map((e, k) => ({ entryId: e.entryId, candidateId: e.candidateId, palace: e.palace, enabled: e.enabled, cohortDelta: rows[k], intensifierOnNet: extra[k].intensifierOnNet })),
        crossChecks: { problems: problems.length, status: problems.length ? 'FAIL' : 'PASS' }
    };
    return { report, problems };
}

export const render = (doc) => `${JSON.stringify(doc, null, 2)}\n`;

function summary(report) {
    const lines = report.entries.map((e) => `${e.entryId} ${e.candidateId} ${e.palace}: ${DELTA_KEYS.map((k) => `${k} ${e.cohortDelta[k]}`).join(', ')}`);
    lines.push(`entries: ${report.entries.length}; union net ${report.union.net}, gain ${report.union.gain}, hypothetical coverage ${report.union.hypotheticalCoverage}`);
    lines.push(`default: charts with any claim ${report.defaultTotals.chartsWithAnyClaim}, claim hits ${report.defaultTotals.claimHits}`);
    lines.push(`cohort inputSha256 ${report.cohort.inputSha256}; applicability output sha256 ${report.cohort.applicabilityOutputSha256}`);
    return lines.join('\n');
}

function main(argv) {
    const write = argv.includes('--write');
    const check = argv.includes('--check');
    if (write && check) { console.error('Use either --write or --check, not both.'); return 2; }
    const { report, problems } = computeCandidateReport();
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
        console.log('domain candidate report OK');
        return 0;
    }
    return problems.length ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    process.exitCode = main(process.argv.slice(2));
}
