// D-2 / D-4 / D-5 contract readiness (D2-D4-D5-CONTRACTS/v1). INERT: D-2 and D-4 have staged AUTHORITY_V2 contracts (MDC-D2/1, MDC-D4/1)
// with no record, pin or scope extension, and D-5 has none, so nothing here is active. Pure: no fs, no environment, no clock, no network.
// Nothing in backend/src imports this module except the three sibling d2/d4/d5 modules, and domainContracts/index.js deliberately does not re-export it. Every output carries NOT_ADOPTED holds.
import { createHash } from 'node:crypto';
import { activeDecisions, decisionLanes, DECISION_LANES } from './authority.js';
import { DK } from './contracts.js';

export const D245_STATUS = 'RECOMMENDED_PENDING_OWNER_ADOPTION';

const deepFreeze = (v) => { if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) { Object.values(v).forEach(deepFreeze); Object.freeze(v); } return v; };

/** LF sha256 pins of the three human contract documents (CRLF normalised to LF before hashing). */
export const D245_CONTRACTS = deepFreeze([
    { decisionId: 'D-2', contractId: 'D2-FORMATION-AUTHORITY/v1', docPath: 'docs/planning/D2_FORMATION_AUTHORITY_CONTRACT.md', docSha256: '63dd5abf4f21d5128a254bc7b154378656fd46ccb552d0aaf8dfd9a1415ffd58' },
    { decisionId: 'D-4', contractId: 'D4-SYNTHESIS-METHOD/v1', docPath: 'docs/planning/D4_SYNTHESIS_METHOD_CONTRACT.md', docSha256: '310fa192de50682e26e5954014099c8b8e2a653dc8279f66da73769112bc7979' },
    { decisionId: 'D-5', contractId: 'D5-VCD-BORROWING/v1', docPath: 'docs/planning/D5_VO_CHINH_DIEU_CONTRACT.md', docSha256: 'e98bbceeb9dcbc08eca49020755707a53e27c16f128a6349508f9217ff92f516' },
]);
export const D245_SPEC = deepFreeze({ path: 'docs/planning/d2-d4-d5-contracts.v1.json', contractSetId: 'D2-D4-D5-CONTRACTS/v1', sha256: 'be5604c4a06d15ec98bd9ee8c4528337434f6917d808ad2931080db9d582f826' });

export const INTERPRETATION_HOLD = deepFreeze({ state: 'UNAVAILABLE', reason: 'OWNER_DECISION_BLOCKED', content: null, method: 'NONE' });
export const PUBLICATION = 'WITHHELD';

const sha256Lf = (text) => createHash('sha256').update(text.replaceAll('\r\n', '\n'), 'utf8').digest('hex');

/** Problems of the four pinned texts. readText(relPath) -> string | null is injected; this module reads nothing itself. */
export function d245PinProblems(readText) {
    const problems = [];
    const pins = [...D245_CONTRACTS.map((c) => ({ path: c.docPath, sha: c.docSha256 })), { path: D245_SPEC.path, sha: D245_SPEC.sha256 }];
    for (const { path, sha } of pins) {
        let text = null;
        try { text = typeof readText === 'function' ? readText(path) : null; } catch { text = null; }
        if (typeof text !== 'string') problems.push({ code: 'D245_TEXT_MISSING', path });
        else if (sha256Lf(text) !== sha) problems.push({ code: 'D245_TEXT_CHANGED', path });
    }
    return problems;
}

const CLOSED = deepFreeze({ adopted: false, mechanism: 'NONE', holds: ['D2_NOT_ADOPTED', 'D4_NOT_ADOPTED', 'D5_NOT_ADOPTED'], reason: 'NO_ADOPTION_MECHANISM' });

/**
 * Decision keys of the minimal D-2 / D-4 / D-7 adoptions (contracts MDC-D2/1, MDC-D4/1, MDC-D7/1; docs/planning/adoption/pending/<D>/).
 * INERT wiring (#606 pattern): no record, record pin or AUTHORITY_V2 scope extension exists for these contracts, so no genuine capability
 * can carry these keys. Adoption = a pinned scope extension (authorityV2.js V2_SCOPE_EXTENSIONS) + a pinned v2 owner record + a base move.
 */
