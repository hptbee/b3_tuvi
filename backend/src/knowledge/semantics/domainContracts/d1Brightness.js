// M3-DFR-D1D6/1 D-1: source-bound brightness for J2 clauses (BR-BIND/1), with BR-CONTEST/1 (A1', leaf agreement over the candidate
// grades of a cell J2 grades twice), A2 + DN-AGREE/1 + COMBINED (Thai Duong, DN-COMBINED) and BR-ATTRIBUTION/1.
// Evaluation uses the existing sourceBrightness evaluator with a COPY of the proposed binding set switched to adopted:true.
// bindings.js and its frozen exports are never touched. The grade a clause is evaluated on is the pinned J2 profile cell; the
// engine/T1 grade shown on the chart is attribution only and never feeds the result ("displayed" is not "evaluated").
import {
    evaluateSourceBoundCondition, describeSourceCell, resolveClauseBinding, loadSourceProfiles, decodeWave1Letters, PENDING_LABEL_GROUPS,
} from '../sourceBrightness/sourceBrightness.js';
import { PROPOSED_CLAUSE_BINDINGS } from '../sourceBrightness/bindings.js';
import { profileContentSha256 } from '../brightnessProfiles.js';
import { D1_PROFILE_PIN, BR_CONTEST, D1_DISPUTES, P2BR_DN_PALACES, CT13_DN_PALACES, P2BR_DN_EXT_PALACES } from './contracts.js';

export const D1_CONTRACT = 'MDC-D1-D6/1';
/** MDC-P2BR/1 (owner decision OD-D1D6-P2-01): the palace hook's contract id on its leaf details. */
export const P2BR_CONTRACT = 'MDC-P2BR/1';
const FOLD = D1_PROFILE_PIN.foldInferenceId;
const DISPLAY_SOURCE = 'T1 Tân Biên (display only; not used for evaluation)';
export const DISPLAY_LABEL = 'theo Tân Biên';
export const CONTEST_LABEL = (a, b) => `hai câu trong cùng nguồn (J2:${a}, J2:${b}) có thể ghi khác nhau`;
const HOUR_TY = 1, HOUR_NGO = 7; // hour branch ids: 子 = 1, 午 = 7

let defaultProfiles = null;
const profilesOf = (profiles) => profiles ?? (defaultProfiles ??= loadSourceProfiles());

/** A copy of the proposed bindings with the J2 binding adopted. The exported frozen array is never mutated. */
let ADOPTED_BINDINGS = null; // deeply frozen, so one shared instance is safe
export function adoptedBindings() {
    return (ADOPTED_BINDINGS ??= Object.freeze(PROPOSED_CLAUSE_BINDINGS.map((b) => Object.freeze({ ...b, adopted: b.clauseSource === D1_PROFILE_PIN.clauseSource }))));
}

/** Evaluator reason -> contract reason (the original reasons are always kept beside it). */
const REASON_MAP = Object.freeze({
    CELL_UNKNOWN: 'UNKNOWN_CELL', WORD_HAS_NO_SEAT_IN_OWN_TABLE: 'NO_REFERENT', LABEL_EQUIVALENCE_PENDING: 'LI_LIYI_OPEN',
    OVERLAY_PENDING_QBR01A: 'OVERLAY_PENDING_QBR01A', WORD_PENDING_QBR01A: 'OVERLAY_PENDING_QBR01A',
    CELL_CONTESTED: 'CONTESTED', FOLD_NOT_APPROVED: 'FOLD_NOT_APPROVED', INFERENCE_NOT_APPROVED: 'FOLD_NOT_APPROVED',
    PROFILE_NOT_BOUND: 'PROFILE_NOT_BOUND', PROFILE_HASH_MISMATCH: 'PROFILE_HASH_MISMATCH',
});
export const contractReasons = (reasons) => [...new Set(reasons.map((r) => REASON_MAP[r] ?? r))];

