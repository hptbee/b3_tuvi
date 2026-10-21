#!/usr/bin/env node
// Owner decision queue generator (read-only).
//
// Orders the open questions of docs/engineering/quality/decision-packets/OWNER_DECISION_REGISTER.md for the
// owner, in a fixed priority. This is a VIEW of the existing register, not a second decision system: every
// question, option text, AI recommendation, dependency and "who decides" is copied from the register; every count
// comes from the adjudication JSON, the diagnostics report or the diagnostic scenario files; evidence strength and
// risks are copied from the adjudication JSON ("UNSTATED" where it records none). No number is typed in this file.
//
// Counts are cross-checked between the adjudication JSON, docs/engineering/semantic-engine/diagnostics-report.json
// and the independent oracle docs/engineering/quality/semantic-engine-v1-validation/domain-evidence.json. Any
// disagreement makes the generator fail with a message that names the reading and the field.
//
// Every entry has status OPEN. The generator never writes any other status and fails if the register records one.
//
// Modes
//   (default)  print a summary; writes nothing
//   --write    regenerate DECISION_QUEUE.json and DECISION_QUEUE.md (refuses while a cross-check fails)
//   --check    exit 1 if the committed outputs are stale or a cross-check fails; writes nothing
//
// This tool changes no claim, eligibility rule, RECORD_GRANTS entry, runtime file or research file, performs no
// network access, and records no decision.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CROSS_CUTTING, makeFs, normalize, plain, tableRows, uniqueSorted } from './claimTraceability.mjs';

export const SCHEMA = 'decision-queue/v1';
export const DEFAULT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const OUT_DIR = 'docs/engineering/quality/decision-packets';
export const OUT_JSON = `${OUT_DIR}/DECISION_QUEUE.json`;
export const OUT_MD = `${OUT_DIR}/DECISION_QUEUE.md`;

const P = {
    claims: 'docs/knowledge/interpretation-claims.json',
    register: `${OUT_DIR}/OWNER_DECISION_REGISTER.md`,
    adjA: 'docs/engineering/quality/adjudication/claims_01_02_07.json',
    adjB: 'docs/engineering/quality/adjudication/claims_09_12_13_14.json',
    report: 'docs/engineering/semantic-engine/diagnostics-report.json',
    domain: 'docs/engineering/quality/semantic-engine-v1-validation/domain-evidence.json',
    scenarioDir: 'backend/src/knowledge/semantics/scenarios'
};
const ADJ_MD = { A: 'docs/engineering/quality/adjudication/CLAIMS_01_02_07.md', B: 'docs/engineering/quality/adjudication/CLAIMS_09_12_13_14.md' };

// Priority order of the queue. Structure only (which register rows are asked together); nothing numeric.
// Ordering rule (tested): every claim-specific decision for claims 12 to 14 (register Claim column #12-#14) sits in DQ-06,
// regardless of its dependencies, except D-13 (= Q-BR-05), which has its own slot (DQ-08) as the requested priority names it separately.
// The rows after DQ-09 are "the rest" in register order.
export const QUEUE_PLAN = Object.freeze([
    { key: 'DQ-01', title: 'Precedence of an opposite-direction clause in the same entry (R-CO)', ids: ['X-01'] },
    { key: 'DQ-02', title: 'Scope and star set of an adverse tail (R-ZONE)', ids: ['X-02'] },
    { key: 'DQ-03', title: 'Claim 2: alias identity of the Không/Kiếp pair and co-host scope', ids: ['D-04', 'D-05'] },
    { key: 'DQ-04', title: 'Claim 7: the adverse tail', ids: ['D-06'] },
    { key: 'DQ-05', title: 'Claim 9: co-host precedence', ids: ['D-07'] },
    { key: 'DQ-06', title: 'Claims 12 to 14: exclusion tails and owner-sex scope', ids: ['D-08', 'D-09', 'D-11', 'D-12', 'D-10', 'D-14'] },
    { key: 'DQ-07', title: 'Claim 1: certainty wording and the no-Sát clause', ids: ['D-01', 'D-02', 'D-03', 'X-09'] },
    { key: 'DQ-08', title: 'Claim 14: brightness reading of the Liêm Trinh clause (Q-BR-05)', ids: ['D-13'] },
    { key: 'DQ-09', title: 'Registration of a source brightness profile (Q-BR-02, Q-BR-03, Q-BR-04)', ids: ['Q-BR-02', 'Q-BR-03', 'Q-BR-04'] },
    { key: 'DQ-10', title: 'Harm and discord tail policy', ids: ['X-03'] },
    { key: 'DQ-11', title: 'Co-host scope rule', ids: ['X-04'] },
    { key: 'DQ-12', title: 'Historical gendered wording policy', ids: ['X-05'] },
    { key: 'DQ-13', title: 'Approved-wording Han-run policy (claim 13)', ids: ['X-06'] },
    { key: 'DQ-14', title: 'Claim 14: kin-marriage phrase', ids: ['X-07'] },
    { key: 'DQ-15', title: 'Delivery route for any adopted predicate', ids: ['X-08'] }
]);

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const pad2 = (n) => String(n).padStart(2, '0');
const escapeCell = (text) => String(text).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const longestHanRun = (text) => Math.max(0, ...(String(text).match(/\p{Script=Han}+/gu) || []).map((run) => [...run].length));

