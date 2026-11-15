// Private local-preview client for the M6 released synthesis and the M7 temporal evaluation. Only the internal
// inspector graph imports this file; production builds exclude it (scripts/v3-preview-security.mjs).
// No credentials, caching, logging or persistence: birth input stays in the committed chart memory only.
import { useEffect, useState } from 'react';
import { snapshotPreviewData, exactPreviewKeys as exact } from '../tuvi/v3PreviewData.js';
import { createPreviewRequest } from './localProvider.js';

export const RELEASED_SYNTHESIS_PREVIEW_VERSION = 'v3-released-synthesis-preview/1';
export const RELEASED_SYNTHESIS_SCHEMA = 'b3.private-released-synthesis/1';
export const TEMPORAL_EVALUATION_PREVIEW_VERSION = 'v3-temporal-evaluation-preview/1';
export const TEMPORAL_EVALUATION_SCHEMA = 'b3.temporal-evaluation/1';
export const TEMPORAL_EVALUATION_REQUEST_VERSION = 'b3.temporal-evaluation-request/1';
/** Worker request budget is 5 s; transport proxy 6 s; keep a little above both. */
export const PRIVATE_PREVIEW_TIMEOUT_MS = 8000;
const LIMIT = 256 * 1024;
const canonical = x => x && typeof x === 'object' ? Array.isArray(x) ? x.map(canonical) : Object.fromEntries(Object.keys(x).sort().map(k => [k, canonical(x[k])])) : x;
const id = v => typeof v === 'string' && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(v);
const integer = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const GROUPS = ['majorStarHosted', 'supporting', 'countervailing', 'conditional', 'unresolved', 'periodDependent'];
const POLARITIES = ['favourable', 'unfavourable', 'mixed', 'neutral'];

/** Error codes the loopback transport returns as JSON bodies; anything else maps to EVALUATION_FAILED. */
const KNOWN_ERRORS = new Set(['RELEASED_SYNTHESIS_WARMING', 'RELEASED_SYNTHESIS_UNAVAILABLE', 'RELEASED_SYNTHESIS_TIMEOUT', 'LOCAL_PREVIEW_UNAVAILABLE']);
export class PrivatePreviewError extends Error {
  constructor(code) { super(code); this.code = code; }
}
async function readBounded(response) {
  const reader = response.body.getReader(), parts = [];
  let bytes = 0;
  while (true) {
    const { done, value } = await reader.read(); if (done) break;
    bytes += value.byteLength; if (bytes > LIMIT) { await reader.cancel(); throw new PrivatePreviewError('RESPONSE_LIMIT'); }
    parts.push(value);
  }
  return new Blob(parts).text();
}
/** POSTs to the same-origin loopback preview path; the bearer stays in the Vite server closure. */
export async function fetchPrivatePreview({ selection, committed, signal }) {
  const request = await createPreviewRequest({ selection, committed });
  if (signal?.aborted) throw new PrivatePreviewError('CANCELLED');
  const response = await fetch('/__internal/v3-preview', { method: 'POST', headers: { 'content-type': 'application/json', 'x-b3-v3-preview': '1' },
    credentials: 'same-origin', cache: 'no-store', body: JSON.stringify(request), signal });
  if (!response.headers.get('content-type')?.startsWith('application/json')) throw new PrivatePreviewError(response.status === 503 ? 'LOCAL_PREVIEW_UNAVAILABLE' : 'EVALUATION_FAILED');
  let body;
  try { body = JSON.parse(await readBounded(response)); } catch (error) { throw error instanceof PrivatePreviewError ? error : new PrivatePreviewError('EVALUATION_FAILED'); }
  // The transport uses LOCAL_PREVIEW_UNAVAILABLE as its default body for every refusal; only a 503 means busy/not ready.
  if (!response.ok) throw new PrivatePreviewError(KNOWN_ERRORS.has(body?.error) && (body.error !== 'LOCAL_PREVIEW_UNAVAILABLE' || response.status === 503) ? body.error : 'EVALUATION_FAILED');
  return body;
}

