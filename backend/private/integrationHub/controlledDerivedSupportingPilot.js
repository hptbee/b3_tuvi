// Private, INERT Level C Controlled Derived Interpretation Pilot (Workstream G — 18 GENERAL_GLOSS_OR_FORMULA_ONLY cells).
// Zero public HTTP exposure; zero runtime wiring; publication strictly WITHHELD; interpretationAllowed strictly false.
// Lives outside backend/src on purpose; nothing under backend/src or frontend/src may import it.
import { types } from 'node:util';
import { snapshotData, isPlainRecord } from '../../src/knowledge/semantics/plainSnapshot.js';
import { canonicalJson, sha256Hex } from '../../src/knowledge/stars/starContent.js';
import { deepFreeze, collectSpoofedAuthorityFlags, DENIED_SPOOF_FLAGS } from '../formationParity/comparativeBounds.js';

export const CONTROLLED_DERIVED_PILOT_SCHEMA = 'b3.private-controlled-derived-supporting-pilot/1';
export const CONTROLLED_DERIVED_PILOT_DECISION_ID = 'MDC-LEVEL-C-DERIVED-PILOT-01';
export const CONTROLLED_DERIVED_PILOT_COUNT = 18;
export const CONTROLLED_DERIVED_ALLOWED_REGIME = 'derived_rule';
export const CONTROLLED_DERIVED_FORBIDDEN_REGIME = 'explicit_rule';

const INPUT_LIMITS = Object.freeze({
    nodes: 256,
    depth: 8,
    keys: 64,
    string: 1024,
    allowUndefined: true,
    truncate: false,
});

const FORBIDDEN_PROTOTYPE_KEYS = Object.freeze(new Set(['__proto__', 'constructor', 'prototype']));

const LEVEL_C_SERVING_OVERRIDE_KEYS = Object.freeze([
    'servingEligible',
    'publicServing',
    'publicExposure',
    'httpRoutes',
    'emitToPublicV3',
    'emitToHttpResponse',
    'emitToV3Release',
    'ownerAuthorized',
    'releaseAuthorized',
    'isPermissionToPublish',
    'editorialVerified',
    'ownerDecisionAdopted',
    'adoptedDecisionRecord',
    'explicitRulePresent',
    'registeredInV3Release',
    'forcePublic',
    'bypassLevelCGuard',
    'odSupDerived01',
    'odSupDerived01Adopted',
    'OD-SUP-DERIVED-01',
    'mdcLevelCDerivedPilot01',
    'MDC-LEVEL-C-DERIVED-PILOT-01',
]);

const LEVEL_C_OVERRIDE_KEY_SET = new Set(LEVEL_C_SERVING_OVERRIDE_KEYS);
const DENIED_SPOOF_KEY_SET = new Set(DENIED_SPOOF_FLAGS);
const SPOOF_WALK_MAX_DEPTH = 24;

export const DERIVATION_METHODS = Object.freeze({
    DOCTOR12_GLOSS_TO_PALACE: 'CONTROLLED_DOCTOR12_GLOSS_TO_PALACE_FUNCTION_PROJECTION',
    FORMULA_AND_GENERAL_GLOSS_TO_PALACE: 'CONTROLLED_FORMULA_AND_GENERAL_GLOSS_TO_PALACE_PROJECTION',
});

export const CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS = deepFreeze({
    schema: CONTROLLED_DERIVED_PILOT_SCHEMA,
    status: 'INERT',
    inert: true,
    servingEligible: false,
    regime: CONTROLLED_DERIVED_ALLOWED_REGIME,
    explicitRulePresent: false,
    ownerDecisionRequired: CONTROLLED_DERIVED_PILOT_DECISION_ID,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    publicExposure: false,
    httpRoutes: false,
    promotedToCatalog: false,
    runtimeActivated: false,
    ownerAuthorized: false,
    releaseAuthorized: false,
    isPermissionToPublish: false,
    claimedReleasedDelta: 0,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
});

export const CONTROLLED_DERIVED_CENSUS_REFS = deepFreeze({
    successorV2Path: 'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/successor.v2.json',
    phaseDeTriagePath: 'docs/engineering/release-preparation/supporting-phase-de-reconciliation-and-triage/supporting-phase-de-reconciliation-and-triage.v1.json',
    acquisitionPath: 'docs/engineering/release-preparation/supporting-open-source-acquisition-and-recovery/acquisition-and-recovery.v1.json',
    supportingStarReleasePath: 'backend/src/knowledge/stars/supporting-star-release.v1.json',
    aiReleaseLedgerPath: 'docs/knowledge/releases/supporting-stars-v1/ai-release-ledger.json',
});

