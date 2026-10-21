#!/usr/bin/env node
// Internal semantic diagnostics report (EXPERIMENTAL_NOT_APPROVED).
//
// Runs every scenario reading (backend/src/knowledge/semantics/scenarios/*.json) over the fixed
// 1152-chart engineering cohort with runClaimDiagnostics, and compares each reading's fires count
// with the firesAfter recorded in the adjudication JSON (an independent oracle computed earlier by
// separate scripts). Nothing is decided, approved or released; no runtime file is changed.
//
// Modes
//   (default)  print the per claim x reading table; writes nothing
//   --write    write docs/engineering/semantic-engine/diagnostics-report.json
//   --check    exit 1 if the committed report is stale, any parity is MISMATCH, or a brightness-gated reading
//              misses its exact firesAfter under the SYNTHETIC in-memory approval (syntheticApprovalProfiles);
//              writes nothing
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { loadBrightnessProfiles, profileContentSha256 } from '../src/knowledge/semantics/brightnessProfiles.js';
import { DIAGNOSTICS_GATE, DIAGNOSTIC_LABEL, loadScenarios, runClaimDiagnostics } from '../src/knowledge/semantics/diagnostics.js';
import { fixedCoverageInputs } from './interpretationApplicability.mjs';

export const REPORT_SCHEMA = 'semantic-diagnostics-report/v1';
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const REPORT_PATH = 'docs/engineering/semantic-engine/diagnostics-report.json';
export const ADJUDICATION_FILES = Object.freeze({
    A: 'docs/engineering/quality/adjudication/claims_01_02_07.json',
    B: 'docs/engineering/quality/adjudication/claims_09_12_13_14.json'
});
const COHORT_ID = 'solar-1984-1995-monthly15-hours0-6-12-18-sex-v1';
const APPLICABILITIES = ['APPLIES', 'NOT_APPLICABLE', 'EXCLUDED', 'UNRESOLVED'];
const COMPARISONS = ['SAME', 'GAINED', 'LOST', 'UNRESOLVED'];

const pad2 = (n) => String(n).padStart(2, '0');
export const tupleOf = ({ year, month, day, hour, gender }) => `${year}-${pad2(month)}-${pad2(day)} h${hour} g${gender}`;
export function parseTuple(text) {
    const m = /^(\d{4})-(\d{2})-(\d{2}) h(\d{1,2}) g(-?1)$/.exec(text);
    if (!m) throw new Error(`bad tuple ${text}`);
    return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]), hour: Number(m[4]), gender: Number(m[5]) };
}

/** Same chart cast as backend/scripts/interpretationApplicability.mjs. */
export function castChart({ year, month, day, hour, gender }) {
    const l = solarToLunar(day, month, year);
    return normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(hour), gender, l.isLeapMonth) });
}

/** Expected values per claim and reading, read from the adjudication JSON (never from the scenario files). */
export function adjudicationExpectations(root = ROOT) {
    const a = JSON.parse(readFileSync(join(root, ADJUDICATION_FILES.A), 'utf8'));
    const b = JSON.parse(readFileSync(join(root, ADJUDICATION_FILES.B), 'utf8'));
    const out = {};
    for (const c of a.claims) {
        out[c.claimId] = Object.fromEntries(c.interpretations.map((i) => [i.id, {
            firesBefore: i.cohort.firesBefore, firesAfter: i.cohort.firesAfter, noteFires: null,
            gained: i.cohort.gained.length, lost: i.cohort.lost.length, expressible: null
        }]));
    }
    for (const c of Object.values(b.claims)) {
        out[c.claimId] = Object.fromEntries(Object.entries(c.interpretations).map(([id, i]) => [id, {
            firesBefore: i.firesBefore, firesAfter: i.firesAfter, noteFires: i.alternativeCaseNoteFires ?? null,
            gained: 0, lost: i.removed, expressible: i.expressibleInCurrentGrammar
        }]));
    }
    return out;
}

