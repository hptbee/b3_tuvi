// Independent literal oracle for the eight SAFE_TO_PREPARE domain-expansion candidates
// (DE-P2-01..07, DE-P2-09; docs/knowledge/research/domain-expansion-v1).
//
// Independence: every predicate below is written from the source line itself (the locator in
// LOCATORS, file key J2 = juan2-palace/foundational-family-packet/derived-juan2.txt), the research
// record (CANDIDATES.json) and its errata (ERRATA.md E-1, E-2, E-3). It reads RAW chart boxes as
// produced by calculateTuVi: the host palace is found by its function label, its branch and star
// names are read directly. It does not import or call condition.js, qualifiers.js, conditionEval.js,
// claim eligibility, the candidate profile or the interpretation pipeline to decide a candidate.
// The only pipeline use is the baseline "charts that already have an eligible claim" (647 of 1,152),
// read from interpretationApplicabilityReport() and pinned by its output sha256.
//
// Usage (from backend/):
//   node scripts/domainCandidateOracle.mjs           print the derived report
//   node scripts/domainCandidateOracle.mjs --check   re-derive and compare with the golden file
//   node scripts/domainCandidateOracle.mjs --write   rewrite the derived block of the golden file
//                                                    (hand-authored findings and syntheticCases are kept)
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { fixedCoverageInputs, interpretationApplicabilityReport } from './interpretationApplicability.mjs';

const BACKEND = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = join(BACKEND, '..');
export const GOLDEN_PATH = join(BACKEND, 'test', 'fixtures', 'domainCandidateGolden.json');
const PACKET_DIR = join(REPO, 'docs', 'knowledge', 'research', 'domain-expansion-v1');
const SOURCE_FILES = { J2: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt' };

export const ORACLE_ID = 'b3-domain-candidate-literal-oracle/v1';
export const COHORT_ID = 'solar-1984-1995-monthly15-hours0-6-12-18-sex-v1';

// ---------------------------------------------------------------------------------------------
// Raw box reading
// ---------------------------------------------------------------------------------------------

// Canonical Vietnamese branch labels, index 0 = Tý. The engine spells Tý/Tỵ as Tí/Tị.
export const BRANCHES = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const BRANCH_ALIASES = { 'Tí': 'Tý', 'Tị': 'Tỵ' };
export const PALACE_LABELS = { tai_bach: 'TÀI BẠCH', dien_trach: 'ĐIỀN TRẠCH' };
const STAR_FIELDS = ['majorStars', 'goodStars', 'badStars'];

const nfc = value => String(value).normalize('NFC').trim();

export function branchIndexOf(chiName) {
    const label = nfc(chiName);
    const index = BRANCHES.indexOf(BRANCH_ALIASES[label] || label);
    if (index < 0) throw new Error(`Unknown branch label: ${chiName}`);
    return index;
}

// Star display names carry a brightness suffix such as "(M)"; the name is the part before it.
export function starName(raw) {
    return nfc(raw).replace(/\s*\([^)]*\)\s*$/, '');
}

function boxList(boxes) {
    const list = Array.isArray(boxes) ? boxes : Object.values(boxes || {});
    if (!list.length) throw new Error('No chart boxes');
    return list;
}

function readBox(box) {
    const stars = new Set();
    for (const field of STAR_FIELDS) {
        const value = box[field] ?? [];
        if (!Array.isArray(value)) throw new Error(`Box field ${field} is not a list`);
        for (const raw of value) stars.add(starName(raw));
    }
    return { branchIndex: branchIndexOf(box.chiName), stars };
}

// The palace is found by its function label; "MỆNH / THÂN" style labels list the Thân marker as a
// second part, so any part equal to the label counts. Exactly one box must carry the label.
export function palaceByFunction(boxes, palaceId) {
    const label = PALACE_LABELS[palaceId];
    if (!label) throw new Error(`Unsupported palace: ${palaceId}`);
    const hits = boxList(boxes).filter(box => nfc(box.cungName ?? '').toUpperCase().split('/').map(p => p.trim()).includes(label));
    if (hits.length !== 1) throw new Error(`Expected exactly one ${label} box, found ${hits.length}`);
    return readBox(hits[0]);
}