// ---------------------------------------------------------------------------------------------------------------
// M6 released synthesis. The adapter checks the private contract holds; it never renders a WITHHELD record, because
// the synthesis is built only from records the release runtime is authorized to serve, and every evidence item must be
// a served RELEASED_UNIT with APPLIES applicability.
// ---------------------------------------------------------------------------------------------------------------
export function releasedSynthesisSelection(chartId) {
  return id(chartId) ? { kind: 'released-synthesis', chartId } : null;
}
// Group names are structural roles (#605 review: `majorStarHosted`, never presented as a ranking or "dominant").
const groupsOf = groups => groups && typeof groups === 'object' && !Array.isArray(groups) ? groups : null;
function validEvidence(e, functionId) {
  return e && e.kind === 'RELEASED_UNIT' && typeof e.evidenceId === 'string' && e.evidenceId === `unit:${e.unitId}` && typeof e.unitId === 'string'
    && typeof e.contentDigest === 'string' && e.palaceId === functionId && typeof e.starId === 'string' && e.applicability === 'APPLIES'
    && (POLARITIES.includes(e.sourcePolarity) || e.sourcePolarity === 'UNKNOWN')
    && e.content && typeof e.content === 'object' && e.content.applicability === 'APPLIES' && e.content.starId === e.starId
    && Array.isArray(e.content.paragraphs) && e.content.paragraphs.length > 0 && e.content.paragraphs.every(p => typeof p === 'string');
}
// Scoped brightness authority (one chính tinh in one function palace). Mệnh is decided only by MDC-D1-D6/1 (D-1); every other
// function palace only by MDC-P2BR/1#P2-BR; Thái Dương day/night outside Mệnh only by MDC-P2BR/1#P2-BR-DN at Nô Bộc and Tài Bạch.
// A star-level outcome is never MATCH/NO_MATCH: an active authority only means unit leaves MAY be decided (PER_UNIT_LEAF).
export const BRIGHTNESS_LEAF_OUTCOMES = Object.freeze(['UNRESOLVED', 'PER_UNIT_LEAF']);
export const BRIGHTNESS_DECISION_STATUSES = Object.freeze(['ACTIVE', 'INACTIVE', 'UNKNOWN_NO_CAPABILITY', 'NOT_IN_SCOPE']);
const P2BR_DN_PALACES = Object.freeze(['no_boc', 'tai_bach']);
const AUTHORITY_SCOPE = Object.freeze({
  MENH_D1: { menh: true, keys: ['MDC-D1-D6/1#D1'] },
  MENH_D1_DN: { menh: true, keys: ['MDC-D1-D6/1#D1', 'MDC-D1-D6/1#DN-COMBINED'] },
  PALACE_P2BR: { menh: false, keys: ['MDC-P2BR/1#P2-BR'] },
  PALACE_P2BR_DN: { menh: false, keys: ['MDC-P2BR/1#P2-BR', 'MDC-P2BR/1#P2-BR-DN'] },
  NONE: { menh: false, keys: [] },
});
export function validBrightnessAuthority(star, functionId) {
  if (star?.category !== 'chinh_tinh') return star?.brightnessAuthority === undefined || star.brightnessAuthority === null;
  const a = star.brightnessAuthority, scope = a && AUTHORITY_SCOPE[a.authority];
  if (!scope || !Array.isArray(a.decisions) || !BRIGHTNESS_DECISION_STATUSES.includes(a.decisionStatus) || !BRIGHTNESS_LEAF_OUTCOMES.includes(a.leafOutcome)) return false;
  const menh = functionId === 'menh', dn = star.starId === 'thai_duong';
  if (scope.menh !== menh || (a.authority === 'NONE' && (menh || !dn || P2BR_DN_PALACES.includes(functionId)))) return false;
  if (a.decisions.length !== scope.keys.length || !scope.keys.every(k => a.decisions.includes(k))) return false;
  if (dn !== ['MENH_D1_DN', 'PALACE_P2BR_DN', 'NONE'].includes(a.authority)) return false;
  if (a.authority === 'PALACE_P2BR_DN' && !P2BR_DN_PALACES.includes(functionId)) return false;
  // Never attribute a Mệnh decision to MDC-P2BR/1, and never a non-Mệnh one to D-1.
  if (a.decisions.some(k => (menh ? k.startsWith('MDC-P2BR/') : k.startsWith('MDC-D1-D6/')))) return false;
  if ((a.leafOutcome === 'PER_UNIT_LEAF') !== (a.decisionStatus === 'ACTIVE')) return false;
  return star.brightnessInterpretation === (a.leafOutcome === 'PER_UNIT_LEAF' ? 'ONLY_VIA_RELEASED_UNITS' : 'UNRESOLVED') && star.hosted === true;
}

