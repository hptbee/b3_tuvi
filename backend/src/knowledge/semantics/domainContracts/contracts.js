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
const contract = (id, version, decisionId, adoptionName, docPath, docSha256, decisions, { spec = DECISION_SPEC, statementIds = STATEMENT_IDS } = {}) => deepFreeze({
    id: `${id}/${version}`, contractId: id, version, decisionId, adoptionName, docPath, docSha256, status: CONTRACT_STATUS, decisions, spec, statementIds,
});

/** M3 statement ids (S1..S4). P2 contracts carry their own statementIds. */
export const STATEMENT_IDS = Object.freeze(['S1', 'S2', 'S3', 'S4']);

/**
 * Separate, versioned decision spec for the P2 operand-set contract MDC-P2SETS/1 (P2-DFR/1). Additive: DECISION_SPEC (M3-DFR/1) and its
 * sha256, which the M3-D8 and M3-D8A records bind, are unchanged. A record for MDC-P2SETS/1 must name THIS spec (path + LF sha256).
 */
export const P2_DECISION_SPEC = deepFreeze({
    id: 'P2-DFR/1',
    path: 'backend/src/knowledge/semantics/domainContracts/p2-domain-decisions.v1.json',
    sha256: '864c38c6d4b2b9bff21b3682451632d086f5dcdd92bf01d14a47717ee680de95',
});
export const P2_STATEMENT_IDS = Object.freeze(['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9']);

/**
 * Separate, versioned decision spec for MDC-P2BR/1 (P2-BR-DFR/1): owner decision OD-D1D6-P2-01 (Q1-Q4) for brightness of J2 palace clauses
 * and the D-6 display labels. Additive: DECISION_SPEC (M3-DFR/1) and P2_DECISION_SPEC (P2-DFR/1) are unchanged.
 */
export const P2BR_DECISION_SPEC = deepFreeze({
    id: 'P2-BR-DFR/1',
    path: 'backend/src/knowledge/semantics/domainContracts/p2-brightness-decisions.v1.json',
    sha256: 'b4c68771a6a98e7bc85bde7b9bbaaee7ca7c3aa368eb5b4da539829c53adb9f3',
});
export const P2BR_STATEMENT_IDS = Object.freeze(['S1', 'S2', 'S3']);
/** S2 (Q3): DN-COMBINED reaches only the Thai Duong P2 clauses of these function palaces. */
export const P2BR_DN_PALACES = Object.freeze(['no_boc', 'tai_bach']);

/**
 * Separate, versioned decision spec for the minimal D-2 / D-4 / D-7 adoptions (D2-D4-D7-DFR/1): contracts MDC-D2/1, MDC-D4/1, MDC-D7/1.
 * INERT: registered so that an owner adoption becomes a scope-extension pin, a record pin and a base move only (#606 pattern). No record,
 * pin or scope extension exists for them, so none of their keys can be active. Additive: the other specs are unchanged.
 */
export const D2D4D7_DECISION_SPEC = deepFreeze({
    id: 'D2-D4-D7-DFR/1',
    path: 'backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json',
    sha256: 'ac0df917e80dd1f7b07957c9376755fe6243199098e14f02245be3e415f4bed8',
});
export const D2_STATEMENT_IDS = Object.freeze(['S1', 'S2', 'S3']);
export const D4_STATEMENT_IDS = Object.freeze(['S1']);
export const D7_STATEMENT_IDS = Object.freeze(['S1']);

/**
 * Draft supporting-context decision spec (SUP-CTX-DFR/1): contract MDC-SUPCTX/1.
 * INERT: DRAFT_PENDING_LEAD_SELECTION — not in AUTHORITY_V2.genesis.json or V2_SCOPE_EXTENSIONS, and no adoption record exists,
 * so V2_CONTRACT_OUT_OF_SCOPE closes any forged record until an explicit Owner adoption + scope-002 extension merges to main.
 */
export const SUPCTX_DECISION_SPEC = deepFreeze({
    id: 'SUP-CTX-DFR/1',
    path: 'docs/planning/adoption/pending/MDC-SUPCTX/supporting-context-decisions.v1.draft.json',
    sha256: '7fcf8b05280c852b88a3c6275e6f6f7afd14bafe383e04c768aecda7c9fea6b4',
});
export const SUPCTX_STATEMENT_IDS = Object.freeze(['S1', 'S2', 'S3', 'S4']);

/**
 * Draft supporting-star brightness profile pin & decision spec (SUP-BR-DFR/1): contract MDC-SUPBR/1.
 * INERT: DRAFT_PENDING_LEAD_SELECTION — isolated from MDC-P2BR/1 and MDC-SUPCTX/1, not in AUTHORITY_V2.genesis.json or V2_SCOPE_EXTENSIONS.
 */
export const SUPBR_PROFILE_PIN = deepFreeze({
    profileId: 'supbr-j2-wave3',
    profileVersion: 1,
    profileContentSha256: 'a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff',
    clauseSource: 'J2',
    foldInferenceId: 'INF-SUPBR-FOLD-01',
});
export const SUPBR_DECISION_SPEC = deepFreeze({
    id: 'SUP-BR-DFR/1',
    path: 'docs/planning/adoption/pending/MDC-SUPBR/supporting-brightness-decisions.v1.draft.json',
    sha256: 'c8d3fd820cf536276fa2f5bceaa10c8776d3ec28c403fef1b4cdc46ce0d9bff4',
});
export const SUPBR_STATEMENT_IDS = Object.freeze(['S1']);

/**
 * Draft supporting pair/group co-host attribution spec (SUP-GRP-DFR/1): contract MDC-SUPGRP/1.
 * INERT: DRAFT_PENDING_LEAD_SELECTION — not in AUTHORITY_V2.genesis.json or V2_SCOPE_EXTENSIONS.
 */
export const SUPGRP_DECISION_SPEC = deepFreeze({
    id: 'SUP-GRP-DFR/1',
    path: 'docs/planning/adoption/pending/MDC-SUPGRP/supporting-group-decisions.v1.draft.json',
    sha256: '1561d92a1bac7b93b5d7e5297f76fb0ee6110d09b1418f82bab84b48caeeab86',
});
export const SUPGRP_STATEMENT_IDS = Object.freeze(['S1']);

/**
 * Draft supporting operand-set spec (SUP-SET-DFR/1): contract MDC-SUPSET/1.
 * INERT: DRAFT_PENDING_LEAD_SELECTION — not in AUTHORITY_V2.genesis.json or V2_SCOPE_EXTENSIONS.
 */
export const SUPSET_DECISION_SPEC = deepFreeze({
    id: 'SUP-SET-DFR/1',
    path: 'docs/planning/adoption/pending/MDC-SUPSET/supporting-set-decisions.v1.draft.json',
    sha256: 'cb841478a20bcc9bdc107771595a8bd729c2464cf1dab835a5d248f65d044464',
});
export const SUPSET_STATEMENT_IDS = Object.freeze(['S1', 'S2', 'S3']);

export const SUP_HAO_DECISION_SPEC = deepFreeze({
    id: 'SUP-HAO-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-06/supporting-p2-hao-decisions.v1.json',
    sha256: '2913c58b56350bdfd3e9452c1d062d9ae754bc2b1850cd6b36627b564092a947',
});
export const SUP_HAO_STATEMENT_IDS = Object.freeze(['S1', 'S2']);

export const SUP_COSTAR_DECISION_SPEC = deepFreeze({
    id: 'SUP-COSTAR-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-06/supporting-costar-decisions.v1.json',
    sha256: 'be1122710c8d3a1d13ff6f4b6439b8f4a1cba7e5876d6d867a86dd1a44f04194',
});
export const SUP_COSTAR_STATEMENT_IDS = Object.freeze(['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7']);

export const SUPBR_EXT_DECISION_SPEC = deepFreeze({
    id: 'SUP-BR-EXT-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-06/supporting-brightness-ext-decisions.v1.json',
    sha256: '8538b6691f3d93799c9b8e98f53744ec646f795456e31fc0a44cb9db0fcd8bf1',
});
export const SUPBR_EXT_STATEMENT_IDS = Object.freeze(['S1', 'S2']);

export const SPEC_AUX_VAR_DECISION_SPEC = deepFreeze({
    id: 'SUP-SPEC-AUX-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-06/supporting-spec-aux-var-decisions.v1.json',
    sha256: '5e29e530312d76e4ac4f7615428cacd5600cba0c36536934e2760d0b42aff0c2',
});
export const SPEC_AUX_VAR_STATEMENT_IDS = Object.freeze(['S1', 'S2']);

export const SUP_LEVELC_DECISION_SPEC = deepFreeze({
    id: 'SUP-LEVELC-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-06/supporting-level-c-decisions.v1.json',
    sha256: '0026bd4c9a44da5cb15ea9d5316d57dcc4a51b4a2afdc15587ad6f1ebeba9509',
});
export const SUP_LEVELC_STATEMENT_IDS = Object.freeze(['S1']);

export const D2P3_DECISION_SPEC = deepFreeze({
    id: 'D2P3-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-07/d2p3-tier1-decisions.v1.json',
    sha256: '5b675094cae5c8c6ba849dfb4bdb2f736919716f93e063cf548abdbf48c06ddb',
});
export const D2P3_STATEMENT_IDS = Object.freeze(['S1']);

export const D5_DECISION_SPEC = deepFreeze({
    id: 'D5-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-07/d5-vcd-decisions.v1.json',
    sha256: 'a943c48633ae00019cb81aee49c8b5afb6b3cb727190e46588d8e8f3a93e165c',
});
export const D5_STATEMENT_IDS = Object.freeze(['S1']);

export const SUPCTX_S4_DECISION_SPEC = deepFreeze({
    id: 'SUP-CTX-S4-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-07/supctx-s4-decisions.v1.json',
    sha256: '6da16e01354cf28dd16477712a85d2729ba9f66aa00e186689f043a565a09910',
});
export const SUPCTX_S4_STATEMENT_IDS = Object.freeze(['S1', 'S2']);

export const CT13_DECISION_SPEC = deepFreeze({
    id: 'CT13-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-07/ct13-major-decisions.v1.json',
    sha256: '68d679d4165fb22e0cd4e66a77950f1d03ac2941a1fff794c468486457ca1cb3',
});
export const CT13_STATEMENT_IDS = Object.freeze(['S1', 'S2', 'S3', 'S4', 'S5']);