export function boxAtBranch(boxes, branchIndex) {
    const hits = boxList(boxes).filter(box => branchIndexOf(box.chiName) === ((branchIndex % 12) + 12) % 12);
    if (hits.length !== 1) throw new Error(`Expected exactly one box at ${BRANCHES[branchIndex]}, found ${hits.length}`);
    return readBox(hits[0]);
}

// ---------------------------------------------------------------------------------------------
// Literal candidate predicates
// ---------------------------------------------------------------------------------------------

const SIX_ADVERSE = ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp'];
const KHONG_KIEP = ['Địa Không', 'Địa Kiếp'];

export const LOCATORS = {
    'DE-P2-01': [{ file: 'J2', line: 641, role: 'primary' }, { file: 'J2', line: 642, role: 'tail' }],
    'DE-P2-02': [{ file: 'J2', line: 651, role: 'primary' }, { file: 'J2', line: 652, role: 'tail' }],
    'DE-P2-03': [{ file: 'J2', line: 651, role: 'primary' }, { file: 'J2', line: 652, role: 'tail' }],
    'DE-P2-04': [{ file: 'J2', line: 652, role: 'primary' }],
    'DE-P2-05': [{ file: 'J2', line: 657, role: 'primary' }],
    'DE-P2-06': [{ file: 'J2', line: 768, role: 'primary' }],
    'DE-P2-07': [{ file: 'J2', line: 768, role: 'primary' }],
    'DE-P2-09': [{ file: 'J2', line: 783, role: 'primary' }]
};