/** Profile identity check against the contract pin (never trusts the stored hash alone). */
const PIN_CACHE = new WeakMap(); // frozen profile objects only: a frozen object cannot change under the cache
export function profilePinProblem(profiles) {
    const p = profilesOf(profiles)[D1_PROFILE_PIN.profileId];
    if (!p) return 'PROFILE_NOT_FOUND';
    const frozen = Object.isFrozen(p);
    if (frozen && PIN_CACHE.has(p)) return PIN_CACHE.get(p);
    let problem = null;
    if (p.version !== D1_PROFILE_PIN.profileVersion || p.contentSha256 !== D1_PROFILE_PIN.profileContentSha256) problem = 'PROFILE_HASH_MISMATCH';
    else { try { if (profileContentSha256(p) !== D1_PROFILE_PIN.profileContentSha256) problem = 'PROFILE_HASH_MISMATCH'; } catch { problem = 'PROFILE_HASH_MISMATCH'; } }
    if (frozen) PIN_CACHE.set(p, problem);
    return problem;
}

const foldCovered = (profile) => profile.approval?.status === 'approved' && (profile.approval.covers ?? []).includes(FOLD);

/** True when the cell (or a word's only seats in the row) exists only through INF-W2-FOLD-01. */
function foldDependency(profile, starId, branch, words) {
    const row = profile.cells[starId];
    const folded = (c) => c.foldedGrade !== undefined && Array.isArray(c.inferenceIds) && c.inferenceIds.includes(FOLD);
    const cell = row?.[String(branch)];
    if (cell && folded(cell)) return true;
    const norm = (w) => { const { scriptFolds = {}, gradeFolds = {} } = profile.normalisation; let x = Object.hasOwn(scriptFolds, w) ? scriptFolds[w] : w; return Object.hasOwn(gradeFolds, x) ? gradeFolds[x] : x; };
    for (const w of words) {
        const seats = Object.values(row ?? {}).filter((c) => c.status === 'DOCUMENTED' && (c.foldedGrade ?? c.grade) === norm(w));
        if (seats.length && seats.every(folded)) return true;
    }
    return false;
}

function normaliser(profile) {
    const { scriptFolds = {}, gradeFolds = {} } = profile.normalisation;
    return (w) => { const x = Object.hasOwn(scriptFolds, w) ? scriptFolds[w] : w; return Object.hasOwn(gradeFolds, x) ? gradeFolds[x] : x; };
}

/** BR-CONTEST/1 entry for (star, branchId), or null. */
export const contestedCell = (starId, branch) => BR_CONTEST.find((c) => c.star === starId && c.branch === branch) ?? null;
const candidateGrades = (profile, contest) => [...new Set(contest.candidates.map((c) => normaliser(profile)(c.grade)))];
const contestLines = (contest) => [...new Set(contest.candidates.map((c) => c.line))];

const paletteOf = (normalized, target) => normalized?.palaces?.find((p) => p.functionId === target) ?? null;

/** BR-ATTRIBUTION/1: the grade EVALUATED (J2) is separate from the grade DISPLAYED (T1, "theo Tân Biên"). */
function attributionOf(profile, starId, branch, evaluated, displayed) {
    return {
        evaluatedGrade: {
            source: 'J2', profileId: D1_PROFILE_PIN.profileId, version: D1_PROFILE_PIN.profileVersion, contentSha256: D1_PROFILE_PIN.profileContentSha256,
            editionId: profile?.source?.editionId ?? null, starId, branch,
            ...(evaluated.candidates ? { candidates: evaluated.candidates, lines: evaluated.lines ?? null, label: evaluated.label ?? null }
                : { grade: evaluated.grade ?? null, printedLabel: evaluated.printedLabel ?? null, foldedGrade: evaluated.foldedGrade ?? null }),
            ...(evaluated.dn ? { dn: evaluated.dn } : {}),
        },
        displayedGrade: { grade: displayed?.brightness ?? null, label: displayed?.brightnessLabel ?? null, note: DISPLAY_LABEL, source: DISPLAY_SOURCE },
    };
}
const cellEvaluated = (cell) => ({ grade: cell?.grade ?? null, printedLabel: cell?.printedLabel ?? null, foldedGrade: cell?.folded ? cell.grade : null });

/** Several distinct single-letter grades as one positive word set, or null. */
function letterSet(letters) {
    if (!Array.isArray(letters) || letters.length < 2 || new Set(letters).size !== letters.length) return null;
    const parts = letters.map((l) => decodeWave1Letters([l]));
    if (!parts.every((x) => x.ok && !x.condition.negated)) return null;
    return { ok: true, condition: { form: 'WORDS', words: parts.flatMap((x) => x.condition.words), negated: false } };
}

