import { readFileSync } from 'node:fs';
import { sha256Text } from './sourceBinding.js';
import { resolveAnSaoMonth } from '../engine/tuviRules.mjs';

/**
 * Binding of the classical Đại hạn profile to docs/engineering/time/classical-dai-han-spec.json.
 * Status: RESEARCH_SPEC_NOT_APPROVED; internal opt-in only. The start age is CLASSICAL_IMPLIED
 * (W1 example charts, one AI reading, not human-verified). No decade stem and no decade Tứ Hóa.
 */
export const CLASSICAL_MAJOR_PROFILE = 'quanshu-classical-major-v1';
export const CLASSICAL_MAJOR_SPEC_PROFILE_ID = 'quanshu_w1_literal';
export const CLASSICAL_MAJOR_SPEC_PATH = 'docs/engineering/time/classical-dai-han-spec.json';
// SHA-256 of the spec text after CRLF -> LF normalisation.
export const CLASSICAL_MAJOR_SPEC_SHA256 = '444cf417fd5f4da644018b3e51da02c00322c30b2cc2656509d131b235c01062';

function freeze(value) {
    if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
    return value;
}

export const CLASSICAL_MAJOR_ALGORITHM = freeze({
    profileId: CLASSICAL_MAJOR_PROFILE,
    inputFields: ['menhBranchId', 'cucNumber', 'birthYearStem', 'gender', 'nominalAge', 'natalLunar'],
    natalLunarFields: ['lunarMonth', 'lunarDay', 'isLeapMonth'],
    branchIds: 'one_based_1_to_12',
    cucNumbers: [2, 3, 4, 5, 6],
    yangStems: ['Giáp', 'Bính', 'Mậu', 'Canh', 'Nhâm'],
    yinStems: ['Ất', 'Đinh', 'Kỷ', 'Tân', 'Quý'],
    forwardDirection: 1,
    reverseDirection: -1,
    directionRule: 'yang_male_and_yin_female_forward_else_reverse',
    periodCount: 12,
    yearsPerPeriod: 10,
    rangeEndOffset: 9,
    wrap: 12,
    nominalAgeRange: { min: 1, max: 125, integer: true },
    periodFormula: 'floor((nominalAge - cucNumber) / 10)',
    branchFormula: 'menhBranch + direction * (periodIndex + 1) mod 12',
    firstPalace: 'adjacent_to_menh_in_direction_of_travel',
    startAge: 'cuc_number',
    leapMonthGate: 'refuse_when_natal_leap_month_and_lunar_day_below_15',
    leapDayThreshold: 15,
    beforeFirstPeriod: 'before_first_period',
    afterLastPeriod: 'after_last_period',
    decadeStem: false,
    decadeMutagen: false,
    childhoodApplied: false
});

/** Component statuses copied from the spec; verified against it at runtime. */
export const CLASSICAL_MAJOR_COMPONENT_STATUS = freeze({
    natal_menh: 'DIRECT_CLASSICAL',
    natal_cuc: 'DIRECT_CLASSICAL',
    year_polarity: 'CLASSICAL_IMPLIED',
    sex: 'DIRECT_CLASSICAL',
    direction: 'DIRECT_CLASSICAL',
    anchor_palace: 'DIRECT_CLASSICAL',
    period_step: 'CLASSICAL_IMPLIED',
    start_age: 'CLASSICAL_IMPLIED',
    age_convention: 'CLASSICAL_IMPLIED',
    natal_leap_month: 'DIRECT_CLASSICAL',
    pre_start_and_child_limit: 'UNRESOLVED',
    decade_stem_and_mutagen: 'MODERN_PRACTICE_ONLY'
});

/** Components that the placement function implements (the spec's minimum placement set). */
export const CLASSICAL_MAJOR_IMPLEMENTED = freeze(['natal_menh', 'natal_cuc', 'year_polarity', 'sex', 'direction',
    'anchor_palace', 'period_step', 'start_age', 'age_convention', 'natal_leap_month']);

