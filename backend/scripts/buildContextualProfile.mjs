#!/usr/bin/env node
// Builds the contextual star profile b3-contextual-stars/v2 from the V2 specs (internal; engineering only).
// Spec: docs/engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md §3. Policy: docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md.
//
// Input (read only): docs/knowledge/research/contextual-stars-v2/SPECS.json (schema b3.contextual-specs/2, Worker B).
// Every candidate of an encodable class (ELIGIBLE_CONTEXTUAL_CANDIDATE, CONDITIONAL_CANDIDATE, SOURCE_DISPUTED,
// POLICY_RESTRICTED_FROM_PUBLICATION) carries `entryDraft` in the b3-contextual-stars/v2 entry shape; it becomes exactly
// one entry, in spec order, with its keys in the canonical order:
//   - enabled stays false (assertCommittedContextualProfile refuses anything else);
//   - editorialRef is set to the candidate id (the key of the V2 inputs/editorial-vi.json);
//   - QUALIFIER_FIXES below are the only other changes, each justified by a field of the same spec candidate.
// OPERAND_BLOCKED and EVIDENCE_INSUFFICIENT candidates carry no draft and give no entry.
// Cross-checks against the specs: the candidate labels (classification, polarity, publicationRestriction, claimRef)
// equal the draft's; origin (V1_READY | V1_PROMOTED | V2_NEW) agrees with the id generation and with the frozen V1
// packet (contextual-stars-v1/PILOT_SPECS.json): V1_READY was PILOT_READY there, V1_PROMOTED was EXCLUDED, V2_NEW has
// a CSI-v2 id and no v1Ref; the star is one of the pilot stars; every claimRef resolves in CLAIMS.json when that file
// exists; no spec or reclassification record is blocked for a topic (TOPIC_EXCLUSION_REASON).
// The profile records the LF sha256 of the specs (generatedFrom) and that boardVerdict / confidence are an AI
// proposal with no board ruling (verdictProvenance). The output is deterministic, so the committed file can never
// drift from the specs: --check fails when it does.
//
// The generator also runs the quality linter on the real profile with the real research qualifier catalog
// (contextualQuality.researchQualifierCatalog over the V1 QUALIFIERS.json, which covers the 14 x 12 grid): no
// BLOCKER is allowed, and every MISSING_QUALIFIER warning must carry a classification in QUALIFIER_NOTES (and every
// note must still match one).
//
// Modes: (default) print a summary; --write write the profile (only when every check passes); --check exit 1 when
// the committed profile differs from the generated one or a check fails.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    CONTEXTUAL_BOUNDS, CONTEXTUAL_ENTRY_KEYS, CONTEXTUAL_PROFILE_ID, CONTEXTUAL_PROFILE_VERSION, CONTEXTUAL_STATUS, ENCODABLE_CLASSIFICATIONS, CLASSIFICATIONS,
    VERDICT_PROVENANCE_SOURCE, validateContextualProfile
} from '../src/knowledge/semantics/contextualProfile.js';
import { lintContextualProfile, researchQualifierCatalog, sexScopesFromLines, topicExclusionFindings } from '../src/knowledge/semantics/contextualQuality.js';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const PROFILE_PATH = 'backend/src/knowledge/semantics/profiles/b3-contextual-stars.v2.json';
export const RESEARCH_REF = 'docs/knowledge/research/contextual-stars-v2';
export const SPECS_PATH = `${RESEARCH_REF}/SPECS.json`;
export const CLAIMS_PATH = `${RESEARCH_REF}/CLAIMS.json`;
export const RECLASSIFICATION_PATH = `${RESEARCH_REF}/RECLASSIFICATION.json`;
export const V1_SPECS_PATH = 'docs/knowledge/research/contextual-stars-v1/PILOT_SPECS.json';
export const QUALIFIERS_PATH = 'docs/knowledge/research/contextual-stars-v1/QUALIFIERS.json';
export const GENERATOR_PATH = 'backend/scripts/buildContextualProfile.mjs';
export const SPECS_SCHEMA = 'b3.contextual-specs/2';
/** The pilot stars of the contextual profile (V1: Tử Vi, Thiên Phủ; V2 adds Thiên Đồng). */
export const CONTEXTUAL_PILOT_STARS = Object.freeze(['thien_dong', 'thien_phu', 'tu_vi']);
/**
 * V1_READY: a V1 PILOT_READY candidate carried over. V1_PROMOTED: a V1 exclusion reclassified into the V2 vocabulary
 * (encodable or not). V1_EXCLUDED_CARRIED: a V1 exclusion still blocked (never encodable). V2_NEW: a new candidate.
 */
