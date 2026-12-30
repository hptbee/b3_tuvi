// Phase E: Read-only, source-backed Formation Lifecycle Metadata across all 23 source-supported
// Tân Biên formations (plus the 7 Ming W1 pure-geometry formations in the Phase A2 pipeline).
// Pure data & O(1) lookup helpers only (no fs/env/clock/network, no fabricated prose or mutations).
//
// Truthful primary-span inventory across the 23 source-supported Tân Biên formations:
// - thanhCach (Primary Establishment): 23 / 23 primary-span backed.
// - phaCach (Breaking / Diminishing): 1 disputed (combo_01), 10 Q-19.5 DIMINISHES qualifier (held), 12 UNRESOLVED.
// - bienCach (Transformation): 23 / 23 UNRESOLVED (ZERO fabricated mutations!).
// - cuuGiai (Rescue / Restoration): 1 gated (combo_26), 22 UNRESOLVED.
// - reinforcement (Non-gating grade/reinforcement clause): 13 / 23 present, 10 / 23 null.

const deepFreeze = (v) => {
    if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) {
        Object.values(v).forEach(deepFreeze);
        Object.freeze(v);
    }
    return v;
};

export const FORMATION_LIFECYCLE_METADATA_SCHEMA = 'b3.formationsV3.lifecycle-metadata/1';

const UNRESOLVED_NO_PRIMARY = Object.freeze({
    status: 'UNRESOLVED_NO_PRIMARY_CLAUSE',
    mustStayUnresolved: true,
    clause: null,
});

const Q195_DIMINISHES_HELD = Object.freeze({
    status: 'QUALIFIER_Q195_DIMINISHES_NOT_HARD_BREAKER',
    mustStayUnresolved: false,
    clause: '19.5 Phụ luận Q-19.5: xa lánh Tuần, Triệt, Sát tinh, Bại tinh (DIMINISHES qualifier, blocked by D2P-6/SP-01/D2P-7).',
});

const KQL_REINFORCEMENT = Object.freeze({
    present: true,
    nonGating: true,
    summary: '19.5 non-gating GRADE: Khoa, Quyền, Lộc hội hợp toàn mỹ.',
});

const NO_REINFORCEMENT = Object.freeze({
    present: false,
    nonGating: true,
    summary: null,
});

const PUBLIC_LIFECYCLE_CLEAN = Object.freeze({
    thanhCach: 'SOURCE_BACKED',
    phaCach: 'UNRESOLVED',
    bienCach: 'UNRESOLVED',
    cuuGiai: 'UNRESOLVED',
});

const PUBLIC_LIFECYCLE_Q195 = Object.freeze({
    thanhCach: 'SOURCE_BACKED',
    phaCach: 'QUALIFIER_HELD',
    bienCach: 'UNRESOLVED',
    cuuGiai: 'UNRESOLVED',
});

const PUBLIC_LIFECYCLE_DISPUTED_PHA = Object.freeze({
    thanhCach: 'SOURCE_BACKED',
    phaCach: 'DISPUTED_HELD',
    bienCach: 'UNRESOLVED',
    cuuGiai: 'UNRESOLVED',
});

const PUBLIC_LIFECYCLE_GATED_CUU_GIAI = Object.freeze({
    thanhCach: 'SOURCE_BACKED',
    phaCach: 'UNRESOLVED',
    bienCach: 'UNRESOLVED',
    cuuGiai: 'GATED_HELD',
});