/** Leaf status over a grade g for word set `words` (normalised) and negation. */
const leafUnder = (g, words, negated) => (words.has(g) !== negated ? 'MATCH' : 'NO_MATCH');

/**
 * The COMBINED rule for a Thai Duong grade leaf (MDC-D1-D6 section 1.1 / DN-GRADE-COMBINED/1). PURE.
 * seatGrade: J2:165-170 seat grade word; birth: 'DAY' | 'NIGHT' | null; evaluateUnder(grade) -> 'MATCH' | 'NO_MATCH'.
 * B = {廟, 旺} (DAY) or {陷} (NIGHT) from J2:164. g(s) not in B -> DN_GRADE_DISAGREE; else the leaf must agree under g(s) and every
 * member of B, otherwise DN_GRADE_DISAGREE.
 */
export function combinedThaiDuongLeaf({ seatGrade, birth, evaluateUnder }) {
    const B = birth === 'DAY' ? ['廟', '旺'] : birth === 'NIGHT' ? ['陷'] : null;
    if (!B) return { result: 'UNRESOLVED', reason: 'DN_BIRTH_UNKNOWN' };
    if (!B.includes(seatGrade)) return { result: 'UNRESOLVED', reason: 'DN_GRADE_DISAGREE' };
    const results = [seatGrade, ...B].map((g) => evaluateUnder(g));
    return results.every((r) => r === results[0]) ? { result: results[0], reason: null } : { result: 'UNRESOLVED', reason: 'DN_GRADE_DISAGREE' };
}

/** DN-AGREE/1: hour branch 子 -> NIGHT, 午 -> DAY, any other hour -> DN_BOUNDARY_OPEN, unknown hour -> HOUR_UNKNOWN. */
export function dnAgree({ hourBranch, inputMissing = false }) {
    if (inputMissing || !Number.isInteger(hourBranch) || hourBranch < 1 || hourBranch > 12) return { birth: null, reason: 'HOUR_UNKNOWN' };
    if (hourBranch === HOUR_TY) return { birth: 'NIGHT', reason: null };
    if (hourBranch === HOUR_NGO) return { birth: 'DAY', reason: null };
    return { birth: null, reason: 'DN_BOUNDARY_OPEN' };
}

/**
 * The leaf hook for brightness leaves of J2 clauses. Returns undefined for every other op (the default evaluation path continues).
 * A hooked leaf is MATCH, NO_MATCH or UNRESOLVED; a contested leaf is UNRESOLVED with detail.state 'CONTESTED' (never MATCH/NO_MATCH).
 * dnCombined: DN-COMBINED is active (Thai Duong grade leaves are evaluated by DN-AGREE/1 + COMBINED; otherwise DN_GRADE_OPEN).
 * Scope (MDC-D1-D6/1, record scope.leftUnresolved "DK.D1 extension to P2 palace units"): only a leaf whose target is the Menh palace is
 * decided. Any other target is UNRESOLVED: a Thai Duong leaf with DN_GRADE_OPEN (DN-COMBINED is Menh-scoped too), any other star with
 * PALACE_BRIGHTNESS_NOT_DECIDED.
 */
/** Exact 2-element ordered ['M', 'V'] (廟旺) pair check (MDC-BR-COMPLETE/1#BR-MV-PAIR). */
export const isExactMvPair = (letters) => Array.isArray(letters) && letters.length === 2 && letters[0] === 'M' && letters[1] === 'V';