// Each spec: host palace, the stars that must sit in it, the keyed branches (null = no branch key,
// as for DE-P2-09), and for every recorded reading the exclusion it applies.
// Exclusion kinds: host = any listed star in the host palace; flankSplit = the two stars sit one in
// each of the two palaces adjacent (by branch) to the host palace.
export const CANDIDATES = {
    'DE-P2-01': {
        palace: 'tai_bach', hostStars: ['Liêm Trinh'], branches: ['Dần', 'Thân'],
        source: 'J2:641 opening of the Liêm Trinh entry keys Thân/Dần; J2:642 entry end names Hao, Kiếp and Thiên Không (two chars) as an opposite-direction loss clause',
        readings: {
            packet_with_thien_khong: { host: ['Đại Hao', 'Tiểu Hao', 'Địa Kiếp', 'Địa Không', 'Thiên Không'],
                note: 'packet exclusion as prepared in CANDIDATES.json (Hao read as Đại and Tiểu Hao; the two-char name read as both Địa Không and Thiên Không)' },
            without_thien_khong: { host: ['Đại Hao', 'Tiểu Hao', 'Địa Kiếp', 'Địa Không'],
                note: 'Thiên Không dropped, following the zone record B3-ADJ-v1-016 that rejects Thiên Không for Không tails; the two-char name read as Địa Không only' }
        },
        packetReading: 'packet_with_thien_khong'
    },
    'DE-P2-02': {
        palace: 'tai_bach', hostStars: ['Phá Quân'], branches: ['Tý', 'Ngọ'],
        source: 'J2:651 Phá Quân entry keys Tý/Ngọ; J2:652 entry end adds Không/Kiếp with an opposite-direction outcome',
        readings: { packet_host_exclusion: { host: KHONG_KIEP, note: 'entry-end Không/Kiếp clause as a host-palace exclusion' } },
        packetReading: 'packet_host_exclusion'
    },
    'DE-P2-03': {
        palace: 'tai_bach', hostStars: ['Phá Quân'], branches: ['Thìn', 'Tuất'],
        source: 'J2:651 Phá Quân entry keys Thìn/Tuất (the text names them its own strong seats; no brightness table is read); J2:652 entry end as for DE-P2-02',
        readings: { packet_host_exclusion: { host: KHONG_KIEP, note: 'entry-end Không/Kiếp clause as a host-palace exclusion' } },
        packetReading: 'packet_host_exclusion'
    },
    'DE-P2-04': {
        palace: 'tai_bach', hostStars: ['Phá Quân', 'Vũ Khúc'], branches: ['Tỵ', 'Hợi'],
        source: 'J2:652 Vũ Khúc co-host clause of the Phá Quân entry keys Tỵ/Hợi; the Không/Kiếp entry end is recorded by the packet as same-direction (no exclusion), counted as tailHits only',
        readings: { packet_no_exclusion: { host: [], note: 'no exclusion; the source branch key Tỵ/Hợi is applied literally (the packet tree has none)' } },
        tail: KHONG_KIEP,
        packetReading: 'packet_no_exclusion'
    },
    'DE-P2-05': {
        palace: 'tai_bach', hostStars: ['Kình Dương'], branches: ['Thìn', 'Tuất', 'Sửu', 'Mùi'],
        source: 'J2:657 Kình Dương entry keys the four tomb branches; the following clause covers the other branches only',
        readings: { packet_no_exclusion: { host: [], note: 'no exclusion' } },
        packetReading: 'packet_no_exclusion'
    },
    'DE-P2-06': {
        palace: 'dien_trach', hostStars: ['Thái Dương', 'Cự Môn'], branches: ['Dần'],
        source: 'J2:768 Thái Dương entry, Cự Môn co-host clause at Dần; the entry end (weak seat plus the six adverse stars, opposite) is brightness-keyed, so it is prepared fail-closed on the six stars alone',
        readings: { packet_six_adverse_fail_closed: { host: SIX_ADVERSE, note: 'six adverse stars in the host palace, brightness ignored (fail-closed)' } },
        packetReading: 'packet_six_adverse_fail_closed'
    },
    'DE-P2-07': {
        palace: 'dien_trach', hostStars: ['Thái Dương', 'Cự Môn'], branches: ['Thân'],
        source: 'J2:768 same entry, Cự Môn co-host clause at Thân; ERRATA E-1 makes the entry end opposite-direction, so the six-star exclusion applies fail-closed',
        readings: {
            packet_original_no_exclusion: { host: [], note: 'packet as first recorded (tail labelled same-direction); superseded by E-1, kept for comparison' },
            errata_e1_six_adverse_fail_closed: { host: SIX_ADVERSE, note: 'ERRATA E-1 (binding): six adverse stars in the host palace, brightness ignored (fail-closed)' }
        },
        packetReading: 'packet_original_no_exclusion'
    },
    'DE-P2-09': {
        palace: 'dien_trach', hostStars: ['Lộc Tồn'], branches: null,
        source: 'J2:783 Lộc Tồn opening of the Điền Trạch section (no branch key); its tail adds Kình/Đà and the four other adverse stars with an opposite outcome',
        readings: {
            host_e2: { host: SIX_ADVERSE, note: 'ERRATA E-2 host-palace reading (as prepared): the six stars in the host palace; Kình/Đà can never be there, so in effect Hỏa/Linh/Không/Kiếp' },
            flank_e2: { host: ['Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp'], flankSplit: ['Kình Dương', 'Đà La'],
                note: 'ERRATA E-2 flank reading: Kình/Đà read as flanking (one in each palace adjacent by branch); the other four stay host-palace' }
        },
        packetReading: 'host_e2'
    }
};
export const CANDIDATE_IDS = Object.keys(CANDIDATES);

// Readings that form the "host" and "flank" union of the packet / errata headline.
export const UNION_SELECTIONS = {
    host: { 'DE-P2-01': 'packet_with_thien_khong', 'DE-P2-07': 'errata_e1_six_adverse_fail_closed', 'DE-P2-09': 'host_e2' },
    flank: { 'DE-P2-01': 'packet_with_thien_khong', 'DE-P2-07': 'errata_e1_six_adverse_fail_closed', 'DE-P2-09': 'flank_e2' }
};

