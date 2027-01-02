// Prepared, immutable chart facts for formation V3. The handle is an opaque key; the data lives in a module WeakMap.
import { DIA_CHI } from '../../../engine/constants.js';
import { normalizeChi } from '../../../engine/starNames.js';
import { listCatalogStars } from '../../../engine/starCatalog.js';
import { PALACE_FUNCTION_ORDER } from '../../../engine/palaceCatalog.js';

const records = new WeakMap();
const mainStarIds = listCatalogStars().filter(star => star.category === 'chinh_tinh').map(star => star.starId);
const fault = (path, code) => ({ path, code });
const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };

/** Re-implementation of every invariant of combinationMatch.js validFormationChart (not exported), plus unique functionId and isThan invariants. */
function factConflicts(chart) {
    const errors = [];
    const bad = path => errors.push(fault(path, 'FACT_CONFLICT'));
    if (!chart || chart.ok !== true || !Array.isArray(chart.palaces) || chart.palaces.length !== 12) return [fault('$', 'FACT_CONFLICT')];
    if (!chart.byStarId || typeof chart.byStarId !== 'object' || Array.isArray(chart.byStarId)) return [fault('$.byStarId', 'FACT_CONFLICT')];
    const menh = Number(chart.menhPalaceId);
    if (!Number.isInteger(menh) || menh < 1 || menh > 12) bad('$.menhPalaceId');
    const branches = new Set(), functions = new Set(), stars = new Map();
    let menhLabels = 0;
    const thanPalaces = [];
    chart.palaces.forEach((palace, index) => {
        const at = `$.palaces[${index}]`;
        const branch = Number(palace?.branchId);
        if (!Number.isInteger(branch) || branch < 1 || branch > 12 || palace.id !== String(branch)
            || normalizeChi(palace.branchName) !== normalizeChi(DIA_CHI[branch]) || branches.has(branch) || !Array.isArray(palace.stars)) {
            bad(at); return;
        }
        branches.add(branch);
        if (palace.functionId != null) {
            // Uniqueness alone allows an impossible permutation of the twelve function palaces.
            // The canonical caster labels them in order from Mệnh; a missing synthetic role can
            // stay unknown, but a present role at the wrong branch is a contradictory fact.
            const offset = ((branch - menh) % 12 + 12) % 12;
            if (functions.has(palace.functionId) || palace.functionId !== PALACE_FUNCTION_ORDER[offset]) {
                bad(`${at}.functionId`);
            }
            functions.add(palace.functionId);
        }
        if (palace.functionId === 'menh' && (branch !== menh || ++menhLabels > 1)) bad(`${at}.functionId`);
        if (palace.isThan === true) thanPalaces.push({ at, palace });
        else if (palace.isThan !== undefined && typeof palace.isThan !== 'boolean') bad(`${at}.isThan`);
        palace.stars.forEach((star, i) => {
            if (!star || String(star.palaceId) !== palace.id) { bad(`${at}.stars[${i}]`); return; }
            if (!star.starId) return;
            if (stars.has(star.starId)) bad(`${at}.stars[${i}]`);
            stars.set(star.starId, star);
        });
    });
    if (menhLabels !== 1) bad('$.palaces.menh');
    if (thanPalaces.length > 1) thanPalaces.slice(1).forEach(({ at }) => bad(`${at}.isThan`));
    if (chart.thanPalaceId != null) {
        const thanId = Number(chart.thanPalaceId);
        if (!Number.isInteger(thanId) || thanId < 1 || thanId > 12 || String(chart.thanPalaceId) !== String(thanId)
            || thanPalaces.length !== 1 || thanPalaces[0].palace.id !== String(thanId)) {
            bad('$.thanPalaceId');
        }
    }
    if (Object.keys(chart.byStarId).length !== stars.size) bad('$.byStarId');
    for (const [id, star] of stars) {
        const hits = chart.byStarId[id];
        const hit = Array.isArray(hits) && hits.length === 1 ? hits[0] : null;
        if (!hit || hit.instanceId !== star.instanceId || String(hit.palaceId) !== star.palaceId
            || hit.brightness !== star.brightness || hit.list !== star.list) bad(`$.byStarId.${id}`);
    }
    return errors;
}

