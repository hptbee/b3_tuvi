// The exact proposed coordinator registration text for P2:cu_mon:tu_tuc:2 (PROPOSED_PATCHES.md quotes these strings verbatim; the
// validator checks that it does). Data only: nothing here is applied to a shared file.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
export const PACKET_PATH = 'docs/knowledge/research/v3-p2-tu-tuc-cu-mon-successor/tu-tuc-units-cm2.json';
export const packetSha256 = () => createHash('sha256').update(readFileSync(ROOT + PACKET_PATH, 'utf8').replaceAll('\r\n', '\n'), 'utf8').digest('hex');
export const FAMILY = { id: 'tutuccm2', palace: 'tu_tuc', packetRef: PACKET_PATH };
/** Patch 1: appended to PALACE_REFS.families in backend/scripts/registerPalaceUnits.mjs (then `--write`). */
export const FAMILY_LINE = "        {id:'tutuccm2',palace:'tu_tuc',packetRef:`${R}v3-p2-tu-tuc-cu-mon-successor/tu-tuc-units-cm2.json`},";
/** Patch 2: a PREPARED_PALACE_SOURCES entry in backend/src/knowledge/v3Release/v3Inputs.js. */
export const COHORT_ENTRY = () => ` 'tu-tuc-cm2-cohort':{ids:['P2:cu_mon:tu_tuc:2'],lines:[601,604,607,617,623,624,625,626,627,628,629,630],soloIds:[],\n  units:{path:'${PACKET_PATH}',sha256:'${packetSha256()}'}},`;
