import { validateBirthInput } from '../../tuvi/birthInput';

const LA_SO_QUERY_KEYS = Object.freeze(['day', 'month', 'year', 'hour', 'gender']);

export function scenarioInputHour(scenario) {
  return Array.isArray(scenario?.selectedClockHours) && scenario.selectedClockHours[0] === 23
    ? 23
    : scenario?.calculationHour;
}

// SEC-07: Strict allowlist of birth-date/hour/gender fields only — never name or notes PII.
export function buildLaSoHref(birth, scenario) {
  const hour = scenarioInputHour(scenario);
  const allowlisted = {
    day: birth?.day,
    month: birth?.month,
    year: birth?.year,
    hour,
    gender: birth?.gender,
  };
  if (validateBirthInput({ ...allowlisted, name: '' })) return null;
  const params = new URLSearchParams();
  for (const key of LA_SO_QUERY_KEYS) {
    params.set(key, String(allowlisted[key]));
  }
  return `/la-so?${params.toString()}`;
}