// Pure: evaluate one candidate under one reading on raw boxes.
// outcome: POSITIVE (condition holds, no exclusion), EXCLUDED (condition holds, exclusion fires),
// NEGATIVE (condition does not hold). Throws on a malformed chart (fail loud, never silently negative).
export function evaluateCandidate(boxes, candidateId, readingId) {
    const spec = CANDIDATES[candidateId];
    if (!spec) throw new Error(`Unknown candidate ${candidateId}`);
    const reading = spec.readings[readingId];
    if (!reading) throw new Error(`Unknown reading ${candidateId}/${readingId}`);
    const host = palaceByFunction(boxes, spec.palace);
    const branch = BRANCHES[host.branchIndex];
    const base = { candidateId, readingId, palace: spec.palace, branch };
    const missing = spec.hostStars.filter(star => !host.stars.has(star));
    if (missing.length) return { ...base, outcome: 'NEGATIVE', reasons: missing.map(star => `host_star_absent:${star}`) };
    if (spec.branches && !spec.branches.includes(branch)) return { ...base, outcome: 'NEGATIVE', reasons: [`branch_not_keyed:${branch}`] };
    const reasons = reading.host.filter(star => host.stars.has(star)).map(star => `host_exclusion:${star}`);
    if (reading.flankSplit) {
        const [a, b] = reading.flankSplit;
        const before = boxAtBranch(boxes, host.branchIndex - 1), after = boxAtBranch(boxes, host.branchIndex + 1);
        if ((before.stars.has(a) && after.stars.has(b)) || (before.stars.has(b) && after.stars.has(a)))
            reasons.push(`flank_split:${a}|${b}`);
    }
    const out = { ...base, outcome: reasons.length ? 'EXCLUDED' : 'POSITIVE', reasons };
    if (spec.tail) out.tailHit = spec.tail.some(star => host.stars.has(star));
    return out;
}

export function readingIds(candidateId) {
    return Object.keys(CANDIDATES[candidateId].readings);
}

// The reading the host-palace headline uses (packet reading, corrected by E-1 for DE-P2-07).
export function primaryReading(candidateId) {
    return UNION_SELECTIONS.host[candidateId] || CANDIDATES[candidateId].packetReading;
}

// ---------------------------------------------------------------------------------------------
// Cohort
// ---------------------------------------------------------------------------------------------

const sha256 = text => createHash('sha256').update(text).digest('hex');

export function rawBoxesFor(input) {
    const l = solarToLunar(input.day, input.month, input.year);
    return calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth).boxes;
}

export function cohort() {
    const inputs = fixedCoverageInputs();
    const applicability = interpretationApplicabilityReport();
    if (applicability.chartMatches.length !== inputs.length) throw new Error('Applicability cohort size differs');
    const eligible = applicability.chartMatches.map((row, i) => {
        if (JSON.stringify(row.input) !== JSON.stringify(inputs[i])) throw new Error('Applicability cohort order differs');
        return row.eligibleClaimIds.length > 0;
    });
    return {
        inputs,
        charts: inputs.map(rawBoxesFor),
        eligible,
        meta: {
            id: COHORT_ID,
            charts: inputs.length,
            inputSha256: sha256(JSON.stringify(inputs)),
            baselineEligibleCharts: eligible.filter(Boolean).length,
            baselineApplicabilityOutputSha256: sha256(`${JSON.stringify(applicability, null, 2)}\n`),
            baselineSource: 'backend/scripts/interpretationApplicability.mjs interpretationApplicabilityReport().chartMatches (a chart with any eligible claim)'
        }
    };
}

export function lineSha256(fileKey, line) {
    const text = readFileSync(join(REPO, SOURCE_FILES[fileKey]), 'utf8').replace(/\r\n/g, '\n');
    const value = text.split('\n')[line - 1];
    if (value === undefined) throw new Error(`No line ${fileKey}:${line}`);
    // Packet convention: the "LF line" is the line text with its terminating LF.
    return { lfLineSha256: sha256(`${value}\n`), lineChars: [...value].length };
}

function countReading(c, candidateId, readingId) {
    const counts = { positives: 0, exclusionHits: 0, net: 0, overlapWithEligible: 0, gain: 0, rawGain: 0 };
    if (CANDIDATES[candidateId].tail) counts.tailHits = 0;
    const gainSet = [];
    c.charts.forEach((boxes, i) => {
        const r = evaluateCandidate(boxes, candidateId, readingId);
        if (r.outcome === 'NEGATIVE') return;
        counts.positives++;
        if (!c.eligible[i]) counts.rawGain++;
        if (r.tailHit) counts.tailHits++;
        if (r.outcome === 'EXCLUDED') { counts.exclusionHits++; return; }
        counts.net++;
        if (c.eligible[i]) counts.overlapWithEligible++;
        else { counts.gain++; gainSet.push(i); }
    });
    return { counts, gainSet };
}

