#!/usr/bin/env node
// Internal contextual resolver report (engineering evidence only; not a release, approval or prevalence figure).
//
// Runs resolveContextualInterpretation (backend/src/knowledge/semantics/contextualResolver.js, not wired) over the fixed
// 1,152-chart engineering cohort of interpretationApplicability.mjs with every profile entry evaluated as if enabled,
// and writes docs/engineering/semantic-engine/contextual-report.json:
//   candidates        per candidate (contextual entries, the 14 claims, the domain candidates): MATCH, NO_MATCH,
//                     EXCLUDED, UNRESOLVED counts and the unresolved-requirement codes
//   conflicts, duplicates, defaultTotals (must stay 647 charts / 770 hits, applicability sha256 f6ba17c8...)
//   pilot             the contextual pilot, kept apart from everything above:
//     profile           identity, entry count, the committed file's LF sha256 and the specs sha it was generated from
//     knowledgeCoverage KNOWLEDGE coverage of the 14 x 12 star x palace grid by PILOT_READY entries (COVERAGE_MATRIX
//                       status); this is not code or test coverage
//     cohort            contextual-only cohort figures: totals, UNRESOLVED share and reasons, charts with any
//                       contextual MATCH, top matches, conflicts per group / pair, duplicates
//     lint              lintContextualProfile on the committed profile with the research qualifier catalog, the editorial and the
//                       cohort conflicts: counts by detector and severity, and the MISSING_QUALIFIER classification
// No birth field, chart payload, wording or locator is stored.
//
// Cross-checks (any failure makes --write refuse and --check fail):
//   - default totals 647 / 770, cohort hashes equal to the shadow-parity report, sha prefix f6ba17c8
//   - every claim's MATCH / NO_MATCH / UNRESOLVED equals the applicability report's positive / negative / unresolved
//   - every domain candidate's MATCH / EXCLUDED / UNRESOLVED equals its committed cohortDelta net / exclusionHits / unresolved
//   - every committed profile entry is disabled, and every candidate is WITHHELD on every chart
//   - the committed contextual profile equals the generator output (buildContextualProfile.mjs); the linter
//     reports no BLOCKER (profile or editorial text) and no unclassified MISSING_QUALIFIER; the editorial covers every entry
//
// Modes: (default) print the summary; --write write the report (only when every cross-check passes); --check exit 1
// if the committed report is stale or a cross-check fails.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONTEXTUAL_GATE, CONTEXTUAL_RESOLVER_VERSION, CONTEXTUAL_SOURCES, resolveContextualInterpretation } from '../src/knowledge/semantics/contextualResolver.js';
import { lintContextualProfile } from '../src/knowledge/semantics/contextualQuality.js';
import { PROFILE_PATH, QUALIFIER_FIXES, QUALIFIER_NOTES, buildContextualProfile } from './buildContextualProfile.mjs';
import { EDITORIAL_PATH, editorialFromDocument, editorialNotesFromDocument, readEditorialDocument } from './contextualPreview.mjs';
import { fixedCoverageInputs, interpretationApplicabilityReport } from './interpretationApplicability.mjs';
import { castChart } from './semanticDiagnosticsReport.mjs';

export const REPORT_SCHEMA = 'contextual-report/v2';
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const REPORT_PATH = 'docs/engineering/semantic-engine/contextual-report.json';
const PARITY_PATH = 'docs/engineering/semantic-engine/shadow-parity-report.json';
const MATRIX_PATH = 'docs/knowledge/research/contextual-stars-v1/COVERAGE_MATRIX.json';
export const EXPECTED_DEFAULT = Object.freeze({ chartsWithAnyClaim: 647, claimHits: 770 });
const EXPECTED_SHA_PREFIX = 'f6ba17c8';
const RESULTS = ['MATCH', 'NO_MATCH', 'EXCLUDED', 'UNRESOLVED'];
const EDITORIAL_CODES = new Set(['SENSITIVE_OUTCOME_TERM', 'CERTAINTY_MARKER', 'GENERIC_REPETITION', 'EDITORIAL_TEXT_MISSING']);
const TOP = 10;

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const sortKeys = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => cmp(a, b)));
const bump = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
const ratio = (a, b) => (b === 0 ? null : Math.round((a / b) * 10000) / 10000);