export const ORIGINS = Object.freeze(['V1_READY', 'V1_PROMOTED', 'V1_EXCLUDED_CARRIED', 'V2_NEW']);
const LABELS = ['classification', 'polarity', 'publicationRestriction', 'claimRef'];

const AUTHORITY = 'PROVISIONAL INTERNAL contextual star candidates for engineering evaluation only. Not human, classical-expert, Source Review, board or owner approval, and not a publication or release grant. Every entry is disabled and withheld; nothing here is read by eligibility, the pipeline, public output or any route.';
const VERDICT_NOTE = 'boardVerdict and confidence are copied from the V2 specs, where they are AI proposals (Worker B). This is not a board ruling: no board, owner, Source Review or classical expert has ruled on any entry, and no entry is approved.';

/**
 * Qualifier corrections to B's drafts. Only a qualifier status whose evidence the same spec candidate already states
 * may be corrected; the trees are never changed. Each fix names the J2 lines whose locators become the evidence.
 */
export const QUALIFIER_FIXES = Object.freeze({
});

/**
 * Classification of every MISSING_QUALIFIER warning that remains: the research catalog is cell level (star x palace),
 * an entry is clause level. Categories:
 *   OTHER_CLAUSE           the cell states the qualifier only in clauses this entry does not encode; its own clause states none
 *   SAME_LINE_OTHER_CLAUSE the entry's primary line carries the qualifier, but in another clause of that line
 *   NOT_FAVOURABLE         a malefic counter-condition is applied only against a favourable reading (spec rule EX-5);
 *                          this entry's verdict is unfavourable, so a malefic cannot withhold it
 *   MALEFIC_CASE           a favourable clause whose own condition requires the malefic (e.g. 火貪, Tham Lang with Hỏa
 *                          Tinh): the malefic is the case itself, so no malefic counter-condition applies
 *   CITED_DISPUTE          the cell's qualifier is in another clause the entry does not import; an entry dispute cites it
 *   CROSS_TEXT_DISPUTE     the cell's qualifier is stated by another text; the entry records it as a dispute citing that
 *                          clause instead of importing it (Lead ruling, CIV2)
 *   OPEN_SPEC_QUESTION     not settled by the spec; reported to the Lead as a spec defect
 * The research catalog (V1 QUALIFIERS.json) is J2 cell level; a J3 clause (unregistered edition) states its own
 * qualifiers only, so a J2 cell qualifier is OTHER_CLAUSE for it.
 */
