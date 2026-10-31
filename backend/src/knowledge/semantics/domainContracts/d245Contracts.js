// D-2 / D-4 / D-5 contract readiness (D2-D4-D5-CONTRACTS/v1). INERT: there is no adoption mechanism for these contracts, so nothing here
// is active. Pure: no fs, no environment, no clock, no network. Nothing in backend/src imports this module except the three sibling d2/d4/d5
// modules, and domainContracts/index.js deliberately does not re-export it. Every output carries NOT_ADOPTED holds.
import { createHash } from 'node:crypto';
import { activeDecisions } from './authority.js';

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
const D245_KEY_PREFIXES = D245_CONTRACTS.map((c) => `${c.contractId}#`);

/**
 * Authority of D-2/D-4/D-5. authority.js knows and can mint only MDC-* contract keys, so a key starting with
 * 'D2-FORMATION-AUTHORITY/v1#' (etc.) can never be present in activeDecisions(): the answer is ALWAYS not adopted, for a real,
 * simulated, forged or null capability alike. The lookup exists so that a future adoption mechanism has one place to change.
 */
export function d245Authority(capability) {
    let keys;
    try { keys = activeDecisions(capability); } catch { keys = new Set(); }
    void [...keys].some((k) => D245_KEY_PREFIXES.some((p) => typeof k === 'string' && k.startsWith(p)));
    return CLOSED;
}
