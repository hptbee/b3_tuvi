// Maps the public /api/combinations/match response into formation view models.
// Backend prose (description, formula_text, summary, disclaimer) is a withheld
// placeholder and is intentionally not carried into the view model.

export const FORMATION_TYPES = ['cat_cach', 'dac_biet_cach', 'hung_bai_cach'];

// Structural grade states, not fortune judgements.
export const GRADE_LABELS = {
  met: 'Đạt điều kiện phân hạng',
  not_met: 'Chưa đạt điều kiện phân hạng',
  not_applicable: 'Không áp dụng phân hạng',
  not_certified: 'Phân hạng chưa được kiểm chứng',
};
const GRADE_FALLBACK = 'Chưa có thông tin phân hạng';

export const CERTAINTY_LABELS = {
  rule_match_only: 'Chỉ khớp điều kiện sao đã khai báo',
  unverified: 'Chưa xác thực — không phải kết luận về cuộc đời',
};

const text = value => (typeof value === 'string' && value.trim() ? value : null);
const palaceNumber = value => (Number.isInteger(value) && value >= 1 && value <= 12 ? value : null);
const palaceList = values => (Array.isArray(values)
  ? [...new Set(values.map(palaceNumber).filter(Boolean))].sort((a, b) => a - b)
  : []);

export class FormationResponseError extends Error {
  constructor() { super('Invalid combination response'); }
}

function mapPlacement(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const star = text(raw.star);
  if (!star) return null;
  return { starId: text(raw.starId), star, palaces: palaceList(raw.palaces) };
}

function mapFormation(raw) {
  const placements = Array.isArray(raw.placements) ? raw.placements.map(mapPlacement).filter(Boolean) : [];
  const anchorPalaceId = palaceNumber(raw.evidence?.palaceId);
  const verificationStatus = text(raw.verification_status);
  return {
    name: raw.name.trim(),
    type: raw.type,
    catalogId: text(raw.catalogId),
    sourceProfile: text(raw.sourceProfile),
    formulaVersion: text(raw.formulaVersion),
    gradeStatus: text(raw.gradeStatus),
    certainty: text(raw.certainty) ?? (verificationStatus === 'matching_ok' ? 'rule_match_only' : null),
    verificationStatus,
    anchorPalaceId,
    placements,
    palaceIds: palaceList([anchorPalaceId, ...placements.flatMap(p => p.palaces)]),
  };
}

// Throws FormationResponseError when the body cannot be trusted; the panel shows its retry state.
// Items of an unknown type are dropped; a non-empty list with nothing usable is treated as malformed.
export function mapFormations(body) {
  const list = body?.combinations;
  if (!Array.isArray(list)) throw new FormationResponseError();
  const seen = new Map();
  const formations = [];
  for (const raw of list) {
    if (!raw || typeof raw !== 'object' || !text(raw.name)) throw new FormationResponseError();
    if (typeof raw.type !== 'string' || !FORMATION_TYPES.includes(raw.type)) continue;
    const formation = mapFormation(raw);
    const base = formation.catalogId ?? `${formation.type}:${formation.name}`;
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    formations.push({ id: count ? `${base}~${count}` : base, ...formation });
  }
  if (list.length > 0 && formations.length === 0) throw new FormationResponseError();
  return formations;
}

export const gradeLabel = status => (Object.hasOwn(GRADE_LABELS, status ?? '') ? GRADE_LABELS[status] : GRADE_FALLBACK);
export const certaintyLabel = certainty => (certainty === 'rule_match_only' ? CERTAINTY_LABELS.rule_match_only : CERTAINTY_LABELS.unverified);

// A star must participate at this physical palace. An anchor alone is not proof
// that every selected star in that palace participates in the formation.
export function formationMatchesSelection(formation, selection) {
  const palaceId = palaceNumber(selection?.palaceId);
  if (!palaceId) return false;
  if (!selection.star) return Array.isArray(formation?.palaceIds) && formation.palaceIds.includes(palaceId);
  const selectedId = text(selection.star.starId);
  const selectedName = text(selection.star.name);
  return Array.isArray(formation?.placements) && formation.placements.some(placement => {
    if (!Array.isArray(placement?.palaces) || !placement.palaces.includes(palaceId)) return false;
    const placementId = text(placement.starId);
    return selectedId && placementId ? selectedId === placementId
      : Boolean(selectedName && selectedName === text(placement.star));
  });
}

// Palace name/branch for a chart position from tuviInfo.boxes, falling back to normalizedChart.
export function palaceInfo(chartData, id) {
  const box = chartData?.tuviInfo?.boxes?.[id];
  const normalized = chartData?.normalizedChart?.palaces?.find?.(p => String(p?.id) === String(id));
  return {
    name: text(box?.cungName) ?? text(normalized?.functionLabel),
    branch: text(box?.chiName) ?? text(box?.chi) ?? text(normalized?.branchName),
  };
}

export function palaceText(chartData, id, { withBranch = true } = {}) {
  const { name, branch } = palaceInfo(chartData, id);
  if (!name) return `vị trí ${id}`;
  return withBranch && branch ? `${name} (${branch})` : name;
}

// "cung MỆNH (Dần)" or "vị trí 3" when the chart has no palace name for that position.
export function palacePhrase(chartData, id) {
  return palaceInfo(chartData, id).name ? `cung ${palaceText(chartData, id)}` : `vị trí ${id}`;
}