export function createD1Hook({ profiles = null, bindings = adoptedBindings(), dnCombined = false, palace: palaceScope = null, mvPair = false } = {}) {
    // palace = { dn } (MDC-P2BR/1, only when that key is active): the hook of P2 palace units. It decides only non-Menh targets, at the
    // branch of the function palace holding the star, with the Menh rules (BR-BIND/1, BR-CONTEST/1 agreement-only, R13 no-referent,
    // UNKNOWN_CELL, fold) and a STRICT 閑 rule (OD-D1D6-P2-01a: every leaf at a 閑 seat is OVERLAY_PENDING_QBR01A); a Menh target stays under MDC-D1-D6/1#D1 (MENH_NOT_IN_P2_SCOPE). Thai Duong is decided only
    // when dn (MDC-P2BR/1#P2-BR-DN) is set and the target is one of P2BR_DN_PALACES, otherwise DN_GRADE_OPEN.
    // palace = null: exactly the Menh-only behaviour (any other target PALACE_BRIGHTNESS_NOT_DECIDED / DN_GRADE_OPEN).
    const p2 = palaceScope !== null && typeof palaceScope === 'object';
    return (node, side, path, env) => {
        if (node.op !== 'brightness') return undefined;
        const detailBase = p2 ? { contract: P2BR_CONTRACT, decision: 'P2-BR', op: 'brightness', star: node.star, target: node.target, grades: node.grades }
            : { contract: D1_CONTRACT, decision: 'D1', op: 'brightness', star: node.star, target: node.target, grades: node.grades };
        const unresolved = (state, reasons, extra = {}) => ({ status: 'UNRESOLVED', detail: { ...detailBase, state, reasons, ...extra } });
        if (p2 && node.target === 'menh') return unresolved('UNRESOLVED', ['MENH_NOT_IN_P2_SCOPE']);
        if (!p2 && node.target !== 'menh') return unresolved('UNRESOLVED', [node.star === 'thai_duong' ? 'DN_GRADE_OPEN' : 'PALACE_BRIGHTNESS_NOT_DECIDED']);
        const ct13Dn = p2 && palaceScope.ct13Dn === true && CT13_DN_PALACES.includes(node.target);
        const p2brDnExt = p2 && palaceScope.p2brDnExt === true && P2BR_DN_EXT_PALACES.includes(node.target);
        const dnActive = p2 ? (palaceScope.dn === true && P2BR_DN_PALACES.includes(node.target)) || ct13Dn || p2brDnExt : dnCombined;
        const pin = profilePinProblem(profiles);
        if (pin) return unresolved('UNRESOLVED', [pin]);
        const profile = profilesOf(profiles)[D1_PROFILE_PIN.profileId];
        const palace = paletteOf(env.normalized, node.target);
        const star = palace?.stars?.find((s) => s.starId === node.star) ?? null;
        if (!palace || !Number.isInteger(palace.branchId) || palace.branchId < 1 || palace.branchId > 12) return unresolved('UNRESOLVED', ['BRANCH_UNKNOWN']);
        if (!star) return unresolved('UNRESOLVED', ['STAR_NOT_AT_TARGET']);
        const branch = palace.branchId;
        const attribution = (evaluated) => attributionOf(profile, node.star, branch, evaluated, star);
        const bound = resolveClauseBinding(D1_PROFILE_PIN.clauseSource, { bindings, profiles: profilesOf(profiles) });
        // MDC-P2BR/1 S2 only: a Thai Duong palace leaf under DN may list several grade letters, read as one grade-word set (J2 廟旺 =
        // {廟, 旺}, the COMBINED set reading). Under MDC-BR-COMPLETE/1#BR-MV-PAIR (mvPair === true), exact ordered ['M', 'V'] is decoded
        // as { form: 'WORDS', words: ['廟', '旺'], negated: false } on non-P2-DN leaves only. Every other multi-letter leaf stays unsupported.
        const p2ThaiDuongDn = p2 && node.star === 'thai_duong' && dnActive;
        const allowMvPairLeaf = mvPair === true && !p2ThaiDuongDn;
        const mvPairDecoded = allowMvPairLeaf && isExactMvPair(node.grades);
        const decoded = p2ThaiDuongDn
            ? (letterSet(node.grades) ?? decodeWave1Letters(node.grades))
            : decodeWave1Letters(node.grades, { allowMvPair: allowMvPairLeaf });
        const norm = normaliser(profile);
        const words = decoded.ok ? new Set(decoded.condition.words.map(norm)) : null;
        const negated = decoded.ok ? decoded.condition.negated : false;

        // A2 / DN-AGREE/1 / COMBINED: Thai Duong's grade follows birth time (J2:164) against its seat (J2:165-170).
        if (node.star === 'thai_duong') {
            if (!dnActive) return unresolved('UNRESOLVED', ['DN_GRADE_OPEN'], { branch, attribution: attribution({}) });
            if (bound.status !== 'BOUND') return unresolved('UNRESOLVED', contractReasons(bound.reasons), { branch, originalReasons: bound.reasons, attribution: attribution({}) });
            if (!decoded.ok) return unresolved('UNRESOLVED', ['UNSUPPORTED_LEAF_ENCODING'], { branch, attribution: attribution({}) });
            const dn = dnAgree({ hourBranch: env.chartRef?.hourBranch, inputMissing: env.inputMissing === true });
            if (dn.reason) return unresolved('UNRESOLVED', [dn.reason], { branch, attribution: attribution({ dn: { rule: 'DN-AGREE/1', birth: null } }) });
            const cell = describeSourceCell({ profileId: D1_PROFILE_PIN.profileId, starId: node.star, branch }, { profiles: profilesOf(profiles) });
            if (!cell || cell.outcome !== 'DOCUMENTED') return unresolved('UNRESOLVED', ['UNKNOWN_CELL'], { branch, attribution: attribution({}) });
            if (cell.overlay.length) return unresolved('UNRESOLVED', ['OVERLAY_PENDING_QBR01A'], { branch, attribution: attribution(cellEvaluated(cell)) });
            if (cell.folded && !foldCovered(profile)) return unresolved('UNRESOLVED', ['FOLD_NOT_APPROVED'], { branch, attribution: attribution(cellEvaluated(cell)) });
            const g = norm(cell.grade);
            // MDC-CT13/1#OD-CT13-01 (tu_tuc exclusion-side 陷 / night-Tý guard): night Tý hour is deterministically excluded (J2:604),
            // day Ngọ hour on a non-陷 seat (e.g. Mùi 得地) agrees NO_MATCH across both seat grade and DAY {廟,旺}, while day Ngọ on a
            // 陷 seat (Sửu) stays UNRESOLVED (DN_GRADE_DISAGREE) via combinedThaiDuongLeaf below.
            if (ct13Dn && node.target === 'tu_tuc' && side === 'exclusion' && words.size === 1 && words.has('陷') && !negated) {
                const evaluated = { ...cellEvaluated(cell), dn: { rule: 'OD-CT13-01 TU_TUC_EXCLUSION', birth: dn.birth, hourBranch: env.chartRef.hourBranch, seatGrade: g } };
                if (dn.birth === 'NIGHT') {
                    return { status: 'MATCH', detail: { ...detailBase, state: 'MATCH', reasons: [], branch, originalReasons: [], attribution: attribution(evaluated) } };
                }
                if (dn.birth === 'DAY' && g !== '陷') {
                    return { status: 'NO_MATCH', detail: { ...detailBase, state: 'NO_MATCH', reasons: [], branch, originalReasons: [], attribution: attribution(evaluated) } };
                }
            }
            const combined = combinedThaiDuongLeaf({ seatGrade: g, birth: dn.birth, evaluateUnder: (grade) => leafUnder(grade, words, negated) });
            const evaluated = { ...cellEvaluated(cell), dn: { rule: 'DN-AGREE/1 + COMBINED', birth: dn.birth, hourBranch: env.chartRef.hourBranch, seatGrade: g } };
            if (combined.result === 'UNRESOLVED') return unresolved('UNRESOLVED', [combined.reason], { branch, attribution: attribution(evaluated) });
            return { status: combined.result, detail: { ...detailBase, state: combined.result, reasons: [], branch, originalReasons: [], attribution: attribution(evaluated) } };
        }

        const evalCondition = mvPairDecoded
            ? { form: 'WORDS', words: ['廟', '旺'], negated: false }
            : { form: 'WAVE1_LETTERS', letters: [...node.grades] };
        const answer = evaluateSourceBoundCondition({ clauseSource: D1_PROFILE_PIN.clauseSource, starId: node.star, branch, condition: evalCondition }, { profiles: profilesOf(profiles), bindings });
        const cell = answer.cell;
        const reasons = contractReasons(answer.reasons);

        // BR-CONTEST/1 (A1'): the same rules (binding, R12 overlay, R13 referent, fold) first; then leaf agreement over the candidate grades.
        const contest = contestedCell(node.star, branch);
        // (R12 overlay on the table cell does not hide a contest: a leaf the candidate grades disagree on is CONTESTED; one they agree on
        // is still OVERLAY_PENDING_QBR01A. R13 NO_REFERENT / unknown / fold reasons from the evaluator are returned as they are.)
        if (contest && (answer.result !== 'UNRESOLVED' || answer.reasons.every((r) => r === 'OVERLAY_PENDING_QBR01A'))) {
            const grades = candidateGrades(profile, contest), lines = contestLines(contest);
            const results = grades.map((g) => leafUnder(g, words, negated));
            const evaluated = { candidates: grades, lines, label: lines.length > 1 ? CONTEST_LABEL(lines[0], lines[lines.length - 1]) : null };
            if (!results.every((r) => r === results[0])) return unresolved('CONTESTED', ['CROSS_LINE_GRADE_CONTEST'], { branch, originalReasons: [...answer.reasons], contest: { cell: contest.label, lines, agreed: false, results }, attribution: attribution(evaluated) });
            if (cell?.overlay?.length || answer.result === 'UNRESOLVED') return unresolved('UNRESOLVED', ['OVERLAY_PENDING_QBR01A'], { branch, originalReasons: [...answer.reasons], attribution: attribution(evaluated) });
            if (cell?.folded && !foldCovered(profile)) return unresolved('UNRESOLVED', ['FOLD_NOT_APPROVED'], { branch, originalReasons: [...answer.reasons], attribution: attribution(evaluated) });
            return { status: results[0], detail: { ...detailBase, state: results[0], reasons: [], branch, originalReasons: [], contest: { cell: contest.label, lines, agreed: true }, attribution: attribution(evaluated) } };
        }

        if (answer.result === 'MATCH' || answer.result === 'NO_MATCH') {
            // MDC-P2BR/1 strict 閑 (owner clarification OD-D1D6-P2-01a): at a seat carrying the 閑 overlay EVERY palace leaf is UNRESOLVED,
            // favourable or 陷; the printed base grade is never used. The Menh R12 path above (palace scope off) is unchanged.
            if (p2 && (profile.cells[node.star]?.[String(branch)]?.overlay ?? []).length) return unresolved('UNRESOLVED', ['OVERLAY_PENDING_QBR01A'], { branch, originalReasons: [...answer.reasons], idleSeat: 'OD-D1D6-P2-01a', attribution: attribution(cellEvaluated(cell)) });
            // Defence in depth: a result that rests on the fold is refused unless the approval covers INF-W2-FOLD-01.
            const decodedWords = decoded.ok ? decoded.condition.words : [];
            if (!foldCovered(profile) && foldDependency(profile, node.star, branch, decodedWords)) return unresolved('UNRESOLVED', ['FOLD_NOT_APPROVED'], { branch, originalReasons: answer.reasons, attribution: attribution(cellEvaluated(cell)) });
            return { status: answer.result, detail: { ...detailBase, state: answer.result, reasons: [], branch, originalReasons: [], attribution: attribution(cellEvaluated(cell)) } };
        }
        const state = answer.result === 'CONTESTED' ? 'CONTESTED' : 'UNRESOLVED';
        return unresolved(state, state === 'CONTESTED' && !reasons.includes('CONTESTED') ? [...reasons, 'CONTESTED'] : reasons, { branch, originalReasons: [...answer.reasons], attribution: attribution(cellEvaluated(cell)) });
    };
}