export async function adaptReleasedSynthesisPreview(raw, selection, committed) {
  const invalid = { state: 'invalid_response' };
  try {
    const wire = snapshotPreviewData(raw);
    if (!exact(wire, ['schemaVersion', 'selection', 'state', 'natal', 'synthesis']) || wire.schemaVersion !== RELEASED_SYNTHESIS_PREVIEW_VERSION || wire.state !== 'ready'
      || !exact(wire.selection, ['kind', 'chartId']) || wire.selection.kind !== 'released-synthesis' || wire.selection.chartId !== selection?.chartId) return invalid;
    // Bind the response to the chart this browser committed (same digest the request carried), like the temporal adapter.
    const expected = await createPreviewRequest({ selection, committed });
    if (!exact(wire.natal, ['chartId', 'revision']) || wire.natal.revision !== expected.chartDigest || wire.natal.chartId !== `natal:${expected.chartDigest}`) return invalid;
    const s = wire.synthesis;
    // The synthesis DTO itself is never published (D4 hold); a value other than WITHHELD is a contract break.
    if (!s || s.schema !== RELEASED_SYNTHESIS_SCHEMA || s.audience !== 'PRIVATE_INTERNAL' || s.publication !== 'WITHHELD') return invalid;
    if (s.ok !== true) return typeof s.code === 'string' ? { state: 'refused', code: s.code } : invalid;
    if (s.schoolId !== expected.profile.schoolId || !Array.isArray(s.palaces) || s.palaces.length !== 12 || !s.wholeChart || s.wholeChart.method !== 'NONE' || s.wholeChart.interpretation !== null
      || s.wholeChart.publication !== 'WITHHELD' || typeof s.synthesisDigest !== 'string') return invalid;
    const palaces = [];
    for (const p of s.palaces) {
      const groups = groupsOf(p.groups);
      if (typeof p.functionId !== 'string' || p.method !== 'NONE' || p.interpretation !== null || p.publication !== 'WITHHELD' || !groups || !Array.isArray(p.evidence) || !Array.isArray(p.gaps)
        || !Array.isArray(p.generalKnowledgeRefs) || !p.structure || !GROUPS.every(g => Array.isArray(groups[g]))) return invalid;
      if (!p.evidence.every(e => validEvidence(e, p.functionId))) return invalid;
      if (!Array.isArray(p.structure.stars) || !p.structure.stars.every(st => validBrightnessAuthority(st, p.functionId))) return invalid;
      // General knowledge is a reference only and never a contextual reading (OD-UX-01, policy §7).
      if (!p.generalKnowledgeRefs.every(r => r?.scope === 'general' && r.contextual === false && r.presentation === 'COLLAPSED_OPTIONAL')) return invalid;
      palaces.push({ ...p, groups });
    }
    return { state: 'ready', selection: wire.selection, synthesis: { ...s, palaces } };
  } catch { return invalid; }
}

// ---------------------------------------------------------------------------------------------------------------
// M7 temporal evaluation. The caller picks the viewing date; no date is chosen for them. Conventions are explicit.
// ---------------------------------------------------------------------------------------------------------------
export const AGE_CONVENTIONS = Object.freeze([
  { id: 'lunar_year_difference_plus_one', label: 'Tuổi mụ tính theo hiệu năm âm lịch cộng một (quy ước tạm, cần xác nhận)' },
  { id: 'caller_supplied_nominal_age', label: 'Tự nhập tuổi mụ' },
]);
export function makeTemporalEvaluationRequest(date, ageConvention, age) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date ?? '');
  if (!match || !AGE_CONVENTIONS.some(c => c.id === ageConvention)) return null;
  const view = { date: { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) }, timezone: 'Asia/Ho_Chi_Minh' };
  if (!integer(view.date.year, 1960, 2199) || !integer(view.date.month, 1, 12) || !integer(view.date.day, 1, 31)) return null;
  const request = { schemaVersion: TEMPORAL_EVALUATION_REQUEST_VERSION, view, conventions: { yearBoundary: 'lunar_new_year', ageConvention } };
  if (ageConvention === 'caller_supplied_nominal_age') {
    if (!/^\d{1,3}$/.test(age ?? '') || !integer(Number(age), 1, 125)) return null;
    request.nominalAge = Number(age);
  }
  return request;
}
export function temporalEvaluationSelection(chartId, evaluation) {
  return id(chartId) && evaluation ? { kind: 'temporal-evaluation', chartId, requestId: crypto.randomUUID(), evaluation } : null;
}
/**
 * Conventions the frontend accepts as owner-adopted (OD-CAL-01). A new adoption needs a reviewed code change here too,
 * so a server value alone can never make a temporal item RESOLVED in this view.
 */
