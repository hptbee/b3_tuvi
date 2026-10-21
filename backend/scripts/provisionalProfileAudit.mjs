#!/usr/bin/env node
// Independent audit of the internal provisional profile b3-provisional-editorial/v1 (PROVISIONAL_AI_BOARD).
// Spec / findings: docs/engineering/quality/PROVISIONAL_PROFILE_AUDIT.md
//
// Read-only. For every chart of the fixed 1152-chart engineering cohort this script:
//   1. builds its OWN palace model from the raw engine placement (calculateTuVi boxes: palace label + star names with
//      the brightness suffix stripped). It does not use normalizeChart, the semantic condition engine, the qualifier
//      engine, the claim adapter, the scenario files or provisionalProfile.js to decide anything;
//   2. evaluates, with literal predicates written here, each claim's default condition and the provisional outcome that
//      the board decisions state (six sát = Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp in the host
//      palace; #9 Thiên Cơ co-host in Nô Bộc; #14 Vũ Khúc co-host in Phu Thê; Liêm clause not evaluated; #2 widened
//      only when the four-star condition was the sole failure; #1 quarantined);
//   3. compares that, chart by chart, with the default runtime gate (read from one unchanged interpretChart call) and
//      the provisional profile evaluation (applied decisions, exact reason codes and flags), and per claim with the
//      shadow semantic evaluation as committed in shadow-parity-report.json (per-chart PARITY counts);
//   4. quantifies false positives / false negatives of the provisional outcome under every alternative reading the
//      board record names (reversal conditions, round-2 counter-readings, rejected / owner-reserved readings);
//   5. checks that no owner-sex operand and no brightness operand reaches the profile (static scan + full-cohort
//      mutation invariance) and counts owner-sex hits;
//   6. emits deterministic positive / negative witnesses per decision.
// Output: docs/engineering/semantic-engine/provisional-profile-audit.json (claim ids, decision ids, synthetic cohort tuple
// ids, star names and counts only; no birth payload beyond the synthetic tuple, no wording, no source locator).
//
// Modes
//   (default)  print the summary; writes nothing
//   --write    write the audit JSON (only when every check passes)
//   --check    exit 1 if the committed audit is stale or any check fails; writes nothing
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import claimsDoc from '../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { DEFAULT_PROVISIONAL_PROFILE, evaluateProvisionalProfile } from '../src/knowledge/semantics/provisionalProfile.js';
import { interpretChart } from '../src/interpretation/pipeline.js';

export const AUDIT_SCHEMA = 'provisional-profile-audit/v1';
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const AUDIT_PATH = 'docs/engineering/semantic-engine/provisional-profile-audit.json';
export const REPORT_PATH = 'docs/engineering/semantic-engine/provisional-profile-report.json';
export const SHADOW_PATH = 'docs/engineering/semantic-engine/shadow-parity-report.json';
export const PROFILE_SOURCE = 'backend/src/knowledge/semantics/provisionalProfile.js';
export const PROFILE_JSON = 'backend/src/knowledge/semantics/profiles/b3-provisional-editorial.v1.json';
export const AUDITOR = 'claude-opus-5-5 (AI engineering audit; not a human, expert or owner review)';

// ---------------------------------------------------------------------------------------------------------------
// Independent model. Literal tables written for this audit.
// ---------------------------------------------------------------------------------------------------------------
const COHORT_ID = 'solar-1984-1995-monthly15-hours0-6-12-18-sex-v1';
export function cohortInputs() {
    const out = [];
    for (let year = 1984; year <= 1995; year++) for (let month = 1; month <= 12; month++)
        for (const hour of [0, 6, 12, 18]) for (const gender of [-1, 1]) out.push({ day: 15, month, year, hour, gender });
    return out;
}
const p2 = (n) => String(n).padStart(2, '0');
export const tupleId = ({ year, month, day, hour, gender }) => `${year}-${p2(month)}-${p2(day)} h${hour} g${gender}`;
export function parseTupleId(text) {
    const m = /^(\d{4})-(\d{2})-(\d{2}) h(\d{1,2}) g(-?1)$/.exec(text);
    if (!m) throw new Error(`bad tuple ${text}`);
    return { year: +m[1], month: +m[2], day: +m[3], hour: +m[4], gender: +m[5] };
}

const PALACE_LABELS = Object.freeze({
    'MỆNH': 'menh', 'PHỤ MẪU': 'phu_mau', 'PHÚC ĐỨC': 'phuc_duc', 'ĐIỀN TRẠCH': 'dien_trach', 'QUAN LỘC': 'quan_loc', 'NÔ BỘC': 'no_boc',
    'THIÊN DI': 'thien_di', 'TẬT ÁCH': 'tat_ach', 'TÀI BẠCH': 'tai_bach', 'TỬ TỨC': 'tu_tuc', 'PHU THÊ': 'phu_the', 'HUYNH ĐỆ': 'huynh_de'
});
const BRANCHES = Object.freeze(['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi']);
const BRANCH_ALIASES = Object.freeze({ 'Tý': 'Tí', 'Tỵ': 'Tị' });
export const SIX_SAT = Object.freeze(['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp']);
export const FOUR_SAT = Object.freeze(SIX_SAT.slice(0, 4));
/** Year stem Giáp is lunar canIndex 0 (Giáp, Ất, Bính, Đinh, Mậu, Kỷ, Canh, Tân, Nhâm, Quý). */
const GIAP = 0;

/** Strip one trailing " (X)" brightness suffix; the name itself is compared exactly (no substring matching). */
const bareName = (display) => String(display).replace(/\s*\([^()]*\)$/, '');

/**
 * Palace model from the raw engine output only. Returns { byFn: {fn: {branch, stars:Set}}, byBranch: [...], yearStem, sex }.
 * sex is the synthetic tuple's gender (1 male, -1 female) and is used ONLY for the owner-sex counts, never in a predicate.
 */
export function independentModel(input) {
    const l = solarToLunar(input.day, input.month, input.year);
    const t = calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth);
    const byFn = {};
    const byBranch = new Array(12).fill(null);
    for (const box of Object.values(t.boxes)) {
        const fn = PALACE_LABELS[String(box.cungName).split(' / ')[0].trim()];
        const chi = BRANCH_ALIASES[box.chiName] ?? box.chiName;
        const branch = BRANCHES.indexOf(chi);
        if (!fn || branch < 0 || byFn[fn] || byBranch[branch]) throw new Error(`unexpected palace ${box.cungName} ${box.chiName}`);
        const stars = new Set([...(box.majorStars || []), ...(box.goodStars || []), ...(box.badStars || [])].map(bareName));
        byFn[fn] = byBranch[branch] = { fn, branch, stars };
    }
    if (Object.keys(byFn).length !== 12) throw new Error('palace model incomplete');
    const sexText = String(t.textAmDuong);
    if (!(input.gender === 1 ? /Nam$/ : /Nữ$/).test(sexText)) throw new Error(`owner sex label ${sexText} does not match tuple gender ${input.gender}`);
    return { byFn, byBranch, yearStem: l.canIndex, sex: input.gender === 1 ? 'male' : 'female', raw: t, lunar: l };
}