/** Knowledge coverage of the 14 x 12 grid by PILOT_READY entries, by COVERAGE_MATRIX status (not code coverage). */
function knowledgeCoverage(matrix, specs) {
    const ready = new Map();
    const perCell = new Map();
    for (const c of specs.candidates) {
        const key = `${c.starId}:${c.palaceRole}`;
        const row = perCell.get(key) || { ready: 0, excluded: 0 };
        if (c.classification === 'PILOT_READY') { row.ready++; ready.set(key, (ready.get(key) || 0) + 1); } else row.excluded++;
        perCell.set(key, row);
    }
    const byStatus = {};
    for (const cell of matrix.cells) {
        const s = byStatus[cell.status] || { cells: 0, withReadyEntry: 0, policyBlocked: 0 };
        s.cells++;
        if (cell.policyBlocked) s.policyBlocked++;
        if (ready.has(cell.cellId)) s.withReadyEntry++;
        byStatus[cell.status] = s;
    }
    const pilotStars = [...new Set(specs.candidates.map((c) => c.starId))].sort();
    const starPalace = matrix.cells.filter((cell) => pilotStars.includes(cell.starId)).map((cell) => ({
        cellId: cell.cellId, status: cell.status, baseStatus: cell.baseStatus, policyBlocked: cell.policyBlocked,
        ready: perCell.get(cell.cellId)?.ready ?? 0, excluded: perCell.get(cell.cellId)?.excluded ?? 0
    }));
    const share = (pred) => {
        const cells = starPalace.filter((c) => !c.policyBlocked && pred(c));
        const covered = cells.filter((c) => c.ready > 0);
        return { cells: cells.length, covered: covered.length, share: ratio(covered.length, cells.length), uncovered: cells.filter((c) => c.ready === 0).map((c) => c.cellId) };
    };
    const SUPPORTED = ['SOURCE_SUPPORTED', 'CONDITIONAL_SUPPORT'];
    return {
        note: 'Knowledge coverage: how many star x palace cells of the coverage matrix hold at least one PILOT_READY contextual entry. Not code or test coverage, and not a quality or approval measure.',
        grid: { stars: matrix.stars.length, palaces: matrix.palaces.length, cells: matrix.cells.length, cellsWithReadyEntry: [...ready.keys()].length, byStatus: sortKeys(byStatus) },
        pilotStars,
        starPalace,
        pilotNonBlocked: {
            byStatus: share((c) => SUPPORTED.includes(c.status)),
            byBaseStatus: share((c) => SUPPORTED.includes(c.baseStatus)),
            allNonBlocked: share(() => true),
            rule: 'Cells of the pilot stars that are not policy-blocked, with matrix status (or baseStatus) SOURCE_SUPPORTED or CONDITIONAL_SUPPORT; covered = at least one PILOT_READY entry.'
        }
    };
}

