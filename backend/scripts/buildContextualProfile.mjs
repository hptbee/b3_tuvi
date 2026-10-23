#!/usr/bin/env node
// Builds the contextual star profile b3-contextual-stars/v1 from the pilot specs (internal; engineering only).
// Spec: docs/engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md §3.
//
// Input (read only): docs/knowledge/research/contextual-stars-v1/PILOT_SPECS.json (Worker B). Every PILOT_READY
// candidate carries `entryDraft` in the b3-contextual-stars/v1 entry shape; it becomes exactly one entry, in spec order:
//   - enabled stays false (assertCommittedContextualProfile refuses anything else);
//   - editorialRef is set to the candidate id (the key of Worker E's inputs/editorial-vi.json);
//   - QUALIFIER_FIXES below are the only other changes, each justified by a field of the same spec candidate.
// The profile records the LF sha256 of the specs (generatedFrom) and that boardVerdict / confidence are an AI
// proposal with no board ruling (verdictProvenance). The output is deterministic, so the committed file can never
// drift from the specs: --check fails when it does.
//
// The generator also runs the quality linter on the real profile with the real research qualifier catalog
// (contextualQuality.researchQualifierCatalog over QUALIFIERS.json): no BLOCKER is allowed, and every
// MISSING_QUALIFIER warning must carry a classification in QUALIFIER_NOTES (and every note must still match one).
//
// Modes: (default) print a summary; --write write the profile (only when every check passes); --check exit 1 when
// the committed profile differs from the generated one or a check fails.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONTEXTUAL_BOUNDS, VERDICT_PROVENANCE_SOURCE, validateContextualProfile } from '../src/knowledge/semantics/contextualProfile.js';
import { lintContextualProfile, researchQualifierCatalog } from '../src/knowledge/semantics/contextualQuality.js';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const PROFILE_PATH = 'backend/src/knowledge/semantics/profiles/b3-contextual-stars.v1.json';
export const SPECS_PATH = 'docs/knowledge/research/contextual-stars-v1/PILOT_SPECS.json';
export const QUALIFIERS_PATH = 'docs/knowledge/research/contextual-stars-v1/QUALIFIERS.json';
export const GENERATOR_PATH = 'backend/scripts/buildContextualProfile.mjs';
const SPECS_SCHEMA = 'b3.contextual-pilot-specs/1';

const AUTHORITY = 'PROVISIONAL INTERNAL contextual star candidates for engineering evaluation only. Not human, classical-expert, Source Review, board or owner approval, and not a publication or release grant. Every entry is disabled and withheld; nothing here is read by eligibility, the pipeline, public output or any route.';
const VERDICT_NOTE = 'boardVerdict and confidence are copied from the pilot specs, where they are AI proposals (Worker B). This is not a board ruling: no board, owner, Source Review or classical expert has ruled on any entry, and no entry is approved.';

/**
 * Qualifier corrections to B's drafts. Only a qualifier status whose evidence the same spec candidate already states
 * may be corrected; the trees are never changed. Each fix names the J2 lines whose locators become the evidence.
 */
export const QUALIFIER_FIXES = Object.freeze({
    'CSI-v1-thien_phu-menh-12': Object.freeze({ qualifier: 'malefic', from: 'NOT_STATED', status: 'ENCODED', evidenceLines: [246, 237],
        why: 'The condition is the malefic case (tam_hop leaves on Kình Dương, Đà La, Hỏa Tinh, Linh Tinh); spec qualifierNotes.malefic = "CONDITION (the candidate is the malefic branch)"; QUALIFIERS malefic J2:246 clause 0 and J2:237 clause 11. The draft said NOT_STATED, unlike its siblings.' }),
    'CSI-v1-thien_phu-menh-13': Object.freeze({ qualifier: 'malefic', from: 'NOT_APPLICABLE', status: 'ENCODED', evidenceLines: [246],
        why: 'The condition is the malefic case (Địa Không or Địa Kiếp in Mệnh); spec qualifierNotes.malefic = "CONDITION (the candidate is the malefic branch)"; QUALIFIERS malefic J2:246 clause 2.' }),
    'CSI-v1-tu_vi-menh-16': Object.freeze({ qualifier: 'malefic', from: 'NOT_APPLICABLE', status: 'ENCODED', evidenceLines: [137],
        why: 'The condition is the malefic case (Kình Dương, Đà La, Hỏa Tinh or Linh Tinh in Mệnh); spec qualifierNotes.malefic = "CONDITION (the candidate is the malefic branch)"; QUALIFIERS malefic J2:137 clause 2.' })
});