export const FORMATION_LIFECYCLE_METADATA_23 = deepFreeze([
    {
        combinationId: 'combo_01',
        definitionIds: ['FD-01'],
        nameVi: 'Tử Phủ Đồng Cung',
        researchDecision: 'AI_ACCEPTED',
        locator: 'phu-giai/57',
        spanFile: 'docs/knowledge/passages/tu-phu-dong-cung/span.txt',
        passageDigest: 'f58dc4692312e3b8e17dedf7ce2bc33b540716fdc4c72959d47be3572e80f384',
        anchors: ['menh'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['Tử Phủ đồng cung vô Sát', 'Cung Mệnh an tại Dần, Thân có Tử Phủ tọa thủ đồng cung'],
        },
        phaCach: {
            status: 'DISPUTED_EXCLUSION_UNDEFINED_SET',
            mustStayUnresolved: false,
            clause: 'Verse "vô Sát" (disputed REVIEW_A undefined_set:Sát vs REVIEW_B null).',
        },
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: {
            present: true,
            nonGating: true,
            summary: 'Non-gating stem outcome grade: Tuổi Giáp vs các tuổi khác (private Layer-2 DPC models A3-SPEC-WM22-01 6-sat breaker & rescue, not in phu-giai/57).',
        },
        geometricImpossibleNote: null,
        publicLifecycle: PUBLIC_LIFECYCLE_DISPUTED_PHA,
    },
    {
        combinationId: 'combo_03',
        definitionIds: ['FD-06'],
        nameVi: 'Cơ Nguyệt Đồng Lương',
        researchDecision: 'AI_ACCEPTED',
        locator: 'phu-giai/76',
        spanFile: 'docs/knowledge/passages/co-nguyet-dong-luong/span.txt',
        passageDigest: '2bec18168b5c9ed8f3f2ce3603711ce298986b39f79266e0123cdb5c1cda2dee',
        anchors: ['menh'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['Cung Mệnh có Cơ, Nguyệt, Đồng Lương hội hợp'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        geometricImpossibleNote: null,
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'combo_05',
        definitionIds: ['FD-V05A', 'FD-V05B'],
        nameVi: 'Nhật Nguyệt Tịnh Minh',
        researchDecision: 'CONFLICT',
        locator: '19.2.15+19.5',
        spanFile: 'docs/knowledge/passages/nhat-nguyet-tinh-minh/span.txt',
        passageDigest: '9a25d0c9264bdb03790256f8117f78975c9d56ca48e83a084b285ca049b0a519',
        anchors: ['menh', 'quan_loc'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['an tại Sửu có Nhật tọa thủ tại Tý và Nguyệt tọa thủ tại Hợi hợp chiếu'],
        },
        phaCach: Q195_DIMINISHES_HELD,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: KQL_REINFORCEMENT,
        geometricImpossibleNote: 'Sửu disjunct (Nhật Tý + Nguyệt Hợi) is 0/12 impossible; Mùi disjunct (Nhật Mão + Nguyệt Hợi) is 1/12 possible.',
        publicLifecycle: PUBLIC_LIFECYCLE_Q195,
    },
    {
        combinationId: 'combo_06',
        definitionIds: ['FD-P3-06'],
        nameVi: 'Minh Châu Xuất Hải',
        researchDecision: 'AI_ACCEPTED',
        locator: '19.2.12+19.2.13+19.5',
        spanFile: 'docs/knowledge/passages/minh-chau-xuat-hai/span.txt',
        passageDigest: '80539f3dfae40951f28fbd662d63b2d0966d05a6eb1dcb4b07ad03af25d4c5e2',
        anchors: ['menh', 'quan_loc'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['Coi Qúy cục 19.2.13', 'Cung Mệnh hay Quan Lộc an tại Tý, có Nguyệt tọa thủ'],
        },
        phaCach: Q195_DIMINISHES_HELD,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: KQL_REINFORCEMENT,
        geometricImpossibleNote: null,
        publicLifecycle: PUBLIC_LIFECYCLE_Q195,
    },
    {
        combinationId: 'combo_07',
        definitionIds: ['FD-V07A', 'FD-V07B'],
        nameVi: 'Cự Nhật Đồng Cung',
        researchDecision: 'CONFLICT',
        locator: 'phu-giai/88',
        spanFile: 'docs/knowledge/passages/cu-nhat-dong-cung/span.txt',
        passageDigest: '92f5e2400be292d5b760020719797ed802624e53327982e3f30d3d284958b550',
        anchors: ['menh'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['Cung Mệnh có Cự, Nhật tọa thủ đồng cung'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        geometricImpossibleNote: null,
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'combo_09',
        definitionIds: ['FD-04'],
        nameVi: 'Nguyệt Lãng Thiên Môn',
        researchDecision: 'AI_ACCEPTED',
        locator: '19.2.11+19.5',
        spanFile: 'docs/knowledge/reviews/nguyet-lang-thien-mon/span.txt',
        passageDigest: '950bae3902afe40ca2d65daff0e20bab3fdd0e8fe9667a4804f84d45c276ee3e',
        anchors: ['menh', 'quan_loc'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['Cung Mệnh hay Quan Lộc an tại Hợi có Nguyệt tọa thủ', 'rất cần phải xa lánh Tuần, Triệt, Sát tinh và Bại tinh'],
        },
        phaCach: Q195_DIMINISHES_HELD,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: KQL_REINFORCEMENT,
        geometricImpossibleNote: null,
        publicLifecycle: PUBLIC_LIFECYCLE_Q195,
    },
    {
        combinationId: 'combo_11',
        definitionIds: ['FD-V11A', 'FD-V11B'],
        nameVi: 'Thất Sát Triều Đẩu',
        researchDecision: 'CONFLICT',
        locator: '19.2.8+19.5',
        spanFile: 'docs/knowledge/passages/that-sat-trieu-dau/span.txt',
        passageDigest: 'd12a6735c86037ff271cea98193769dbd9f405f398e459b281e126c8ef0f84ee',
        anchors: ['menh', 'quan_loc'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['an tại Dần, Thân có Sát tọa thủ và có Tử, Phủ (đồng cung) xung chiếu'],
        },
        phaCach: Q195_DIMINISHES_HELD,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: KQL_REINFORCEMENT,
        geometricImpossibleNote: null,
        publicLifecycle: PUBLIC_LIFECYCLE_Q195,
    },
    {
        combinationId: 'combo_12',
        definitionIds: ['FD-V12A', 'FD-V12B'],
        nameVi: 'Tham Vũ Đồng Hành',
        researchDecision: 'CONFLICT',
        locator: 'phu-giai/83',
        spanFile: 'docs/knowledge/passages/tham-vu-dong-hanh/span.txt',
        passageDigest: 'd984566cbce8d7ed26acc141c078fc30557f1dc54b0aaa6ccd938fe1e1192786',
        anchors: ['menh'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['Cung Mệnh an tại Sửu, Mùi có Tham Vũ tọa thủ đồng cung'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        geometricImpossibleNote: null,
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'combo_18',
        definitionIds: ['FD-P3-18'],
        nameVi: 'Khoa Minh Lộc Ám',
        researchDecision: 'AI_ACCEPTED',
        locator: '19.2.25+19.5',
        spanFile: 'docs/knowledge/passages/khoa-minh-loc-am/span.txt',
        passageDigest: '8bf75a720401adf6633278a514636db453d887e51c548459681d48f7b654fd95',
        anchors: ['menh', 'quan_loc'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['Cung Mệnh hay Quan Lộc có Khoa tọa thủ và có Lộc nhị hợp'],
        },
        phaCach: Q195_DIMINISHES_HELD,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: KQL_REINFORCEMENT,
        geometricImpossibleNote: null,
        publicLifecycle: PUBLIC_LIFECYCLE_Q195,
    },
    {
        combinationId: 'combo_19',
        definitionIds: ['FD-P3-19'],
        nameVi: 'Lộc Mã Giao Trì',
        researchDecision: 'AI_ACCEPTED',
        locator: 'phu-giai/42',
        spanFile: 'docs/knowledge/passages/loc-ma-giao-tri/span.txt',
        passageDigest: 'b9db6f04daeb0cc649911650b17e991665d7eb7659fb4942b9ea9ecd0c90a044',
        anchors: ['menh'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['Lộc Tồn xung chiếu', 'Lộc, Mã gặp nhau'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        geometricImpossibleNote: 'Chiết Túc Mã (Đà La đồng cung/xung chiếu Thiên Mã, q3-t1-ma.txt:23-24) is 0/518,400 impossible when Lộc Tồn opposes Thiên Mã.',
        companionBreakersNote: 'q3-t1-ma.txt distinguishes Chiết Tiễn Mã (co-resident Lộc Tồn) and tracks companion breakers Tử Mã (:27 Tuần/Triệt), Phù Thi Mã (:21-22 Thiên Hình), Cùng Đồ Mã (:25-26 Tuyệt/Hợi).',
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'combo_25',
        definitionIds: ['FD-P3-25'],
        nameVi: 'Lộc Phùng Xung Phá',
        researchDecision: 'AI_ACCEPTED',
        locator: 'phu-giai/107',
        spanFile: 'docs/knowledge/passages/loc-phung-xung-pha/span.txt',
        passageDigest: 'dde88f71670dd942f697c658538818d54dbcd4117057e21bc4f963a94f803690',
        anchors: ['menh'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['Cung Mệnh có Lộc tọa thủ, gặp Phá xung chiếu'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        geometricImpossibleNote: null,
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'combo_26',
        definitionIds: ['FD-V26A', 'FD-V26B'],
        nameVi: 'Mã Lạc Không Vong',
        researchDecision: 'CONFLICT',
        locator: '19.3.8+19.5',
        spanFile: 'docs/knowledge/passages/ma-lac-khong-vong/span.txt',
        passageDigest: 'f137f8ad547c20bed29634097b9520b3e880cb72a49b03e03671dd7bfcd48652',
        anchors: ['menh'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['Mã thủ Mệnh gặp Tuần, Triệt án ngữ'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: {
            status: 'PRIMARY_RECOVERY_CLAUSE_UNDEFINED_SET',
            mustStayUnresolved: false,
            clause: '19.5 Bần tiện cục Phụ luận: gặp Tuần/Triệt đỡ xấu, gặp nhiều sao sáng sủa tốt đẹp trở lại tốt đẹp (UNDEFINED_SOURCE_SET + brightness + tension with defining Tuần/Triệt).',
        },
        reinforcement: NO_REINFORCEMENT,
        geometricImpossibleNote: null,
        publicLifecycle: PUBLIC_LIFECYCLE_GATED_CUU_GIAI,
    },
    {
        combinationId: 'combo_27',
        definitionIds: ['FD-P3-27'],
        nameVi: 'Cự Hỏa Kình Dương',
        researchDecision: 'AI_ACCEPTED',
        locator: 'phu-giai/90',
        spanFile: 'docs/knowledge/passages/cu-hoa-kinh-duong/span.txt',
        passageDigest: 'de4d59465bb2119539df09a1e64e1e8b788c90dcc67c70b38cc1f309c8aa13ad',
        anchors: ['menh'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['Cung Mệnh có Cự tọa thủ, gặp Hỏa, Kình, Đà hội hợp'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        geometricImpossibleNote: 'Kình & Đà always flank Lộc Tồn (distance 2), so never both in tam_hop (only tam_phuong_tu_chinh).',
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'combo_28',
        definitionIds: ['FD-P3-28'],
        nameVi: 'Phiếm Thủy Đào Hoa',
        researchDecision: 'AI_ACCEPTED',
        locator: 'phu-giai/84',
        spanFile: 'docs/knowledge/passages/phiem-thuy-dao-hoa/span.txt',
        passageDigest: '82b1bb7a381221602ea04155878d91d722117636feba4561f3a31168a3a48d7d',
        anchors: ['menh'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['Cung Mệnh an tại Hợi, Tý có Tham tọa thủ', 'gặp Kình đồng cung, hay gặp Đà đồng cung'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        geometricImpossibleNote: null,
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'combo_32',
        definitionIds: ['FD-02'],
        nameVi: 'Mệnh Vô Chính Diệu',
        researchDecision: 'AI_ACCEPTED',
        locator: 'dai-cuong/31',
        spanFile: 'docs/knowledge/passages/menh-vo-chinh-dieu/span.txt',
        passageDigest: '4263a08821c9956bbfb370bc450dacaaa61cad744effa7124a13a8e611628c0b',
        anchors: ['menh'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['Nếu cung an Mệnh không có Chính diệu, gọi là Mệnh vô Chính diệu'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        geometricImpossibleNote: null,
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'combo_33',
        definitionIds: ['FD-P3-33'],
        nameVi: 'Ám Lộc',
        researchDecision: 'AI_ACCEPTED',
        locator: 'phu-giai/108',
        spanFile: 'docs/knowledge/passages/am-loc/span.txt',
        passageDigest: '36f820279d7749885fea12f70fea6c3db8d6b87da57e66756b2509112eee7917',
        anchors: ['menh'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['có Lộc Tồn tọa thủ, cung nhị hợp có Hóa Lộc tọa thủ'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        geometricImpossibleNote: null,
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'combo_34',
        definitionIds: ['FD-V34A', 'FD-V34B'],
        nameVi: 'Tử Phủ Triều Viên',
        researchDecision: 'CONFLICT',
        locator: '19.2.2+19.5',
        spanFile: 'docs/knowledge/passages/tu-phu-trieu-vien/span.txt',
        passageDigest: '9045f8516a9d0b1e5ead4aaeb4ea527c28aebddd68f2a760243e43499d34f6c2',
        anchors: ['menh', 'quan_loc'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['có Tử sáng sủa tốt đẹp tọa thủ và có Phủ chiếu'],
        },
        phaCach: Q195_DIMINISHES_HELD,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: KQL_REINFORCEMENT,
        geometricImpossibleNote: null,
        publicLifecycle: PUBLIC_LIFECYCLE_Q195,
    },
    {
        combinationId: 'combo_36',
        definitionIds: ['FD-03'],
        nameVi: 'Tả Hữu Đồng Cung',
        researchDecision: 'AI_ACCEPTED',
        locator: 'phu-giai/109',
        spanFile: 'docs/knowledge/passages/ta-huu-dong-cung/span.txt',
        passageDigest: '7a9bc916e869db67b39a963ffd8e1dc965b3bd4cadbbf3bbec1b6e35ce56ee2b',
        anchors: ['menh'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['Cung Mệnh an tại Sửu, Mùi, có Tả, Hữu tọa thủ đồng cung'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: {
            present: true,
            nonGating: true,
            summary: 'Non-gating GRADE G-FD03-HOI-HOP: nhất là Khoa, Quyền, Lộc.',
        },
        geometricImpossibleNote: null,
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'combo_38',
        definitionIds: ['FD-V38A', 'FD-V38B'],
        nameVi: 'Nhật Nguyệt Đồng Lâm',
        researchDecision: 'CONFLICT',
        locator: '19.2.14+19.5',
        spanFile: 'docs/knowledge/passages/nhat-nguyet-dong-lam/span.txt',
        passageDigest: '772523f5fecb776b9c291b82447b1099ddbec216755396c9a054898a433010c4',
        anchors: ['menh', 'quan_loc'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['an tại Mùi có Nhật, Nguyệt tọa thủ đồng cung tại Sửu xung chiếu'],
        },
        phaCach: Q195_DIMINISHES_HELD,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: KQL_REINFORCEMENT,
        geometricImpossibleNote: 'Sửu disjunct (Nhật Tý + Nguyệt Hợi) is 0/12 impossible; Mùi disjunct (Nhật+Nguyệt tại Sửu xung) is 1/12 possible.',
        publicLifecycle: PUBLIC_LIFECYCLE_Q195,
    },
    {
        combinationId: 'combo_48',
        definitionIds: ['FD-V48A', 'FD-V48B'],
        nameVi: 'Hình Tù Giáp Ấn',
        researchDecision: 'CONFLICT',
        locator: '19.2.18+19.5',
        spanFile: 'docs/knowledge/passages/hinh-tu-giap-an/span.txt',
        passageDigest: 'bce5f042964ab0ae3a2afde54e334c6b09eb5207a85bf0225ca064f3f92bcb98',
        anchors: ['menh', 'quan_loc'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['có Ấn tọa thủ, có Hình, Liêm giáp cung'],
        },
        phaCach: Q195_DIMINISHES_HELD,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: KQL_REINFORCEMENT,
        geometricImpossibleNote: 'Ấn star identity unresolved (Thiên Tướng vs Quốc Ấn); if Thiên Tướng, Liêm flanking Tướng is 0/12 impossible.',
        publicLifecycle: PUBLIC_LIFECYCLE_Q195,
    },
    {
        combinationId: 'combo_54',
        definitionIds: ['FD-P3-54'],
        nameVi: 'Phủ Tướng Triều Viên',
        researchDecision: 'AI_ACCEPTED',
        locator: '19.2.5+19.5',
        spanFile: 'docs/knowledge/passages/phu-tuong-trieu-vien/span.txt',
        passageDigest: 'e4c1cfdead3bfe5a369a50e9a2fd0c61ffd848670b777b038b834ed4b3e1d297',
        anchors: ['menh', 'quan_loc'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['có Phủ sáng sủa tốt đẹp tọa thủ và có Tướng chiếu'],
        },
        phaCach: Q195_DIMINISHES_HELD,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: KQL_REINFORCEMENT,
        geometricImpossibleNote: 'Thiên Tướng is always +4 (tam hợp) from Thiên Phủ, so CONV-CHIEU-ZONE opposite is 0/12 unsatisfiable.',
        publicLifecycle: PUBLIC_LIFECYCLE_Q195,
    },
    {
        combinationId: 'combo_55',
        definitionIds: ['FD-V55A', 'FD-V55B'],
        nameVi: 'Nhật Lệ Trung Thiên',
        researchDecision: 'CONFLICT',
        locator: 'phu-giai/70',
        spanFile: 'docs/knowledge/passages/nhat-le-trung-thien/span.txt',
        passageDigest: '54375e708b99f295a6700aca5548bff97fe8a558e4a0a04626353761e36cc265',
        anchors: ['menh'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['Cung Mệnh an tại Ngọ, có Nhật tọa thủ'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: {
            present: true,
            nonGating: true,
            summary: 'Non-gating stem outcome note: Canh/Tân/Đinh/Kỷ chuyên quyền + phú quý tột bậc vs other stems.',
        },
        geometricImpossibleNote: null,
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'combo_59',
        definitionIds: ['FD-05'],
        nameVi: 'Quân Thần Khánh Hội',
        researchDecision: 'AI_ACCEPTED',
        locator: '19.2.3+19.2.4+19.5',
        spanFile: 'docs/knowledge/passages/quan-than-khanh-hoi/span.txt',
        passageDigest: '56f853f9f34d622075312af673416400bc7ce8aace930e6f06980ba66c063996',
        anchors: ['menh', 'quan_loc'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['Cung Mệnh hay Quan Lộc có Tử sáng sủa tốt đẹp tọa thủ có Phụ - Bật hợp chiếu', 'có thêm đủ bộ Xương, Khúc, Khôi, Việt, Long, Phượng hội hợp'],
        },
        phaCach: Q195_DIMINISHES_HELD,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: KQL_REINFORCEMENT,
        geometricImpossibleNote: null,
        publicLifecycle: PUBLIC_LIFECYCLE_Q195,
    },
]);

export const FORMATION_LIFECYCLE_METADATA_W1_7 = deepFreeze([
    {
        combinationId: 'patterns-19',
        definitionIds: ['W3-PURE-01-PATTERNS-19'],
        nameVi: 'Phụ Bật Giáp Mệnh',
        locator: 'w1_tongyuan_E.txt:L168',
        passageDigest: '9a07a9dc2b6364f0571672146f5a1aa8bc546c04ece251502867cd278c820f3e',
        anchors: ['menh'],
        thanhCach: { status: 'SOURCE_BACKED_PRIMARY_SPAN', literal: ['左右夾命為貴格'] },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'patterns-20',
        definitionIds: ['W3-PURE-02-PATTERNS-20'],
        nameVi: 'Xương Khúc Giáp Mệnh',
        locator: 'w1_shisi_A.txt:L21-25',
        passageDigest: '1c6b127083dab4a43ce6869a149dad5275be5711fb4edba13b11713618ca41b7',
        anchors: ['menh'],
        thanhCach: { status: 'SOURCE_BACKED_PRIMARY_SPAN', literal: ['有昌曲夾命', '皆為夾貴格'] },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: { present: true, nonGating: true, summary: 'Secondary-anchor caveats disclosed (D:166 吉多方論; F:33-36 不逢空劫羊鈴), not encoded as structural gates.' },
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'dinggui-04',
        definitionIds: ['W3-PURE-03-DINGGUI-04'],
        nameVi: 'Nguyệt Sinh Thương Hải',
        locator: 'w1_dingju_C.txt:L36',
        passageDigest: '8e96299af646837de5334c986ab827c8c40d3ee1cbe3720e0b5158aa801bf0e0',
        anchors: ['dien_trach'],
        thanhCach: { status: 'SOURCE_BACKED_PRIMARY_SPAN', literal: ['月生滄海〔月在子宮守田宅是也〕'] },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'dinggui-05',
        definitionIds: ['W3-PURE-04-DINGGUI-05'],
        nameVi: 'Phụ Bật Củng Chủ',
        locator: 'w1_dingju_C.txt:L37',
        passageDigest: 'd2f827104a46afebf13cd3f60e63185e99a1d075ca252d62764d68de317ab5bc',
        anchors: ['menh'],
        thanhCach: { status: 'SOURCE_BACKED_PRIMARY_SPAN', literal: ['輔弼拱主〔紫微守命二星來拱是也夾之亦然〕'] },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'dinggui-18',
        definitionIds: ['W3-PURE-05-DINGGUI-18'],
        nameVi: 'Vũ Khúc Thủ Viên',
        locator: 'w1_dingju_C.txt:L43',
        passageDigest: 'd78f4c8c9b5f3b5c03d6c16b0649c4928f8615ff0917b1203060025d4f41ae0c',
        anchors: ['menh'],
        thanhCach: { status: 'SOURCE_BACKED_PRIMARY_SPAN', literal: ['武曲守垣〔武守命卯宮是也餘不是〕'] },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'dingfu-03',
        definitionIds: ['W3-PURE-06-DINGFU-03'],
        nameVi: 'Tài Lộc Giáp Mã',
        locator: 'w1_dingju_C.txt:L30',
        passageDigest: 'b6c4080478fe221c08497caa7393e3e2feecc6298d3a0c70ad7aa170380d045c',
        anchors: ['menh'],
        thanhCach: { status: 'SOURCE_BACKED_PRIMARY_SPAN', literal: ['財祿夾馬〔馬守命武祿來夾是也逢生旺尤妙〕'] },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: { present: true, nonGating: true, summary: 'Non-gating grade clause: 逢生旺尤妙 (unencoded GRADE).' },
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'dingfu-05',
        definitionIds: ['W3-PURE-07-DINGFU-05'],
        nameVi: 'Nhật Nguyệt Chiếu Bích',
        locator: 'w1_dingju_C.txt:L31',
        passageDigest: '84c6335fe19185332e5e587997e92a8d6aae7e1d12db6512f65bdcc6a0d0d871',
        anchors: ['dien_trach'],
        thanhCach: { status: 'SOURCE_BACKED_PRIMARY_SPAN', literal: ['日月照壁〔日月臨田宅宮是也喜居墓庫〕'] },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: { present: true, nonGating: true, summary: 'Non-gating preference clause: 喜居墓庫 (Sun+Moon co-reside only at Sửu/Mùi).' },
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
]);

export const FORMATION_LIFECYCLE_SUMMARY_23 = deepFreeze({
    totalSourceSupported: FORMATION_LIFECYCLE_METADATA_23.length,
    thanhCachPrimarySpanBacked: FORMATION_LIFECYCLE_METADATA_23.filter((e) => e.thanhCach.status === 'SOURCE_BACKED_PRIMARY_SPAN').length,
    phaCachDisputed: FORMATION_LIFECYCLE_METADATA_23.filter((e) => e.phaCach.status === 'DISPUTED_EXCLUSION_UNDEFINED_SET').length,
    phaCachQ195QualifierHeld: FORMATION_LIFECYCLE_METADATA_23.filter((e) => e.phaCach.status === 'QUALIFIER_Q195_DIMINISHES_NOT_HARD_BREAKER').length,
    phaCachUnresolved: FORMATION_LIFECYCLE_METADATA_23.filter((e) => e.phaCach.status === 'UNRESOLVED_NO_PRIMARY_CLAUSE').length,
    bienCachUnresolved: FORMATION_LIFECYCLE_METADATA_23.filter((e) => e.bienCach.status === 'UNRESOLVED_NO_PRIMARY_CLAUSE').length,
    cuuGiaiGated: FORMATION_LIFECYCLE_METADATA_23.filter((e) => e.cuuGiai.status === 'PRIMARY_RECOVERY_CLAUSE_UNDEFINED_SET').length,
    cuuGiaiUnresolved: FORMATION_LIFECYCLE_METADATA_23.filter((e) => e.cuuGiai.status === 'UNRESOLVED_NO_PRIMARY_CLAUSE').length,
    reinforcementPresent: FORMATION_LIFECYCLE_METADATA_23.filter((e) => e.reinforcement.present === true).length,
});

export const FORMATION_LIFECYCLE_SUMMARY_W1_7 = deepFreeze({
    totalW1Pure: FORMATION_LIFECYCLE_METADATA_W1_7.length,
    thanhCachPrimarySpanBacked: FORMATION_LIFECYCLE_METADATA_W1_7.filter((e) => e.thanhCach.status === 'SOURCE_BACKED_PRIMARY_SPAN').length,
    phaCachUnresolved: FORMATION_LIFECYCLE_METADATA_W1_7.filter((e) => e.phaCach.status === 'UNRESOLVED_NO_PRIMARY_CLAUSE').length,
    bienCachUnresolved: FORMATION_LIFECYCLE_METADATA_W1_7.filter((e) => e.bienCach.status === 'UNRESOLVED_NO_PRIMARY_CLAUSE').length,
    cuuGiaiUnresolved: FORMATION_LIFECYCLE_METADATA_W1_7.filter((e) => e.cuuGiai.status === 'UNRESOLVED_NO_PRIMARY_CLAUSE').length,
    reinforcementPresent: FORMATION_LIFECYCLE_METADATA_W1_7.filter((e) => e.reinforcement.present === true).length,
});

const CONFLICT_VARIANT_METADATA_DETAILS = deepFreeze({
    'FD-V05A': {
        reviewer: 'REVIEW_A',
        reviewRef: 'docs/knowledge/reviews/nhat-nguyet-tinh-minh/review-a.json',
        variantSummary: 'REVIEW_A literal 19.2.15 disjuncts (Sửu: Nhật Tý + Nguyệt Hợi; Mùi: Nhật Mão + Nguyệt Hợi) across Mệnh/Quan Lộc with Q-19.5.',
    },
    'FD-V05B': {
        reviewer: 'REVIEW_B',
        reviewRef: 'docs/knowledge/reviews/nhat-nguyet-tinh-minh/review-b.json',
        variantSummary: 'REVIEW_B independent encoding of 19.2.15 (Mệnh/Quan Lộc at Sửu/Mùi with Q-19.5; conflict hold undecided, winner: null).',
    },
    'FD-V07A': {
        reviewer: 'REVIEW_A',
        reviewRef: 'docs/knowledge/reviews/cu-nhat-dong-cung/review-a.json',
        variantSummary: 'REVIEW_A phu-giai/88 encoding: Cự Môn + Thái Dương đồng cung tại Mệnh.',
    },
    'FD-V07B': {
        reviewer: 'REVIEW_B',
        reviewRef: 'docs/knowledge/reviews/cu-nhat-dong-cung/review-b.json',
        variantSummary: 'REVIEW_B independent phu-giai/88 encoding: Cự Môn + Thái Dương đồng cung tại Mệnh (conflict hold undecided, winner: null).',
    },
    'FD-V11A': {
        reviewer: 'REVIEW_A',
        reviewRef: 'docs/knowledge/reviews/that-sat-trieu-dau/review-a.json',
        variantSummary: 'REVIEW_A 19.2.8 encoding: Thất Sát tại Dần/Thân (Mệnh/Quan Lộc) với Tử Phủ xung chiếu và Q-19.5.',
    },
    'FD-V11B': {
        reviewer: 'REVIEW_B',
        reviewRef: 'docs/knowledge/reviews/that-sat-trieu-dau/review-b.json',
        variantSummary: 'REVIEW_B independent 19.2.8 encoding: Thất Sát tại Dần/Thân (Mệnh/Quan Lộc) với Tử Phủ xung chiếu và Q-19.5 (conflict hold undecided, winner: null).',
    },
    'FD-V12A': {
        reviewer: 'REVIEW_A',
        reviewRef: 'docs/knowledge/reviews/tham-vu-dong-hanh/review-a.json',
        variantSummary: 'REVIEW_A phu-giai/83 encoding: Tham Lang + Vũ Khúc đồng cung tại Mệnh ở Sửu hoặc Mùi.',
    },
    'FD-V12B': {
        reviewer: 'REVIEW_B',
        reviewRef: 'docs/knowledge/reviews/tham-vu-dong-hanh/review-b.json',
        variantSummary: 'REVIEW_B phu-giai/83 conjunctive branch encoding: narrows Mệnh to Sửu only (Sửu/Mùi AND Sửu).',
    },
    'FD-V26A': {
        reviewer: 'REVIEW_A',
        reviewRef: 'docs/knowledge/reviews/ma-lac-khong-vong/review-a.json',
        variantSummary: 'REVIEW_A 19.3.8 encoding: Thiên Mã thủ Mệnh gặp Tuần/Triệt án ngữ (SP-01 gated).',
    },
    'FD-V26B': {
        reviewer: 'REVIEW_B',
        reviewRef: 'docs/knowledge/reviews/ma-lac-khong-vong/review-b.json',
        variantSummary: 'REVIEW_B 19.3.8 encoding: adds undefined_set "bright (REVIEW_B)" as a defining condition (stays UNRESOLVED even when SP-01 is active).',
    },
    'FD-V34A': {
        reviewer: 'REVIEW_A',
        reviewRef: 'docs/knowledge/reviews/tu-phu-trieu-vien/review-a.json',
        variantSummary: 'REVIEW_A 19.2.2 encoding: Tử Vi sáng sủa thủ Mệnh/Quan Lộc + Phủ chiếu (or Phủ sáng sủa + Tử chiếu) under CONV-CHIEU-ZONE.',
    },
    'FD-V34B': {
        reviewer: 'REVIEW_B',
        reviewRef: 'docs/knowledge/reviews/tu-phu-trieu-vien/review-b.json',
        variantSummary: 'REVIEW_B 19.2.2 encoding: adds palace-level undefined_set "bright (REVIEW_B, palace level)" alongside star brightness.',
    },
    'FD-V38A': {
        reviewer: 'REVIEW_A',
        reviewRef: 'docs/knowledge/reviews/nhat-nguyet-dong-lam/review-a.json',
        variantSummary: 'REVIEW_A 19.2.14 literal encoding: Sửu disjunct (Nhật Tý + Nguyệt Hợi, 0/12 impossible) OR Mùi disjunct (Nhật+Nguyệt đồng cung tại Sửu xung chiếu).',
    },
    'FD-V38B': {
        reviewer: 'REVIEW_B',
        reviewRef: 'docs/knowledge/reviews/nhat-nguyet-dong-lam/review-b.json',
        variantSummary: 'REVIEW_B 19.2.14 symmetric encoding: Mệnh/Quan Lộc tại Sửu hoặc Mùi với Nhật+Nguyệt đồng cung đối cung xung chiếu (matches Sửu opposite Mùi).',
    },
    'FD-V48A': {
        reviewer: 'REVIEW_A',
        reviewRef: 'docs/knowledge/reviews/hinh-tu-giap-an/review-a.json',
        variantSummary: 'REVIEW_A 19.2.18 encoding: Ấn (AN_IDENTITY_UNRESOLVED) tại Mệnh/Quan Lộc với Kình Dương + Liêm Trinh giáp cung.',
    },
    'FD-V48B': {
        reviewer: 'REVIEW_B',
        reviewRef: 'docs/knowledge/reviews/hinh-tu-giap-an/review-b.json',
        variantSummary: 'REVIEW_B independent 19.2.18 encoding: Ấn (AN_IDENTITY_UNRESOLVED) tại Mệnh/Quan Lộc với Kình Dương + Liêm Trinh giáp cung (conflict hold undecided, winner: null).',
    },
    'FD-V55A': {
        reviewer: 'REVIEW_A',
        reviewRef: 'docs/knowledge/reviews/nhat-le-trung-thien/review-a.json',
        variantSummary: 'REVIEW_A phu-giai/70 encoding: Cung Mệnh tại Ngọ có Thái Dương tọa thủ (no brightness gate).',
    },
    'FD-V55B': {
        reviewer: 'REVIEW_B',
        reviewRef: 'docs/knowledge/reviews/nhat-le-trung-thien/review-b.json',
        variantSummary: 'REVIEW_B phu-giai/70 encoding: Cung Mệnh tại Ngọ có Thái Dương tọa thủ với điều kiện sáng sủa "rất sáng sủa" (D-1 brightness gated).',
    },
});

const CAPTURE_BOUND_VARIANT_METADATA = deepFreeze([
    {
        combinationId: 'combo_60',
        definitionId: 'FD-C60A',
        definitionIds: ['FD-C60A'],
        conflictPeerDefinitionIds: ['FD-C60B'],
        nameVi: 'Cơ Cự Đồng Lâm',
        researchDecision: 'CAPTURE_BOUND',
        anchors: ['menh'],
        evidenceHoldReason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN',
        reviewRef: 'docs/knowledge/research/knowledge-wave-2/FORMATION_EVIDENCE_DELTA.json#combo_60.governingPassages[3]',
        variantSummary: 'Capture-bound T1 p.89 variant: Mệnh tại Dậu có Cự Môn + Thiên Cơ đồng cung.',
        thanhCach: UNRESOLVED_NO_PRIMARY,
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        publicLifecycle: {
            thanhCach: 'UNRESOLVED',
            phaCach: 'UNRESOLVED',
            bienCach: 'UNRESOLVED',
            cuuGiai: 'UNRESOLVED',
        },
        winner: null,
        publication: 'WITHHELD',
        interpretationAllowed: false,
    },
    {
        combinationId: 'combo_60',
        definitionId: 'FD-C60B',
        definitionIds: ['FD-C60B'],
        conflictPeerDefinitionIds: ['FD-C60A'],
        nameVi: 'Cơ Cự Đồng Lâm',
        researchDecision: 'CAPTURE_BOUND',
        anchors: ['menh'],
        evidenceHoldReason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN',
        reviewRef: 'docs/knowledge/research/knowledge-wave-2/FORMATION_EVIDENCE_DELTA.json#combo_60.governingPassages[4]',
        variantSummary: 'Capture-bound T1 p.88 variant: Mệnh tại Mão/Dậu có Cự Môn + Thiên Cơ đồng cung với điều kiện can năm sinh (BLOCKED_OPERAND:birth_stem).',
        thanhCach: UNRESOLVED_NO_PRIMARY,
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        publicLifecycle: {
            thanhCach: 'UNRESOLVED',
            phaCach: 'UNRESOLVED',
            bienCach: 'UNRESOLVED',
            cuuGiai: 'UNRESOLVED',
        },
        winner: null,
        publication: 'WITHHELD',
        interpretationAllowed: false,
    },
]);

const LIFECYCLE_BY_ID = new Map([
    ...FORMATION_LIFECYCLE_METADATA_23.map((e) => [e.combinationId, e]),
    ...FORMATION_LIFECYCLE_METADATA_W1_7.map((e) => [e.combinationId, e]),
]);

const LIFECYCLE_BY_DEF_ID = new Map();
for (const entry of [...FORMATION_LIFECYCLE_METADATA_23, ...FORMATION_LIFECYCLE_METADATA_W1_7]) {
    const defIds = entry.definitionIds ?? [];
    if (defIds.length > 1) {
        for (const defId of defIds) {
            if (!LIFECYCLE_BY_DEF_ID.has(defId)) {
                const detail = CONFLICT_VARIANT_METADATA_DETAILS[defId] ?? null;
                LIFECYCLE_BY_DEF_ID.set(defId, deepFreeze({
                    ...entry,
                    definitionId: defId,
                    definitionIds: [defId],
                    conflictPeerDefinitionIds: defIds.filter((d) => d !== defId),
                    ...(detail ? {
                        reviewer: detail.reviewer,
                        reviewRef: detail.reviewRef,
                        variantSummary: detail.variantSummary,
                    } : {}),
                    winner: null,
                    publication: 'WITHHELD',
                    interpretationAllowed: false,
                }));
            }
        }
    } else {
        for (const defId of defIds) {
            if (!LIFECYCLE_BY_DEF_ID.has(defId)) {
                LIFECYCLE_BY_DEF_ID.set(defId, entry);
            }
        }
    }
}
for (const capEntry of CAPTURE_BOUND_VARIANT_METADATA) {
    if (!LIFECYCLE_BY_DEF_ID.has(capEntry.definitionId)) {
        LIFECYCLE_BY_DEF_ID.set(capEntry.definitionId, capEntry);
    }
}

export const FORMATION_LIFECYCLE_METADATA_PHASE5C_12 = deepFreeze([
    {
        combinationId: 'combo_19',
        definitionId: 'FD-P3-19',
        definitionIds: ['FD-P3-19'],
        nameVi: 'Lộc Mã Giao Trì',
        anchors: ['menh'],
        sources: ['docs/knowledge/passages/loc-ma-giao-tri/span.txt', 'docs/knowledge/research/v3-f01-source-closure/evidence/q3-t1-ma.txt'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            summary: 'Thiên Mã tọa thủ (neo cung Mệnh theo OD-S6-COMBO19-ANCHOR-01) và Lộc Tồn xung chiếu tại Thiên Di.',
            predicateRequirements: ['stars_in_zone(thien_ma @ menh)', 'stars_in_zone(loc_ton @ menh.opposite)'],
            distinctContrastPattern: 'Chiết Tiễn Mã (Lộc Tồn đồng cung Thiên Mã, q3-t1-ma.txt:12-13) tách riêng khỏi FD-P3-19.',
        },
        phaCach: {
            status: 'COMPANION_SOURCE_BREAKERS_RECORDED',
            companionSourceHold: 'Companion q3-t1-ma.txt breakers recorded alongside primary FD-P3-19.',
            rules: [
                { id: 'TU_MA', name: 'Tử Mã', locator: 'q3-t1-ma.txt:27', astOp: 'marker([tuan, triet] @ menh)', gatedBy: 'SP-01' },
                { id: 'PHU_THI_MA', name: 'Phù Thi Mã', locator: 'q3-t1-ma.txt:21-22', astOp: 'stars_in_zone(thien_hinh @ menh)' },
                { id: 'CUNG_DO_MA', name: 'Cùng Đồ Mã', locator: 'q3-t1-ma.txt:25-26', astOp: 'branch(menh, [Hợi])' },
            ],
            impossibleBreakerProof: 'Chiết Túc Mã (Đà La đồng cung hay xung chiếu Thiên Mã, q3-t1-ma.txt:23-24) có xác suất 0/518,400 khi Lộc Mã Giao Trì thỏa.',
        },
        bienCach: { status: 'UNRESOLVED_NO_PRIMARY_CLAUSE', clause: null },
        cuuGiai: { status: 'UNRESOLVED_NO_PRIMARY_CLAUSE', clause: null },
        schoolDisagreements: ['q3-t1-ma.txt:14-15 không nêu rõ cung chức năng nên neo cung Mệnh theo OD-S6-COMBO19-ANCHOR-01; tách biệt Lộc Tồn với Hóa Lộc.'],
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'patterns-27',
        definitionId: 'W3-DISP-21-PATTERNS_27',
        definitionIds: ['W3-DISP-21-PATTERNS_27'],
        nameVi: 'Hỏa Linh Giáp Mệnh',
        anchors: ['menh'],
        sources: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt:L151', 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:L30-34'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            summary: 'Hỏa Tinh và Linh Tinh giáp hai bên cung Mệnh (mỗi bên một sao) theo bảng an hai chiều Âm Dương.',
            predicateRequirements: ['flank_split(target: menh, starIds: [hoa_tinh, linh_tinh])'],
        },
        phaCach: {
            status: 'NOT_APPLICABLE_BASE_ADVERSE_FORMATION',
            clause: 'Bản thân cách cục là Giáp Bại cách (bất lợi).',
        },
        bienCach: {
            status: 'SOURCE_SUPPORTED_AGGRAVATION_D3_GATED',
            clause: 'Duy giáp Kỵ vưu hung / hung sát cánh kiêm phùng Hóa Kỵ: kiêm Hóa Kỵ bản mệnh (S6-D3-NATAL) làm tăng nặng.',
            predicateRequirements: ['and(flank_split(menh, [hoa_tinh, linh_tinh]), tu_hoa(hoa_ky, menh_or_flank))'],
        },
        cuuGiai: {
            status: 'QUALIFIER_UNRESOLVED_OPEN_SET',
            clause: 'Cát đa thượng khả (tập cát tinh giữ dạng open undefined_set).',
        },
        schoolDisagreements: ['Hai chiều Âm Dương vs MODERN_HEURISTIC_DO_NOT_ADOPT bị cách ly; vế tuế hạn du đáo tách sang D-7.'],
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'combo_58',
        definitionId: 'W3-W1-COMBO_58',
        definitionIds: ['W3-W1-COMBO_58'],
        historicalDefinitionId: 'FD-P58',
        nameVi: 'Kình Đà Giáp Mệnh (Minh W1)',
        anchors: ['menh'],
        sources: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_B.txt:L26-30'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            summary: 'Minh W1: Dương Đà giáp Mệnh kết hợp Hóa Kỵ tại Mệnh (chỉ thành Giáp Bại khi đồng thời có Hóa Kỵ); FD-P58 lịch sử giữ nguyên.',
            predicateRequirements: ['and(flank_split(menh, [kinh_duong, da_la]), tu_hoa(hoa_ky @ menh))'],
        },
        phaCach: {
            status: 'NOT_APPLICABLE_BASE_ADVERSE_FORMATION',
            clause: 'Tính cát hay bại phụ thuộc Hóa Kỵ vs Lộc Tồn Miếu/Vượng + Cát Tinh.',
        },
        bienCach: {
            status: 'SOURCE_SUPPORTED_KY_AGGRAVATION_D3_GATED',
            clause: 'Mệnh hiềm Hóa Kỵ hựu kiêm thử tam giáp giả vi chi giáp bại (S6-D3-NATAL Hóa Kỵ tại Mệnh).',
            predicateRequirements: ['and(flank_split(menh, [kinh_duong, da_la]), tu_hoa(hoa_ky, menh))'],
        },
        cuuGiai: {
            status: 'SOURCE_SUPPORTED_QUALIFIER_HELD_OPEN_CAT_TINH',
            clause: 'Duy Lộc Tồn tại Mệnh miếu vượng kiêm hữu cát tinh nhi Dương Đà giáp giả diệc cát (D-1 + D2P-7 open set).',
        },
        schoolDisagreements: ['Tân Biên không có span riêng cho combo_58; tách W3-W1-COMBO_58 khỏi FD-P58 và FREL-01 (OD-SRC-TB-01).'],
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'combo_44',
        definitionId: 'W3-GATED-02-COMBO_44',
        definitionIds: ['W3-GATED-02-COMBO_44'],
        nameVi: 'Đế Ngộ Hung Đồ',
        anchors: ['menh'],
        sources: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt:L40', 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:L217-218'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            summary: 'Tử Vi tại Mệnh mang Hóa Quyền (đồng thuận 5/5 bảng D-3 ở tuổi Nhâm) hoặc Hóa Lộc, hội Kình Dương và Đà La tam phương tứ chính.',
            predicateRequirements: ['and(stars_in_zone(tu_vi @ menh), or(tu_hoa_on_star(hoa_quyen, tu_vi, menh), tu_hoa_on_star(hoa_loc, tu_vi, menh)), stars_in_zone([kinh_duong, da_la] @ tam_phuong_tu_chinh))'],
        },
        phaCach: { status: 'UNRESOLVED_NO_PRIMARY_CLAUSE', clause: null },
        bienCach: {
            status: 'SOURCE_SUPPORTED_DUAL_DIMENSION_MORAL_CORRUPTION',
            clause: 'Tuy hoạch cát nhi vô đạo [vi nhân tâm thuật bất chính]: giữ song song thành quả và biến chất đạo đức (netting: false).',
        },
        cuuGiai: { status: 'UNRESOLVED_NO_PRIMARY_CLAUSE', clause: null },
        schoolDisagreements: ['Sửa xuất xứ từ Cốt Tủy Phú thành Thái Vi Phú (w1_gusui_G:217-218) + w1_tongyuan_D:40.'],
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'combo_26',
        definitionId: 'FD-V26A',
        definitionIds: ['FD-V26A', 'FD-V26B', 'FD-P3-26'],
        nameVi: 'Mã Lạc Không Vong',
        anchors: ['menh'],
        sources: ['docs/knowledge/passages/ma-lac-khong-vong/span.txt', 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L53-55'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            summary: 'Thiên Mã thủ cung Mệnh gặp Tuần Không hoặc Triệt Không án ngữ.',
            predicateRequirements: ['and(stars_in_zone(thien_ma @ menh), marker([tuan, triet] @ menh))'],
        },
        phaCach: { status: 'NOT_APPLICABLE_BASE_ADVERSE_FORMATION', clause: 'Cấu trúc gốc là bần tiện cục / bất lợi bôn ba.' },
        bienCach: { status: 'UNRESOLVED_NO_PRIMARY_CLAUSE', clause: null },
        cuuGiai: {
            status: 'CROSS_SCHOOL_CONTRADICTION_HELD',
            clause: 'W1 (w1_dingju_C:53 Lộc xung hội vô dụng chủ bôn ba) mâu thuẫn với Tân Biên 19.5 Phụ luận (cát tinh open undefined_set + nghịch lý Tuần/Triệt).',
        },
        schoolDisagreements: ['W1 (không cứu dù có Lộc xung hội) vs Tân Biên 19.5 (open set cát tinh); winner: null.'],
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'combo_27',
        definitionId: 'FD-P3-27',
        definitionIds: ['FD-P3-27'],
        nameVi: 'Cự Hỏa Kình Dương',
        anchors: ['menh'],
        sources: ['docs/knowledge/passages/cu-hoa-kinh-duong/span.txt'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            summary: 'Cự Môn tại Mệnh hội Hỏa Tinh, Kình Dương, Đà La trong tam phương tứ chính (tam_hop thuần = 0/518,400 bất khả thi).',
            predicateRequirements: ['and(stars_in_zone(cu_mon @ menh), stars_in_zone([hoa_tinh, kinh_duong, da_la] @ tam_phuong_tu_chinh))'],
        },
        phaCach: { status: 'NOT_APPLICABLE_BASE_ADVERSE_FORMATION', clause: 'Hung cách cực nặng (ải tử đầu hà; giữ disclosure OD-INTERP-02, không dự báo tử vong).' },
        bienCach: {
            status: 'QUALIFIER_UNRESOLVED_MANY_BAD_STARS',
            clause: 'Vế cùng với nhiều sao xấu xa ác độc là tập mở chưa liệt kê danh sách (giữ UNRESOLVED dưới S6-D2P7-PREFACE).',
        },
        cuuGiai: { status: 'UNRESOLVED_NO_PRIMARY_CLAUSE', clause: null },
        schoolDisagreements: ['Không chuyển thành MATCH dưới tam_hop thuần túy; giữ nguyên nghĩa cổ văn theo OD-INTERP-02.'],
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'combo_45',
        definitionId: 'W3-GATED-03-COMBO_45',
        definitionIds: ['W3-GATED-03-COMBO_45'],
        nameVi: 'Nhật Nguyệt Tật Ách',
        anchors: ['tat_ach', 'menh'],
        sources: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt:L152'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            summary: 'Nhật hoặc Nguyệt tại Tật Ách hoặc Mệnh gặp Tuần/Triệt/Địa Không đồng cung (Thiên Không tách riêng theo S6-SP01-KONG).',
            predicateRequirements: ['or(and(stars_in_zone([thai_duong, thai_am]@tat_ach), or(marker([tuan, triet]@tat_ach), stars_in_zone(dia_khong@tat_ach))), and(stars_in_zone([thai_duong, thai_am]@menh), or(marker([tuan, triet]@menh), stars_in_zone(dia_khong@menh))))'],
        },
        phaCach: { status: 'NOT_APPLICABLE_BASE_ADVERSE_FORMATION', clause: 'Hung cách tật bệnh (bảo toàn cổ văn yêu đà mục cổ cùng cảnh báo không chẩn đoán y khoa).' },
        bienCach: { status: 'UNRESOLVED_NO_PRIMARY_CLAUSE', clause: null },
        cuuGiai: { status: 'UNRESOLVED_NO_PRIMARY_CLAUSE', clause: null },
        schoolDisagreements: ['Thiên Không tách riêng khỏi Tuần/Triệt/Địa Không theo S6-SP01-KONG; W1 cho phép 1 trong 2 Nhật/Nguyệt.'],
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'combo_01',
        definitionId: 'FD-01',
        definitionIds: ['FD-01'],
        nameVi: 'Tử Phủ Đồng Cung',
        anchors: ['menh'],
        sources: ['docs/knowledge/passages/tu-phu-dong-cung/span.txt'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            summary: 'Cung Mệnh tại Dần hoặc Thân có Tử Vi và Thiên Phủ đồng cung.',
            predicateRequirements: ['and(branch(menh, [Dần, Thân]), stars_in_zone([tu_vi, thien_phu] @ menh))'],
        },
        phaCach: {
            status: 'DISPUTED_EXCLUSION_UNDEFINED_SET',
            clause: 'Chữ vô Sát giữ UNRESOLVED ở Lớp-1 dưới S6-D2P7-PREFACE; DPC Lớp-2 thử nghiệm riêng 6-sát và Hóa Quyền/Hóa Khoa cứu giải.',
        },
        bienCach: { status: 'UNRESOLVED_NO_PRIMARY_CLAUSE', clause: null },
        cuuGiai: { status: 'UNRESOLVED_NO_PRIMARY_CLAUSE', clause: null },
        schoolDisagreements: ['Tách rạch ròi Lớp-1 công khai (UNRESOLVED trên vô Sát) với thử nghiệm riêng DPC Lớp-2; can Giáp mang tính non-gating.'],
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'combo_15',
        definitionId: 'W3-GATED-01-COMBO_15',
        definitionIds: ['W3-GATED-01-COMBO_15'],
        nameVi: 'Thạch Trung Ẩn Ngọc',
        anchors: ['menh', 'than'],
        sources: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:L90-92', 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt:L77'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            summary: 'Cự Môn tọa thủ Tý/Ngọ tại Mệnh hoặc Thân đồng nhất với Tứ Hóa Khoa/Quyền/Lộc.',
            predicateRequirements: ['aligned(menh|than: branch([Tý, Ngọ]) & cu_mon & tu_hoa([hoa_khoa, hoa_quyen, hoa_loc]@tam_hop), not(birth_stem([Bính, Mậu])))'],
        },
        phaCach: {
            status: 'SOURCE_SUPPORTED_STEM_AND_MALEFIC_MODIFIERS',
            clause: 'w1_tongyuan_E:77 ghi rõ Bính Mậu chủ khốn; w1_shisi_A:90-92 nêu Khoa/Lộc.',
        },
        bienCach: {
            status: 'UNRESOLVED_INCOMPLETE_NONFICTION_REINFORCEMENT',
            clause: 'Các cụm sát tinh mở rộng [Kình, Đà, Hỏa, Linh] + Hóa Kỵ không có chứng cứ ở A:90-92 hay E:77.',
        },
        cuuGiai: { status: 'UNRESOLVED_NO_PRIMARY_CLAUSE', clause: null },
        schoolDisagreements: ['w1_shisi_A:90-92 vs w1_tongyuan_E:77 về Mệnh/Thân và chữ Quyền; đã khóa đồng nhất nhánh Mệnh/Thân và loại bỏ ngoại lệ vô căn cứ.'],
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'dinggui-25',
        definitionId: 'W3-DISP-23-DINGGUI_25',
        definitionIds: ['W3-DISP-23-DINGGUI_25'],
        nameVi: 'Minh Lộc Ám Lộc',
        anchors: ['menh'],
        sources: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:L118-119', 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L49,55', 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:L13'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            summary: 'W1 3 nhánh (nhị hợp Lộc Tồn + Hóa Lộc và Ất-Mão đồng cung); T1 chỉ xét thế nhị hợp; Hóa Lộc bắt buộc qua cổng 5 bảng D-3.',
            predicateRequirements: ['3-way OR in W1_QUANSHU using 5-profile unanimous tu_hoa([hoa_loc])'],
        },
        phaCach: {
            status: 'COMPANION_SOURCE_INTERFACE_LUONG_TRUNG_HOA_CAI',
            clause: 'w1_dingju_C:55 Lưỡng Trùng Hoa Cái (Lộc Tồn + Hóa Lộc đồng cung Mệnh ngộ Không Kiếp): hai cách đối lập cùng hiện (không triệt tiêu).',
        },
        bienCach: { status: 'UNRESOLVED_NO_PRIMARY_CLAUSE', clause: null },
        cuuGiai: { status: 'UNRESOLVED_NO_PRIMARY_CLAUSE', clause: null },
        schoolDisagreements: ['W1 3 nhánh vs T1 2 nhánh; tách biệt với combo_33 Ám Lộc của Tân Biên.'],
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'dingfu-02',
        definitionId: 'W3-DISP-24-DINGFU_02',
        definitionIds: ['W3-DISP-24-DINGFU_02'],
        nameVi: 'Nhật Nguyệt Giáp Tài',
        anchors: ['menh', 'tai_bach'],
        sources: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L29', 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:L210', 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt:L53'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            summary: 'Tuyến A: Vũ Khúc tại Mệnh/Tài giáp Nhật Nguyệt; Tuyến B: Thiên Phủ tại Tài Bạch ở Mùi có Nhật Ngọ + Nguyệt Thân giáp (tất yếu 100%).',
            predicateRequirements: ['anchors: [menh, tai_bach]; CONTESTED vs TRUNG_CHAU (winner: null)'],
        },
        phaCach: { status: 'UNRESOLVED_NO_PRIMARY_CLAUSE', clause: null },
        bienCach: { status: 'UNRESOLVED_NO_PRIMARY_CLAUSE', clause: null },
        cuuGiai: {
            status: 'NON_GATING_OPEN_SET_GIA_CAT_DIEU',
            clause: 'w1_tongyuan_H:53 ghi gia cát diệu (S6-D2P7-PREFACE non-gating undefined_set).',
        },
        schoolDisagreements: ['Sửa xuất xứ bất quyền tắc phú sang Thái Vi Phú (w1_gusui_G:210); giữ CONTESTED giữa Toàn Thư và Trung Châu.'],
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
    {
        combinationId: 'combo_05',
        definitionId: 'FD-V05A',
        definitionIds: ['FD-V05A', 'FD-V05B'],
        companionGeometricCluster: ['combo_11 (Thất Sát Triều Đẩu)', 'combo_38 (Nhật Nguyệt Đồng Lâm)'],
        nameVi: 'Nhật Nguyệt Tịnh Minh',
        anchors: ['menh', 'quan_loc'],
        sources: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:L37-42', 'docs/knowledge/passages/nhat-nguyet-tinh-minh/span.txt'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            summary: 'Tài-Quan-Di tam phương hội Nhật Nguyệt sáng (T1 19.2.15) vs W1 Sửu/Mùi và Tý/Ngọ/Thìn/Tuất.',
            predicateRequirements: ['FD-V05A tie-break + PROOF-09 geometric impossibility disclosure on combo_38 (Sửu 0/12 vs Mùi 1/12)'],
        },
        phaCach: {
            status: 'SOURCE_SUPPORTED_W1_SUU_MUI_NO_CAT_TINH',
            clause: 'w1_shisi_A:38,42 Nhật Nguyệt đồng cư Sửu Mùi cung an Mệnh, tam phương vô cát tinh (open undefined_set) phản vi bất mỹ / hung.',
        },
        bienCach: { status: 'UNRESOLVED_NO_PRIMARY_CLAUSE', clause: null },
        cuuGiai: {
            status: 'QUALIFIER_HELD_OPEN_CAT_TINH_AND_TY_NGO_THIN_TUAT',
            clause: 'Tý Ngọ Thìn Tuất ưu hảo (w1_shisi_A:39); Sửu/Mùi đòi hỏi cát tinh tam phương (W1 open set).',
        },
        schoolDisagreements: ['Tân Biên 19.2.15 vs W1 37-42; giữ riêng FD-V05A/V11A/V38B và không xóa chứng minh bất khả thi PROOF-09 nhánh Sửu (0/12) của combo_38.'],
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    },
]);

// The adjacent W1 rows record a historical relationship, not shared source
// authority. Keep the old peers addressable without counting them as sourced rows.
const HISTORICAL_FD_P57_LIFECYCLE = deepFreeze({
    combinationId: 'combo_57',
    definitionId: 'FD-P57',
    definitionIds: ['FD-P57'],
    nameVi: 'Không Kiếp Giáp Mệnh',
    anchors: ['menh'],
    sources: [],
    evidenceHoldReason: 'UNSOURCED_PEER_NO_PRIMARY_SPAN',
    thanhCach: UNRESOLVED_NO_PRIMARY,
    phaCach: UNRESOLVED_NO_PRIMARY,
    bienCach: UNRESOLVED_NO_PRIMARY,
    cuuGiai: UNRESOLVED_NO_PRIMARY,
    publicLifecycle: {
        thanhCach: 'UNRESOLVED',
        phaCach: 'UNRESOLVED',
        bienCach: 'UNRESOLVED',
        cuuGiai: 'UNRESOLVED',
    },
});

const ADDITIVE_W1_COMBO_57_LIFECYCLE = deepFreeze({
    combinationId: 'combo_57',
    definitionId: 'W3-W1-COMBO_57',
    definitionIds: ['W3-W1-COMBO_57'],
    historicalDefinitionId: 'FD-P57',
    nameVi: 'Không Kiếp Giáp Mệnh (Minh W1)',
    anchors: ['menh'],
    sources: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:L30-34'],
    thanhCach: {
        status: 'SOURCE_BACKED_PRIMARY_SPAN',
        summary: 'Minh W1: Địa Không và Địa Kiếp giáp hai bên cung Mệnh kết hợp Hóa Kỵ tại Mệnh (S6-D3-NATAL); FD-P57 lịch sử giữ nguyên.',
        predicateRequirements: ['and(flank_split(menh, [dia_khong, dia_kiep]), tu_hoa(hoa_ky @ menh))'],
    },
    phaCach: {
        status: 'NOT_APPLICABLE_BASE_ADVERSE_FORMATION',
        clause: 'Bản thân cách cục là Giáp Bại cách (bất lợi).',
    },
    bienCach: {
        status: 'SOURCE_SUPPORTED_KY_AGGRAVATION_D3_GATED',
        clause: 'Mệnh hiềm Hóa Kỵ hựu kiêm thử tam giáp giả vi chi giáp bại (S6-D3-NATAL Hóa Kỵ tại Mệnh).',
        predicateRequirements: ['and(flank_split(menh, [dia_khong, dia_kiep]), tu_hoa(hoa_ky @ menh))'],
    },
    cuuGiai: UNRESOLVED_NO_PRIMARY,
    schoolDisagreements: ['Tân Biên không có span riêng cho combo_57; tách W3-W1-COMBO_57 khỏi FD-P57 (OD-SRC-TB-01).'],
    publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
    winner: null,
    publication: 'WITHHELD',
    interpretationAllowed: false,
});

const HISTORICAL_FD_P58_LIFECYCLE = deepFreeze({
    combinationId: 'combo_58',
    definitionId: 'FD-P58',
    definitionIds: ['FD-P58'],
    nameVi: 'Kình Đà Giáp Mệnh',
    anchors: ['menh'],
    sources: [],
    evidenceHoldReason: 'UNSOURCED_PEER_NO_PRIMARY_SPAN',
    thanhCach: UNRESOLVED_NO_PRIMARY,
    phaCach: UNRESOLVED_NO_PRIMARY,
    bienCach: UNRESOLVED_NO_PRIMARY,
    cuuGiai: UNRESOLVED_NO_PRIMARY,
    publicLifecycle: {
        thanhCach: 'UNRESOLVED',
        phaCach: 'UNRESOLVED',
        bienCach: 'UNRESOLVED',
        cuuGiai: 'UNRESOLVED',
    },
});

const PHASE5C_BY_ID = new Map([['FD-P58', HISTORICAL_FD_P58_LIFECYCLE]]);
for (const entry of FORMATION_LIFECYCLE_METADATA_PHASE5C_12) {
    PHASE5C_BY_ID.set(entry.combinationId, entry);
    PHASE5C_BY_ID.set(entry.definitionId, entry);
    if (entry.historicalDefinitionId && !PHASE5C_BY_ID.has(entry.historicalDefinitionId)) {
        PHASE5C_BY_ID.set(entry.historicalDefinitionId, entry);
    }
}

LIFECYCLE_BY_ID.set('combo_57', HISTORICAL_FD_P57_LIFECYCLE);
LIFECYCLE_BY_DEF_ID.set('FD-P57', HISTORICAL_FD_P57_LIFECYCLE);
LIFECYCLE_BY_DEF_ID.set('W3-W1-COMBO_57', ADDITIVE_W1_COMBO_57_LIFECYCLE);
LIFECYCLE_BY_ID.set('combo_58', HISTORICAL_FD_P58_LIFECYCLE);
LIFECYCLE_BY_DEF_ID.set('FD-P58', HISTORICAL_FD_P58_LIFECYCLE);

export const FORMATION_LIFECYCLE_METADATA_W12_7 = deepFreeze([
    {
        combinationId: 'dingpin-08',
        definitionId: 'W3-GATED-09-DINGPIN-08',
        definitionIds: ['W3-GATED-09-DINGPIN-08'],
        nameVi: 'Lưỡng Trùng Hoa Cái',
        locator: 'w1_dingju_C.txt:L55',
        spanFile: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt',
        sources: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L55'],
        passageDigest: 'b7c9c537f662160e565ce5a8adc202d674190b181663385d86f4087e21e76a69',
        anchors: ['menh'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['10 君子在野〔謂四殺守身命而吉臨陷地是也〕两重華蓋〔謂祿存化祿坐命遇空刼是也〕'],
            predicateRequirements: ['and(stars_in_zone(loc_ton @ menh), tu_hoa(hoa_loc @ menh), stars_in_zone([dia_khong, dia_kiep] @ menh, any))'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
        netting: false,
        scoring: 'NONE',
        winner: null,
        publication: 'WITHHELD',
        interpretationAllowed: false,
    },
    {
        combinationId: 'patterns-21',
        definitionId: 'W3-DISP-20-PATTERNS_21',
        definitionIds: ['W3-DISP-20-PATTERNS_21'],
        nameVi: 'Khôi Việt Giáp Mệnh',
        locator: 'w1_tongyuan_E.txt:L159',
        spanFile: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt',
        sources: [
            'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt:L159',
            'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:L21-27',
        ],
        passageDigest: '8e0c966c37bc6314387875b724b7156b0f572cc8e66e209f4cd48ce3046cd9fc',
        anchors: ['menh'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['5 魁鉞夾命為奇格〔如命安在辰宮魁在卯鉞在巳宮是也〕'],
            predicateRequirements: ['flank_split(target: menh, starIds: [thien_khoi, thien_viet])'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        schoolDisagreements: ['D-6 Khôi/Việt bảng an năm Bính/Đinh (Hợi/Dậu vs Hợi/Tuất) và tách biệt khỏi combo_35 Tọa Quý Hướng Quý.'],
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
        netting: false,
        scoring: 'NONE',
        winner: null,
        publication: 'WITHHELD',
        interpretationAllowed: false,
    },
    {
        combinationId: 'dinggui-22',
        definitionId: 'W3-GATED-05-DINGGUI-22',
        definitionIds: ['W3-GATED-05-DINGGUI-22'],
        nameVi: 'Quyền Lộc Sinh Phùng',
        locator: 'w1_dingju_C.txt:L47',
        spanFile: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt',
        sources: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L47'],
        passageDigest: 'f34d9f899eeee38261a68a840b7e645966d6df1a542dc88a27804b10face1f44',
        anchors: ['menh'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['2 文星暗拱〔見前註解〕權祿生逢〔二星守命廟旺是也陷不是〕'],
            predicateRequirements: ['and(tu_hoa_on_star(hoa_quyen @ menh, brightness: [M, V]), tu_hoa_on_star(hoa_loc @ menh, brightness: [M, V]))'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        schoolDisagreements: ['Phụ thuộc S6-D1-MENH (J2 w2-iztro-juan2 Miếu/Vượng; hãm địa không thành cách) và S6-D3-NATAL (đồng thuận 5 bảng Tứ Hóa; can Tân Hóa Quyền giữ UNRESOLVED).'],
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
        netting: false,
        scoring: 'NONE',
        winner: null,
        publication: 'WITHHELD',
        interpretationAllowed: false,
    },
    {
        combinationId: 'dingpin-01',
        definitionId: 'W3-GATED-06-DINGPIN-01',
        definitionIds: ['W3-GATED-06-DINGPIN-01'],
        nameVi: 'Sinh Bất Phùng Thời',
        locator: 'w1_dingju_C.txt:L52',
        spanFile: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt',
        sources: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L52'],
        passageDigest: '479c80489176baf06f88d85f6dfb06e60eb772eeb541f0c299199a7d0005afc1',
        anchors: ['menh'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['7 生不逢時〔命坐空亡逢廉貞是也〕祿逢两殺〔祿坐空亡又逢空刼殺星是也〕'],
            predicateRequirements: ['and(stars_in_zone(liem_trinh @ menh), or(marker([tuan, triet] @ menh), stars_in_zone(dia_khong @ menh)))'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
        netting: false,
        scoring: 'NONE',
        winner: null,
        publication: 'WITHHELD',
        interpretationAllowed: false,
    },
    {
        combinationId: 'dingpin-05',
        definitionId: 'W3-GATED-07-DINGPIN-05',
        definitionIds: ['W3-GATED-07-DINGPIN-05'],
        nameVi: 'Tài Dữ Tù Cừu',
        locator: 'w1_dingju_C.txt:L54',
        spanFile: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt',
        sources: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L54'],
        passageDigest: '169cfa8ef12d35ade1e62fab8593f39e5b36e66e335fc48ed7523267528b553d',
        anchors: ['menh', 'than'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['9 財與囚仇〔武貞同守身命是也〕一生孤貧〔謂破守命居陷地是也〕'],
            predicateRequirements: ['or(and(stars_in_zone(vu_khuc @ menh), stars_in_zone(liem_trinh @ than)), and(stars_in_zone(liem_trinh @ menh), stars_in_zone(vu_khuc @ than)))'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        geometricImpossibleNote: 'Vũ Khúc và Liêm Trinh luôn cách nhau 4 cung (tam hợp) nên không bao giờ đồng cung trong một cung đơn lẻ; chỉ hợp cách khi phân thủ Mệnh và Thân.',
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
        netting: false,
        scoring: 'NONE',
        winner: null,
        publication: 'WITHHELD',
        interpretationAllowed: false,
    },
    {
        combinationId: 'dingpin-06',
        definitionId: 'W3-GATED-08-DINGPIN-06',
        definitionIds: ['W3-GATED-08-DINGPIN-06'],
        nameVi: 'Nhất Sinh Cô Bần',
        locator: 'w1_dingju_C.txt:L54',
        spanFile: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt',
        sources: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L54'],
        passageDigest: '169cfa8ef12d35ade1e62fab8593f39e5b36e66e335fc48ed7523267528b553d',
        anchors: ['menh'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['9 財與囚仇〔武貞同守身命是也〕一生孤貧〔謂破守命居陷地是也〕'],
            predicateRequirements: ['and(stars_in_zone(pha_quan @ menh), brightness(pha_quan @ menh, grade: H))'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        schoolDisagreements: ['Phụ thuộc S6-D1-MENH (J2 w2-iztro-juan2 Hãm địa tại Mão/Dậu; Tý/Thân/Hợi giữ UNRESOLVED do chưa đánh dấu/overlay, Dần không hãm theo J2).'],
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
        netting: false,
        scoring: 'NONE',
        winner: null,
        publication: 'WITHHELD',
        interpretationAllowed: false,
    },
    {
        combinationId: 'dinggui-08',
        definitionId: 'W3-DISP-22-DINGGUI_08_V2',
        definitionIds: ['W3-DISP-22-DINGGUI_08_V2'],
        historicalDefinitionId: 'W3-DISP-22-DINGGUI_08',
        nameVi: 'Lộc Mã Bội Ấn (CW-62 Parse S1)',
        locator: 'w1_dingju_C.txt:L38',
        spanFile: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt',
        sources: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L38'],
        passageDigest: 'f54b2f35f4e9b150ef8d5941fd01c557e51fe22026d2cd227269d87dca975e20',
        anchors: ['menh'],
        thanhCach: {
            status: 'SOURCE_BACKED_PRIMARY_SPAN',
            literal: ['5 財印夾祿〔祿守命梁相來夾是也入財官亦然〕祿馬佩印〔馬前有祿印星同宮是也〕'],
            predicateRequirements: ['and(stars_in_zone([thien_ma, thien_tuong] @ menh), relative_offset_branch(loc_ton @ menh+1))'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        schoolDisagreements: ['MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62 chốt nhánh Parse S1 thuận chiều (+1) với Lộc Tồn thuần; giữ W3-DISP-22-DINGGUI_08 lịch sử tách biệt và không kích hoạt Parse S2, offset:-1 hay Hóa Lộc.'],
        publicLifecycle: PUBLIC_LIFECYCLE_CLEAN,
        netting: false,
        scoring: 'NONE',
        winner: null,
        publication: 'WITHHELD',
        interpretationAllowed: false,
    },
]);

for (const entry of FORMATION_LIFECYCLE_METADATA_PHASE5C_12) {
    if (!LIFECYCLE_BY_ID.has(entry.combinationId)) {
        LIFECYCLE_BY_ID.set(entry.combinationId, entry);
    }
    for (const defId of entry.definitionIds ?? []) {
        if (!LIFECYCLE_BY_DEF_ID.has(defId)) {
            LIFECYCLE_BY_DEF_ID.set(defId, entry);
        }
    }
}

export const FORMATION_LIFECYCLE_METADATA_SCOPE009 = deepFreeze([
    {
        combinationId: 'dinggui-01',
        definitionId: 'W3-GATED-04-DINGGUI-01',
        definitionIds: ['W3-GATED-04-DINGGUI-01'],
        nameVi: 'Nhật Nguyệt Giáp Mệnh',
        locator: 'w1_dingju_C.txt:L35',
        spanFile: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt',
        sources: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L35'],
        anchors: ['menh'],
        thanhCach: {
            status: 'FAIL_CLOSED_PRIMARY_UNDEFINED_SET_HELD',
            summary: 'Thái Dương và Thái Âm giáp Mệnh kèm điều kiện sơ cấp mở chưa định nghĩa "cát tinh (吉星)" — giữ fail-closed UNRESOLVED / WITHHELD theo MDC-SCOPE009-FORM/1#S9-PREFACE-BREAKERS.',
            predicateRequirements: ['flank_split([thai_duong, thai_am] @ menh)', 'undefined_set(cát tinh (吉星)) [BLOCKED]'],
        },
        phaCach: UNRESOLVED_NO_PRIMARY,
        bienCach: UNRESOLVED_NO_PRIMARY,
        cuuGiai: UNRESOLVED_NO_PRIMARY,
        reinforcement: NO_REINFORCEMENT,
        publicLifecycle: {
            thanhCach: 'UNRESOLVED',
            phaCach: 'UNRESOLVED',
            bienCach: 'UNRESOLVED',
            cuuGiai: 'UNRESOLVED',
        },
        netting: false,
        scoring: 'NONE',
        winner: null,
        publication: 'WITHHELD',
        interpretationAllowed: false,
    },
]);

for (const entry of FORMATION_LIFECYCLE_METADATA_W12_7) {
    if (!entry.historicalDefinitionId && !LIFECYCLE_BY_ID.has(entry.combinationId)) {
        LIFECYCLE_BY_ID.set(entry.combinationId, entry);
    }
    for (const defId of entry.definitionIds ?? []) {
        if (!LIFECYCLE_BY_DEF_ID.has(defId)) {
            LIFECYCLE_BY_DEF_ID.set(defId, entry);
        }
    }
}

for (const entry of FORMATION_LIFECYCLE_METADATA_SCOPE009) {
    if (!LIFECYCLE_BY_ID.has(entry.combinationId)) {
        LIFECYCLE_BY_ID.set(entry.combinationId, entry);
    }
    for (const defId of entry.definitionIds ?? []) {
        if (!LIFECYCLE_BY_DEF_ID.has(defId)) {
            LIFECYCLE_BY_DEF_ID.set(defId, entry);
        }
    }
}

export function getFormationLifecycleMetadata(formationId) {
    return typeof formationId === 'string' ? (LIFECYCLE_BY_ID.get(formationId) ?? null) : null;
}

export function getFormationLifecycleMetadataByDefinitionId(definitionId) {
    return typeof definitionId === 'string'
        ? (LIFECYCLE_BY_DEF_ID.get(definitionId) ?? LIFECYCLE_BY_ID.get(definitionId) ?? null)
        : null;
}

export function getPhase5cLifecycleMetadata(idOrDefinitionId) {
    return typeof idOrDefinitionId === 'string' ? (PHASE5C_BY_ID.get(idOrDefinitionId) ?? null) : null;
}

export function publicFormationLifecycleFor(idOrDefinitionId) {
    return getFormationLifecycleMetadataByDefinitionId(idOrDefinitionId)?.publicLifecycle ?? null;
}
