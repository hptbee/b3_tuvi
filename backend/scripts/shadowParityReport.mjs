#!/usr/bin/env node
// Internal shadow parity report and differential witness fixtures (engineering evidence only).
//
// Runs the internal shadow evaluation (backend/src/knowledge/semantics/shadow.js, not wired) over the fixed
// 1152-chart engineering cohort and writes two deterministic, aggregate-only artifacts:
//   docs/engineering/semantic-engine/shadow-parity-report.json   per claim decisions, classification counts, fires, totals
//   backend/test/fixtures/shadowDifferentialFixtures.json        frozen witnesses (cohort indices) for the differential test
// Neither artifact holds a birth field, a chart, wording or a source locator: cohort fixture indices, the synthetic
// cohort tuple ids already used in diagnostics-report.json, claim ids, reason codes and counts only.
//
// Modes
//   (default)  print the summary; writes nothing
//   --write    write both artifacts
//   --check    exit 1 if either committed artifact is stale or any decision is not PARITY; writes nothing
//
// The fixture `expected` values are produced from the LEGACY output only (the unchanged pipeline gate); the semantic
// side is never consulted while choosing or recording a witness, so a later change to either evaluator is caught.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import claimsDoc from '../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import { interpretChart } from '../src/interpretation/pipeline.js';
import { adaptClaimCondition } from '../src/knowledge/semantics/claimConditionAdapter.js';
import { PARITY_BASES, SHADOW_CLASSIFICATIONS, SHADOW_GATE, runShadowEvaluation } from '../src/knowledge/semantics/shadow.js';
import { fixedCoverageInputs, interpretationApplicabilityReport } from './interpretationApplicability.mjs';
import { castChart, tupleOf } from './semanticDiagnosticsReport.mjs';

export const REPORT_SCHEMA = 'shadow-parity-report/v1';
export const FIXTURE_SCHEMA = 'shadow-differential-fixtures/v1';
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const REPORT_PATH = 'docs/engineering/semantic-engine/shadow-parity-report.json';
export const FIXTURE_PATH = 'backend/test/fixtures/shadowDifferentialFixtures.json';
export const POSITIVES = 2;
export const NEGATIVES = 2;

const CLAIMS = claimsDoc.claims;
const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const tally = (map, key) => { map[key] = (map[key] || 0) + 1; };
const sortedObject = (map) => Object.fromEntries(Object.entries(map).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));

/**
 * Legacy gate of one claim on one chart, read from the claim's host palace statement of the unchanged pipeline
 * (the same reading the shadow default evaluator uses, but done here independently of shadow.js).
 */
export function legacyGateOf(chart, claim, reading = interpretChart(chart)) {
    if (!reading?.ok) throw new Error('interpretation unavailable');
    const host = claim.relatedPalaces?.[0];
    const statement = reading.statements.find((s) => s.functionId === host && !s.thanOverlay);
    const gates = (statement?.claimApplicability || []).filter((g) => g.claimId === claim.claimId);
    if (gates.length !== 1) throw new Error(`legacy gate unavailable for ${claim.claimId}`);
    return { eligible: gates[0].eligible, reasons: [...gates[0].reasons] };
}

/** First leaf of the adapted tree (descending through and/or) as { target, starIds }, or null. */
function firstLeaf(node) {
    let n = node;
    while (n && (n.op === 'and' || n.op === 'or')) n = n.items[0];
    if (!n || typeof n.target !== 'string') return null;
    const starIds = n.starIds ?? (n.starId ? [n.starId] : []);
    return starIds.length ? { target: n.target, starIds } : null;
}

/**
 * Boundary rank of a NOT eligible chart, 0 = none. Two = the claim's first leaf is fully present on its host palace
 * (every star) and the claim still fails; one = only some of that leaf's stars are present. For the formula-bound
 * claim the leaf is the delegated formula: two = formula hit on the host with only the year stem failing,
 * one = year stem met with only the formula missing. Looks at the legacy gate and the chart; never at the semantic side.
 */
function boundaryRank(claim, adapted, chart, gate) {
    if (gate.eligible) return 0;
    if (adapted.status === 'FORMULA_BOUND') {
        const only = (code) => gate.reasons.length === 1 && gate.reasons[0] === code;
        return only('year_stem_not_met') ? 2 : only('formula_runtime_not_matched') ? 1 : 0;
    }
    const leaf = adapted.status === 'ADAPTED' ? firstLeaf(adapted.node) : null;
    if (!leaf) return 0;
    const palace = chart.palaces.find((p) => p.functionId === leaf.target);
    const present = new Set((palace?.stars || []).map((s) => s.starId));
    const have = leaf.starIds.filter((id) => present.has(id)).length;
    return have === leaf.starIds.length ? 2 : have > 0 ? 1 : 0;
}

