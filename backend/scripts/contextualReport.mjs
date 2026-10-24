#!/usr/bin/env node
// Internal contextual resolver report (engineering evidence only; not a release, approval or prevalence figure).
//
// Runs resolveContextualInterpretation (backend/src/knowledge/semantics/contextualResolver.js, not wired) over the fixed
// 1,152-chart engineering cohort of interpretationApplicability.mjs with every profile entry evaluated as if enabled,
// and writes docs/engineering/semantic-engine/contextual-report.json:
//   candidates        per candidate (contextual entries, the 14 claims, the domain candidates): MATCH, NO_MATCH,
//                     EXCLUDED, UNRESOLVED counts and the unresolved-requirement codes
//   conflicts, duplicates, defaultTotals (must stay 647 charts / 770 hits, applicability sha256 f6ba17c8...)
//   pilot             the contextual pilot (profile b3-contextual-stars/v2), kept apart from everything above:
//     profile           identity, entry count, the committed file's LF sha256 and the specs sha it was generated from
//     coverage          before / after: the frozen V1 pilot (contextual-stars-v1/PILOT_SPECS.json, PILOT_READY entries)
//                       against the V2 specs and profile, by classification, polarity, origin and star
//     publicationRestriction  entries and candidates per restriction code (KIN, HEALTH, LONGEVITY, FERTILITY): the
//                       release-gate flag of policy §4, not a research exclusion
//     topicExclusion    TOPIC_EXCLUSION_REASON findings over the specs and the reclassification record (must be 0)
//     knowledgeCoverage KNOWLEDGE coverage of the 14 x 12 star x palace grid by profile entries (COVERAGE_MATRIX
//                       status); this is not code or test coverage
//     cohort            contextual-only cohort figures: totals, UNRESOLVED share and reasons, charts with any
//                       contextual MATCH, top matches (with polarity), conflicts per group / pair, duplicates
//     lint              lintContextualProfile on the committed profile with the research qualifier catalog, the V2
//                       editorial entries (b3.contextual-editorial-vi/2), the claim strengths and the cohort conflicts:
//                       counts by detector and severity, and the MISSING_QUALIFIER classification
// No birth field, chart payload, wording or locator is stored.
//
// Cross-checks (any failure makes --write refuse and --check fail):
//   - default totals 647 / 770, cohort hashes equal to the shadow-parity report, sha prefix f6ba17c8
//   - every claim's MATCH / NO_MATCH / UNRESOLVED equals the applicability report's positive / negative / unresolved
//   - every domain candidate's MATCH / EXCLUDED / UNRESOLVED equals its committed cohortDelta net / exclusionHits / unresolved
//   - every committed profile entry is disabled, and every candidate is WITHHELD on every chart
//   - every contextual candidate with a publication restriction carries PUBLICATION_RESTRICTED_<CODE>
//   - the committed contextual profile equals the generator output (buildContextualProfile.mjs); the linter
//     reports no BLOCKER (profile or editorial text) and no unclassified MISSING_QUALIFIER; the editorial, when
//     present, covers every entry
//
// Modes: (default) print the summary; --write write the report (only when every cross-check passes); --check exit 1
// if the committed report is stale or a cross-check fails.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONTEXTUAL_GATE, CONTEXTUAL_RESOLVER_VERSION, CONTEXTUAL_SOURCES, resolveContextualInterpretation } from '../src/knowledge/semantics/contextualResolver.js';
import { CLASSIFICATIONS, ENCODABLE_CLASSIFICATIONS, POLARITIES, POLARITY_OF_VALENCE, PUBLICATION_RESTRICTION_CODES, classificationNotes } from '../src/knowledge/semantics/contextualProfile.js';
import { EDITORIAL_CODES as EDITORIAL_CODE_LIST, lintContextualProfile } from '../src/knowledge/semantics/contextualQuality.js';
import { ORIGINS, PENDING_EDITORIAL_FINDINGS, PENDING_EXCLUSION_CYCLES, PROFILE_PATH, QUALIFIER_FIXES, QUALIFIER_NOTES, V1_SPECS_PATH, buildContextualProfile, strengthsOf } from './buildContextualProfile.mjs';
import { EDITORIAL_PATH, editorialEntriesFromDocument, readEditorialDocument } from './contextualPreview.mjs';
import { fixedCoverageInputs, interpretationApplicabilityReport } from './interpretationApplicability.mjs';
import { castChart } from './semanticDiagnosticsReport.mjs';

