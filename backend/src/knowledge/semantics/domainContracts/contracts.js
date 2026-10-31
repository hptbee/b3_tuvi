// Versioned registry of the four M3 domain decisions (final decision spec M3-DFR/1) and the reviewed contract texts they amend.
// Frozen data, pure, no fs, no clock.
//
// STATUS OF EVERY DECISION HERE IS AI_DECISION_PENDING_OWNER_ADOPTION. A recommendation or proposal is NOT an adoption:
// nothing in this directory activates unless an authentic owner adoption record exists (see authority.js).
// The LF sha256 of each reviewed contract text and of the decision spec is pinned here; a changed text is never silently accepted.

const deepFreeze = (value) => {
    if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) { Object.values(value).forEach(deepFreeze); Object.freeze(value); }
    return value;
};

export const CONTRACT_STATUS = 'AI_DECISION_PENDING_OWNER_ADOPTION';
export const AUTHORITY_MODES = Object.freeze({ OWNER: 'OWNER_ADOPTION', SIMULATED: 'SIMULATED_ADOPTION_TEST_ONLY' });

/** The final decision spec M3-DFR/1 every owner adoption record must name (path + LF sha256). Absent on disk => DECISION_SPEC_MISSING. */
export const DECISION_SPEC = deepFreeze({
    id: 'M3-DFR/1',
    path: 'docs/planning/m3-domain-decisions.v1.json',
    sha256: '077a0803c68204d426d4b4e78f1c922abd8ab86deb1483cea443c9cba107b67a',
});

/** The 11 p1 registry entries M3-DFR-D8/1 adopts as D8-REG (PVE is NOT adopted, D8-AM1). */
export const D8_REG_IDS = Object.freeze(['DSP-59', 'DSP-64', 'DSP-11', 'DSP-12', 'DSP-58', 'DSP-65', 'B3-ADJ-v1-016', 'EX-1', 'EX-2', 'EX-4', 'RD-10']);
/** Routed (never adopted by D8-REG) and deferred registry entries. PVE is listed as not adopted (D8-AM1). */
export const D8_ROUTED = Object.freeze({ PVE: 'NOT_ADOPTED', 'CO-1': 'D-8a', 'R-GRADE': 'D-8a', FDEF: 'D-2', 'DSP-60': 'OQ-4', 'TREE-LIMIT': 'ENGINEERING' });
export const D8_DEFERRED = Object.freeze(['SI-1', 'DSP-53', 'DSP-41', 'DSP-66', 'DSP-55']);
/** Named sub-questions that stay open under D8-B. A blocker string or a convention naming one is never covered. */
export const D8_WITHHELD = Object.freeze(['OQ-3', 'OQ-4', 'F1', 'F4', 'W1A-YEAR-PILLAR', 'M3W2B-STEM-BRANCH-LIST', 'OQ-5', 'which entry governs the pair']);
/** D8-AM2 listed instantiations of a registered alternative (they stay registry alternatives, never agreement inputs). */
export const D8_INSTANTIATIONS = Object.freeze({
    'DSP-11/RULED_ZONE_COUNTS': 'DSP-11/RULED_ZONE',
    'DSP-11/RULED_ZONE_EXCLUDES': 'DSP-11/RULED_ZONE',
    'EX-4/NOT_EXCLUSION': 'EX-4/NOT_EXCLUSION',
    'EX-1/NO_TAIL': 'EX-1/NO_TAIL',
    'DSP-65/LOC_AS_LOC_TON': 'DSP-65/LOC_AS_LOC_TON',
});
/** Recorded Hoa reading alternatives that are the 化X lexical reading: the Hoa subtree stays UNRESOLVED (D3-AM3), never an agreement input. */
export const HUA_X_LEXICAL_ALTERNATIVES = Object.freeze(['MARKER_IN_HOST', 'HOST_CARRIER']);
/** Recorded Hoa reading alternatives that join the agreement product (profiles x combinations) under D3-HUA-AGREE (D3-AM3). */
export const HUA_AGREEMENT_ALTERNATIVES = Object.freeze(['HUA_AUSPICIOUS_ONLY', 'HOST_KY_NOT_COUNTED']);

export const P1_REGISTRY = deepFreeze({
    path: 'docs/knowledge/research/v3-domain-rulings-p1/conventions.json',
    sha256: '87c7cae61c1ce10893e2a4267258360215a43a98f4476c89522d6a10245d9bbe',
});

/** Source-bound brightness profile pin (MDC-D1-D6/1 section 2). */
export const D1_PROFILE_PIN = deepFreeze({
    profileId: 'w2-iztro-juan2',
    profileVersion: 1,
    profileContentSha256: 'f5bfb1c5202d5c0e2de2a4195cdb29b7aa799f3d2b51a3ca4aaab8fe45399555',
    clauseSource: 'J2',
    foldInferenceId: 'INF-W2-FOLD-01',
});