// Zone helpers over the independent model.
const at = (m, fn) => m.byFn[fn];
const has = (m, fn, star) => at(m, fn).stars.has(star);
const shift = (m, fn, k) => m.byBranch[(at(m, fn).branch + k) % 12];
const anyIn = (palaces, stars) => palaces.some((p) => stars.some((s) => p.stars.has(s)));
const host = (m, fn) => [at(m, fn)];
const hostOpp = (m, fn) => [at(m, fn), shift(m, fn, 6)];
const tptc = (m, fn) => [at(m, fn), shift(m, fn, 6), shift(m, fn, 4), shift(m, fn, 8)];
const flanks = (m, fn) => [shift(m, fn, 1), shift(m, fn, 11)];
export const sixIn = (m, fn) => SIX_SAT.filter((s) => has(m, fn, s));

/** Default (runtime) conditions, written literally from interpretation-claims.json conditionTree / formula. */
export const DEFAULT_PREDICATES = Object.freeze({
    1: (m) => has(m, 'menh', 'Tử Vi') && has(m, 'menh', 'Thiên Phủ') && ['Dần', 'Thân'].includes(BRANCHES[at(m, 'menh').branch]) && m.yearStem === GIAP,
    2: (m) => has(m, 'tai_bach', 'Tử Vi') && anyIn(host(m, 'tai_bach'), FOUR_SAT),
    7: (m) => BRANCHES[at(m, 'quan_loc').branch] === 'Mão' && has(m, 'quan_loc', 'Thiên Cơ') && has(m, 'quan_loc', 'Cự Môn'),
    9: (m) => has(m, 'no_boc', 'Thiên Lương'),
    12: (m) => has(m, 'huynh_de', 'Tử Vi'),
    13: (m) => has(m, 'phu_the', 'Thiên Lương'),
    14: (m) => has(m, 'phu_the', 'Thiên Tướng')
});

/** I2-B condition (B3-ADJ-v1-001): Tử Vi and any of the six sát in Tài Bạch. */
const i2b = (m) => has(m, 'tai_bach', 'Tử Vi') && anyIn(host(m, 'tai_bach'), SIX_SAT);

/**
 * Provisional outcome as the decisions state it, plus the causes. `defaultGateConditionOnly` is the runtime fact the
 * widening rule needs (the condition is the sole failure); for the six claims audited here it is supplied by the caller.
 */
export function independentProvisional(n, m, { conditionOnly = true } = {}) {
    const d = DEFAULT_PREDICATES[n] ? DEFAULT_PREDICATES[n](m) : null;
    switch (n) {
        case 1: return { fires: false, decisions: ['B3-ADJ-v1-020'], cause: null };
        case 2: {
            if (d) return { fires: true, decisions: [], cause: null };
            const widened = conditionOnly && i2b(m);
            return { fires: widened, decisions: widened ? ['B3-ADJ-v1-001'] : [], cause: widened ? sixIn(m, 'tai_bach').filter((s) => !FOUR_SAT.includes(s)) : null };
        }
        case 9: {
            const co = d && has(m, 'no_boc', 'Thiên Cơ');
            return { fires: d && !co, decisions: co ? ['B3-ADJ-v1-003'] : [], cause: co ? ['Thiên Cơ'] : null };
        }
        case 12: case 13: {
            const fn = n === 12 ? 'huynh_de' : 'phu_the';
            const sat = d ? sixIn(m, fn) : [];
            const id = n === 12 ? 'B3-ADJ-v1-004' : 'B3-ADJ-v1-005';
            return { fires: d && !sat.length, decisions: sat.length ? [id] : [], cause: sat.length ? sat : null };
        }
        case 14: {
            const sat = d ? sixIn(m, 'phu_the') : [];
            const vu = d && has(m, 'phu_the', 'Vũ Khúc');
            const decisions = [...(sat.length ? ['B3-ADJ-v1-006'] : []), ...(vu ? ['B3-ADJ-v1-007'] : [])];
            return { fires: d && !decisions.length, decisions, cause: decisions.length ? [...sat, ...(vu ? ['Vũ Khúc'] : [])] : null };
        }
        default: return { fires: null, decisions: [], cause: null };
    }
}

/** Expected engine reason codes for an independently classified record. */
function expectedReasons(n, ind, defaultFires) {
    if (n === 1) return ['WORDING_QUARANTINED'];
    if (n === 2) return ind.decisions.length ? ['B3-ADJ-v1-001:WIDENED'] : [];
    const code = { 'B3-ADJ-v1-003': 'ALTERNATIVE_CASE_EXCLUDES', 'B3-ADJ-v1-004': 'EXCLUSION_EXCLUDES', 'B3-ADJ-v1-005': 'EXCLUSION_EXCLUDES',
        'B3-ADJ-v1-006': 'EXCLUSION_EXCLUDES', 'B3-ADJ-v1-007': 'ALTERNATIVE_CASE_EXCLUDES' };
    return defaultFires ? ind.decisions.map((id) => `${id}:${code[id]}`).sort() : [];
}

