// Shared internal semantic predicate helper for natal chart facts (read-only, fail-closed, no authority grants).
// Never imports domainContracts/, attestation/, or authorityLoaders; integrates with condition.js via ctx.resolvers.
import { convertB3, isB3LunarYearUncertain } from '../../calendar/b3Calendar.js';
import { THIEN_CAN, DIA_CHI, CUC_SO_MAP } from '../../engine/constants.js';
import { hourBranchIndex } from '../../engine/hourBranch.js';
import { getPalaceById, PALACE_FUNCTION_ORDER } from '../../engine/palaceCatalog.js';
import { normalizeChi } from '../../engine/starNames.js';
import { resolveAnSaoMonth } from '../../engine/tuviRules.mjs';
import { evaluateSemanticCondition, factsForChart } from './condition.js';
import { isPlainRecord, ownData, snapshotData } from './plainSnapshot.js';

export const NATAL_FACTS_CONDITION_VERSION = 'natal-facts-condition/v1';

export const NATAL_FACT_OPERATORS = Object.freeze([
    'natal_year_can',
    'natal_year_chi',
    'natal_month',
    'natal_hour_chi',
    'natal_gender',
    'cuc_element',
    'than_cu_palace'
]);

export const NATAL_GENDERS = Object.freeze(['male', 'female']);
export const CUC_ELEMENTS = Object.freeze(['WATER', 'WOOD', 'METAL', 'EARTH', 'FIRE']);
export const CUC_ELEMENT_BY_NUMBER = Object.freeze({
    2: 'WATER',
    3: 'WOOD',
    4: 'METAL',
    5: 'EARTH',
    6: 'FIRE'
});

const MATCH = 'MATCH';
const NO_MATCH = 'NO_MATCH';
const UNRESOLVED = 'UNRESOLVED';
const BOOLEAN_STATUS = Object.freeze({ [MATCH]: 'TRUE', [NO_MATCH]: 'FALSE', [UNRESOLVED]: 'UNRESOLVED' });
const MONTH_SOURCES = Object.freeze(['lunar', 'an_sao']);
const NAP_AM_TO_CUC = Object.freeze({ 1: 3, 2: 4, 3: 2, 4: 6, 5: 5 });
const BRANCH_SPELLINGS = Object.freeze({ 'Tý': 1, 'Tỵ': 6 });
const AMBIGUOUS_BRANCH = new Set(['Ty']);
const EMPTY_SEMANTIC_FACTS = factsForChart({});

// Module-private opaque token set so forged { schema } objects can never bypass extractNatalFacts.
const VERIFIED_FACTS = new WeakSet();

const exactKeys = (v, keys) => isPlainRecord(v) && Object.keys(v).length === keys.length && keys.every(k => Object.hasOwn(v, k));
const uniqueList = (v, min, max, ok) => Array.isArray(v) && v.length >= min && v.length <= max && new Set(v).size === v.length && v.every(ok);

function deepFreeze(value) {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
        Object.values(value).forEach(deepFreeze);
        Object.freeze(value);
    }
    return value;
}

function registerVerifiedFacts(facts) {
    const frozen = deepFreeze(facts);
    VERIFIED_FACTS.add(frozen);
    return frozen;
}

/** Align string branch operands with claimConditionAdapter.js: exact DIA_CHI or unambiguous Tý/Tỵ; never 'Ty' or trimmed/ints. */
function branchIdFromName(value) {
    if (typeof value !== 'string' || AMBIGUOUS_BRANCH.has(value)) return null;
    if (Object.hasOwn(BRANCH_SPELLINGS, value)) return BRANCH_SPELLINGS[value];
    const idx = DIA_CHI.indexOf(value);
    return idx >= 1 && idx <= 12 ? idx : null;
}