function unionOf(sets) {
    return [...new Set(sets.flat())].sort((a, b) => a - b);
}

function relevantStars(candidateId) {
    const spec = CANDIDATES[candidateId];
    const names = new Set([...spec.hostStars, ...(spec.tail || [])]);
    for (const r of Object.values(spec.readings)) for (const s of [...r.host, ...(r.flankSplit || [])]) names.add(s);
    return [...names];
}

function witnessRow(c, i, candidateId, category) {
    const spec = CANDIDATES[candidateId];
    const host = palaceByFunction(c.charts[i], spec.palace);
    const outcomes = {};
    for (const readingId of readingIds(candidateId)) outcomes[readingId] = evaluateCandidate(c.charts[i], candidateId, readingId).outcome;
    const row = { category, input: c.inputs[i], hostBranch: BRANCHES[host.branchIndex],
        hostRelevantStars: relevantStars(candidateId).filter(s => host.stars.has(s)), eligibleToday: c.eligible[i], outcomes };
    if (spec.readings.flank_e2) {
        const before = boxAtBranch(c.charts[i], host.branchIndex - 1), after = boxAtBranch(c.charts[i], host.branchIndex + 1);
        row.flankStars = { before: ['Kình Dương', 'Đà La'].filter(s => before.stars.has(s)), after: ['Kình Dương', 'Đà La'].filter(s => after.stars.has(s)) };
    }
    if (spec.tail) row.tailHit = evaluateCandidate(c.charts[i], candidateId, readingIds(candidateId)[0]).tailHit;
    return row;
}

// Deterministic witness selection, cohort order, up to `per` per category.
function witnessesFor(c, candidateId, per = 2) {
    const spec = CANDIDATES[candidateId];
    const ids = readingIds(candidateId);
    const host = c.charts.map(boxes => palaceByFunction(boxes, spec.palace));
    const res = c.charts.map(boxes => Object.fromEntries(ids.map(r => [r, evaluateCandidate(boxes, candidateId, r)])));
    const primary = primaryReading(candidateId);
    const positive = i => res[i][primary].outcome === 'POSITIVE';
    const split = i => new Set(ids.map(r => res[i][r].outcome)).size > 1;
    const categories = {
        positive_gain: i => positive(i) && !c.eligible[i],
        positive_overlap: i => positive(i) && c.eligible[i],
        negative_host_star_absent: i => spec.hostStars.every(s => !host[i].stars.has(s)),
        near_miss_partner_absent: i => spec.hostStars.length > 1 && spec.hostStars.some(s => host[i].stars.has(s))
            && spec.hostStars.some(s => !host[i].stars.has(s)),
        near_miss_wrong_branch: i => spec.branches && spec.hostStars.every(s => host[i].stars.has(s)) && !spec.branches.includes(BRANCHES[host[i].branchIndex]),
        near_miss_host_exclusion: i => ids.some(r => res[i][r].reasons.some(x => x.startsWith('host_exclusion:'))),
        // DE-P2-09: positive under the host reading, excluded only by the Kình/Đà flank under E-2.
        near_miss_flank_only: i => ids.some(r => res[i][r].reasons.length > 0 && res[i][r].reasons.every(x => x.startsWith('flank_split:'))),
        reading_split_other: i => split(i) && !ids.some(r => res[i][r].reasons.some(x => x.startsWith('flank_split:'))),
        positive_with_same_direction_tail: i => Boolean(spec.tail) && positive(i) && res[i][primary].tailHit
    };
    // A birth moment (year, month, hour) is used once per candidate, so the two sexes of one
    // moment are not picked as two witnesses of the same chart geometry.
    const out = [], used = new Set();
    const moment = i => `${c.inputs[i].year}-${c.inputs[i].month}-${c.inputs[i].hour}`;
    for (const [category, test] of Object.entries(categories)) {
        let n = 0;
        for (let i = 0; i < c.charts.length && n < per; i++) if (!used.has(moment(i)) && test(i)) {
            out.push(witnessRow(c, i, candidateId, category)); used.add(moment(i)); n++;
        }
    }
    return out;
}