// ---------------------------------------------------------------------------------------------------------------
// Alternative readings named by the board record (DECISIONS.json reversal conditions, round2/G counter-readings,
// rejected and owner-reserved options). `recorded` is the fires count recorded elsewhere (diagnostics report,
// adjudication JSON or the G review); it is compared, never used to compute.
// ---------------------------------------------------------------------------------------------------------------
const D = DEFAULT_PREDICATES;
const male = (m) => m.sex === 'male';
export const ALTERNATIVES = Object.freeze({
    1: [
        { id: 'I1-A', basis: 'source reading the quarantine overrides (B3-ADJ-v1-020 is safety, not semantics)', recorded: 2, fires: (m) => D[1](m) },
        { id: 'I1-B6', basis: 'B3-ADJ-v1-010 verse governs; six sát host (star set/zone ABSTAIN, -011)', recorded: 2, fires: (m) => D[1](m) && !anyIn(host(m, 'menh'), SIX_SAT) },
        { id: 'I1-C6', basis: 'B3-ADJ-v1-011 alternative zone: six sát tam phương tứ chính', recorded: 2, fires: (m) => D[1](m) && !anyIn(tptc(m, 'menh'), SIX_SAT) },
        { id: 'I1-D6', basis: 'flanks counted as Sát (rejected by -010)', recorded: 0, fires: (m) => D[1](m) && !anyIn([...tptc(m, 'menh'), ...flanks(m, 'menh')], SIX_SAT) }
    ],
    2: [
        { id: 'I2-A', basis: 'four stars only (status quo; reversal of -001 to the current runtime)', recorded: 22, fires: (m) => D[2](m) },
        { id: 'I2-C', basis: '-001 reversal: 空 = Thiên Không (Thiên Không + Địa Kiếp)', recorded: 34,
            fires: (m) => has(m, 'tai_bach', 'Tử Vi') && anyIn(host(m, 'tai_bach'), [...FOUR_SAT, 'Thiên Không', 'Địa Kiếp']) },
        { id: 'I2-C2', basis: '-001 variant: Địa Không or Thiên Không (seven stars)', recorded: 34,
            fires: (m) => has(m, 'tai_bach', 'Tử Vi') && anyIn(host(m, 'tai_bach'), [...SIX_SAT, 'Thiên Không']) },
        { id: 'I2-D6', basis: '-002 reversal: co-host with its own branch (Phá/Tướng/Phủ/Sát) overrides', recorded: 11,
            fires: (m) => i2b(m) && !['Phá Quân', 'Thiên Tướng', 'Thiên Phủ', 'Thất Sát'].some((s) => has(m, 'tai_bach', s)) },
        { id: 'I2-E6', basis: '-002 reversal: solo Tử Vi only', recorded: 5,
            fires: (m) => i2b(m) && !['Phá Quân', 'Thiên Tướng', 'Thiên Phủ', 'Thất Sát', 'Tham Lang'].some((s) => has(m, 'tai_bach', s)) },
        { id: 'I2-Z6', basis: 'zone broadening to tam phương tứ chính (low plausibility)', recorded: 72,
            fires: (m) => has(m, 'tai_bach', 'Tử Vi') && anyIn(tptc(m, 'tai_bach'), SIX_SAT) }
    ],
    7: [
        { id: 'I7-A', basis: 'interim behaviour (B3-ADJ-v1-009 ABSTAIN; not in the profile)', recorded: 18, fires: (m) => D[7](m) },
        { id: 'I7-B6', basis: '-009 fail-closed fallback: six sát in host withhold', recorded: 14, fires: (m) => D[7](m) && !anyIn(host(m, 'quan_loc'), SIX_SAT) },
        { id: 'I7-B4', basis: '-009 variant: four sát in host withhold', recorded: 14, fires: (m) => D[7](m) && !anyIn(host(m, 'quan_loc'), FOUR_SAT) },
        { id: 'I7-Bz', basis: '-009 variant: six sát tam phương tứ chính withhold', recorded: 1, fires: (m) => D[7](m) && !anyIn(tptc(m, 'quan_loc'), SIX_SAT) }
    ],
    9: [
        { id: '9A', basis: '-003 reversal: both clauses co-apply (C dissent)', recorded: 92, fires: (m) => D[9](m) },
        { id: '9D', basis: 'every co-host clause (Thiên Đồng and Thiên Cơ) replaces the opening', recorded: 70,
            fires: (m) => D[9](m) && !has(m, 'no_boc', 'Thiên Cơ') && !has(m, 'no_boc', 'Thiên Đồng') }
    ],
    12: [
        { id: '12A', basis: '-004 reversal: tail is only an intensifier (also 12C note options)', recorded: 88, fires: (m) => D[12](m) },
        { id: '12B-host+opp', basis: '-016 unresolved: host + opposite palace', recorded: 22, fires: (m) => D[12](m) && !anyIn(hostOpp(m, 'huynh_de'), SIX_SAT) },
        { id: '12B-tptc', basis: '-016 rejected: tam phương tứ chính', recorded: 15, fires: (m) => D[12](m) && !anyIn(tptc(m, 'huynh_de'), SIX_SAT) },
        { id: '12B-hostTK', basis: '-001/-016 rejected: Thiên Không counted', recorded: 38, fires: (m) => D[12](m) && !anyIn(host(m, 'huynh_de'), [...SIX_SAT, 'Thiên Không']) },
        { id: '12B-host-four', basis: 'G: Không/Kiếp not counted (four stars only)', recorded: 57, fires: (m) => D[12](m) && !anyIn(host(m, 'huynh_de'), FOUR_SAT) },
        { id: '12-PhaScoped', basis: 'G local-scope counter-reading: tail tied to the Phá Quân co-host clause', recorded: 74,
            fires: (m) => D[12](m) && !(has(m, 'huynh_de', 'Phá Quân') && anyIn(host(m, 'huynh_de'), SIX_SAT)) }
    ],
    13: [
        { id: '13A', basis: '-005 reversal: the discord tail does not oppose the opening (A LOW)', recorded: 96, fires: (m) => D[13](m) },
        { id: '13B-host+opp', basis: '-016 unresolved: host + opposite palace', recorded: 34, fires: (m) => D[13](m) && !anyIn(hostOpp(m, 'phu_the'), SIX_SAT) },
        { id: '13B-tptc', basis: '-016 rejected: tam phương tứ chính', recorded: 11, fires: (m) => D[13](m) && !anyIn(tptc(m, 'phu_the'), SIX_SAT) },
        { id: '13B-hostTK', basis: '-001/-016 rejected: Thiên Không counted', recorded: 50, fires: (m) => D[13](m) && !anyIn(host(m, 'phu_the'), [...SIX_SAT, 'Thiên Không']) },
        { id: '13-CoScoped', basis: 'G local-scope counter-reading: tail tied to the Thiên Cơ co-host clause', recorded: 88,
            fires: (m) => D[13](m) && !(has(m, 'phu_the', 'Thiên Cơ') && anyIn(host(m, 'phu_the'), SIX_SAT)) },
        { id: '13G-male', basis: '-013 owner-reserved, NOT implemented: male-owner gate', recorded: 48, fires: (m) => D[13](m) && male(m) },
        { id: '13G-male+B-host', basis: '-013 owner-reserved, NOT implemented: male gate + host tail', recorded: 30,
            fires: (m) => D[13](m) && male(m) && !anyIn(host(m, 'phu_the'), SIX_SAT) }
    ],
    14: [
        { id: '14A', basis: '-006 and -007 both reversed (status quo)', recorded: 114, fires: (m) => D[14](m) },
        { id: '14B-host', basis: '-007 reversed (same-palace marker witness); tail only', recorded: 62, fires: (m) => D[14](m) && !anyIn(host(m, 'phu_the'), SIX_SAT) },
        { id: '14V', basis: '-006 reversed; Vũ Khúc clause only', recorded: 86, fires: (m) => D[14](m) && !has(m, 'phu_the', 'Vũ Khúc') },
        { id: '14-LiemScoped', basis: '-006 named reversal: Liêm-only tail (W1 chaining), without -007', recorded: 111,
            fires: (m) => D[14](m) && !(has(m, 'phu_the', 'Liêm Trinh') && anyIn(host(m, 'phu_the'), SIX_SAT)) },
        { id: '14-LiemScoped+V', basis: '-006 named reversal with -007 kept', recorded: 83,
            fires: (m) => D[14](m) && !has(m, 'phu_the', 'Vũ Khúc') && !(has(m, 'phu_the', 'Liêm Trinh') && anyIn(host(m, 'phu_the'), SIX_SAT)) },
        { id: '14B-host+opp+V', basis: '-016 unresolved: host + opposite palace, with -007', recorded: 30,
            fires: (m) => D[14](m) && !has(m, 'phu_the', 'Vũ Khúc') && !anyIn(hostOpp(m, 'phu_the'), SIX_SAT) },
        { id: '14B-tptc+V', basis: '-016 rejected: tam phương tứ chính, with -007', recorded: null,
            fires: (m) => D[14](m) && !has(m, 'phu_the', 'Vũ Khúc') && !anyIn(tptc(m, 'phu_the'), SIX_SAT) },
        { id: '14B-hostTK+V', basis: '-001/-016 rejected: Thiên Không counted, with -007', recorded: null,
            fires: (m) => D[14](m) && !has(m, 'phu_the', 'Vũ Khúc') && !anyIn(host(m, 'phu_the'), [...SIX_SAT, 'Thiên Không']) },
        { id: '14P-L', basis: '-008 ABSTAIN alternative: reading L (Liêm co-host also withholds; brightness-dependent in source)', recorded: 41,
            fires: (m) => D[14](m) && !has(m, 'phu_the', 'Vũ Khúc') && !has(m, 'phu_the', 'Liêm Trinh') && !anyIn(host(m, 'phu_the'), SIX_SAT) },
        { id: '14G-male', basis: '-013 owner-reserved, NOT implemented: male-owner gate', recorded: 57, fires: (m) => D[14](m) && male(m) },
        { id: '14P-T+male', basis: '-013 owner-reserved, NOT implemented: male gate + 14P-T', recorded: 29,
            fires: (m) => D[14](m) && male(m) && !has(m, 'phu_the', 'Vũ Khúc') && !anyIn(host(m, 'phu_the'), SIX_SAT) }
    ]
});