function validBranchListLeaf(node, op) {
    if (!isPlainRecord(node) || node.op !== op) return false;
    const keys = Object.keys(node);
    if (keys.length !== 2) return false;
    if (Object.hasOwn(node, 'branchIds')) {
        return uniqueList(node.branchIds, 1, 12, id => Number.isInteger(id) && id >= 1 && id <= 12);
    }
    if (Object.hasOwn(node, 'branches')) {
        if (!Array.isArray(node.branches) || node.branches.length < 1 || node.branches.length > 12) return false;
        const ids = node.branches.map(branchIdFromName);
        return ids.every(id => id !== null) && new Set(ids).size === ids.length;
    }
    return false;
}

function normalizeBranchSet(node) {
    if (Object.hasOwn(node, 'branchIds')) return node.branchIds;
    return node.branches.map(branchIdFromName);
}

const LEAF_VALIDATORS = Object.freeze({
    natal_year_can: (n) => exactKeys(n, ['op', 'stems']) && n.op === 'natal_year_can'
        && uniqueList(n.stems, 1, 10, s => typeof s === 'string' && THIEN_CAN.includes(s)),
    natal_year_chi: (n) => validBranchListLeaf(n, 'natal_year_chi'),
    natal_month: (n) => {
        if (!isPlainRecord(n) || n.op !== 'natal_month') return false;
        const keys = Object.keys(n);
        const validKeys = (keys.length === 2 && exactKeys(n, ['op', 'months']))
            || (keys.length === 3 && exactKeys(n, ['op', 'months', 'source']) && MONTH_SOURCES.includes(n.source));
        return validKeys && uniqueList(n.months, 1, 12, m => Number.isInteger(m) && m >= 1 && m <= 12);
    },
    natal_hour_chi: (n) => validBranchListLeaf(n, 'natal_hour_chi'),
    natal_gender: (n) => exactKeys(n, ['op', 'gender']) && n.op === 'natal_gender' && NATAL_GENDERS.includes(n.gender),
    cuc_element: (n) => exactKeys(n, ['op', 'elements']) && n.op === 'cuc_element'
        && uniqueList(n.elements, 1, 5, el => typeof el === 'string' && CUC_ELEMENTS.includes(el)),
    than_cu_palace: (n) => exactKeys(n, ['op', 'palaces']) && n.op === 'than_cu_palace'
        && uniqueList(n.palaces, 1, 12, p => typeof p === 'string' && getPalaceById(p)?.kind === 'function')
});

function leafCopy(node) {
    const s = snapshotData(node, { nodes: 64, depth: 3, keys: 16, string: 128 });
    return s.ok && isPlainRecord(s.value) ? s.value : null;
}

export function isValidNatalLeaf(node) {
    const copy = leafCopy(node);
    if (!copy || typeof copy.op !== 'string' || !Object.hasOwn(LEAF_VALIDATORS, copy.op)) return false;
    try { return LEAF_VALIDATORS[copy.op](copy) === true; } catch { return false; }
}

// ---------------------------------------------------------------- calendar & palace structural validation

function validateCalendarCertainty(chart) {
    const calendar = ownData(chart, 'calendar').value;
    if (calendar !== undefined && calendar !== null) {
        if (!isPlainRecord(calendar)) return { ok: false, code: 'CALENDAR_UNCERTAIN' };
        if (ownData(calendar, 'certainty').value !== 'COMPUTED') return { ok: false, code: 'CALENDAR_UNCERTAIN' };
        if (ownData(calendar, 'lunarYearUncertain').value === true) return { ok: false, code: 'CALENDAR_UNCERTAIN' };
    }
    const input = ownData(chart, 'input').value;
    const day = isPlainRecord(input) ? ownData(input, 'day').value : undefined;
    const month = isPlainRecord(input) ? ownData(input, 'month').value : undefined;
    const year = isPlainRecord(input) ? ownData(input, 'year').value : undefined;
    const hasDate = Number.isInteger(day) && Number.isInteger(month) && Number.isInteger(year);

    if (hasDate) {
        const conv = convertB3({ day, month, year });
        if (!conv.ok || conv.calendar.certainty !== 'COMPUTED' || isB3LunarYearUncertain({ day, month, year })) {
            return { ok: false, code: 'CALENDAR_UNCERTAIN' };
        }
        const lunar = ownData(chart, 'lunar').value;
        if (isPlainRecord(lunar)) {
            for (const field of ['lunarDay', 'lunarMonth', 'lunarYear', 'canIndex', 'chiIndex', 'isLeapMonth']) {
                const v = ownData(lunar, field).value;
                if (v !== undefined && v !== null && v !== conv.lunar[field]) {
                    return { ok: false, code: 'CALENDAR_MISMATCH' };
                }
            }
        }
        return { ok: true, code: null };
    }
    // Without civil date inputs, only an explicit COMPUTED calendar record can attest certainty.
    if (isPlainRecord(calendar) && ownData(calendar, 'certainty').value === 'COMPUTED') {
        return { ok: true, code: null };
    }
    return { ok: false, code: 'CALENDAR_UNCERTAIN' };
}