function clone(chart) {
    try { return structuredClone(chart); } catch { return null; }
}

export function prepareFormationChart({ chart, provenance } = {}) {
    const key = Object.freeze({ kind: 'formation-chart-v3' });
    const fail = errors => { records.set(key, Object.freeze({ valid: false, errors: Object.freeze(errors), chart: null, provenance: null, known: () => false })); return Object.freeze({ valid: false, errors: Object.freeze(errors), handle: key }); };
    const kind = provenance?.kind;
    if (kind !== 'ENGINE_CAST' && kind !== 'SYNTHETIC_PARTIAL') return fail([fault('$.provenance', 'UNPREPARED_CHART')]);
    if (kind === 'SYNTHETIC_PARTIAL' && !(Array.isArray(provenance.castStarIds) && provenance.castStarIds.every(id => typeof id === 'string'))) {
        return fail([fault('$.provenance.castStarIds', 'UNPREPARED_CHART')]);
    }
    let conflicts;
    try { conflicts = factConflicts(chart); } catch { conflicts = [fault('$', 'FACT_CONFLICT')]; }
    if (conflicts.length) return fail(conflicts);
    const copy = clone(chart);
    if (!copy) return fail([fault('$', 'FACT_CONFLICT')]);
    if (kind === 'ENGINE_CAST') {
        const incomplete = [];
        if ((copy.unknownStars?.length ?? 0) > 0) incomplete.push(fault('$.unknownStars', 'INCOMPLETE_ENGINE_CAST'));
        mainStarIds.filter(id => !copy.byStarId[id]).forEach(id => incomplete.push(fault(`$.byStarId.${id}`, 'INCOMPLETE_ENGINE_CAST')));
        copy.palaces.forEach((palace, index) => { if (palace.functionId == null) incomplete.push(fault(`$.palaces[${index}].functionId`, 'INCOMPLETE_ENGINE_CAST')); });
        if (copy.palaces.filter(p => p?.isThan === true).length !== 1) incomplete.push(fault('$.palaces.than', 'INCOMPLETE_ENGINE_CAST'));
        if (incomplete.length) return fail(incomplete);
    }
    const cast = new Set(kind === 'SYNTHETIC_PARTIAL' ? provenance.castStarIds : []);
    // An engine-cast star that is missing is a placement fact only when known; a complete engine cast knows every star it placed.
    const known = kind === 'ENGINE_CAST'
        ? id => Boolean(copy.byStarId[id])
        : id => Boolean(copy.byStarId[id]) || cast.has(id);
    // Tuần/Triệt flags are placement facts only for a complete engine cast or a synthetic chart that declares them cast.
    const markersKnown = kind === 'ENGINE_CAST' || provenance.markersCast === true;
    const frozen = freeze(copy);
    const frozenProvenance = freeze(structuredClone(provenance));
    records.set(key, Object.freeze({ valid: true, errors: Object.freeze([]), chart: frozen, provenance: frozenProvenance, known, markersKnown }));
    return Object.freeze({ valid: true, errors: Object.freeze([]), handle: key });
}

export function inspectFormationChart(handle) {
    const record = handle && typeof handle === 'object' ? records.get(handle) : null;
    return record?.valid ? Object.freeze({ chart: record.chart, provenance: record.provenance }) : null;
}

/** Internal state for evaluate.js and leaves.js: {valid, errors, chart, provenance, known} or null if the handle is not ours. */
export function formationChartRecord(handle) {
    return handle && typeof handle === 'object' ? records.get(handle) ?? null : null;
}
