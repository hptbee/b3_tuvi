import { BIRTH_HOURS, hourBranch } from './hours.mjs';

const validHour = (hour) => Number.isInteger(hour) && hour >= 0 && hour <= 23 ? hour : null;
const validBranch = (branch) => Number.isInteger(branch) && branch >= 1 && branch <= 12 ? branch : null;
const text = (value) => typeof value === 'string' ? value : null;

function placement(value) {
  return value ? { branchId: validBranch(value.branchId), functionId: text(value.functionId) } : null;
}

function starDifference(row) {
  return {
    starId: row.starId, name: row.name, category: row.category, status: row.status,
    positionChanged: row.positionChanged, functionChanged: row.functionChanged,
    addedOrAbsent: row.addedOrAbsent, presence: row.presence, placements: row.values.map(placement),
  };
}

function palaceDifference(row) {
  return {
    id: row.id, label: row.label, status: row.status,
    placements: row.values.map((value) => value ? {
      ...placement(value), isTuan: value.isTuan, isTriet: value.isTriet, starsKnown: value.starsKnown,
    } : null),
    stars: row.stars.filter((star) => star.changed || star.unknown).map(starDifference),
  };
}

export function comparisonExportDocument({ comparison, alternatives = [], notes = {}, includeNotes = false, generatedAt = new Date() }) {
  const byId = new Map(alternatives.map((item) => [item.id ?? item.scenario?.id, item]));
  const candidates = comparison.candidates.map(({ id, label }, index) => {
    const alternative = byId.get(id);
    const scenario = alternative?.scenario ?? alternative;
    const calculationClockHour = validHour(scenario?.calculationHour);
    const branch = hourBranch(calculationClockHour);
    const branchIndex = BIRTH_HOURS.indexOf(branch);
    const selectedClockHours = Array.isArray(scenario?.selectedClockHours)
      ? scenario.selectedClockHours.filter(hour => branch && hourBranch(hour) === branch) : [];
    const note = notes instanceof Map ? notes.get(id) : notes && Object.hasOwn(notes, id) ? notes[id] : null;
    const conventions = alternative?.chart?.facts ?? alternative?.facts;
    return {
      id, label, clockHour: selectedClockHours.length === 1 ? selectedClockHours[0] : null,
      selectedClockHours: selectedClockHours.length ? selectedClockHours : null,
      calculationClockHour, branchId: validBranch(branchIndex + 1),
      range: text(scenario?.selectedRange ?? scenario?.range), branchRange: text(scenario?.range),
      calendarConvention: text(conventions?.calendarConvention ?? alternative?.chart?.calendar?.convention ?? alternative?.data?.calendar?.convention ?? alternative?.response?.calendar?.convention),
      structuralFacts: comparison.overview.map(({ id, label, values }) => ({ id, label, value: values[index] })),
      ...(includeNotes === true && typeof note === 'string' && note.trim() ? { note } : {}),
    };
  });
  return {
    usage: 'user_requested_birth_hour_comparison_export',
    approvedInterpretation: false,
    prose: null,
    generatedAt: new Date(generatedAt).toISOString(),
    calculation: { inputCalendar: 'Gregorian', timezone: 'UTC+7', calendarVersion: 'Calendar V4' },
    candidates,
    differences: {
      overview: comparison.overview.filter(({ status }) => status !== 'shared')
        .map(({ id, label, values, status }) => ({ id, label, values, status })),
      palaceFunctions: comparison.functions.filter(({ status }) => status !== 'shared').map(palaceDifference),
      physicalBranches: comparison.branches.filter(({ status }) => status !== 'shared').map(palaceDifference),
      stars: comparison.stars.filter((star) => star.changed || star.unknown).map(starDifference),
      summary: comparison.summary.map(({ id, text }) => ({ id, text })),
    },
  };
}

export function downloadComparisonJson(options) {
  const blob = new Blob([JSON.stringify(comparisonExportDocument(options), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'so-sanh-gio-sinh.json';
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    URL.revokeObjectURL(url);
  }
}