export const SYNTHETIC_LABEL = 'SYNTHETIC_IN_MEMORY_APPROVAL_NOT_A_DECISION';

/**
 * In-memory copy of `profiles` in which each named profile carries a structurally valid approval (pinned to its
 * version and content hash, two fixture reviewers, covering all of its inference ids unless `covers` is given).
 * TEST AND CHECK FIXTURE ONLY: it is not a decision, names no real reviewer and is never written to disk. It exists
 * so exact counts can be checked for readings that are honestly UNRESOLVED on the real (unapproved) profile.
 */
export function syntheticApprovalProfiles(profiles, profileIds, { covers } = {}) {
    const copy = structuredClone(profiles);
    for (const id of profileIds) {
        const p = copy[id];
        if (!p) throw new Error(`unknown brightness profile ${id}`);
        p.approval = { status: 'approved', ref: SYNTHETIC_LABEL, decisionRef: 'Q-BR-04', reviewers: ['synthetic-fixture-a', 'synthetic-fixture-b'],
            version: p.version, contentSha256: profileContentSha256(p), covers: covers ?? (p.inferences ?? []).map((x) => x.id) };
    }
    return copy;
}

export function parityOf(row, expected) {
    if (!row.representable) return 'NOT_REPRESENTABLE';
    if (!expected) return 'NO_EXPECTATION';
    const u = row.counts.UNRESOLVED;
    if (u === 0) {
        const ok = row.fires === expected.firesAfter && (expected.noteFires === null || row.noteFires === expected.noteFires);
        return ok ? 'MATCH' : 'MISMATCH';
    }
    return row.fires <= expected.firesAfter && expected.firesAfter <= row.fires + u ? 'BOUNDED_UNRESOLVED' : 'MISMATCH';
}

/**
 * Run all scenarios over the cohort. Deterministic: no timestamps, inputs in cohort order.
 * `profiles` and `scenarios` default to the committed files.
 */