// ---- seat-label units ---------------------------------------------------------------------------------------------
function branchLeaves(tree, out = []) {
    if (!tree || typeof tree !== 'object') return out;
    if (tree.op === 'branch' && tree.target === 'menh' && Array.isArray(tree.branchIds)) out.push(...tree.branchIds);
    tree.items?.forEach((n) => branchLeaves(n, out));
    if (tree.item) branchLeaves(tree.item, out);
    return out;
}

/** Leading grade of a seat label ('旺地' -> '旺', '入廟' -> '廟'), or null. Longest vocabulary word wins. */
export function leadingGrade(profile, seatLabel) {
    const { scriptFolds = {}, gradeFolds = {} } = profile.normalisation;
    const words = [...new Set([...profile.gradeVocabulary, ...Object.keys(gradeFolds), ...Object.keys(scriptFolds)])].sort((a, b) => b.length - a.length);
    const hit = words.find((w) => seatLabel.startsWith(w));
    return hit ? normaliser(profile)(hit) : null;
}

const BRANCH_CHARS = '子丑寅卯辰巳午未申酉戌亥';
/**
 * Per-branch grade words of a seat label. '旺地' applies to every branch ({all}); '丑入廟／未得地' and '午陷／未申利益' name branches
 * (子=1 ... 亥=12) before each grade. Returns { all, byBranch } or null when a segment has no recognisable leading grade.
 */