export function deriveReport(c = cohort()) {
    const locators = {};
    for (const [id, list] of Object.entries(LOCATORS)) locators[id] = list.map(l => ({ ...l, ...lineSha256(l.file, l.line) }));
    const candidates = {};
    const gainSets = {};
    for (const id of CANDIDATE_IDS) {
        const spec = CANDIDATES[id];
        candidates[id] = { palace: spec.palace, hostStars: spec.hostStars, branches: spec.branches, source: spec.source,
            packetReading: spec.packetReading, readings: {} };
        gainSets[id] = {};
        for (const readingId of readingIds(id)) {
            const reading = spec.readings[readingId];
            const { counts, gainSet } = countReading(c, id, readingId);
            gainSets[id][readingId] = gainSet;
            candidates[id].readings[readingId] = { hostExclusion: reading.host, ...(reading.flankSplit ? { flankSplit: reading.flankSplit } : {}),
                note: reading.note, ...counts };
        }
    }
    const pick = selection => Object.fromEntries(CANDIDATE_IDS.map(id => [id, selection[id] || CANDIDATES[id].packetReading]));
    const unionFor = selection => {
        const chosen = pick(selection);
        const sets = CANDIDATE_IDS.map(id => gainSets[id][chosen[id]]);
        const byPalace = p => unionOf(CANDIDATE_IDS.filter(id => CANDIDATES[id].palace === p).map(id => gainSets[id][chosen[id]]));
        const tb = byPalace('tai_bach'), dt = byPalace('dien_trach');
        const all = unionOf(sets);
        return { readings: chosen, gain: all.length, taiBach: tb.length, dienTrach: dt.length,
            shared: tb.filter(i => dt.includes(i)).length, coverageAfter: c.meta.baselineEligibleCharts + all.length };
    };
    const unions = { host: unionFor(UNION_SELECTIONS.host), flank: unionFor(UNION_SELECTIONS.flank) };
    // Every combination of the multi-reading candidates, to show which choices move the union.
    const multi = CANDIDATE_IDS.filter(id => readingIds(id).length > 1);
    const combos = [];
    const walk = (k, sel) => {
        if (k === multi.length) { const u = unionFor(sel); combos.push({ readings: Object.fromEntries(multi.map(id => [id, sel[id]])), gain: u.gain }); return; }
        for (const r of readingIds(multi[k])) walk(k + 1, { ...sel, [multi[k]]: r });
    };
    walk(0, {});
    unions.allCombinations = combos;
    const witnesses = Object.fromEntries(CANDIDATE_IDS.map(id => [id, witnessesFor(c, id)]));
    return { cohort: c.meta, locators, candidates, unions, packetComparison: comparePacket(candidates, unions, locators, c.meta), witnesses };
}

// ---------------------------------------------------------------------------------------------
// Packet comparison (CANDIDATES.json reachability; ERRATA E-1/E-2; README union and per-palace)
// ---------------------------------------------------------------------------------------------

// Figures quoted from ERRATA.md and README.md (they are prose there, so they are restated here with
// their origin); CANDIDATES.json reachability is read live.
const RECORDED = [
    { ref: 'ERRATA E-1', candidateId: 'DE-P2-07', readingId: 'errata_e1_six_adverse_fail_closed', metric: 'positives', packet: 6 },
    { ref: 'ERRATA E-1', candidateId: 'DE-P2-07', readingId: 'errata_e1_six_adverse_fail_closed', metric: 'exclusionHits', packet: 0 },
    { ref: 'ERRATA E-1', candidateId: 'DE-P2-07', readingId: 'errata_e1_six_adverse_fail_closed', metric: 'gain', packet: 0 },
    { ref: 'ERRATA E-2', candidateId: 'DE-P2-09', readingId: 'host_e2', metric: 'exclusionHits', packet: 35 },
    { ref: 'ERRATA E-2', candidateId: 'DE-P2-09', readingId: 'host_e2', metric: 'gain', packet: 37 },
    { ref: 'ERRATA E-2', candidateId: 'DE-P2-09', readingId: 'flank_e2', metric: 'positives', packet: 90 },
    { ref: 'ERRATA E-2', candidateId: 'DE-P2-09', readingId: 'flank_e2', metric: 'exclusionHits', packet: 90 },
    { ref: 'ERRATA E-2 (clause void on every chart)', candidateId: 'DE-P2-09', readingId: 'flank_e2', metric: 'gain', packet: 0 },
    { ref: 'ERRATA E-2 / README', union: 'host', metric: 'gain', packet: 107 },
    { ref: 'ERRATA E-2', union: 'flank', metric: 'gain', packet: 74 },
    { ref: 'ERRATA E-2 (all in Tài Bạch)', union: 'flank', metric: 'dienTrach', packet: 0 },
    { ref: 'README outcome', union: 'host', metric: 'taiBach', packet: 74 },
    { ref: 'README outcome', union: 'host', metric: 'dienTrach', packet: 37 },
    { ref: 'README outcome', union: 'host', metric: 'shared', packet: 4 },
    { ref: 'README outcome', union: 'host', metric: 'coverageAfter', packet: 754 }
];
const REACH_METRICS = { positive: 'positives', exclusionHits: 'exclusionHits', rawGainVsCurrent: 'rawGain', gainVsCurrent: 'gain', sameDirectionTailHits: 'tailHits' };