// ---------------------------------------------------------------------------------------------------------------
// Static scans (no sex operand, no brightness operand).
// ---------------------------------------------------------------------------------------------------------------
const SEX_TOKENS = /gender|\bsex\b|ownerSex|amDuong|textAmDuong|\bNam\b|\bNữ\b|\bmale\b|\bfemale\b|giới/i;
const BRIGHTNESS_TOKENS = /brightness|brightnessLabel|lookupBrightness|\bMiếu\b|\bVượng\b|\bĐắc\b|\bHãm\b|入廟/;
function codeLines(text) {
    // Drop line comments and block comments so the scan sees executable text only.
    return text.replace(/\/\*[\s\S]*?\*\//g, '').split(/\r?\n/).map((l) => l.replace(/(^|[^:'"`])\/\/.*$/, '$1')).filter((l) => l.trim());
}
function collectLeafOps(node, out = []) {
    if (!node || typeof node !== 'object') return out;
    if (Array.isArray(node)) { node.forEach((x) => collectLeafOps(x, out)); return out; }
    if (typeof node.op === 'string' && !['and', 'or', 'not'].includes(node.op)) out.push(node);
    for (const v of Object.values(node)) collectLeafOps(v, out);
    return out;
}
export function staticScan(root = ROOT) {
    const src = readFileSync(join(root, PROFILE_SOURCE), 'utf8');
    const profileText = readFileSync(join(root, PROFILE_JSON), 'utf8');
    const profile = JSON.parse(profileText);
    const lines = codeLines(src);
    const leaves = profile.entries.flatMap((e) => collectLeafOps(e.condition));
    const ops = [...new Set(leaves.map((l) => l.op))].sort();
    const leafKeys = [...new Set(leaves.flatMap((l) => Object.keys(l)))].sort();
    const starIds = [...new Set(leaves.map((l) => l.starId))].sort();
    return {
        evaluatorSexTokenLines: lines.filter((l) => SEX_TOKENS.test(l)).length,
        evaluatorBrightnessTokenLines: lines.filter((l) => BRIGHTNESS_TOKENS.test(l)).length,
        profileSexTokens: SEX_TOKENS.test(profileText.replace(/"authority": "[^"]*"/, '')),
        profileBrightnessTokens: /brightness/i.test(profileText),
        leafOps: ops, leafKeys, starIds,
        liemTrinhInProfile: starIds.includes('liem_trinh'), thienKhongInProfile: starIds.includes('thien_khong')
    };
}

// ---------------------------------------------------------------------------------------------------------------
// Mutations for the dynamic invariance checks (applied to a deep copy of the normalized chart).
// ---------------------------------------------------------------------------------------------------------------
const clone = (v) => JSON.parse(JSON.stringify(v));
const BRIGHT_ROTATE = Object.freeze({ M: ['V', 'Vượng'], V: ['Đ', 'Đắc'], 'Đ': ['B', 'Bình'], B: ['H', 'Hãm'], H: ['M', 'Miếu'] });
/** Every brightness code (palace stars and byStarId) rotated to another valid code; labels and display suffix follow. */
export function rotateBrightness(chart) {
    const c = clone(chart);
    for (const p of c.palaces) for (const s of p.stars) {
        if (!s.brightness || !BRIGHT_ROTATE[s.brightness]) continue;
        const [code, label] = BRIGHT_ROTATE[s.brightness];
        s.displayName = s.displayName.replace(/\([^()]*\)$/, `(${code})`);
        s.brightness = code; s.brightnessLabel = label;
    }
    for (const list of Object.values(c.byStarId)) for (const s of list) if (s.brightness && BRIGHT_ROTATE[s.brightness]) s.brightness = BRIGHT_ROTATE[s.brightness][0];
    return c;
}
/** Every brightness removed (null / unknown) and the display suffix dropped. */
export function stripBrightness(chart) {
    const c = clone(chart);
    for (const p of c.palaces) for (const s of p.stars) {
        if (!s.brightness) continue;
        s.displayName = s.displayName.replace(/\s*\([^()]*\)$/, '');
        s.brightness = null; s.brightnessLabel = null; s.brightnessStatus = 'unknown';
    }
    for (const list of Object.values(c.byStarId)) for (const s of list) s.brightness = null;
    return c;
}
/** Owner sex flipped wherever the normalized chart could carry it (amDuong label, input.gender). Placements untouched. */
export function flipSex(chart, gender) {
    const c = clone(chart);
    c.amDuong = /Nam$/.test(c.amDuong) ? c.amDuong.replace(/Nam$/, 'Nữ') : c.amDuong.replace(/Nữ$/, 'Nam');
    c.input = { ...c.input, gender };
    return c;
}

// ---------------------------------------------------------------------------------------------------------------
// Audit.
// ---------------------------------------------------------------------------------------------------------------
const AUDITED = [1, 2, 9, 12, 13, 14];
const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const sameList = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const recordsEqual = (a, b) => JSON.stringify(a.records) === JSON.stringify(b.records);

export function castNormalized(input) {
    const l = solarToLunar(input.day, input.month, input.year);
    return normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth) });
}