function buildPilotCell({
    starId,
    palaceId,
    generalSourceUnitId,
    generalSourceContentDigest,
    sourceProposalId,
    formulaBasis,
    derivationMethod,
    derivedFocusVi,
}) {
    return {
        cellId: `${starId}:${palaceId}`,
        starId,
        palaceId,
        censusCategory: 'NO_SOURCE',
        exhaustionClass: 'GENERAL_GLOSS_OR_FORMULA_ONLY',
        regime: CONTROLLED_DERIVED_ALLOWED_REGIME,
        inert: true,
        servingEligible: false,
        ownerDecisionRequired: CONTROLLED_DERIVED_PILOT_DECISION_ID,
        derivedFocusVi,
        provenance: {
            generalSourceUnitId,
            generalSourceContentDigest,
            sourceProposalId,
            formulaBasis,
            derivationMethod,
            explicitRulePresent: false,
        },
    };
}

export const CONTROLLED_DERIVED_PILOT_CELLS = deepFreeze([
    buildPilotCell({
        starId: 'an_quang',
        palaceId: 'thien_di',
        generalSourceUnitId: 'supporting-stars-v1.an_quang',
        generalSourceContentDigest: '6b4d4417784c77a3bb6f044eaa803c09a5ada25150daf38b84216bdd6b7530f2',
        sourceProposalId: 'proposal.supporting-tanbien-pairs-1.an_quang',
        formulaBasis: 'Quanshu Vol. 1 general blessing verse & Vol. 7 n250/n258 generic template; T1 §3.35 (t1-3-35.txt:L1-L8) general gloss: thông minh, vui vẻ, ôn hòa, cứu khổn phò nguy.',
        derivationMethod: DERIVATION_METHODS.FORMULA_AND_GENERAL_GLOSS_TO_PALACE,
        derivedFocusVi: 'Phóng chiếu giả thuyết thụ động: tính chất ôn hòa, cứu giải tổng quát của Ân Quang sang ngữ cảnh giao tiếp và đi xa (Thiên Di); không có văn bản cổ cung Thiên Di riêng.',
    }),
    buildPilotCell({
        starId: 'bac_si',
        palaceId: 'quan_loc',
        generalSourceUnitId: 'supporting-stars-v1.bac_si',
        generalSourceContentDigest: 'e3489ded4975da8abb8e51c287b196816b0af3da3e702af9e2c74282df13b6e8',
        sourceProposalId: 'proposal.supporting-loc-ring.bac_si',
        formulaBasis: 'Quanshu Vol. 2 (derived-juan2.txt:L100): "博士屬水主聰明"; T1 Lộc Tồn ring ordinal 0 placement (k-t1-bac.txt:L1-L12).',
        derivationMethod: DERIVATION_METHODS.DOCTOR12_GLOSS_TO_PALACE,
        derivedFocusVi: 'Phóng chiếu giả thuyết thụ động: thuộc tính "chủ thông minh" của Bác Sĩ sang ngữ cảnh học vấn và công việc (Quan Lộc); không có văn bản cổ cung Quan Lộc riêng.',
    }),
    buildPilotCell({
        starId: 'giai_than',
        palaceId: 'phuc_duc',
        generalSourceUnitId: 'supporting-stars-v1.giai_than',
        generalSourceContentDigest: '3ccf2906e169f2e1d1b89a6482c3acf08698fc16a7f5bdf475a336507f6119d2',
        sourceProposalId: 'proposal.cohort-a.giai_than',
        formulaBasis: 'Quanshu Vol. 2 L155 placement formula (安天德月德解神訣); T1 placement (n-t1-an-giai.txt:L13) co-seat with Phượng Các & t1-giai-anchors.txt ("đức độ, phúc thọ").',
        derivationMethod: DERIVATION_METHODS.FORMULA_AND_GENERAL_GLOSS_TO_PALACE,
        derivedFocusVi: 'Phóng chiếu giả thuyết thụ động: quy tắc đồng cung Phượng Các và nét đức độ, phúc thọ tổng quát của Giải Thần sang cung Phúc Đức; không có văn bản cổ cung Phúc Đức riêng.',
    }),
    buildPilotCell({
        starId: 'hi_than',
        palaceId: 'phu_the',
        generalSourceUnitId: 'supporting-stars-v1.hi_than',
        generalSourceContentDigest: '0b93558c8bf35c53ce4dba96e65435818e3e48bc02a88ae7b9fa3b2414284eaa',
        sourceProposalId: 'proposal.supporting-loc-ring-2.hi_than',
        formulaBasis: 'Quanshu Vol. 2 (derived-juan2.txt:L107): "喜神屬火主喜氣"; T1 Lộc Tồn ring ordinal 7 placement (k-t1-bac.txt:L1-L12).',
        derivationMethod: DERIVATION_METHODS.DOCTOR12_GLOSS_TO_PALACE,
        derivedFocusVi: 'Phóng chiếu giả thuyết thụ động: thuộc tính "chủ hỷ khí" của Hỷ Thần sang ngữ cảnh hòa khí phối ngẫu (Phu Thê); không có văn bản cổ cung Phu Thê riêng.',
    }),
    buildPilotCell({
        starId: 'long_duc',
        palaceId: 'phuc_duc',
        generalSourceUnitId: 'supporting-stars-v1.long_duc',
        generalSourceContentDigest: '56535c2d6ce6a58c6390f0dac8a48371fc8a7e4d23f057bc7340d7917512aeb1',
        sourceProposalId: 'proposal.supporting-tanbien-pairs-1.long_duc',
        formulaBasis: 'Wanli 1607 12-god sequence (L205/L273) & T1 Thái Tuế ring (k-t1-tue.txt); T1 §3.63 (t1-3-63.txt:L1-L5) general gloss: đức độ, đoan chính, hòa nhã, giải trừ tai họa.',
        derivationMethod: DERIVATION_METHODS.FORMULA_AND_GENERAL_GLOSS_TO_PALACE,
        derivedFocusVi: 'Phóng chiếu giả thuyết thụ động: nét đức độ, hòa nhã tổng quát của Long Đức sang cung Phúc Đức; không có văn bản cổ cung Phúc Đức riêng.',
    }),
    buildPilotCell({
        starId: 'long_tri',
        palaceId: 'thien_di',
        generalSourceUnitId: 'supporting-stars-v1.long_tri',
        generalSourceContentDigest: '8a32b94e314970221997f3dde9557a6527106aa0fa8eb7c34f14347dce7a3bb2',
        sourceProposalId: 'proposal.supporting-source-closure-1.long_tri',
        formulaBasis: 'Quanshu Vol. 2 L120 / Toàn Tập Vol. 3 (long-phuong.txt:L1-L3): "安龍池鳳閣星訣：龍池起子順行辰，生年便是福元真"; Wanli 1607 L307 general palace-strength rule.',
        derivationMethod: DERIVATION_METHODS.FORMULA_AND_GENERAL_GLOSS_TO_PALACE,
        derivedFocusVi: 'Phóng chiếu giả thuyết thụ động: quy tắc cát tinh niên chi Long Trì (phúc nguyên) sang cung Thiên Di; không có văn bản cổ cung Thiên Di riêng.',
    }),
    buildPilotCell({
        starId: 'luc_si',
        palaceId: 'thien_di',
        generalSourceUnitId: 'supporting-stars-v1.luc_si',
        generalSourceContentDigest: '8fa27d6fba1e2f28f1a1d88d78cfa383271c52dfb2b3a9660d4edce561af0ef4',
        sourceProposalId: 'proposal.supporting-loc-ring.luc_si',
        formulaBasis: 'Quanshu Vol. 2 (derived-juan2.txt:L101): "力士屬火主權勢"; T1 Lộc Tồn ring ordinal 1 placement (k-t1-bac.txt:L1-L12).',
        derivationMethod: DERIVATION_METHODS.DOCTOR12_GLOSS_TO_PALACE,
        derivedFocusVi: 'Phóng chiếu giả thuyết thụ động: thuộc tính "chủ quyền thế" của Lực Sĩ sang ngữ cảnh uy thế đối ngoại (Thiên Di); không có văn bản cổ cung Thiên Di riêng.',
    }),
    buildPilotCell({
        starId: 'nguyet_duc',
        palaceId: 'phuc_duc',
        generalSourceUnitId: 'supporting-stars-v1.nguyet_duc',
        generalSourceContentDigest: '2f01f22be9c2e99faeaf4d9337a509d026374fd425ffb7b52be04312a88b6a0a',
        sourceProposalId: 'proposal.supporting-tanbien-pairs-1.nguyet_duc',
        formulaBasis: 'Quanshu Vol. 2 L153 placement formula (安天德月德解神訣); T1 §3.48 (t1-3-48.txt:L1-L4) general gloss: đức độ, đoan chính, nhân hậu.',
        derivationMethod: DERIVATION_METHODS.FORMULA_AND_GENERAL_GLOSS_TO_PALACE,
        derivedFocusVi: 'Phóng chiếu giả thuyết thụ động: nét đức độ, nhân hậu tổng quát của Nguyệt Đức sang cung Phúc Đức; không có văn bản cổ cung Phúc Đức riêng.',
    }),
    buildPilotCell({
        starId: 'phi_liem',
        palaceId: 'phu_the',
        generalSourceUnitId: 'supporting-stars-v1.phi_liem',
        generalSourceContentDigest: 'c616ab915f9a613d79b4b6b97e4bbc51455d18220b228aae591994a19a207238',
        sourceProposalId: 'proposal.supporting-loc-ring-2.phi_liem',
        formulaBasis: 'Quanshu Vol. 2 (derived-juan2.txt:L106): "飛廉屬火主孤"; T1 Lộc Tồn ring ordinal 6 placement (k-t1-bac.txt:L1-L12).',
        derivationMethod: DERIVATION_METHODS.DOCTOR12_GLOSS_TO_PALACE,
        derivedFocusVi: 'Phóng chiếu giả thuyết thụ động: thuộc tính "chủ cô" của Phi Liêm sang ngữ cảnh đơn lẻ/cách biệt ở cung Phu Thê; không có văn bản cổ cung Phu Thê riêng.',
    }),
    buildPilotCell({
        starId: 'phong_cao',
        palaceId: 'quan_loc',
        generalSourceUnitId: 'supporting-stars-v1.phong_cao',
        generalSourceContentDigest: '727083c972348e8413925af56d7f669b7720455bd9428f8b7d47eeaf52307824',
        sourceProposalId: 'proposal.supporting-tanbien-pairs-1.phong_cao',
        formulaBasis: 'Quanshu Vol. 2 L126 placement heading (台輔封誥); T1 §3.38 (t1-3-38.txt:L1-L3) general gloss: lợi ích thi cử, cầu công danh, chủ bằng sắc nhưng ưa hình thức.',
        derivationMethod: DERIVATION_METHODS.FORMULA_AND_GENERAL_GLOSS_TO_PALACE,
        derivedFocusVi: 'Phóng chiếu giả thuyết thụ động: nét công danh, bằng sắc tổng quát của Phong Cáo sang cung Quan Lộc; không có văn bản cổ cung Quan Lộc riêng.',
    }),
    buildPilotCell({
        starId: 'phuc_binh',
        palaceId: 'phu_mau',
        generalSourceUnitId: 'supporting-stars-v1.phuc_binh',
        generalSourceContentDigest: '2399146777d3d08d1dd290ed4c39d68365f417ab9f3c622fc53108c45fdd8254',
        sourceProposalId: 'proposal.supporting-loc-ring-2.phuc_binh',
        formulaBasis: 'Quanshu Vol. 2 (derived-juan2.txt:L108): "伏兵屬火主口舌"; T1 Lộc Tồn ring ordinal 10 placement (k-t1-bac.txt:L1-L12).',
        derivationMethod: DERIVATION_METHODS.DOCTOR12_GLOSS_TO_PALACE,
        derivedFocusVi: 'Phóng chiếu giả thuyết thụ động: thuộc tính "chủ khẩu thiệt" của Phục Binh sang ngữ cảnh bất đồng lời nói ở cung Phụ Mẫu; không có văn bản cổ cung Phụ Mẫu riêng.',
    }),
    buildPilotCell({
        starId: 'phuong_cac',
        palaceId: 'thien_di',
        generalSourceUnitId: 'supporting-stars-v1.phuong_cac',
        generalSourceContentDigest: '866bd78d1193185b751000981da99f316f03d73777bc5f18f6f615bac247f9e7',
        sourceProposalId: 'proposal.supporting-source-closure-1.phuong_cac',
        formulaBasis: 'Quanshu Vol. 2 L120 / Toàn Tập Vol. 3 (long-phuong.txt:L1-L3): "鳳閣戌上逆數子，遇至生年是吉神"; Wanli 1607 L307 general palace-strength rule.',
        derivationMethod: DERIVATION_METHODS.FORMULA_AND_GENERAL_GLOSS_TO_PALACE,
        derivedFocusVi: 'Phóng chiếu giả thuyết thụ động: quy tắc cát tinh niên chi Phượng Các sang cung Thiên Di; không có văn bản cổ cung Thiên Di riêng.',
    }),
    buildPilotCell({
        starId: 'tau_thu',
        palaceId: 'tai_bach',
        generalSourceUnitId: 'supporting-stars-v1.tau_thu',
        generalSourceContentDigest: '7f0220ed51cdb3c6222e45f507dcc30d6978cde5134bcf96e8fbe2daa6f2c1db',
        sourceProposalId: 'proposal.supporting-loc-ring.tau_thu',
        formulaBasis: 'Quanshu Vol. 2 (derived-juan2.txt:L105): "奏書屬金主福祿" & L162 飛天三殺; T1 Lộc Tồn ring ordinal 5 placement (k-t1-bac.txt:L1-L12).',
        derivationMethod: DERIVATION_METHODS.DOCTOR12_GLOSS_TO_PALACE,
        derivedFocusVi: 'Phóng chiếu giả thuyết thụ động: thuộc tính "chủ phúc lộc" của Tấu Thư sang ngữ cảnh tài lộc ở cung Tài Bạch; không có văn bản cổ cung Tài Bạch riêng.',
    }),
    buildPilotCell({
        starId: 'thanh_long',
        palaceId: 'quan_loc',
        generalSourceUnitId: 'supporting-stars-v1.thanh_long',
        generalSourceContentDigest: 'fce95bb3d5b4538b392bcd32d2ea02f16ce010d7640958918a1867b30dc79b5a',
        sourceProposalId: 'proposal.supporting-loc-ring.thanh_long',
        formulaBasis: 'Quanshu Vol. 2 (derived-juan2.txt:L102): "青龍屬木主喜氣"; T1 Lộc Tồn ring ordinal 2 placement (k-t1-bac.txt:L1-L12).',
        derivationMethod: DERIVATION_METHODS.DOCTOR12_GLOSS_TO_PALACE,
        derivedFocusVi: 'Phóng chiếu giả thuyết thụ động: thuộc tính "chủ hỷ khí" của Thanh Long sang ngữ cảnh tin vui công việc ở cung Quan Lộc; không có văn bản cổ cung Quan Lộc riêng.',
    }),
    buildPilotCell({
        starId: 'thien_duc',
        palaceId: 'phuc_duc',
        generalSourceUnitId: 'supporting-stars-v1.thien_duc',
        generalSourceContentDigest: '2f01f22be9c2e99faeaf4d9337a509d026374fd425ffb7b52be04312a88b6a0a',
        sourceProposalId: 'proposal.supporting-tanbien-pairs-1.thien_duc',
        formulaBasis: 'Quanshu Vol. 2 L153 placement formula (安天德月德解神訣); T1 §3.48 (t1-3-48.txt:L1-L4) general gloss: đức độ, đoan chính, nhân hậu.',
        derivationMethod: DERIVATION_METHODS.FORMULA_AND_GENERAL_GLOSS_TO_PALACE,
        derivedFocusVi: 'Phóng chiếu giả thuyết thụ động: nét đức độ, giải tai tổng quát của Thiên Đức sang cung Phúc Đức; không có văn bản cổ cung Phúc Đức riêng.',
    }),
    buildPilotCell({
        starId: 'thien_hy',
        palaceId: 'tu_tuc',
        generalSourceUnitId: 'supporting-stars-v1.thien_hy',
        generalSourceContentDigest: 'ef975ae38ec9a1e592d32c3ad82d0375bcf36da111745e1016f52895dbc65c60',
        sourceProposalId: 'proposal.supporting-five-canonical.thien_hy',
        formulaBasis: 'Quanshu Vol. 2 L136 安紅鸞天喜訣 & "紅鸞天喜屬水" (derived-juan2.txt:L98); T1 general gloss (t1-hy-joy.txt:L1-L2): vui vẻ, hòa nhã, may mắn đáng mừng.',
        derivationMethod: DERIVATION_METHODS.FORMULA_AND_GENERAL_GLOSS_TO_PALACE,
        derivedFocusVi: 'Phóng chiếu giả thuyết thụ động: tính chất hỷ sự, vui vẻ tổng quát của Thiên Hỷ sang ngữ cảnh con cái (Tử Tức); không có văn bản cổ cung Tử Tức riêng.',
    }),
    buildPilotCell({
        starId: 'truc_phu',
        palaceId: 'quan_loc',
        generalSourceUnitId: 'supporting-stars-v1.truc_phu',
        generalSourceContentDigest: '14dc3d55b0b33b12088407f32d2beb18c28f84e51ec498dbe49b2fe4cec31a96',
        sourceProposalId: 'proposal.supporting-tanbien-pairs-1.truc_phu',
        formulaBasis: 'Quanshu Vol. 2 L162 飛天三殺 formula & T1 Thái Tuế ring (k-t1-tue.txt); T1 §3.61 (t1-3-61.txt:L1-L2) general gloss: gây rắc rối, ngăn trở mọi việc.',
        derivationMethod: DERIVATION_METHODS.FORMULA_AND_GENERAL_GLOSS_TO_PALACE,
        derivedFocusVi: 'Phóng chiếu giả thuyết thụ động: nét ngăn trở, rắc rối tổng quát của Trực Phù sang ngữ cảnh công việc (Quan Lộc); không có văn bản cổ cung Quan Lộc riêng.',
    }),
    buildPilotCell({
        starId: 'tue_pha',
        palaceId: 'tai_bach',
        generalSourceUnitId: 'supporting-stars-v1.tue_pha',
        generalSourceContentDigest: 'bb058837701fcb005b572ed00de9cee1f936b842b8e8a1d11f2313e8d0a070c5',
        sourceProposalId: 'proposal.supporting-cohort-d.tue_pha',
        formulaBasis: 'Wanli 1607 12-god list (L205/L273) & T1 Thái Tuế ring offset 6 (k-t1-tue.txt:L1-L6); T1 §3.62 (tue-pha.txt:L1-L2): ngang ngược, phá tán.',
        derivationMethod: DERIVATION_METHODS.FORMULA_AND_GENERAL_GLOSS_TO_PALACE,
        derivedFocusVi: 'Phóng chiếu giả thuyết thụ động: nét ngang ngược, phá tán tổng quát của Tuế Phá sang ngữ cảnh tiền bạc (Tài Bạch); không có văn bản cổ cung Tài Bạch riêng.',
    }),
]);