function comparePacket(candidates, unions, locators, meta) {
    const packet = JSON.parse(readFileSync(join(PACKET_DIR, 'CANDIDATES.json'), 'utf8'));
    const rows = [];
    const push = (row, oracle) => rows.push({ ...row, oracle, agree: row.packet === oracle });
    for (const id of CANDIDATE_IDS) {
        const record = packet.candidates.find(x => x.candidateId === id);
        if (!record) throw new Error(`Packet has no ${id}`);
        const readingId = CANDIDATES[id].packetReading;
        for (const [key, metric] of Object.entries(REACH_METRICS)) if (Object.hasOwn(record.reachability, key))
            push({ ref: 'CANDIDATES.json reachability', candidateId: id, readingId, metric, packet: record.reachability[key] },
                candidates[id].readings[readingId][metric]);
        push({ ref: 'CANDIDATES.json classification', candidateId: id, metric: 'classification', packet: record.classification }, 'SAFE_TO_PREPARE');
        for (const loc of record.locators.filter(l => l.file === 'J2')) {
            const mine = locators[id].find(l => l.line === loc.line) || lineSha256('J2', loc.line);
            push({ ref: 'CANDIDATES.json locator', candidateId: id, metric: `J2:${loc.line} lfLineSha256`, packet: loc.lfLineSha256 }, mine.lfLineSha256);
        }
    }
    push({ ref: 'CANDIDATES.json cohort', metric: 'inputSha256', packet: packet.cohort.inputSha256 }, meta.inputSha256);
    push({ ref: 'CANDIDATES.json cohort', metric: 'charts', packet: packet.cohort.charts }, meta.charts);
    push({ ref: 'CANDIDATES.json cohort', metric: 'currentEligibleCharts', packet: packet.cohort.currentEligibleCharts }, meta.baselineEligibleCharts);
    for (const row of RECORDED) {
        const oracle = row.union ? unions[row.union][row.metric] : candidates[row.candidateId].readings[row.readingId][row.metric];
        push(row, oracle);
    }
    push({ ref: 'CANDIDATES.json cohort', metric: 'unionGainByClass.SAFE_TO_PREPARE', union: 'host', packet: packet.cohort.unionGainByClass.SAFE_TO_PREPARE }, unions.host.gain);
    push({ ref: 'CANDIDATES.json cohort', metric: 'unionGainByPalaceAndClass tai_bach:SAFE', union: 'host', packet: packet.cohort.unionGainByPalaceAndClass['tai_bach:SAFE_TO_PREPARE'] }, unions.host.taiBach);
    push({ ref: 'CANDIDATES.json cohort', metric: 'unionGainByPalaceAndClass dien_trach:SAFE', union: 'host', packet: packet.cohort.unionGainByPalaceAndClass['dien_trach:SAFE_TO_PREPARE'] }, unions.host.dienTrach);
    return rows;
}

// ---------------------------------------------------------------------------------------------
// Golden file
// ---------------------------------------------------------------------------------------------