export function computeAudit({ root = ROOT, inputs = cohortInputs(), invariance = true } = {}) {
    const problems = [];
    const CLAIMS = claimsDoc.claims;
    const N = Object.fromEntries(CLAIMS.map((c, i) => [i + 1, c.claimId]));
    const perClaim = Object.fromEntries(CLAIMS.map((c, i) => [i + 1, {
        default: 0, shadow: 0, provisional: 0, independentDefault: DEFAULT_PREDICATES[i + 1] ? 0 : null, independentProvisional: AUDITED.includes(i + 1) ? 0 : null,
        defaultMismatch: [], provisionalMismatch: [], decisionMismatch: [], reasonMismatch: [], flagMismatch: [], gateReadMismatch: [], shadowVsDefault: 0,
        gained: [], lost: [], bySex: { default: { male: 0, female: 0 }, provisional: { male: 0, female: 0 } }, causeCounts: {}, starCounts: {}
    }]));
    const alt = Object.fromEntries(Object.entries(ALTERNATIVES).map(([n, list]) => [n, list.map((a) => ({ ...a, count: 0, fp: [], fn: [] }))]));
    const soleFailure = { i2bMatches: 0, i2bWithDefault: 0, i2bWidened: 0, widenedReasons: {}, nonConditionOnlyMatches: 0 };
    const invariant = { charts: 0, sexFlipDifferences: 0, brightnessRotateDifferences: 0, brightnessStripDifferences: 0, brightnessDefaultChanges: { rotate: 0, strip: 0 } };
    const rows = [];

    for (const input of inputs) {
        const t = tupleId(input);
        const m = independentModel(input);
        const chart = castNormalized(input);
        const prov = evaluateProvisionalProfile(chart, { enabled: true });
        const reading = interpretChart(chart);
        if (!prov.ok || prov.records.length !== CLAIMS.length) throw new Error(`provisional evaluation failed on ${t}`);
        const row = { t, sex: m.sex, ind: {} };
        CLAIMS.forEach((claim, i) => {
            const n = i + 1;
            const rec = prov.records[i];
            if (rec.claimId !== claim.claimId) throw new Error('record order changed');
            const pc = perClaim[n];
            // The runtime gate, read here from the host palace statement (not the Thân overlay) of the unchanged pipeline.
            const st = reading.statements.find((x) => x.functionId === claim.relatedPalaces[0] && !x.thanOverlay);
            const gate = st.claimApplicability.find((g) => g.claimId === claim.claimId);
            const legacyReasons = [...gate.reasons];
            if (gate.eligible !== rec.defaultEligible) pc.gateReadMismatch.push(t);
            if (rec.defaultEligible === true) { pc.default++; pc.bySex.default[m.sex]++; }
            if (rec.provisionalEligible) { pc.provisional++; pc.bySex.provisional[m.sex]++; }
            if (rec.defaultEligible === false && rec.provisionalEligible) pc.gained.push(t);
            if (rec.defaultEligible === true && !rec.provisionalEligible) pc.lost.push(t);
            if (DEFAULT_PREDICATES[n]) {
                const d = DEFAULT_PREDICATES[n](m);
                if (d) pc.independentDefault++;
                if (d !== rec.defaultEligible) pc.defaultMismatch.push(t);
            }
            if (!AUDITED.includes(n)) {
                // Not touched by the profile: provisional must equal default, nothing applied, no flags.
                if (rec.provisionalEligible !== rec.defaultEligible || rec.appliedDecisions.length || rec.reasons.length || rec.wordingStatus || rec.disclosureStatus) pc.provisionalMismatch.push(t);
                return;
            }
            // #2 widening needs the runtime fact "the condition is the sole failure"; it is read from the runtime gate
            // reasons, never from the profile.
            const ind = independentProvisional(n, m, { conditionOnly: sameList(legacyReasons, ['conditions_not_met']) });
            row.ind[n] = ind;
            if (ind.fires) pc.independentProvisional++;
            if (ind.fires !== rec.provisionalEligible) pc.provisionalMismatch.push(t);
            if (!sameList([...ind.decisions].sort(), rec.appliedDecisions)) pc.decisionMismatch.push(t);
            if (!sameList(expectedReasons(n, ind, rec.defaultEligible), rec.reasons)) pc.reasonMismatch.push(t);
            const wording = n === 2 && ind.decisions.length ? 'NEEDS_UPDATE_NAMES_DIA_KHONG_DIA_KIEP' : null;
            const disclosure = [12, 13, 14].includes(n) && ind.fires ? 'HOST_TAIL_EVALUATED_IN_PROFILE' : null;
            if (rec.wordingStatus !== wording || rec.disclosureStatus !== disclosure) pc.flagMismatch.push(t);
            if (ind.cause) {
                const key = ind.decisions.join('+');
                pc.causeCounts[key] = (pc.causeCounts[key] || 0) + 1;
                for (const s of ind.cause) pc.starCounts[s] = (pc.starCounts[s] || 0) + 1;
            }
            if (n === 2 && i2b(m)) {
                soleFailure.i2bMatches++;
                if (rec.defaultEligible) soleFailure.i2bWithDefault++;
                else {
                    const key = JSON.stringify(legacyReasons);
                    soleFailure.widenedReasons[key] = (soleFailure.widenedReasons[key] || 0) + 1;
                    if (!sameList(legacyReasons, ['conditions_not_met'])) soleFailure.nonConditionOnlyMatches++;
                    if (rec.provisionalEligible) soleFailure.i2bWidened++;
                }
            }
        });
        for (const [n, list] of Object.entries(alt)) {
            const rec = prov.records[Number(n) - 1];
            for (const a of list) {
                const f = a.fires(m);
                if (f) a.count++;
                if (rec.provisionalEligible && !f) a.fp.push(t);
                if (!rec.provisionalEligible && f) a.fn.push(t);
            }
        }
        if (invariance) {
            invariant.charts++;
            const sexA = evaluateProvisionalProfile(flipSex(chart, 1), { enabled: true });
            const sexB = evaluateProvisionalProfile(flipSex(chart, -1), { enabled: true });
            if (!recordsEqual(prov, sexA) || !recordsEqual(prov, sexB)) invariant.sexFlipDifferences++;
            const rot = evaluateProvisionalProfile(rotateBrightness(chart), { enabled: true });
            const strip = evaluateProvisionalProfile(stripBrightness(chart), { enabled: true });
            // Profile-touched claims must be unchanged; any default change elsewhere is counted separately.
            const touched = (res) => AUDITED.some((n) => JSON.stringify(res.records[n - 1]) !== JSON.stringify(prov.records[n - 1]));
            if (touched(rot)) invariant.brightnessRotateDifferences++;
            if (touched(strip)) invariant.brightnessStripDifferences++;
            if (!recordsEqual(prov, rot)) invariant.brightnessDefaultChanges.rotate++;
            if (!recordsEqual(prov, strip)) invariant.brightnessDefaultChanges.strip++;
        }
        rows.push(row);
    }

    // Cross-checks against the committed provisional report (gained / lost tuple lists).
    const report = JSON.parse(readFileSync(join(root, REPORT_PATH), 'utf8'));
    const shadowReport = JSON.parse(readFileSync(join(root, SHADOW_PATH), 'utf8'));
    if (shadowReport.cohort?.inputSha256 !== sha256(JSON.stringify(inputs))) problems.push('shadow parity report cohort differs from this audit cohort');
    const claims = CLAIMS.map((claim, i) => {
        const n = i + 1;
        const pc = perClaim[n];
        const rep = report.claims.find((c) => c.claimId === claim.claimId);
        // Shadow: the committed per-chart classification. PARITY on every chart means semantic = runtime chart by chart.
        const sh = shadowReport.claims.find((c) => c.claimId === claim.claimId);
        pc.shadow = sh ? sh.semanticMatch : null;
        pc.shadowVsDefault = sh ? inputs.length - sh.classifications.PARITY + (sh.legacyEligible === pc.default ? 0 : 1) : inputs.length;
        const reportMatches = !!rep && rep.defaultFires === pc.default && rep.provisionalFires === pc.provisional && sameList(rep.gained, pc.gained) && sameList(rep.lost, pc.lost);
        for (const key of ['defaultMismatch', 'provisionalMismatch', 'decisionMismatch', 'reasonMismatch', 'flagMismatch', 'gateReadMismatch']) {
            if (pc[key].length) problems.push(`#${n}: ${pc[key].length} ${key} (${pc[key].slice(0, 3).join(', ')})`);
        }
        if (pc.independentDefault !== null && pc.independentDefault !== pc.default) problems.push(`#${n}: independent default ${pc.independentDefault} vs runtime ${pc.default}`);
        if (pc.independentProvisional !== null && pc.independentProvisional !== pc.provisional) problems.push(`#${n}: independent provisional ${pc.independentProvisional} vs profile ${pc.provisional}`);
        if (pc.shadowVsDefault) problems.push(`#${n}: shadow differs from default on ${pc.shadowVsDefault} charts`);
        if (!reportMatches) problems.push(`#${n}: committed provisional report gained/lost/fires differ from this audit`);
        return {
            n, claimId: claim.claimId, decisions: DEFAULT_PROVISIONAL_PROFILE.entries.filter((e) => e.claimId === claim.claimId).map((e) => e.decisionId),
            default: pc.default, shadow: pc.shadow, provisional: pc.provisional,
            independentDefault: pc.independentDefault, independentProvisional: pc.independentProvisional,
            chartMismatches: { default: pc.defaultMismatch.length, provisional: pc.provisionalMismatch.length, appliedDecisions: pc.decisionMismatch.length, reasons: pc.reasonMismatch.length, flags: pc.flagMismatch.length, runtimeGateRead: pc.gateReadMismatch.length, shadowVsDefault: pc.shadowVsDefault },
            gained: pc.gained.length, lost: pc.lost.length, causeCounts: pc.causeCounts, starCounts: pc.starCounts,
            bySex: pc.bySex, committedReportMatches: reportMatches
        };
    });

    // Per changed chart: the independent cause (every lost and gained chart).
    const changedCharts = [];
    for (const row of rows) for (const n of AUDITED) {
        if (n === 1) continue;
        const ind = row.ind[n];
        if (ind?.decisions.length) changedCharts.push({ tuple: row.t, n, change: n === 2 ? 'GAINED' : 'LOST', decisions: ind.decisions, stars: ind.cause, ownerSex: row.sex });
    }
    const q1 = claims[0];
    const quarantineLost = perClaim[1].lost;

    // Alternative readings: fires, false positives, false negatives (relative to the provisional outcome).
    const worst = (list, key) => list.reduce((best, a) => (a[key].length > best.count ? { reading: a.id, count: a[key].length } : best), { reading: null, count: 0 });
    const alternatives = Object.entries(alt).map(([n, list]) => ({
        n: Number(n), claimId: N[n], provisional: perClaim[n].provisional,
        worstFalsePositive: worst(list, 'fp'), worstFalseNegative: worst(list, 'fn'),
        readings: list.map((a) => {
            if (a.recorded !== null && a.recorded !== a.count) problems.push(`#${n} ${a.id}: independent ${a.count} vs recorded ${a.recorded}`);
            return { id: a.id, basis: a.basis, fires: a.count, recordedFires: a.recorded, matchesRecord: a.recorded === null ? null : a.recorded === a.count,
                falsePositives: a.fp.length, falseNegatives: a.fn.length, falsePositiveTuples: a.fp, falseNegativeTuples: a.fn };
        })
    }));

    // Witnesses: first charts in cohort order per decision (positive = the decision acts; negative = the claim's
    // default fires (or, for #2, the host star is there) and the decision does not act).
    const witnesses = buildWitnesses(rows);

    const scan = staticScan(root);
    if (scan.evaluatorSexTokenLines || scan.profileSexTokens) problems.push('sex token in the provisional evaluator / profile');
    if (scan.evaluatorBrightnessTokenLines || scan.profileBrightnessTokens || scan.liemTrinhInProfile) problems.push('brightness / Liêm operand in the provisional evaluator / profile');
    if (!sameList(scan.leafOps, ['star_present'])) problems.push(`unexpected leaf ops ${scan.leafOps}`);
    if (invariance && (invariant.sexFlipDifferences || invariant.brightnessRotateDifferences || invariant.brightnessStripDifferences)) problems.push('provisional records change under sex / brightness mutation');
    if (soleFailure.nonConditionOnlyMatches) problems.push('#2: an I2-B chart failed the runtime gate on a non-condition reason');
    if (soleFailure.i2bWidened !== perClaim[2].gained.length) problems.push('#2: widened count differs from gained');
    if (quarantineLost.length !== perClaim[1].default || perClaim[1].provisional !== 0) problems.push('#1 quarantine did not withhold every default fire');

    const totals = {
        charts: inputs.length,
        changedCharts: changedCharts.length + quarantineLost.length,
        lostCharts: changedCharts.filter((c) => c.change === 'LOST').length + quarantineLost.length,
        gainedCharts: changedCharts.filter((c) => c.change === 'GAINED').length,
        independentMismatches: claims.reduce((k, c) => k + Object.values(c.chartMismatches).reduce((a, b) => a + b, 0), 0)
    };
    const audit = {
        schema: AUDIT_SCHEMA,
        auditor: AUDITOR,
        status: 'INTERNAL_ENGINEERING_AUDIT',
        note: 'Independent engineering audit of the PROVISIONAL_AI_BOARD profile. Counts are on the fixed synthetic engineering cohort, not prevalence. The independent oracle reads the raw engine placement (calculateTuVi) with literal palace / star-name tables and literal predicates; it shares only the placement engine with the runtime. False positive = the provisional profile fires where the named alternative reading would withhold; false negative = it withholds where that reading would fire. Not an owner decision, Source Review, expert verification, approval or release.',
        cohort: { id: COHORT_ID, charts: inputs.length, inputSha256: sha256(JSON.stringify(inputs)) },
        oracle: {
            source: 'calculateTuVi boxes (cungName, chiName, majorStars/goodStars/badStars) with the brightness suffix stripped; exact star names',
            sixSat: SIX_SAT, notCounted: ['Thiên Không', 'Kiếp Sát', 'Phi Liêm', 'Hóa Kỵ'], zone: 'host palace (B3-ADJ-v1-016)',
            ownerSex: 'synthetic tuple gender (1 male, -1 female); checked against the engine label; used only for counts'
        },
        claims,
        quarantine: { n: 1, decision: 'B3-ADJ-v1-020', defaultFires: q1.default, provisionalFires: q1.provisional, lostTuples: quarantineLost, quarantinedRecords: inputs.length },
        changedCharts,
        soleFailure,
        alternatives,
        gender: {
            sexOperand: { evaluatorTokenLines: scan.evaluatorSexTokenLines, profileTokens: scan.profileSexTokens, leafOps: scan.leafOps, leafKeys: scan.leafKeys },
            sexFlipInvariance: invariance ? { charts: invariant.charts, differences: invariant.sexFlipDifferences } : null,
            femaleOwnerProvisionalHits: { 13: perClaim[13].bySex.provisional.female, 14: perClaim[14].bySex.provisional.female },
            maleOwnerProvisionalHits: { 13: perClaim[13].bySex.provisional.male, 14: perClaim[14].bySex.provisional.male }
        },
        brightness: {
            evaluatorTokenLines: scan.evaluatorBrightnessTokenLines, profileTokens: scan.profileBrightnessTokens, liemTrinhInProfile: scan.liemTrinhInProfile,
            starIdsInProfile: scan.starIds,
            invariance: invariance ? { charts: invariant.charts, rotateDifferences: invariant.brightnessRotateDifferences, stripDifferences: invariant.brightnessStripDifferences,
                anyRecordChanged: invariant.brightnessDefaultChanges } : null
        },
        witnesses,
        totals,
        checks: { problems: problems.length, status: problems.length ? 'FAIL' : 'PASS' }
    };
    return { audit, problems };
}