const note = (category, text) => Object.freeze({ category, text });
export const QUALIFIER_NOTES = Object.freeze({
    // V2 (Contextual Interpretation V2): carried-over V1 exclusions now encoded, and the Thiên Đồng pilot.
    'CSI-v1-thien_phu-menh-12|birth_stem': note('SAME_LINE_OTHER_CLAUSE', 'Its clauses are J2:246 and J2:237 clause 11 (four sát); the cell stems are J2:237 clauses 13, 15, 18 and the branch lines J2:238 to J2:242.'),
    'CSI-v1-thien_phu-menh-13|birth_stem': note('OTHER_CLAUSE', 'J2:246 (Địa Không / Địa Kiếp clause) names no stem; the stems are on J2:237 and the branch lines J2:238 to J2:242.'),
    'CSI-v1-tu_vi-menh-04|malefic': note('NOT_FAVOURABLE', 'Unfavourable (成敗帶疾, J2:129). The cell names malefics only at J2:127 clauses 7 and 14, J2:137, J2:139 and J2:142.'),
    'CSI-v1-tu_vi-menh-16|birth_stem': note('OTHER_CLAUSE', 'J2:137 (counter-verse) names no stem; the stems are on the branch lines J2:128 to J2:134.'),
    'CSI-v1-tu_vi-menh-19|birth_stem': note('OTHER_CLAUSE', 'J2:138 (verse) names no stem; the stems are on the branch lines J2:128 to J2:134.'),
    'CSI-v1-tu_vi-menh-19|malefic': note('NOT_FAVOURABLE', 'Unfavourable (J2:138). The cell names malefics only at J2:127 clauses 7 and 14, J2:137, J2:139 and J2:142.'),
    'CSI-v1-tu_vi-menh-20|birth_stem': note('OTHER_CLAUSE', 'J2:139 (counter-verse) names no stem; the stems are on the branch lines J2:128 to J2:134.'),
    'CSI-v1-tu_vi-menh-22|birth_stem': note('OTHER_CLAUSE', 'The Tham Lang line J2:274 names no stem; the Tử Vi stems are on the branch lines J2:128 to J2:134.'),
    'CSI-v2-thien_dong-menh-05|malefic': note('NOT_FAVOURABLE', 'Unfavourable (J2:201). The cell names malefics at J2:201 clause 12 and J2:211 clause 1.'),
    'CSI-v2-thien_dong-menh-14|malefic': note('NOT_FAVOURABLE', 'Unfavourable (J2:206). The cell names malefics at J2:201 clause 12 and J2:211 clause 1.'),
    'CSI-v2-thien_dong-menh-28|malefic': note('NOT_FAVOURABLE', 'Unfavourable (J3:305). The J2 cell names malefics at J2:201 clause 12 and J2:211 clause 1.'),
    'CSI-v2-thien_dong-menh-29|malefic': note('CROSS_TEXT_DISPUTE', 'Favourable J3:305 (Đinh, Mệnh at Tuất); J3 states no malefic. The J2 counter-verses (J2:201 clause 12, J2:211 clause 1) are not imported (Lead ruling): an entry SOURCE_CONFLICT dispute cites them (DSP-57), so FAVOURABLE_IGNORES_MALEFIC is an explained WARNING.'),
    'CSI-v2-thien_dong-menh-32|birth_stem': note('OTHER_CLAUSE', 'J3:313 states its own reading; the J2 cell stems are J2:201 clauses 5, 10, 11 and the branch lines J2:202 to J2:207.'),
    // SPECS revisions 3 to 5 (Reviewer D fixes, DSP-58 sex scope, the thien_phu-menh-16 split, J2:367, the menh-22 split).
    'CSI-v1-tu_vi-phu_the-06|malefic': note('OTHER_CLAUSE', 'J2:591 (the older-wife verse, male) names no malefic; the cell malefic clause is J2:577 clause 4 (破軍同刑克 … 加羊陀火鈴亦刑).'),
    'CSI-v2-thien_dong-dien_trach-01|brightness': note('SAME_LINE_OTHER_CLAUSE', 'J2:771 clause 3 (太陰同入廟大富) is the Thái Âm pair sub-clause; the opening 天同先少後多 states no grade.'),
    'CSI-v2-thien_dong-menh-22|birth_stem': note('OTHER_CLAUSE', 'J2:213 (女命 verse) names no stem; the stems are on the table lines J2:201 to J2:207.'),
    'CSI-v2-thien_dong-menh-22|malefic': note('CITED_DISPUTE', 'Female J2:213 first line. J2:211 clause 1 is male-scoped (DSP-58, not applied); J2:201 clause 12 is recorded as a SOURCE_CONFLICT entry dispute citing it (revision 5), so FAVOURABLE_IGNORES_MALEFIC is explained.'),
    'CSI-v2-thien_dong-menh-23|birth_stem': note('OTHER_CLAUSE', 'J2:214 (女命 verse) names no stem; the stems are on the table lines J2:201 to J2:207.'),
    'CSI-v2-thien_dong-menh-23|malefic': note('NOT_FAVOURABLE', 'Unfavourable (J2:214 淫巧容). The cell names malefics at J2:201 clause 12 and the male J2:211 clause 1.'),
    'CSI-v2-thien_dong-menh-33|birth_stem': note('OTHER_CLAUSE', 'J2:213 (女命 verse, second line) names no stem; the stems are on the table lines J2:201 to J2:207.'),
    'CSI-v2-thien_dong-menh-33|malefic': note('CITED_DISPUTE', 'Female J2:213 second line. J2:211 clause 1 is male-scoped (DSP-58); J2:201 clause 12 is a cited SOURCE_CONFLICT entry dispute (revision 5).'),
    // SPECS revision 6 (Reviewer D pass 2, N2: the J2:201 女命 若居巳亥 clause, DSP-66).
    'CSI-v2-thien_dong-menh-08|birth_stem': note('SAME_LINE_OTHER_CLAUSE', 'Its J2:201 女命 clause (若居巳亥 雖美而淫) names no stem; the stems are J2:201 clauses 5, 10, 11 and the table lines J2:202 to J2:207.'),
    'CSI-v2-thien_dong-menh-08|malefic': note('SAME_LINE_OTHER_CLAUSE', 'MIXED (雖美而淫), not favourable. Its J2:201 女命 clause names no malefic; the cell malefic clauses are J2:201 clause 12 (Hợi, Canh) and the male J2:211 clause 1.'),
    'CSI-v2-thien_phu-menh-01|birth_stem': note('SAME_LINE_OTHER_CLAUSE', 'Its J2:237 clause (會合 好詐) names no stem; the stems are J2:237 clauses 13, 15, 18 and the branch lines J2:238 to J2:242.'),
    'CSI-v2-thien_phu-menh-02|birth_stem': note('SAME_LINE_OTHER_CLAUSE', 'Its J2:237 female clause (旺夫益子) names no stem; the stems are J2:237 clauses 13, 15, 18 and J2:238 to J2:242.'),
    'CSI-v2-thien_phu-menh-03|birth_stem': note('SAME_LINE_OTHER_CLAUSE', 'Its J2:237 female clause (命婦) names no stem; the stems are J2:237 clauses 13, 15, 18 and J2:238 to J2:242.'),
    'CSI-v2-thien_phu-menh-04|birth_stem': note('OTHER_CLAUSE', 'J2:249 (女命 verse) names no stem; the stems are on J2:237 and the branch lines J2:238 to J2:242.'),
    'CSI-v2-tu_vi-menh-01|birth_stem': note('OTHER_CLAUSE', 'The Phá Quân line J2:367 names no stem; the Tử Vi stems are on the branch lines J2:128 to J2:134.'),
    'CSI-v2-tu_vi-menh-01|malefic': note('NOT_FAVOURABLE', 'Unfavourable (一生貧士, J2:367). The cell names malefics at J2:127 clauses 7 and 14 and in the male verses J2:137 and J2:139.'),
    // V1 pilot entries, unchanged.
    'CSI-v1-thien_phu-menh-03|malefic': note('NOT_FAVOURABLE', 'Unfavourable (有始無終). The four sát of J2:237 clause 11 are candidate thien_phu-menh-12; J2:246 and J2:249 are verses of other readings.'),
    'CSI-v1-tu_vi-menh-02|malefic': note('NOT_FAVOURABLE', 'Unfavourable (不耐久, J2:128). The cell names malefics only at J2:127 clauses 7 and 14, J2:137, J2:139 and J2:142.'),
    'CSI-v1-tu_vi-menh-11|malefic': note('NOT_FAVOURABLE', 'Unfavourable (胥吏, J2:127). J2:127 clauses 7 and 14 name the malefics; they are applied as counter-conditions to the favourable Tử Vi Mệnh entries (EX-4).'),
    'CSI-v1-tu_vi-menh-10|birth_stem': note('OTHER_CLAUSE', 'J2:127 (Lộc Tồn clause) names no stem; the stems are on the branch lines J2:128 to J2:134.'),
    'CSI-v1-tu_vi-menh-11|birth_stem': note('OTHER_CLAUSE', 'J2:127 (胥吏 clause) names no stem; the stems are on the branch lines J2:128 to J2:134 (the Sửu/Mùi grade is candidate tu_vi-menh-09, AG-19).'),
    'CSI-v1-tu_vi-menh-18|birth_stem': note('OTHER_CLAUSE', 'J2:138 (verse) names no stem; the stems are on the branch lines J2:128 to J2:134.'),
    'CSI-v1-tu_vi-menh-23|birth_stem': note('OTHER_CLAUSE', 'The Thiên Tướng line J2:316 names no stem; the Tử Vi stems are on the branch lines J2:128 to J2:134.')
});

