// Shared evidence library for the PP1 successor packet. Read-only: it imports the production calendar, chart engine and
// per-entry tree evaluator through the two frozen packets' own evaluation libraries, and writes nothing itself.
//   - Phá Quân successors: v3-m3-menh-wave1a-units/lib.mjs (evaluateOnChart: contract §7.1 incl. LIVE_PEER, §7.2 decisive set).
//   - Thất Sát successor: v3-m3-menh-wave2b-units/tools/eval-lib.mjs (evaluateAll: same contract plus the D-3 transformed-operand
//     guard of that packet).
// The effective document of each frozen packet is its units with the successor substituted in place (same id) and its relations
// plus this packet's new relations. Nothing else is changed, so every other unit evaluates exactly as in the frozen packet.
import { readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as W1 from '../../v3-m3-menh-wave1a-units/lib.mjs';
import * as W2 from '../../v3-m3-menh-wave2b-units/tools/eval-lib.mjs';
import { BASES, NEW_RELATIONS_W1A, NEW_RELATIONS_W2B } from '../units.src.mjs';

export const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const ROOT = resolve(HERE, '..', '..', '..', '..');
export const UNITS_JSON = join(HERE, 'pp1-successor-units.json');
const lf = (t) => t.replace(/\r\n/g, '\n');
export const readJson = (p) => JSON.parse(lf(readFileSync(join(ROOT, p), 'utf8')));
export const frozen = { wave1a: readJson(BASES.wave1a.packetRef), wave2b: readJson(BASES.wave2b.packetRef) };

// Deterministic grids. SEARCH: the witness search order (first chart meeting a slot's facts). SWEEP: the reachability sweep.
export function* searchGrid() {
    for (let year = 1960; year <= 2019; year++) for (let month = 1; month <= 12; month++) for (const day of [3, 10, 17, 24])
        for (let hour = 0; hour < 24; hour += 2) for (const gender of [1, -1]) yield { year, month, day, hour, gender };
}
export const SWEEP = { years: [1960, 2019], months: 'all', days: [5, 20], hours: 'every 2 hours from 0', genders: [1, -1] };
export function* sweepGrid() {
    for (let year = 1960; year <= 2019; year++) for (let month = 1; month <= 12; month++) for (const day of [5, 20])
        for (let hour = 0; hour < 24; hour += 2) for (const gender of [1, -1]) yield { year, month, day, hour, gender };
}
export const cast = (I) => { const { chart, calendar } = W1.castChart(I); return { chart, certainty: calendar.certainty, calendar }; };
export const factProblems = W1.factProblems;
export const WATCH = ['van_khuc', 'tu_vi', 'liem_trinh', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'loc_ton', 'van_xuong', 'ta_phu', 'huu_bat', 'hoa_loc', 'hoa_quyen', 'hoa_khoa'];
export const observedFacts = (chart, calendar) => W1.chartFacts(chart, calendar, WATCH);

/** The effective documents: frozen units with the given successor units substituted (same id) and the relations appended. */
export function effectiveDocs(successorUnits) {
    const by = new Map(successorUnits.map((u) => [u.unitId, u]));
    const sub = (doc) => doc.units.map((u) => by.get(u.unitId) ?? u);
    return {
        wave1a: { ...frozen.wave1a, units: sub(frozen.wave1a), relations: [...frozen.wave1a.relations, ...NEW_RELATIONS_W1A] },
        wave2b: { ...frozen.wave2b, units: sub(frozen.wave2b), relations: [...frozen.wave2b.relations, ...NEW_RELATIONS_W2B] },
    };
}

/** Evaluate one successor on one chart (real tree evaluator through the frozen packet library). */
export function evaluateSuccessor(docs, unit, chart) {
    if (unit.unitId.startsWith('P2M3:')) {
        const r = W1.evaluateOnChart(docs.wave1a, chart)(unit);
        let withoutArms = null;
        if (unit.exclusion) {
            const bare = { ...unit, exclusion: null };
            const doc = { ...docs.wave1a, units: docs.wave1a.units.map((u) => (u.unitId === unit.unitId ? bare : u)) };
            withoutArms = W1.evaluateOnChart(doc, chart)(bare).result;
        }
        return { result: r.result, decisive: r.decisive, condition: r.condition, exclusion: r.exclusion, livePeers: r.livePeers, withoutArms };
    }
    const r = W2.evaluateAll(docs.wave2b, chart).get(unit.unitId);
    return { result: r.result, decisive: r.decisive, condition: null, exclusion: null, livePeers: r.livePeers, withoutArms: null };
}

/** Core (contract §7.1 rows 2-5 + anchor) of every unit of the star's section on this chart, plus the successor's condition status. */
export function sectionCores(docs, base, chart) {
    if (base === 'wave1a') {
        const status = W1.evaluator(chart);
        const units = docs.wave1a.units.filter((u) => u.starId === BASES.wave1a.star);
        return { status, cores: new Map(units.map((u) => [u.unitId, W1.core(status, u, u.condition, u.exclusion)])) };
    }
    const status = W2.evaluator(chart);
    const units = docs.wave2b.units.filter((u) => u.starId === BASES.wave2b.star);
    return { status, cores: new Map(units.map((u) => [u.unitId, W2.core(status, u, u.condition, u.exclusion)])) };
}
export const live = (c) => c === 'MATCH' || c === 'UNRESOLVED';