export const REPORT_SCHEMA = 'contextual-report/v3';
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const REPORT_PATH = 'docs/engineering/semantic-engine/contextual-report.json';
const PARITY_PATH = 'docs/engineering/semantic-engine/shadow-parity-report.json';
const MATRIX_PATH = 'docs/knowledge/research/contextual-stars-v1/COVERAGE_MATRIX.json';
export const EXPECTED_DEFAULT = Object.freeze({ chartsWithAnyClaim: 647, claimHits: 770 });
const EXPECTED_SHA_PREFIX = 'f6ba17c8';
const RESULTS = ['MATCH', 'NO_MATCH', 'EXCLUDED', 'UNRESOLVED'];
const EDITORIAL_CODES = new Set(EDITORIAL_CODE_LIST);
const TOP = 10;

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const sortKeys = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => cmp(a, b)));
const bump = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
const ratio = (a, b) => (b === 0 ? null : Math.round((a / b) * 10000) / 10000);

const countBy = (list, keyOf, keys = null) => {
    const o = keys ? Object.fromEntries(keys.map((k) => [k, 0])) : {};
    for (const x of list) bump(o, keyOf(x));
    return sortKeys(o);
};

/**
 * Before / after: the frozen V1 pilot (PILOT_READY entries, polarity read from their valence) against the V2 specs
 * and the committed V2 profile. Counts only; no wording.
 */
function coverageBeforeAfter(v1Specs, specs, profile) {
    const v1Ready = v1Specs.candidates.filter((c) => c.classification === 'PILOT_READY');
    const v1Excluded = v1Specs.candidates.filter((c) => c.classification !== 'PILOT_READY');
    const v1 = {
        source: V1_SPECS_PATH, candidates: v1Specs.candidates.length, entries: v1Ready.length, excluded: v1Excluded.length,
        entriesByPolarity: countBy(v1Ready, (c) => POLARITY_OF_VALENCE[c.statement.valence], POLARITIES),
        entriesByStar: countBy(v1Ready, (c) => c.starId),
        excludedByReason: countBy(v1Excluded, (c) => c.exclusionReason?.code ?? 'NONE')
    };
    const entries = profile.entries;
    const v2 = {
        source: profile.generatedFrom.specs, candidates: specs.candidates.length,
        candidatesByClassification: countBy(specs.candidates, (c) => c.classification, CLASSIFICATIONS),
        candidatesByPolarity: countBy(specs.candidates, (c) => c.polarity, POLARITIES),
        candidatesByOrigin: countBy(specs.candidates, (c) => c.origin, ORIGINS),
        entries: entries.length,
        entriesByClassification: countBy(entries, (e) => e.classification, ENCODABLE_CLASSIFICATIONS),
        entriesByPolarity: countBy(entries, (e) => e.polarity, POLARITIES),
        entriesByOrigin: countBy(entries, (e) => specs.candidates.find((c) => c.id === e.entryId)?.origin ?? 'UNKNOWN', ORIGINS),
        entriesByStar: countBy(entries, (e) => e.starId)
    };
    const v1Ids = new Set(v1Ready.map((c) => c.id));
    const v2Ids = new Set(entries.map((e) => e.entryId));
    return {
        note: 'Before: the frozen V1 pilot (PILOT_READY entries). After: the V2 specs and the committed V2 profile. Counts of research candidates and disabled entries; not prevalence, quality or approval.',
        v1, v2,
        delta: { entries: v2.entries - v1.entries, keptFromV1: [...v1Ids].filter((id) => v2Ids.has(id)).length, droppedFromV1: [...v1Ids].filter((id) => !v2Ids.has(id)).sort(), newIds: [...v2Ids].filter((id) => !v1Ids.has(id)).length }
    };
}

/** Publication restrictions (policy §4): the release-gate flag per code, over entries and candidates. */
function restrictionCounts(specs, profile) {
    const code = (x) => x.publicationRestriction?.code ?? 'NONE';
    return {
        note: 'publicationRestriction flags the existing release restriction for reviewers (policy §4). It is not a research exclusion and adds no gate; every entry is WITHHELD regardless.',
        entries: countBy(profile.entries, code, [...PUBLICATION_RESTRICTION_CODES, 'NONE']),
        candidates: countBy(specs.candidates, code, [...PUBLICATION_RESTRICTION_CODES, 'NONE']),
        restrictedEntryIds: profile.entries.filter((e) => e.publicationRestriction).map((e) => e.entryId).sort()
    };
}