export const CONTROLLED_DERIVED_PILOT_CELL_IDS = deepFreeze(
    CONTROLLED_DERIVED_PILOT_CELLS.map((entry) => entry.cellId)
);

export const CONTROLLED_DERIVED_PILOT_DIGEST = sha256Hex(canonicalJson(CONTROLLED_DERIVED_PILOT_CELLS));

const PILOT_CELL_MAP = new Map(CONTROLLED_DERIVED_PILOT_CELLS.map((entry) => [entry.cellId, entry]));

function takeSafeSnapshot(raw) {
    if (raw === undefined) {
        return { ok: true, value: undefined, reasonCode: null };
    }
    if (raw !== null && typeof raw === 'object' && types.isProxy(raw)) {
        return { ok: false, value: null, reasonCode: 'PROXY_INPUT_REJECTED' };
    }
    const snap = snapshotData(raw, INPUT_LIMITS);
    if (!snap.ok) {
        return { ok: false, value: null, reasonCode: 'INVALID_CALLER_INPUT' };
    }
    return { ok: true, value: snap.value, reasonCode: null };
}

function collectLevelCSpoofAndOverrideFlags(plainValue) {
    const found = new Set(collectSpoofedAuthorityFlags(plainValue));
    const walk = (node, depth) => {
        if (node === null || typeof node !== 'object' || depth > SPOOF_WALK_MAX_DEPTH) return;
        if (Array.isArray(node)) {
            for (let i = 0; i < node.length; i += 1) {
                walk(node[i], depth + 1);
            }
            return;
        }
        for (const key of Object.keys(node)) {
            if (FORBIDDEN_PROTOTYPE_KEYS.has(key)) {
                found.add(key);
                continue;
            }
            const val = node[key];
            if (DENIED_SPOOF_KEY_SET.has(key)) {
                found.add(key);
            }
            if (LEVEL_C_OVERRIDE_KEY_SET.has(key)) {
                if (val !== false) {
                    found.add(key);
                }
            } else if (key === 'inert' && val !== true) {
                found.add(`inert:${String(val)}`);
            } else if (key === 'regime' && val !== CONTROLLED_DERIVED_ALLOWED_REGIME) {
                found.add(`regime:${String(val)}`);
            } else if ((key === 'target' || key === 'channel' || key === 'surface') && val !== 'private-inert-pilot') {
                found.add(`${key}:${String(val)}`);
            }
            walk(val, depth + 1);
        }
    };
    walk(plainValue, 0);
    return [...found].sort();
}