export function labelGradesByBranch(profile, seatLabel) {
    const composite = seatLabel.includes('／');
    const byBranch = new Map();
    let all = null;
    for (const segment of seatLabel.split('／')) {
        let i = 0;
        const named = [];
        while (i < segment.length && BRANCH_CHARS.includes(segment[i])) { named.push(BRANCH_CHARS.indexOf(segment[i]) + 1); i += 1; }
        const grade = leadingGrade(profile, segment.slice(i));
        if (grade === null) return null;
        if (!named.length) { if (composite) return null; all = grade; } else for (const b of named) byBranch.set(b, grade);
    }
    return { all, byBranch };
}

/**
 * A seat-label unit (blocker 'D-1 (seat label...)', field seatLabel) is covered by D-1 only when, for EVERY branch of the unit's
 * branch condition on the host's Menh, the bound W2 cell is DOCUMENTED, not folded-without-approval, has no overlay, and its grade
 * is the leading grade of seatLabel. A cell J2 grades twice (BR-CONTEST/1) is supported only when EVERY candidate grade is the label's
 * grade, otherwise CONTESTED. Thai Duong seat labels are DN_GRADE_OPEN unless DN-COMBINED is active, then DN-AGREE/1 + COMBINED apply
 * on the chart's own Menh seat (the unit's other branches are not evaluated for a Thai Duong label).
 */