export const OWNER_ADOPTED_TEMPORAL_CONVENTIONS = Object.freeze(['CALENDAR_B3_VIETNAMESE_UTC7_V1', 'TIMEZONE_ASIA_HO_CHI_MINH']);
const resolvedValue = v => typeof v === 'string' && /^RESOLVED/.test(v);
/**
 * Fail closed: true when any RESOLVED* value lacks an OWNER_ADOPTED convention (#608 review contract). Covers layers,
 * candidates' register entries, transformations, annual stars, overlay pointers and signals (with their provenance).
 */
export function temporalAdoptionViolation(e) {
  const register = new Map(e.conventions.map(c => [c.id, c.adoption]));
  if ([...register].some(([cid, adoption]) => adoption === 'OWNER_ADOPTED' && !OWNER_ADOPTED_TEMPORAL_CONVENTIONS.includes(cid))) return true;
  const adopted = (conventionId, profileAdoption) => profileAdoption === 'OWNER_ADOPTED' && register.get(conventionId) === 'OWNER_ADOPTED';
  for (const layer of e.layers) {
    if (!Array.isArray(layer.candidates)) return true;
    for (const c of layer.candidates) if (c.profileAdoption !== (register.get(c.conventionId) ?? 'NOT_ADOPTED')) return true;
    if (resolvedValue(layer.resolution) && !layer.candidates.some(c => adopted(c.conventionId, c.profileAdoption) && c.physicalBranch?.index === layer.resolvedBranch)) return true;
  }
  for (const t of [...e.transformations, ...e.annualStars]) if (resolvedValue(t.resolution) && !adopted(t.conventionId, t.profileAdoption)) return true;
  const pointers = e.overlays.flatMap(o => Array.isArray(o.pointers) ? o.pointers.map(p => ({ ...p, branchIndex: o.branchIndex })) : [null]);
  for (const p of pointers) if (!p || !['RESOLVED', 'UNRESOLVED'].includes(p.resolution) || (p.resolution === 'RESOLVED' && p.profileAdoption !== 'OWNER_ADOPTED')) return true;
  for (const sig of e.signals) {
    if (sig.resolution === undefined) continue; // signals without a resolution field carry no positional claim
    if (!['RESOLVED', 'UNRESOLVED'].includes(sig.resolution)) return true;
    if (sig.resolution !== 'RESOLVED') continue;
    if (Array.isArray(sig.provenance)) {
      if (!sig.provenance.length || !sig.provenance.every(x => x.resolution === 'RESOLVED' && Array.isArray(x.profileAdoption) && x.profileAdoption.length
        && x.profileAdoption.every(a => a === 'OWNER_ADOPTED'))) return true;
    } else if (sig.kind === 'MUTAGEN_STACKING') {
      const own = pointers.filter(p => p.branchIndex === sig.branchIndex && p.source === 'DAI_VAN_TU_HOA');
      if (!own.length || !own.every(p => p.resolution === 'RESOLVED' && p.profileAdoption === 'OWNER_ADOPTED')) return true;
    } else return true;
  }
  return false;
}
export async function adaptTemporalEvaluationPreview(raw, selection, committed) {
  const invalid = { state: 'invalid_response' };
  try {
    const wire = snapshotPreviewData(raw);
    if (new TextEncoder().encode(JSON.stringify(wire)).length > 64 * 1024 || !exact(wire, ['schemaVersion', 'selection', 'state', 'evaluation'])
      || wire.schemaVersion !== TEMPORAL_EVALUATION_PREVIEW_VERSION || wire.state !== 'ready'
      || JSON.stringify(canonical(wire.selection)) !== JSON.stringify(canonical(selection))) return invalid;
    const e = wire.evaluation, expected = await createPreviewRequest({ selection, committed });
    if (!e || e.schemaVersion !== TEMPORAL_EVALUATION_SCHEMA || e.natal?.revision !== expected.chartDigest || e.natal?.chartId !== `natal:${expected.chartDigest}`
      || e.interpretation !== null || e.interpretationStatus !== 'UNAVAILABLE' || e.publicRelease !== 'WITHHELD' || e.method !== 'NONE'
      || e.polarityNetting !== 'NOT_PERFORMED' || e.scoring !== 'NONE' || !Array.isArray(e.prose?.items) || e.prose.items.length !== 0
      || !['layers', 'transformations', 'annualStars', 'overlays', 'signals', 'conventions'].every(k => Array.isArray(e[k]))
      || typeof e.evaluationId !== 'string' || !e.evaluationId.startsWith('temporal-evaluation:') || temporalAdoptionViolation(e)) return invalid;
    return { state: 'ready', selection: wire.selection, evaluation: e };
  } catch { return invalid; }
}