function buildWitnesses(rows) {
    const take = (pred, k = 3) => rows.filter(pred).slice(0, k);
    const w = [];
    const add = (decision, n, kind, label, list) => {
        for (const r of list) {
            const ind = r.ind[n];
            w.push({ decision, n, kind, label, tuple: r.t, ownerSex: r.sex,
                expected: { defaultEligible: DEFAULT_PREDICATES[n](rowModel(r)), provisionalEligible: ind.fires, appliedDecisions: [...ind.decisions].sort(), stars: ind.cause } });
        }
    };
    const has = (r, fn, s) => rowModel(r).byFn[fn].stars.has(s);
    const dflt = (r, n) => DEFAULT_PREDICATES[n](rowModel(r));
    add('B3-ADJ-v1-020', 1, 'positive', 'default fire quarantined', take((r) => dflt(r, 1)));
    add('B3-ADJ-v1-020', 1, 'negative', 'no default fire; still quarantined, nothing gained', take((r) => !dflt(r, 1), 2));
    add('B3-ADJ-v1-001', 2, 'positive', 'gained: Tử Vi + Địa Không/Địa Kiếp only', take((r) => r.ind[2].decisions.length));
    add('B3-ADJ-v1-001', 2, 'negative', 'Tử Vi in Tài Bạch, no sát (not gained)', take((r) => has(r, 'tai_bach', 'Tử Vi') && !sixIn(rowModel(r), 'tai_bach').length, 2));
    add('B3-ADJ-v1-001', 2, 'negative', 'Địa Không/Địa Kiếp in Tài Bạch without Tử Vi', take((r) => !has(r, 'tai_bach', 'Tử Vi') && (has(r, 'tai_bach', 'Địa Không') || has(r, 'tai_bach', 'Địa Kiếp')), 2));
    add('B3-ADJ-v1-001', 2, 'negative', 'Tử Vi + Thiên Không only (Thiên Không not counted)', take((r) => has(r, 'tai_bach', 'Tử Vi') && has(r, 'tai_bach', 'Thiên Không') && !sixIn(rowModel(r), 'tai_bach').length, 2));
    add('B3-ADJ-v1-003', 9, 'positive', 'Thiên Lương + Thiên Cơ in Nô Bộc (withheld)', take((r) => r.ind[9].decisions.length));
    add('B3-ADJ-v1-003', 9, 'negative', 'Thiên Lương without Thiên Cơ (fires)', take((r) => r.ind[9].fires));
    add('B3-ADJ-v1-004', 12, 'positive', 'Tử Vi + sát in Huynh Đệ (withheld)', take((r) => r.ind[12].decisions.length));
    add('B3-ADJ-v1-004', 12, 'negative', 'Tử Vi, no sát in host (fires)', take((r) => r.ind[12].fires));
    add('B3-ADJ-v1-004', 12, 'negative', 'sát only in the opposite palace (host gate keeps the fire)', take((r) => r.ind[12].fires && sixIn(rowModel(r), oppFn(r, 'huynh_de')).length, 2));
    add('B3-ADJ-v1-004', 12, 'negative', 'Thiên Không / Kiếp Sát in host only (not one of the six)', take((r) => r.ind[12].fires && (has(r, 'huynh_de', 'Thiên Không') || has(r, 'huynh_de', 'Kiếp Sát')), 2));
    add('B3-ADJ-v1-005', 13, 'positive', 'Thiên Lương + sát in Phu Thê (withheld)', take((r) => r.ind[13].decisions.length));
    add('B3-ADJ-v1-005', 13, 'negative', 'Thiên Lương, no sát in host (fires; female owner)', take((r) => r.ind[13].fires && r.sex === 'female', 2));
    add('B3-ADJ-v1-005', 13, 'negative', 'Thiên Lương, no sát in host (fires; male owner)', take((r) => r.ind[13].fires && r.sex === 'male', 2));
    add('B3-ADJ-v1-006', 14, 'positive', 'Thiên Tướng + sát, no Vũ Khúc (withheld by -006 only)', take((r) => sameList(r.ind[14].decisions, ['B3-ADJ-v1-006'])));
    add('B3-ADJ-v1-007', 14, 'positive', 'Thiên Tướng + Vũ Khúc, no sát (withheld by -007 only)', take((r) => sameList(r.ind[14].decisions, ['B3-ADJ-v1-007'])));
    add('B3-ADJ-v1-006+007', 14, 'positive', 'Thiên Tướng + Vũ Khúc + sát (both)', take((r) => r.ind[14].decisions.length === 2, 2));
    add('B3-ADJ-v1-006', 14, 'positive', 'Liêm Trinh co-host + sát (withheld; the Liêm-only tail reading would also withhold)', take((r) => r.ind[14].decisions.length && has(r, 'phu_the', 'Liêm Trinh'), 2));
    add('B3-ADJ-v1-008', 14, 'negative', 'Liêm Trinh co-host, no sát, no Vũ (fires: Liêm clause not evaluated)', take((r) => r.ind[14].fires && has(r, 'phu_the', 'Liêm Trinh'), 3));
    add('B3-ADJ-v1-006', 14, 'negative', 'Thiên Tướng, no sát, no Vũ (fires; female owner)', take((r) => r.ind[14].fires && r.sex === 'female', 2));
    add('B3-ADJ-v1-006', 14, 'negative', 'Thiên Tướng, no sát, no Vũ (fires; male owner)', take((r) => r.ind[14].fires && r.sex === 'male', 2));
    return w;
}
const modelCache = new Map();
function rowModel(r) {
    if (!modelCache.has(r.t)) modelCache.set(r.t, independentModel(parseTupleId(r.t)));
    return modelCache.get(r.t);
}
function oppFn(r, fn) { const m = rowModel(r); return m.byBranch[(m.byFn[fn].branch + 6) % 12].fn; }