// ------------------------------------------------------------------ register (full rows)
export function parseRegisterFull(text) {
    const rows = [];
    for (const row of tableRows(text)) {
        const idCell = plain(row.cells[0] || '');
        const idMatch = /^(D-\d{2}|X-\d{2}|Q-BR-\d{2})\b/.exec(idCell);
        if (!idMatch) continue;
        const col = (prefix) => row.header.findIndex((h) => h.toLowerCase().startsWith(prefix));
        const cell = (prefix) => { const i = col(prefix); return i >= 0 ? plain(row.cells[i] || '') : null; };
        const aliasMatch = /\(\s*=\s*([^)]+)\)/.exec(idCell);
        const aliases = aliasMatch ? aliasMatch[1].split(/[,;]/).map((a) => a.trim()).filter(Boolean) : [];
        const sameAs = /Same decision as\s+\**(D-\d{2})\**/.exec(row.cells.join(' '));
        const claimCell = cell('claim');
        const claimMatch = claimCell ? /^#(\d+)/.exec(claimCell) : null;
        rows.push({
            id: idMatch[1],
            aliases: uniqueSorted(aliases.filter((a) => a !== idMatch[1])),
            duplicateOf: sameAs ? sameAs[1] : null,
            section: row.section.replace(/\s*\(.*$/, '').trim(),
            claimColumn: claimMatch ? Number(claimMatch[1]) : null,
            question: cell('question'),
            options: cell('options'),
            aiRecommendation: cell('ai rec'),
            dependsOn: cell('depends on'),
            whoDecides: cell('who decides'),
            status: cell('status'),
            line: row.line
        });
    }
    return rows;
}

// ------------------------------------------------------------------ packets
export function extractPacketConfidence(text) {
    const m = /Confidence:\s*([^\n]*)/.exec(text || '');
    if (!m) return 'UNSTATED';
    const body = m[1];
    const end = /\.\s+[A-Z]/.exec(body);
    return (end ? body.slice(0, end.index + 1) : body).trim();
}

// ------------------------------------------------------------------ expertise tokens (from "who decides")
export function expertiseOf(whoDecides) {
    const text = String(whoDecides || '').toLowerCase();
    const out = [];
    if (/\bowner\b/.test(text)) out.push('owner');
    if (/\bc7\b/.test(text)) out.push('c7 panel');
    if (/\breader\b/.test(text)) out.push('classical reader');
    if (/\blegal\b|\brights?\b/.test(text)) out.push('legal');
    return out;
}

// ------------------------------------------------------------------ adjudication readings (both layouts)
export function adjudicationReadings(adjA, adjB) {
    const out = new Map();
    for (const c of adjA?.claims || []) {
        c.interpretations.forEach((i) => out.set(i.id, {
            claimId: c.claimId, n: c.n, id: i.id, label: i.reading,
            before: i.cohort?.firesBefore ?? null, after: i.cohort?.firesAfter ?? null,
            gained: Array.isArray(i.cohort?.gained) ? i.cohort.gained.length : null,
            lost: Array.isArray(i.cohort?.lost) ? i.cohort.lost.length : null,
            noteFires: null
        }));
    }
    for (const c of Object.values(adjB?.claims || {})) {
        for (const [id, i] of Object.entries(c.interpretations || {})) {
            out.set(id, {
                claimId: c.claimId, n: c.n, id, label: i.label,
                before: i.firesBefore ?? null, after: i.firesAfter ?? null,
                gained: 0, lost: i.removed ?? null, noteFires: i.alternativeCaseNoteFires ?? null
            });
        }
    }
    return out;
}