/** Knowledge coverage of the 14 x 12 grid by profile entries (encodable candidates), by COVERAGE_MATRIX status (not code coverage). */
function knowledgeCoverage(matrix, specs) {
    const ready = new Map();
    const perCell = new Map();
    for (const c of specs.candidates) {
        const key = `${c.starId}:${c.palaceRole}`;
        const row = perCell.get(key) || { ready: 0, excluded: 0 };
        if (ENCODABLE_CLASSIFICATIONS.includes(c.classification)) { row.ready++; ready.set(key, (ready.get(key) || 0) + 1); } else row.excluded++;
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
    const formerlyBlocked = starPalace.filter((c) => c.policyBlocked);
    return {
        note: 'Knowledge coverage: how many star x palace cells of the coverage matrix hold at least one contextual entry (an encodable V2 candidate). Not code or test coverage, and not a quality or approval measure.',
        grid: { stars: matrix.stars.length, palaces: matrix.palaces.length, cells: matrix.cells.length, cellsWithReadyEntry: [...ready.keys()].length, byStatus: sortKeys(byStatus) },
        pilotStars,
        starPalace,
        pilotNonBlocked: {
            byStatus: share((c) => SUPPORTED.includes(c.status)),
            byBaseStatus: share((c) => SUPPORTED.includes(c.baseStatus)),
            allNonBlocked: share(() => true),
            rule: 'Cells of the pilot stars that are not policy-blocked in the V1 matrix, with matrix status (or baseStatus) SOURCE_SUPPORTED or CONDITIONAL_SUPPORT; covered = at least one entry.'
        },
        formerlyPolicyBlocked: {
            cells: formerlyBlocked.length, covered: formerlyBlocked.filter((c) => c.ready > 0).length, coveredCells: formerlyBlocked.filter((c) => c.ready > 0).map((c) => c.cellId),
            rule: 'Cells the V1 matrix marked policy-blocked (Tử Tức, Tật Ách, Phụ Mẫu). Under OD-INTERP-01 a topic is no research exclusion; such an entry carries a publicationRestriction.'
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
    const bothExcluded = new Map();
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
                if (cand.publicationRestriction && !cand.eligibility.reasons.includes(`PUBLICATION_RESTRICTED_${cand.publicationRestriction.code}`)) problems.push(`${cand.id}: restriction reason missing`);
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
            // Opposite-valence contextual pairs EXCLUDED together on this chart (cohort evidence for EXCLUSION_CYCLE_HIDES_BOTH).
            const excludedHere = ctx.candidates.filter((x) => x.source === 'CONTEXTUAL' && x.result === 'EXCLUDED');
            for (let i = 0; i < excludedHere.length; i++) for (let j = i + 1; j < excludedHere.length; j++) {
                const [a, b] = [excludedHere[i], excludedHere[j]];
                if (!((a.valence === 'FAVOURABLE' && b.valence === 'UNFAVOURABLE') || (a.valence === 'UNFAVOURABLE' && b.valence === 'FAVOURABLE'))) continue;
                const key = [a.id, b.id].sort().join('|');
                bothExcluded.set(key, (bothExcluded.get(key) || 0) + 1);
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
    const specs = JSON.parse(readFileSync(join(root, CONTEXTUAL_SOURCES.contextual.generatedFrom.specs), 'utf8'));
    const v1Specs = JSON.parse(readFileSync(join(root, V1_SPECS_PATH), 'utf8'));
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
        return { id: r.id, valence: e.valence, polarity: e.polarity, classification: e.classification, publicationRestriction: e.publicationRestriction?.code ?? null,
            mutualExclusionGroup: e.mutualExclusionGroup, ...r.counts, unresolvedReasons: r.unresolvedRequirements };
    });
    const top = [...perCandidate].sort((a, b) => (b.MATCH - a.MATCH) || cmp(a.id, b.id)).slice(0, TOP).map((r) => ({ id: r.id, polarity: r.polarity, MATCH: r.MATCH }));
    const totalsBy = (keyOf) => {
        const o = {};
        for (const r of perCandidate) { const k = keyOf(r); o[k] = o[k] || Object.fromEntries(RESULTS.map((x) => [x, 0])); for (const x of RESULTS) o[k][x] += r[x]; }
        return sortKeys(o);
    };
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

    // Editorial (V2 inputs/editorial-vi.json, schema b3.contextual-editorial-vi/2): every field of an entry is linted
    // (paragraphs, condition / caution / conflict notes, attribution); repetition, attribution and strength read the
    // paragraphs, preconditions the paragraphs and the condition note.
    const edRead = readEditorialDocument(root);
    if (!edRead.ok) problems.push(edRead.error);
    const edEntries = edRead.doc ? editorialEntriesFromDocument(edRead.doc) : { ok: true, entries: null };
    if (!edEntries.ok) problems.push(`${EDITORIAL_PATH}: ${edEntries.error}`);
    const edIds = Object.keys(edEntries.entries ?? {});
    const editorial = {
        file: EDITORIAL_PATH, present: edRead.doc !== null, schema: edRead.doc?.schema ?? null, author: edRead.doc?.author ?? null, secondReview: edRead.doc?.secondReview ?? null,
        entries: edIds.length, profileEntriesWithText: profile.entries.filter((e) => edIds.includes(e.editorialRef)).length,
        missing: edRead.doc ? profile.entries.filter((e) => !edIds.includes(e.editorialRef)).map((e) => e.entryId) : [],
        extra: edIds.filter((id) => !byEntry.has(id))
    };
    const pendingExtra = editorial.extra.filter((id) => PENDING_EDITORIAL_FINDINGS.includes(`EDITORIAL_EXTRA|${id}`));
    const unlistedExtra = editorial.extra.filter((id) => !pendingExtra.includes(id));
    if (editorial.present && unlistedExtra.length) problems.push(`${EDITORIAL_PATH}: ids not in the profile: ${unlistedExtra.join(', ')}`);

    // Lint on the committed profile with the research catalog, the cohort conflicts, the claim strengths and the editorial.
    const lint = lintContextualProfile(profile, { qualifierCatalog: built.catalog.rows, qualifierClauses: built.catalog.clauses, conflicts: contextualConflicts.map((k) => ({ kind: k.kind, candidateIds: k.candidateIds, explained: k.explained })),
        strengths: strengthsOf(specs, built.claims), bothExcluded: [...bothExcluded.entries()].sort(([a], [b]) => cmp(a, b)).map(([k, charts]) => ({ candidateIds: k.split('|'), charts })),
        ...(edEntries.entries ? { editorial: edEntries.entries } : {}) });
    if (!lint.ok) problems.push(...lint.errors.map((e) => `lint: ${e}`));
    const bySeverity = {};
    for (const f of lint.findings) bump(bySeverity, f.severity);
    // INTERIM self-expiring allowlists (Lead ruling): listed blockers are reported (pendingBlockers) but do not fail the
    // cross-checks; a listed blocker that is gone fails them, so each list can only shrink and must be empty at the PR.
    const pendingKey = (f) => (f.code === 'EXCLUSION_CYCLE_HIDES_BOTH' ? f.entryIds.join('|') : `${f.code}|${f.entryIds.join(',')}`);
    const pendingList = [...PENDING_EXCLUSION_CYCLES, ...PENDING_EDITORIAL_FINDINGS];
    const isPending = (f) => pendingList.includes(pendingKey(f));
    const blockers = lint.findings.filter((f) => f.severity === 'BLOCKER');
    const pendingBlockers = blockers.filter(isPending);
    const stillPending = (k) => (k.startsWith('EDITORIAL_TEXT_MISSING|') ? editorial.missing.includes(k.split('|')[1]) : k.startsWith('EDITORIAL_EXTRA|') ? editorial.extra.includes(k.split('|')[1]) : blockers.some((f) => pendingKey(f) === k));
    for (const k of pendingList) if (!stillPending(k)) problems.push(`pending allowlist ${k}: no longer pending (remove it)`);
    const profileBlockers = blockers.filter((f) => !EDITORIAL_CODES.has(f.code) && !isPending(f));
    for (const f of profileBlockers) problems.push(`lint BLOCKER ${f.code} ${f.entryIds.join(',')}`);
    const textBlockers = blockers.filter((f) => EDITORIAL_CODES.has(f.code) && !isPending(f));
    for (const f of textBlockers) problems.push(`lint editorial BLOCKER ${f.code} ${f.entryIds.join(',')}`);
    const unlistedMissing = editorial.missing.filter((id) => !PENDING_EDITORIAL_FINDINGS.includes(`EDITORIAL_TEXT_MISSING|${id}`));
    if (editorial.present && unlistedMissing.length) problems.push(`${EDITORIAL_PATH}: no text for ${unlistedMissing.join(', ')}`);
    const classified = {};
    for (const n of Object.values(QUALIFIER_NOTES)) bump(classified, n.category);
    const topic = built.topic ?? { specs: null, reclassification: null };

    const pilot = {
        profile: {
            profileId: profile.profileId, version: profile.version, status: profile.status, entries: profile.entries.length,
            enabledEntries: profile.entries.filter((e) => e.enabled).length, fileLfSha256: sha256(committedText),
            generatedFrom: { ...profile.generatedFrom }, verdictProvenance: profile.verdictProvenance.boardVerdict, boardRuling: profile.verdictProvenance.boardRuling,
            dataNodes: built.stats?.dataNodes ?? null, bounds: built.stats?.bounds ?? null
        },
        coverage: coverageBeforeAfter(v1Specs, specs, profile),
        publicationRestriction: restrictionCounts(specs, profile),
        classificationNotes: (() => {
            const byNote = {};
            for (const e of profile.entries) for (const n of classificationNotes(e)) (byNote[n] = byNote[n] || []).push(e.entryId);
            return {
                note: 'Review notes, never validation errors: where an entry\'s trees and its research class may disagree (classificationNotes of contextualProfile.js). The class is the spec\'s judgement.',
                counts: sortKeys(Object.fromEntries(Object.entries(byNote).map(([k, v]) => [k, v.length]))),
                entryIds: sortKeys(Object.fromEntries(Object.entries(byNote).map(([k, v]) => [k, v.sort()])))
            };
        })(),
        topicExclusion: {
            specs: topic.specs ? topic.specs.findings.length : null,
            reclassification: topic.reclassification ? topic.reclassification.findings.length : null,
            note: 'TOPIC_EXCLUSION_REASON findings (Rule F): a record excluded or blocked for a topic instead of evidence. null: the file is absent.'
        },
        knowledgeCoverage: knowledgeCoverage(matrix, specs),
        cohort: {
            note: 'Contextual entries only, every entry as if enabled. Counts are charts of the fixed engineering cohort, not prevalence. unresolvedReasons counts (entry, chart) pairs per requirement code; one UNRESOLVED result can carry several codes.',
            charts: inputs.length, entries: ctxRows.length, evaluations, totals,
            unresolvedShare: ratio(totals.UNRESOLVED, evaluations), matchShare: ratio(totals.MATCH, evaluations),
            unresolvedReasons: sortKeys(unresolvedReasons),
            totalsByPolarity: totalsBy((r) => r.polarity),
            totalsByClassification: totalsBy((r) => r.classification),
            totalsByPublicationRestriction: totalsBy((r) => r.publicationRestriction ?? 'NONE'),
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
            pendingBlockers: pendingBlockers.map((f) => ({ code: f.code, entryIds: f.entryIds, detail: f.detail })),
            pendingTextMissing: editorial.missing.filter((id) => !unlistedMissing.includes(id)), pendingExtra,
            bothExcludedOnCohortSeparateTriggers: [...bothExcluded.entries()].sort(([a], [b]) => cmp(a, b)).map(([k, charts]) => ({ candidateIds: k.split('|'), charts })),
            editorial,
            topicTerms: sortKeys(lint.findings.filter((f) => f.code === 'TOPIC_TERM').reduce((o, f) => (bump(o, f.detail.category), o), {})),
            strengthsGiven: Object.keys(strengthsOf(specs, built.claims)).length,
            textBlockers: textBlockers.map((f) => ({ code: f.code, entryIds: f.entryIds, detail: f.detail })),
            repetition: lint.findings.filter((f) => f.code === 'GENERIC_REPETITION').map((f) => ({ entryIds: f.entryIds, kind: f.detail.kind, similarity: f.detail.similarity })),
            catalog: { rows: built.catalog.rows.length, pilotRows: built.catalog.rows.filter((r) => built.profile.entries.some((e) => e.starId === r.starId && e.palaceRole === r.palaceRole)).length },
            qualifierFixes: Object.keys(QUALIFIER_FIXES).sort(),
            missingQualifierClassified: sortKeys(classified),
            note: 'Run with the research qualifier catalog, the cohort conflicts, the claim strengths (spec statement.strength, when given) and the V2 editorial entries (inputs/editorial-vi.json, AI-authored, second review pending). Topic terms are informational (TOPIC_TERM, policy OD-INTERP-01); fidelity and certain personal predictions are blockers. A text finding is engineering evidence for the editorial review, not an approval.'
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
    lines.push(`pilot: ${p.profile.version} ${p.profile.entries} entries (enabled ${p.profile.enabledEntries}); profile sha256 ${p.profile.fileLfSha256}`);
    lines.push(`pilot coverage before/after: V1 ${p.coverage.v1.entries} entries ${JSON.stringify(p.coverage.v1.entriesByPolarity)}; V2 ${p.coverage.v2.entries} entries ${JSON.stringify(p.coverage.v2.entriesByClassification)} ${JSON.stringify(p.coverage.v2.entriesByPolarity)} ${JSON.stringify(p.coverage.v2.entriesByOrigin)}`);
    lines.push(`pilot publication restrictions: entries ${JSON.stringify(p.publicationRestriction.entries)}; topic exclusion findings specs ${p.topicExclusion.specs}, reclassification ${p.topicExclusion.reclassification}`);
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