export function evaluateSeatLabel({ view, normalized, profiles = null, bindings = adoptedBindings(), dnCombined = false, hourBranch = null, inputMissing = false }) {
    const fail = (state, reasons, extra = {}) => ({ supported: false, state, reasons, ...extra });
    const pin = profilePinProblem(profiles);
    if (pin) return fail('UNRESOLVED', [pin]);
    const profile = profilesOf(profiles)[D1_PROFILE_PIN.profileId];
    let branches = [...new Set(branchLeaves(view.condition))].sort((a, b) => a - b);
    if (!view.seatLabel || !branches.length || branches.some((b) => !Number.isInteger(b) || b < 1 || b > 12)) return fail('UNRESOLVED', ['SEAT_LABEL_NOT_SUPPORTED']);
    const thaiDuong = view.starId === 'thai_duong';
    if (thaiDuong && !dnCombined) return fail('UNRESOLVED', ['DN_GRADE_OPEN'], { branches });
    const bound = resolveClauseBinding(D1_PROFILE_PIN.clauseSource, { bindings, profiles: profilesOf(profiles) });
    if (bound.status !== 'BOUND') return fail('UNRESOLVED', contractReasons(bound.reasons), { branches, originalReasons: bound.reasons });
    const wanted = labelGradesByBranch(profile, view.seatLabel);
    if (wanted === null) return fail('UNRESOLVED', ['SEAT_LABEL_NOT_SUPPORTED'], { branches });
    const norm = normaliser(profile);
    const host = paletteOf(normalized, 'menh')?.stars?.find((s) => s.starId === view.starId) ?? null;
    let dn = null;
    if (thaiDuong) {
        const own = paletteOf(normalized, 'menh')?.branchId;
        if (!branches.includes(own)) return fail('UNRESOLVED', ['SEAT_LABEL_NOT_SUPPORTED'], { branches });
        branches = [own];
        dn = dnAgree({ hourBranch, inputMissing });
        if (dn.reason) return fail('UNRESOLVED', [dn.reason], { branches });
    }
    const cells = [];
    const contests = [];
    for (const branch of branches) {
        const cell = describeSourceCell({ profileId: D1_PROFILE_PIN.profileId, starId: view.starId, branch }, { profiles: profilesOf(profiles) });
        if (!cell) return fail('UNRESOLVED', ['UNKNOWN_CELL'], { branches });
        const contest = contestedCell(view.starId, branch);
        if (cell.outcome === 'CONTESTED' && !contest) return fail('CONTESTED', ['CONTESTED'], { branches });
        if (cell.outcome !== 'DOCUMENTED' && !(contest && cell.outcome === 'CONTESTED')) return fail('UNRESOLVED', ['UNKNOWN_CELL'], { branches });
        if (cell.overlay.length) return fail('UNRESOLVED', ['OVERLAY_PENDING_QBR01A'], { branches });
        if (cell.folded && !foldCovered(profile)) return fail('UNRESOLVED', ['FOLD_NOT_APPROVED'], { branches });
        const lead = wanted.byBranch.get(branch) ?? wanted.all;
        if (lead === null || lead === undefined) return fail('UNRESOLVED', ['SEAT_LABEL_NOT_SUPPORTED'], { branches });
        if (thaiDuong) {
            const g = norm(cell.grade);
            const combined = combinedThaiDuongLeaf({ seatGrade: g, birth: dn.birth, evaluateUnder: (grade) => (grade === lead ? 'MATCH' : 'NO_MATCH') });
            if (combined.result !== 'MATCH') return fail('UNRESOLVED', [combined.result === 'NO_MATCH' ? 'SEAT_LABEL_NOT_SUPPORTED' : combined.reason], { branches });
            cells.push({ branch, printedLabel: cell.printedLabel, grade: cell.grade, folded: cell.folded, dn: { birth: dn.birth, seatGrade: g } });
            continue;
        }
        if (contest) {
            const grades = candidateGrades(profile, contest);
            if (!grades.every((g) => g === lead)) return fail('CONTESTED', ['CROSS_LINE_GRADE_CONTEST'], { branches, contest: { cell: contest.label, candidates: grades, lines: contestLines(contest) } });
            contests.push({ branch, candidates: grades });
            cells.push({ branch, printedLabel: cell.printedLabel, grade: lead, folded: cell.folded, candidates: grades });
            continue;
        }
        if (norm(cell.grade) !== lead) {
            const pending = PENDING_LABEL_GROUPS.some((g) => g.includes(norm(cell.grade)) && g.includes(lead));
            return fail('UNRESOLVED', [pending ? 'LI_LIYI_OPEN' : 'SEAT_LABEL_NOT_SUPPORTED'], { branches });
        }
        cells.push({ branch, printedLabel: cell.printedLabel, grade: cell.grade, folded: cell.folded });
    }
    const first = cells[0];
    const evaluated = first.candidates ? { candidates: first.candidates, lines: null } : { grade: first.grade, printedLabel: first.printedLabel, foldedGrade: first.folded ? first.grade : null, ...(first.dn ? { dn: first.dn } : {}) };
    return { supported: true, state: 'SUPPORTED', reasons: [], branches, cells, attribution: attributionOf(profile, view.starId, branches[0], evaluated, host) };
}