/**
 * Classification of every MISSING_QUALIFIER warning that remains: the research catalog is cell level (star x palace),
 * an entry is clause level. Categories:
 *   OTHER_CLAUSE           the cell states the qualifier only in clauses this entry does not encode; its own clause states none
 *   SAME_LINE_OTHER_CLAUSE the entry's primary line carries the qualifier, but in another clause of that line
 *   NOT_FAVOURABLE         a malefic counter-condition is applied only against a favourable reading (spec rule EX-5);
 *                          this entry's verdict is unfavourable, so a malefic cannot withhold it
 *   OPEN_SPEC_QUESTION     not settled by the spec; reported to the Lead as a spec defect
 */
const note = (category, text) => Object.freeze({ category, text });
export const QUALIFIER_NOTES = Object.freeze({
    'CSI-v1-thien_phu-menh-03|malefic': note('NOT_FAVOURABLE', 'Unfavourable (有始無終). The four sát of J2:237 clause 11 are candidate thien_phu-menh-12; J2:246 and J2:249 are verses of other readings.'),
    'CSI-v1-tu_vi-menh-02|malefic': note('NOT_FAVOURABLE', 'Unfavourable (不耐久, J2:128). The cell names malefics only at J2:127 clauses 7 and 14, J2:137, J2:139 and J2:142.'),
    'CSI-v1-tu_vi-menh-11|malefic': note('NOT_FAVOURABLE', 'Unfavourable (胥吏, J2:127). J2:127 clauses 7 and 14 name the malefics; they are applied as counter-conditions to the favourable Tử Vi Mệnh entries (EX-4).'),
    'CSI-v1-tu_vi-menh-19|malefic': note('NOT_FAVOURABLE', 'Unfavourable (為臣失義, J2:138). J2:138 names no malefic.'),
    'CSI-v1-tu_vi-menh-18|malefic': note('OPEN_SPEC_QUESTION', 'MIXED (富而不貴, J2:138) with no exclusion, while the other MIXED entries (tu_vi-menh-05, tu_vi-quan_loc-06, thien_phu-phuc_duc-03) carry the malefic counter-conditions. Reported as a spec defect; the trees are not changed here.'),
    'CSI-v1-thien_phu-menh-12|birth_stem': note('SAME_LINE_OTHER_CLAUSE', 'J2:237 attaches stems to its branch-grade sentences (candidates thien_phu-menh-01 to -03); the four-sát clause (J2:237 clause 11, J2:246) names no stem.'),
    'CSI-v1-thien_phu-menh-13|birth_stem': note('OTHER_CLAUSE', 'J2:246 (Địa Không / Địa Kiếp verse) names no stem; the stems are on J2:237 and the branch lines J2:238 to J2:242.'),
    'CSI-v1-tu_vi-menh-10|birth_stem': note('OTHER_CLAUSE', 'J2:127 (Lộc Tồn clause) names no stem; the stems are on the branch lines J2:128 to J2:134.'),
    'CSI-v1-tu_vi-menh-11|birth_stem': note('OTHER_CLAUSE', 'J2:127 (胥吏 clause) names no stem; the stems are on the branch lines J2:128 to J2:134 (the Sửu/Mùi grade is candidate tu_vi-menh-09, MX-03).'),
    'CSI-v1-tu_vi-menh-16|birth_stem': note('OTHER_CLAUSE', 'J2:137 (four-sát verse) names no stem; the stems are on the branch lines J2:128 to J2:134.'),
    'CSI-v1-tu_vi-menh-18|birth_stem': note('OTHER_CLAUSE', 'J2:138 (verse) names no stem; the stems are on the branch lines J2:128 to J2:134.'),
    'CSI-v1-tu_vi-menh-19|birth_stem': note('OTHER_CLAUSE', 'J2:138 (verse) names no stem; the stems are on the branch lines J2:128 to J2:134.'),
    'CSI-v1-tu_vi-menh-22|birth_stem': note('OTHER_CLAUSE', 'The Hỏa Tinh clause of the Tham Lang line J2:274 names no stem; its stem sentence (Ất, Tân, Kỷ) is candidate tu_vi-menh-21. The Tử Vi stems are on J2:128 to J2:134.'),
    'CSI-v1-tu_vi-menh-23|birth_stem': note('OTHER_CLAUSE', 'The Thiên Tướng line J2:316 names no stem; the Tử Vi stems are on the branch lines J2:128 to J2:134.')
});

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const lf = (text) => text.replace(/\r\n?/g, '\n');
const readJson = (root, rel) => JSON.parse(readFileSync(join(root, rel), 'utf8'));