function validatePalacesStructure(chart) {
    const palaces = ownData(chart, 'palaces').value;
    if (!Array.isArray(palaces) || palaces.length !== 12) return { status: 'MISSING', palaces: null };
    const seenBranches = new Set();
    const seenFunctions = new Set();
    const entries = [];
    for (const p of palaces) {
        if (!isPlainRecord(p)) return { status: 'INCONSISTENT', palaces: null };
        const branchId = ownData(p, 'branchId').value;
        const functionId = ownData(p, 'functionId').value;
        const id = ownData(p, 'id').value;
        const isThan = ownData(p, 'isThan').value;
        if (!Number.isInteger(branchId) || branchId < 1 || branchId > 12) return { status: 'INCONSISTENT', palaces: null };
        if (typeof functionId !== 'string' || !PALACE_FUNCTION_ORDER.includes(functionId)) return { status: 'INCONSISTENT', palaces: null };
        if (id !== undefined && id !== null && String(id) !== String(branchId)) return { status: 'INCONSISTENT', palaces: null };
        if (seenBranches.has(branchId) || seenFunctions.has(functionId)) return { status: 'INCONSISTENT', palaces: null };
        seenBranches.add(branchId);
        seenFunctions.add(functionId);
        entries.push({ branchId, functionId, id, isThan: isThan === true });
    }
    return { status: 'KNOWN', palaces: entries };
}

// ---------------------------------------------------------------- fact extraction (fail-closed)

function extractYearCan(chart) {
    const lunar = ownData(chart, 'lunar').value;
    if (!isPlainRecord(lunar)) return { status: 'MISSING', value: null, canIndex: null };
    const idx = ownData(lunar, 'canIndex').value;
    const name = ownData(lunar, 'canName').value;
    if (!Number.isInteger(idx) || idx < 0 || idx > 9) {
        return { status: 'MISSING', value: null, canIndex: null };
    }
    const canonical = THIEN_CAN[idx];
    if (name !== undefined && name !== null && name !== canonical) {
        return { status: 'INCONSISTENT', value: null, canIndex: null };
    }
    return { status: 'KNOWN', value: canonical, canIndex: idx };
}

function extractYearChi(chart) {
    const lunar = ownData(chart, 'lunar').value;
    if (!isPlainRecord(lunar)) return { status: 'MISSING', value: null, chiIndex: null };
    const idx = ownData(lunar, 'chiIndex').value;
    const name = ownData(lunar, 'chiName').value;
    if (!Number.isInteger(idx) || idx < 1 || idx > 12) {
        return { status: 'MISSING', value: null, chiIndex: null };
    }
    const canonical = DIA_CHI[idx];
    if (name !== undefined && name !== null && normalizeChi(name) !== canonical) {
        return { status: 'INCONSISTENT', value: null, chiIndex: null };
    }
    return { status: 'KNOWN', value: canonical, chiIndex: idx };
}