// ------------------------------------------------------------------ cross-check of the three count sources
export function crossCheckCounts({ adjA, adjB, report, domain, adjDigests }) {
    const problems = [];
    const adj = adjudicationReadings(adjA, adjB);
    const reportRows = new Map();
    for (const c of report?.claims || []) for (const r of c.readings) reportRows.set(r.id, { claimId: c.claimId, baselineFires: c.baselineFires, baselineReadingId: c.baselineReadingId, ...r });
    const domainRows = new Map(Object.entries(domain?.scenarios || {}));
    const mismatch = (id, field, values) => problems.push(`MISMATCH ${id} ${field}: ${Object.entries(values).map(([k, v]) => `${k}=${JSON.stringify(v)}`).join(', ')}`);
    let compared = 0;

    // cohort
    const cohortCharts = { adjA: adjA?.cohort?.charts, adjB: adjB?.cohort?.charts, report: report?.cohort?.charts, domain: domain?.current?.charts };
    compared += 1;
    if (new Set(Object.values(cohortCharts)).size !== 1 || !Number.isInteger(cohortCharts.report)) mismatch('cohort', 'charts', cohortCharts);
    const cohortIds = { adjA: adjA?.cohort?.id, adjB: adjB?.cohort?.id, report: report?.cohort?.id };
    compared += 1;
    if (new Set(Object.values(cohortIds)).size !== 1) mismatch('cohort', 'id', cohortIds);

    // reading id sets
    const idSets = { adjudication: [...adj.keys()].sort(), report: [...reportRows.keys()].sort(), domainEvidence: [...domainRows.keys()].sort() };
    compared += 1;
    for (const [name, ids] of Object.entries(idSets)) {
        if (JSON.stringify(ids) !== JSON.stringify(idSets.adjudication)) {
            const missing = idSets.adjudication.filter((x) => !ids.includes(x));
            const extra = ids.filter((x) => !idSets.adjudication.includes(x));
            mismatch('readings', `id set (${name} vs adjudication)`, { missing, extra });
        }
    }
    if (report?.summary?.readings !== reportRows.size) mismatch('report', 'summary.readings', { summary: report?.summary?.readings, rows: reportRows.size });

    // per reading
    for (const [id, a] of adj) {
        const r = reportRows.get(id);
        const d = domainRows.get(id);
        if (!r || !d) continue;
        compared += 1;
        const eq = (field, values) => { if (new Set(Object.values(values)).size !== 1) mismatch(id, field, values); };
        eq('claim', { adjudication: a.n, domainEvidence: d.claimNumber, report: (report.claims.find((c) => c.claimId === r.claimId) || {}).n });
        eq('firesBefore', { adjudication: a.before, domainEvidence: d.before, reportExpected: r.expected?.firesBefore });
        eq('firesAfter', { adjudication: a.after, domainEvidence: d.after, reportExpected: r.expected?.firesAfter });
        eq('lost', { adjudication: a.lost, domainEvidence: d.lost, reportExpected: r.expected?.lost });
        eq('gained', { adjudication: a.gained, domainEvidence: d.gained, reportExpected: r.expected?.gained });
        if (a.noteFires !== null) eq('noteFires', { adjudication: a.noteFires, domainEvidence: d.noteFires, reportExpected: r.expected?.noteFires });
        // the runner's own count against the two recorded oracles
        if (r.representable) {
            const u = r.counts.UNRESOLVED;
            if (u === 0) {
                eq('firesAfter (runner)', { adjudication: a.after, runner: r.fires });
                if (a.gained !== null) eq('gained (runner)', { adjudication: a.gained, runner: r.gained.length });
                if (a.lost !== null) eq('lost (runner)', { adjudication: a.lost, runner: r.lost.length });
                if (a.noteFires !== null) eq('noteFires (runner)', { adjudication: a.noteFires, runner: r.noteFires });
            } else if (!(r.fires <= a.after && a.after <= r.fires + u)) {
                mismatch(id, 'firesAfter (runner bound)', { adjudication: a.after, runnerApplies: r.fires, runnerUnresolved: u });
            }
        } else if (r.counts.APPLIES !== 0) {
            mismatch(id, 'unrepresentable reading decided by the runner', { applies: r.counts.APPLIES });
        }
        // the baseline of the runner is the adjudication "before" for every reading of the claim
        eq('baseline (runner)', { adjudication: a.before, runner: r.baselineFires });
    }
    // baseline readings: the runner's baseline fires equals domain-evidence "after" of the baseline reading
    for (const c of report?.claims || []) {
        const d = domainRows.get(c.baselineReadingId);
        compared += 1;
        if (!d || d.after !== c.baselineFires) mismatch(c.baselineReadingId, 'baseline fires', { runnerBaseline: c.baselineFires, domainEvidenceAfter: d?.after });
    }
    // domain evidence pins the adjudication files it was computed from
    for (const pin of domain?.sourceDigests || []) {
        compared += 1;
        const actual = adjDigests?.[pin.file];
        if (actual !== pin.sha256) mismatch(pin.file, 'sha256 of the adjudication file', { domainEvidence: pin.sha256, actual: actual ?? 'unreadable' });
    }
    return { problems, compared, readings: adj.size };
}