/** One deterministic pass over the cohort; returns { report, problems } as plain data. */
export function computeContextualReport({ root = ROOT, inputs = fixedCoverageInputs() } = {}) {
    const problems = [];
    const applicability = interpretationApplicabilityReport();
    const parity = JSON.parse(readFileSync(join(root, PARITY_PATH), 'utf8'));
    const rows = new Map();
    const conflicts = { total: 0, byKind: {}, byMode: {}, unexplained: 0, chartsWithConflict: 0 };
    const duplicates = { total: 0, byScope: {}, chartsWithDuplicate: 0 };
    const conflictKeys = new Map();
    let chartsWithAnyMatch = 0;
    let chartsWithContextualMatch = 0;
    let first = null;

    inputs.forEach((input, c) => {
        if (JSON.stringify(applicability.chartMatches[c].input) !== JSON.stringify(input)) throw new Error('cohort order changed');
        const res = resolveContextualInterpretation(castChart(input), { enabled: true, asIfEnabled: true });
        if (!res.ok) throw new Error(`resolver failed: ${res.errors.join('; ')}`);
        if (first === null) first = res.sources;
        const seen = new Set();
        let anyMatch = false;
        let anyContextual = false;
        let anyConflict = false;
        let anyDuplicate = false;
        for (const ctx of res.contexts) {
            for (const cand of ctx.candidates) {
                if (cand.eligibility.status !== 'WITHHELD') problems.push(`${cand.id}: eligibility ${cand.eligibility.status}`);
                if (seen.has(cand.id)) continue;
                seen.add(cand.id);
                if (!rows.has(cand.id)) rows.set(cand.id, { id: cand.id, source: cand.source, palace: cand.palace, starIds: cand.starIds, committedEnabled: cand.committedEnabled,
                    counts: Object.fromEntries(RESULTS.map((r) => [r, 0])), unresolvedRequirements: {} });
                const row = rows.get(cand.id);
                if (!RESULTS.includes(cand.result)) problems.push(`${cand.id}: result ${cand.result} on an as-if-enabled run`);
                else row.counts[cand.result]++;
                if (cand.result === 'MATCH') { anyMatch = true; if (cand.source === 'CONTEXTUAL') anyContextual = true; }
                for (const code of new Set(cand.unresolvedRequirements.map((r) => r.code))) bump(row.unresolvedRequirements, code);
            }
            for (const k of ctx.conflicts) {
                conflicts.total++; anyConflict = true;
                bump(conflicts.byKind, k.kind); bump(conflicts.byMode, k.resolution.mode);
                if (!k.explained) conflicts.unexplained++;
                const key = JSON.stringify([k.kind, k.group, k.candidateIds]);
                const entry = conflictKeys.get(key) || { kind: k.kind, group: k.group, candidateIds: k.candidateIds, explained: k.explained, mode: k.resolution.mode, charts: 0 };
                entry.charts++;
                conflictKeys.set(key, entry);
            }
            for (const d of ctx.duplicates) { duplicates.total++; anyDuplicate = true; bump(duplicates.byScope, d.scope); }
        }
        if (anyMatch) chartsWithAnyMatch++;
        if (anyContextual) chartsWithContextualMatch++;
        if (anyConflict) conflicts.chartsWithConflict++;
        if (anyDuplicate) duplicates.chartsWithDuplicate++;
    });

    const order = ['CONTEXTUAL', 'CLAIM', 'DOMAIN_CANDIDATE'];
    const candidates = [...rows.values()].sort((a, b) => (order.indexOf(a.source) - order.indexOf(b.source)) || cmp(a.id, b.id))
        .map((r) => ({ ...r, unresolvedRequirements: sortKeys(r.unresolvedRequirements) }));
    // Claims: the resolver reads the unchanged pipeline, so its counts must equal the applicability report.
    for (const claim of CONTEXTUAL_SOURCES.claims) {
        const row = rows.get(claim.claimId);
        const want = applicability.perClaim[claim.claimId];
        if (!row || !want) { problems.push(`${claim.claimId}: missing`); continue; }
        if (row.counts.MATCH !== want.positive || row.counts.NO_MATCH !== want.negative || row.counts.UNRESOLVED !== want.unresolved || row.counts.EXCLUDED !== 0) {
            problems.push(`${claim.claimId}: counts ${JSON.stringify(row.counts)} differ from applicability ${want.positive}/${want.negative}/${want.unresolved}`);
        }
    }
    // Domain candidates: the shared core must reproduce the committed cohort figures.
    for (const e of CONTEXTUAL_SOURCES.domain.entries) {
        const row = rows.get(e.entryId);
        if (!row) { problems.push(`${e.entryId}: missing`); continue; }
        if (row.counts.MATCH !== e.cohortDelta.net || row.counts.EXCLUDED !== e.cohortDelta.exclusionHits || row.counts.UNRESOLVED !== e.cohortDelta.unresolved) {
            problems.push(`${e.entryId}: counts ${JSON.stringify(row.counts)} differ from the committed cohortDelta`);
        }
        if (e.enabled !== false) problems.push(`${e.entryId}: committed entry is enabled`);
    }
    for (const e of CONTEXTUAL_SOURCES.contextual.entries) if (e.enabled !== false) problems.push(`${e.entryId}: committed entry is enabled`);
    const expectedCandidates = CONTEXTUAL_SOURCES.contextual.entries.length + CONTEXTUAL_SOURCES.claims.length + CONTEXTUAL_SOURCES.domain.entries.length;
    if (rows.size !== expectedCandidates) problems.push(`candidate count ${rows.size} differs from ${expectedCandidates}`);

    const cohort = { id: applicability.cohortId, charts: inputs.length, inputSha256: applicability.inputSha256, applicabilityOutputSha256: sha256(`${JSON.stringify(applicability, null, 2)}\n`) };
    if (cohort.inputSha256 !== parity.cohort.inputSha256) problems.push('cohort inputSha256 differs from the shadow-parity report');
    if (cohort.applicabilityOutputSha256 !== parity.cohort.applicabilityOutputSha256 || !cohort.applicabilityOutputSha256.startsWith(EXPECTED_SHA_PREFIX)) problems.push('applicability output sha256 differs from the shadow-parity report');
    const defaults = { chartsWithAnyClaim: applicability.summary.chartsWithAnyClaim, claimHits: applicability.summary.claimHits };
    if (defaults.chartsWithAnyClaim !== EXPECTED_DEFAULT.chartsWithAnyClaim || defaults.claimHits !== EXPECTED_DEFAULT.claimHits) {
        problems.push(`default totals ${defaults.chartsWithAnyClaim}/${defaults.claimHits} differ from ${EXPECTED_DEFAULT.chartsWithAnyClaim}/${EXPECTED_DEFAULT.claimHits}`);
    }

    // ------------------------------------------------------------ pilot (contextual) sections
    const built = buildContextualProfile({ root });
    problems.push(...built.problems.map((p) => `profile generator: ${p}`));
    const committedText = readFileSync(join(root, PROFILE_PATH), 'utf8').replace(/\r\n?/g, '\n');
    if (committedText !== built.text) problems.push(`${PROFILE_PATH}: differs from the generator output`);
    const specs = JSON.parse(readFileSync(join(root, built.profile.generatedFrom.specs), 'utf8'));
    const matrix = JSON.parse(readFileSync(join(root, MATRIX_PATH), 'utf8'));
    const profile = CONTEXTUAL_SOURCES.contextual;
    const byEntry = new Map(profile.entries.map((e) => [e.entryId, e]));

    const ctxRows = candidates.filter((r) => r.source === 'CONTEXTUAL');
    const totals = Object.fromEntries(RESULTS.map((r) => [r, ctxRows.reduce((n, x) => n + x.counts[r], 0)]));
    const evaluations = ctxRows.length * inputs.length;
    const unresolvedReasons = {};
    for (const r of ctxRows) for (const [code, n] of Object.entries(r.unresolvedRequirements)) bump(unresolvedReasons, code, n);
    const perCandidate = ctxRows.map((r) => {
        const e = byEntry.get(r.id);
        return { id: r.id, valence: e.valence, mutualExclusionGroup: e.mutualExclusionGroup, ...r.counts, unresolvedReasons: r.unresolvedRequirements };
    });
    const top = [...perCandidate].sort((a, b) => (b.MATCH - a.MATCH) || cmp(a.id, b.id)).slice(0, TOP).map((r) => ({ id: r.id, MATCH: r.MATCH }));
    const conflictList = [...conflictKeys.values()].sort((a, b) => cmp(a.kind, b.kind) || cmp(a.group ?? '', b.group ?? '') || cmp(a.candidateIds.join(','), b.candidateIds.join(',')));
    const contextualConflicts = conflictList.filter((k) => k.candidateIds.some((id) => byEntry.has(id)));
    const groupIds = [...new Set(profile.entries.map((e) => e.mutualExclusionGroup).filter(Boolean))].sort();
    const specGroups = new Map(specs.groups.map((g) => [g.id, g]));
    const perGroup = groupIds.map((group) => {
        const members = profile.entries.filter((e) => e.mutualExclusionGroup === group).map((e) => e.entryId);
        const hits = contextualConflicts.filter((k) => k.kind === 'MUTUAL_EXCLUSION' && k.group === group);
        return { group, specPrecedence: specGroups.get(group)?.precedence ?? null, members, chartsWithConflict: hits.reduce((n, k) => n + k.charts, 0), combinations: hits.map((k) => ({ candidateIds: k.candidateIds, charts: k.charts })) };
    });
    const contextualScopes = new Set(profile.entries.map((e) => e.scope));
    const dupScopes = Object.fromEntries(Object.entries(duplicates.byScope).filter(([s]) => contextualScopes.has(s)));

    // Editorial (Worker E, inputs/editorial-vi.json): the paragraphs are the text the preview shows; the notes
    // (condition, caution, conflict) are linted separately for outcome terms and certainty markers only, since they are
    // templated by design and would only add repetition noise.
    const edRead = readEditorialDocument(root);
    if (!edRead.ok) problems.push(edRead.error);
    const paragraphs = edRead.doc ? editorialFromDocument(edRead.doc) : { ok: true, editorial: null };
    const notes = edRead.doc ? editorialNotesFromDocument(edRead.doc) : { ok: true, editorial: null };
    if (!paragraphs.ok) problems.push(`${EDITORIAL_PATH}: ${paragraphs.error}`);
    if (!notes.ok) problems.push(`${EDITORIAL_PATH}: ${notes.error}`);
    const edIds = Object.keys(paragraphs.editorial ?? {});
    const editorial = {
        file: EDITORIAL_PATH, present: edRead.doc !== null, schema: edRead.doc?.schema ?? null, author: edRead.doc?.author ?? null, secondReview: edRead.doc?.secondReview ?? null,
        entries: edIds.length, profileEntriesWithText: profile.entries.filter((e) => edIds.includes(e.editorialRef)).length,
        missing: profile.entries.filter((e) => !edIds.includes(e.editorialRef)).map((e) => e.entryId),
        extra: edIds.filter((id) => !byEntry.has(id))
    };
    if (editorial.present && editorial.extra.length) problems.push(`${EDITORIAL_PATH}: ids not in the profile: ${editorial.extra.join(', ')}`);

    // Lint on the committed profile with the research catalog, the cohort conflicts and the editorial paragraphs.
    const lint = lintContextualProfile(profile, { qualifierCatalog: built.catalog.rows, conflicts: contextualConflicts.map((k) => ({ kind: k.kind, candidateIds: k.candidateIds, explained: k.explained })),
        ...(paragraphs.editorial ? { editorial: paragraphs.editorial } : {}) });
    if (!lint.ok) problems.push(...lint.errors.map((e) => `lint: ${e}`));
    const notesLint = notes.editorial ? lintContextualProfile(profile, { editorial: notes.editorial }) : { ok: true, errors: [], findings: [] };
    if (!notesLint.ok) problems.push(...notesLint.errors.map((e) => `notes lint: ${e}`));
    const noteFindings = notesLint.findings.filter((f) => f.code === 'SENSITIVE_OUTCOME_TERM' || f.code === 'CERTAINTY_MARKER');
    const bySeverity = {};
    for (const f of lint.findings) bump(bySeverity, f.severity);
    const profileBlockers = lint.findings.filter((f) => f.severity === 'BLOCKER' && !EDITORIAL_CODES.has(f.code));
    for (const f of profileBlockers) problems.push(`lint BLOCKER ${f.code} ${f.entryIds.join(',')}`);
    const textBlockers = [...lint.findings, ...noteFindings].filter((f) => f.severity === 'BLOCKER' && EDITORIAL_CODES.has(f.code));
    for (const f of textBlockers) problems.push(`lint editorial BLOCKER ${f.code} ${f.entryIds.join(',')}`);
    if (editorial.present && editorial.missing.length) problems.push(`${EDITORIAL_PATH}: no text for ${editorial.missing.join(', ')}`);
    const classified = {};
    for (const n of Object.values(QUALIFIER_NOTES)) bump(classified, n.category);

    const pilot = {
        profile: {
            profileId: profile.profileId, version: profile.version, status: profile.status, entries: profile.entries.length,
            enabledEntries: profile.entries.filter((e) => e.enabled).length, fileLfSha256: sha256(committedText),
            generatedFrom: { ...profile.generatedFrom }, verdictProvenance: profile.verdictProvenance.boardVerdict, boardRuling: profile.verdictProvenance.boardRuling,
            dataNodes: built.stats.dataNodes, bounds: built.stats.bounds
        },
        knowledgeCoverage: knowledgeCoverage(matrix, specs),
        cohort: {
            note: 'Contextual entries only, every entry as if enabled. Counts are charts of the fixed engineering cohort, not prevalence. unresolvedReasons counts (entry, chart) pairs per requirement code; one UNRESOLVED result can carry several codes.',
            charts: inputs.length, entries: ctxRows.length, evaluations, totals,
            unresolvedShare: ratio(totals.UNRESOLVED, evaluations), matchShare: ratio(totals.MATCH, evaluations),
            unresolvedReasons: sortKeys(unresolvedReasons),
            chartsWithAnyContextualMatch: chartsWithContextualMatch,
            entriesWithoutCohortMatch: perCandidate.filter((r) => r.MATCH === 0).map((r) => r.id),
            topMatches: top,
            perCandidate,
            conflicts: {
                total: contextualConflicts.reduce((n, k) => n + k.charts, 0),
                byKind: sortKeys(contextualConflicts.reduce((o, k) => (bump(o, k.kind, k.charts), o), {})),
                unexplained: contextualConflicts.filter((k) => !k.explained).reduce((n, k) => n + k.charts, 0),
                perGroup,
                oppositeValence: contextualConflicts.filter((k) => k.kind === 'OPPOSITE_VALENCE').map((k) => ({ candidateIds: k.candidateIds, explained: k.explained, charts: k.charts })),
                declaredDispute: contextualConflicts.filter((k) => k.kind === 'DECLARED_DISPUTE').map((k) => ({ candidateIds: k.candidateIds, charts: k.charts }))
            },
            duplicates: { total: Object.values(dupScopes).reduce((n, v) => n + v, 0), byScope: sortKeys(dupScopes) }
        },
        lint: {
            version: lint.version, counts: sortKeys(lint.counts), bySeverity: sortKeys(bySeverity), profileBlockers: profileBlockers.length,
            editorial,
            notesCounts: sortKeys(noteFindings.reduce((o, f) => (bump(o, f.code), o), {})),
            textBlockers: textBlockers.map((f) => ({ code: f.code, entryIds: f.entryIds, detail: f.detail })),
            repetition: lint.findings.filter((f) => f.code === 'GENERIC_REPETITION').map((f) => ({ entryIds: f.entryIds, kind: f.detail.kind, similarity: f.detail.similarity })),
            catalog: { rows: built.catalog.rows.length, pilotRows: built.catalog.rows.filter((r) => built.profile.entries.some((e) => e.starId === r.starId && e.palaceRole === r.palaceRole)).length },
            qualifierFixes: Object.keys(QUALIFIER_FIXES).sort(),
            missingQualifierClassified: sortKeys(classified),
            note: 'Run with the research qualifier catalog, the cohort conflicts and the editorial paragraphs (inputs/editorial-vi.json, AI-authored, second review pending). The entry notes are linted for outcome terms and certainty markers only (notesCounts). A text finding is engineering evidence for the editorial review, not an approval.'
        }
    };

    const report = {
        schema: REPORT_SCHEMA,
        gate: CONTEXTUAL_GATE,
        resolverVersion: CONTEXTUAL_RESOLVER_VERSION,
        note: 'Internal engineering evidence on the fixed engineering cohort, not prevalence. Every profile entry is evaluated as if enabled; committed entries stay disabled and every candidate is WITHHELD. NO_MATCH excludes EXCLUDED (counted separately). Claims are read from the unchanged pipeline. boardVerdict and confidence of the contextual entries are AI proposals, not board rulings. Not a source approval, expert verification, owner decision or release. No birth input, chart payload, wording or locator is stored.',
        sources: first ?? { contextual: null, claims: null, domain: null },
        cohort,
        defaultTotals: defaults,
        chartsWithAnyMatch,
        candidates,
        conflicts: { ...conflicts, byKind: sortKeys(conflicts.byKind), byMode: sortKeys(conflicts.byMode) },
        duplicates: { ...duplicates, byScope: sortKeys(duplicates.byScope) },
        pilot,
        crossChecks: { problems: problems.length, status: problems.length ? 'FAIL' : 'PASS' }
    };
    return { report, problems };
}