function extractMonths(chart) {
    const lunar = ownData(chart, 'lunar').value;
    const rawLunarMonth = isPlainRecord(lunar) ? ownData(lunar, 'lunarMonth').value : undefined;
    const rawLunarDay = isPlainRecord(lunar) ? ownData(lunar, 'lunarDay').value : undefined;
    const rawLeap = isPlainRecord(lunar) ? ownData(lunar, 'isLeapMonth').value : undefined;
    const rawAnSaoMonth = ownData(chart, 'anSaoMonth').value;

    const validMonth = Number.isInteger(rawLunarMonth) && rawLunarMonth >= 1 && rawLunarMonth <= 12;
    const validDay = Number.isInteger(rawLunarDay) && rawLunarDay >= 1 && rawLunarDay <= 30;
    const validLeap = typeof rawLeap === 'boolean';
    const hasAnSao = rawAnSaoMonth !== undefined && rawAnSaoMonth !== null;
    const validAnSao = Number.isInteger(rawAnSaoMonth) && rawAnSaoMonth >= 1 && rawAnSaoMonth <= 12;

    if (hasAnSao && !validAnSao) {
        return {
            lunarMonth: { status: 'INCONSISTENT', value: null, isLeapMonth: validLeap ? rawLeap : null },
            anSaoMonth: { status: 'INCONSISTENT', value: null }
        };
    }

    if (validMonth && validDay && validLeap) {
        const expectedAnSao = resolveAnSaoMonth(rawLunarMonth, rawLunarDay, rawLeap);
        if (hasAnSao && rawAnSaoMonth !== expectedAnSao) {
            return {
                lunarMonth: { status: 'INCONSISTENT', value: null, isLeapMonth: rawLeap },
                anSaoMonth: { status: 'INCONSISTENT', value: null }
            };
        }
        return {
            lunarMonth: { status: 'KNOWN', value: rawLunarMonth, isLeapMonth: rawLeap },
            anSaoMonth: hasAnSao ? { status: 'KNOWN', value: rawAnSaoMonth } : { status: 'MISSING', value: null }
        };
    }

    // Cannot verify anSaoMonth against tuviRules.resolveAnSaoMonth without lunarMonth + lunarDay + isLeapMonth.
    return {
        lunarMonth: validMonth ? { status: 'KNOWN', value: rawLunarMonth, isLeapMonth: validLeap ? rawLeap : null } : { status: 'MISSING', value: null, isLeapMonth: null },
        anSaoMonth: { status: 'MISSING', value: null }
    };
}

function extractHourChi(chart) {
    const input = ownData(chart, 'input').value;
    const rawHour = isPlainRecord(input) ? ownData(input, 'hour').value : undefined;
    const rawHourBranch = ownData(chart, 'hourBranch').value;
    const fromHour = Number.isInteger(rawHour) && rawHour >= 0 && rawHour <= 23 ? hourBranchIndex(rawHour) : null;
    const fromBranch = Number.isInteger(rawHourBranch) && rawHourBranch >= 1 && rawHourBranch <= 12 ? rawHourBranch : null;
    if (rawHour !== undefined && rawHour !== null && fromHour === null) {
        return { status: 'MISSING', value: null, branchId: null };
    }
    if (rawHourBranch !== undefined && rawHourBranch !== null && fromBranch === null) {
        return { status: 'MISSING', value: null, branchId: null };
    }
    if (fromHour !== null && fromBranch !== null && fromHour !== fromBranch) {
        return { status: 'INCONSISTENT', value: null, branchId: null };
    }
    const branchId = fromHour ?? fromBranch;
    if (branchId === null) return { status: 'MISSING', value: null, branchId: null };
    return { status: 'KNOWN', value: DIA_CHI[branchId], branchId };
}