/**
 * On-demand request hook. `selection` null means idle. Every new selection (or a changed committed chart) discards the
 * previous result at once; results live in component memory only.
 */
export function usePrivatePreviewRequest(selection, committed, provider, adapt, attempt = 0) {
  const [snapshot, setSnapshot] = useState(null);
  const selectionKey = selection ? JSON.stringify(selection) : null;
  // `attempt` lets the user retry the same selection (for example after the synthesis worker finished warming).
  const key = selectionKey ? `${attempt}|${selectionKey}` : null;
  const chart = committed?.chart, input = committed?.input;
  useEffect(() => {
    if (!key || typeof provider !== 'function') return undefined;
    const selected = JSON.parse(selectionKey), controller = new AbortController();
    let active = true;
    const publish = value => { if (active) setSnapshot({ key, chart, input, provider, value }); };
    const timer = setTimeout(() => { publish({ state: 'error', code: 'CLIENT_TIMEOUT' }); active = false; controller.abort(); }, PRIVATE_PREVIEW_TIMEOUT_MS);
    Promise.resolve().then(() => provider({ selection: selected, committed: { chart, input }, signal: controller.signal }))
      .then(raw => adapt(raw, selected, { chart, input }))
      .then(model => publish(model.state === 'invalid_response' ? { state: 'error', code: 'INVALID_RESPONSE' } : model))
      .catch(error => publish({ state: 'error', code: error?.code ?? 'EVALUATION_FAILED' }))
      .finally(() => clearTimeout(timer));
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  }, [key, selectionKey, chart, input, provider, adapt]);
  if (!key || typeof provider !== 'function') return undefined;
  return snapshot?.key === key && snapshot.chart === chart && snapshot.input === input && snapshot.provider === provider ? snapshot.value : { state: 'loading' };
}

/** Natural-language status for transport and client error codes. */
export const PREVIEW_ERROR_TEXT = Object.freeze({
  RELEASED_SYNTHESIS_WARMING: 'Bộ tổng hợp nội bộ đang khởi động (nạp bộ luận giải đã phát hành mất khoảng nửa phút). Vui lòng thử lại sau ít phút.',
  RELEASED_SYNTHESIS_UNAVAILABLE: 'Bộ tổng hợp nội bộ không khởi động được hoặc đã dừng. Cần khởi động lại quy trình xem trước nội bộ.',
  RELEASED_SYNTHESIS_TIMEOUT: 'Tổng hợp vượt quá thời gian cho phép (5 giây) nên đã dừng. Bộ tổng hợp tự khởi động lại tối đa một lần; nếu vẫn không dùng được, cần khởi động lại quy trình xem trước nội bộ.',
  LOCAL_PREVIEW_UNAVAILABLE: 'Bộ đánh giá nội bộ đang bận với yêu cầu khác hoặc chưa sẵn sàng. Vui lòng thử lại.',
  CLIENT_TIMEOUT: 'Không nhận được phản hồi trong thời gian cho phép. Vui lòng thử lại.',
  INVALID_RESPONSE: 'Phản hồi không đúng hợp đồng dữ liệu nội bộ nên không được hiển thị.',
  RESPONSE_LIMIT: 'Phản hồi vượt giới hạn kích thước nên không được hiển thị.',
  EVALUATION_FAILED: 'Bộ đánh giá nội bộ từ chối yêu cầu. Không có kết quả thay thế.',
});
