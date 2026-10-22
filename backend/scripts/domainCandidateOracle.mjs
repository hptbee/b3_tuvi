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
const FOUR_SAT = ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh'];
const SIX_AND_HAO = [...SIX_ADVERSE, 'Đại Hao', 'Tiểu Hao'];
export const MAIN_STARS = ['Tử Vi', 'Thiên Cơ', 'Thái Dương', 'Vũ Khúc', 'Thiên Đồng', 'Liêm Trinh', 'Thiên Phủ',
    'Thái Âm', 'Tham Lang', 'Cự Môn', 'Thiên Tướng', 'Thiên Lương', 'Thất Sát', 'Phá Quân'];
const TOMB = ['Thìn', 'Tuất', 'Sửu', 'Mùi'];

// ---------------------------------------------------------------------------------------------
// CO-1 (fail-closed co-host rule; rule statement only: EVALUATION.md §2). The clause tables below
// are this oracle's own reading of the J2 Tài Bạch section (L634–L661) and of the Điền Trạch
// entries that can co-host DE-P2-07 at Thân (L776, L780–L787). L662/L788 (Đẩu Quân) are
// time-dependent and out of scope, as in the packet. Thất Sát and Hữu Bật (Điền Trạch) have no entry.
//
// Verdict classes (this oracle's own coding of each clause outcome):
//   F favourable (gains, rich, prosper; a manner of earning such as with toil is still F)
//   D delayed (poor or hard first, good later; late prosperity)
//   M unstable (success and failure, comes and goes, advances and retreats, sudden gain and loss)
//   N unfavourable (not prosperous, not gathering, poverty, scraping by, loss)
//   K keeps or has the ancestral estate (Điền Trạch only)
// Clause fields:
//   kind   opening (applies only when no pair sub-clause of the entry governs) | pair (governs its
//          own pair; `with` must all co-host) | tail (entry-wide)
//   any    trigger star set (any member in the host palace)
//   branches  opening keyed to these branches; contrast = the weak-seat clause that follows a
//          branch-keyed opening: it can only apply at the other seats, and whether it does needs a
//          brightness grade, so it is UNRESOLVED there
//   bright brightness-keyed trigger (UNRESOLVED when its star set is present; labels never read)
//   hoaMember  Kỵ is a member of the trigger set; Hóa labels are never read, so without a
//          determinate member present the clause is UNRESOLVED (never read as false)
//   hoaKeyed   the whole trigger needs a Tứ Hóa state (UNRESOLVED when its star set is present)
//   solo   scoped to a solo host: not met when a main star co-hosts
//   auspicious / nonChart  trigger uses the undefined auspicious set or a non-chart condition: not evaluated
// ---------------------------------------------------------------------------------------------
const TB = 'tai_bach', DT = 'dien_trach';
export const CO1_ENTRIES = {
    [TB]: {
        'Tử Vi': [
            { line: 634, kind: 'opening', verdict: 'F' },
            { line: 634, kind: 'tail', any: SIX_ADVERSE, verdict: 'N' },
            { line: 634, kind: 'pair', with: ['Phá Quân'], verdict: 'D' },
            { line: 634, kind: 'pair', with: ['Thiên Tướng'], verdict: 'F' },
            { line: 635, kind: 'pair', with: ['Thiên Phủ'], verdict: 'F' },
            { line: 635, kind: 'tail', any: ['Tả Phù', 'Hữu Bật'], verdict: 'F' },
            { line: 635, kind: 'pair', with: ['Thất Sát'], auspicious: true, verdict: 'F' }],
        'Thiên Cơ': [
            { line: 636, kind: 'opening', verdict: 'F' },
            { line: 636, kind: 'pair', with: ['Cự Môn'], verdict: 'F' },
            { line: 636, kind: 'pair', with: ['Thiên Lương'], verdict: 'F' },
            { line: 636, kind: 'pair', with: ['Thái Âm'], bright: true, verdict: 'M' },
            { line: 636, kind: 'tail', any: SIX_ADVERSE, verdict: 'M' }],
        'Thái Dương': [
            { line: 637, kind: 'opening', bright: true, verdict: 'F' },
            { line: 637, kind: 'opening', bright: true, verdict: 'N' },
            { line: 637, kind: 'pair', with: ['Thái Âm'], auspicious: true, verdict: 'F' },
            { line: 637, kind: 'pair', with: ['Lộc Tồn'], verdict: 'F' },
            { line: 637, kind: 'pair', with: ['Cự Môn'], verdict: 'M' }],
        'Vũ Khúc': [
            { line: 638, kind: 'opening', verdict: 'F' },
            { line: 638, kind: 'opening', hoaKeyed: true, verdict: 'F' },
            { line: 638, kind: 'opening', auspicious: true, verdict: 'F' },
            { line: 638, kind: 'pair', with: ['Phá Quân'], verdict: 'M', note: 'restates the DE-P2-04 verdict and adds a delayed tail' },
            { line: 638, kind: 'pair', with: ['Thiên Tướng'], verdict: 'F' },
            { line: 638, kind: 'opening', auspicious: true, verdict: 'F', note: 'meeting the noble (two chars): undefined set' },
            { line: 639, kind: 'pair', with: ['Thất Sát'], verdict: 'F' },
            { line: 639, kind: 'pair', with: ['Tham Lang'], verdict: 'D' },
            { line: 639, kind: 'tail', any: FOUR_SAT, verdict: 'N', note: 'the following fear of Không Vong is not modelled (zone undefined)' }],
        'Thiên Đồng': [
            { line: 640, kind: 'opening', verdict: 'D' },
            { line: 640, kind: 'pair', with: ['Cự Môn'], verdict: 'M' },
            { line: 640, kind: 'pair', with: ['Thiên Lương'], verdict: 'F' },
            { line: 640, kind: 'tail', any: SIX_ADVERSE, verdict: 'F' }],
        'Liêm Trinh': [
            { line: 641, kind: 'opening', branches: ['Dần', 'Thân'], verdict: 'F' },
            { line: 641, kind: 'opening', contrast: ['Dần', 'Thân'], bright: true, verdict: 'D' },
            { line: 641, kind: 'pair', with: ['Tham Lang'], verdict: 'M' },
            { line: 641, kind: 'pair', with: ['Tham Lang'], any: ['Kình Dương', 'Hỏa Tinh'], verdict: 'F' },
            { line: 642, kind: 'pair', with: ['Thất Sát'], verdict: 'F' },
            { line: 642, kind: 'pair', with: ['Thiên Tướng'], verdict: 'F' },
            { line: 642, kind: 'tail', any: ['Đại Hao', 'Tiểu Hao', 'Địa Kiếp', 'Địa Không'], verdict: 'N' }],
        'Thiên Phủ': [
            { line: 643, kind: 'opening', verdict: 'F' },
            { line: 643, kind: 'tail', any: SIX_ADVERSE, verdict: 'M' },
            { line: 643, kind: 'pair', with: ['Tử Vi'], verdict: 'F' },
            { line: 643, kind: 'pair', with: ['Liêm Trinh'], hoaKeyed: true, verdict: 'F' },
            { line: 643, kind: 'pair', with: ['Vũ Khúc'], hoaKeyed: true, verdict: 'F' }],
        'Thái Âm': [
            { line: 644, kind: 'opening', bright: true, verdict: 'F' },
            { line: 644, kind: 'opening', bright: true, verdict: 'M' },
            { line: 644, kind: 'pair', with: ['Thái Dương'], verdict: 'D' },
            { line: 644, kind: 'pair', with: ['Thiên Cơ'], verdict: 'F' },
            { line: 644, kind: 'pair', with: ['Thiên Đồng'], verdict: 'F' },
            { line: 644, kind: 'pair', with: ['Lộc Tồn'], any: ['Tả Phù', 'Hữu Bật'], verdict: 'F' }],
        'Tham Lang': [
            { line: 645, kind: 'opening', bright: true, verdict: 'F' },
            { line: 645, kind: 'opening', bright: true, verdict: 'N' },
            { line: 645, kind: 'pair', with: ['Tử Vi'], verdict: 'F' },
            { line: 645, kind: 'tail', any: ['Hỏa Tinh'], verdict: 'D', note: 'success and failure first, sudden rise later' }],
        'Cự Môn': [
            { line: 646, kind: 'opening', verdict: 'F' },
            { line: 646, kind: 'opening', nonChart: true, verdict: 'M', note: 'keyed to a temperament, not a chart fact' },
            { line: 647, kind: 'pair', with: ['Thái Dương'], bright: true, verdict: 'F' },
            { line: 647, kind: 'pair', with: ['Thiên Cơ'], verdict: 'F' },
            { line: 647, kind: 'pair', with: ['Thiên Đồng'], verdict: 'F' },
            { line: 647, kind: 'tail', nonChart: true, verdict: 'F' },
            { line: 647, kind: 'tail', any: SIX_ADVERSE, verdict: 'N' }],
        'Thiên Tướng': [
            { line: 648, kind: 'opening', verdict: 'F' },
            { line: 648, kind: 'pair', with: ['Tử Vi'], verdict: 'F' },
            { line: 648, kind: 'pair', with: ['Vũ Khúc'], any: FOUR_SAT, verdict: 'F' },
            { line: 648, kind: 'pair', with: ['Liêm Trinh'], verdict: 'F' },
            { line: 648, kind: 'tail', any: SIX_AND_HAO, hoaMember: true, verdict: 'M' }],
        'Thiên Lương': [
            { line: 649, kind: 'opening', verdict: 'F' },
            { line: 649, kind: 'opening', bright: true, verdict: 'F' },
            { line: 649, kind: 'opening', bright: true, verdict: 'N' },
            { line: 649, kind: 'pair', with: ['Thiên Đồng'], verdict: 'F' },
            { line: 650, kind: 'pair', with: ['Thiên Cơ'], verdict: 'N' },
            { line: 650, kind: 'tail', any: SIX_ADVERSE, verdict: 'D' }],
        'Phá Quân': [
            { line: 651, kind: 'opening', branches: ['Tý', 'Ngọ', 'Thìn', 'Tuất'], verdict: 'F' },
            { line: 651, kind: 'opening', contrast: ['Tý', 'Ngọ', 'Thìn', 'Tuất'], bright: true, verdict: 'N' },
            { line: 652, kind: 'pair', with: ['Vũ Khúc'], verdict: 'M' },
            { line: 652, kind: 'pair', with: ['Tử Vi'], verdict: 'D' },
            { line: 652, kind: 'pair', with: ['Liêm Trinh'], verdict: 'D' },
            { line: 652, kind: 'tail', any: KHONG_KIEP, verdict: 'N' }],
        'Văn Xương': [
            { line: 653, kind: 'opening', verdict: 'F' },
            { line: 653, kind: 'opening', auspicious: true, verdict: 'F' },
            { line: 653, kind: 'pair', with: ['Cự Môn'], verdict: 'F' },
            { line: 653, kind: 'tail', bright: true, any: ['Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không'], verdict: 'N',
                note: 'weak seat plus Đà/Hỏa/Linh/Không; the char before them is not a star name and is not read as Kình' }],
        'Văn Khúc': [
            { line: 654, kind: 'opening', bright: true, verdict: 'F' },
            { line: 654, kind: 'opening', auspicious: true, verdict: 'F' },
            { line: 654, kind: 'tail', any: SIX_ADVERSE, hoaMember: true, verdict: 'M', note: 'the char pair after the six is read, fail-closed, as naming Kỵ' }],
        'Tả Phù': [
            { line: 655, kind: 'opening', verdict: 'F' },
            { line: 655, kind: 'opening', auspicious: true, verdict: 'F' },
            { line: 655, kind: 'tail', any: SIX_AND_HAO, hoaMember: true, verdict: 'M' }],
        'Lộc Tồn': [
            { line: 656, kind: 'opening', verdict: 'F' },
            { line: 656, kind: 'opening', auspicious: true, verdict: 'F' },
            { line: 656, kind: 'tail', any: SIX_AND_HAO, hoaMember: true, verdict: 'D' }],
        'Kình Dương': [
            { line: 657, kind: 'opening', branches: TOMB, verdict: 'F' },
            { line: 657, kind: 'opening', contrast: TOMB, bright: true, verdict: 'N' }],
        'Đà La': [
            { line: 658, kind: 'opening', verdict: 'F' },
            { line: 658, kind: 'opening', bright: true, verdict: 'N' },
            { line: 658, kind: 'tail', any: KHONG_KIEP, verdict: 'M' }],
        'Hỏa Tinh': [
            { line: 659, kind: 'opening', solo: true, verdict: 'M' },
            { line: 659, kind: 'opening', bright: true, verdict: 'N', note: 'read unscoped by the solo clause (fail-closed)' },
            { line: 659, kind: 'opening', auspicious: true, verdict: 'F' }],
        'Linh Tinh': [
            { line: 660, kind: 'opening', solo: true, bright: true, verdict: 'F' },
            { line: 660, kind: 'opening', bright: true, verdict: 'N', note: 'read unscoped by the solo clause (fail-closed)' }],
        'Thiên Khôi': [{ line: 661, kind: 'opening', verdict: 'F' }]
    },
    [DT]: {
        'Cự Môn': [
            { line: 776, kind: 'opening', bright: true, verdict: 'F' },
            { line: 776, kind: 'opening', bright: true, verdict: 'N' },
            { line: 776, kind: 'pair', with: ['Thái Dương'], verdict: 'D' },
            { line: 776, kind: 'tail', any: SIX_ADVERSE, verdict: 'N' }],
        'Văn Xương': [
            { line: 780, kind: 'opening', auspicious: true, verdict: 'F' },
            { line: 780, kind: 'tail', any: SIX_ADVERSE, verdict: 'N' }],
        'Văn Khúc': [
            { line: 781, kind: 'opening', bright: true, verdict: 'K' },
            { line: 781, kind: 'opening', auspicious: true, verdict: 'F' },
            { line: 781, kind: 'tail', any: SIX_ADVERSE, verdict: 'M' }],
        'Tả Phù': [
            { line: 782, kind: 'opening', verdict: 'K' },
            { line: 782, kind: 'tail', any: SIX_ADVERSE, verdict: 'N' },
            { line: 782, kind: 'opening', auspicious: true, verdict: 'F' }],
        'Lộc Tồn': [
            { line: 783, kind: 'opening', verdict: 'F' },
            { line: 783, kind: 'opening', auspicious: true, verdict: 'K' },
            { line: 783, kind: 'tail', any: SIX_ADVERSE, verdict: 'N' }],
        'Kình Dương': [{ line: 784, kind: 'opening', verdict: 'N' }],
        'Đà La': [{ line: 785, kind: 'opening', verdict: 'N' }, { line: 785, kind: 'tail', any: KHONG_KIEP, verdict: 'N' }],
        'Hỏa Tinh': [{ line: 786, kind: 'opening', solo: true, verdict: 'N' }, { line: 786, kind: 'tail', any: KHONG_KIEP, verdict: 'N' }],
        'Linh Tinh': [{ line: 787, kind: 'opening', verdict: 'N' }, { line: 787, kind: 'tail', any: KHONG_KIEP, verdict: 'N' }]
    }
};
// Tả Phù and Hữu Bật share one Tài Bạch entry (L655); Thiên Khôi and Thiên Việt share L661.
CO1_ENTRIES[TB]['Hữu Bật'] = CO1_ENTRIES[TB]['Tả Phù'];
CO1_ENTRIES[TB]['Thiên Việt'] = CO1_ENTRIES[TB]['Thiên Khôi'];