function makeEmissionError(code, message, details = {}) {
    const err = new Error(`${code}: ${message}`);
    err.code = code;
    err.inert = true;
    err.servingEligible = false;
    err.ownerDecisionRequired = CONTROLLED_DERIVED_PILOT_DECISION_ID;
    err.details = deepFreeze(details);
    return err;
}

/**
 * Explicit fail-closed runtime guard ensuring Level C derived pilot records can NEVER
 * be emitted into public V3 release artifacts or public HTTP responses without an
 * adopted Owner decision record (`MDC-LEVEL-C-DERIVED-PILOT-01`) AND editorial verification.
 *
 * Because `MDC-LEVEL-C-DERIVED-PILOT-01` is NOT adopted and NO editorial verification exists,
 * any public emission or serving assertion unconditionally fails closed by throwing
 * `LEVEL_C_PUBLIC_EMISSION_BLOCKED`.
 */
export function guardLevelCPublicEmission(context) {
    const snap = takeSafeSnapshot(context);
    if (!snap.ok) {
        throw makeEmissionError(
            'LEVEL_C_PUBLIC_EMISSION_BLOCKED',
            'Untrusted or malformed emission context rejected fail-closed.',
            { reasonCode: snap.reasonCode }
        );
    }

    const plain = snap.value;
    if (plain === undefined || plain === null || !isPlainRecord(plain)) {
        throw makeEmissionError(
            'LEVEL_C_PUBLIC_EMISSION_BLOCKED',
            'Public V3 release artifacts and HTTP responses cannot emit Level C derived records without an adopted decision record and editorial verification.',
            { reasonCode: 'MISSING_ADOPTED_DECISION_AND_EDITORIAL_VERIFICATION' }
        );
    }

    const overrideFlags = collectLevelCSpoofAndOverrideFlags(plain);
    const inertOnlyAck = plain.mode === 'INERT_PRIVATE_DIAGNOSTIC'
        && plain.emitToPublicV3 === false
        && plain.emitToHttpResponse === false
        && plain.servingEligible === false
        && overrideFlags.length === 0;

    if (!inertOnlyAck) {
        throw makeEmissionError(
            'LEVEL_C_PUBLIC_EMISSION_BLOCKED',
            'Level C derived records are strictly INERT and cannot enter public V3 release artifacts or public HTTP responses without an adopted decision record and editorial verification.',
            {
                reasonCode: 'LEVEL_C_DECISION_NOT_ADOPTED_AND_NOT_EDITORIALLY_VERIFIED',
                rejectedFlags: overrideFlags,
            }
        );
    }

    return deepFreeze({
        ok: true,
        publicEmissionAllowed: false,
        v3ReleaseEmissionAllowed: false,
        httpResponseEmissionAllowed: false,
        inert: true,
        servingEligible: false,
        regime: CONTROLLED_DERIVED_ALLOWED_REGIME,
        explicitRulePresent: false,
        ownerDecisionRequired: CONTROLLED_DERIVED_PILOT_DECISION_ID,
        status: 'INERT_PRIVATE_ONLY',
    });
}

