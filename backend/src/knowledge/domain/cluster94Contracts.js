// Production-compatible fail-closed domain contract metadata and release-eligibility guard for OD-DOM-CLUSTERS-94-01.
// Strictly read-only & INERT: pure data + fail-closed evaluator guard; zero fs, zero env, zero clock, zero network,
// and zero imports from trust-root-protected authority modules (callers inject authority accessors when checking live state).
// All 94 cluster cells (96 atomic units) remain non-serving (WITHHELD) until Owner adopts OD-DOM-CLUSTERS-94-01 via AUTHORITY_V2 PR 1 + PR 2.

const deepFreeze = (val) => {
  if (!val || typeof val !== 'object' || Object.isFrozen(val)) return val;
  Object.freeze(val);
  if (Array.isArray(val)) {
    for (const item of val) deepFreeze(item);
  } else if (!(val instanceof Set) && !(val instanceof Map)) {
    for (const key of Object.keys(val)) deepFreeze(val[key]);
  }
  return val;
};

export const OD_DOM_CLUSTERS_94_DECISION_ID = 'OD-DOM-CLUSTERS-94-01';
export const CLUSTER94_CONTRACT_STATUS = 'STAGED_PENDING_OWNER_ADOPTION';
export const CLUSTER94_PUBLICATION = 'WITHHELD';
export const CLUSTER94_STAGED_AUTHORITY_PATH = 'docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/AUTHORITY_V2.scope-004.staged.json';
export const CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-004.json';
export const CLUSTER94_PACKED_ARTIFACT_PATH = 'docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/od-dom-clusters-94-and-gated-184.v1.json';
export const CLUSTER94_PACKED_ARTIFACT_SHA256 = '571c312b9aa94d2873cb537415464d32f40d265795c7e5729eb65bd879f72cd8';
export const CLUSTER94_EXTENDS_GENESIS_SHA256 = 'a5509d0bb6e794a1ee69f8691966c04a4036936c543c29a3e5c79bbe72427b2e';
export const CLUSTER94_TOTAL_CELLS = 94;
export const CLUSTER94_TOTAL_UNITS = 96;

const AUTHORITY_V2_MODE_ID = 'OWNER_ADOPTION_V2';
const AUTHORITY_V2_LANE_ID = 'AUTHORITY_V2';
const OWNER_ELIGIBLE_MODES = new Set([AUTHORITY_V2_MODE_ID, 'OWNER_ADOPTION_V1_V2']);
const VALID_FUNCTIONAL_PALACES = new Set([
  'menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc',
  'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de',
]);

export const CLUSTER94_CLUSTERS = deepFreeze({
  CLUSTER_HAO_INTERPRETATION: {
    clusterId: 'CLUSTER_HAO_INTERPRETATION',
    contractId: 'MDC-P2-HAO/1',
    decisionKey: 'OD-P2-HAO-01',
    authorityDecisionKey: 'MDC-P2-HAO/1#OD-P2-HAO-01',
    memoPath: 'docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/OD-P2-HAO-01.memo.md',
    cellCount: 8,
    unitCount: 8,
  },
  CLUSTER_COSTAR_PAIRING: {
    clusterId: 'CLUSTER_COSTAR_PAIRING',
    contractId: 'MDC-COSTAR/1',
    decisionKey: 'OD-COSTAR-PAIRING-01',
    authorityDecisionKey: 'MDC-COSTAR/1#OD-COSTAR-PAIRING-01',
    memoPath: 'docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/OD-COSTAR-PAIRING-01.memo.md',
    cellCount: 46,
    unitCount: 48,
  },
  CLUSTER_EXTENDED_BRIGHTNESS: {
    clusterId: 'CLUSTER_EXTENDED_BRIGHTNESS',
    contractId: 'MDC-SUPBR-EXT/1',
    decisionKey: 'OD-SUPBR-EXT-01',
    authorityDecisionKey: 'MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01',
    memoPath: 'docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/OD-SUPBR-EXT-01.memo.md',
    cellCount: 26,
    unitCount: 26,
  },
  CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS: {
    clusterId: 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS',
    contractId: 'MDC-SPEC-AUX-VAR/1',
    decisionKey: 'OD-SPEC-AUX-VAR-01',
    authorityDecisionKey: 'MDC-SPEC-AUX-VAR/1#OD-SPEC-AUX-VAR-01',
    memoPath: 'docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/OD-SPEC-AUX-VAR-01.memo.md',
    cellCount: 14,
    unitCount: 14,
  },
});

