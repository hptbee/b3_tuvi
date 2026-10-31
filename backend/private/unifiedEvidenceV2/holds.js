// Inactive D-2 / D-4 / D-5 holds. The referenced contracts (docs/planning/d2-d4-d5-contracts.v1.json) are AI recommendations
// pending owner adoption; nothing here depends on, reads or anticipates adoption. Effects only ever narrow (never grant).
// The fixed contract file is read once at load and must still say exactly what this module was reviewed against:
// a change (including an adoption) must be reviewed by a person and re-encoded here, never silently adopted.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fail, freeze} from './bounds.js';

const CONTRACT_FILE = new URL('../../../docs/planning/d2-d4-d5-contracts.v1.json', import.meta.url);
const EXPECTED = freeze({
    setId: 'D2-D4-D5-CONTRACTS/v1', setStatus: 'RECOMMENDED_PENDING_OWNER_ADOPTION',
    contracts: {
        'D2-FORMATION-AUTHORITY/v1': 'RECOMMENDED_PENDING_OWNER_ADOPTION',
        'D4-SYNTHESIS-METHOD/v1': 'RECOMMENDED_PENDING_OWNER_ADOPTION',
        'D5-VCD-BORROWING/v1': 'D5-S1 RECOMMENDED_PENDING_OWNER_ADOPTION; D5-S1b, D5-S2, D5-S3 WITHHELD'}});

function readContract() {
    let text, doc;
    try {
        text = readFileSync(CONTRACT_FILE, 'utf8').replaceAll('\r\n', '\n');
        doc = JSON.parse(text);
    } catch {fail('UNIFIED_V2_HOLD_CONTRACT_CHANGED');}
    if (doc?.contractSetId !== EXPECTED.setId || doc.status !== EXPECTED.setStatus || !Array.isArray(doc.contracts)) fail('UNIFIED_V2_HOLD_CONTRACT_CHANGED');
    for (const [id, status] of Object.entries(EXPECTED.contracts)) {
        const found = doc.contracts.filter(c => c?.contractId === id);
        if (found.length !== 1 || found[0].status !== status) fail('UNIFIED_V2_HOLD_CONTRACT_CHANGED');
    }
    return {id: EXPECTED.setId, lfSha256: createHash('sha256').update(text, 'utf8').digest('hex')};
}

export const HOLD_CONTRACT = freeze(readContract());
export const HOLDS = freeze({
    D2: {status: 'NOT_ADOPTED', active: false, effect: 'FORMATION_INTERPRETATION_UNAVAILABLE', contractId: 'D2-FORMATION-AUTHORITY/v1', recommendedOption: 'D2-C/v1',
        constraints: ['STRUCTURAL_APPLIES_GRANTS_NO_MEANING', 'DISPUTED_OR_UNSOURCED_DEFINITION_NEVER_POSITIVE', 'QUALIFIER_EFFECT_NOT_AUTHORIZED',
            'FORMATION_AND_STAR_UNITS_NON_PRECEDENT_PEERS', 'FORMATION_BINDS_ONLY_TO_ANCHOR_PALACES']},
    D4: {status: 'NOT_ADOPTED', active: false, effect: 'SYNTHESIS_UNAVAILABLE', contractId: 'D4-SYNTHESIS-METHOD/v1', recommendedOption: 'D4-A/v1',
        constraints: ['METHOD_NONE_EVERYWHERE', 'CLAIMS_ARE_REFERENCES', 'CONTRADICTIONS_ONLY_FROM_DECLARED_SOURCES', 'UNKNOWNS_PROPAGATE_AND_ARE_DISCLOSED',
            'NO_CONCLUSION_OR_SCORE']},
    D5: {status: 'NOT_ADOPTED', active: false, effect: 'VCD_BORROWING_UNAVAILABLE', contractId: 'D5-VCD-BORROWING/v1', recommendedOption: 'D5-B/v1-narrow',
        constraints: ['TU_TUC_LITERAL_EMPTY_EVIDENCE_RECORD_ONLY', 'MENH_AND_OTHER_PALACES_WITHHELD', 'OPPOSITE_GEOMETRY_NEVER_GRANTS_BORROWING']},
    contractSet: HOLD_CONTRACT});