/**
 * One deterministic pass over the cohort. Returns { report, fixtures } as plain data (no I/O).
 * Witness choice: lowest cohort indices; positives and negatives by LEGACY eligibility; one boundary negative per
 * claim = lowest index of the highest boundary rank, distinct from the chosen negatives, or null if none exists.
 */
export function computeShadowParity() {
    const inputs = fixedCoverageInputs();
    const applicability = interpretationApplicabilityReport();
    const adapted = CLAIMS.map((claim) => adaptClaimCondition(claim));
    const per = CLAIMS.map((claim, i) => ({
        claimId: claim.claimId, n: i + 1, adapterStatus: adapted[i].status, sourceProfile: claim.sourceProfile ?? null,
        decisions: 0, legacyEligible: 0, legacyNotEligible: 0, semanticMatch: 0, semanticNoMatch: 0, semanticUnresolved: 0,
        classifications: Object.fromEntries(SHADOW_CLASSIFICATIONS.map((c) => [c, 0])), parityBasis: Object.fromEntries(PARITY_BASES.map((b) => [b, 0])),
        reasonCodes: {}, legacyNotEligibleReasons: {}
    }));
    const witness = CLAIMS.map(() => ({ positive: [], negative: [], boundaryCandidates: [] }));
    const total = { decisions: 0, claimHits: 0, chartsWithAnyClaim: 0 };
    const classifications = Object.fromEntries(SHADOW_CLASSIFICATIONS.map((c) => [c, 0]));
    // PARITY split by basis: ADAPTED_PARITY is an independent semantic comparison; FORMULA_DELEGATED (#1) restates the
    // runtime's own formula + year-stem gate and is labelled separately everywhere.
    const parityBasis = Object.fromEntries(PARITY_BASES.map((b) => [b, 0]));

    inputs.forEach((input, index) => {
        const chart = castChart(input);
        const reading = interpretChart(chart);
        const shadow = runShadowEvaluation(chart, { enabled: true });
        if (!shadow.ok || shadow.records.length !== CLAIMS.length) throw new Error(`shadow evaluation failed at cohort index ${index}`);
        let any = false;
        CLAIMS.forEach((claim, c) => {
            const gate = legacyGateOf(chart, claim, reading);
            const rec = shadow.records[c];
            const row = per[c];
            if (rec.claimId !== claim.claimId) throw new Error('record order changed');
            row.decisions++; total.decisions++;
            row.classifications[rec.classification]++; classifications[rec.classification]++;
            if (rec.parityBasis) { row.parityBasis[rec.parityBasis]++; parityBasis[rec.parityBasis]++; }
            rec.reasonCodes.forEach((code) => tally(row.reasonCodes, code));
            if (rec.semanticStatus === 'MATCH') row.semanticMatch++;
            else if (rec.semanticStatus === 'NO_MATCH') row.semanticNoMatch++;
            else row.semanticUnresolved++;
            if (gate.eligible) { row.legacyEligible++; total.claimHits++; any = true; } else {
                row.legacyNotEligible++;
                tally(row.legacyNotEligibleReasons, gate.reasons.join('+'));
            }
            // Witnesses: legacy output only.
            const entry = { cohortIndex: index, tupleId: tupleOf(input), expected: {
                legacyEligible: gate.eligible, legacyReasons: gate.reasons, semanticStatus: gate.eligible ? 'MATCH' : 'NO_MATCH' } };
            const w = witness[c];
            if (gate.eligible && w.positive.length < POSITIVES) w.positive.push(entry);
            if (!gate.eligible && w.negative.length < NEGATIVES) w.negative.push(entry);
            if (!gate.eligible) {
                const rank = boundaryRank(claim, adapted[c], chart, gate);
                if (rank > 0) w.boundaryCandidates.push({ rank, entry });
            }
        });
        if (any) total.chartsWithAnyClaim++;
    });

    // Boundary: highest rank, lowest index, not one of the already chosen negatives.
    const fixtureClaims = {};
    CLAIMS.forEach((claim, c) => {
        const w = witness[c];
        const chosen = new Set(w.negative.map((e) => e.cohortIndex));
        const pool = w.boundaryCandidates.filter((b) => !chosen.has(b.entry.cohortIndex));
        const top = pool.reduce((m, b) => Math.max(m, b.rank), 0);
        const pick = pool.find((b) => b.rank === top);
        fixtureClaims[claim.claimId] = {
            n: c + 1, adapterStatus: adapted[c].status,
            positive: w.positive, negative: w.negative,
            boundaryNegative: pick ? { rank: pick.rank, ...pick.entry } : null
        };
    });

    const ruleOf = (r) => (r === 2 ? 'first leaf fully present (formula-bound: formula hit, year stem fails) and the claim still fails'
        : 'first leaf partly present (formula-bound: year stem met, formula missing)');
    const report = {
        schema: REPORT_SCHEMA,
        gate: SHADOW_GATE,
        label: 'EXPERIMENTAL_NOT_APPROVED',
        note: 'Internal engineering evidence. Aggregate counts on the fixed engineering cohort, not prevalence. Parity shows the semantic engine and the adapter reproduce the current runtime on this cohort; it says nothing about whether any claim is correct for its source. Not an owner decision, Source Review score, expert verification, approval or release. No birth input, chart payload, wording or source locator is stored.',
        cohort: { id: applicability.cohortId, charts: inputs.length, inputSha256: applicability.inputSha256,
            applicabilityOutputSha256: sha256(`${JSON.stringify(applicability, null, 2)}\n`) },
        totals: { claims: CLAIMS.length, charts: inputs.length, chartsWithAnyClaim: total.chartsWithAnyClaim, claimHits: total.claimHits,
            decisions: total.decisions, classifications },
        parityBasis,
        claims: per.map((row) => ({
            ...row,
            reasonCodes: sortedObject(row.reasonCodes),
            legacyNotEligibleReasons: sortedObject(row.legacyNotEligibleReasons),
            fires: row.legacyEligible
        }))
    };
    const fixtures = {
        schema: FIXTURE_SCHEMA,
        gate: SHADOW_GATE,
        label: 'EXPERIMENTAL_NOT_APPROVED',
        note: 'Frozen differential witnesses. cohortIndex indexes fixedCoverageInputs() (the fixed engineering cohort); tupleId is the synthetic cohort tuple id already used in diagnostics-report.json. "expected" was written from LEGACY output only (the unchanged pipeline gate) and is frozen: a later change to the legacy gate or to the semantic engine / adapter makes shadowDifferential.test.mjs fail. Selection: lowest cohort indices (2 positives and 2 negatives per claim); boundaryNegative = lowest index of the highest boundary rank that is not one of the negatives. No birth field, chart payload or wording is stored.',
        selection: { positivesPerClaim: POSITIVES, negativesPerClaim: NEGATIVES, boundaryRank: { 2: ruleOf(2), 1: ruleOf(1) } },
        cohort: { id: applicability.cohortId, charts: inputs.length, inputSha256: applicability.inputSha256 },
        claims: fixtureClaims
    };
    return { report, fixtures };
}