/**
 * INTERIM (Reviewer D M1), now EMPTY: SPECS revisions 3 and 4 removed all 14 cycles of revision 2, and every entry
 * expired. It must stay empty at the PR (Lead ruling). Former use: exclusion cycles reported to the Lead and pending
 * Worker B's SPECS fix. The linter still reports each as a BLOCKER (and the report lists them); only the generator
 * lets these exact pairs through, so the committed profile stays the SPECS encoding. Any other cycle refuses, and a
 * listed pair that no longer cycles must be removed (stale entry), so the list can only shrink.
 */
export const PENDING_EXCLUSION_CYCLES = Object.freeze([]);

/**
 * INTERIM (Reviewer D round): Worker A's editorial round 3 (160 entries) cleared every finding listed here (48 at
 * revision 5); SPECS revision 6 lists five new ones pending A. Former use: editorial findings keyed `${code}|${entryIds}` (EDITORIAL_TEXT_MISSING|id,
 * EDITORIAL_EXTRA|id, editorial BLOCKERs) pending A's fix. The report fails on a listed item that is gone, so the list
 * can only shrink, and it must stay empty at the PR (Lead ruling).
 */
export const PENDING_EDITORIAL_FINDINGS = Object.freeze([
    // SPECS revision 6 (Reviewer D pass 2: H4d, N2), pending Worker A's editorial: two new drafts without text, and
    // three entries now SOURCE_DISPUTED in the REPORT_BOTH group MX-29 whose editorial label still says otherwise.
    'EDITORIAL_TEXT_MISSING|CSI-v2-thien_dong-menh-03',
    'EDITORIAL_TEXT_MISSING|CSI-v2-thien_dong-menh-08',
    'EDITORIAL_LABEL_MISMATCH|CSI-v2-thien_dong-menh-02',
    'EDITORIAL_LABEL_MISMATCH|CSI-v2-thien_dong-menh-12',
    'EDITORIAL_LABEL_MISMATCH|CSI-v2-thien_dong-menh-22'
]);

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const lf = (text) => text.replace(/\r\n?/g, '\n');
const readJson = (root, rel) => JSON.parse(readFileSync(join(root, rel), 'utf8'));
const readOptionalJson = (root, rel) => (existsSync(join(root, rel)) ? readJson(root, rel) : null);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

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

