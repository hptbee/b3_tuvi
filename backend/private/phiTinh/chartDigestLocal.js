// Pure ajv-free local chart casting and canonical SHA-256 chart digest helper for private phiTinh modules.
// Decouples backend/private/phiTinh/** from the preview evaluation validator (Wave 23 #989 packaging contract).
import { createHash } from 'node:crypto';
import { castLocalChart, LOCAL_PROFILE } from '../../src/knowledge/semantics/interpretationV3/natalCast.js';

export { castLocalChart, LOCAL_PROFILE };

function canonical(value) {
  if (value && typeof value === 'object') {
    if (Array.isArray(value)) {
      return value.map(canonical);
    }
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonical(value[key])]),
    );
  }
  return value;
}

export function chartDigestLocal(chart) {
  const { calendar: _calendar, ...chartCore } = chart;
  return createHash('sha256')
    .update(JSON.stringify(canonical({ ...chartCore, input: { ...chart.input, name: '' } })))
    .digest('hex');
}
