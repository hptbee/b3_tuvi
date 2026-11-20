import { API_BASE } from '../apiBase';

export const METRIC_IDS = ['lifePath', 'birthday', 'attitude', 'expression', 'soulUrge', 'personality', 'maturity'];
export class NumerologyRequestError extends Error {
  constructor(message, fields = [], retryable = false) {
    super(message);
    this.fields = fields;
    this.retryable = retryable;
  }
}
const readableText = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 1500;
const textList = value => Array.isArray(value) && value.length > 0 && value.length <= 4 && value.every(readableText);
function validMeaning(metric, metricId) {
  if (metric.meaningStatus === 'withheld') return metric.meaning === null;
  const meaning = metric.meaning;
  return metric.meaningStatus === 'experimental_editorial' && meaning?.kind === 'original_editorial'
    && meaning.metricId === metricId && meaning.value === metric.value && meaning.reviewStatus === 'editorial_reviewed'
    && meaning.expertVerified === false && meaning.evidenceStatus === 'community_reference'
    && readableText(meaning.title) && readableText(meaning.summary) && textList(meaning.reflectionPrompts) && textList(meaning.limitations)
    && Array.isArray(meaning.sourceReferences) && meaning.sourceReferences.length > 0 && meaning.sourceReferences.length <= 4
    && meaning.sourceReferences.every(source => readableText(source?.id) && readableText(source.title)
      && source.evidenceClass === 'community_reference' && source.relationship === 'general_number_theme'
      && typeof source.url === 'string' && /^https:\/\/github\.com\/[^/?#]+\/[^/?#]+\/blob\/[a-f0-9]{40}\/[^?#]+$/.test(source.url));
}
function validMetric(metric, metricId) {
  if (metric?.status === 'unavailable') return metric.value === null && typeof metric.reason === 'string' && metric.meaning === null && metric.meaningStatus === 'withheld';
  return metric?.status === 'available' && Number.isInteger(metric.value) && Number.isInteger(metric.rootValue)
    && typeof metric.isMaster === 'boolean' && typeof metric.keepMasters === 'boolean' && Array.isArray(metric.parts)
    && metric.parts.every(part => typeof part?.label === 'string' && Array.isArray(part.values) && part.values.every(Number.isFinite) && Number.isFinite(part.total))
    && Array.isArray(metric.steps) && metric.steps.every(step => Array.isArray(step?.digits) && step.digits.every(Number.isFinite) && Number.isFinite(step.input) && Number.isFinite(step.output)) && validMeaning(metric, metricId);
}
function validTrace(metric) {
  return Array.isArray(metric?.parts) && metric.parts.every(part => typeof part?.label === 'string'
    && Array.isArray(part.values) && part.values.every(Number.isFinite) && Number.isFinite(part.total))
    && Array.isArray(metric.steps) && metric.steps.every(step => Array.isArray(step?.digits)
      && step.digits.every(Number.isFinite) && Number.isFinite(step.input) && Number.isFinite(step.output));
}
function validPinnacles(body) {
  const item = body.pinnacles;
  const allowed = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22];
  const iso = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
  if (item?.version !== '1.0.0' || item.policy !== 'component-reduce-root-age-v1' || item.anniversaryPolicy !== 'feb29-mar1-nonleap-v1') return false;
  if (item.asOf !== body.cycles?.targetDate || !Number.isInteger(item.completedAge) || item.completedAge < 0) return false;
  if (!Number.isInteger(item.lifePathRoot) || item.lifePathRoot < 1 || item.lifePathRoot > 9 || item.firstCycleEndAge !== 36 - item.lifePathRoot) return false;
  if (!['month', 'day', 'year'].every(id => validMetric(item.components?.[id], id) && item.components[id].keepMasters === false && item.components[id].value >= 1 && item.components[id].value <= 9)) return false;
  if (!Array.isArray(item.periods) || item.periods.length !== 4 || item.periods.filter(period => period?.active === true).length !== 1) return false;
  const starts = [0, item.firstCycleEndAge + 1, item.firstCycleEndAge + 10, item.firstCycleEndAge + 19];
  const ends = [item.firstCycleEndAge, item.firstCycleEndAge + 9, item.firstCycleEndAge + 18, null];
  return item.periods.every((period, index) => {
    const challenge = period?.challenge;
    const inRange = item.completedAge >= period?.startAgeInclusive && (period?.endAgeInclusive === null || item.completedAge <= period?.endAgeInclusive);
    return period?.id === `p${index + 1}` && period.startAgeInclusive === starts[index] && period.endAgeInclusive === ends[index]
      && validMetric(period.pinnacle, period.id) && period.pinnacle.keepMasters === true && allowed.includes(period.pinnacle.value)
      && challenge?.status === 'available' && Number.isInteger(challenge.value) && challenge.value >= 0 && challenge.value <= 8
      && (challenge.value === 0 ? challenge.meaning === null && challenge.meaningStatus === 'withheld' : validMeaning(challenge, 'challenge'))
      && Array.isArray(challenge.operands) && challenge.operands.length === 2 && challenge.operands.every(Number.isInteger)
      && Math.abs(challenge.operands[0] - challenge.operands[1]) === challenge.value
      && iso(period.startDate) && (period.endAgeInclusive === null ? period.endDate === null : iso(period.endDate))
      && period.active === inRange;
  });
}
function validAdvanced(body) {
  const grid = body.birthGrid;
  const cycle = body.cycles;
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const lines = ['1-2-3', '4-5-6', '7-8-9', '1-4-7', '2-5-8', '3-6-9', '1-5-9', '3-5-7'];
  return grid?.layoutVersion === '3-6-9-v1'
    && JSON.stringify(grid.layout) === JSON.stringify([[3, 6, 9], [2, 5, 8], [1, 4, 7]])
    && digits.every(digit => Number.isInteger(grid.counts?.[digit]) && grid.counts[digit] >= 0 && grid.counts[digit] <= 8)
    && Number.isInteger(grid.ignoredZeroCount) && grid.ignoredZeroCount >= 0 && grid.ignoredZeroCount <= 8
    && Array.isArray(grid.lines) && grid.lines.length === 8 && new Set(grid.lines.map(line => line?.id)).size === 8
    && grid.lines.every(line => lines.includes(line?.id) && Array.isArray(line.digits) && line.digits.join('-') === line.id && ['present', 'partial', 'absent'].includes(line.state) && (line.note == null || typeof line.note === 'string'))
    && (grid.lineLayer?.disclaimer == null || typeof grid.lineLayer.disclaimer === 'string')
    && cycle?.policy === 'calendar-year-v1' && cycle.bandPolicy === 'personal-year-cycle-containing-target-v1'
    && typeof cycle.targetDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(cycle.targetDate)
    && Number.isInteger(cycle.year) && Number.isInteger(cycle.month) && cycle.month >= 1 && cycle.month <= 12
    && ['personalYear', 'personalMonth', 'personalDay'].every(id => validMetric(cycle[id], id) && cycle[id].status === 'available' && cycle[id].value >= 1 && cycle[id].value <= 9 && cycle[id].isMaster === false && cycle[id].keepMasters === false)
    && Array.isArray(cycle.yearBand) && cycle.yearBand.length === 9 && cycle.yearBand.filter(item => item?.selected === true).length === 1
    && cycle.yearBand.every(item => Number.isInteger(item?.year) && validMetric(item.personalYear, 'personalYear') && item.personalYear.value >= 1 && item.personalYear.value <= 9 && item.personalYear.keepMasters === false && (item.viewDate === null || typeof item.viewDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.viewDate)))
    && cycle.yearBand.find(item => item.selected).year === cycle.year
    && cycle.yearBand.find(item => item.selected).personalYear.value === cycle.personalYear.value
    && /^\d{4}-\d{2}-\d{2}$/.test(cycle.yearBand.find(item => item.selected).viewDate)
    && Array.isArray(cycle.months) && cycle.months.length === 12 && cycle.months.filter(item => item?.selected === true).length === 1
    && cycle.months.every((item, index) => item?.month === index + 1 && validMetric(item.personalMonth, 'personalMonth') && item.personalMonth.keepMasters === false && (item.viewDate === null || typeof item.viewDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.viewDate)))
    && cycle.months.find(item => item.selected).month === cycle.month
    && cycle.months.find(item => item.selected).personalMonth.value === cycle.personalMonth.value
    && validCharts(body) && validIndicators(body);
}
function validIndicators(body) {
  const item = body.indicators;
  const withheld = value => value?.meaning === null && value?.meaningStatus === 'withheld';
  const digits = value => Array.isArray(value) && value.every(number => Number.isInteger(number) && number >= 1 && number <= 9);
  if (item?.version !== '1.0.0' || item.policy !== 'decoz-frequency-initials-bridge-v1') return false;
  const named = body.nameAnalysis !== null;
  if (!named) {
    if (!['hiddenPassion', 'karmicLessons', 'balance', 'rationalThought'].every(id => item[id]?.status === 'unavailable' && item[id].reason === 'missing_name' && item[id].value === null && withheld(item[id]))) return false;
  } else if (!(item.hiddenPassion?.status === 'available' && digits(item.hiddenPassion.values) && item.hiddenPassion.values.length > 0 && Number.isInteger(item.hiddenPassion.count) && item.hiddenPassion.count >= 1 && [1, 2, 3, 4, 5, 6, 7, 8, 9].every(digit => Number.isInteger(item.hiddenPassion.counts?.[digit]) && item.hiddenPassion.counts[digit] >= 0) && withheld(item.hiddenPassion)
    && item.karmicLessons?.status === 'available' && digits(item.karmicLessons.values) && withheld(item.karmicLessons)
    && item.balance?.status === 'available' && item.balance.keepMasters === false && item.balance.isMaster === false && item.balance.value >= 1 && item.balance.value <= 9 && validTrace(item.balance) && withheld(item.balance)
    && item.rationalThought?.status === 'available' && item.rationalThought.keepMasters === false && item.rationalThought.value >= 1 && item.rationalThought.value <= 9 && typeof item.rationalThought.token === 'string' && Number.isInteger(item.rationalThought.calendarDay) && validTrace(item.rationalThought) && withheld(item.rationalThought))) return false;
  const ids = ['lifePath-expression', 'soulUrge-personality', 'lifePath-birthday'];
  return Array.isArray(item.bridges) && item.bridges.length === 3 && item.bridges.every((entry, index) => entry?.id === ids[index] && withheld(entry) && (
    entry.status === 'unavailable' ? entry.value === null : entry.status === 'available' && Number.isInteger(entry.value) && entry.value >= 0 && entry.value <= 32
      && Array.isArray(entry.operands) && entry.operands.length === 2 && Math.abs(entry.operands[0] - entry.operands[1]) === entry.value
  ));
}
function validCharts(body) {
  const name = body.nameChart;
  const combined = body.combinedChart;
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  if (name?.version !== '1.0.0' || name.policy !== 'pythagorean-letter-count-v1') return false;
  if (combined?.version !== '1.0.0' || combined.policy !== 'birth-name-presence-v1') return false;
  if (body.nameAnalysis === null) return name.status === 'unavailable' && name.reason === 'missing_name' && name.counts === null && combined.status === 'unavailable';
  if (name.status !== 'available' || name.normalized !== body.nameAnalysis.normalized || !Array.isArray(name.letters)
    || JSON.stringify(name.layout) !== JSON.stringify([[3, 6, 9], [2, 5, 8], [1, 4, 7]])) return false;
  if (!digits.every(digit => Number.isInteger(name.counts?.[digit]) && name.counts[digit] >= 0)) return false;
  if (digits.reduce((sum, digit) => sum + name.counts[digit], 0) !== body.nameAnalysis.letters.length) return false;
  return combined.status === 'available' && Array.isArray(combined.digits) && combined.digits.length === 9
    && combined.digits.every((item, index) => item?.digit === index + 1 && item.birth === body.birthGrid.counts[item.digit] && item.name === name.counts[item.digit]
      && item.presence === (item.birth > 0 && item.name > 0 ? 'both' : item.birth > 0 ? 'birth' : item.name > 0 ? 'name' : 'neither'));
}
export async function calculateRequest(input, signal) {
  let response;
  try {
    response = await fetch(`${API_BASE}/api/numerology/calculate`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input), signal, cache: 'no-store'
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new NumerologyRequestError('Chưa kết nối được máy chủ. Vui lòng thử lại.', [], true);
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const fields = Array.isArray(body?.error?.fields) ? body.error.fields.filter(field => typeof field?.path === 'string' && typeof field.message === 'string') : [];
    throw new NumerologyRequestError(typeof body?.error?.message === 'string' ? body.error.message : 'Chưa tính được chỉ số. Vui lòng thử lại.', fields, response.status >= 500 || response.status === 429);
  }
  if (body?.ok !== true || body.profile?.id !== 'pythagorean-vn-v1' || body.profile?.version !== '1.2.0' || body.schemaVersion !== '1.2.0'
    || (body.contentVersion !== null && (typeof body.contentVersion !== 'string' || !/^\d+\.\d+\.\d+$/.test(body.contentVersion)))
    || (Object.values(body.metrics || {}).concat(Object.values(body.cycles || {})).some(metric => metric?.meaningStatus === 'experimental_editorial') && body.contentVersion === null)
    || (body.nameAnalysis !== null && (typeof body.nameAnalysis?.normalized !== 'string' || !Array.isArray(body.nameAnalysis?.letters)
      || !body.nameAnalysis.letters.every(item => typeof item?.letter === 'string' && Number.isFinite(item.value))))
    || typeof body.referenceDate !== 'string' || !validAdvanced(body) || !validPinnacles(body) || !METRIC_IDS.every(id => validMetric(body.metrics?.[id], id))) {
    throw new NumerologyRequestError('Phản hồi chưa đầy đủ. Vui lòng thử lại.', [], true);
  }
  return body;
}