const CO1_NOTE = 'own tail (as the E-1/B3-ADJ-v1-016 reading) plus CO-1 over this oracle\'s co-host clause table CO1_ENTRIES; UNRESOLVED for brightness- or Hóa-keyed triggers';

// Which verdict classes run against each prepared candidate's own verdict.
const AGAINST = { F: ['D', 'M', 'N'], M: ['F'], DT07: ['N', 'K'] };

// Pure: CO-1 reasons for one host palace. `own` is the star whose entry the candidate clause sits in.
export function co1Reasons(host, palace, own, verdictClass) {
    const against = AGAINST[verdictClass];
    const branch = BRANCHES[host.branchIndex];
    const reasons = { exclusion: [], unresolved: [] };
    const entries = CO1_ENTRIES[palace];
    for (const star of [...host.stars].sort()) {
        if (star === own || !entries[star]) continue;
        const clauses = entries[star];
        const governing = clauses.some(c => c.kind === 'pair' && c.with.every(s => host.stars.has(s)));
        const mainCoHost = [...host.stars].some(s => s !== star && MAIN_STARS.includes(s));
        for (const c of clauses) {
            if (c.auspicious || c.nonChart || !against.includes(c.verdict)) continue;
            if (c.kind === 'pair' && !c.with.every(s => host.stars.has(s))) continue;
            if (c.kind === 'opening' && governing) continue;
            if (c.solo && mainCoHost) continue;
            if (c.branches && !c.branches.includes(branch)) continue;
            if (c.contrast && c.contrast.includes(branch)) continue;
            let determinate = !c.bright && !c.hoaKeyed && !c.contrast;
            if (c.any) {
                // Tứ Hóa is a blocked operand: like a brightness label, a Hóa label in the box is never
                // read. A trigger with a Kỵ member is therefore unresolved whenever its entry star
                // co-hosts and no determinate member fires.
                const hit = c.any.some(s => host.stars.has(s));
                if (!hit && !c.hoaMember) continue;
                if (!hit) determinate = false;
            }
            reasons[determinate ? 'exclusion' : 'unresolved'].push(`co1_${determinate ? 'exclusion' : 'unresolved'}:J2:${c.line}:${star}:${c.verdict}`);
        }
    }
    return reasons;
}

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
                note: 'Thiên Không dropped, following the zone record B3-ADJ-v1-016 that rejects Thiên Không for Không tails; the two-char name read as Địa Không only' },
            co1_fail_closed: { host: ['Đại Hao', 'Tiểu Hao', 'Địa Kiếp', 'Địa Không'], co1: true, note: CO1_NOTE }
        },
        co1: { ownEntry: 'Liêm Trinh', verdictClass: 'F' },
        packetReading: 'packet_with_thien_khong'
    },
    'DE-P2-02': {
        palace: 'tai_bach', hostStars: ['Phá Quân'], branches: ['Tý', 'Ngọ'],
        source: 'J2:651 Phá Quân entry keys Tý/Ngọ; J2:652 entry end adds Không/Kiếp with an opposite-direction outcome',
        readings: { packet_host_exclusion: { host: KHONG_KIEP, note: 'entry-end Không/Kiếp clause as a host-palace exclusion' },
            co1_fail_closed: { host: KHONG_KIEP, co1: true, note: CO1_NOTE } },
        co1: { ownEntry: 'Phá Quân', verdictClass: 'F' },
        packetReading: 'packet_host_exclusion'
    },
    'DE-P2-03': {
        palace: 'tai_bach', hostStars: ['Phá Quân'], branches: ['Thìn', 'Tuất'],
        source: 'J2:651 Phá Quân entry keys Thìn/Tuất (the text names them its own strong seats; no brightness table is read); J2:652 entry end as for DE-P2-02',
        readings: { packet_host_exclusion: { host: KHONG_KIEP, note: 'entry-end Không/Kiếp clause as a host-palace exclusion' },
            co1_fail_closed: { host: KHONG_KIEP, co1: true, note: CO1_NOTE } },
        co1: { ownEntry: 'Phá Quân', verdictClass: 'F' },
        packetReading: 'packet_host_exclusion'
    },
    'DE-P2-04': {
        palace: 'tai_bach', hostStars: ['Phá Quân', 'Vũ Khúc'], branches: ['Tỵ', 'Hợi'],
        source: 'J2:652 Vũ Khúc co-host clause of the Phá Quân entry keys Tỵ/Hợi; the Không/Kiếp entry end is recorded by the packet as same-direction (no exclusion), counted as tailHits only',
        readings: { packet_no_exclusion: { host: [], note: 'no exclusion; the source branch key Tỵ/Hợi is applied literally (the packet tree has none)' },
            co1_fail_closed: { host: [], co1: true, note: CO1_NOTE } },
        co1: { ownEntry: 'Phá Quân', verdictClass: 'M' },
        tail: KHONG_KIEP,
        packetReading: 'packet_no_exclusion'
    },
    'DE-P2-05': {
        palace: 'tai_bach', hostStars: ['Kình Dương'], branches: ['Thìn', 'Tuất', 'Sửu', 'Mùi'],
        source: 'J2:657 Kình Dương entry keys the four tomb branches; the following clause covers the other branches only',
        readings: { packet_no_exclusion: { host: [], note: 'no exclusion' },
            co1_fail_closed: { host: [], co1: true, note: CO1_NOTE } },
        co1: { ownEntry: 'Kình Dương', verdictClass: 'F' },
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
            errata_e1_six_adverse_fail_closed: { host: SIX_ADVERSE, note: 'ERRATA E-1 (binding): six adverse stars in the host palace, brightness ignored (fail-closed)' },
            co1_fail_closed: { host: SIX_ADVERSE, co1: true, note: CO1_NOTE }
        },
        co1: { ownEntry: 'Thái Dương', verdictClass: 'DT07' },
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
    flank: { 'DE-P2-01': 'packet_with_thien_khong', 'DE-P2-07': 'errata_e1_six_adverse_fail_closed', 'DE-P2-09': 'flank_e2' },
    // Revision 2 (CO-1): the six prepared candidates under CO-1; DE-P2-06 and DE-P2-09 abstain (null = left out).
    co1: { 'DE-P2-01': 'co1_fail_closed', 'DE-P2-02': 'co1_fail_closed', 'DE-P2-03': 'co1_fail_closed', 'DE-P2-04': 'co1_fail_closed',
        'DE-P2-05': 'co1_fail_closed', 'DE-P2-06': null, 'DE-P2-07': 'co1_fail_closed', 'DE-P2-09': null }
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
    let outcome = reasons.length ? 'EXCLUDED' : 'POSITIVE';
    if (reading.co1) {
        // Precedence: a determinate exclusion (own tail or CO-1) wins; otherwise any unresolved
        // brightness- or Hóa-keyed trigger withholds the chart as UNRESOLVED.
        const co = co1Reasons(host, spec.palace, spec.co1.ownEntry, spec.co1.verdictClass);
        reasons.push(...co.exclusion, ...co.unresolved);
        outcome = reasons.some(r => !r.startsWith('co1_unresolved:')) ? 'EXCLUDED' : co.unresolved.length ? 'UNRESOLVED' : 'POSITIVE';
    }
    const out = { ...base, outcome, reasons };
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
    if (CANDIDATES[candidateId].readings[readingId].co1) counts.unresolved = 0;
    const gainSet = [];
    c.charts.forEach((boxes, i) => {
        const r = evaluateCandidate(boxes, candidateId, readingId);
        if (r.outcome === 'NEGATIVE') return;
        counts.positives++;
        if (!c.eligible[i]) counts.rawGain++;
        if (r.tailHit) counts.tailHits++;
        if (r.outcome === 'EXCLUDED') { counts.exclusionHits++; return; }
        if (r.outcome === 'UNRESOLVED') { counts.unresolved++; return; }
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
    if (spec.readings.co1_fail_closed)
        row.co1Reasons = evaluateCandidate(c.charts[i], candidateId, 'co1_fail_closed').reasons.filter(x => x.startsWith('co1_'));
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
    const baseIds = ids.filter(r => !spec.readings[r].co1);
    const split = i => new Set(baseIds.map(r => res[i][r].outcome)).size > 1;
    const co1 = spec.readings.co1_fail_closed ? i => res[i].co1_fail_closed : null;
    const co1Only = (i, kind) => Boolean(co1) && baseIds.every(r => res[i][r].outcome === 'POSITIVE') && co1(i).outcome === kind;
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
        reading_split_other: i => split(i) && !baseIds.some(r => res[i][r].reasons.some(x => x.startsWith('flank_split:'))),
        positive_with_same_direction_tail: i => Boolean(spec.tail) && positive(i) && res[i][primary].tailHit,
        // Revision 2: CO-1 witnesses (near misses are positive under every earlier reading; CO-1 decides).
        positive_co1_gain: i => Boolean(co1) && co1(i).outcome === 'POSITIVE' && !c.eligible[i],
        positive_co1_overlap: i => Boolean(co1) && co1(i).outcome === 'POSITIVE' && c.eligible[i],
        near_miss_co1_exclusion: i => co1Only(i, 'EXCLUDED'),
        near_miss_co1_unresolved: i => co1Only(i, 'UNRESOLVED')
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
    const pick = selection => Object.fromEntries(CANDIDATE_IDS.map(id => [id, selection[id] === null ? null : selection[id] || CANDIDATES[id].packetReading]));
    const unionFor = selection => {
        const chosen = pick(selection);
        const used = CANDIDATE_IDS.filter(id => chosen[id] !== null);
        const sets = used.map(id => gainSets[id][chosen[id]]);
        const byPalace = p => unionOf(used.filter(id => CANDIDATES[id].palace === p).map(id => gainSets[id][chosen[id]]));
        const tb = byPalace('tai_bach'), dt = byPalace('dien_trach');
        const all = unionOf(sets);
        return { readings: chosen, gain: all.length, taiBach: tb.length, dienTrach: dt.length,
            shared: tb.filter(i => dt.includes(i)).length, coverageAfter: c.meta.baselineEligibleCharts + all.length };
    };
    const unions = { host: unionFor(UNION_SELECTIONS.host), flank: unionFor(UNION_SELECTIONS.flank), co1: unionFor(UNION_SELECTIONS.co1) };
    // Every combination of the multi-reading candidates over the pre-CO-1 readings, to show which choices move the union.
    const baseReadings = id => readingIds(id).filter(r => !CANDIDATES[id].readings[r].co1);
    const multi = CANDIDATE_IDS.filter(id => baseReadings(id).length > 1);
    const combos = [];
    const walk = (k, sel) => {
        if (k === multi.length) { const u = unionFor(sel); combos.push({ readings: Object.fromEntries(multi.map(id => [id, sel[id]])), gain: u.gain }); return; }
        for (const r of baseReadings(multi[k])) walk(k + 1, { ...sel, [multi[k]]: r });
    };
    walk(0, {});
    unions.allCombinations = combos;
    const witnesses = Object.fromEntries(CANDIDATE_IDS.map(id => [id, witnessesFor(c, id)]));
    return { cohort: c.meta, locators, candidates, unions, co1: co1Summary(c),
        packetComparison: comparePacket(candidates, unions, locators, c.meta), witnesses };
}

// Revision 2: the clause table (with pinned line hashes) and, per prepared candidate, how often each
// CO-1 clause fired on the cohort among the candidate's condition-positive charts.
function co1Summary(c) {
    const lines = [...new Set(Object.values(CO1_ENTRIES).flatMap(e => Object.values(e).flat().map(x => x.line)))].sort((a, b) => a - b);
    const perCandidate = {};
    for (const id of CANDIDATE_IDS.filter(x => CANDIDATES[x].readings.co1_fail_closed)) {
        const fired = {};
        for (const boxes of c.charts) {
            const r = evaluateCandidate(boxes, id, 'co1_fail_closed');
            for (const reason of r.reasons.filter(x => x.startsWith('co1_'))) fired[reason] = (fired[reason] || 0) + 1;
        }
        perCandidate[id] = { ownEntry: CANDIDATES[id].co1.ownEntry, verdictClass: CANDIDATES[id].co1.verdictClass,
            against: AGAINST[CANDIDATES[id].co1.verdictClass],
            firedOnCohort: Object.fromEntries(Object.entries(fired).sort(([a], [b]) => a.localeCompare(b))) };
    }
    return { rule: 'EVALUATION.md §2 CO-1 statement only; clause table CO1_ENTRIES is this oracle\'s own reading',
        clauseLines: lines.map(line => ({ file: 'J2', line, ...lineSha256('J2', line) })),
        entries: CO1_ENTRIES, perCandidate };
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
// A case either lists `boxes`, or (revision 2 shorthand) gives `host: {branch, stars}` for a single
// host-palace box; `scope: "co1"` cases state the expectation for the CO-1 reading only.
export function syntheticBoxes(k) {
    if (k.boxes) return k.boxes;
    return [{ cungName: PALACE_LABELS[CANDIDATES[k.candidateId].palace], chiName: k.host.branch, majorStars: k.host.stars, goodStars: [], badStars: [] }];
}

export function checkSyntheticCases(cases) {
    const problems = [];
    for (const raw of cases) {
        const k = { ...raw, boxes: syntheticBoxes(raw) };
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
        if (k.scope === 'co1') {
            if (Object.keys(k.expected).join() !== 'co1_fail_closed') problems.push(`${k.caseId}: a co1-scope case names the CO-1 reading only`);
        } else if (Object.keys(k.expected).sort().join() !== readingIds(k.candidateId).filter(r => !CANDIDATES[k.candidateId].readings[r].co1).sort().join())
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