export const MAJ_LEVELC_DECISION_SPEC = deepFreeze({
    id: 'MAJ-LEVELC-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-07/major-levelc-decisions.v1.json',
    sha256: '2f4d64837821e4f7bf81631fce0af6167caf4b37110430563d34d7614889333c',
});
export const MAJ_LEVELC_STATEMENT_IDS = Object.freeze(['S1']);

export const D4_ENTAIL_DECISION_SPEC = deepFreeze({
    id: 'D4-ENTAIL-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-07/d4-entailment-decisions.v1.json',
    sha256: '48da22898888c9ace3f132c00599fa41d800d6c9a0380b7ad3ffe26bc5ca66ce',
});
export const D4_ENTAIL_STATEMENT_IDS = Object.freeze(['S1']);

export const D3_TUHOA_DECISION_SPEC = deepFreeze({
    id: 'D3-TUHOA-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-07/d3-tuhoa-decisions.v1.json',
    sha256: 'ef72184aff408edaa6bc0942dfa5b1ebc0bb181244c53dc7723369ba2fc37893',
});
export const D3_TUHOA_STATEMENT_IDS = Object.freeze(['S1']);

export const TINHHE_DERIVED_DECISION_SPEC = deepFreeze({
    id: 'TINHHE-DERIVED-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-07/tinhhe-derived-decisions.v1.json',
    sha256: '545bfb947aca98118b9efd2be3f5d67564991e62e15dba914c682023fd811998',
});
export const TINHHE_DERIVED_STATEMENT_IDS = Object.freeze(['S1']);

export const SCOPE006_FORM_DECISION_SPEC = deepFreeze({
    id: 'SCOPE006-FORM-DFR/2',
    path: 'docs/planning/adoption/contracts-2026-12-16/scope006-formation-decisions.v2.json',
    sha256: 'cce01a6fd020122075f06984544d1a746deb62bef7ebe86d0d91eb394ccd5aba',
});
export const SCOPE006_FORM_STATEMENT_IDS = Object.freeze(['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8']);

export const D4_SUMMARY_DECISION_SPEC = deepFreeze({
    id: 'D4-SUMMARY-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-13/d4-summary-decisions.v1.json',
    sha256: '381f3e8085573b83c441acc7324ba2a2e59f591ba721b251d7202e4a4934333e',
});
export const D4_SUMMARY_STATEMENT_IDS = Object.freeze(['S1']);

export const D5_MENH_STRUCT_DECISION_SPEC = deepFreeze({
    id: 'D5-MENH-STRUCT-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-13/d5-menh-struct-decisions.v1.json',
    sha256: '94d810696ab10a46fc9688877d4b449911fa5802ce3103f14aee13591e222e63',
});
export const D5_MENH_STRUCT_STATEMENT_IDS = Object.freeze(['S1']);

export const D7_ASSESS_DECISION_SPEC = deepFreeze({
    id: 'D7-ASSESS-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-13/d7-assess-decisions.v1.json',
    sha256: '537fa8ff173883c624ca30c061d97b15f6d3e554ad493901bf996c3785b4567f',
});
export const D7_ASSESS_STATEMENT_IDS = Object.freeze(['S1']);

export const SUP_LEVELC_V2_DECISION_SPEC = deepFreeze({
    id: 'SUP-LEVELC-DFR/2',
    path: 'docs/planning/adoption/pending/MDC-LEVELC-2/supporting-level-c-decisions.v2.json',
    sha256: 'e8868708bd46e24522fb87e5e87adb3ccbf108d99ea87c12311d7e076f176700',
});
export const SUP_LEVELC_V2_STATEMENT_IDS = Object.freeze(['S1', 'S2', 'S3', 'S4']);

export const BR_COMPLETE_DECISION_SPEC = deepFreeze({
    id: 'BR-COMPLETE-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-27/br-complete-decisions.v1.json',
    sha256: 'b1ea77b89ade7f1e130152ba8e058b6a57ada2ad47b85ca68b6232d5e85a8278',
});
export const BR_COMPLETE_STATEMENT_IDS = Object.freeze(['S1']);

export const SCOPE007_FORM_DECISION_SPEC = deepFreeze({
    id: 'SCOPE007-FORM-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-27/scope007-form-decisions.v1.json',
    sha256: '0099e05da4cd08b4a693aa21aed74d461e87a9d1fb0fbf3e26a71c0910ee1519',
});
export const SCOPE007_FORM_STATEMENT_IDS = Object.freeze(['S1']);

export const P2_SCOPE1_DECISION_SPEC = deepFreeze({
    id: 'P2-SCOPE1-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-29/p2-scope1-decisions.v1.json',
    sha256: '61bd699138069b382d6bb17e69a2e8e6f1a9e9e06589e7947a9c1c37ab0e15b6',
});
export const P2_SCOPE1_STATEMENT_IDS = Object.freeze(['S1']);

export const P2_EX1_DECISION_SPEC = deepFreeze({
    id: 'P2-EX1-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-29/p2-ex1-decisions.v1.json',
    sha256: '78d84607505c219222b91e76617d7cb70f0c6f4c0d70b79b526e7c619c0df9f6',
});
export const P2_EX1_STATEMENT_IDS = Object.freeze(['S1']);

export const CO1_NONNET_DECISION_SPEC = deepFreeze({
    id: 'CO1-NONNET-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-29/co1-nonnet-decisions.v1.json',
    sha256: 'c8b9a7e6b572158c00134d35ed3e42c0abc383e68874de44860c0981320221f6',
});
export const CO1_NONNET_STATEMENT_IDS = Object.freeze(['S1']);

// Phase 13B Scope-009 additive decision specs (INERT until AUTHORITY_V2.scope-009.json + pins + base move).
export const SCOPE009_FORM_DECISION_SPEC = deepFreeze({
    id: 'SCOPE009-FORM-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-30/scope009-form-decisions.v1.json',
    sha256: '085655baa09c0a95f9a5ee89dc3ab2226bac3a6455ac72f6a4310501adfbd4ea',
});
export const SCOPE009_FORM_STATEMENT_IDS = Object.freeze(['S1', 'S2', 'S3', 'S4', 'S5']);

export const MAJ_LEVELC_V2_DECISION_SPEC = deepFreeze({
    id: 'MAJ-LEVELC-DFR/2',
    path: 'docs/planning/adoption/contracts-2026-12-30/levelc-major-decisions.v2.json',
    sha256: '6e485d426a3d4dc61a3b8da2ed231a391b161dd16ff2f9c94b1edacfe9a1455d',
});
export const MAJ_LEVELC_V2_STATEMENT_IDS = Object.freeze(['S1', 'S2', 'S3', 'S4']);

export const MENH_RULE_E_NONNET_DECISION_SPEC = deepFreeze({
    id: 'MENH-RULE-E-NONNET-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-30/menh-rule-e-nonnet-decisions.v1.json',
    sha256: '94945fb17fa9426d2b1a0d7579910d17f531b4697b04f44039bb9fd6c3ac3401',
});
export const MENH_RULE_E_NONNET_STATEMENT_IDS = Object.freeze(['S1']);

export const P2BR_DN_EXT_DECISION_SPEC = deepFreeze({
    id: 'P2BR-DN-EXT-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-30/p2br-dn-ext-decisions.v1.json',
    sha256: 'de402d7a5220f9362c59223206e595793a80e178c490824be78f738961e346f6',
});
export const P2BR_DN_EXT_STATEMENT_IDS = Object.freeze(['S1']);