export const CLUSTER94_CLUSTER_IDS = Object.freeze(Object.keys(CLUSTER94_CLUSTERS));
export const CLUSTER94_DECISION_KEYS = Object.freeze(
  CLUSTER94_CLUSTER_IDS.map((id) => CLUSTER94_CLUSTERS[id].decisionKey),
);
export const CLUSTER94_AUTHORITY_CONTRACTS = Object.freeze(
  CLUSTER94_CLUSTER_IDS.map((id) => ({
    contractId: CLUSTER94_CLUSTERS[id].contractId,
    decisions: [CLUSTER94_CLUSTERS[id].decisionKey],
  })),
);

/** 7 wholly impossible Hao cells (0/1,728 natal witnesses across all cited clauses). */
export const WHOLLY_IMPOSSIBLE_HAO_CELLS = Object.freeze([
  'dai_hao:no_boc',
  'dai_hao:phu_mau',
  'dai_hao:quan_loc',
  'dai_hao:tat_ach',
  'tieu_hao:no_boc',
  'tieu_hao:phu_mau',
  'tieu_hao:tat_ach',
]);

/**
 * 4 separable Hao cells (11 - 7 = 4): valid sub-clause preserved ONLY with explicit
 * contradiction disclosures for impossible co-host clauses (silent deletion prohibited).
 */
export const SEPARABLE_HAO_CELLS = deepFreeze({
  'dai_hao:tai_bach': {
    cell: 'dai_hao:tai_bach',
    unitId: 'P2:dai_hao:tai_bach:1',
    separableValidClause: 'derived-juan2.txt:642',
    impossibleClausesDisclosed: ['derived-juan2.txt:648', 'derived-juan2.txt:655', 'derived-juan2.txt:656'],
    silentDeletionProhibited: true,
    primaryGate: 'GATE-P2-HAO-IDENTITY-05',
  },
  'dai_hao:tu_tuc': {
    cell: 'dai_hao:tu_tuc',
    unitId: 'P2:dai_hao:tu_tuc:1',
    separableValidClause: 'ws-toan-thu-wave13-excerpts.txt:2',
    impossibleClausesDisclosed: ['derived-juan2.txt:628', 'ws-toan-thu-wave13-excerpts.txt:5'],
    silentDeletionProhibited: true,
    primaryGate: 'GATE-P2-HAO-IDENTITY-05',
  },
  'tieu_hao:tai_bach': {
    cell: 'tieu_hao:tai_bach',
    unitId: 'P2:tieu_hao:tai_bach:1',
    separableValidClause: 'derived-juan2.txt:642',
    impossibleClausesDisclosed: ['derived-juan2.txt:648', 'derived-juan2.txt:655', 'derived-juan2.txt:656'],
    silentDeletionProhibited: true,
    primaryGate: 'GATE-P2-HAO-IDENTITY-05',
  },
  'tieu_hao:tu_tuc': {
    cell: 'tieu_hao:tu_tuc',
    unitId: 'P2:tieu_hao:tu_tuc:1',
    separableValidClause: 'ws-toan-thu-wave13-excerpts.txt:2',
    impossibleClausesDisclosed: ['derived-juan2.txt:628', 'ws-toan-thu-wave13-excerpts.txt:5'],
    silentDeletionProhibited: true,
    primaryGate: 'GATE-P2-HAO-IDENTITY-05',
  },
});

export const MATHEMATICALLY_IMPOSSIBLE_HAO_CELLS = Object.freeze(
  [...WHOLLY_IMPOSSIBLE_HAO_CELLS, ...Object.keys(SEPARABLE_HAO_CELLS)].sort(),
);

const IMPOSSIBLE_HAO_SET = new Set(MATHEMATICALLY_IMPOSSIBLE_HAO_CELLS);

/**
 * Grounded non-cluster gated cells explicitly verified separate from the 192 barred/quarantined set.
 * Both sit in the 90 non-cluster gated partition (BATCH_Q4_J1_FAWEI_W1_8), outside the 94 clusters.
 */