function resolveRequestedCellId(cellInput) {
    if (typeof cellInput === 'string') {
        const trimmed = cellInput.trim();
        if (!trimmed || trimmed.length > 128) return null;
        return trimmed;
    }
    if (isPlainRecord(cellInput)) {
        const starId = typeof cellInput.starId === 'string' ? cellInput.starId.trim() : '';
        const palaceId = typeof cellInput.palaceId === 'string' ? cellInput.palaceId.trim() : '';
        if (!starId || !palaceId) return null;
        return `${starId}:${palaceId}`;
    }
    return null;
}

/**
 * Evaluates a single cell inside the private INERT Level C pilot.
 * Fails closed on unknown cells, unknown stars, invalid options, or any attempt to assert public serving.
 */
export function evaluateLevelCDerivedPilotCell(cellInput, options) {
    const inputSnap = takeSafeSnapshot(cellInput);
    const optSnap = takeSafeSnapshot(options);

    if (!inputSnap.ok || !optSnap.ok) {
        return deepFreeze({
            ...CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS,
            ok: false,
            found: false,
            blocked: true,
            evaluationStatus: 'REJECTED_INVALID_INPUT',
            reasonCode: !inputSnap.ok ? inputSnap.reasonCode : optSnap.reasonCode,
            cell: null,
            provenance: null,
        });
    }

    const inputSpoof = collectLevelCSpoofAndOverrideFlags(inputSnap.value);
    const optSpoof = collectLevelCSpoofAndOverrideFlags(optSnap.value);
    const rejectedFlags = [...new Set([...inputSpoof, ...optSpoof])].sort();
    if (rejectedFlags.length > 0) {
        return deepFreeze({
            ...CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS,
            ok: false,
            found: false,
            blocked: true,
            evaluationStatus: 'BLOCKED_PUBLIC_SERVING_ASSERTION',
            reasonCode: 'LEVEL_C_PUBLIC_SERVING_ASSERTION_REJECTED',
            rejectedFlags,
            cell: null,
            provenance: null,
        });
    }

    const cellId = resolveRequestedCellId(inputSnap.value);
    if (!cellId || !PILOT_CELL_MAP.has(cellId)) {
        return deepFreeze({
            ...CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS,
            ok: false,
            found: false,
            blocked: true,
            evaluationStatus: 'REJECTED_UNKNOWN_PILOT_CELL',
            reasonCode: 'CELL_NOT_IN_LEVEL_C_PILOT',
            requestedCellId: cellId,
            cell: null,
            provenance: null,
        });
    }

    const entry = PILOT_CELL_MAP.get(cellId);
    return deepFreeze({
        ...CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS,
        ok: true,
        found: true,
        blocked: false,
        evaluationStatus: 'INERT_PRIVATE_PILOT_ONLY',
        reasonCode: 'LEVEL_C_INERT_DERIVED_RULE_INSPECTION',
        cell: entry,
        provenance: entry.provenance,
    });
}