export const CT13_06_J1_SUP_DECISION_SPEC = deepFreeze({
    id: 'CT13-06-J1-SUP-DFR/1',
    path: 'docs/planning/adoption/contracts-2026-12-30/ct13-06-j1-sup-decisions.v1.json',
    sha256: '9e3d81b37c26100792abf2b9e31a402160ffd4d499e25d431740dbeefddcee2d',
});
export const CT13_06_J1_SUP_STATEMENT_IDS = Object.freeze(['S1']);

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
    // P2 operand semantics (docs/knowledge/research/chinhtinh-decisions-2/RECOMMENDED_DECISIONS.md). Bound to P2_DECISION_SPEC, not M3-DFR/1.
    contract('MDC-P2SETS', 1, 'P2-DFR-SETS/1', 'P2-SETS', 'backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_SETS.md', 'd417c5a13670de2871cffbb7514790484316fc0870620445297d6874bf750ef5', [
        { id: 'P2-JI', statements: ['S1'], requires: ['P2-KIAN'], title: 'JI-B′: 吉 / 吉星 member set, wider arm UNRESOLVED and disclosed' },
        { id: 'P2-SISHA', statements: ['S2'], requires: [], title: 'SISHA-A: 四殺 = 擎羊 陀羅 火星 鈴星, presence in the palace itself' },
        { id: 'P2-SHA', statements: ['S3'], requires: ['P2-SISHA'], title: 'SHA-A narrowed: bare 殺 after 加/見/無/有/逢 = 四殺 members' },
        { id: 'P2-XIANGSHENG-ZHI', statements: ['S4'], requires: [], title: 'SZ-A′ + SZ-C′: 相生 only at 寅; 有製 at J2:622' },
        { id: 'P2-HAO', statements: ['S5'], requires: [], title: 'HAO-A: bare 耗 in a malefic list = 大耗 or 小耗, disclosed' },
        { id: 'P2-KONG', statements: ['S6'], requires: [], title: 'KONG-A narrowed: 空 / 空亡 readings, KONG-B disclosed' },
        { id: 'P2-KIAN', statements: ['S7'], requires: [], title: 'KIAN-A modified: bare tail 見 = presence in the host palace' },
        { id: 'P2-J2-604', statements: ['S8'], requires: [], title: 'H5-A modified: attributed J2:604 notice on Tử Tức readings' },
        { id: 'P2-RECIPROCAL', statements: ['S9'], requires: [], title: 'RC-B: reciprocal pair conflicts shown together, CONTESTED' },
    ], { spec: P2_DECISION_SPEC, statementIds: P2_STATEMENT_IDS }),
    // Brightness of J2 palace clauses (owner decision OD-D1D6-P2-01). Bound to P2BR_DECISION_SPEC. The Menh key MDC-D1-D6/1#D1 is unchanged.
    contract('MDC-P2BR', 1, 'P2-DFR-BR/1', 'P2-BR', 'backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_BRIGHTNESS.md', '8a791d88616bf27dcab89a4f699f157a51cf8d05e737057125cc8e27fe7108a7', [
        { id: 'P2-BR', statements: ['S1'], requires: [], title: 'J2 palace clauses graded by W2 at the branch of the function palace holding the star (BR-BIND/1, BR-CONTEST/1 agreement-only, BR-ATTRIBUTION/1, INF-W2-FOLD-01)' },
        { id: 'P2-BR-DN', statements: ['S2'], requires: ['P2-BR'], title: 'DN-AGREE/1 + COMBINED for Thai Duong P2 clauses at Nô Bộc and Tài Bạch, 子/午 hours only' },
        { id: 'P2-D6-LABELS', statements: ['S3'], requires: [], title: 'D6-B display labels: "theo Tân Biên" for the 14 Chính Tinh, "chưa có nguồn" for the 8 unsourced rows (labels only)' },
    ], { spec: P2BR_DECISION_SPEC, statementIds: P2BR_STATEMENT_IDS }),
    // Minimal D-2 / D-4 / D-7 adoptions (docs/planning/adoption/pending/<D>/<D>.decision-record.md). Bound to D2D4D7_DECISION_SPEC.
    // INERT: not in any AUTHORITY_V2 scope (genesis or pinned extension) and no record exists, so V2_CONTRACT_OUT_OF_SCOPE closes a forged record.
    contract('MDC-D2', 1, 'D2-DFR/1', 'D2', 'docs/planning/adoption/pending/D2/D2.decision-record.md', 'f50e46fc429666eceac4ce37b4305a2598944f3613224d8fcadcb60a63643c97', [
        { id: 'D2-STRUCT', statements: ['S1'], requires: [], title: 'D2-FORMATION-AUTHORITY/v1 (D2-C/v1) with holds only lowering; source_bound-only prose tier; D2-R6/R7 display (D2P-1, D2P-4, D2P-10)' },
        { id: 'D2-DIGEST', statements: ['S2'], requires: [], title: 'definitionDigestV1: sha256 of key-sorted canonical JSON of the frozen definition (D2P-2)' },
        { id: 'D2-UNIT', statements: ['S3'], requires: ['D2-STRUCT', 'D2-DIGEST'], title: 'Formation interpretation unit bound to (definitionId, definitionDigest, passageDigest), released only under governance V2 (D2P-9)' },
    ], { spec: D2D4D7_DECISION_SPEC, statementIds: D2_STATEMENT_IDS }),
    contract('MDC-D4', 1, 'D4-DFR/1', 'D4', 'docs/planning/adoption/pending/D4/D4.decision-record.md', '2c63c38a16fe2349ea5152d637b190cfbcfb8ec75fc48fd65d81715d48b4da22', [
        { id: 'D4-A', statements: ['S1'], requires: [], title: 'D4-SYNTHESIS-METHOD/v1 (D4-A/v1): method NONE, claim references, unknown propagation, presentationOrder metadata; text and publication stay WITHHELD' },
    ], { spec: D2D4D7_DECISION_SPEC, statementIds: D4_STATEMENT_IDS }),
    contract('MDC-D7', 1, 'D7-DFR/1', 'D7', 'docs/planning/adoption/pending/D7/D7.decision-record.md', '7f1d2009bf3b559d94a30fef495abc0a9822fe0dcadeaf6ae0759228ccfa7d49', [
        { id: 'D7-LN1', statements: ['S1'], requires: [], title: 'LN-1 calculation only: LUU_THAI_TUE_QUANSHU_YEAR_BRANCH (Thai Tue year-branch pointer); no Luu Nien, no meaning' },
    ], { spec: D2D4D7_DECISION_SPEC, statementIds: D7_STATEMENT_IDS }),
    // Supporting-star contextual conventions (docs/planning/adoption/pending/MDC-SUPCTX/SUPPORTING_DECISION_CONTRACT_SUPCTX.md).
    // INERT (DRAFT_PENDING_LEAD_SELECTION): not in any AUTHORITY_V2 scope; requires Lead selection + Owner scope-002 merge to activate.
    contract('MDC-SUPCTX', 1, 'SUP-CTX-DFR/1', 'SUPCTX', 'docs/planning/adoption/pending/MDC-SUPCTX/SUPPORTING_DECISION_CONTRACT_SUPCTX.md', 'bd44ccf2a4f873e01269ea96a729060fad70058a57e9b54eac364952415f0f0c', [
        { id: 'SUP-EX1', statements: ['S1'], requires: ['SUP-ZONE'], title: 'Supporting own-entry contrary tail exclusion on favourable/neutral base in J2:553-847 (adverse bases untouched)' },
        { id: 'SUP-ZONE', statements: ['S2'], requires: [], title: 'Supporting tail zone: 加/見 host-presence (opposite UNRESOLVED, 三方 disclosed); bare 會 3-way; 見 governs 湊' },
        { id: 'SUP-SOLO', statements: ['S3'], requires: [], title: 'Supporting 獨守/單居 in J2:553-847: 3-way across 14 main + 13 named minor stars (J2:807 & essays excluded)' },
    ], { spec: SUPCTX_DECISION_SPEC, statementIds: SUPCTX_STATEMENT_IDS }),
    // Supporting-star J2-bound brightness (docs/planning/adoption/pending/MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md).
    // INERT (DRAFT_PENDING_LEAD_SELECTION): isolated from MDC-P2BR/1 and MDC-SUPCTX/1; requires Lead selection + Owner scope extension to activate.
    contract('MDC-SUPBR', 1, 'SUP-BR-DFR/1', 'SUPBR', 'docs/planning/adoption/pending/MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md', '0be2dd5c07ad7d6a955a9ec998ba9b352a1b6b9e3009b101a239da69516a07f0', [
        { id: 'SUP-BR', statements: ['S1'], requires: [], title: 'J2-bound supporting brightness for van_khuc (12 branches), kinh_duong (8 reachable), da_la (8 reachable); unmapped tokens & impossible branches UNRESOLVED' },
    ], { spec: SUPBR_DECISION_SPEC, statementIds: SUPBR_STATEMENT_IDS }),
    // Supporting pair/group co-host attribution (docs/planning/adoption/pending/MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md).
    // INERT (DRAFT_PENDING_LEAD_SELECTION): not in any AUTHORITY_V2 scope; hard-excludes DZ1485 and OD-SUP-KV-01 Point 2.
    contract('MDC-SUPGRP', 1, 'SUP-GRP-DFR/1', 'SUPGRP', 'docs/planning/adoption/pending/MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md', '1f764c7e6edcb799bbb65cceb0e16d6da35c246c1a9e473f8f80ef053f5e083d', [
        { id: 'SUP-GRP', statements: ['S1'], requires: [], title: 'CO_HOST_ONLY attribution for single-palace JOINT clauses across 10 classical co-hostable supporting pairs' },
    ], { spec: SUPGRP_DECISION_SPEC, statementIds: SUPGRP_STATEMENT_IDS }),
    // Supporting operand sets with mandatory host/co-host self-exclusion (docs/planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md).
    // INERT (DRAFT_PENDING_LEAD_SELECTION): not in any AUTHORITY_V2 scope; requires Lead selection + Owner scope extension to activate.
    contract('MDC-SUPSET', 1, 'SUP-SET-DFR/1', 'SUPSET', 'docs/planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md', 'b00a1cc0b39324ec0189b1151cccc8d8e6f4e97c632b486ed376a35ff97906f3', [
        { id: 'SUP-JI', statements: ['S1'], requires: ['SUP-ZONE'], title: 'JI-B′ supporting auspicious set with mandatory host/co-host self-exclusion; wider arm disclosed UNRESOLVED' },
        { id: 'SUP-SISHA', statements: ['S2'], requires: ['SUP-ZONE'], title: 'SISHA-A supporting Four Malefics in host palace with mandatory host/co-host self-exclusion' },
        { id: 'SUP-SHA', statements: ['S3'], requires: ['SUP-SISHA'], title: 'SHA-A narrowed bare 殺/煞 with mandatory host/co-host self-exclusion' },
    ], { spec: SUPSET_DECISION_SPEC, statementIds: SUPSET_STATEMENT_IDS }),
    // Cluster-94 supporting contracts (OD-DOM-CLUSTERS-94-01) and clean-room Level C derived regime (MDC-LEVELC/1), staged in scope-004.
    contract('MDC-P2-HAO', 1, 'SUP-HAO-DFR/1', 'P2-HAO', 'docs/planning/adoption/contracts-2026-12-06/SUPPORTING_DECISION_CONTRACT_P2_HAO.md', '3e299330fe6defbe53fc98ebd71c8677b00e7010ce49fbecbda75bced493734e', [
        { id: 'OD-P2-HAO-01', statements: ['S1'], requires: [], title: 'Option B strict Bac Si ring dai_hao / tieu_hao binding on reachable J2 cells and J2:642 separable tai_bach clauses, with mandatory HAO-B disclosure and 0 explicit units on the 7 wholly impossible Hao cells.' },
        { id: 'GATE-P2-HAO-IDENTITY-05', statements: ['S2'], requires: ['OD-P2-HAO-01'], title: 'Deterministic Bac Si dai_hao / tieu_hao identity leaf evaluation in P2 supporting ASTs; Hao Shi (J2:528) and Wikisource tu_tuc remain fail-closed.' },
    ], { spec: SUP_HAO_DECISION_SPEC, statementIds: SUP_HAO_STATEMENT_IDS }),
    contract('MDC-COSTAR', 1, 'SUP-COSTAR-DFR/1', 'SUP-COSTAR', 'docs/planning/adoption/contracts-2026-12-06/SUPPORTING_DECISION_CONTRACT_COSTAR.md', 'f581917af7690b04bd19b78c1ba5b7903880e558414cba0736d54616e8f9a5ac', [
        { id: 'OD-COSTAR-PAIRING-01', statements: ['S1'], requires: [], title: 'Cluster-2 supporting co-star pairing umbrella with fail-closed secondary leaf guards.' },
        { id: 'OD-P3-COSTARS', statements: ['S2'], requires: ['OD-COSTAR-PAIRING-01'], title: 'J2 supporting+major co-star scope preserving uncropped J2:596 Limb 3 and keeping birth-geography UNRESOLVED.' },
        { id: 'OD-Q1-COSTAR-01', statements: ['S3'], requires: ['OD-COSTAR-PAIRING-01'], title: 'Q1-C1-A strict entry-head major binding with disjunctive SUP-SISHA encoding on Q1b.' },
        { id: 'OD-SUP-VERB-HAO-01', statements: ['S4'], requires: ['OD-COSTAR-PAIRING-01'], title: 'Per-token binding for dong/dac-dong (same_palace), huu/phung/ngo (SUP-ZONE), and hao_ky ({dai_hao,tieu_hao} or L-10 Hoa Ky); corrupt/refused tokens stay UNRESOLVED.' },
        { id: 'GEOMETRIC-DIA-KIEP-INVARIANT', statements: ['S5'], requires: ['OD-COSTAR-PAIRING-01'], title: 'Verified 1,440-state geometric co-occupancy invariant for Dia Khong/Dia Kiep and Ta Phu/Huu Bat.' },
        { id: 'OD-SUP-THAN-01', statements: ['S6'], requires: ['OD-COSTAR-PAIRING-01'], title: 'Non-conflated Menh vs than_cu_palace AST separation on pure-J2 clauses; T1 and WS1 clauses remain held.' },
        { id: 'OD-SUP-J3-COMPOUND-PALACE-01', statements: ['S7'], requires: ['OD-COSTAR-PAIRING-01'], title: 'Single-palace split of J3:566 Tai-Phuc couplet (not selected under Option A fail-closed).' },
    ], { spec: SUP_COSTAR_DECISION_SPEC, statementIds: SUP_COSTAR_STATEMENT_IDS }),
    contract('MDC-SUPBR-EXT', 1, 'SUP-BR-EXT-DFR/1', 'SUPBR-EXT', 'docs/planning/adoption/contracts-2026-12-06/SUPPORTING_DECISION_CONTRACT_SUPBR_EXT.md', 'cf400bedfbbff6d43137f7b519c1dd297376c4667286119f6b26200a7de5f4e2', [
        { id: 'OD-SUPBR-EXT-01', statements: ['S1'], requires: [], title: 'Option A fail-closed UNRESOLVED for non-J2-table supporting brightness and Xian-Gong; zero starStatus.json or synthetic W17 brightness tables.' },
        { id: 'OD-SUP-QUANTITY-01', statements: ['S2'], requires: [], title: 'Numeric threshold invention for Zhong-Ji-Xing / Ji-Xing-Duo (not selected under Option A fail-closed).' },
    ], { spec: SUPBR_EXT_DECISION_SPEC, statementIds: SUPBR_EXT_STATEMENT_IDS }),
    contract('MDC-SPEC-AUX-VAR', 1, 'SUP-SPEC-AUX-DFR/1', 'SPEC-AUX-VAR', 'docs/planning/adoption/contracts-2026-12-06/SUPPORTING_DECISION_CONTRACT_SPEC_AUX_VAR.md', '5faa2d4d01328f28e84974f0d466acd782ce51aed60d56665e727524318d6ac2', [
        { id: 'OD-SPEC-AUX-VAR-01', statements: ['S1'], requires: [], title: 'Option A pure-J2 special auxiliary and preamble resolution while keeping R1C polarity inversions and San-Gong/Zi-Gong homographs fail-closed.' },
        { id: 'GATE-EDITION-VARIANT-04', statements: ['S2'], requires: [], title: 'Single-edition resolution of R1C female polarity inversions and Fawei homographs (not selected under Option A).' },
    ], { spec: SPEC_AUX_VAR_DECISION_SPEC, statementIds: SPEC_AUX_VAR_STATEMENT_IDS }),
    contract('MDC-LEVELC', 1, 'SUP-LEVELC-DFR/1', 'SUP-LEVELC', 'docs/planning/adoption/contracts-2026-12-06/SUPPORTING_DECISION_CONTRACT_LEVELC.md', '53fd7346bca4384f84cf2c569c69a86a99e661167fabe317ef55a4ee17777699', [
        { id: 'OD-SUP-DERIVED-01', statements: ['S1'], requires: [], title: 'Authorize clean-room Level C controlled derived supporting-star contextual units across uncovered mathematically reachable cells, strictly subordinate to explicit_rule precedence and independent carbon-high-editorial review.' },
    ], { spec: SUP_LEVELC_DECISION_SPEC, statementIds: SUP_LEVELC_STATEMENT_IDS }),
    // Phase 3 Scope-005 contracts (OD-DOM-PHASE3-SCOPE005-01 / OD-DEL-CARBON-PHASE3-01).
    contract('MDC-D2P3', 1, 'D2P3-DFR/1', 'D2P3', 'docs/planning/adoption/contracts-2026-12-07/DECISION_CONTRACT_D2P3.md', 'fee797cef854f82d677683cbca3d38d02812c3e735b2677874b1658e88c54b32', [
        { id: 'D2P-3', statements: ['S1'], requires: [], title: 'Capability-gated Tier-1 formation tie-break allowlist strictly keyed by exact (definitionId, definitionDigestV1) for FD-V07A, FD-V12A, and FD-V55A only; FD-V07B/V12B/V55B, formulaComparison CONFLICT, impossible/blocked combos, and capture_bound definitions stay locked; OD-SRC-TB-01 zero new text.' },
    ], { spec: D2P3_DECISION_SPEC, statementIds: D2P3_STATEMENT_IDS }),
    contract('MDC-D5', 1, 'D5-DFR/1', 'D5', 'docs/planning/adoption/contracts-2026-12-07/DECISION_CONTRACT_D5.md', '6ae55d13842facfa0f66c34d1ff083d053c7d5546e08e25690a6f91b59cb31a5', [
        { id: 'D5-1A', statements: ['S1'], requires: [], title: 'Narrow D5-1A R_SECTION 31-star roster for D5-S1 tu_tuc only, checking both marker star category and palace isTuan/isTriet so all 5,090 Tuan/Triet states hold UNRESOLVED; J2:602 bounded secondary-transcription acceptance (sourceAuthentication UNRESOLVED, expertVerified false); borrowedStarsMutateOccupancy false; D5-S1b/S2/S3 WITHHELD.' },
    ], { spec: D5_DECISION_SPEC, statementIds: D5_STATEMENT_IDS }),
    contract('MDC-SUPCTX-S4', 1, 'SUP-CTX-S4-DFR/1', 'SUPCTX-S4', 'docs/planning/adoption/contracts-2026-12-07/DECISION_CONTRACT_SUPCTX_S4.md', '5401451996ff1b10e7c524a1c94ad48410afccb889e38101730f8b8d3bbf98c4', [
        { id: 'SUP-XIANGSHENG', statements: ['S1'], requires: [], title: 'Supporting 相生 at 寅 (branch 3) only for single-element J2 stars where SZ-A and SZ-B agree, cleanly re-homed from MDC-SUPCTX/1 into append-only MDC-SUPCTX-S4/1.' },
        { id: 'PRE553-MENH', statements: ['S2'], requires: [], title: 'Bounded natal menh essay binding (J2:393-509) for 8 Menh supporting stars (plus dia_kiep/dia_khong non-overlapping clauses), never overriding FORBIDDEN_BRIGHTNESS_5, Xian-Gong, Shen-Ming, birth-region, quantity, VH-1..3, or Xian-Chong.' },
    ], { spec: SUPCTX_S4_DECISION_SPEC, statementIds: SUPCTX_S4_STATEMENT_IDS }),
    contract('MDC-CT13', 1, 'CT13-DFR/1', 'CT13', 'docs/planning/adoption/contracts-2026-12-07/DECISION_CONTRACT_CT13.md', '973caf827653b17bba34c11824952c36124abe16aa9b82b964f17cf73ab4a778', [
        { id: 'OD-CT13-01', statements: ['S1'], requires: [], title: 'Extend P2-BR-DN (Ty/Ngo hours only) to huynh_de, tu_tuc, and tat_ach thai_duong clauses with tu_tuc night Ty exclusion, J2:604 notice integrity, Suu variant exclusion, and L-10/v2_f0012 fail-closed bounds.' },
        { id: 'OD-CT13-02', statements: ['S2'], requires: [], title: 'Pure-J2:585 phu_the:thai_am disjunctive hao_ky ({dai_hao, tieu_hao} union L-10 unanimous hoa_ky) with zero positive claim from corrupt Fu-Tong-Tong token.' },
        { id: 'OD-CT13-04', statements: ['S3'], requires: [], title: 'thien_di:liem_trinh J2:693 P2-SANFANG conservative exclusion superset with asymmetric unlisted-malefic abstention (UNRESOLVED on unlisted minor malefics, never false APPLIES) and non-certain-mortality framing.' },
        { id: 'CO1-REPORT-BOTH', statements: ['S4'], requires: [], title: 'CO-1 REPORT_BOTH side-by-side non-netting disclosure for isolated r2 successor of P2:liem_trinh:quan_loc:1 preserving frozen batch-1 block and 0 drift on released :2 atomic pair.' },
        { id: 'OPENING-BEARING', statements: ['S5'], requires: [], title: 'Isolated non-mutating successor channel for 5 P2M3:pha_quan:menh units (04a, 05, 07, 12, 14) resolving OPENING-BEARING while preserving H-P2-1, DSP-61/64, R-P1-2, and D-1/D-3/Sha fail-closed gates.' },
    ], { spec: CT13_DECISION_SPEC, statementIds: CT13_STATEMENT_IDS }),
    contract('MDC-LEVELC-MAJOR', 1, 'MAJ-LEVELC-DFR/1', 'MAJ-LEVELC', 'docs/planning/adoption/contracts-2026-12-07/DECISION_CONTRACT_LEVELC_MAJOR.md', '16b540af67da54c673f10c82a6e7e9ec86fda77fa87309478ee169356350616c', [
        { id: 'OD-MAJ-DERIVED-01', statements: ['S1'], requires: [], title: 'Clean-room J1/Lop van dap-stripped, non-Menh-bound Major structural derived fallback reconciling OD-CT13-06 Option A to typed derived_rule with strict explicit_rule precedence and truthful UI badge copy.' },
    ], { spec: MAJ_LEVELC_DECISION_SPEC, statementIds: MAJ_LEVELC_STATEMENT_IDS }),
    contract('MDC-D4-ENTAIL', 1, 'D4-ENTAIL-DFR/1', 'D4-ENTAIL', 'docs/planning/adoption/contracts-2026-12-07/DECISION_CONTRACT_D4_ENTAIL.md', '248dd117c1cace6ec7ebc61a64c911d65a56d5b4f9c90bc043c0ef012418d22e', [
        { id: 'D4-ENTAILMENT-V1', statements: ['S1'], requires: [], title: 'Structural-only D4-ENTAILMENT/v1 claim-reference bridge (eligibleForText false, publication WITHHELD, method NONE, scoring NONE, netting false, winner null), strictly separated from D4-TRACEABLE-SUMMARY/v1.' },
    ], { spec: D4_ENTAIL_DECISION_SPEC, statementIds: D4_ENTAIL_STATEMENT_IDS }),
    contract('MDC-D3-TUHOA', 1, 'D3-TUHOA-DFR/1', 'D3-TUHOA', 'docs/planning/adoption/contracts-2026-12-07/DECISION_CONTRACT_D3_TUHOA.md', 'de42c372b680dce07906b7889ddcc479d40cff85bc012eb2b01262e9585365dc', [
        { id: 'OD-D3-TUHOA-AB', statements: ['S1'], requires: [], title: 'Natal-only Tu Hoa Option A+B (layer NATAL only, tuHoaMap.json unchanged, that_sat 0, disputed/Kham Thien slots UNRESOLVED, 4 J2:520-552 essays fenced non-evaluative general library), topology-only Phi Tinh, isolated Lai Nhan, DV-5 winner null, Dau Quan and NGUYET_HAN BLOCKED, datedEventProblems === 0.' },
    ], { spec: D3_TUHOA_DECISION_SPEC, statementIds: D3_TUHOA_STATEMENT_IDS }),
    contract('MDC-TINHHE-DERIVED', 1, 'TINHHE-DERIVED-DFR/1', 'TINHHE-DERIVED', 'docs/planning/adoption/contracts-2026-12-07/DECISION_CONTRACT_TINHHE_DERIVED.md', '037ca1d9bcc045cd9a2231173c36d2b781f9c18d78f53b35bd9dc145fb8ba5cf', [
        { id: 'OD-TINHHE-DERIVED-01', statements: ['S1'], requires: [], title: 'Two-regime 60 Tinh He separation: Regime D-A explicit machine-verified non-falsified (systemId, lineSpan) allowlist plus Regime D-B clean-room derived with explicitTrungChauPrintVerified false, SB_ZZ quarantined, phu_mau/no_boc/huynh_de locked at 0/60, and SYS_09_thai_am_巳亥 geometry fix.' },
    ], { spec: TINHHE_DERIVED_DECISION_SPEC, statementIds: TINHHE_DERIVED_STATEMENT_IDS }),
    // Phase 5A/5B/5C Scope-006 staged extensions (INERT: PROPOSED_AWAITING_OWNER_ADOPTION; NOT in adoptionPins.v2.json).
    // Immutable 2026-12-13 MDC-SCOPE006-FORM/1 baseline files remain untouched on disk; MDC-SCOPE006-FORM/2 is registered here to keep #S6-* decision IDs unique.
    contract('MDC-SCOPE006-FORM', 2, 'SCOPE006-FORM-DFR/2', 'SCOPE006-FORM', 'docs/planning/adoption/contracts-2026-12-16/DECISION_CONTRACT_SCOPE006_FORM_V2.md', '18746265917af831da157b3ed1dbb6795b3b0787b46b5bc113844100d9c86d77', [
        { id: 'S6-D2P3-EXT', statements: ['S1'], requires: [], title: 'Bounded (definitionId, definitionDigestV1) allowlist beyond {FD-V07A,FD-V12A,FD-V55A} strictly separating Category-B delegated tie-breaks/identical-AST pairs from Category-C substantive Owner rulings with winner: null preserved.' },
        { id: 'S6-D2P5-HOIHOP', statements: ['S2'], requires: [], title: 'CONV-HOI-HOP-ZONE = tam_phuong_tu_chinh on Category-C combo_27 (tam_hop 0/518,400 impossible) and combo_03 with mandatory tam_hop school disclosure and Thien Di near-miss witness; CONV-CHIEU-ZONE and CONV-HOP-CHIEU-ZONE stay UNAPPROVED.' },
        { id: 'S6-D2P7-PREFACE', statements: ['S3'], requires: [], title: 'Reconciled D2-R4 non-gating preface and caveat boundaries across 12 formations (Category-B 5 vs Category-C 7) without fabricating closed star sets.' },
        { id: 'S6-D2P8-OPS', statements: ['S4'], requires: [], title: 'Decomposed AST operand allowlist rejecting global D2P-8 unlock across 26 D2P-8 formations (Category-B 14 vs Category-C 12): EXT-01, EXT-04, EXT-08, and non-gating Q-19.5 warning.' },
        { id: 'S6-D1-MENH', statements: ['S5'], requires: [], title: 'Apply w2-iztro-juan2 brightness strictly to Menh-anchored W1 formation leaves (Category-B dinggui-22, dingpin-06, additive combo_58 W3-W1-COMBO_58), failing closed CONTESTED on BR-CONTEST cells and keeping non-Menh brightness BLOCKED.' },
        { id: 'S6-D3-NATAL', statements: ['S6'], requires: [], title: 'All-5-profile D3_PROFILE_ORDER unanimity across 9 NATAL Tu Hoa / stars_in_zone formation entries (Category-B 6 vs Category-C 3).' },
        { id: 'S6-SP01-KONG', statements: ['S7'], requires: [], title: 'Target-palace (Tuan || Triet || Dia Khong) when markersKnown === true across 8 Kong Vong formations (Category-B 4 vs Category-C 4); D5 5,090 Tuan/Triet states stay UNRESOLVED.' },
        { id: 'S6-EXT07-OFFSET', statements: ['S8'], requires: [], title: 'Non-zero mod-12 relative_offset_branch per audited definition for Category-C dingfu-02 (CONTESTED, winner: null) and dinggui-08 (CW-62 held blocked pending OD-S6-DINGGUI08-01 Option A).' },
    ], { spec: SCOPE006_FORM_DECISION_SPEC, statementIds: SCOPE006_FORM_STATEMENT_IDS }),
    contract('MDC-D4-SUMMARY', 1, 'D4-SUMMARY-DFR/1', 'D4-SUMMARY', 'docs/planning/adoption/contracts-2026-12-13/DECISION_CONTRACT_D4_SUMMARY.md', '2666390abc4002a0bfe3c5239db65788d2b6bdeb4ec8c5d7742a18c8cc482926', [
        { id: 'D4-SUMMARY-V1', statements: ['S1'], requires: ['D4-A', 'D4-ENTAILMENT-V1'], title: 'Traceable public structural evidence index across 6+1 axes (SYNTH-AX-01..07) and 7 themes over released units only (method NONE, scoring NONE, netting false, winner null, <= 256 KiB).' },
    ], { spec: D4_SUMMARY_DECISION_SPEC, statementIds: D4_SUMMARY_STATEMENT_IDS }),
    contract('MDC-D5-MENH-STRUCT', 1, 'D5-MENH-STRUCT-DFR/1', 'D5-MENH-STRUCT', 'docs/planning/adoption/contracts-2026-12-13/DECISION_CONTRACT_D5_MENH_STRUCT.md', '95303f471083043eda47a58be1f909231329c6888b5ad79caf88c4e95e6ea11f', [
        { id: 'D5-MENH-STRUCT-V1', statements: ['S1'], requires: [], title: 'Zero-borrowing Menh VCD geometry pointers and 4-school dispute attribution only (D5-S2 borrowing, occupancy mutation, and brightnessAtEmptyBranch stay BLOCKED/WITHHELD).' },
    ], { spec: D5_MENH_STRUCT_DECISION_SPEC, statementIds: D5_MENH_STRUCT_STATEMENT_IDS }),
    contract('MDC-D7-ASSESS', 1, 'D7-ASSESS-DFR/1', 'D7-ASSESS', 'docs/planning/adoption/contracts-2026-12-13/DECISION_CONTRACT_D7_ASSESS.md', '1b2cef1a5da012375978e6c19514512057fd7457748a0a73936b60b8f8d78338', [
        { id: 'D7-ASSESS-V1', statements: ['S1'], requires: ['D7-LN1', 'OD-D3-TUHOA-AB'], title: 'Bounded structural temporal assessment (b3.temporal-assessment/1, <= 128 KiB, datedEventProblemsCount === 0) exposing only LUU_THAI_TUE_QUANSHU_YEAR_BRANCH, DV-5 parallel DV-1/DV-4, and NATAL_NOT_PERIOD_BOUND L-10 Tu Hoa markers.' },
    ], { spec: D7_ASSESS_DECISION_SPEC, statementIds: D7_ASSESS_STATEMENT_IDS }),
    contract('MDC-LEVELC', 2, 'SUP-LEVELC-DFR/2', 'SUP-LEVELC-V2', 'docs/planning/adoption/pending/MDC-LEVELC-2/DECISION_CONTRACT_MDC_LEVELC_2.md', '5416c9ed9f6e8d08f95a1edecb5210e7cf3fe9a385f6388c50a0dcfdf650d38d', [
        { id: 'OD-SUP-FALLBACK-01', statements: ['S1'], requires: [], title: 'Controlled derived_fallback strictly when explicitResults.length > 0 && explicitResults.every(r => r.conventionFree === true && r.result === DOES_NOT_APPLY), typed regime derived_fallback (explicitRulePresent: false), never replacing an applicable explicit_rule.' },
        { id: 'OD-SUP-FALLBACK-PEER-01', statements: ['S2'], requires: ['OD-SUP-FALLBACK-01'], title: 'Preserve isFormationRecord / formation_peer non-suppressing coexistence in v3Runtime.js with peerPolicy { precedence: NONE, netting: false, suppression: false, polarityRead: false }.' },
        { id: 'OD-SUP-FALLBACK-CLEANROOM-01', statements: ['S3'], requires: ['OD-SUP-FALLBACK-01'], title: 'Concise clean-room template constraints on governed :1 cards (< 600 words, OD-SRC-TB-01 zero Tan Bien prose, OD-INTERP-01/02 polarity preservation, Rule G non-certainty, zero scoring, fresh b3-release-policy/3 reviews).' },
        { id: 'OD-SUP-FALLBACK-NEGCTRL-01', statements: ['S4'], requires: ['OD-SUP-FALLBACK-01'], title: 'Unconditionally block derived_fallback on EXCLUDED, undetermined, CONTESTED, UNRESOLVED, or not_evaluable; preserve truthful no_applicable / not_evaluable responses.' },
    ], { spec: SUP_LEVELC_V2_DECISION_SPEC, statementIds: SUP_LEVELC_V2_STATEMENT_IDS }),
    // Wave 11 Scope-007 additive contracts (MDC-BR-COMPLETE/1 and separate-prefix MDC-SCOPE007-FORM/1).
    contract('MDC-BR-COMPLETE', 1, 'BR-COMPLETE-DFR/1', 'BR-COMPLETE', 'docs/planning/adoption/contracts-2026-12-27/DECISION_CONTRACT_BR_COMPLETE_V1.md', 'ac0329962cdf1f9269cec884536547618ccbf3938ab14345be08bb7716861a19', [
        { id: 'BR-MV-PAIR', statements: ['S1'], requires: ['D1'], title: 'Capability-gated exact 2-element ordered ["M","V"] -> { form: "WORDS", words: ["廟","旺"], negated: false } decoding across both d1Brightness.js call sites (non-P2-DN leaves only); preserves BR-CONTEST, QBR01A, DN-AGREE/1, LI_LIYI, and DEAD_MAJOR_UNIT_ALLOWLIST size 2.' },
    ], { spec: BR_COMPLETE_DECISION_SPEC, statementIds: BR_COMPLETE_STATEMENT_IDS }),
    contract('MDC-SCOPE007-FORM', 1, 'SCOPE007-FORM-DFR/1', 'SCOPE007-FORM', 'docs/planning/adoption/contracts-2026-12-27/DECISION_CONTRACT_SCOPE007_FORM_V1.md', '8744ad3b626d6386f4d88c6c3dbaf46704805626b4305380a3ba0e7fac683ba6', [
        { id: 'S7-DINGGUI08-CW62', statements: ['S1'], requires: [], title: 'Additive single-condition W3-DISP-22-DINGGUI_08_V2 ([thien_ma, thien_tuong]@menh AND loc_ton@(menh+1), PHASE5B_MING_W1, quantifier all, offset 1, hoa_loc removed) under separate contract prefix MDC-SCOPE007-FORM/1.' },
    ], { spec: SCOPE007_FORM_DECISION_SPEC, statementIds: SCOPE007_FORM_STATEMENT_IDS }),
    // Phase 10B Scope-008 additive contracts (MDC-P2-SCOPE1/1, MDC-P2-EX1/1, MDC-CO1-NONNET/1).
    contract('MDC-P2-SCOPE1', 1, 'P2-SCOPE1-DFR/1', 'P2-SCOPE1', 'docs/planning/adoption/contracts-2026-12-29/DECISION_CONTRACT_P2_SCOPE1_V1.md', '5299c97c914b4ece017c1f09708023feb6be6215126bbe991e7c1e8e7d5fd27b', [
        { id: 'P2-SCOPE1-LISTED-PAIR-NEG', statements: ['S1'], requires: [], title: 'Capability-gated non-Menh J2:553-847 listed-pair negative settlement (DOES_NOT_APPLY only) clearing decisive SCOPE-1 ADD alternatives on complete COMPUTED charts while preserving all 35 NM-S1-B unlisted co-hosts as UNRESOLVED, Menh V1 isolation (MDC-D8A/1#D8A-SOLO), positive servedUnder meta.decisions, and 0 derived_fallback activations.' },
    ], { spec: P2_SCOPE1_DECISION_SPEC, statementIds: P2_SCOPE1_STATEMENT_IDS }),
    contract('MDC-P2-EX1', 1, 'P2-EX1-DFR/1', 'P2-EX1', 'docs/planning/adoption/contracts-2026-12-29/DECISION_CONTRACT_P2_EX1_V1.md', '7c37aec729fa3b6950805c5a1236e3fcf6a31235709f222892e33e5b95dc00ff', [
        { id: 'P2-EX1-ENTRY-TAIL-EXCL', statements: ['S1'], requires: [], title: 'Capability-gated non-Menh J2:553-847 ENTRY_LEVEL adverse-tail EXCLUDED settlement (PAIR_LEVEL/NO_TAIL only; wholly excluding ENTRY_LEVEL-alternative competing-count units such as P2:cu_mon:tu_tuc:2) with per-profile L-10 convention union, 0 manufactured APPLIES, and preserved MDC-LEVELC/2 EXCLUDED fallback block.' },
    ], { spec: P2_EX1_DECISION_SPEC, statementIds: P2_EX1_STATEMENT_IDS }),
    contract('MDC-CO1-NONNET', 1, 'CO1-NONNET-DFR/1', 'CO1-NONNET', 'docs/planning/adoption/contracts-2026-12-29/DECISION_CONTRACT_CO1_NONNET_V1.md', '90d4af25717eafd8157d1f3ef883bf54f9202691592e817e398d401f0664503e', [
        { id: 'CO1-OPPOSING-NONNET', statements: ['S1'], requires: [], title: 'Additive 11-palace non-Menh J2 bidirectional non-netting channel (netting:false, scoring:NONE, winner:null, order-invariant, solo/co-host/opposite strictly separated) with zero in-place waiver of the 162 frozen single-star CO-1 units, mandatory top-level exclusionSourceLines verification, clean-slate ordinal + atomic retirement anti-peer-shift discipline, and fresh b3-release-policy/3 editorial review.' },
    ], { spec: CO1_NONNET_DECISION_SPEC, statementIds: CO1_NONNET_STATEMENT_IDS }),
    // Phase 13B Scope-009 additive contracts (INERT in Commit 1: not yet in AUTHORITY_V2.scope-009.json or adoptionPins.v2.json).
    contract('MDC-SCOPE009-FORM', 1, 'SCOPE009-FORM-DFR/1', 'SCOPE009-FORM', 'docs/planning/adoption/contracts-2026-12-30/DECISION_CONTRACT_SCOPE009_FORM_V1.md', '39e801abe0282dab202e024e4fc091cd1ee338a184fc5502b9efc947f193cd49', [
        { id: 'S9-HOIHOP-TPTC', statements: ['S1'], requires: [], title: 'Bind CONV-HOI-HOP-ZONE = tam_phuong_tu_chinh strictly for FD-06 (combo_03) and FD-P3-27 (combo_27, held UNRESOLVED on MANY_BAD); keep CONV-CHIEU-ZONE and CONV-HOP-CHIEU-ZONE permanently UNAPPROVED.' },
        { id: 'S9-PREFACE-BREAKERS', statements: ['S2'], requires: [], title: 'Classify W3-DISP-24-DINGFU_02 companion auspicious caveat as non-gating while keeping breaking and defining undefined_set leaves fail-closed UNRESOLVED/WITHHELD on FD-01, FD-P3-27, and W3-GATED-04-DINGGUI-01 (zero 7-star fabrication; zero FD-01_V2 from span.txt).' },
        { id: 'S9-BARE-LOC-TON', statements: ['S3'], requires: [], title: 'Authorize Ming W1 bare Loc = loc_ton solely for W3-PURE-06-DINGFU-03 (tai_loc_giap_ma:1, held until Wave 13G editorial review) with Hoa Loc competing-reading disclosure; keep Tan Bien FD-P3-25 CONTESTED/UNRESOLVED/WITHHELD (winner: null).' },
        { id: 'S9-MULTI-SCHOOL-CONTESTED', statements: ['S4'], requires: [], title: 'Authorize bounded multi-school disclosure & S6-D2P3-EXT tie-break (winner: null, netting: false) for W3-GATED-01-COMBO_15, W3-DISP-23-DINGGUI_25, FD-V11A, and menh-VCD-only FD-V05A & FD-V38B (gated on SEC-03 + A-CORR-04; quan_loc WITHHELD); keep W3-DISP-24-DINGFU_02 CONTESTED/WITHHELD.' },
        { id: 'S9-COMBO19-MENH-ANCHOR', statements: ['S5'], requires: [], title: 'Authorize bounded target: menh anchor for FD-P3-19 (combo_19 Loc Ma Giao Tri) with mandatory q3-t1-ma.txt (3.30. Thien Ma) omission and non-netting companion-breaker disclosure.' },
    ], { spec: SCOPE009_FORM_DECISION_SPEC, statementIds: SCOPE009_FORM_STATEMENT_IDS }),
    contract('MDC-LEVELC-MAJOR', 2, 'MAJ-LEVELC-DFR/2', 'MAJ-LEVELC-V2', 'docs/planning/adoption/contracts-2026-12-30/DECISION_CONTRACT_LEVELC_MAJOR_V2.md', 'b48af9bd194f3f6e80d883677c0fbd946cdc810c51e1b59a553dc7a2f85b8612', [
        { id: 'OD-MAJ-FALLBACK-01', statements: ['S1'], requires: [], title: 'Controlled major derived_fallback strictly when all 4 MDC-LEVELC-MAJOR/2 keys are active in AUTHORITY_V2 and explicitResults.length > 0 && explicitResults.every(r => r.conventionFree === true && r.result === DOES_NOT_APPLY), typed regime derived_fallback (explicitRulePresent: false).' },
        { id: 'OD-MAJ-FALLBACK-PEER-01', statements: ['S2'], requires: ['OD-MAJ-FALLBACK-01'], title: 'Preserve formation_peer non-suppression and align all 9 backend regime consumers so major derived_fallback never enters explicitCellKeys.' },
        { id: 'OD-MAJ-FALLBACK-CLEANROOM-01', statements: ['S3'], requires: ['OD-MAJ-FALLBACK-01'], title: 'Keep v3Policy.js pure/zero-I/O and lift MAJOR_LEVELC_OVERLAP_HELD strictly per cell once :1 moves off all 8 frozen pre-fallback digests onto an AI-reviewed concise complement revision (< 600 words, zero absence-claim match across all servedTexts).' },
        { id: 'OD-MAJ-FALLBACK-NEGCTRL-01', statements: ['S4'], requires: ['OD-MAJ-FALLBACK-01'], title: 'Unconditionally block major derived_fallback on EXCLUDED, undetermined (EX-1/CO-1), CONTESTED, UNRESOLVED, or not_evaluable; preserve truthful no_applicable / not_evaluable responses.' },
    ], { spec: MAJ_LEVELC_V2_DECISION_SPEC, statementIds: MAJ_LEVELC_V2_STATEMENT_IDS }),
    contract('MDC-MENH-RULE-E-NONNET', 1, 'MENH-RULE-E-NONNET-DFR/1', 'MENH-RULE-E-NONNET', 'docs/planning/adoption/contracts-2026-12-30/DECISION_CONTRACT_MENH_RULE_E_NONNET_V1.md', '0ca13df4274ddac4b804879e2129dacc56f659512dc102a7f93ed78ff019fcb8', [
        { id: 'OD-MENH-RULE-E-NONNET-01', statements: ['S1'], requires: [], title: 'Non-netting side-by-side serving (netting: false, scoring: NONE, winner: null) of Menh STAR_PLACEMENT CONTESTED units strictly under 5 invariants (I1)-(I5) with transitive CO_RELEASED_PEERS_REQUIRED closure (zero dual-disclosure bypass for unreleased peers); P2M3:pha_quan:menh:25 and OD-PP-1 rejected units stay fail-closed.' },
    ], { spec: MENH_RULE_E_NONNET_DECISION_SPEC, statementIds: MENH_RULE_E_NONNET_STATEMENT_IDS }),
    contract('MDC-P2BR-DN-EXT', 1, 'P2BR-DN-EXT-DFR/1', 'P2BR-DN-EXT', 'docs/planning/adoption/contracts-2026-12-30/DECISION_CONTRACT_P2BR_DN_EXT_V1.md', '75325a1c6990b552a714d6b9ae9d3fa73e0ed5824d813f6647601329469c5e9b', [
        { id: 'OD-P2BR-DN-TY-NGO-3PAL-01', statements: ['S1'], requires: [], title: 'Extend unaltered DN-AGREE/1 (Ty/Ngo hours only; 0 change to 10 intermediate hours DN_BOUNDARY_OPEN) + combinedThaiDuongLeaf strictly to {phu_the, dien_trach, phu_mau}, explicitly excluding quan_loc, forbidding [M]->[M,V] inflation, and requiring MDC-P2-SCOPE1 separation + verbatim SECTION_SCOPE_NOTICES.phu_mau + J2:818 non-evaluation disclosure.' },
    ], { spec: P2BR_DN_EXT_DECISION_SPEC, statementIds: P2BR_DN_EXT_STATEMENT_IDS }),
    contract('MDC-CT13-06-J1-SUP', 1, 'CT13-06-J1-SUP-DFR/1', 'CT13-06-J1-SUP', 'docs/planning/adoption/contracts-2026-12-30/DECISION_CONTRACT_CT13_06_J1_SUP_V1.md', '398f360de1a7f8f9f226f43b9dca0b4f9d249d76e6ddba2c4e407d409d52e67c', [
        { id: 'OD-J1-IZTRO-SUP-EXCERPTS-01', statements: ['S1'], requires: [], title: 'Authorize P2 natal supporting-star explicit units strictly for 5 verified clean clause groups (7 per-star units) from committed MIT iztro@2f00e2ab qa-assistants-excerpt.txt and juan1-fawei-excerpt.txt with TPTC guards, CO_HOST_ONLY bounds, and mandatory same-PR complement revisions on dia_khong/dia_kiep:phuc_duc:1; keep j1-contract-proposal.v1.json byte-identical/INERT.' },
    ], { spec: CT13_06_J1_SUP_DECISION_SPEC, statementIds: CT13_06_J1_SUP_STATEMENT_IDS }),
]);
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
    P2_JI: 'MDC-P2SETS/1#P2-JI',
    P2_SISHA: 'MDC-P2SETS/1#P2-SISHA',
    P2_SHA: 'MDC-P2SETS/1#P2-SHA',
    P2_XIANGSHENG_ZHI: 'MDC-P2SETS/1#P2-XIANGSHENG-ZHI',
    P2_HAO: 'MDC-P2SETS/1#P2-HAO',
    P2_KONG: 'MDC-P2SETS/1#P2-KONG',
    P2_KIAN: 'MDC-P2SETS/1#P2-KIAN',
    P2_J2_604: 'MDC-P2SETS/1#P2-J2-604',
    P2_RECIPROCAL: 'MDC-P2SETS/1#P2-RECIPROCAL',
    P2_BR: 'MDC-P2BR/1#P2-BR',
    P2_BR_DN: 'MDC-P2BR/1#P2-BR-DN',
    P2_D6_LABELS: 'MDC-P2BR/1#P2-D6-LABELS',
    D2_STRUCT: 'MDC-D2/1#D2-STRUCT',
    D2_DIGEST: 'MDC-D2/1#D2-DIGEST',
    D2_UNIT: 'MDC-D2/1#D2-UNIT',
    D4_A: 'MDC-D4/1#D4-A',
    D7_LN1: 'MDC-D7/1#D7-LN1',
    SUP_EX1: 'MDC-SUPCTX/1#SUP-EX1',
    SUP_ZONE: 'MDC-SUPCTX/1#SUP-ZONE',
    SUP_SOLO: 'MDC-SUPCTX/1#SUP-SOLO',
    SUP_XIANGSHENG: 'MDC-SUPCTX-S4/1#SUP-XIANGSHENG',
    PRE553_MENH: 'MDC-SUPCTX-S4/1#PRE553-MENH',
    SUP_BR: 'MDC-SUPBR/1#SUP-BR',
    SUP_GRP: 'MDC-SUPGRP/1#SUP-GRP',
    SUP_JI: 'MDC-SUPSET/1#SUP-JI',
    SUP_SISHA: 'MDC-SUPSET/1#SUP-SISHA',
    SUP_SHA: 'MDC-SUPSET/1#SUP-SHA',
    OD_P2_HAO_01: 'MDC-P2-HAO/1#OD-P2-HAO-01',
    GATE_P2_HAO_IDENTITY_05: 'MDC-P2-HAO/1#GATE-P2-HAO-IDENTITY-05',
    OD_COSTAR_PAIRING_01: 'MDC-COSTAR/1#OD-COSTAR-PAIRING-01',
    OD_P3_COSTARS: 'MDC-COSTAR/1#OD-P3-COSTARS',
    OD_Q1_COSTAR_01: 'MDC-COSTAR/1#OD-Q1-COSTAR-01',
    OD_SUP_VERB_HAO_01: 'MDC-COSTAR/1#OD-SUP-VERB-HAO-01',
    GEOMETRIC_DIA_KIEP_INVARIANT: 'MDC-COSTAR/1#GEOMETRIC-DIA-KIEP-INVARIANT',
    OD_SUP_THAN_01: 'MDC-COSTAR/1#OD-SUP-THAN-01',
    OD_SUP_J3_COMPOUND_PALACE_01: 'MDC-COSTAR/1#OD-SUP-J3-COMPOUND-PALACE-01',
    OD_SUPBR_EXT_01: 'MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01',
    OD_SUP_QUANTITY_01: 'MDC-SUPBR-EXT/1#OD-SUP-QUANTITY-01',
    OD_SPEC_AUX_VAR_01: 'MDC-SPEC-AUX-VAR/1#OD-SPEC-AUX-VAR-01',
    GATE_EDITION_VARIANT_04: 'MDC-SPEC-AUX-VAR/1#GATE-EDITION-VARIANT-04',
    OD_SUP_DERIVED_01: 'MDC-LEVELC/1#OD-SUP-DERIVED-01',
    D2P_3: 'MDC-D2P3/1#D2P-3',
    D5_1A: 'MDC-D5/1#D5-1A',
    OD_CT13_01: 'MDC-CT13/1#OD-CT13-01',
    OD_CT13_02: 'MDC-CT13/1#OD-CT13-02',
    OD_CT13_04: 'MDC-CT13/1#OD-CT13-04',
    CO1_REPORT_BOTH: 'MDC-CT13/1#CO1-REPORT-BOTH',
    OPENING_BEARING: 'MDC-CT13/1#OPENING-BEARING',
    OD_MAJ_DERIVED_01: 'MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01',
    D4_ENTAILMENT_V1: 'MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1',
    OD_D3_TUHOA_AB: 'MDC-D3-TUHOA/1#OD-D3-TUHOA-AB',
    OD_TINHHE_DERIVED_01: 'MDC-TINHHE-DERIVED/1#OD-TINHHE-DERIVED-01',
    S6_D2P3_EXT: 'MDC-SCOPE006-FORM/2#S6-D2P3-EXT',
    S6_D2P5_HOIHOP: 'MDC-SCOPE006-FORM/2#S6-D2P5-HOIHOP',
    S6_D2P7_PREFACE: 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE',
    S6_D2P8_OPS: 'MDC-SCOPE006-FORM/2#S6-D2P8-OPS',
    S6_D1_MENH: 'MDC-SCOPE006-FORM/2#S6-D1-MENH',
    S6_D3_NATAL: 'MDC-SCOPE006-FORM/2#S6-D3-NATAL',
    S6_SP01_KONG: 'MDC-SCOPE006-FORM/2#S6-SP01-KONG',
    S6_EXT07_OFFSET: 'MDC-SCOPE006-FORM/2#S6-EXT07-OFFSET',
    D4_SUMMARY_V1: 'MDC-D4-SUMMARY/1#D4-SUMMARY-V1',
    D5_MENH_STRUCT_V1: 'MDC-D5-MENH-STRUCT/1#D5-MENH-STRUCT-V1',
    D7_ASSESS_V1: 'MDC-D7-ASSESS/1#D7-ASSESS-V1',
    OD_SUP_FALLBACK_01: 'MDC-LEVELC/2#OD-SUP-FALLBACK-01',
    OD_SUP_FALLBACK_PEER_01: 'MDC-LEVELC/2#OD-SUP-FALLBACK-PEER-01',
    OD_SUP_FALLBACK_CLEANROOM_01: 'MDC-LEVELC/2#OD-SUP-FALLBACK-CLEANROOM-01',
    OD_SUP_FALLBACK_NEGCTRL_01: 'MDC-LEVELC/2#OD-SUP-FALLBACK-NEGCTRL-01',
    BR_MV_PAIR: 'MDC-BR-COMPLETE/1#BR-MV-PAIR',
    S7_DINGGUI08_CW62: 'MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62',
    P2_SCOPE1_LISTED_PAIR_NEG: 'MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG',
    P2_EX1_ENTRY_TAIL_EXCL: 'MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL',
    CO1_OPPOSING_NONNET: 'MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET',
    S9_HOIHOP_TPTC: 'MDC-SCOPE009-FORM/1#S9-HOIHOP-TPTC',
    S9_PREFACE_BREAKERS: 'MDC-SCOPE009-FORM/1#S9-PREFACE-BREAKERS',
    S9_BARE_LOC_TON: 'MDC-SCOPE009-FORM/1#S9-BARE-LOC-TON',
    S9_MULTI_SCHOOL_CONTESTED: 'MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED',
    S9_COMBO19_MENH_ANCHOR: 'MDC-SCOPE009-FORM/1#S9-COMBO19-MENH-ANCHOR',
    OD_MAJ_FALLBACK_01: 'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01',
    OD_MAJ_FALLBACK_PEER_01: 'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-PEER-01',
    OD_MAJ_FALLBACK_CLEANROOM_01: 'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-CLEANROOM-01',
    OD_MAJ_FALLBACK_NEGCTRL_01: 'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-NEGCTRL-01',
    OD_MENH_RULE_E_NONNET_01: 'MDC-MENH-RULE-E-NONNET/1#OD-MENH-RULE-E-NONNET-01',
    OD_P2BR_DN_TY_NGO_3PAL_01: 'MDC-P2BR-DN-EXT/1#OD-P2BR-DN-TY-NGO-3PAL-01',
    OD_J1_IZTRO_SUP_EXCERPTS_01: 'MDC-CT13-06-J1-SUP/1#OD-J1-IZTRO-SUP-EXCERPTS-01',
});

