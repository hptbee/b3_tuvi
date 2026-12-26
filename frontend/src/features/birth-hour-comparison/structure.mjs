const functions = [
  ['menh', 'Mệnh'], ['phu_mau', 'Phụ Mẫu'], ['phuc_duc', 'Phúc Đức'],
  ['dien_trach', 'Điền Trạch'], ['quan_loc', 'Quan Lộc'], ['no_boc', 'Nô Bộc'],
  ['thien_di', 'Thiên Di'], ['tat_ach', 'Tật Ách'], ['tai_bach', 'Tài Bạch'],
  ['tu_tuc', 'Tử Tức'], ['phu_the', 'Phu Thê'], ['huynh_de', 'Huynh Đệ'],
];
export const PALACE_FUNCTIONS = Object.freeze(functions.map(([id, label]) => Object.freeze({ id, label })));
export const BRANCH_NAMES = Object.freeze([null, 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi']);
const names = Object.fromEntries(functions);
const collect = (entries) => Object.fromEntries(entries);
const functionId = (value) => typeof value === 'string' && Object.hasOwn(names, value) ? value : null;
const branchId = (value) => {
  const branch = typeof value === 'string' && /^(?:[1-9]|1[012])$/.test(value) ? Number(value) : value;
  return Number.isInteger(branch) && branch >= 1 && branch <= 12 ? branch : null;
};
const booleanFact = (value) => typeof value === 'boolean' ? value : null;
const textFact = (value) => typeof value === 'string' && value.trim() ? value.trim() : null;
const stableId = (value) => typeof value === 'string' && /^[a-z][a-z0-9_]*$/.test(value);
const starOrder = (a, b) => a.starId < b.starId ? -1 : a.starId > b.starId ? 1 : 0;
const own = (index, id) => index && Object.hasOwn(index, id) ? index[id] : null;

export function foldSearch(text) {
  return String(text ?? '').normalize('NFD').replace(/\p{Mark}/gu, '').toLowerCase().replaceAll('đ', 'd').trim();
}

function uniqueIndex(items, key) {
  const groups = new Map();
  for (const item of items) {
    const id = key(item);
    const group = groups.get(id) ?? [];
    group.push(item);
    groups.set(id, group);
  }
  return collect([...groups].filter(([id, group]) => id !== null && group.length === 1)
    .map(([id, [item]]) => [id, item]));
}

function palaceOf(raw) {
  const branch = branchId(raw?.branchId);
  const role = functionId(raw?.functionId);
  if (branch === null || role === null) return null;
  const stars = new Map();
  let starsKnown = Array.isArray(raw.stars);
  const ambiguous = new Set();
  for (const star of starsKnown ? raw.stars : []) {
    if (!stableId(star?.starId) || !textFact(star.category)) {
      starsKnown = false;
      continue;
    }
    const identity = { starId: star.starId, name: textFact(star.canonicalName) ?? textFact(star.displayName) ?? star.starId, category: star.category };
    const prior = stars.get(star.starId);
    if (prior && (prior.category !== identity.category || prior.name !== identity.name)) {
      ambiguous.add(star.starId);
      starsKnown = false;
    }
    stars.set(star.starId, identity);
  }
  const ordered = [...stars.values()].filter((star) => !ambiguous.has(star.starId)).sort(starOrder);
  return { branchId: branch, functionId: role, stars: ordered, starsKnown, isTuan: booleanFact(raw.isTuan), isTriet: booleanFact(raw.isTriet) };
}

function anchor(raw, byBranch, requiredRole = null) {
  const id = branchId(raw);
  const palace = byBranch[id];
  return palace && (!requiredRole || palace.functionId === requiredRole) ? id : null;
}

function markerBranches(palaces, complete, key) {
  if (!complete || palaces.some((palace) => palace[key] === null)) return null;
  return palaces.filter((palace) => palace[key]).map((palace) => palace.branchId);
}

export function normalizeComparisonChart(response) {
  const chart = response?.normalizedChart;
  const rawPalaces = chart?.ok === true && Array.isArray(chart.palaces) ? chart.palaces : [];
  const byPhysical = uniqueIndex(rawPalaces, (palace) => branchId(palace?.branchId));
  const byRole = uniqueIndex(rawPalaces, (palace) => functionId(palace?.functionId));
  const palaces = rawPalaces.filter((palace) => palace && byPhysical[branchId(palace.branchId)] === palace
    && byRole[functionId(palace.functionId)] === palace)
    .map(palaceOf).filter(Boolean).sort((a, b) => a.branchId - b.branchId);
  const byBranch = collect(palaces.map((palace) => [palace.branchId, palace]));
  const byFunction = collect(palaces.map((palace) => [palace.functionId, palace]));
  const complete = palaces.length === 12 && rawPalaces.length === 12;
  const starsComplete = complete && palaces.every((palace) => palace.starsKnown);
  const placements = palaces.flatMap((palace) => palace.stars.map((star) => ({
    ...star, branchId: palace.branchId, functionId: palace.functionId,
  })));
  const starIndex = uniqueIndex(placements, (star) => star.starId);
  const ambiguousStars = [...new Set(placements.map((star) => star.starId))].filter((id) => !own(starIndex, id));
  const menhBranch = anchor(chart?.menhPalaceId, byBranch, 'menh');
  const thanBranch = anchor(chart?.thanPalaceId, byBranch);
  const major = (id) => byFunction[id]?.starsKnown
    ? byFunction[id].stars.filter((star) => star.category === 'chinh_tinh') : null;
  const majors = ['menh', 'quan_loc', 'tai_bach', 'phu_the'].map(major);
  const rawCertainty = textFact(response?.calendar?.certainty);
  const yearUncertain = response?.lunarInfo?.yearCertainty === 'UNCERTAIN'
    || response?.calendar?.yearCertainty === 'UNCERTAIN'
    || chart?.lunar?.yearCertainty === 'UNCERTAIN';
  const calendarCertainty = yearUncertain && (rawCertainty === null || rawCertainty === 'COMPUTED')
    ? 'YEAR_UNCERTAIN'
    : rawCertainty;
  const facts = {
    menhBranch, thanBranch, thanFunction: byBranch[thanBranch]?.functionId ?? null,
    cuc: textFact(chart?.cuc?.name), cucNumber: Number.isInteger(chart?.cuc?.number) ? chart.cuc.number : null,
    banMenh: textFact(chart?.banMenh), menhCuc: textFact(chart?.cucKhacMenh),
    amDuong: textFact(chart?.amDuong), thuanLy: textFact(chart?.thuanLy),
    ...collect(['menhMajor', 'careerMajor', 'wealthMajor', 'spouseMajor'].map((key, index) => [key, majors[index]?.map((star) => star.name) ?? null])),
    menhNoMajor: majors[0] === null ? null : majors[0].length === 0,
    tuanBranches: markerBranches(palaces, complete, 'isTuan'), trietBranches: markerBranches(palaces, complete, 'isTriet'),
    calendarCertainty, calendarConvention: textFact(response?.calendar?.convention),
    isLeapMonth: booleanFact(chart?.lunar?.isLeapMonth),
  };
  return { palaces, byFunction, byBranch, facts, starIndex, ambiguousStars, complete, starsComplete };
}

const overviewFields = [
  ['menhBranch', 'Cung Mệnh'], ['thanBranch', 'Vị trí Thân'], ['thanFunction', 'Thân cư'],
  ['cuc', 'Ngũ hành Cục'], ['banMenh', 'Bản Mệnh'], ['menhCuc', 'Quan hệ Mệnh – Cục'],
  ['amDuong', 'Âm Dương'], ['thuanLy', 'Thuận nghịch'], ['menhMajor', 'Chính tinh tại Mệnh'],
  ['careerMajor', 'Chính tinh tại Quan Lộc'], ['wealthMajor', 'Chính tinh tại Tài Bạch'],
  ['spouseMajor', 'Chính tinh tại Phu Thê'], ['tuanBranches', 'Tuần'], ['trietBranches', 'Triệt'],
  ['calendarCertainty', 'Độ chắc chắn của lịch'], ['isLeapMonth', 'Tháng âm lịch nhuận'],
];

function statusOf(values) {
  if (values.some((value) => value === null)) return 'unknown';
  const count = new Set(values.map((value) => JSON.stringify(value))).size;
  return count <= 1 ? 'shared' : count === values.length ? 'changed' : 'partial';
}

function starRows(candidatePlacements) {
  const catalog = new Map();
  for (const candidate of candidatePlacements) {
    for (const star of candidate.stars) {
      if (!catalog.has(star.starId)) catalog.set(star.starId, star);
    }
  }
  return [...catalog.values()].sort(starOrder).map(({ starId, name, category }) => {
    const presence = candidatePlacements.map(({ index, canConfirmAbsence }) => {
      const placement = own(index, starId);
      if (placement) return placement.category === category ? 'present' : 'unknown';
      return canConfirmAbsence(starId) ? 'absent' : 'unknown';
    });
    const values = candidatePlacements.map(({ index }, i) => {
      if (presence[i] !== 'present') return null;
      const { branchId, functionId } = index[starId];
      return { branchId, functionId };
    });
    const confirmed = values.filter(Boolean);
    const common = confirmed.length === values.length;
    const unknown = presence.includes('unknown');
    const positionChanged = new Set(confirmed.map((p) => p.branchId)).size > 1;
    const functionChanged = new Set(confirmed.map((p) => p.functionId)).size > 1;
    const addedOrAbsent = presence.includes('absent') && confirmed.length > 0;
    const changed = positionChanged || functionChanged || addedOrAbsent;
    const status = unknown ? 'unknown' : common ? statusOf(values) : confirmed.length === 1 ? 'unique' : 'partial';
    return { starId, name, category, values, presence, status, positionChanged, functionChanged, addedOrAbsent, common, changed, unknown };
  });
}

function comparePalaces(charts, entries, indexName) {
  return entries.map(({ id, label }) => {
    const values = charts.map((chart) => own(chart[indexName], id));
    const comparison = values.map((palace) => palace?.starsKnown && palace.isTuan !== null && palace.isTriet !== null
      ? [palace.branchId, palace.functionId, palace.isTuan, palace.isTriet, palace.stars.map((star) => star.starId)] : null);
    const stars = starRows(values.map((palace) => ({
      stars: palace?.stars ?? [],
      index: collect((palace?.stars ?? []).map((star) => [star.starId, { ...star, branchId: palace.branchId, functionId: palace.functionId }])),
      canConfirmAbsence: () => palace?.starsKnown === true,
    })));
    return { id, label, values, status: statusOf(comparison), stars };
  });
}

function summaries(overview, stars) {
  const results = overview.filter(({ status }) => status !== 'shared' && status !== 'unknown')
    .map(({ id, label }) => ({ id, text: `${label} khác nhau giữa các lá số.` }));
  for (const star of stars) {
    if (star.addedOrAbsent && !star.unknown) {
      results.push({ id: `${star.starId}-presence`, text: `Sao ${star.name} xuất hiện ở một số lá số được chọn.` });
    }
    if (!star.common || !star.changed) continue;
    const { node, text } = star.positionChanged && star.functionChanged
      ? { node: 'both', text: 'thay đổi cả vị trí địa chi và cung chức năng' }
      : star.positionChanged
        ? { node: 'branch', text: 'đổi vị trí địa chi trong cùng cung chức năng' }
        : { node: 'palace', text: 'giữ nguyên vị trí địa chi nhưng chuyển sang cung khác' };
    results.push({ id: `${star.starId}-${node}`, text: `Sao ${star.name} ${text}.` });
  }
  return results;
}

export function compareCharts(input) {
  const seen = new Set();
  const selected = input.filter(({ id, chart }) => {
    if (!chart || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  const charts = selected.map(({ chart }) => chart);
  const candidates = selected.map(({ id, label }) => ({ id, label }));
  const overview = overviewFields.map(([id, label]) => {
    const values = charts.map(({ facts }) => facts[id] ?? null);
    // Major-star equality uses stable identities, and Cục uses its stable number if available.
    const keys = id.endsWith('Major') ? charts.map(({ byFunction }) => {
      const role = { menhMajor: 'menh', careerMajor: 'quan_loc', wealthMajor: 'tai_bach', spouseMajor: 'phu_the' }[id];
      const palace = byFunction[role];
      return palace?.starsKnown ? palace.stars.filter((star) => star.category === 'chinh_tinh').map((star) => star.starId) : null;
    }) : id === 'cuc' ? charts.map(({ facts }) => facts.cucNumber) : values;
    return { id, label, values, status: statusOf(keys) };
  });
  const stars = starRows(charts.map((chart) => ({
    index: chart.starIndex, stars: Object.values(chart.starIndex),
    canConfirmAbsence: (id) => chart.starsComplete && !chart.ambiguousStars.includes(id),
  })));
  return {
    candidates, overview, stars,
    functions: comparePalaces(charts, PALACE_FUNCTIONS, 'byFunction'),
    branches: comparePalaces(charts, BRANCH_NAMES.slice(1).map((label, index) => ({ id: index + 1, label })), 'byBranch'),
    summary: summaries(overview, stars),
  };
}