function extractGender(chart, yearCan) {
    const input = ownData(chart, 'input').value;
    const gender = isPlainRecord(input) ? ownData(input, 'gender').value : undefined;
    if (gender !== 1 && gender !== -1) {
        return { status: 'MISSING', value: null, source: null };
    }
    const value = gender === 1 ? 'male' : 'female';
    const amDuong = ownData(chart, 'amDuong').value;
    if (amDuong !== undefined && amDuong !== null) {
        const match = typeof amDuong === 'string'
            ? /^(Dương|Âm) (Nam|Nữ)$/u.exec(amDuong.normalize('NFC').trim())
            : null;
        if (!match) return { status: 'INCONSISTENT', value: null, source: null };
        const fromAmDuong = match[2] === 'Nam' ? 'male' : 'female';
        if (fromAmDuong !== value) return { status: 'INCONSISTENT', value: null, source: null };
        if (yearCan.status !== 'KNOWN') return { status: 'INCONSISTENT', value: null, source: null };
        const expectedPrefix = yearCan.canIndex % 2 === 0 ? 'Dương' : 'Âm';
        if (match[1] !== expectedPrefix) return { status: 'INCONSISTENT', value: null, source: null };
    }
    return { status: 'KNOWN', value, source: 'input.gender' };
}

function computeExpectedCucNumber(canYearIndex, menhBranchId) {
    const canDan = (canYearIndex * 2 + 2) % 10;
    let distMenh = menhBranchId - 3;
    if (distMenh < 0) distMenh += 12;
    const canMenh = (canDan + distMenh) % 10;
    let hanhVal = Math.floor(canMenh / 2) + 1 + Math.floor(((menhBranchId - 1) % 6) / 2) + 1;
    if (hanhVal > 5) hanhVal -= 5;
    return NAP_AM_TO_CUC[hanhVal];
}

function extractCucElement(chart, yearCan, palaceCheck) {
    const cuc = ownData(chart, 'cuc').value;
    if (!isPlainRecord(cuc)) return { status: 'MISSING', value: null, number: null, name: null };
    const rawNum = ownData(cuc, 'number').value;
    const rawName = ownData(cuc, 'name').value;
    if (!Number.isInteger(rawNum) || !Object.hasOwn(CUC_ELEMENT_BY_NUMBER, rawNum)) {
        return { status: 'MISSING', value: null, number: null, name: null };
    }
    if (rawName !== undefined && rawName !== null && rawName !== CUC_SO_MAP[rawNum]) {
        return { status: 'INCONSISTENT', value: null, number: null, name: null };
    }
    if (yearCan.status !== 'KNOWN' || palaceCheck.status !== 'KNOWN') {
        const status = yearCan.status === 'INCONSISTENT' || palaceCheck.status === 'INCONSISTENT' ? 'INCONSISTENT' : 'MISSING';
        return { status, value: null, number: null, name: null };
    }
    const menhPalace = palaceCheck.palaces.find(p => p.functionId === 'menh');
    const rawMenhId = ownData(chart, 'menhPalaceId').value;
    if (!menhPalace || (rawMenhId !== undefined && rawMenhId !== null && String(rawMenhId) !== String(menhPalace.branchId))) {
        return { status: 'INCONSISTENT', value: null, number: null, name: null };
    }
    const expectedCuc = computeExpectedCucNumber(yearCan.canIndex, menhPalace.branchId);
    if (rawNum !== expectedCuc) {
        return { status: 'INCONSISTENT', value: null, number: null, name: null };
    }
    return { status: 'KNOWN', value: CUC_ELEMENT_BY_NUMBER[rawNum], number: rawNum, name: CUC_SO_MAP[rawNum] };
}

function extractThanCuPalace(chart, palaceCheck) {
    if (palaceCheck.status !== 'KNOWN') {
        return { status: palaceCheck.status, value: null, branchId: null };
    }
    const hits = palaceCheck.palaces.filter(p => p.isThan === true);
    if (hits.length === 0) return { status: 'MISSING', value: null, branchId: null };
    if (hits.length !== 1) return { status: 'INCONSISTENT', value: null, branchId: null };
    const hit = hits[0];
    const rawThanId = ownData(chart, 'thanPalaceId').value;
    if (rawThanId === undefined || rawThanId === null) {
        return { status: 'MISSING', value: null, branchId: null };
    }
    const expected = String(rawThanId);
    if (expected !== String(hit.branchId)) {
        return { status: 'INCONSISTENT', value: null, branchId: null };
    }
    if (hit.id !== undefined && hit.id !== null && expected !== String(hit.id)) {
        return { status: 'INCONSISTENT', value: null, branchId: null };
    }
    return { status: 'KNOWN', value: hit.functionId, branchId: hit.branchId };
}