export const SUPPORTING_REACHABLE_DECISION_KEYS = Object.freeze([
    DK.L10, DK.P2_HAO, DK.P2_KONG,
    DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO, DK.SUP_XIANGSHENG, DK.PRE553_MENH, DK.SUP_BR,
    DK.SUP_GRP, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA,
    DK.OD_P2_HAO_01, DK.GATE_P2_HAO_IDENTITY_05,
    DK.OD_COSTAR_PAIRING_01, DK.OD_P3_COSTARS, DK.OD_Q1_COSTAR_01,
    DK.OD_SUP_VERB_HAO_01, DK.GEOMETRIC_DIA_KIEP_INVARIANT, DK.OD_SUP_THAN_01,
    DK.OD_SUPBR_EXT_01, DK.OD_SPEC_AUX_VAR_01, DK.OD_SUP_DERIVED_01,
].sort());

/**
 * Palaces added strictly by MDC-CT13/1#OD-CT13-01 (Tý/Ngọ Thái Dương day/night brightness extension).
 * P2BR_DN_PALACES stays frozen to ['no_boc', 'tai_bach'] (OD-D1D6-P2-01 Q3).
 */
export const CT13_DN_PALACES = Object.freeze(['huynh_de', 'tu_tuc', 'tat_ach']);

