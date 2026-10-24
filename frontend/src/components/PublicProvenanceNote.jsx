import { normalizePublicProvenance } from '../tuvi/publicProvenance';

export default function PublicProvenanceNote({ provenance }) {
  const value = normalizePublicProvenance(provenance);
  return value?.sourceAuthentication === 'unverified'
    ? <p className="star-meaning-note public-provenance-note">{value.noteVi}</p> : null;
}
