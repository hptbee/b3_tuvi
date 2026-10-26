import { V3_PREVIEW_HOST_IDS } from './v3PreviewHostIds.js';
import { PALACE_LABELS } from '../components/structuredAnalysisContract.js';
import { CONTEXT_STAR_NAMES } from './publicStarIdentities.js';

/**
 * Provisional internal presentation DTO, not the evaluator's production contract.
 * selection: {chartId, starId, palaceId}, all opaque nonempty strings identifying
 * the committed chart and selected star/function palace. Never match by prose.
 * Envelope: {schemaVersion:'v3-preview/1', selection, state, units}.
 * Unit: {id,status,text,polarity,conditions,exclusions,conventions,cautions,
 *        sources,reasons,relatedUnitIds,relationLabel?}. Text arrays retain complete clauses.
 * Source: {id,label,citation,locator?,evidence?:string[]} (no implied approval).
 * This adapter performs validation only; it never evaluates a domain predicate.
 */
const STATUSES = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'CONTESTED', 'UNRESOLVED', 'NOT_EVALUABLE', 'DOES_NOT_APPLY', 'EXCLUDED']);
const POLARITIES = new Set(['favourable', 'unfavourable', 'mixed', 'neutral']);
const STATES = new Set(['ready', 'unavailable', 'evaluation_failure', 'withheld']);
// Per-selection render budget. Oversized content is rejected, never truncated.
export const V3_PREVIEW_LIMITS = Object.freeze({
  responseBytes: 256 * 1024, units: 64, text: 8000, clause: 2000,
  items: 24, sources: 8, id: 128, nodes: 10000, depth: 12
});
const encoder = new TextEncoder();
// Bound the entire parsed JSON envelope, including ignored fields, before copying
// or traversing units. Incremental accounting avoids serializing a huge response.
function withinResponseBudget(response) {
  let bytes = 0;
  let nodes = 0;
  function visit(value, depth) {
    if (++nodes > V3_PREVIEW_LIMITS.nodes || depth > V3_PREVIEW_LIMITS.depth) return false;
    if (typeof value === 'string') {
      if (value.length > V3_PREVIEW_LIMITS.responseBytes) return false;
      bytes += encoder.encode(JSON.stringify(value)).length;
    } else if (value === null || typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value))) {
      bytes += String(value).length;
    } else if (value && typeof value === 'object') {
      bytes += 2;
      for (const key in value) {
        if (!Object.hasOwn(value, key)) continue;
        // Two bytes conservatively cover separators, including the final item.
        bytes += 2;
        if (!Array.isArray(value) && !visit(key, depth + 1)) return false;
        if (!visit(value[key], depth + 1)) return false;
      }
    } else return false;
    return bytes <= V3_PREVIEW_LIMITS.responseBytes;
  }
  return visit(response, 0);
}
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = value => typeof value === 'string' && value.trim().length > 0 && value.length <= V3_PREVIEW_LIMITS.clause;
const texts = value => Array.isArray(value) && value.length <= V3_PREVIEW_LIMITS.items && value.every(text);
const id = value => text(value) && value.length <= V3_PREVIEW_LIMITS.id;
const MAIN_STARS = V3_PREVIEW_HOST_IDS;
const selectionValid = value => object(value) && ['chartId', 'starId', 'palaceId'].every(key => id(value[key]))
  && MAIN_STARS.has(value.starId) && Object.hasOwn(PALACE_LABELS, value.palaceId);
const sameSelection = (a, b) => ['chartId', 'starId', 'palaceId'].every(key => a[key] === b[key]);
const sourceValid = value => object(value) && id(value.id) && text(value.label) && text(value.citation)
  && (value.locator === undefined || text(value.locator)) && (value.evidence === undefined || texts(value.evidence));
const unitValid = value => object(value) && id(value.id) && STATUSES.has(value.status)
  && typeof value.text === 'string' && value.text.trim().length > 0 && value.text.length <= V3_PREVIEW_LIMITS.text && POLARITIES.has(value.polarity)
  && ['conditions', 'exclusions', 'conventions', 'cautions', 'reasons', 'relatedUnitIds'].every(key => texts(value[key]))
  && value.relatedUnitIds.every(id) && new Set(value.relatedUnitIds).size === value.relatedUnitIds.length
  && (value.relatedUnitIds.length ? text(value.relationLabel) : value.relationLabel === undefined || text(value.relationLabel))
  && Array.isArray(value.sources) && value.sources.length <= V3_PREVIEW_LIMITS.sources && value.sources.every(sourceValid)
  && new Set(value.sources.map(source => source.id)).size === value.sources.length
  && (!['UNRESOLVED', 'NOT_EVALUABLE', 'DOES_NOT_APPLY', 'EXCLUDED'].includes(value.status) || value.reasons.length > 0)
  && (value.status !== 'APPLIES_UNDER_CONVENTION' || value.conventions.length > 0);

// Copy only documented fields: ignored extra fields can never become renderable
// prose, HTML, source links, or accidental research data in the presentation model.
const copyUnit = unit => ({
  id: unit.id, status: unit.status, text: unit.text, polarity: unit.polarity,
  ...(unit.relationLabel !== undefined ? { relationLabel: unit.relationLabel } : {}),
  ...Object.fromEntries(['conditions', 'exclusions', 'conventions', 'cautions', 'reasons', 'relatedUnitIds'].map(key => [key, [...unit[key]]])),
  sources: unit.sources.map(source => ({ id: source.id, label: source.label, citation: source.citation,
    ...(source.locator !== undefined ? { locator: source.locator } : {}),
    ...(source.evidence !== undefined ? { evidence: [...source.evidence] } : {}) }))
});

export function adaptV3Preview(response, selection) {
  const invalid = () => ({ state: 'invalid_response', units: [] });
  if (!withinResponseBudget(response) || !selectionValid(selection) || !object(response) || response.schemaVersion !== 'v3-preview/1'
    || !selectionValid(response.selection) || !sameSelection(response.selection, selection)
    || !STATES.has(response.state) || !Array.isArray(response.units) || response.units.length > V3_PREVIEW_LIMITS.units) return invalid();
  const selected = { chartId: selection.chartId, starId: selection.starId, palaceId: selection.palaceId };
  if (response.state !== 'ready') return response.units.length ? invalid() : { state: response.state, selection: selected, units: [] };
  if (!response.units.every(unitValid)) return invalid();
  const units = new Map(response.units.map(unit => [unit.id, unit]));
  if (units.size !== response.units.length) return invalid();
  for (const unit of units.values()) {
    if (unit.relatedUnitIds.some(ref => ref === unit.id || !units.has(ref))) return invalid();
    if (unit.status === 'CONTESTED' && !unit.relatedUnitIds.some(ref => (units.get(ref).status === 'CONTESTED' || units.get(ref).status === 'UNRESOLVED'
        || units.get(ref).status === 'NOT_EVALUABLE' && units.get(ref).reasons.includes('MISSING_ENCODING_OR_BATCH_MEMBER'))
      && units.get(ref).relatedUnitIds.includes(unit.id))) return invalid();
  }
  const state = !units.size ? 'empty' : [...units.values()].every(unit => unit.status === 'UNRESOLVED') ? 'unresolved' : [...units.values()].every(unit => unit.status === 'NOT_EVALUABLE') ? 'not_evaluable' : 'ready';
  return { state, selection: selected, units: response.units.map(copyUnit) };
}