/**
 * Decision keys reachable by the additive Phase B1–B2 Major-Star Completion family (MDC-CT13/1 explicit + MDC-LEVELC-MAJOR/1 derived).
 * Kept distinct from P2_REACHABLE_DECISION_KEYS so existing wave-5 palace pins stay untouched.
 */
export const MAJOR_COMPLETION_REACHABLE_DECISION_KEYS = Object.freeze([
    DK.L10, DK.P2_BR, DK.P2_HAO, DK.P2_J2_604, DK.P2_JI, DK.P2_KIAN, DK.P2_KONG, DK.P2_SISHA,
    DK.OD_CT13_01, DK.OD_CT13_02, DK.OD_CT13_04, DK.OD_MAJ_DERIVED_01,
].sort());

/**
 * Additive allowlist for clean-slate ordinal :N CO1-NONNET Major-Star Completion cohorts, authorizing
 * already-active MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET and MDC-BR-COMPLETE/1#BR-MV-PAIR without mutating
 * frozen P2_REACHABLE_DECISION_KEYS, P2_CO1_NONNET_REACHABLE_DECISION_KEYS, or MAJOR_COMPLETION_REACHABLE_DECISION_KEYS.
 * already-active MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET, MDC-BR-COMPLETE/1#BR-MV-PAIR, and MDC-P2SETS/1#P2-SHA
 * without mutating frozen P2_REACHABLE_DECISION_KEYS, P2_CO1_NONNET_REACHABLE_DECISION_KEYS, or MAJOR_COMPLETION_REACHABLE_DECISION_KEYS.
 */