export const NON_CLUSTER_GROUNDED_SEPARATE_CELLS = deepFreeze({
  'thien_thuong:no_boc': {
    cell: 'thien_thuong:no_boc',
    unitId: 'P2:thien_thuong:no_boc:1',
    inCluster94: false,
    notInBarred192: true,
    post1028BlockerCategory: 'TEMPORAL_D7_GATED',
    sourceCitation: 'TOAN_THU_WS2:ws2-1963110.txt#L37',
    requiredGates: ['MDC-D7/1 (GATE-D7-TEMPORAL-SCOPE-07)', 'GATE-RIGHTS-WIKISOURCE-02', 'FIXED_SEAT_CLAMP_AND_SHEN_SUI_JIA'],
  },
  'thien_su:tat_ach': {
    cell: 'thien_su:tat_ach',
    unitId: 'P2:thien_su:tat_ach:1',
    inCluster94: false,
    notInBarred192: true,
    post1028BlockerCategory: 'HUMAN_PLATE_VERIFICATION_GATED',
    sourceCitation: 'NAJ_W1:w1_shisi_A.txt#L149',
    requiredGates: ['GATE-PLATE-NAJ-03', 'GATE-P2-HAO-IDENTITY-05', 'OD-P3-COSTARS', 'COSTAR_HAO_AND_XUNG_BOUNDARY'],
  },
});