export const render = (doc) => `${JSON.stringify(doc, null, 2)}\n`;

function summary(audit) {
    const lines = [];
    for (const c of audit.claims) {
        const mm = Object.values(c.chartMismatches).reduce((a, b) => a + b, 0);
        lines.push(`#${String(c.n).padStart(2)} default ${String(c.default).padStart(3)} shadow ${String(c.shadow).padStart(3)} provisional ${String(c.provisional).padStart(3)}`
            + `  independent ${c.independentDefault ?? '-'} / ${c.independentProvisional ?? '-'}  +${c.gained} -${c.lost}  mismatches ${mm}`
            + (c.decisions.length ? `  female ${c.bySex.provisional.female}` : ''));
    }
    for (const a of audit.alternatives) for (const r of a.readings) {
        lines.push(`  #${a.n} ${r.id.padEnd(16)} fires ${String(r.fires).padStart(3)} (recorded ${r.recordedFires ?? 'n/a'})  FP ${r.falsePositives}  FN ${r.falseNegatives}`);
    }
    const g = audit.gender; const b = audit.brightness;
    lines.push(`sex: evaluator token lines ${g.sexOperand.evaluatorTokenLines}, flip differences ${g.sexFlipInvariance?.differences}; female provisional hits #13 ${g.femaleOwnerProvisionalHits[13]}, #14 ${g.femaleOwnerProvisionalHits[14]}`);
    lines.push(`brightness: evaluator token lines ${b.evaluatorTokenLines}, rotate/strip differences ${b.invariance?.rotateDifferences}/${b.invariance?.stripDifferences}`);
    lines.push(`changed charts ${audit.totals.changedCharts} (lost ${audit.totals.lostCharts}, gained ${audit.totals.gainedCharts}); independent mismatches ${audit.totals.independentMismatches}; witnesses ${audit.witnesses.length}`);
    return lines.join('\n');
}

function main(argv) {
    const write = argv.includes('--write');
    const check = argv.includes('--check');
    if (write && check) { console.error('Use either --write or --check, not both.'); return 2; }
    const { audit, problems } = computeAudit();
    console.log(summary(audit));
    if (problems.length) console.error(`audit problems:\n${problems.join('\n')}`);
    const text = render(audit);
    if (write) {
        if (problems.length) { console.error('not written'); return 1; }
        writeFileSync(join(ROOT, AUDIT_PATH), text);
        console.log(`wrote ${AUDIT_PATH}`);
        return 0;
    }
    if (check) {
        const file = join(ROOT, AUDIT_PATH);
        if (!existsSync(file)) problems.push(`${AUDIT_PATH}: missing (run --write)`);
        else if (readFileSync(file, 'utf8').replace(/\r\n?/g, '\n') !== text) problems.push(`${AUDIT_PATH}: stale (run --write)`);
        if (problems.length) { console.error(problems.join('\n')); return 1; }
        console.log('provisional profile audit OK');
        return 0;
    }
    return problems.length ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    process.exitCode = main(process.argv.slice(2));
}