export const MAJOR_COMPLETION_CO1_NONNET_REACHABLE_DECISION_KEYS = Object.freeze([
    ...MAJOR_COMPLETION_REACHABLE_DECISION_KEYS,
    DK.CO1_OPPOSING_NONNET,
    DK.BR_MV_PAIR,
    DK.P2_SHA,
    DK.P2_BR_DN,
].sort());

/**
 * Decision keys a P2 palace-family (wave 5) unit may list in `blockers` (with encodeStatus READY_PENDING_DECISION). The D-3 (L-10) key
 * reaches P2 units through its existing hook; every MDC-P2SETS/1 key authorises an explicit member encoding. D-1 (MDC-D1-D6/1#D1) is NOT
 * reachable: the recorded D-1 decision is Menh-scoped and leaves "DK.D1 extension to P2 palace units" UNRESOLVED
 * (docs/planning/adoption/v2/M3-D1-D6.ai-delegated.v2.json scope.leftUnresolved), so a palace unit listing it fails to compile and a
 * palace brightness leaf is never decided by D-1 (PALACE_BRIGHTNESS_NOT_DECIDED). Palace brightness has its own keys: MDC-P2BR/1#P2-BR and
 * MDC-P2BR/1#P2-BR-DN (owner decision OD-D1D6-P2-01). The display-only key MDC-P2BR/1#P2-D6-LABELS is not a unit blocker.
 */