/** A brightness leaf of a clause whose source is NOT J2 (a T1 / Tan Bien clause, say): no crosswalk, never evaluated. */
export function createProfileNotBoundHook() {
    return (node) => (node.op === 'brightness'
        ? { status: 'UNRESOLVED', detail: { contract: D1_CONTRACT, decision: 'D1', op: 'brightness', state: 'UNRESOLVED', reasons: ['PROFILE_NOT_BOUND'] } }
        : undefined);
}

/** D1-AM3: non-J2 variants that never decide but are disclosed (Rule D disputes[]) where they could change a result. */
export function d1Disputes({ unitId, hostStar, hostBranch }) {
    return D1_DISPUTES.filter((d) => d.units.includes(unitId) && d.star === hostStar && (d.branches === null || d.branches.includes(hostBranch)))
        .map((d) => ({ variant: d.variant, note: d.note, neverDecisive: true, hostStar, hostBranch }));
}

/**
 * MDC-P2BR/1 disclosures for a P2 palace unit: the same non-J2 variants (D1-AM3), matched by host star and the branch of the function
 * palace holding it (the M3 unit lists do not apply to palace units). They never decide.
 */
export function p2BrightnessDisputes({ hostStar, hostBranch }) {
    return D1_DISPUTES.filter((d) => d.star === hostStar && (d.branches === null || d.branches.includes(hostBranch)))
        .map((d) => ({ variant: d.variant, note: d.note, neverDecisive: true, hostStar, hostBranch }));
}

/** True when a compiled unit's binding sources are exactly the J2 edition the W2 profile is bound to (BR-BIND/1). */
export function isJ2BoundUnit(unit) {
    const j2 = PROPOSED_CLAUSE_BINDINGS.find((b) => b.clauseSource === D1_PROFILE_PIN.clauseSource);
    const sources = unit?.binding?.sources;
    return !!j2 && Array.isArray(sources) && sources.length > 0 && sources.every((x) => x?.sourceId === j2.sourceId && x?.editionId === j2.editionId);
}
