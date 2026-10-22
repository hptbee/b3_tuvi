import { BIRTH_RANGE_ERROR } from '../tuvi/birthInput.js';
import { STATE_TEXT, rateLimitText } from '../tuvi/vocabulary.js';

// Public UI messages are locally owned. Never display server error strings or identifiers.
export const WITHHELD_MESSAGE = STATE_TEXT.interpretationWithheldLong;
export function publicApiFailure(response, body) {
  if (response.status === 0) return { kind: 'error', message: STATE_TEXT.networkError };
  if (response.status === 400 && body?.code === 'DATE_OUT_OF_SUPPORTED_RANGE') {
    return { kind: 'error', message: BIRTH_RANGE_ERROR };
  }
  if (response.status === 400) return { kind: 'error', message: STATE_TEXT.invalidInput };
  if (response.status === 403 && body?.code === 'INTERPRETATION_WITHHELD') {
    return { kind: 'withheld', message: WITHHELD_MESSAGE };
  }
  if (response.status === 429) {
    const raw = response.headers?.get?.('Retry-After');
    const seconds = typeof raw === 'string' && /^\d{1,4}$/.test(raw) ? Number(raw) : 0;
    return { kind: 'error', message: rateLimitText(seconds > 0 && seconds <= 3600 ? seconds : 0) };
  }
  return { kind: 'error', message: STATE_TEXT.temporaryError };
}