/**
 * BR-CONTEST/1 (D1-AM1, A1'): cells that J2 grades on two lines (verse against table). Literal data copied from the decision spec.
 * branch = branchId (Ty = 1 ... Hoi = 12). A leaf on such a cell is evaluated under each candidate grade and is determinate only
 * when every candidate gives the same status, otherwise CONTESTED (CROSS_LINE_GRADE_CONTEST).
 */
export const BR_CONTEST = deepFreeze([
    { star: 'thien_luong', branch: 9, label: '申', candidates: [{ grade: '陷地', line: '338' }, { grade: '入廟', line: '341' }] },
    ...[[10, '酉'], [11, '戌'], [12, '亥']].map(([branch, label]) => ({ star: 'thai_am', branch, label, candidates: [{ grade: '入廟', line: '258' }, { grade: '得地', line: '260' }] })),
    ...[[5, '辰'], [11, '戌'], [2, '丑'], [8, '未']].map(([branch, label]) => ({ star: 'tham_lang', branch, label, candidates: [{ grade: '入廟', line: 'profile table' }, { grade: '廟', line: '282' }, { grade: '旺', line: '282' }] })),
]);

/** D1-AM3: non-J2 variants that never decide but must be disclosed where they would change a leaf (Rule D disputes[]). */
export const D1_DISPUTES = deepFreeze([
    { variant: 'B10D18', note: 'Ming Q&A record B10D18 (太陰 未 陷地; untranscribed, SA-09 HUMAN_REVIEW_NEEDED), not in the bound J2 text', units: ['M3:menh:thai_am:06b', 'M3:menh:thai_am:03b'], star: 'thai_am', branches: [8] },
    { variant: 'B4D08', note: 'Ming 天機 chart B4D08 (SA-08 HUMAN_REVIEW_NEEDED; not a profile), not in the bound J2 text', units: ['M3:menh:thien_co:02a', 'M3:menh:thien_co:05', 'M3:menh:thien_co:10'], star: 'thien_co', branches: null },
]);

/** TU_HOA_PROFILE_IDS content identities (backend/src/knowledge/tuHoa/profiles.v1.json), pinned as literals. */
export const D3_PROFILE_PINS = deepFreeze({
    'quanshu-ming-w1-ai': { version: 1, contentSha256: '2cc2ac722e342f0656645d33d9af8ede58cdcbc3dfdfbf82d6f57d67d4e0e085' },
    'quanshu-qing-ws2': { version: 1, contentSha256: '0158f95fc7f632a623ba866c0d0efbe611033eaa7a7de855bfdfbfb2cf58028b' },
    't1-tan-bien-8-23': { version: 1, contentSha256: 'cbf8f23a15193169bece7bf6483a24b885a6d2d0445a017956c5c3e603612b77' },
    'iztro-nanpai-2f00e2ab': { version: 1, contentSha256: '0ee546cdad86a5cae0db845f86a4210497efab7befc83e260af464a33a3f668b' },
    RUNTIME_ENGINE: { version: 1, contentSha256: '0ee546cdad86a5cae0db845f86a4210497efab7befc83e260af464a33a3f668b' },
});
export const D3_PROFILE_ORDER = Object.freeze(['quanshu-ming-w1-ai', 'quanshu-qing-ws2', 't1-tan-bien-8-23', 'iztro-nanpai-2f00e2ab', 'RUNTIME_ENGINE']);

// decision = { id, statements: statement ids a record must contain TOGETHER to activate it, requires: decision ids (any contract) }
const contract = (id, version, decisionId, adoptionName, docPath, docSha256, decisions) => deepFreeze({
    id: `${id}/${version}`, contractId: id, version, decisionId, adoptionName, docPath, docSha256, status: CONTRACT_STATUS, decisions,
});