/**
 * Deterministic rendering: the profile header and each entry's top-level keys one per line, every deeper value
 * (trees, locator lists, qualifiers) on one line.
 */
export function renderProfile(profile) {
    const head = Object.entries(profile).filter(([k]) => k !== 'entries').map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
    const entries = profile.entries.map((e) => `    {\n${Object.entries(e).map(([k, v]) => `      ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n    }`);
    return `{\n${head.join(',\n')},\n  "entries": [${entries.length ? `\n${entries.join(',\n')}\n  ` : ''}]\n}\n`;
}

const dataNodes = (v) => (v && typeof v === 'object' ? 1 + Object.values(v).reduce((a, x) => a + dataNodes(x), 0) : 1);

/** Build the profile and run every check. Returns { profile, text, problems, lint, catalog, stats } (plain data). */
export function buildContextualProfile({ root = ROOT } = {}) {
    const problems = [];
    const specsText = lf(readFileSync(join(root, SPECS_PATH), 'utf8'));
    const specs = JSON.parse(specsText);
    if (specs.schema !== SPECS_SCHEMA) problems.push(`${SPECS_PATH}: schema must be ${SPECS_SCHEMA}`);
    const j2File = specs.sources?.J2?.path;
    const ready = (specs.candidates || []).filter((c) => c.classification === 'PILOT_READY');
    const ids = new Set();
    for (const c of specs.candidates || []) {
        if (ids.has(c.id)) problems.push(`${c.id}: duplicate candidate id`);
        ids.add(c.id);
        if (c.classification === 'PILOT_READY' && !c.entryDraft) problems.push(`${c.id}: PILOT_READY without entryDraft`);
        if (c.classification !== 'PILOT_READY' && Object.hasOwn(c, 'entryDraft')) problems.push(`${c.id}: ${c.classification} candidate carries an entryDraft`);
    }
    const entries = ready.filter((c) => c.entryDraft).map((c) => {
        const d = c.entryDraft;
        if (d.entryId !== c.id || d.starId !== c.starId || d.palaceRole !== c.palaceRole) problems.push(`${c.id}: entryDraft identity differs from the candidate`);
        if (d.enabled !== false || c.enabled !== false) problems.push(`${c.id}: the spec must keep the entry disabled`);
        if (JSON.stringify(d.condition) !== JSON.stringify(c.condition) || JSON.stringify(d.exclusion) !== JSON.stringify(c.exclusion)) problems.push(`${c.id}: entryDraft trees differ from the candidate trees`);
        if (d.valence !== c.statement?.valence || d.scope !== c.scope?.code) problems.push(`${c.id}: entryDraft valence or scope differs from the candidate`);
        const entry = structuredClone(d);
        entry.editorialRef = c.id;
        entry.enabled = false;
        const fix = QUALIFIER_FIXES[c.id];
        if (fix) {
            if (entry.qualifiers?.[fix.qualifier]?.status !== fix.from) problems.push(`${c.id}: QUALIFIER_FIXES expects ${fix.qualifier} ${fix.from}, the draft says ${entry.qualifiers?.[fix.qualifier]?.status} (stale fix)`);
            const evidence = fix.evidenceLines.map((line) => entry.locators.findIndex((l) => l.file === j2File && l.line === line));
            if (evidence.some((k) => k < 0)) problems.push(`${c.id}: a QUALIFIER_FIXES evidence line is not among the entry's J2 locators`);
            entry.qualifiers[fix.qualifier] = { status: fix.status, evidence };
        }
        return entry;
    });
    for (const id of Object.keys(QUALIFIER_FIXES)) if (!ready.some((c) => c.id === id)) problems.push(`${id}: QUALIFIER_FIXES names no PILOT_READY candidate`);
    const by = specs.producedBy || {};
    const profile = {
        profileId: 'b3-contextual-stars', version: 'v1', status: 'PROVISIONAL_INTERNAL_CONTEXTUAL', authority: AUTHORITY,
        researchRef: 'docs/knowledge/research/contextual-stars-v1', schoolTablesRef: 'tu-hoa-school-tables/v1',
        generatedFrom: { specs: SPECS_PATH, specsLfSha256: sha256(specsText), generator: GENERATOR_PATH },
        verdictProvenance: {
            boardVerdict: VERDICT_PROVENANCE_SOURCE, confidence: VERDICT_PROVENANCE_SOURCE,
            proposedBy: `Worker ${String(by.worker || 'B').split(' ')[0]} (${by.model || 'unknown model'}, ${by.date || 'undated'}, branch ${by.branch || 'unknown'})`,
            boardRuling: null, note: VERDICT_NOTE
        },
        retiredEntryIds: [],
        entries
    };
    const v = validateContextualProfile(profile);
    if (!v.ok) problems.push(...v.errors.map((e) => `profile: ${e}`));
    if (entries.some((e) => e.enabled !== false)) problems.push('profile: every entry must be disabled');

    // Quality linter on the real profile with the real research catalog.
    const catalog = researchQualifierCatalog(readJson(root, QUALIFIERS_PATH));
    if (!catalog.ok) problems.push(...catalog.errors.map((e) => `${QUALIFIERS_PATH}: ${e}`));
    const lint = v.ok && catalog.ok ? lintContextualProfile(profile, { qualifierCatalog: catalog.rows }) : { ok: false, errors: ['not run'], findings: [], counts: {} };
    if (!lint.ok) problems.push(...lint.errors.map((e) => `lint: ${e}`));
    for (const f of lint.findings) if (f.severity === 'BLOCKER') problems.push(`lint BLOCKER ${f.code} ${f.entryIds.join(',')}`);
    const warned = new Set(lint.findings.filter((f) => f.code === 'MISSING_QUALIFIER').map((f) => `${f.entryIds[0]}|${f.detail.qualifier}`));
    for (const k of warned) if (!QUALIFIER_NOTES[k]) problems.push(`lint MISSING_QUALIFIER ${k}: no classification in QUALIFIER_NOTES`);
    for (const k of Object.keys(QUALIFIER_NOTES)) if (!warned.has(k)) problems.push(`QUALIFIER_NOTES ${k}: no longer matches a warning (stale note)`);
    for (const [k, n] of Object.entries(QUALIFIER_NOTES)) {
        const e = entries.find((x) => x.entryId === k.split('|')[0]);
        if (n.category === 'NOT_FAVOURABLE' && e && e.valence !== 'UNFAVOURABLE') problems.push(`QUALIFIER_NOTES ${k}: NOT_FAVOURABLE needs an UNFAVOURABLE entry`);
    }
    const stats = { entries: entries.length, dataNodes: dataNodes(profile), maxEntryDataNodes: Math.max(0, ...entries.map(dataNodes)), bounds: { ...CONTEXTUAL_BOUNDS } };
    if (stats.entries > CONTEXTUAL_BOUNDS.entries || stats.dataNodes > CONTEXTUAL_BOUNDS.nodes) problems.push('profile exceeds the contextual bounds');
    return { profile, text: renderProfile(profile), problems, lint, catalog, stats };
}