export const render = (doc) => `${JSON.stringify(doc, null, 2)}\n`;

function summary(report) {
    const p = report.pilot;
    const lines = report.candidates.filter((c) => c.source !== 'CONTEXTUAL').map((c) => `${c.source} ${c.id} ${c.palace}/${c.starIds.join('+')}: ${RESULTS.map((r) => `${r} ${c.counts[r]}`).join(', ')}`);
    lines.push(`candidates ${report.candidates.length}; charts with any match ${report.chartsWithAnyMatch}; conflicts ${report.conflicts.total}; duplicates ${report.duplicates.total}`);
    lines.push(`default: charts with any claim ${report.defaultTotals.chartsWithAnyClaim}, claim hits ${report.defaultTotals.claimHits}`);
    lines.push(`cohort inputSha256 ${report.cohort.inputSha256}; applicability output sha256 ${report.cohort.applicabilityOutputSha256}`);
    lines.push(`pilot: ${p.profile.entries} entries (enabled ${p.profile.enabledEntries}); profile sha256 ${p.profile.fileLfSha256}`);
    lines.push(`pilot coverage: grid cells with a ready entry ${p.knowledgeCoverage.grid.cellsWithReadyEntry}/${p.knowledgeCoverage.grid.cells}; pilot non-blocked supported/conditional ${p.knowledgeCoverage.pilotNonBlocked.byStatus.covered}/${p.knowledgeCoverage.pilotNonBlocked.byStatus.cells}`);
    lines.push(`pilot cohort: ${JSON.stringify(p.cohort.totals)}; unresolved share ${p.cohort.unresolvedShare}; charts with a contextual match ${p.cohort.chartsWithAnyContextualMatch}; conflicts ${p.cohort.conflicts.total} (unexplained ${p.cohort.conflicts.unexplained}); duplicates ${p.cohort.duplicates.total}`);
    lines.push(`pilot unresolved reasons ${JSON.stringify(p.cohort.unresolvedReasons)}`);
    lines.push(`pilot top matches ${p.cohort.topMatches.map((t) => `${t.id} ${t.MATCH}`).join(', ')}`);
    lines.push(`pilot lint ${JSON.stringify(p.lint.counts)}; profile blockers ${p.lint.profileBlockers}`);
    return lines.join('\n');
}

function main(argv) {
    const write = argv.includes('--write');
    const check = argv.includes('--check');
    if (write && check) { console.error('Use either --write or --check, not both.'); return 2; }
    const { report, problems } = computeContextualReport();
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
        console.log('contextual report OK');
        return 0;
    }
    return problems.length ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    process.exitCode = main(process.argv.slice(2));
}