function buildFailClosedFacts(calendarCode = null) {
    const status = calendarCode ? 'CALENDAR_UNCERTAIN' : 'MISSING';
    const missingFact = () => ({ status, value: null });
    return registerVerifiedFacts({
        schema: NATAL_FACTS_CONDITION_VERSION,
        ok: false,
        calendarCode,
        yearCan: { ...missingFact(), canIndex: null },
        yearChi: { ...missingFact(), chiIndex: null },
        lunarMonth: { ...missingFact(), isLeapMonth: null },
        anSaoMonth: missingFact(),
        hourChi: { ...missingFact(), branchId: null },
        gender: { ...missingFact(), source: null },
        cucElement: { ...missingFact(), number: null, name: null },
        thanCuPalace: { ...missingFact(), branchId: null }
    });
}

/**
 * Extract bounded, frozen natal facts from a normalized chart (normalizeChart / castLocalChart output).
 * Accepts plain data only (or a verified snapshot previously returned by this module); forged/non-ok,
 * calendar-uncertain, getter, Proxy, or inconsistent inputs fail closed to UNRESOLVED.
 */
export function extractNatalFacts(normalizedChart) {
    if (normalizedChart !== null && typeof normalizedChart === 'object' && VERIFIED_FACTS.has(normalizedChart)) {
        return normalizedChart;
    }
    const snap = snapshotData(normalizedChart, { nodes: 8192, depth: 16, keys: 512, string: 4096 });
    if (!snap.ok || !isPlainRecord(snap.value) || snap.value.ok !== true) {
        return buildFailClosedFacts(null);
    }
    const chart = snap.value;
    const cal = validateCalendarCertainty(chart);
    if (!cal.ok) {
        return buildFailClosedFacts(cal.code);
    }
    const yearCan = extractYearCan(chart);
    const yearChi = extractYearChi(chart);
    const { lunarMonth, anSaoMonth } = extractMonths(chart);
    const hourChi = extractHourChi(chart);
    const gender = extractGender(chart, yearCan);
    const palaceCheck = validatePalacesStructure(chart);
    const cucElement = extractCucElement(chart, yearCan, palaceCheck);
    const thanCuPalace = extractThanCuPalace(chart, palaceCheck);

    return registerVerifiedFacts({
        schema: NATAL_FACTS_CONDITION_VERSION,
        ok: true,
        calendarCode: null,
        yearCan,
        yearChi,
        lunarMonth,
        anSaoMonth,
        hourChi,
        gender,
        cucElement,
        thanCuPalace
    });
}

// ---------------------------------------------------------------- leaf evaluation

function unresolvedReason(natalFacts, factStatus, missingCode, inconsistentCode) {
    if (natalFacts.calendarCode) return natalFacts.calendarCode;
    return factStatus === 'INCONSISTENT' ? inconsistentCode : missingCode;
}