export function buildDiagnosticsReport({ scenarios = loadScenarios(), profiles = loadBrightnessProfiles(), inputs = fixedCoverageInputs(), root = ROOT } = {}) {
    const expected = adjudicationExpectations(root);
    const claimIds = Object.keys(scenarios).sort((x, y) => scenarios[x].n - scenarios[y].n);
    const rows = {};
    for (const id of claimIds) {
        rows[id] = { baselineFires: 0, baselineUnavailable: 0, readings: new Map() };
        const doc = scenarios[id];
        for (const r of [...doc.readings, ...doc.unrepresentableReadings]) {
            rows[id].readings.set(r.id, {
                id: r.id, representable: r.representable, brightnessProfile: r.brightnessProfile ?? null,
                ...(r.representable ? {} : { unsupportedOperand: r.unsupportedOperand }),
                counts: Object.fromEntries(APPLICABILITIES.map((k) => [k, 0])),
                comparison: Object.fromEntries(COMPARISONS.map((k) => [k, 0])),
                fires: 0, noteFires: 0, gained: [], lost: [], unresolved: []
            });
        }
    }
    for (const input of inputs) {
        const chart = castChart(input);
        const t = tupleOf(input);
        for (const id of claimIds) {
            const res = runClaimDiagnostics(id, chart, { enabled: true, scenarios, profiles });
            if (!res.ok) throw new Error(`diagnostics failed for ${id}: ${res.errors.join('; ')}`);
            if (res.baseline === null) rows[id].baselineUnavailable++;
            else if (res.baseline.eligible) rows[id].baselineFires++;
            for (const rec of res.records) {
                const row = rows[id].readings.get(rec.readingId);
                row.counts[rec.hypotheticalApplicability]++;
                row.comparison[rec.comparison]++;
                if (rec.hypotheticalApplicability === 'APPLIES') row.fires++;
                if (rec.alternativeNotes.length) row.noteFires++;
                if (rec.comparison === 'GAINED') row.gained.push(t);
                if (rec.comparison === 'LOST') row.lost.push(t);
                if (rec.comparison === 'UNRESOLVED' && rec.representable) row.unresolved.push(t);
            }
        }
    }
    // Second pass, brightness-gated readings only, with the SYNTHETIC in-memory approval (never written as an approval).
    // A BOUNDED_UNRESOLVED range can hold two readings at once (14L and 14T both lie in [96, 114]); this pins each one.
    const gated = claimIds.filter((id) => scenarios[id].readings.some((r) => r.brightnessProfile));
    const synthetic = {};
    if (gated.length) {
        const ids = [...new Set(gated.flatMap((id) => scenarios[id].readings.map((r) => r.brightnessProfile).filter(Boolean)))].sort();
        const synthProfiles = syntheticApprovalProfiles(profiles, ids);
        for (const id of gated) synthetic[id] = new Map(scenarios[id].readings.filter((r) => r.brightnessProfile).map((r) => [r.id, { fires: 0, unresolved: 0 }]));
        for (const input of inputs) {
            const chart = castChart(input);
            for (const id of gated) {
                const res = runClaimDiagnostics(id, chart, { enabled: true, scenarios, profiles: synthProfiles });
                for (const rec of res.records) {
                    const s = synthetic[id].get(rec.readingId);
                    if (!s) continue;
                    if (rec.hypotheticalApplicability === 'APPLIES') s.fires++;
                    if (rec.hypotheticalApplicability === 'UNRESOLVED') s.unresolved++;
                }
            }
        }
    }
    const claims = claimIds.map((id) => {
        const doc = scenarios[id];
        const readings = [...rows[id].readings.values()].map((row) => {
            const exp = expected[id]?.[row.id] ?? null;
            const out = {
                ...row,
                expected: exp ? { firesBefore: exp.firesBefore, firesAfter: exp.firesAfter, noteFires: exp.noteFires, gained: exp.gained, lost: exp.lost } : null
            };
            if (!row.representable) { delete out.gained; delete out.lost; delete out.unresolved; }
            out.parity = parityOf(row, exp);
            const s = synthetic[id]?.get(row.id);
            if (s) {
                out.syntheticApprovalCheck = {
                    label: SYNTHETIC_LABEL, profileId: row.brightnessProfile, fires: s.fires, unresolved: s.unresolved,
                    parity: exp && s.unresolved === 0 && s.fires === exp.firesAfter ? 'MATCH' : 'MISMATCH'
                };
            }
            return out;
        });
        return {
            claimId: id, n: doc.n, palace: doc.palace, composition: doc.composition, baselineReadingId: doc.baselineReadingId,
            baselineFires: rows[id].baselineFires, baselineUnavailable: rows[id].baselineUnavailable, readings
        };
    });
    const all = claims.flatMap((c) => c.readings);
    const parity = Object.fromEntries(['MATCH', 'BOUNDED_UNRESOLVED', 'MISMATCH', 'NOT_REPRESENTABLE', 'NO_EXPECTATION']
        .map((p) => [p, all.filter((r) => r.parity === p).length]));
    const checks = all.filter((r) => r.syntheticApprovalCheck);
    const syntheticApprovalCheck = { label: SYNTHETIC_LABEL, readings: checks.length,
        MATCH: checks.filter((r) => r.syntheticApprovalCheck.parity === 'MATCH').length,
        MISMATCH: checks.filter((r) => r.syntheticApprovalCheck.parity === 'MISMATCH').length };
    return {
        schema: REPORT_SCHEMA,
        label: DIAGNOSTIC_LABEL,
        gate: DIAGNOSTICS_GATE,
        note: 'Internal engineering diagnostics. Counts are on the fixed engineering cohort, not prevalence. No reading is an owner decision, approval, Source Review score or release; every scenario qualifier is inactive and no brightness profile is approved. "fires" counts hypotheticalApplicability APPLIES; "expected" is copied from the adjudication JSON. "syntheticApprovalCheck" re-runs brightness-gated readings against an in-memory copy of the profile with a fixture approval (SYNTHETIC_IN_MEMORY_APPROVAL_NOT_A_DECISION) only to pin exact counts; it is not an approval and is never written to a profile.',
        cohort: { id: COHORT_ID, charts: inputs.length, inputSha256: createHash('sha256').update(JSON.stringify(inputs)).digest('hex') },
        summary: { claims: claims.length, readings: all.length, representable: all.filter((r) => r.representable).length, parity, syntheticApprovalCheck },
        claims
    };
}