// ------------------------------------------------------------------ builder
export function buildDecisionQueue({ root = DEFAULT_ROOT } = {}) {
    const fsx = makeFs(root);
    const problems = [];
    const fail = (message) => problems.push(message);
    const claimsDoc = fsx.json(P.claims);
    const adjA = fsx.json(P.adjA);
    const adjB = fsx.json(P.adjB);
    const report = fsx.json(P.report);
    const domain = fsx.json(P.domain);
    const registerText = fsx.text(P.register);
    for (const [rel, doc] of [[P.claims, claimsDoc], [P.adjA, adjA], [P.adjB, adjB], [P.report, report], [P.domain, domain]]) {
        if (!doc) fail(`input missing or not valid JSON: ${rel}`);
    }
    if (registerText === null) fail(`input missing: ${P.register}`);
    if (problems.length) return { doc: null, problems, inputs: [...fsx.inputs].sort() };

    // ---- register
    const rows = parseRegisterFull(registerText);
    const byId = new Map(rows.map((r) => [r.id, r]));
    const distinct = rows.filter((r) => r.duplicateOf === null);
    if (rows.length !== 27 || distinct.length !== 26) fail(`register must have 27 rows and 26 distinct decisions, found ${rows.length} and ${distinct.length}`);
    for (const r of rows) if (r.status !== 'OPEN') fail(`register row ${r.id} has status ${JSON.stringify(r.status)}; only OPEN is allowed (the queue records no decision)`);
    const planIds = QUEUE_PLAN.flatMap((q) => q.ids);
    for (const r of distinct) if (planIds.filter((id) => id === r.id).length !== 1) fail(`register row ${r.id} must appear in exactly one queue entry, found ${planIds.filter((id) => id === r.id).length}`);
    for (const id of planIds) if (!byId.has(id) || byId.get(id).duplicateOf) fail(`queue plan names ${id}, which is not a distinct register row`);

    // ---- count cross-check
    const adjDigests = {};
    for (const rel of [P.adjA, P.adjB]) {
        const text = fsx.text(rel);
        adjDigests[rel] = text === null ? null : sha256(text);
    }
    const checked = crossCheckCounts({ adjA, adjB, report, domain, adjDigests });
    checked.problems.forEach(fail);

    // ---- scenario readings -> decisions
    const adjReadings = adjudicationReadings(adjA, adjB);
    const claims = claimsDoc.claims;
    const scenarioReadings = [];
    for (const file of fsx.list(P.scenarioDir).filter((f) => f.endsWith('.json'))) {
        const doc = fsx.json(`${P.scenarioDir}/${file}`);
        if (!doc) { fail(`scenario file is not valid JSON: ${file}`); continue; }
        for (const r of [...(doc.readings || []), ...(doc.unrepresentableReadings || [])]) {
            scenarioReadings.push({ claimId: doc.claimId, n: doc.n, id: r.id, representable: r.representable !== false, brightnessProfile: r.brightnessProfile ?? null, dependsOnDecisions: r.dependsOnDecisions || [], baseline: doc.baselineReadingId === r.id });
        }
    }
    const canonical = (id) => byId.get(id)?.duplicateOf || id;
    const reportRows = new Map();
    for (const c of report.claims) for (const r of c.readings) reportRows.set(r.id, r);
    const recommended = new Map(); // claimId -> { choice, firesAfter?, fallback? } (copied)
    for (const c of adjA.claims) recommended.set(c.claimId, { choice: c.aiRecommendation?.choice ?? null, alternatives: c.aiRecommendation?.alternatives ?? c.aiRecommendation?.alternative ?? null });
    for (const c of Object.values(adjB.claims)) recommended.set(c.claimId, { choice: c.recommendation?.choice ?? null, alternatives: c.recommendation?.fallback ?? null, firesAfter: c.recommendation?.firesAfter ?? null });
    const adjClaim = new Map();
    for (const c of adjA.claims) adjClaim.set(c.claimId, { sourceConfidence: c.notes?.sourceConfidence ?? null, safety: c.notes?.safety ?? null, md: 'A' });
    for (const c of Object.values(adjB.claims)) adjClaim.set(c.claimId, { sourceConfidence: c.sourceConfidence ?? null, safety: c.safety ?? null, md: 'B' });
    const packetConfidence = (n) => extractPacketConfidence(fsx.text(`${OUT_DIR}/PACKET_${pad2(n)}.md`));

    const entries = QUEUE_PLAN.map((plan, index) => {
        const regRows = plan.ids.map((id) => byId.get(id));
        const aliases = uniqueSorted(regRows.flatMap((r) => r.aliases));
        const groupIds = new Set(plan.ids);
        const group = scenarioReadings.filter((s) => s.dependsOnDecisions.some((id) => groupIds.has(canonical(id))));
        // affected claims: register Claim column, "#n" mentions in the row text, and the claims of dependent readings
        const mention = new Set();
        for (const r of regRows) {
            if (r.claimColumn !== null) mention.add(r.claimColumn);
            for (const text of [r.question, r.options, r.aiRecommendation]) for (const m of String(text || '').matchAll(/#(\d{1,2})\b/g)) mention.add(Number(m[1]));
        }
        group.forEach((s) => mention.add(s.n));
        const claimNumbers = [...mention].filter((n) => n >= 1 && n <= claims.length).sort((x, y) => x - y);
        const affected = claimNumbers.map((n) => ({ n, claimId: claims[n - 1].claimId }));

        const readings = group
            .map((s) => {
                const a = adjReadings.get(s.id);
                const rr = reportRows.get(s.id);
                const rec = recommended.get(s.claimId);
                const entry = {
                    claimId: s.claimId, n: s.n, readingId: s.id, label: a?.label ?? null,
                    firesBefore: a?.before ?? null, firesAfter: a?.after ?? null,
                    delta: Number.isInteger(a?.before) && Number.isInteger(a?.after) ? a.after - a.before : null,
                    gained: a?.gained ?? null, lost: a?.lost ?? null, noteFires: a?.noteFires ?? null,
                    baseline: s.baseline, aiRecommended: Boolean(rec && rec.choice && (rec.choice === s.id || String(rec.choice).startsWith(`${s.id} `))),
                    representable: s.representable,
                    determinacy: !s.representable ? 'NOT_REPRESENTABLE' : (rr && rr.counts.UNRESOLVED > 0 ? 'UNRESOLVED_BOUNDED' : 'DETERMINATE'),
                    runner: rr ? { applies: rr.fires, unresolved: rr.counts.UNRESOLVED, parity: rr.parity } : null,
                    brightnessProfile: s.brightnessProfile,
                    dependsOnDecisions: uniqueSorted(s.dependsOnDecisions.map(canonical))
                };
                if (entry.determinacy === 'UNRESOLVED_BOUNDED') entry.runnerRange = [rr.fires, rr.fires + rr.counts.UNRESOLVED];
                return entry;
            })
            .sort((x, y) => x.n - y.n || [...adjReadings.keys()].indexOf(x.readingId) - [...adjReadings.keys()].indexOf(y.readingId));

        const evidence = affected.map(({ n, claimId }) => ({
            n, claimId,
            sourceConfidence: adjClaim.get(claimId)?.sourceConfidence ?? 'UNSTATED',
            packetConfidence: adjClaim.has(claimId) ? packetConfidence(n) : 'UNSTATED'
        }));
        const risks = affected.map(({ n, claimId }) => ({ n, claimId, safety: adjClaim.get(claimId)?.safety ?? 'UNSTATED' }));
        const recommendations = affected.filter(({ claimId }) => recommended.has(claimId)).map(({ n, claimId }) => ({ n, claimId, ...recommended.get(claimId) }));
        const crossCutting = plan.ids.filter((id) => Object.hasOwn(CROSS_CUTTING, id)).map((id) => ({ id, reason: CROSS_CUTTING[id] }));
        const items = regRows.map((r) => ({
            id: r.id, aliases: r.aliases, section: r.section, registerLine: r.line,
            question: r.question, options: r.options, aiRecommendation: r.aiRecommendation, dependsOn: r.dependsOn, whoDecides: r.whoDecides,
            requiredExpertise: expertiseOf(r.whoDecides), status: r.status
        }));
        const expertise = uniqueSorted(items.flatMap((i) => i.requiredExpertise));
        const unmapped = plan.ids.filter((id) => !group.some((s) => s.dependsOnDecisions.some((d) => canonical(d) === id)) && !Object.hasOwn(CROSS_CUTTING, id));
        for (const id of unmapped) fail(`${plan.key}: register row ${id} has no candidate reading and is not declared cross-cutting`);
        return {
            rank: index + 1,
            key: plan.key,
            title: plan.title,
            registerIds: plan.ids,
            aliases,
            items,
            affectedClaims: affected,
            aiRecommendationsFromAdjudication: recommendations,
            evidenceStrength: evidence.length ? evidence : 'UNSTATED',
            hypotheticalCohortDelta: readings,
            noCandidateReading: readings.length === 0 ? (crossCutting.length ? crossCutting : 'UNSTATED') : null,
            risks: risks.length ? risks : 'UNSTATED',
            requiredExpertise: expertise,
            status: 'OPEN'
        };
    });

    const doc = {
        schema: SCHEMA,
        label: 'AI_PREPARED_NOT_A_DECISION',
        note: 'View of docs/engineering/quality/decision-packets/OWNER_DECISION_REGISTER.md in priority order. No decision, approval or score is recorded; every entry is OPEN; every AI recommendation is copied and labelled; counts are on the fixed 1152-chart engineering cohort (eligible for internal evaluation, not prevalence). All 14 claims stay releasePermission withheld.',
        source: { register: P.register, adjudication: [P.adjA, P.adjB], diagnosticsReport: P.report, oracle: P.domain, scenarios: P.scenarioDir },
        cohort: { id: report.cohort.id, charts: report.cohort.charts },
        crossCheck: { status: checked.problems.length ? 'MISMATCH' : 'AGREE', readings: checked.readings, comparisons: checked.compared, sources: ['adjudication JSON', 'diagnostics-report.json', 'domain-evidence.json'] },
        coverage: { registerRows: rows.length, registerDistinct: distinct.length, queueEntries: entries.length, queuedIds: planIds.length },
        entries
    };
    // a Han run longer than 4 characters is quoted source text and must not appear in generated output
    const flat = JSON.stringify(doc);
    if (longestHanRun(flat) > 4) fail(`generated queue contains a Han run of ${longestHanRun(flat)} characters (convention: at most 4)`);
    return { doc, problems, inputs: [...fsx.inputs].sort() };
}

// ------------------------------------------------------------------ rendering
function linkTo(rel) { return rel.replace(/^docs\/engineering\/quality\/decision-packets\//, ''); }
function relFromPackets(rel) { return rel.replace(/^docs\/engineering\/quality\//, '../'); }

export function renderMarkdown(doc) {
    const out = [];
    const w = (s = '') => out.push(s);
    w('# Owner decision queue (generated, AI-prepared, all OPEN)');
    w();
    w('> Generated by `backend/scripts/decisionQueue.mjs --write`. Do not edit by hand. This is an ordered view of the [owner decision register](OWNER_DECISION_REGISTER.md), not a second decision system. **No decision, approval or scoring is recorded here: every entry is OPEN, nothing is MET, and all 14 claims stay `releasePermission: withheld`.** Questions, options, AI recommendations (labelled; they are not decisions), dependencies and "who decides" are copied from the register. Counts, evidence strength and risks are copied from the adjudication JSON, the diagnostics report and the diagnostic scenario files; where they record none the entry says UNSTATED. Counts are on the fixed 1152-chart engineering cohort ("eligible for internal evaluation", not prevalence).');
    w();
    w(`Schema \`${doc.schema}\`. ${doc.coverage.queueEntries} entries cover ${doc.coverage.queuedIds} of ${doc.coverage.registerDistinct} distinct register decisions (${doc.coverage.registerRows} rows; D-13 = Q-BR-05). Counts cross-checked across ${doc.crossCheck.sources.join(', ')}: **${doc.crossCheck.status}** (${doc.crossCheck.readings} readings, ${doc.crossCheck.comparisons} comparisons).`);
    w();
    w('Hypothetical cohort delta: "fires" = charts eligible for internal evaluation, current -> reading. `rec` marks the reading named by the AI recommendation; `base` the current runtime reading. A reading that reads an unapproved brightness profile is `UNRESOLVED_BOUNDED` (the runner can only bound it); a reading that needs an operand the grammar lacks (owner sex, year stem) is `NOT_REPRESENTABLE`. Neither is shown as a plain true/false.');
    w();
    w('## Order');
    w();
    w('| # | Entry | Register rows | Claims | Expertise | Status |');
    w('| --- | --- | --- | --- | --- | --- |');
    for (const e of doc.entries) {
        w(`| ${e.rank} | [${e.key}](#${e.key.toLowerCase()}) ${escapeCell(e.title)} | ${e.registerIds.join(', ')}${e.aliases.length ? ` (= ${e.aliases.join(', ')})` : ''} | ${e.affectedClaims.map((c) => `#${c.n}`).join(' ') || '-'} | ${e.requiredExpertise.join(', ') || '-'} | ${e.status} |`);
    }
    for (const e of doc.entries) {
        w();
        w(`## ${e.key}`);
        w();
        w(`**${e.rank}. ${e.title}.** Register rows: ${e.registerIds.join(', ')}${e.aliases.length ? ` (= ${e.aliases.join(', ')})` : ''}. Status: **${e.status}**. Who decides / required expertise: ${e.requiredExpertise.join(', ') || 'UNSTATED'}.`);
        for (const item of e.items) {
            w();
            w(`### ${item.id}${item.aliases.length ? ` (= ${item.aliases.join(', ')})` : ''}`);
            w();
            w(`- **Question.** ${item.question ?? 'UNSTATED'}`);
            w(`- **Options (register text).** ${item.options ?? 'UNSTATED'}`);
            w(`- **AI recommendation (not a decision).** ${item.aiRecommendation ?? 'UNSTATED'}`);
            w(`- **Depends on.** ${item.dependsOn ?? 'UNSTATED'}. **Who decides.** ${item.whoDecides ?? 'UNSTATED'}. Register line ${item.registerLine}.`);
        }
        w();
        w(`**Affected claims.** ${e.affectedClaims.map((c) => `#${c.n} \`${c.claimId}\``).join('; ') || 'none (no scenario reading depends on these rows)'}.`);
        if (e.aiRecommendationsFromAdjudication.length) {
            w();
            w('**AI recommendation per claim (copied from the adjudication JSON; not a decision).**');
            w();
            for (const r of e.aiRecommendationsFromAdjudication) {
                w(`- #${r.n}: \`${r.choice}\`${r.firesAfter ? ` (${r.firesAfter} fires)` : ''}${r.alternatives ? `; alternative or fallback: ${Array.isArray(r.alternatives) ? r.alternatives.join('; ') : r.alternatives}` : ''}`);
            }
        }
        w();
        w('**Evidence strength (copied; UNSTATED where the adjudication records none).**');
        w();
        if (e.evidenceStrength === 'UNSTATED') w('- UNSTATED');
        else for (const v of e.evidenceStrength) w(`- #${v.n}: ${v.sourceConfidence}${v.packetConfidence !== 'UNSTATED' ? ` Packet: ${v.packetConfidence}` : ''}`);
        w();
        w('**Risks (copied; UNSTATED where the adjudication records none).**');
        w();
        if (e.risks === 'UNSTATED') w('- UNSTATED');
        else for (const v of e.risks) w(`- #${v.n}: ${v.safety}`);
        w();
        w('**Options as readings, with the hypothetical cohort delta (current -> reading).**');
        w();
        if (!e.hypotheticalCohortDelta.length) {
            w(`No candidate reading depends on these rows: ${Array.isArray(e.noCandidateReading) ? e.noCandidateReading.map((c) => `${c.id}: ${c.reason}`).join('; ') : 'UNSTATED'}.`);
        } else {
            w('| # | Reading | Fires | Delta | Gained / lost | Notes | Flags | Determinacy |');
            w('| --- | --- | --- | --- | --- | --- | --- | --- |');
            for (const r of e.hypotheticalCohortDelta) {
                const flags = [r.baseline ? 'base' : '', r.aiRecommended ? 'rec' : ''].filter(Boolean).join(' ') || '-';
                const det = r.determinacy === 'UNRESOLVED_BOUNDED' ? `UNRESOLVED_BOUNDED, runner ${r.runnerRange[0]}..${r.runnerRange[1]}` : r.determinacy;
                w(`| ${r.n} | \`${r.readingId}\` | ${r.firesBefore} -> ${r.firesAfter} | ${r.delta > 0 ? '+' : ''}${r.delta} | +${r.gained} / -${r.lost} | ${r.noteFires === null ? '-' : r.noteFires} | ${flags} | ${det} |`);
            }
        }
        w();
        const links = [];
        for (const c of e.affectedClaims) {
            if (!doc.packets[c.n]) continue;
            links.push(`[PACKET_${pad2(c.n)}](${linkTo(doc.packets[c.n].packet)})`);
        }
        const adjLinks = uniqueSorted(e.affectedClaims.map((c) => doc.packets[c.n]?.adjudication).filter(Boolean));
        w(`Evidence: ${[...links, ...adjLinks.map((a) => `[${a.split('/').pop()}](${relFromPackets(a)})`)].join(' · ') || 'register only'}.`);
    }
    w();
    return `${out.join('\n')}\n`;
}

export const renderJson = (doc) => `${JSON.stringify(doc, null, 2)}\n`;

// Packet and adjudication links (existence checked, no content copied beyond what is above).
function attachLinks(doc, root) {
    const fsx = makeFs(root);
    doc.packets = {};
    for (const e of doc.entries) {
        for (const c of e.affectedClaims) {
            const packet = `${OUT_DIR}/PACKET_${pad2(c.n)}.md`;
            if (!fsx.exists(packet)) continue;
            const adj = [1, 2, 7].includes(c.n) ? ADJ_MD.A : ADJ_MD.B;
            doc.packets[c.n] = { packet, adjudication: fsx.exists(adj) ? adj : null };
        }
    }
    doc.packets = Object.fromEntries(Object.keys(doc.packets).sort((x, y) => Number(x) - Number(y)).map((k) => [k, doc.packets[k]]));
    return [...fsx.inputs];
}

export function generate({ root = DEFAULT_ROOT } = {}) {
    const built = buildDecisionQueue({ root });
    if (built.doc) {
        const extra = attachLinks(built.doc, root);
        built.inputs = uniqueSorted([...built.inputs, ...extra]);
    }
    return built;
}

// ------------------------------------------------------------------ CLI
export function main(argv, root = DEFAULT_ROOT) {
    const write = argv.includes('--write');
    const check = argv.includes('--check');
    if (write && check) {
        console.error('Use either --write or --check, not both.');
        return 2;
    }
    const { doc, problems } = generate({ root });
    if (problems.length) {
        console.error(`decision queue cannot be generated: ${problems.length} problem(s)\n${problems.join('\n')}`);
        return 1;
    }
    const json = renderJson(doc);
    const md = renderMarkdown(doc);
    const summary = `${doc.coverage.queueEntries} entries, ${doc.coverage.queuedIds}/${doc.coverage.registerDistinct} decisions, cross-check ${doc.crossCheck.status} (${doc.crossCheck.readings} readings, ${doc.crossCheck.comparisons} comparisons), all OPEN`;
    if (write) {
        mkdirSync(join(root, OUT_DIR), { recursive: true });
        writeFileSync(join(root, OUT_JSON), json);
        writeFileSync(join(root, OUT_MD), md);
        console.log(`wrote ${OUT_JSON} and ${OUT_MD}: ${summary}`);
        return 0;
    }
    if (check) {
        const stale = [];
        for (const [rel, expected] of [[OUT_JSON, json], [OUT_MD, md]]) {
            const file = join(root, rel);
            if (!existsSync(file)) stale.push(`${rel}: missing (run --write)`);
            else if (normalize(readFileSync(file, 'utf8')) !== expected) stale.push(`${rel}: stale (run --write)`);
        }
        if (stale.length) {
            console.error(stale.join('\n'));
            return 1;
        }
        console.log(`decision queue OK: ${summary}`);
        return 0;
    }
    console.log(`Decision queue (read-only): ${summary}`);
    for (const e of doc.entries) console.log(`${e.rank}. ${e.key} ${e.registerIds.join(',')} claims=${e.affectedClaims.map((c) => c.n).join(',') || '-'} readings=${e.hypotheticalCohortDelta.length} ${e.status}`);
    return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    process.exitCode = main(process.argv.slice(2));
}