export const CONTRACTS = deepFreeze([
    contract('MDC-D8', 1, 'M3-DFR-D8/1', 'M3-D8', 'docs/planning/M3_DECISION_CONTRACT_D8.md', '52340f3c030bf1875eff8b14625ca91190606f2377aae05d3c08fc7bcc5560f0', [
        { id: 'D8-REG', statements: ['S1', 'S2'], requires: [], title: 'D8-A for the 11 named p1 registry entries (PVE not adopted)', ids: D8_REG_IDS },
        { id: 'D8-L-AGREE/2', statements: ['S3'], requires: [], title: 'Packet-local rulings, unregistered alternatives and RU.READING_OPEN alternatives never decide; all combinations must agree (cap 64)' },
    ]),
    contract('MDC-D1-D6', 1, 'M3-DFR-D1D6/1', 'M3-D1-D6', 'docs/planning/M3_DECISION_CONTRACT_D1_D6.md', 'cd41401076465f8d6f295ac71723ff2f5a3d3fbdc343a97ef2449d49cb7626b6', [
        { id: 'D1', statements: ['S1', 'S4'], requires: [], title: 'Source-bound brightness for J2 clauses (BR-BIND/1, BR-CONTEST/1, BR-ATTRIBUTION/1)' },
        { id: 'DN-COMBINED', statements: ['S1', 'S2'], requires: ['D1'], title: 'DN-AGREE/1 and COMBINED for Thai Duong grade and seat-label leaves' },
        { id: 'D6', statements: ['S3'], requires: [], title: 'Display labels for engine brightness (not wired to chart output)' },
    ]),
    contract('MDC-D3', 1, 'M3-DFR-D3/1', 'M3-D3', 'docs/planning/M3_DECISION_CONTRACT_D3.md', '5904e9906979c947230b28c2374a8300177bb92025b4fcf19a05b847812e5b95', [
        { id: 'L-10', statements: ['S1', 'S2', 'S4'], requires: [], title: 'Hoa-keyed predicates are evaluated under every registered complete profile; determinate only if all agree (D3-AM1..AM3 guards)' },
        { id: 'D3-HUA-AGREE', statements: ['S3'], requires: ['L-10', 'D8-L-AGREE/2'], title: 'HUA_AUSPICIOUS_ONLY / HOST_KY_NOT_COUNTED join the profiles x combinations agreement product' },
    ]),
    contract('MDC-D8A', 1, 'M3-DFR-D8A/1', 'M3-D8A', 'docs/planning/M3_DECISION_CONTRACT_D8A.md', '621a8ba920d55b469914b612bcec1c1418ff4908841efe6f21acf31c81a88c29', [
        { id: 'D8A-SOLO', statements: ['S1', 'S2'], requires: [], title: 'D8a-0 with solo agreement for SCOPE-1 (SCOPE1-SOLO-AGREE/1, HOST-STARS-EXACT/2)' },
    ]),
]);

export const STATEMENT_IDS = Object.freeze(['S1', 'S2', 'S3', 'S4']);
export const CONTRACT_IDS = Object.freeze(CONTRACTS.map((c) => c.id));
export const contractById = (id) => CONTRACTS.find((c) => c.id === id) ?? null;
/** 'MDC-D8/1#D8-REG' */
export const decisionKey = (contractId, decisionId) => `${contractId}#${decisionId}`;
export const ALL_DECISION_KEYS = Object.freeze(CONTRACTS.flatMap((c) => c.decisions.map((d) => decisionKey(c.id, d.id))));

export const DK = Object.freeze({
    D8_REG: 'MDC-D8/1#D8-REG',
    D8_L_AGREE: 'MDC-D8/1#D8-L-AGREE/2',
    D1: 'MDC-D1-D6/1#D1',
    DN_COMBINED: 'MDC-D1-D6/1#DN-COMBINED',
    D6: 'MDC-D1-D6/1#D6',
    L10: 'MDC-D3/1#L-10',
    D3_HUA_AGREE: 'MDC-D3/1#D3-HUA-AGREE',
    D8A: 'MDC-D8A/1#D8A-SOLO',
});

/** Decision key -> { decisionId (spec), decision id, requires: [keys] } */
export const DECISION_INFO = deepFreeze(Object.fromEntries(CONTRACTS.flatMap((c) => c.decisions.map((d) => [decisionKey(c.id, d.id), {
    specDecisionId: c.decisionId, contractId: c.id, id: d.id,
    requires: d.requires.map((r) => CONTRACTS.flatMap((x) => x.decisions.map((y) => decisionKey(x.id, y.id))).find((k) => k.endsWith(`#${r}`))),
}]))));

/** Drop every decision whose required decisions are not all active (fixed point). Pure. */
export function closeDecisions(keys) {
    let set = new Set(keys);
    for (let changed = true; changed;) {
        changed = false;
        for (const k of [...set]) if (!DECISION_INFO[k] || DECISION_INFO[k].requires.some((r) => !set.has(r))) { set.delete(k); changed = true; }
    }
    return set;
}

/** Adoption record location: docs/planning/adoption/<M3-D8|M3-D1-D6|M3-D3|M3-D8A>.adoption.json (NOT the .adoption.proposed.json files). */
export const ADOPTION_DIR = 'docs/planning/adoption';
export const adoptionPathFor = (contractId) => `${ADOPTION_DIR}/${contractById(contractId).adoptionName}.adoption.json`;