export const renderReport = (doc) => `${JSON.stringify(doc, null, 2)}\n`;

function table(doc) {
    const lines = [];
    for (const c of doc.claims) {
        lines.push(`#${c.n} ${c.claimId} (${c.composition}; baseline ${c.baselineReadingId} runtime fires ${c.baselineFires})`);
        for (const r of c.readings) {
            const exp = r.expected ? `${r.expected.firesBefore}->${r.expected.firesAfter}` : '-';
            const note = r.expected?.noteFires !== null && r.expected?.noteFires !== undefined ? ` note ${r.noteFires}/${r.expected.noteFires}` : '';
            const s = r.syntheticApprovalCheck ? `  [synthetic approval: fires ${r.syntheticApprovalCheck.fires} ?${r.syntheticApprovalCheck.unresolved} ${r.syntheticApprovalCheck.parity}]` : '';
            lines.push(`  ${r.id.padEnd(16)} fires ${String(r.fires).padStart(4)}  +${r.comparison.GAINED} -${r.comparison.LOST} ?${r.comparison.UNRESOLVED}  expected ${exp}${note}  ${r.parity}${s}`);
        }
    }
    const p = doc.summary.parity;
    const sc = doc.summary.syntheticApprovalCheck;
    lines.push(`readings ${doc.summary.readings} (representable ${doc.summary.representable}); MATCH ${p.MATCH}, BOUNDED_UNRESOLVED ${p.BOUNDED_UNRESOLVED}, MISMATCH ${p.MISMATCH}, NOT_REPRESENTABLE ${p.NOT_REPRESENTABLE}, NO_EXPECTATION ${p.NO_EXPECTATION}`);
    lines.push(`${sc.label}: ${sc.readings} brightness-gated readings, MATCH ${sc.MATCH}, MISMATCH ${sc.MISMATCH}`);
    return lines.join('\n');
}

function main(argv) {
    const write = argv.includes('--write');
    const check = argv.includes('--check');
    if (write && check) { console.error('Use either --write or --check, not both.'); return 2; }
    const doc = buildDiagnosticsReport();
    const text = renderReport(doc);
    const bad = doc.summary.parity.MISMATCH + doc.summary.parity.NO_EXPECTATION + doc.summary.syntheticApprovalCheck.MISMATCH;
    console.log(table(doc));
    if (write) {
        writeFileSync(join(ROOT, REPORT_PATH), text);
        console.log(`wrote ${REPORT_PATH}`);
        return bad ? 1 : 0;
    }
    if (check) {
        const file = join(ROOT, REPORT_PATH);
        const problems = [];
        if (!existsSync(file)) problems.push(`${REPORT_PATH}: missing (run --write)`);
        else if (readFileSync(file, 'utf8').replace(/\r\n?/g, '\n') !== text) problems.push(`${REPORT_PATH}: stale (run --write)`);
        if (bad) problems.push(`${bad} reading(s) with parity MISMATCH or NO_EXPECTATION (including the synthetic-approval check)`);
        if (problems.length) { console.error(problems.join('\n')); return 1; }
        console.log('semantic diagnostics report OK');
        return 0;
    }
    return bad ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    process.exitCode = main(process.argv.slice(2));
}