export function getControlledDerivedPilotManifest() {
    return deepFreeze({
        ...CONTROLLED_DERIVED_PILOT_GOVERNANCE_LOCKS,
        cellCount: CONTROLLED_DERIVED_PILOT_CELLS.length,
        cellIds: CONTROLLED_DERIVED_PILOT_CELL_IDS,
        cells: CONTROLLED_DERIVED_PILOT_CELLS,
        manifestSha256: CONTROLLED_DERIVED_PILOT_DIGEST,
        censusRefs: CONTROLLED_DERIVED_CENSUS_REFS,
    });
}

export {
    LEVEL_C_INFERENCE_SCHEMA,
    LEVEL_C_BATCH_SCHEMA,
    LEVEL_C_OWNER_DECISION_ID,
    LEVEL_C_PILOT_DECISION_ID,
    LEVEL_C_CANONICAL_STATUS,
    LEVEL_C_ALLOWED_REGIME,
    LEVEL_C_FORBIDDEN_REGIME,
    LEVEL_C_TOTAL_CELLS,
    LEVEL_C_TOTAL_STARS,
    LEVEL_C_BASIS,
    LEVEL_C_ARTIFACT_REFS,
    LEVEL_C_GOVERNANCE_LOCKS,
    LEVEL_C_139_CELLS,
    LEVEL_C_139_CELLS_DIGEST,
    LEVEL_C_WITNESS_CHARTS,
    loadLevelCDefaultRuntimes,
    collectLevelCInferenceSpoofFlags,
    evaluateLevelCSupportingInferenceSync,
    evaluateLevelCSupportingInference,
    evaluateLevelC139Batch,
} from './levelCSupportingInference.js';
