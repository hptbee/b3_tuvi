import { normalizeChart } from '../../engine/normalizeChart.js';
import { normalizeChi } from '../../engine/starNames.js';
import { DIA_CHI } from '../../engine/constants.js';
import { copyData } from './contract.js';

const normalized = new WeakMap();
const failures = new WeakMap();
const branch = v => Number.isInteger(v) && v >= 1 && v <= 12;
const failure = code => {
    const facts = Object.freeze({ formatVersion: 'b3.chart-facts/1', ok: false, reasonCodes: Object.freeze([code]), palaces: Object.freeze([]) });
    failures.set(facts, code); return facts;
};
const missing = () => failure('INSUFFICIENT_FACTS');
const invalid = () => failure('INVALID_CHART_FACTS');
function freeze(value) {
    if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
    return value;
}

/** Existing calculateTuVi output only. Caller-supplied normalized indexes are never accepted or trusted. */
export function adaptChartFacts(source) {
    let input;
    try { input = copyData(source); } catch { return invalid(); }
    const t = input?.tuviInfo;
    if (!t || !t.boxes || !branch(t.menh) || !branch(t.than)) return missing();
    const boxes = {};
    for (let i = 1; i <= 12; i++) {
        const b = t.boxes[i];
        if (!b || typeof b.cungName !== 'string' || typeof b.chiName !== 'string') return missing();
        // The engine emits these three complete lists; minorStars is optional in its current contract.
        if (['majorStars', 'goodStars', 'badStars'].some(k => !Object.hasOwn(b, k))) return missing();
        if (['majorStars', 'goodStars', 'badStars', 'minorStars'].some(k => b[k] !== undefined && (!Array.isArray(b[k]) || b[k].length > 128 || !b[k].every(s => typeof s === 'string')))) return invalid();
        if (normalizeChi(b.chiName) !== DIA_CHI[i]) return invalid();
        boxes[i] = { cungName: b.cungName, chiName: DIA_CHI[i], majorStars: b.majorStars, goodStars: b.goodStars, badStars: b.badStars, minorStars: b.minorStars ?? [] };
    }
    const chart = normalizeChart({ tuviInfo: { boxes, menh: t.menh, than: t.than } });
    if (!chart.ok || chart.unknownStars.length || chart.palaces.some(p => p.functionStatus !== 'known') ||
        new Set(chart.palaces.map(p => p.functionId)).size !== 12 || chart.palaces.find(p => p.functionId === 'menh')?.branchId !== t.menh ||
        chart.palaces.filter(p => p.isThan).length !== 1 || !chart.palaces.find(p => p.branchId === t.than)?.isThan ||
        Object.values(chart.byStarId).some(hits => hits.length !== 1)) return invalid();
    const palaces = chart.palaces.map(p => Object.freeze({ functionId: p.functionId, branchId: p.branchId, starIds: Object.freeze(p.stars.map(s => s.starId).sort()) }));
    const facts = Object.freeze({ formatVersion: 'b3.chart-facts/1', ok: true, reasonCodes: Object.freeze([]), palaces: Object.freeze(palaces) });
    normalized.set(facts, freeze(chart));
    return facts;
}

/** Opaque adapter snapshots prevent forged/deserialized fact indexes. No chart inputs or prose are returned. */
export function normalizedFacts(facts) { return normalized.get(facts) ?? null; }
export function factFailure(facts) { return failures.get(facts) ?? 'INSUFFICIENT_FACTS'; }