function evalLeaf(node, natalFacts) {
    const op = node.op;
    if (op === 'natal_year_can') {
        const f = natalFacts.yearCan;
        if (f.status !== 'KNOWN') {
            return { status: UNRESOLVED, code: unresolvedReason(natalFacts, f.status, 'NATAL_YEAR_CAN_MISSING', 'NATAL_YEAR_CAN_INCONSISTENT') };
        }
        const hit = node.stems.includes(f.value);
        return { status: hit ? MATCH : NO_MATCH, code: hit ? 'NATAL_YEAR_CAN_MATCH' : 'NATAL_YEAR_CAN_NO_MATCH', value: f.value };
    }
    if (op === 'natal_year_chi') {
        const f = natalFacts.yearChi;
        if (f.status !== 'KNOWN') {
            return { status: UNRESOLVED, code: unresolvedReason(natalFacts, f.status, 'NATAL_YEAR_CHI_MISSING', 'NATAL_YEAR_CHI_INCONSISTENT') };
        }
        const allowed = normalizeBranchSet(node);
        const hit = allowed.includes(f.chiIndex);
        return { status: hit ? MATCH : NO_MATCH, code: hit ? 'NATAL_YEAR_CHI_MATCH' : 'NATAL_YEAR_CHI_NO_MATCH', branchId: f.chiIndex, value: f.value };
    }
    if (op === 'natal_month') {
        const source = node.source ?? 'lunar';
        const f = source === 'an_sao' ? natalFacts.anSaoMonth : natalFacts.lunarMonth;
        if (f.status !== 'KNOWN') {
            return { status: UNRESOLVED, code: unresolvedReason(natalFacts, f.status, 'NATAL_MONTH_MISSING', 'NATAL_MONTH_INCONSISTENT'), source };
        }
        const hit = node.months.includes(f.value);
        return { status: hit ? MATCH : NO_MATCH, code: hit ? 'NATAL_MONTH_MATCH' : 'NATAL_MONTH_NO_MATCH', value: f.value, source };
    }
    if (op === 'natal_hour_chi') {
        const f = natalFacts.hourChi;
        if (f.status !== 'KNOWN') {
            return { status: UNRESOLVED, code: unresolvedReason(natalFacts, f.status, 'NATAL_HOUR_CHI_MISSING', 'NATAL_HOUR_CHI_INCONSISTENT') };
        }
        const allowed = normalizeBranchSet(node);
        const hit = allowed.includes(f.branchId);
        return { status: hit ? MATCH : NO_MATCH, code: hit ? 'NATAL_HOUR_CHI_MATCH' : 'NATAL_HOUR_CHI_NO_MATCH', branchId: f.branchId, value: f.value };
    }
    if (op === 'natal_gender') {
        const f = natalFacts.gender;
        if (f.status !== 'KNOWN') {
            return { status: UNRESOLVED, code: unresolvedReason(natalFacts, f.status, 'NATAL_GENDER_MISSING', 'NATAL_GENDER_INCONSISTENT') };
        }
        const hit = node.gender === f.value;
        return { status: hit ? MATCH : NO_MATCH, code: hit ? 'NATAL_GENDER_MATCH' : 'NATAL_GENDER_NO_MATCH', value: f.value, source: f.source };
    }
    if (op === 'cuc_element') {
        const f = natalFacts.cucElement;
        if (f.status !== 'KNOWN') {
            return { status: UNRESOLVED, code: unresolvedReason(natalFacts, f.status, 'CUC_ELEMENT_MISSING', 'CUC_ELEMENT_INCONSISTENT') };
        }
        const hit = node.elements.includes(f.value);
        return { status: hit ? MATCH : NO_MATCH, code: hit ? 'CUC_ELEMENT_MATCH' : 'CUC_ELEMENT_NO_MATCH', value: f.value, number: f.number };
    }
    if (op === 'than_cu_palace') {
        const f = natalFacts.thanCuPalace;
        if (f.status !== 'KNOWN') {
            return { status: UNRESOLVED, code: unresolvedReason(natalFacts, f.status, 'THAN_CU_PALACE_MISSING', 'THAN_CU_PALACE_INCONSISTENT') };
        }
        const hit = node.palaces.includes(f.value);
        return { status: hit ? MATCH : NO_MATCH, code: hit ? 'THAN_CU_PALACE_MATCH' : 'THAN_CU_PALACE_NO_MATCH', value: f.value, branchId: f.branchId };
    }
    return { status: UNRESOLVED, code: 'UNKNOWN_OPERATOR' };
}

/**
 * Create a resolver map compatible with evaluateSemanticCondition(tree, facts, ctx) in condition.js.
 */