/** Claim ids of a CLAIMS.json-like document (claims[].claimRef | id | claimId). */
export function claimIdsOf(doc) {
    const list = Array.isArray(doc?.claims) ? doc.claims : [];
    return new Set(list.flatMap((c) => [c?.claimRef, c?.id, c?.claimId].filter((x) => typeof x === 'string')));
}

/**
 * The claim strength per candidate, for OVERSTATED_STRENGTH: the spec's statement.strength when B gives it, otherwise
 * the Layer A claim's strength (CLAIMS.json claims[].strength, by claimRef) when that file is present. A candidate with
 * neither is left out (the check is skipped for it).
 */
export function strengthsOf(specs, claims = null) {
    const byClaim = new Map([...(Array.isArray(claims?.claims) ? claims.claims : []), ...(Array.isArray(specs.claims) ? specs.claims : [])].flatMap((c) => [c?.claimRef, c?.id, c?.claimId].filter((x) => typeof x === 'string').map((id) => [id, c.strength])));
    const out = {};
    for (const c of specs.candidates || []) {
        const s = typeof c.statement?.strength === 'string' ? c.statement.strength : byClaim.get(c.claimRef);
        if (typeof s === 'string' && /^[A-Z][A-Z_]{1,31}$/.test(s)) out[c.id] = s;
    }
    return out;
}

/**
 * Check the V2 specs and build the profile. Pure over its inputs: `specsText` (LF), the frozen V1 specs, the research
 * qualifier catalog document and the optional CLAIMS / RECLASSIFICATION documents. Returns
 * { profile, text, problems, lint, catalog, topic, stats } (plain data).
 */