export function readGolden(path = GOLDEN_PATH) {
    return JSON.parse(readFileSync(path, 'utf8'));
}

const findingKey = row => [row.ref, row.candidateId || '', row.readingId || '', row.union || '', row.metric].join('|');

// Hand-built synthetic boxes: the oracle must reproduce the hand-derived expectation.
export function checkSyntheticCases(cases) {
    const problems = [];
    for (const k of cases) {
        if (k.expectError) {
            let threw = false;
            try { evaluateCandidate(k.boxes, k.candidateId, k.readingId || readingIds(k.candidateId)[0]); } catch { threw = true; }
            if (!threw) problems.push(`${k.caseId}: expected a malformed-chart error`);
            continue;
        }
        for (const [readingId, expected] of Object.entries(k.expected)) {
            let got;
            try { got = evaluateCandidate(k.boxes, k.candidateId, readingId).outcome; } catch (e) { got = `ERROR ${e.message}`; }
            if (got !== expected) problems.push(`${k.caseId} ${readingId}: expected ${expected}, oracle ${got}`);
        }
        if (Object.keys(k.expected).sort().join() !== readingIds(k.candidateId).sort().join())
            problems.push(`${k.caseId}: expectations must name every reading of ${k.candidateId}`);
    }
    return problems;
}

// Every disagreement row must have a hand-written finding with a reason, and no finding may be stale.
export function checkFindings(packetComparison, findings) {
    const problems = [];
    const disagreements = new Set(packetComparison.filter(r => !r.agree).map(findingKey));
    const recorded = new Set();
    for (const f of findings) {
        const key = findingKey(f);
        recorded.add(key);
        if (!disagreements.has(key)) problems.push(`finding without a disagreement: ${key}`);
        if (typeof f.reason !== 'string' || f.reason.length < 20) problems.push(`finding lacks a reason: ${key}`);
    }
    for (const key of disagreements) if (!recorded.has(key)) problems.push(`unrecorded disagreement with the packet: ${key}`);
    return problems;
}

function diff(a, b, path = '$', out = []) {
    if (out.length > 20) return out;
    if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b) || a === null || b === null || typeof a !== 'object') {
        if (JSON.stringify(a) !== JSON.stringify(b)) out.push(`${path}: golden ${JSON.stringify(b)?.slice(0, 120)} vs derived ${JSON.stringify(a)?.slice(0, 120)}`);
        return out;
    }
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const k of keys) diff(a[k], b[k], `${path}.${k}`, out);
    return out;
}

export function checkGolden(golden = readGolden(), derived = deriveReport()) {
    const problems = [];
    if (golden.oracle !== ORACLE_ID) problems.push('golden oracle id differs');
    problems.push(...diff(JSON.parse(JSON.stringify(derived)), golden.derived).map(p => `derived drift ${p}`));
    problems.push(...checkSyntheticCases(golden.syntheticCases || []));
    problems.push(...checkFindings(derived.packetComparison, golden.findings || []));
    return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    try {
        const args = process.argv.slice(2);
        if (args.length > 1 || (args.length && !['--check', '--write'].includes(args[0])))
            throw new Error('Usage: node scripts/domainCandidateOracle.mjs [--check|--write]');
        const derived = deriveReport();
        if (args[0] === '--write') {
            const golden = readGolden();
            golden.derived = derived;
            writeFileSync(GOLDEN_PATH, `${JSON.stringify(golden, null, 2)}\n`);
            const problems = [...checkSyntheticCases(golden.syntheticCases || []), ...checkFindings(derived.packetComparison, golden.findings || [])];
            for (const p of problems) console.error(p);
            console.log(`wrote ${GOLDEN_PATH}; ${problems.length} problem(s)`);
            if (problems.length) process.exitCode = 1;
        } else if (args[0] === '--check') {
            const problems = checkGolden(readGolden(), derived);
            for (const p of problems) console.error(p);
            console.log(problems.length ? `domain candidate oracle check FAILED (${problems.length})` : 'domain candidate oracle check passed');
            if (problems.length) process.exitCode = 1;
        } else console.log(JSON.stringify(derived, null, 2));
    } catch (error) {
        console.error(`Domain candidate oracle failed: ${error.message}`);
        process.exitCode = 1;
    }
}