function main(argv) {
    const write = argv.includes('--write');
    const check = argv.includes('--check');
    if (write && check) { console.error('Use either --write or --check, not both.'); return 2; }
    const { text, problems, lint, stats } = buildContextualProfile();
    console.log(`entries ${stats.entries}; data nodes ${stats.dataNodes} (max per entry ${stats.maxEntryDataNodes}); bounds ${stats.bounds.entries} entries / ${stats.bounds.nodes} nodes`);
    console.log(`lint ${JSON.stringify(lint.counts)}; MISSING_QUALIFIER classified ${Object.keys(QUALIFIER_NOTES).length}; qualifier fixes ${Object.keys(QUALIFIER_FIXES).length}`);
    if (problems.length) console.error(`problems:\n${problems.join('\n')}`);
    const file = join(ROOT, PROFILE_PATH);
    if (write) {
        if (problems.length) { console.error('not written'); return 1; }
        writeFileSync(file, text);
        console.log(`wrote ${PROFILE_PATH}`);
        return 0;
    }
    if (check) {
        if (!existsSync(file)) problems.push(`${PROFILE_PATH}: missing (run --write)`);
        else if (lf(readFileSync(file, 'utf8')) !== text) problems.push(`${PROFILE_PATH}: differs from the generated profile (run --write)`);
        if (problems.length) { console.error(problems.join('\n')); return 1; }
        console.log('contextual profile OK');
        return 0;
    }
    return problems.length ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    process.exitCode = main(process.argv.slice(2));
}