// Exact 94 cluster cells (96 units) reconciled 1:1 with od-dom-clusters-94-and-gated-184.v1.json.
const RAW_CLUSTER94_ROWS = [
  ['da_la:huynh_de', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:da_la:huynh_de:1'], ['OD-SUP-QUANTITY-01']],
  ['da_la:phu_the', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:da_la:phu_the:1'], ['OD-P3-COSTARS']],
  ['da_la:tu_tuc', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:da_la:tu_tuc:1'], ['MDC-D3/1', 'OD-SUP-QUANTITY-01', 'OD-SUP-VERB-HAO-01']],
  ['dai_hao:dien_trach', 'CLUSTER_HAO_INTERPRETATION', ['P2:dai_hao:dien_trach:1'], ['GATE-P2-HAO-IDENTITY-05', 'OD-P3-COSTARS']],
  ['dai_hao:menh', 'CLUSTER_HAO_INTERPRETATION', ['P2:dai_hao:menh:1'], ['OD-P3-COSTARS', 'OD-SUP-THAN-01']],
  ['dai_hao:phu_the', 'CLUSTER_HAO_INTERPRETATION', ['P2:dai_hao:phu_the:1'], ['GATE-P2-HAO-IDENTITY-05', 'OD-P3-COSTARS']],
  ['dai_hao:phuc_duc', 'CLUSTER_HAO_INTERPRETATION', ['P2:dai_hao:phuc_duc:1'], ['GATE-P2-HAO-IDENTITY-05']],
  ['dao_hoa:dien_trach', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:dao_hoa:dien_trach:1'], ['GATE-EDITION-VARIANT-04']],
  ['dao_hoa:phu_the', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:dao_hoa:phu_the:1'], ['GATE-EDITION-VARIANT-04']],
  ['dao_hoa:tai_bach', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:dao_hoa:tai_bach:1'], ['GATE-EDITION-VARIANT-04']],
  ['dao_hoa:tu_tuc', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:dao_hoa:tu_tuc:1'], ['GATE-EDITION-VARIANT-04']],
  ['dia_khong:dien_trach', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_khong:dien_trach:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_khong:huynh_de', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_khong:huynh_de:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_khong:menh', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_khong:menh:1'], ['OD-SUP-QUANTITY-01', 'OD-SUP-THAN-01', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['dia_khong:no_boc', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_khong:no_boc:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_khong:phuc_duc', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_khong:phuc_duc:1'], ['OD-SUP-J3-COMPOUND-PALACE-01']],
  ['dia_khong:quan_loc', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_khong:quan_loc:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_khong:tai_bach', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_khong:tai_bach:1'], ['OD-SUP-J3-COMPOUND-PALACE-01']],
  ['dia_khong:tat_ach', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_khong:tat_ach:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_khong:thien_di', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_khong:thien_di:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_kiep:dien_trach', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_kiep:dien_trach:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_kiep:huynh_de', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_kiep:huynh_de:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_kiep:no_boc', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_kiep:no_boc:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_kiep:phuc_duc', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_kiep:phuc_duc:1'], ['OD-SUP-J3-COMPOUND-PALACE-01']],
  ['dia_kiep:quan_loc', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_kiep:quan_loc:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_kiep:tai_bach', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_kiep:tai_bach:1'], ['OD-SUP-J3-COMPOUND-PALACE-01']],
  ['dia_kiep:tat_ach', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_kiep:tat_ach:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_kiep:thien_di', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_kiep:thien_di:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['hoa_tinh:huynh_de', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:hoa_tinh:huynh_de:1'], ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['hoa_tinh:menh', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:hoa_tinh:menh:1'], ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['hoa_tinh:no_boc', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:hoa_tinh:no_boc:1'], ['OD-SUPBR-EXT-01']],
  ['hoa_tinh:phu_the', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:hoa_tinh:phu_the:1'], ['OD-SUPBR-EXT-01']],
  ['hoa_tinh:tai_bach', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:hoa_tinh:tai_bach:1'], ['OD-SUPBR-EXT-01']],
  ['hoa_tinh:tat_ach', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:hoa_tinh:tat_ach:1'], ['OD-P3-COSTARS', 'OD-SUPBR-EXT-01']],
  ['hoa_tinh:tu_tuc', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:hoa_tinh:tu_tuc:1'], ['OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['huu_bat:dien_trach', 'CLUSTER_COSTAR_PAIRING', ['P2:huu_bat:dien_trach:1'], ['OD-P3-COSTARS', 'OD-SUP-J3-COMPOUND-PALACE-01']],
  ['huu_bat:menh', 'CLUSTER_COSTAR_PAIRING', ['P2:huu_bat:menh:1'], ['OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['huu_bat:no_boc', 'CLUSTER_COSTAR_PAIRING', ['P2:huu_bat:no_boc:1'], ['OD-SUP-VERB-HAO-01']],
  ['huu_bat:phu_the', 'CLUSTER_COSTAR_PAIRING', ['P2:huu_bat:phu_the:1'], ['GEOMETRIC_DIA_KIEP_INVARIANT', 'OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01']],
  ['huu_bat:quan_loc', 'CLUSTER_COSTAR_PAIRING', ['P2:huu_bat:quan_loc:1'], ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['huu_bat:tai_bach', 'CLUSTER_COSTAR_PAIRING', ['P2:huu_bat:tai_bach:1', 'P2:huu_bat:tai_bach:2'], ['OD-SUP-VERB-HAO-01']],
  ['kiep_sat:tu_tuc', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:kiep_sat:tu_tuc:1'], []],
  ['kinh_duong:huynh_de', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:kinh_duong:huynh_de:1'], ['OD-SUP-QUANTITY-01']],
  ['kinh_duong:menh', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:kinh_duong:menh:1'], ['OD-P3-COSTARS', 'OD-SUP-THAN-01', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['kinh_duong:phu_mau', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:kinh_duong:phu_mau:1'], ['OD-SUP-QUANTITY-01', 'OD-SUP-VERB-HAO-01']],
  ['kinh_duong:phu_the', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:kinh_duong:phu_the:1'], ['OD-P3-COSTARS']],
  ['kinh_duong:phuc_duc', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:kinh_duong:phuc_duc:1'], ['OD-SUP-VERB-HAO-01']],
  ['kinh_duong:tu_tuc', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:kinh_duong:tu_tuc:1'], ['MDC-D3/1', 'OD-SUP-QUANTITY-01', 'OD-SUP-VERB-HAO-01']],
  ['linh_tinh:dien_trach', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:dien_trach:1'], ['OD-SUPBR-EXT-01']],
  ['linh_tinh:huynh_de', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:huynh_de:1'], ['OD-SUPBR-EXT-01', 'OD-SUPCTX-S4-01']],
  ['linh_tinh:menh', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:menh:1'], ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['linh_tinh:no_boc', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:no_boc:1'], ['OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['linh_tinh:phu_the', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:phu_the:1'], ['OD-SUPBR-EXT-01']],
  ['linh_tinh:quan_loc', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:quan_loc:1'], ['OD-SUPBR-EXT-01']],
  ['linh_tinh:tai_bach', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:tai_bach:1'], ['OD-SUPBR-EXT-01']],
  ['linh_tinh:tat_ach', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:tat_ach:1'], ['OD-P3-COSTARS']],
  ['linh_tinh:thien_di', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:thien_di:1'], ['OD-SUP-VERB-HAO-01']],
  ['linh_tinh:tu_tuc', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:tu_tuc:1'], ['OD-SUP-QUANTITY-01', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['loc_ton:huynh_de', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:loc_ton:huynh_de:1'], ['OD-SUP-VERB-HAO-01', 'OD-SUPCTX-S4-01']],
  ['loc_ton:menh', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:loc_ton:menh:1'], ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['loc_ton:no_boc', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:loc_ton:no_boc:1'], ['OD-SUP-VERB-HAO-01']],
  ['loc_ton:phu_the', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:loc_ton:phu_the:1'], ['OD-SUP-VERB-HAO-01', 'OD-SUPCTX-S4-01']],
  ['loc_ton:tai_bach', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:loc_ton:tai_bach:1'], ['OD-SUP-VERB-HAO-01']],
  ['ta_phu:menh', 'CLUSTER_COSTAR_PAIRING', ['P2:ta_phu:menh:1'], ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['ta_phu:no_boc', 'CLUSTER_COSTAR_PAIRING', ['P2:ta_phu:no_boc:1'], ['OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['ta_phu:phu_the', 'CLUSTER_COSTAR_PAIRING', ['P2:ta_phu:phu_the:1'], ['GEOMETRIC_DIA_KIEP_INVARIANT', 'OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01']],
  ['ta_phu:phuc_duc', 'CLUSTER_COSTAR_PAIRING', ['P2:ta_phu:phuc_duc:1'], ['OD-SUP-VERB-HAO-01']],
  ['ta_phu:quan_loc', 'CLUSTER_COSTAR_PAIRING', ['P2:ta_phu:quan_loc:1'], ['OD-SUPBR-EXT-01']],
  ['ta_phu:tai_bach', 'CLUSTER_COSTAR_PAIRING', ['P2:ta_phu:tai_bach:1', 'P2:ta_phu:tai_bach:2'], ['OD-SUP-VERB-HAO-01']],
  ['ta_phu:tu_tuc', 'CLUSTER_COSTAR_PAIRING', ['P2:ta_phu:tu_tuc:1'], ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01']],
  ['thien_dieu:phu_the', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:thien_dieu:phu_the:1'], ['GATE-EDITION-VARIANT-04']],
  ['thien_hinh:phu_the', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:thien_hinh:phu_the:1'], ['GATE-EDITION-VARIANT-04']],
  ['thien_hinh:tai_bach', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:thien_hinh:tai_bach:1'], ['GATE-EDITION-VARIANT-04']],
  ['thien_hinh:tu_tuc', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:thien_hinh:tu_tuc:1'], ['GATE-EDITION-VARIANT-04', 'OD-P3-COSTARS']],
  ['thien_khoi:quan_loc', 'CLUSTER_COSTAR_PAIRING', ['P2:thien_khoi:quan_loc:1'], ['OD-P3-COSTARS']],
  ['thien_viet:quan_loc', 'CLUSTER_COSTAR_PAIRING', ['P2:thien_viet:quan_loc:1'], ['OD-P3-COSTARS']],
  ['tieu_hao:dien_trach', 'CLUSTER_HAO_INTERPRETATION', ['P2:tieu_hao:dien_trach:1'], ['GATE-P2-HAO-IDENTITY-05']],
  ['tieu_hao:menh', 'CLUSTER_HAO_INTERPRETATION', ['P2:tieu_hao:menh:1'], ['OD-P3-COSTARS', 'OD-SUP-THAN-01']],
  ['tieu_hao:phu_the', 'CLUSTER_HAO_INTERPRETATION', ['P2:tieu_hao:phu_the:1'], ['GATE-P2-HAO-IDENTITY-05', 'OD-P3-COSTARS']],
  ['tieu_hao:phuc_duc', 'CLUSTER_HAO_INTERPRETATION', ['P2:tieu_hao:phuc_duc:1'], ['GATE-P2-HAO-IDENTITY-05']],
  ['van_khuc:dien_trach', 'CLUSTER_COSTAR_PAIRING', ['P2:van_khuc:dien_trach:1'], ['OD-SUP-VERB-HAO-01']],
  ['van_khuc:menh', 'CLUSTER_COSTAR_PAIRING', ['P2:van_khuc:menh:1'], ['OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['van_khuc:phu_the', 'CLUSTER_COSTAR_PAIRING', ['P2:van_khuc:phu_the:1'], ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPCTX-S4-01']],
  ['van_khuc:quan_loc', 'CLUSTER_COSTAR_PAIRING', ['P2:van_khuc:quan_loc:1'], ['OD-P3-COSTARS']],
  ['van_khuc:tai_bach', 'CLUSTER_COSTAR_PAIRING', ['P2:van_khuc:tai_bach:1'], ['OD-SUP-VERB-HAO-01']],
  ['van_khuc:tat_ach', 'CLUSTER_COSTAR_PAIRING', ['P2:van_khuc:tat_ach:1'], ['OD-SUP-VERB-HAO-01']],
  ['van_khuc:tu_tuc', 'CLUSTER_COSTAR_PAIRING', ['P2:van_khuc:tu_tuc:1'], ['OD-SUP-VERB-HAO-01']],
  ['van_xuong:no_boc', 'CLUSTER_COSTAR_PAIRING', ['P2:van_xuong:no_boc:1'], ['OD-SUPBR-EXT-01']],
  ['van_xuong:phu_mau', 'CLUSTER_COSTAR_PAIRING', ['P2:van_xuong:phu_mau:1'], ['OD-SUPBR-EXT-01']],
  ['van_xuong:phu_the', 'CLUSTER_COSTAR_PAIRING', ['P2:van_xuong:phu_the:1'], ['OD-P3-COSTARS', 'OD-SUPBR-EXT-01']],
  ['van_xuong:phuc_duc', 'CLUSTER_COSTAR_PAIRING', ['P2:van_xuong:phuc_duc:1'], ['OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['van_xuong:quan_loc', 'CLUSTER_COSTAR_PAIRING', ['P2:van_xuong:quan_loc:1'], ['MDC-D3/1', 'OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['van_xuong:tai_bach', 'CLUSTER_COSTAR_PAIRING', ['P2:van_xuong:tai_bach:1'], ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['van_xuong:tu_tuc', 'CLUSTER_COSTAR_PAIRING', ['P2:van_xuong:tu_tuc:1'], ['OD-SUP-QUANTITY-01', 'OD-SUP-VERB-HAO-01']],
];

export const CLUSTER94_CELL_RECORDS = deepFreeze(
  RAW_CLUSTER94_ROWS.map(([cell, clusterId, unitIds, secondarySubGates]) => {
    const [starId, palaceId] = cell.split(':');
    const cluster = CLUSTER94_CLUSTERS[clusterId];
    return {
      cell,
      starId,
      palaceId,
      clusterId,
      contractId: cluster.contractId,
      decisionKey: cluster.decisionKey,
      authorityDecisionKey: cluster.authorityDecisionKey,
      unitIds,
      secondarySubGates,
      status: CLUSTER94_CONTRACT_STATUS,
      publication: CLUSTER94_PUBLICATION,
    };
  }),
);

const CELL_BY_KEY = new Map(CLUSTER94_CELL_RECORDS.map((r) => [r.cell, r]));
const CELL_BY_UNIT = new Map();
for (const rec of CLUSTER94_CELL_RECORDS) {
  for (const uid of rec.unitIds) {
    CELL_BY_UNIT.set(uid, rec);
  }
}

export const CLUSTER94_UNIT_IDS = Object.freeze([...CELL_BY_UNIT.keys()]);

/** Read-only lookup for any of the 94 cluster cells (`starId:palaceId`). */
export function getCluster94CellSpec(cell) {
  return typeof cell === 'string' ? (CELL_BY_KEY.get(cell) ?? null) : null;
}

/** Read-only lookup for any of the 96 cluster unit IDs (`P2:...`). */
export function getCluster94UnitSpec(unitId) {
  return typeof unitId === 'string' ? (CELL_BY_UNIT.get(unitId) ?? null) : null;
}

export const isCluster94Cell = (cell) => Boolean(getCluster94CellSpec(cell));
export const isCluster94Unit = (unitId) => Boolean(getCluster94UnitSpec(unitId));

/** True only when AUTHORITY_V2.scope-004.json is explicitly supplied in pinned scopeExtensions. */
export function isCluster94ScopePinned(scopeExtensions = []) {
  return Array.isArray(scopeExtensions)
    && scopeExtensions.some((ext) => ext?.path === CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH);
}

/**
 * Checks whether a genuine, non-simulated OWNER_ADOPTION capability actively carries
 * both the pinned scope-004 extension and the target cluster's AUTHORITY_V2 decision key.
 * Callers must inject verified authority accessors (`inspectAuthority`, `decisionLanes`,
 * `activeDecisions`, `scopeExtensions`); absent or unverified accessors fail closed (`false`).
 */
export function isCluster94AdoptedInAuthority(
  capability,
  clusterIdOrDecisionKey,
  {
    inspectAuthority = null,
    decisionLanes = null,
    activeDecisions = null,
    scopeExtensions = [],
  } = {},
) {
  if (!isCluster94ScopePinned(scopeExtensions)) return false;
  if (
    typeof inspectAuthority !== 'function'
    || typeof decisionLanes !== 'function'
    || typeof activeDecisions !== 'function'
  ) {
    return false;
  }
  const cluster = CLUSTER94_CLUSTERS[clusterIdOrDecisionKey]
    ?? Object.values(CLUSTER94_CLUSTERS).find(
      (c) => c.decisionKey === clusterIdOrDecisionKey || c.authorityDecisionKey === clusterIdOrDecisionKey,
    );
  if (!cluster) return false;

  let report = null;
  let lanes = null;
  let active = null;
  try {
    report = inspectAuthority(capability);
    lanes = decisionLanes(capability);
    active = activeDecisions(capability);
  } catch {
    return false;
  }

  if (!report || report.adopted !== true || report.simulated !== false) return false;
  if (!OWNER_ELIGIBLE_MODES.has(report.mode)) return false;
  if (!lanes || lanes[cluster.authorityDecisionKey] !== AUTHORITY_V2_LANE_ID) return false;
  return Boolean(active instanceof Set && active.has(cluster.authorityDecisionKey));
}

function withheldResult({
  cell = null,
  unitId = null,
  cluster = null,
  reasons,
  status = CLUSTER94_PUBLICATION,
  separableInfo = null,
}) {
  return deepFreeze({
    eligible: false,
    servingAllowed: false,
    ownerAuthorized: false,
    status,
    contractStatus: CLUSTER94_CONTRACT_STATUS,
    decisionPackageId: OD_DOM_CLUSTERS_94_DECISION_ID,
    stagedAuthorityPath: CLUSTER94_STAGED_AUTHORITY_PATH,
    cell,
    unitId,
    clusterId: cluster?.clusterId ?? null,
    contractId: cluster?.contractId ?? null,
    decisionKey: cluster?.decisionKey ?? null,
    authorityDecisionKey: cluster?.authorityDecisionKey ?? null,
    separableHaoInfo: separableInfo,
    reasons: [...new Set(reasons)],
  });
}

/**
 * Fail-closed runtime release-eligibility guard for OD-DOM-CLUSTERS-94-01 (94 cells / 96 units).
 * Never returns eligible:true / servingAllowed:true unless:
 *   1. Target is a valid cluster cell/unit (and not one of the 11 impossible Hao clauses),
 *   2. Genuine, non-simulated AUTHORITY_V2 capability + pinned scope-004 actively hold the cluster key,
 *   3. authorityContext.ownerAuthorized === true,
 *   4. Every secondary domain sub-gate on the cell is explicitly cleared, AND
 *   5. Independent b3-release-policy/3 AI editorial verification passed (`editorialApproved === true`).
 */
export function evaluateCluster94ReleaseEligibility({
  cell = null,
  unitId = null,
  capability = null,
  authorityContext = null,
  authorityAccessors = null,
  secondaryGatesCleared = false,
  editorialApproved = false,
} = {}) {
  const hasCellArg = cell !== null && cell !== undefined;
  const hasUnitArg = unitId !== null && unitId !== undefined;
  const byUnit = getCluster94UnitSpec(unitId);
  const byCell = getCluster94CellSpec(cell);

  if (
    (hasCellArg && typeof cell !== 'string')
    || (hasUnitArg && typeof unitId !== 'string')
  ) {
    return withheldResult({
      cell: typeof cell === 'string' ? cell : null,
      unitId: typeof unitId === 'string' ? unitId : null,
      status: 'UNRESOLVED',
      reasons: ['UNKNOWN_CLUSTER94_TARGET'],
    });
  }

  if (
    (byCell && hasUnitArg && !byCell.unitIds.includes(unitId))
    || (byUnit && hasCellArg && byUnit.cell !== cell)
  ) {
    return withheldResult({
      cell,
      unitId,
      status: 'UNRESOLVED',
      reasons: ['CLUSTER94_CELL_UNIT_MISMATCH'],
    });
  }

  const resolvedCell = byUnit?.cell ?? byCell?.cell ?? (hasCellArg ? cell : null);

  if (resolvedCell && IMPOSSIBLE_HAO_SET.has(resolvedCell)) {
    const sep = SEPARABLE_HAO_CELLS[resolvedCell] ?? null;
    const expectedHaoUnit = sep?.unitId ?? `P2:${resolvedCell}:1`;
    if (hasUnitArg && unitId !== expectedHaoUnit) {
      return withheldResult({
        cell: resolvedCell,
        unitId,
        status: 'UNRESOLVED',
        reasons: ['CLUSTER94_CELL_UNIT_MISMATCH'],
      });
    }
    return withheldResult({
      cell: resolvedCell,
      unitId,
      status: 'WITHHELD',
      separableInfo: sep,
      reasons: [
        'GATE-P2-HAO-IDENTITY-05:MATHEMATICALLY_UNREACHABLE_CLAUSE',
        ...(sep ? ['SEPARABLE_VALID_CLAUSE_REQUIRES_CONTRADICTION_DISCLOSURE'] : ['WHOLLY_IMPOSSIBLE_HAO_CLAUSE']),
      ],
    });
  }

  const spec = byUnit ?? byCell;
  if (!spec) {
    return withheldResult({
      cell: resolvedCell,
      unitId,
      status: 'UNRESOLVED',
      reasons: ['UNKNOWN_CLUSTER94_TARGET'],
    });
  }

  if (!VALID_FUNCTIONAL_PALACES.has(spec.palaceId)) {
    return withheldResult({
      cell: spec.cell,
      unitId: unitId ?? spec.unitIds[0],
      status: 'UNRESOLVED',
      reasons: [`INVALID_PALACE:${spec.palaceId}`],
    });
  }

  const cluster = CLUSTER94_CLUSTERS[spec.clusterId];
  const accessors = authorityAccessors && typeof authorityAccessors === 'object' ? authorityAccessors : {};
  const scopeExtensions = accessors.scopeExtensions ?? [];
  const reasons = [];

  if (!isCluster94ScopePinned(scopeExtensions)) {
    reasons.push('AUTHORITY_V2_SCOPE_004_NOT_PINNED');
  }
  if (!isCluster94AdoptedInAuthority(capability, cluster.clusterId, accessors)) {
    reasons.push(`OD_DOM_CLUSTERS_94_01_NOT_ADOPTED:${cluster.authorityDecisionKey}`);
  }
  if (!authorityContext || authorityContext.ownerAuthorized !== true) {
    reasons.push('OWNER_AUTHORIZATION_REQUIRED:OD-DOM-CLUSTERS-94-01');
  }
  if (secondaryGatesCleared !== true) {
    for (const g of spec.secondarySubGates) {
      reasons.push(`SECONDARY_SUB_GATE_UNRESOLVED:${g}`);
    }
    if (spec.secondarySubGates.length === 0) {
      reasons.push('SECONDARY_GATES_NOT_VERIFIED');
    }
  }
  if (editorialApproved !== true) {
    reasons.push('EDITORIAL_APPROVAL_REQUIRED:b3-release-policy/3');
  }

  if (reasons.length > 0) {
    return withheldResult({
      cell: spec.cell,
      unitId: unitId ?? spec.unitIds[0],
      cluster,
      reasons,
    });
  }

  return deepFreeze({
    eligible: true,
    servingAllowed: true,
    ownerAuthorized: true,
    status: 'ELIGIBLE_UNDER_ADOPTED_SCOPE',
    contractStatus: 'ADOPTED',
    decisionPackageId: OD_DOM_CLUSTERS_94_DECISION_ID,
    stagedAuthorityPath: CLUSTER94_STAGED_AUTHORITY_PATH,
    cell: spec.cell,
    unitId: unitId ?? spec.unitIds[0],
    clusterId: cluster.clusterId,
    contractId: cluster.contractId,
    decisionKey: cluster.decisionKey,
    authorityDecisionKey: cluster.authorityDecisionKey,
    separableHaoInfo: null,
    reasons: [],
  });
}