export function buildFromSpecs(specsText, { v1Specs, qualifiers, claims = null, reclassification = null, specsPath = SPECS_PATH, sexScopes = {}, pendingCycles = PENDING_EXCLUSION_CYCLES } = {}) {
    const problems = [];
    let specs;
    try { specs = JSON.parse(specsText); } catch { return { profile: null, text: '', problems: [`${specsPath}: not valid JSON`], lint: null, catalog: null, topic: null, stats: null }; }
    if (specs.schema !== SPECS_SCHEMA) problems.push(`${specsPath}: schema must be ${SPECS_SCHEMA}`);
    const j2File = specs.sources?.J2?.path;
    const candidates = Array.isArray(specs.candidates) ? specs.candidates : [];
    if (!candidates.length) problems.push(`${specsPath}: candidates must be a non-empty list`);
    const v1 = new Map((v1Specs?.candidates || []).map((c) => [c.id, c]));
    // Layer A claims: CLAIMS.json (Worker A, Tử Vi and Thiên Phủ) plus the specs' own `claims` (Worker B, Thiên Đồng).
    const claimIds = claims || Array.isArray(specs.claims) ? new Set([...(claims ? claimIdsOf(claims) : []), ...claimIdsOf(specs)]) : null;
    const ids = new Set();
    for (const c of candidates) {
        if (ids.has(c.id)) problems.push(`${c.id}: duplicate candidate id`);
        ids.add(c.id);
        const m = /^CSI-(v[12])-([a-z][a-z0-9_]*)-([a-z][a-z0-9_]*)-\d{2}$/.exec(c.id ?? '');
        if (!m || m[2] !== c.starId || m[3] !== c.palaceRole) problems.push(`${c.id}: id must be CSI-v1|v2-<starId>-<palaceRole>-<nn>`);
        if (!CONTEXTUAL_PILOT_STARS.includes(c.starId)) problems.push(`${c.id}: star ${c.starId} is not a pilot star (${CONTEXTUAL_PILOT_STARS.join(', ')})`);
        if (!CLASSIFICATIONS.includes(c.classification)) problems.push(`${c.id}: classification ${c.classification} is not in the policy §3 vocabulary`);
        const encodable = ENCODABLE_CLASSIFICATIONS.includes(c.classification);
        if (encodable && !c.entryDraft) problems.push(`${c.id}: ${c.classification} without entryDraft`);
        if (!encodable && Object.hasOwn(c, 'entryDraft')) problems.push(`${c.id}: ${c.classification} candidate carries an entryDraft`);
        if (!ORIGINS.includes(c.origin)) problems.push(`${c.id}: origin must be ${ORIGINS.join('|')}`);
        else if (c.origin === 'V2_NEW') {
            if (m && m[1] !== 'v2') problems.push(`${c.id}: a V2_NEW candidate has a CSI-v2 id`);
            // A V2_NEW candidate split out of a V1 candidate (revision 3: thien_phu-menh-16) may name it as provenance.
            if (c.v1Ref !== null && !v1.has(c.v1Ref)) problems.push(`${c.id}: a V2_NEW candidate has v1Ref null or the V1 candidate it was split from`);
        } else {
            if (m && m[1] !== 'v1') problems.push(`${c.id}: a ${c.origin} candidate keeps its CSI-v1 id`);
            const old = typeof c.v1Ref === 'string' ? v1.get(c.v1Ref) : null;
            if (!old) problems.push(`${c.id}: v1Ref must name a candidate of ${V1_SPECS_PATH}`);
            else {
                if (c.v1Ref !== c.id) problems.push(`${c.id}: v1Ref ${c.v1Ref} differs from the kept id`);
                if (c.origin === 'V1_READY' && old.classification !== 'PILOT_READY') problems.push(`${c.id}: V1_READY but V1 classified it ${old.classification}`);
                if (['V1_PROMOTED', 'V1_EXCLUDED_CARRIED'].includes(c.origin) && old.classification !== 'EXCLUDED') problems.push(`${c.id}: ${c.origin} but V1 classified it ${old.classification}`);
                if (c.origin === 'V1_EXCLUDED_CARRIED' && ENCODABLE_CLASSIFICATIONS.includes(c.classification)) problems.push(`${c.id}: V1_EXCLUDED_CARRIED cannot be encodable (use V1_PROMOTED)`);
            }
        }
        if (claimIds && typeof c.claimRef === 'string' && !claimIds.has(c.claimRef)) problems.push(`${c.id}: claimRef ${c.claimRef} is not in ${CLAIMS_PATH}`);
    }
    const encodable = candidates.filter((c) => ENCODABLE_CLASSIFICATIONS.includes(c.classification) && c.entryDraft);
    const entries = encodable.map((c) => {
        const d = c.entryDraft;
        const extra = Object.keys(d).filter((k) => !CONTEXTUAL_ENTRY_KEYS.includes(k));
        if (extra.length) problems.push(`${c.id}: entryDraft has unknown keys ${extra.join(', ')}`);
        if (d.entryId !== c.id || d.starId !== c.starId || d.palaceRole !== c.palaceRole) problems.push(`${c.id}: entryDraft identity differs from the candidate`);
        if (d.enabled !== false || c.enabled !== false) problems.push(`${c.id}: the spec must keep the entry disabled`);
        if (!same(d.condition, c.condition) || !same(d.exclusion, c.exclusion)) problems.push(`${c.id}: entryDraft trees differ from the candidate trees`);
        if (d.valence !== c.statement?.valence || d.scope !== c.scope?.code) problems.push(`${c.id}: entryDraft valence or scope differs from the candidate`);
        for (const k of LABELS) if (!same(d[k], c[k])) problems.push(`${c.id}: entryDraft ${k} differs from the candidate`);
        const entry = Object.fromEntries(CONTEXTUAL_ENTRY_KEYS.map((k) => [k, structuredClone(d[k])]));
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
    for (const id of Object.keys(QUALIFIER_FIXES)) if (!encodable.some((c) => c.id === id)) problems.push(`${id}: QUALIFIER_FIXES names no encodable candidate`);
    const by = specs.producedBy || {};
    const profile = {
        profileId: CONTEXTUAL_PROFILE_ID, version: CONTEXTUAL_PROFILE_VERSION, status: CONTEXTUAL_STATUS, authority: AUTHORITY,
        researchRef: RESEARCH_REF, schoolTablesRef: 'tu-hoa-school-tables/v1',
        generatedFrom: { specs: specsPath, specsLfSha256: sha256(specsText), generator: GENERATOR_PATH },
        verdictProvenance: {
            boardVerdict: VERDICT_PROVENANCE_SOURCE, confidence: VERDICT_PROVENANCE_SOURCE,
            proposedBy: `Worker ${String(by.worker || 'B').split(' ')[0]} (${by.model || 'unknown model'}, ${by.date || 'undated'}, branch ${by.branch || 'unknown'})`,
            boardRuling: null, note: VERDICT_NOTE
        },
        retiredEntryIds: Array.isArray(specs.retiredEntryIds) ? [...specs.retiredEntryIds] : [],
        entries
    };
    const v = validateContextualProfile(profile);
    if (!v.ok) problems.push(...v.errors.map((e) => `profile: ${e}`));
    if (entries.some((e) => e.enabled !== false)) problems.push('profile: every entry must be disabled');

    // Topic exclusion reasons (Rule F) over the specs and the reclassification record.
    const topic = { specs: topicExclusionFindings(specs), reclassification: reclassification ? topicExclusionFindings(reclassification) : null };
    for (const [name, r] of [['specs', topic.specs], ['reclassification', topic.reclassification]]) {
        if (!r) continue;
        if (!r.ok) problems.push(...r.errors.map((e) => `${name}: ${e}`));
        for (const f of r.findings) problems.push(`${name} BLOCKER TOPIC_EXCLUSION_REASON ${f.entryIds[0]} ${f.detail.field}=${f.detail.reasonCode}`);
    }

    // Quality linter on the real profile with the real research catalog.
    const catalog = researchQualifierCatalog(qualifiers, { sexScopes });
    if (!catalog.ok) problems.push(...catalog.errors.map((e) => `${QUALIFIERS_PATH}: ${e}`));
    const lint = v.ok && catalog.ok ? lintContextualProfile(profile, { qualifierCatalog: catalog.rows, qualifierClauses: catalog.clauses, strengths: strengthsOf(specs, claims) }) : { ok: false, errors: ['not run'], findings: [], counts: {} };
    if (!lint.ok) problems.push(...lint.errors.map((e) => `lint: ${e}`));
    const cycles = lint.findings.filter((f) => f.code === 'EXCLUSION_CYCLE_HIDES_BOTH').map((f) => f.entryIds.join('|'));
    for (const f of lint.findings) {
        if (f.severity !== 'BLOCKER') continue;
        if (f.code === 'EXCLUSION_CYCLE_HIDES_BOTH' && pendingCycles.includes(f.entryIds.join('|'))) continue;
        problems.push(`lint BLOCKER ${f.code} ${f.entryIds.join(',')}`);
    }
    for (const k of pendingCycles) if (!cycles.includes(k)) problems.push(`PENDING_EXCLUSION_CYCLES ${k}: no longer a cycle (remove it)`);
    const warned = new Set(lint.findings.filter((f) => f.code === 'MISSING_QUALIFIER').map((f) => `${f.entryIds[0]}|${f.detail.qualifier}`));
    for (const k of warned) if (!QUALIFIER_NOTES[k]) problems.push(`lint MISSING_QUALIFIER ${k}: no classification in QUALIFIER_NOTES`);
    for (const k of Object.keys(QUALIFIER_NOTES)) if (!warned.has(k)) problems.push(`QUALIFIER_NOTES ${k}: no longer matches a warning (stale note)`);
    for (const [k, n] of Object.entries(QUALIFIER_NOTES)) {
        const e = entries.find((x) => x.entryId === k.split('|')[0]);
        if (n.category === 'NOT_FAVOURABLE' && e && e.valence !== 'UNFAVOURABLE') problems.push(`QUALIFIER_NOTES ${k}: NOT_FAVOURABLE needs an UNFAVOURABLE entry`);
    }
    const stats = { candidates: candidates.length, entries: entries.length, dataNodes: dataNodes(profile), maxEntryDataNodes: Math.max(0, ...entries.map(dataNodes)), bounds: { ...CONTEXTUAL_BOUNDS } };
    if (stats.entries > CONTEXTUAL_BOUNDS.entries || stats.dataNodes > CONTEXTUAL_BOUNDS.nodes) problems.push('profile exceeds the contextual bounds');
    return { profile, text: renderProfile(profile), problems, lint, catalog, topic, stats, claims };
}

/** Build the profile from the committed files under `root` and run every check. */
export function buildContextualProfile({ root = ROOT } = {}) {
    if (!existsSync(join(root, SPECS_PATH))) return { profile: null, text: '', problems: [`${SPECS_PATH}: missing`], lint: null, catalog: null, topic: null, stats: null };
    const qualifiers = readJson(root, QUALIFIERS_PATH);
    return buildFromSpecs(lf(readFileSync(join(root, SPECS_PATH), 'utf8')), {
        v1Specs: readJson(root, V1_SPECS_PATH), qualifiers, sexScopes: catalogSexScopes(qualifiers, root),
        claims: readOptionalJson(root, CLAIMS_PATH), reclassification: readOptionalJson(root, RECLASSIFICATION_PATH)
    });
}

/**
 * DSP-58: the sex scope of every catalog source line, derived from the 男命 / 女命 verse headers of each source file
 * the qualifier catalog names (QUALIFIERS.json sourceFiles: J2, J3). A missing file gives no scope.
 */
export function catalogSexScopes(qualifiers, root = ROOT) {
    const out = {};
    for (const [key, s] of Object.entries(qualifiers?.sourceFiles || {})) {
        if (typeof s?.path !== 'string' || !existsSync(join(root, s.path))) continue;
        out[key] = sexScopesFromLines(lf(readFileSync(join(root, s.path), 'utf8')).split('\n'));
    }
    return out;
}

/** The V2 editorial file (Layer C, Worker A): the key of each entry's editorialRef. */
export const EDITORIAL_FILE = `${RESEARCH_REF}/inputs/editorial-vi.json`;

/** Lint the built profile with the V2 editorial, when the file is present. Returns null without it. */
export function editorialLint(built, { root = ROOT } = {}) {
    const doc = readOptionalJson(root, EDITORIAL_FILE);
    if (!doc || !built.profile) return null;
    const specs = JSON.parse(lf(readFileSync(join(root, SPECS_PATH), 'utf8')));
    const entries = isPlainEntries(doc) ? doc.entries : {};
    const lint = lintContextualProfile(built.profile, { qualifierCatalog: built.catalog.rows, qualifierClauses: built.catalog.clauses, strengths: strengthsOf(specs, built.claims), editorial: entries });
    return { entries: Object.keys(entries).length, ok: lint.ok, errors: lint.errors, counts: lint.counts, blockers: lint.findings.filter((f) => f.severity === 'BLOCKER').map((f) => `${f.code} ${f.entryIds.join(',')}`) };
}
const isPlainEntries = (doc) => doc && typeof doc.entries === 'object' && doc.entries !== null && !Array.isArray(doc.entries);

function main(argv) {
    const write = argv.includes('--write');
    const check = argv.includes('--check');
    if (write && check) { console.error('Use either --write or --check, not both.'); return 2; }
    const built = buildContextualProfile();
    const { text, problems, lint, stats } = built;
    if (stats) {
        console.log(`candidates ${stats.candidates}; entries ${stats.entries}; data nodes ${stats.dataNodes} (max per entry ${stats.maxEntryDataNodes}); bounds ${stats.bounds.entries} entries / ${stats.bounds.nodes} nodes`);
        console.log(`lint ${JSON.stringify(lint.counts)}; MISSING_QUALIFIER classified ${Object.keys(QUALIFIER_NOTES).length}; qualifier fixes ${Object.keys(QUALIFIER_FIXES).length}`);
    }
    if (problems.length) console.error(`problems:\n${problems.join('\n')}`);
    // The V2 editorial (informational here; the report's cross-checks fail on an editorial BLOCKER).
    const ed = editorialLint(built);
    if (ed) console.log(`editorial ${EDITORIAL_FILE}: ${ed.entries} entries; lint ${JSON.stringify(ed.counts)}; editorial blockers ${ed.blockers.length}${ed.blockers.length ? `\n  ${ed.blockers.join('\n  ')}` : ''}`);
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