/** Source ids per component (provenance only; web and IIIF sources are not repo files). */
export const CLASSICAL_MAJOR_PROVENANCE = freeze({
    natal_menh: ['W1', 'WS2'], natal_cuc: ['W1', 'WS2'], year_polarity: ['DZ', 'W1', 'WS2'], sex: ['W1'],
    direction: ['J2', 'W1', 'WS2'], anchor_palace: ['W1', 'WS2'], period_step: ['DZ', 'IZ3', 'W1', 'WS2'],
    start_age: ['W1', 'WS2'], age_convention: ['W1'], natal_leap_month: ['B3', 'W1', 'WS2'],
    pre_start_and_child_limit: ['IZ3', 'W1', 'WS1'], decade_stem_and_mutagen: ['IZTRO']
});

/** Locators that point at repository files; each line hash is re-verified (LF-normalised, 1-based). */
const R = 'docs/knowledge/research/';
export const CLASSICAL_MAJOR_REPO_LOCATORS = freeze([
    ['sex', `${R}knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt`, 78, 'ee64d6b0706726af4a3a64aedddc4879fe76e4ac36939a1f170f1da687a02727'],
    ['direction', `${R}source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt`, 80, '64e9f2b9bade39adcacaae3022bb23e7b919c97f3d10258dcabbd5e2276aff91'],
    ['direction', `${R}fortune/ziwei-quanshu-juan2-limits.txt`, 7, 'aaab85b8d6a32cfbe71c0e2f8a9b30e979a7e627c4e2295d493fb0cce416ee00'],
    ['anchor_palace', `${R}knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt`, 78, 'ee64d6b0706726af4a3a64aedddc4879fe76e4ac36939a1f170f1da687a02727'],
    ['anchor_palace', `${R}knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt`, 79, '5fa5d7c082bf7e7bf52c8044e4026723f493cedc3ed44d80046be1bc2b97ce3d'],
    ['period_step', `${R}juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt`, 125, 'd491d8b06447cf8dd23d5f579c93b16e97cd078c83bc0f021f8f0aaa4e57e420'],
    ['period_step', `${R}juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt`, 146, '9592f5948cb9823b632bbbd442e5ac74eadec884d6a206430fec7a172c27010a'],
    ['period_step', `${R}juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt`, 147, '123c6fd68dc626e7260e87f1869a311d14ce530cc8b14dc9a624b9df46f82fbb'],
    ['period_step', `${R}knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt`, 116, '1903986b30dadfc6d7bebd63611a19fd3df39da72aaf47a783098c5335aff5b1'],
    ['period_step', `${R}knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt`, 152, '996ea64004fe1e40b4dc27af58bb8e66767092be1353b41e8060210a76d0854e'],
    ['age_convention', `${R}knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt`, 87, '0956ee660ce13ae672fe68a74ede1eb2b6f62393e728d1599523c3a71460e271'],
    ['pre_start_and_child_limit', `${R}juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt`, 102, '87e0437943efc7c48ce85546d3312e8f5e5b5fdaec46a01a285b015d17775633'],
    ['pre_start_and_child_limit', `${R}knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt`, 79, '1b9bb2ecdb158c9aaceee3e3c5c31fdb0d5e8248998222b306cf85e52498e28d'],
    ['pre_start_and_child_limit', `${R}knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt`, 88, '25bd2a7a8664632573e20176576cc666d93475c3f98efae9191096c2325f5b76'],
    ['decade_stem_and_mutagen', `${R}fortune/modern-decadal/source-span.txt`, 4, '5172adfe032122a4eae50efab3341f62141ce617c97cf00e943d8aed235aa649']
].map(([component, path, line, lineSha256]) => ({ component, path, line, lineSha256 })));

const denied = (reason) => ({ ok: false, reason });
const lf = (text) => text.replace(/\r\n/g, '\n');