export const P2_REACHABLE_DECISION_KEYS = Object.freeze([DK.L10, ...CONTRACTS.find((c) => c.contractId === 'MDC-P2SETS').decisions.map((d) => decisionKey('MDC-P2SETS/1', d.id)),
    DK.P2_BR, DK.P2_BR_DN].sort());
/**
 * Additive P2 co-dispatch allowlist permitting disjoint star-class brightness co-dispatch
 * (major stars via MDC-P2BR/1 + SUPBR_CONTRACT_STARS via MDC-SUPBR/1) without modifying frozen P2_REACHABLE_DECISION_KEYS.
 */
export const P2_CO_DISPATCH_REACHABLE_DECISION_KEYS = Object.freeze([...P2_REACHABLE_DECISION_KEYS, DK.SUP_BR].sort());
/** Additive Quan Lộc r2 allowlist authorizing MDC-CT13/1#CO1-REPORT-BOTH strictly for side-by-side non-netting co-host disclosure (P2:liem_trinh:quan_loc:1 r2). */
export const QUAN_LOC_R2_REACHABLE_DECISION_KEYS = Object.freeze([...P2_REACHABLE_DECISION_KEYS, DK.CO1_REPORT_BOTH].sort());
/** Additive 11-palace CO1-NONNET allowlist authorizing MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET for future clean-slate ordinal :N units (never mutating P2_REACHABLE_DECISION_KEYS). */
export const P2_CO1_NONNET_REACHABLE_DECISION_KEYS = Object.freeze([...QUAN_LOC_R2_REACHABLE_DECISION_KEYS, DK.CO1_OPPOSING_NONNET].sort());
/**
 * Palaces added strictly by MDC-P2BR-DN-EXT/1#OD-P2BR-DN-TY-NGO-3PAL-01 (Ty/Ngo Thai Duong day/night brightness extension;
 * quan_loc explicitly excluded). P2BR_DN_PALACES, CT13_DN_PALACES, and P2_REACHABLE_DECISION_KEYS stay frozen.
 */
