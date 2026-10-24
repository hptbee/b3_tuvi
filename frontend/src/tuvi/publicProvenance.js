// Public contract only. Authentication is historical provenance, never evidence
// that a traditional interpretation is scientifically established.
export const UNVERIFIED_SOURCE_NOTE = 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.';

export function normalizePublicProvenance(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const keys = Object.keys(value);
  if (value.sourceAuthentication === 'authenticated' && keys.length === 1 && keys[0] === 'sourceAuthentication') {
    return Object.freeze({ sourceAuthentication: 'authenticated' });
  }
  if (value.sourceAuthentication === 'unverified' && keys.length === 2
    && Object.hasOwn(value, 'sourceAuthentication') && Object.hasOwn(value, 'noteVi')
    && value.noteVi === UNVERIFIED_SOURCE_NOTE) {
    return Object.freeze({ sourceAuthentication: 'unverified', noteVi: value.noteVi });
  }
  return null;
}