/** Pure verifier over caller-supplied file texts (for tests); `read(path)` returns UTF-8 text. */
export function verifyStoredClassicalMajorEvidence({ read } = {}) {
    try {
        const specText = lf(read(CLASSICAL_MAJOR_SPEC_PATH));
        if (sha256Text(specText) !== CLASSICAL_MAJOR_SPEC_SHA256) return denied('classical_major_spec_changed');
        const spec = JSON.parse(specText);
        if (spec.profileId !== CLASSICAL_MAJOR_SPEC_PROFILE_ID) return denied('classical_major_spec_profile_mismatch');
        const byId = Object.fromEntries(spec.components.map(c => [c.id, c]));
        const ids = Object.keys(CLASSICAL_MAJOR_COMPONENT_STATUS);
        if (spec.components.length !== ids.length || ids.some(id => byId[id]?.status !== CLASSICAL_MAJOR_COMPONENT_STATUS[id]))
            return denied('classical_major_component_status_mismatch');
        // Implemented components must be implementable; the two excluded ones must not be.
        if (CLASSICAL_MAJOR_IMPLEMENTED.some(id => byId[id].implementable !== true)
            || byId.pre_start_and_child_limit.implementable !== false || byId.decade_stem_and_mutagen.implementable !== false
            || byId.decade_stem_and_mutagen.status !== 'MODERN_PRACTICE_ONLY') return denied('classical_major_implementability_mismatch');
        // No unresolved variant may sit inside an implemented component.
        if (CLASSICAL_MAJOR_IMPLEMENTED.some(id => byId[id].variants.some(v => v.resolution === 'UNRESOLVED_IN_PROFILE')))
            return denied('classical_major_unresolved_variant');
        for (const id of ids) {
            const sources = [...new Set(byId[id].locators.map(l => l.source))].sort();
            if (JSON.stringify(sources) !== JSON.stringify([...CLASSICAL_MAJOR_PROVENANCE[id]].sort())) return denied('classical_major_provenance_mismatch');
        }
        // Algorithm cross-check against the spec's algorithm block.
        const a = spec.algorithm;
        if (a.periodIndex !== 'k = floor((nominalAge − cucNumber) / 10)'
            || a.palace !== 'branch = mod(menhBranch + d · (k + 1), 12)'
            || a.direction !== "d = (yang === (sex === 'male')) ? +1 : -1") return denied('classical_major_algorithm_mismatch');
        // Every spec locator that has a line hash and points at a repo file must be pinned here with the same hash.
        const pinned = new Map(CLASSICAL_MAJOR_REPO_LOCATORS.map(l => [`${l.component}|${l.path}|${l.line}`, l.lineSha256]));
        let repoSeen = 0;
        for (const c of spec.components) for (const l of c.locators) {
            // The B3 natal engine locator (tuviRules.mjs) is checked by behaviour below, not by line number.
            if (l.line == null || l.path.startsWith('wikisource:') || l.path.startsWith('backend/')) continue;
            repoSeen++;
            if (pinned.get(`${c.id}|${l.path}|${l.line}`) !== l.lineSha256) return denied('classical_major_locator_unpinned');
        }
        if (repoSeen !== CLASSICAL_MAJOR_REPO_LOCATORS.length) return denied('classical_major_locator_count_mismatch');
        for (const l of CLASSICAL_MAJOR_REPO_LOCATORS) {
            const line = lf(read(l.path)).split('\n')[l.line - 1];
            if (typeof line !== 'string' || sha256Text(line) !== l.lineSha256) return denied('classical_major_locator_hash_mismatch');
        }
        // natal_leap_month: B3 natal splits a leap month at day 15 (day < 15 keeps the month number); the classical rule does not.
        // The gate in classicalMajor.js is only correct while the natal engine behaves this way.
        if (resolveAnSaoMonth(5, 14, true) !== 5 || resolveAnSaoMonth(5, 15, true) !== 6 || resolveAnSaoMonth(12, 15, true) !== 1
            || resolveAnSaoMonth(5, 14, false) !== 5) return denied('classical_major_natal_leap_behaviour_changed');
        return { ok: true, reason: null };
    } catch { return denied('classical_major_evidence_invalid'); }
}

let cached;
/** Fixed local evidence, validated once; returns a defensive copy. */
export function verifyClassicalMajorBinding() {
    if (!cached) {
        try {
            cached = verifyStoredClassicalMajorEvidence({
                read: (path) => readFileSync(new URL(`../../../${path}`, import.meta.url), 'utf8')
            });
        } catch { cached = denied('classical_major_evidence_unavailable'); }
    }
    return { ...cached };
}