export const render = (doc) => `${JSON.stringify(doc, null, 2)}\n`;

function summary({ report, fixtures }) {
    const lines = [];
    for (const c of report.claims) {
        const cls = Object.entries(c.classifications).filter(([, n]) => n).map(([k, n]) => `${k} ${n}`).join(', ');
        const f = fixtures.claims[c.claimId];
        lines.push(`#${String(c.n).padStart(2)} ${c.adapterStatus.padEnd(13)} fires ${String(c.fires).padStart(3)}  ${cls}  witnesses +${f.positive.length} -${f.negative.length} boundary ${f.boundaryNegative ? `rank ${f.boundaryNegative.rank}` : 'none'}`);
    }
    const t = report.totals;
    lines.push(`claims ${t.claims}, charts ${t.charts} (with any claim ${t.chartsWithAnyClaim}), claim hits ${t.claimHits}, decisions ${t.decisions}`);
    lines.push(`classifications ${JSON.stringify(t.classifications)}`);
    lines.push(`parity basis ${JSON.stringify(report.parityBasis)} (FORMULA_DELEGATED restates the runtime formula gate)`);
    lines.push(`cohort inputSha256 ${report.cohort.inputSha256}; applicability output sha256 ${report.cohort.applicabilityOutputSha256}`);
    return lines.join('\n');
}

const readNormalized = (file) => readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');

function main(argv) {
    const write = argv.includes('--write');
    const check = argv.includes('--check');
    if (write && check) { console.error('Use either --write or --check, not both.'); return 2; }
    const result = computeShadowParity();
    console.log(summary(result));
    const nonParity = Object.entries(result.report.totals.classifications).filter(([k, n]) => k !== 'PARITY' && n > 0);
    const outputs = [[REPORT_PATH, render(result.report)], [FIXTURE_PATH, render(result.fixtures)]];
    if (write) {
        for (const [path, text] of outputs) { writeFileSync(join(ROOT, path), text); console.log(`wrote ${path}`); }
        return nonParity.length ? 1 : 0;
    }
    if (check) {
        const problems = [];
        for (const [path, text] of outputs) {
            const file = join(ROOT, path);
            if (!existsSync(file)) problems.push(`${path}: missing (run --write)`);
            else if (readNormalized(file) !== text) problems.push(`${path}: stale (run --write)`);
        }
        if (nonParity.length) problems.push(`non-PARITY decisions: ${JSON.stringify(Object.fromEntries(nonParity))}`);
        if (problems.length) { console.error(problems.join('\n')); return 1; }
        console.log('shadow parity report OK');
        return 0;
    }
    return nonParity.length ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    process.exitCode = main(process.argv.slice(2));
}