export function makeNatalResolvers(chartOrFacts) {
    const natalFacts = extractNatalFacts(chartOrFacts);
    const details = [];
    const note = (info, status, code, extra = {}) => {
        const path = ownData(info, 'path').value;
        details.push({ path: typeof path === 'string' ? path : null, status, code, ...extra });
        return status;
    };
    const resolvers = {};
    for (const op of NATAL_FACT_OPERATORS) {
        resolvers[op] = (raw, _facts, info) => {
            const node = leafCopy(raw);
            if (!node || !LEAF_VALIDATORS[op](node)) return note(info, UNRESOLVED, 'INVALID_LEAF', { op });
            const out = evalLeaf(node, natalFacts);
            return note(info, out.status, out.code, { op });
        };
    }
    return { ctx: Object.freeze({ resolvers: Object.freeze(resolvers) }), details, natalFacts };
}

function collectNatalLeafProblems(entry, path, depth, problems) {
    if (depth > 40 || !isPlainRecord(entry) || typeof entry.op !== 'string') return;
    if (entry.op === 'and' || entry.op === 'or') {
        if (Array.isArray(entry.items)) {
            entry.items.forEach((child, i) => collectNatalLeafProblems(child, `${path}.items[${i}]`, depth + 1, problems));
        }
        return;
    }
    if (entry.op === 'not') {
        if (entry.item !== undefined) collectNatalLeafProblems(entry.item, `${path}.item`, depth + 1, problems);
        return;
    }
    if (!Object.hasOwn(LEAF_VALIDATORS, entry.op)) {
        problems.push({ path, op: entry.op, reason: 'UNKNOWN_OPERATOR' });
    } else if (!LEAF_VALIDATORS[entry.op](entry)) {
        problems.push({ path, op: entry.op, reason: 'INVALID_LEAF' });
    }
}

/**
 * Evaluate a natal predicate leaf or boolean Kleene tree (and / or / not) via condition.js evaluateSemanticCondition.
 * Fail-closed: malformed trees, invalid leaves, non-natal ops, missing inputs, calendar uncertainty, or inconsistent chart inputs yield UNRESOLVED.
 */
export function evaluateNatalPredicate(node, chartOrFacts) {
    const { ctx, details } = makeNatalResolvers(chartOrFacts);
    const snap = snapshotData(node, { nodes: 512, depth: 16, keys: 32, string: 256 });
    const result = (status, evaluated, unresolved, code = null) => deepFreeze({
        version: NATAL_FACTS_CONDITION_VERSION,
        status,
        booleanStatus: BOOLEAN_STATUS[status],
        code,
        evaluated,
        unresolved,
        reasons: [...new Set(unresolved.map(u => u.reason))].sort()
    });
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return result(UNRESOLVED, [], [{ path: '$', op: null, reason: 'INVALID_INPUT' }], 'INVALID_INPUT');
    }

    const leafProblems = [];
    collectNatalLeafProblems(snap.value, '$', 1, leafProblems);
    if (leafProblems.length) return result(UNRESOLVED, [], leafProblems, leafProblems[0].reason);

    const sem = evaluateSemanticCondition(snap.value, EMPTY_SEMANTIC_FACTS, ctx);
    if (sem.evaluated.length === 0 && sem.unresolved.length > 0) {
        return result(UNRESOLVED, [], sem.unresolved, sem.unresolved[0].reason);
    }

    const detailByPath = new Map(details.map(d => [d.path, d]));
    const evaluated = sem.evaluated.map(e => {
        const d = detailByPath.get(e.path);
        return {
            path: e.path,
            op: e.op,
            status: e.status,
            booleanStatus: BOOLEAN_STATUS[e.status],
            code: d?.code ?? null
        };
    });
    const unresolved = sem.unresolved.map(u => {
        const d = detailByPath.get(u.path);
        return { path: u.path, op: u.op, reason: d?.code ?? u.reason };
    });
    const rootDetail = detailByPath.get('$');
    const rootCode = rootDetail ? rootDetail.code : (unresolved[0]?.reason ?? null);
    return result(sem.status, evaluated, unresolved, rootCode);
}