export const P2BR_DN_EXT_PALACES = Object.freeze(['phu_the', 'dien_trach', 'phu_mau']);
/** Additive 3-palace P2BR-DN-EXT allowlist (never mutating frozen P2_REACHABLE_DECISION_KEYS). */
export const P2BR_DN_EXT_REACHABLE_DECISION_KEYS = Object.freeze([...P2_REACHABLE_DECISION_KEYS, DK.OD_P2BR_DN_TY_NGO_3PAL_01].sort());
/** Additive supporting-star J1 excerpt allowlist (never mutating frozen SUPPORTING_REACHABLE_DECISION_KEYS or P2_REACHABLE_DECISION_KEYS). */
export const J1_SUP_REACHABLE_DECISION_KEYS = Object.freeze([...SUPPORTING_REACHABLE_DECISION_KEYS, DK.OD_J1_IZTRO_SUP_EXCERPTS_01].sort());
/** Spec bound by a contract's records (M3 contracts: DECISION_SPEC). */
export const specOf = (contract) => contract?.spec ?? DECISION_SPEC;

/** Decision key -> { decisionId (spec), decision id, requires: [keys] } */
export const DECISION_INFO = deepFreeze(Object.fromEntries(CONTRACTS.flatMap((c) => c.decisions.map((d) => [decisionKey(c.id, d.id), {
    specDecisionId: c.decisionId, contractId: c.id, id: d.id,
    requires: d.requires.map((r) => CONTRACTS.flatMap((x) => x.decisions.map((y) => decisionKey(x.id, y.id))).find((k) => k.endsWith(`#${r}`)) ?? `UNKNOWN#${r}`),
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
/** AI_DELEGATED_DOMAIN_DECISION record location (delegatedDecision.js delegatedPathFor is this function). */
export const delegatedRecordPathFor = (contractId) => `${ADOPTION_DIR}/${contractById(contractId).adoptionName}.ai-delegated.json`;

// Every decision id is unique across contracts (DECISION_INFO resolves `requires` by id); a duplicate fails at load (fail closed).
if (new Set(ALL_DECISION_KEYS.map((k) => k.split('#')[1])).size !== ALL_DECISION_KEYS.length) throw new Error('DECISION_ID_NOT_UNIQUE');
