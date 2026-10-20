// Public UI messages are locally owned. Never display server error strings or identifiers.
export const WITHHELD_MESSAGE = 'Interpretation content is not publicly available. You can still explore the chart and star placements.';
export function publicApiFailure(response, body) {
  if (response.status === 403 && body?.code === 'INTERPRETATION_WITHHELD') {
    return { kind: 'withheld', message: WITHHELD_MESSAGE };
  }
  if (response.status === 429) {
    const raw = response.headers?.get('Retry-After');
    const seconds = typeof raw === 'string' && /^\d{1,4}$/.test(raw) ? Number(raw) : 0;
    return { kind: 'error', message: seconds > 0 && seconds <= 3600
      ? `Too many requests. Please wait ${seconds} seconds before trying again.`
      : 'Too many requests. Please wait before trying again.' };
  }
  return { kind: 'error', message: 'Unable to load this information. Please try again.' };
}