export const SCOPE006_KEY_SUFFIXES = Object.freeze([
    'S6-D2P3-EXT',
    'S6-D2P5-HOIHOP',
    'S6-D2P7-PREFACE',
    'S6-D2P8-OPS',
    'S6-D1-MENH',
    'S6-D3-NATAL',
    'S6-SP01-KONG',
    'S6-EXT07-OFFSET',
]);
export const SCOPE006_V1_KEYS = Object.freeze(SCOPE006_KEY_SUFFIXES.map((s) => `MDC-SCOPE006-FORM/1#${s}`));
export const SCOPE006_V2_KEYS = Object.freeze(SCOPE006_KEY_SUFFIXES.map((s) => `MDC-SCOPE006-FORM/2#${s}`));
export const SCOPE006_STAGED_KEYS = Object.freeze([...SCOPE006_V1_KEYS, ...SCOPE006_V2_KEYS]);

export const SCOPE009_KEY_SUFFIXES = Object.freeze([
    'S9-HOIHOP-TPTC',
    'S9-PREFACE-BREAKERS',
    'S9-BARE-LOC-TON',
    'S9-MULTI-SCHOOL-CONTESTED',
    'S9-COMBO19-MENH-ANCHOR',
]);
export const SCOPE009_STAGED_KEYS = Object.freeze(SCOPE009_KEY_SUFFIXES.map((s) => `MDC-SCOPE009-FORM/1#${s}`));

export const D2D4D7_KEYS = deepFreeze({ D2: [DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT], D4: [DK.D4_A], D7: [DK.D7_LN1] });
const STAGED_KEYS = Object.freeze([
    ...Object.values(D2D4D7_KEYS).flat(),
    DK.D2P_3,
    DK.D5_1A,
    DK.D4_ENTAILMENT_V1,
    DK.D4_SUMMARY_V1,
    DK.D5_MENH_STRUCT_V1,
    DK.D7_ASSESS_V1,
    ...SCOPE006_STAGED_KEYS,
    DK.S7_DINGGUI08_CW62,
    ...SCOPE009_STAGED_KEYS,
]);

/**
 * Pure helper filtering staged keys active in the AUTHORITY_V2 lane from an explicit key set and own-property lane map.
 */
export function filterV2StagedKeys(activeKeySet, lanesByKey) {
    if (!(activeKeySet instanceof Set) || !lanesByKey || typeof lanesByKey !== 'object') {
        return new Set();
    }
    return new Set(
        STAGED_KEYS.filter(
            (k) => activeKeySet.has(k) && Object.hasOwn(lanesByKey, k) && lanesByKey[k] === DECISION_LANES.V2,
        ),
    );
}

/**
 * The staged keys active through the AUTHORITY_V2 lane of a genuine owner or combined capability. A simulated, forged or null capability,
 * or a key carried by the v1 lane (which cannot take new records), yields nothing.
 */
export function v2ActiveStagedKeys(capability) {
    let lanes = null;
    let keys = new Set();
    try { lanes = decisionLanes(capability); } catch { lanes = null; }
    if (!lanes) return new Set();
    try { keys = activeDecisions(capability); } catch { keys = new Set(); }
    return filterV2StagedKeys(keys, lanes);
}

/**
 * Authority of D-2/D-4/D-5. The legacy 'D2-FORMATION-AUTHORITY/v1#' style keys are never minted, so they never count. The only way to
 * open is a staged MDC-D2/1 or MDC-D4/1 key active in the AUTHORITY_V2 lane. While none is active (today, and for every simulated,
 * forged or null capability) the answer is exactly CLOSED. D-5 has no staged contract and its hold always stays.
 */
export function d245Authority(capability) {
    const on = v2ActiveStagedKeys(capability);
    const d2 = on.has(DK.D2_STRUCT), d4 = on.has(DK.D4_A), d5 = on.has(DK.D5_1A);
    if (!d2 && !d4 && !d5) return CLOSED;
    return deepFreeze({ adopted: true, mechanism: 'AUTHORITY_V2', holds: [...(d2 ? [] : ['D2_NOT_ADOPTED']), ...(d4 ? [] : ['D4_NOT_ADOPTED']), ...(d5 ? [] : ['D5_NOT_ADOPTED'])],
        reason: null, decisions: [...on].filter((k) => !k.startsWith('MDC-D7/')).sort() });
}
