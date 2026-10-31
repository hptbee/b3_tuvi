// Blocker string -> blocker group, literal first-match table of docs/planning/M3_DOMAIN_BLOCKER_DECISION_PACKAGE.md section 2.
// Pure. A string matching no row is 'UNCLASSIFIED', which no contract ever covers.
import { DK, D8_WITHHELD } from './contracts.js';

const has = (s, ...needles) => needles.some((n) => s.includes(n));
const starts = (s, ...prefixes) => prefixes.some((p) => s.startsWith(p));

/** First-match order exactly as the package table. */
export const BLOCKER_GROUPS = Object.freeze(['MIG', 'DN', 'BR_READ', 'D1', 'D3', 'D8A', 'D8_EX', 'D8_REG', 'D8_ATT', 'BODY', 'SOLO', 'SET', 'YB', 'REGION', 'OPEN']);

export function classifyBlocker(blocker) {
    const s = typeof blocker === 'string' ? blocker : '';
    if (has(s, 'existing SPECS candidate', 'which entry governs the pair')) return 'MIG';
    if (has(s, 'day_night_birth', 'M3W2C-DN-GRADE')) return 'DN';
    if (has(s, 'Q-BR-01', 'HWF-10', 'B4D03') && !s.startsWith('D-8')) return 'BR_READ';
    if (s.startsWith('D-1')) return 'D1';
    if (s.startsWith('D-3')) return 'D3';
    if (s.startsWith('D-8a')) return 'D8A';
    if (has(s, 'EX-DOMAIN', 'EX-QUATRAIN')) return 'D8_EX';
    if (starts(s, 'DSP-59', 'DSP-64', 'DSP-11', 'DSP-12', 'DSP-58', 'DSP-65', 'B3-ADJ-v1-016')) return 'D8_REG';
    if (s.startsWith('D-8') || s.startsWith('M3W1B-ROW-SEAT') || s.startsWith('DSP-40')) return 'D8_ATT';
    if (has(s, 'body_palace')) return 'BODY';
    if (has(s, 'solo_host')) return 'SOLO';
    if (has(s, 'RU.UNDEFINED_SET')) return 'SET';
    if (has(s, 'birth_year_branch')) return 'YB';
    if (has(s, 'birthplace_region')) return 'REGION';
    if (has(s, 'RU.READING_OPEN', 'RU.MARKER', 'RB-W1A-01', 'RB-W1A-02')) return 'OPEN';
    return 'UNCLASSIFIED';
}

/** The withheld sub-question a blocker string names, or null. */
export function withheldNamed(blocker) {
    const s = typeof blocker === 'string' ? blocker : '';
    return D8_WITHHELD.find((w) => (/^[A-Z0-9-]+$/.test(w) ? new RegExp(`(^|[^A-Za-z0-9-])${w}($|[^A-Za-z0-9-])`).test(s) : s.includes(w))) ?? null;
}

/** Decision a group needs; null when no contract here can cover the group. */
const COVERED_BY = Object.freeze({ D1: DK.D1, DN: DK.DN_COMBINED, D3: DK.L10, D8A: DK.D8A, D8_REG: DK.D8_REG, D8_EX: DK.D8_L_AGREE, D8_ATT: DK.D8_L_AGREE });
export const groupDecision = (group) => COVERED_BY[group] ?? null;

/**
 * Coverage of one blocker string under the active decisions: { group, covered, by, reason }.
 * A2: a Thai Duong unit's D-1 group also needs DN-COMBINED (its grade leaves wait for the day/night decision).
 */
export function blockerCoverage(blocker, active, { starId = null } = {}) {
    const group = classifyBlocker(blocker);
    const by = groupDecision(group);
    if (!by) return { blocker, group, covered: false, by: null, reason: 'GROUP_NOT_COVERED_BY_ANY_CONTRACT' };
    if ((group === 'D8_EX' || group === 'D8_ATT') && withheldNamed(blocker)) return { blocker, group, covered: false, by, reason: `WITHHELD_SUB_QUESTION:${withheldNamed(blocker)}` };
    if (group === 'D1' && starId === 'thai_duong' && !active.has(DK.DN_COMBINED)) return { blocker, group, covered: false, by: DK.DN_COMBINED, reason: 'DN_GRADE_OPEN' };
    return { blocker, group, covered: active.has(by), by, reason: active.has(by) ? null : 'DECISION_NOT_ACTIVE' };
}

/** Coverage of a whole unit: every blocker string must be covered. Empty blockers are not coverable (nothing to lift). */
export function unitBlockerCoverage(blockers, active, ctx = {}) {
    const rows = (blockers ?? []).map((b) => blockerCoverage(b, active, ctx));
    const uncovered = [...new Set(rows.filter((r) => !r.covered).map((r) => r.reason?.startsWith('WITHHELD') ? `${r.group}(${r.reason})` : r.group))];
    return { rows, covered: rows.length > 0 && uncovered.length === 0, uncovered };
}
