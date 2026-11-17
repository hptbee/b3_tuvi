# Cross-School Tử Vi Traditions & Predicate Comparative Research (`cross-school-comparative-v1`)

> **Epistemic & Governance Boundary:** `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `editorialRelease: "WITHHELD"`.
> This comparative reference preserves intra-school, inter-edition (Ming `W1` vs Qing `WS*`), and inter-school disagreements without inventing consensus or evaluative numeric scores. Companion machine-readable registry: [`cross-school-disputes.json`](cross-school-disputes.json).

- **Baseline commit:** `fd8d01185655b5b625f668c9ef069cb75a513089`
- **Validator:** [`validate-cross-school-disputes.mjs`](../../../../scripts/research/validate-cross-school-disputes.mjs)
- **Unit tests:** [`validate-cross-school-disputes.test.mjs`](../../../../scripts/research/validate-cross-school-disputes.test.mjs)
- **External code comparator:** `Renhuai123/ziwei-doushu@d4ae2ac231a47146d9e2801fc9a017d712cb3289` (`lib/ziwei/school-config.ts`, `school-data.ts`, `algorithm.ts`, `sihua.ts`, `patterns.ts`, `yunxian-context.ts`, `shier-shen.ts`, `heming-knowledge.ts`)

---

## 1. Evidence Taxonomy

Every claim in [`cross-school-disputes.json`](cross-school-disputes.json) distinguishes four verification classes:

1. `B3_VERIFIED_REPO_FACT` — Directly verified in committed B3 repository docs, research packets, adoption records, or engine/domain contract code on the baseline commit.
2. `INSPECTED_EXTERNAL_CODE` — Directly inspected in pinned external software comparator source code (`Renhuai123/ziwei-doushu@d4ae2ac`) or B3's pinned `iztro` comparator (`2f00e2ab0c80`). Software agreement is never treated as classical corroboration.
3. `PRIMARY_OR_PUBLISHED_SCHOOL_REF` — Attributed to named primary or published school works (*Toàn Thư*, *Toàn Tập*, *Tân Biên*, Vũ Tài Lục, Thiên Lương, Nguyễn Phát Lộc, Lục Bân Triệu, Vương Đình Chi, Khâm Thiên / Phi Tinh works) without implying source authentication or cleared rights.
4. `UNRESOLVED_OR_UNVERIFIED_SECONDARY` — AI-only transcriptions awaiting human paleographic verification (`HW-*`), unverified online secondary summaries, or conflicting secondary citations (e.g., secondary Trung Châu reports not yet backed by acquired primary scans).

---

## 2. Five Traditions & Comparators Profiled

| Profile ID | Tradition / Comparator | Core Epistemology | B3 Repository Status (`B3_VERIFIED_REPO_FACT`) |
|---|---|---|---|
| `nam_phai_quanshu` | **Nam Phái Cổ Điển** (*Toàn Thư* Ming `W1` & Qing `WS*`; *Toàn Tập*) | Brightness-conditioned Phú verses, 7-tier brightness table, birth-stem Tứ Hóa only, static Tam Phương Tứ Chính + Giáp, adjacent-palace Đại Hạn anchor without explicit start age. | Primary classical corpus in B3; `W1` (AI-only, awaiting `HW-*` checks) and Qing `WS*` belong to one textual family with documented internal contradictions. |
| `trung_chau` | **Trung Châu Phái** (Lục Bân Triệu & Vương Đình Chi) | 60-star-system pair dynamics (`六十星系`), mandatory universal VCD borrowing (`借星安宮` preserving opposite brightness), 3-plate `Thiên/Địa/Nhân` + `Nguyên/Đại/Lưu`, rotating Lưu Niên Mệnh + 9 Lưu Diệu + Lưu Tứ Hóa, 5-tier brightness (`廟旺平閑陷`), theoretical rejection of Tả/Hữu Tứ Hóa. | **NOT registered or committed** as a verified profile in B3 (`DR-T20`, `TSV-02` `SCHOOL_VARIANT_UNVERIFIED`; `LN-4` blocked pending primary text acquisition). |
| `bac_phai` | **Bắc Phái** (Khâm Thiên Môn & Phi Tinh / Hà Lạc) | Discards brightness grades, Tiểu Hạn, Tuần/Triệt, and most minor stars (*Khâm Thiên* keeps strictly 18 stars: 14 majors + Tả/Hữu/Xương/Khúc). Stars act as passive `Thể` activated by birth-stem + palace-stem `Phi Hóa` (`Dụng`), `Lai Nhân Cung`, `Tự Hóa`, `1-6` (`Nhất Lục Cộng Tông`), and `Tài-Quan-Điền-Phúc`. | **OUTSIDE B3 P0 scope** ([`TU_VI_SCHOOL_VARIANTS.md`](../../../../docs/tuvi/TU_VI_SCHOOL_VARIANTS.md)). [`TU_HOA_RESEARCH.md`](../../../../docs/knowledge/research/knowledge-wave-2/TU_HOA_RESEARCH.md) verifies zero Phi Hóa / Tự Hóa / palace-stem Tứ Hóa in *Toàn Thư* or `T1`. |
| `vn_tam_hop` | **Việt Nam Tam Hợp** (*Tân Biên* `T1`, Vũ Tài Lục `V1`, Thiên Lương, Nguyễn Phát Lộc) | 5-tier brightness (`M, V, Đ, B, H`), Bản Mệnh Nạp Âm vs Cục sinh-khắc, Âm Dương Thuận/Nghịch Lý, age-30 Mệnh-to-Thân pivot, 3-ring synthesis, Tuần lifelong vs Triệt waning after 30 + brightness inversion, VCD Đắc Tam Không, 9 Lưu stars without Lưu Tứ Hóa, `Đại > Tiểu > Nguyệt`. | B3 runtime (`vn-tam-hop-default`) matches `T1` on 168/168 major-star brightnesses, Hỏa/Linh `isThuan` direction, year-branch Thiên Không, Lưu Hà ([`OD_CALC_LH_01_DECISION_RECORD.md`](../../../../docs/planning/OD_CALC_LH_01_DECISION_RECORD.md)), and Ngọ Chủ Thân `Linh Tinh`, while matching Qing `WS2`/`iztro` on Khôi/Việt `Canh`, Hỏa `Hợi-Mão-Mùi` `Dậu` start, and [`tuHoaMap.json`](../../../../backend/src/data/tuHoaMap.json). |
| `software_modern_comparators` | **Software Comparators** (B3 runtime, `iztro`, `Renhuai123/ziwei-doushu`) | `iztro` (`2f00e2ab0c80`): Mệnh-start Đại Hạn, Cục start age, decade/annual mutagens. `ziwei-doushu` (`d4ae2ac`): 10 typed `SchoolConfig` switches + 6-layer `sihua.ts` atop Nghê Hạ (*Thiên Kỷ*) / *Toàn Thư* patterns. | `iztro` is `SW` (`ACCEPTED_SOURCE_SCOPED_PROJECTION` for modern calculation comparison only). B3 runtime is a documented composite hybrid with zero implied interpretation authority. |

---

## 3. Core B3 Architectural & Domain Implications

### 3.1 `vn-tam-hop-default` Hybrid Engine vs Source-Bound Interpretation
- [`schoolProfile.js`](../../../../backend/src/engine/schoolProfile.js) and [`tuviRules.mjs`](../../../../backend/src/engine/tuviRules.mjs) implement a **composite calculation profile**, never a single pure classical witness:
  - Matches `T1` on 14-major brightnesses ([`starStatus.json`](../../../../backend/src/data/starStatus.json)), `isThuan` Hỏa/Linh counting direction, year-branch Thiên Không (`Thái Tuế + 1`), Lưu Hà `t1-tan-bien-8-31` ([`OD_CALC_LH_01_DECISION_RECORD.md`](../../../../docs/planning/OD_CALC_LH_01_DECISION_RECORD.md)), and Chủ Thân year Ngọ = `Linh Tinh`.
  - Matches Qing `WS2`/`iztro` on Khôi/Việt `Canh` = Sửu/Mùi ([`khoiMap.json`](../../../../backend/src/data/khoiMap.json), [`vietMap.json`](../../../../backend/src/data/vietMap.json)), `Hợi-Mão-Mùi` Hỏa start = `Dậu`, and all 40 cells of [`tuHoaMap.json`](../../../../backend/src/data/tuHoaMap.json).
  - Only 3 keys (`chuMenhBy`, `vanTinhNham`, `luuHaTable`) change `calculateTuVi` output; 7 keys (`chuThanNgo`, `ducBy`, `phaToaiBy`, `duongPhuBy`, `leapMonth`, `tyHour`, `thienThuongSwap`) are descriptive metadata ([`TU_VI_SCHOOL_VARIANTS.md`](../../../../docs/tuvi/TU_VI_SCHOOL_VARIANTS.md)).
- Consequently, [`PROFILE_COMPATIBILITY.md`](../../../../docs/knowledge/research/knowledge-wave-3/supporting/PROFILE_COMPATIBILITY.md) forbids evaluating *Toàn Thư* (`W2`/`J2`) prose directly against unpinned engine defaults.

### 3.2 `D-1 / D-6` Brightness & Provenance Isolation
- On `origin/main` (`fd8d0118`), both Mệnh [`M3-D1-D6.ai-delegated.v2.json`](../../../../docs/planning/adoption/v2/M3-D1-D6.ai-delegated.v2.json) (`MDC-D1-D6/1#D1`, `#DN-COMBINED`) and P2 [`P2-BR.adoption.v2.json`](../../../../docs/planning/adoption/v2/P2-BR.adoption.v2.json) (`MDC-P2BR/1#P2-BR`, `#P2-BR-DN`, `#P2-D6-LABELS` via [`AUTHORITY_V2.scope-001.json`](../../../../docs/planning/adoption/v2/AUTHORITY_V2.scope-001.json)) are active at `V3_DOMAIN_AUTHORITY_V2_BASE = d539bf6e` ([`v3Runtime.js`](../../../../backend/src/knowledge/v3Release/v3Runtime.js)).
- `D1-B` evaluates `J2` clauses strictly against `w2-iztro-juan2`, isolating `T1` (13 confirmed polarity reversals + 7 open cells), `WQC`, `Ming`, `FX-1`, `NO_REFERENT`, `UNKNOWN_CELL`, and Trung Châu `ZZ`. Under [`OD-D1D6-P2-01a.clarification.md`](../../../../docs/planning/adoption/OD-D1D6-P2-01a.clarification.md), every brightness condition at a `閑` seat in P2 stays `UNRESOLVED`; `D6-B` (`P2-D6-LABELS`) labels 14 majors `"theo Tân Biên"` and 8 supporting/Hóa rows `"chưa có nguồn"` for display provenance only.

### 3.3 `D-5` Vô Chính Diệu (VCD) Borrowing
- Schools diverge maximally on empty palaces:
  - **Trung Châu:** universal mandatory `借星安宮` (borrows all stars while preserving opposite brightness, prior to Tam Phương Tứ Chính).
  - **Bắc Phái:** `借星不借干` (empty palace flies Phi Hóa from its own physical palace stem).
  - **VN Tam Hợp:** `V1` p.18 borrows opposite main stars (plus an unreachable `0/144` double-empty clause), while `T1` and Thiên Lương elevate `VCD Đắc Tam Không` and bright luminary reflection.
  - **Toàn Thư (`J2`):** *Cốt Tủy Phú* vs *Đàm Tinh* split on Mệnh; **only Tử Tức (`J2:602`)** explicitly states opposite-palace reading.
- B3 [`d5VoChinhDieu.js`](../../../../backend/src/knowledge/semantics/domainContracts/d5VoChinhDieu.js) implements inert `D5-B/v1-narrow` scoped strictly to Tử Tức (`D5-S1`, `D5_NOT_ADOPTED`), leaving Mệnh (`D5-S2`) and the remaining 10 palaces (`D5-S3`) `WITHHELD` (also blocking `FD-02` in `D-2`).

### 3.4 `SP-01` Tuần/Triệt Refusal & `P2-SETS`
- VN Tam Hợp builds extensive doctrine on Triệt waning after age 30, ~70/30 branch weighting, `Tuần` enclosing vs `Triệt` severing, brightness inversion (`T1` §3.5), and `VCD Đắc Tam Không`. *Toàn Thư* notes placement and splits Triệt into `正截路`/`傍空` (`W1-C:76`) without VN waning or inversion; Trung Châu classifies them in `四大空亡` without waning/inversion; Bắc Phái discards both.
- B3 `SP-01` ([`SPRINT_3B_CONDITIONAL_FOUNDATION.md`](../../../../docs/engineering/SPRINT_3B_CONDITIONAL_FOUNDATION.md), [`contract.js`](../../../../backend/src/knowledge/conditional/contract.js), [`INTERPRETATION_DOMAIN_CONTRACT.md`](../../../../docs/tuvi/INTERPRETATION_DOMAIN_CONTRACT.md) §5.1) strictly **refuses** category `marker` (`tuan`/`triet`) as `INVALID_CONDITION`, while [`P2-SETS.ai-delegated.v2.json`](../../../../docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json) (`MDC-P2SETS/1#P2-KONG`) keeps `J2:349/671/714 空亡` and `兇殺/惡殺` `UNRESOLVED`.

### 3.5 `D-3` Four-Stem Tứ Hóa Disputes
- Adopted [`M3-D3.ai-delegated.v2.json`](../../../../docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json) (`MDC-D3/1#L-10`) evaluates natal Tứ Hóa only where all pinned tables ([`tu-hoa-school-tables.v1.json`](../../../../backend/src/knowledge/semantics/profiles/tu-hoa-school-tables.v1.json), [`profiles.v1.json`](../../../../backend/src/knowledge/tuHoa/profiles.v1.json)) agree (`36/40` cells), holding the 4 disputed cells `UNRESOLVED` whenever decisive:
  - **Canh Khoa / Kỵ:** Ming `W1` (`GYWTX`, AI-only awaiting `HW-01`) vs `WS2`/`T1`/`iztro`/B3 (`GYWYT`), while external secondary Trung Châu citation (`GYWFT`) stays unverified/unregistered.
  - **Tân Quyền:** `T1` (`Thiên Lương` text-layer variant awaiting `HW-09`) vs `W1`/`WS2`/`iztro`/B3 (`Thái Dương`).
  - **Nhâm Khoa:** Ming `W1` & Qing `WS2` (`Thiên Phủ`) vs `T1`/`iztro`/Bắc Phái/B3 (`Tả Phù`), alongside secondary Trung Châu's theoretical rejection of Tả/Hữu Tứ Hóa (`壬=梁紫府武`).
- All decadal/annual/Phi Tinh Tứ Hóa remain outside natal `D-3` scope.

### 3.6 `D-7` & `P7-T01` Temporal Boundaries
- **Đại Hạn anchor:** Ming `W1-K` & Qing `WS2` (`TC-01/02`, [`classicalMajor.js`](../../../../backend/src/time/classicalMajor.js)) start at the **adjacent palace** (`Phụ Mẫu`/`Huynh Đệ`, `DV-1`) whereas `T1` Method 1, Trung Châu, Bắc Phái, `iztro` ([`modernMajor.js`](../../../../backend/src/time/modernMajor.js)), and `tuviRules.mjs` start at **Mệnh** (`DV-4`) — a full 10-year shift; `安大限訣` omits explicit `age = Cục` (implied only in unverified `W1` vol 6 plates). [`OD_D7_TEMPORAL_PROFILE_DECISION.md`](../../../../docs/planning/OD_D7_TEMPORAL_PROFILE_DECISION.md) and [`D7.decision-record.md`](../../../../docs/planning/adoption/pending/D7/D7.decision-record.md) keep `DAI_VAN` and `TIEU_VAN` `UNRESOLVED` (`DV-5`).
- **Lưu Niên (`LN-1` vs `LN-3/4`) & Period Tứ Hóa:** Only the non-rotating physical branch pointer `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH` (`LN-1`, draft `MDC-D7/1#D7-LN1`) and narrow `P7-T01` (`EMPHASIS_ONLY` at `Thái Tuế == Natal Mệnh`, [`OD_P7_T01_SCOPE_DECISION.md`](../../../../docs/planning/OD_P7_T01_SCOPE_DECISION.md), contract pending) have scoped support. Full 12-palace rotation (`LN-3/LN-4`, Trung Châu/Bắc Phái), `T1` `LN-2` conflation, and `TH-1/TH-2` period Tứ Hóa stay `BLOCKED` ([`temporalEvaluation.js`](../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js), [`temporalClauseReadiness.js`](../../../../backend/src/knowledge/semantics/interpretationV3/temporalClauseReadiness.js)).

### 3.7 `D-2`, `D-4`, `D-8`, `D-8a`, `OD-CALC-LH-01`
- **`D-8` & `D-8a`** ([`M3-D8.adoption.json`](../../../../docs/planning/adoption/M3-D8.adoption.json), [`M3-D8A.adoption.json`](../../../../docs/planning/adoption/M3-D8A.adoption.json), active at `V3_DOMAIN_AUTHORITY_BASE = 57eee207`): disclose coding conventions explicitly and preserve `SCOPE-1` solo-vs-cohost ambiguity.
- **`D-2`** ([`D2.decision-record.md`](../../../../docs/planning/adoption/pending/D2/D2.decision-record.md), `DRAFT_PENDING_OWNER_ADOPTION`): keeps disputed 63-formation definitions barred from `APPLIES`; only `FD-P3-28` is unit-eligible under `S1–S3`.
- **`D-4`** ([`D4.decision-record.md`](../../../../docs/planning/adoption/pending/D4/D4.decision-record.md), `DRAFT_PENDING_OWNER_ADOPTION`): sets `method: NONE`, treats `J2:664`/`J2:601–603` as `presentationOrder` metadata only (`0/9` M6 sections public).
- **`OD-CALC-LH-01`** ([`OD_CALC_LH_01_DECISION_RECORD.md`](../../../../docs/planning/OD_CALC_LH_01_DECISION_RECORD.md)): sets `t1-tan-bien-8-31` default while keeping `b3-legacy-initial` explicitly selectable for compatibility.

---

## 4. Seven Comparative Axes & 26 Subtopics Index

| Axis | Topic ID | Subtopic | Status | Key B3 References |
|---|---|---|---|---|
| 1. Mệnh–Thân–Cục | `nap_am_vs_cuc` | Bản Mệnh Nạp Âm vs Cục Sinh/Khắc | `DISPUTED` | [`SOURCE_FINDINGS.md`](../../../../docs/knowledge/research/v3-p5-domain-completeness/SOURCE_FINDINGS.md), [`MEANING_GAP_MATRIX.md`](../../../../docs/knowledge/research/v3-p5-domain-completeness/MEANING_GAP_MATRIX.md) |
| 1. Mệnh–Thân–Cục | `am_duong_thuan_nghich` | Âm Dương Thuận / Nghịch Lý | `DISPUTED` | [`SOURCE_FINDINGS.md`](../../../../docs/knowledge/research/v3-p5-domain-completeness/SOURCE_FINDINGS.md), [`tuviRules.mjs`](../../../../backend/src/engine/tuviRules.mjs) |
| 1. Mệnh–Thân–Cục | `than_cu_6_cung` | Thân Cư 6 Cung | `SPLIT_WITH_SHARED_CORE` | [`M3_DOMAIN_BLOCKER_DECISION_PACKAGE.md`](../../../../docs/planning/M3_DOMAIN_BLOCKER_DECISION_PACKAGE.md) |
| 1. Mệnh–Thân–Cục | `chu_menh_chu_than` | Chủ Mệnh & Chủ Thân | `DISPUTED` | [`schoolProfile.js`](../../../../backend/src/engine/schoolProfile.js), [`TU_VI_SCHOOL_VARIANTS.md`](../../../../docs/tuvi/TU_VI_SCHOOL_VARIANTS.md) |
| 1. Mệnh–Thân–Cục | `cuc_derivation_role` | Cục Derivation & Structural Role | `SPLIT_WITH_SHARED_CORE` | [`SOURCE_RULES.md`](../../../../docs/knowledge/research/v3-f01-independent-placement-audit/SOURCE_RULES.md), [`PROFILE_COMPATIBILITY.md`](../../../../docs/knowledge/research/knowledge-wave-3/supporting/PROFILE_COMPATIBILITY.md) |
| 2. Combinations | `loc_ma_combo` | Lộc Mã, Chiết Tiễn/Túc, Tử Mã, Mã Đầu Đới Kiếm | `DISPUTED` | [`CROSS_DOMAIN_CONFLICT_REGISTER.md`](../../../../docs/knowledge/research/knowledge-wave-3/integration/CROSS_DOMAIN_CONFLICT_REGISTER.md) |
| 2. Combinations | `xuong_khuc` | Văn Xương & Văn Khúc | `SPLIT_WITH_SHARED_CORE` | [`BRIGHTNESS_PROVENANCE.md`](../../../../docs/knowledge/research/knowledge-wave-3/supporting/BRIGHTNESS_PROVENANCE.md), [`TEMPORAL_MATRIX.md`](../../../../docs/knowledge/research/knowledge-wave-3/temporal/TEMPORAL_MATRIX.md) |
| 2. Combinations | `ta_huu` | Tả Phù & Hữu Bật | `DISPUTED` | [`TU_HOA_VARIANT_MATRIX.md`](../../../../docs/knowledge/research/knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.md) |
| 2. Combinations | `khoi_viet` | Thiên Khôi & Thiên Việt | `DISPUTED` | [`khoiMap.json`](../../../../backend/src/data/khoiMap.json), [`vietMap.json`](../../../../backend/src/data/vietMap.json) |
| 2. Combinations | `hoa_linh_tham` | Hỏa Tinh, Linh Tinh & Tham Lang | `DISPUTED` | [`SOURCE_RULES.md`](../../../../docs/knowledge/research/v3-f01-independent-placement-audit/SOURCE_RULES.md), [`tuviRules.mjs`](../../../../backend/src/engine/tuviRules.mjs) |
| 3. Cát / Hung | `che_hoa_phan_vi_ky` | Chế Hóa & Phản Vi Kỳ Cách | `DISPUTED` | [`INTERPRETATION_DOMAIN_CONTRACT.md`](../../../../docs/tuvi/INTERPRETATION_DOMAIN_CONTRACT.md), [`P2_RULINGS.md`](../../../../docs/knowledge/research/v3-domain-rulings-p1/P2_RULINGS.md) |
| 3. Cát / Hung | `gender_differences` | Gender Differences (Nam vs Nữ Mệnh) | `DISPUTED` | [`INTERPRETATION_METHOD_COMPARISON.md`](../../../../docs/knowledge/research/knowledge-wave-2/INTERPRETATION_METHOD_COMPARISON.md) |
| 3. Cát / Hung | `brightness_inversions` | Brightness Scales & Inversions | `DISPUTED` | [`MATRIX.md`](../../../../docs/knowledge/research/v3-d1-d6-brightness-authority/MATRIX.md), [`P2-BR.adoption.v2.json`](../../../../docs/planning/adoption/v2/P2-BR.adoption.v2.json) |
| 4. Tuần–Triệt / Giải | `tuan_triet_mechanics` | Tuần & Triệt Mechanics, Waning & Inversion | `DISPUTED` | [`SPRINT_3B_CONDITIONAL_FOUNDATION.md`](../../../../docs/engineering/SPRINT_3B_CONDITIONAL_FOUNDATION.md), [`P2-SETS.ai-delegated.v2.json`](../../../../docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json) |
| 4. Tuần–Triệt / Giải | `giai_tinh_neutralization` | Giải Thần, Thiên/Địa Giải & Sát Neutralization | `DISPUTED` | [`v3-p2-supporting-giai-than/README.md`](../../../../docs/knowledge/research/v3-p2-supporting-giai-than/README.md) |
| 5. Phúc–Tài–Quan / VCD | `tam_phuong_vs_phi_hoa_pairs` | Tam Phương Tứ Chính vs Phi Hóa Pairs | `DISPUTED` | [`D4.decision-record.md`](../../../../docs/planning/adoption/pending/D4/D4.decision-record.md) |
| 5. Phúc–Tài–Quan / VCD | `vcd_borrowing_rules` | Vô Chính Diệu Borrowing (`D-5`) | `DISPUTED` | [`d5VoChinhDieu.js`](../../../../backend/src/knowledge/semantics/domainContracts/d5VoChinhDieu.js), [`OWNER_DECISION_OPTIONS.md`](../../../../docs/knowledge/research/v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md) |
| 6. Formations | `tu_phu_vu_tuong` | Tử Phủ Vũ Tướng / Phủ Tướng Triều Viên | `DISPUTED` | [`D2.decision-record.md`](../../../../docs/planning/adoption/pending/D2/D2.decision-record.md) |
| 6. Formations | `co_nguyet_dong_luong` | Cơ Nguyệt Đồng Lương | `DISPUTED` | [`PREDICATE_SPECIFICATIONS.md`](../../../../docs/knowledge/research/knowledge-wave-3/formation/PREDICATE_SPECIFICATIONS.md) |
| 6. Formations | `sat_pha_tham` | Sát Phá Tham | `DISPUTED` | [`HIGH_IMPACT_CONFLICTS.md`](../../../../docs/knowledge/research/knowledge-wave-3/formation/HIGH_IMPACT_CONFLICTS.md) |
| 6. Formations | `nhat_nguyet_formations` | Nhật Nguyệt Tịnh Minh / Đồng Lâm / Tàng Huy | `DISPUTED` | [`HIGH_IMPACT_CONFLICTS.md`](../../../../docs/knowledge/research/knowledge-wave-3/formation/HIGH_IMPACT_CONFLICTS.md) |
| 6. Formations | `vcd_tam_khong` | VCD Tam Không | `SCHOOL_SPECIFIC` | [`HIGH_IMPACT_CONFLICTS.md`](../../../../docs/knowledge/research/knowledge-wave-3/formation/HIGH_IMPACT_CONFLICTS.md), [`SPRINT_3B_CONDITIONAL_FOUNDATION.md`](../../../../docs/engineering/SPRINT_3B_CONDITIONAL_FOUNDATION.md) |
| 6. Formations | `hung_cach_phi_tinh` | Hung Cách & Phi Tinh Predicates | `DISPUTED` | [`PREDICATE_SPECIFICATIONS.md`](../../../../docs/knowledge/research/knowledge-wave-3/formation/PREDICATE_SPECIFICATIONS.md) |
| 7. Temporal (`M7`/`D-7`) | `dai_van_start_span` | Đại Vận Anchor, Age, Span & Childhood | `DISPUTED` | [`OD_D7_TEMPORAL_PROFILE_DECISION.md`](../../../../docs/planning/OD_D7_TEMPORAL_PROFILE_DECISION.md), [`classicalMajor.js`](../../../../backend/src/time/classicalMajor.js) |
| 7. Temporal (`M7`/`D-7`) | `tieu_van_anchors` | Tiểu Vận / Tiểu Hạn Anchors & Priority | `DISPUTED` | [`TEMPORAL_MATRIX.md`](../../../../docs/knowledge/research/knowledge-wave-3/temporal/TEMPORAL_MATRIX.md), [`modernMinor.js`](../../../../backend/src/time/modernMinor.js) |
| 7. Temporal (`M7`/`D-7`) | `luu_nien_thai_tue_layers` | Lưu Niên, Đẩu Quân, Lưu Tứ Hóa & Lưu Diệu | `DISPUTED` | [`OD_P7_T01_SCOPE_DECISION.md`](../../../../docs/planning/OD_P7_T01_SCOPE_DECISION.md), [`temporalEvaluation.js`](../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js) |

---

## 5. `Renhuai123/ziwei-doushu` (`d4ae2ac`) `SchoolConfig` 10-Switch Crosswalk vs B3 `vn-tam-hop-default`

*(Note: `lib/ziwei/school-config.ts` header comment reads `9 类`, while `SchoolConfig` and `SCHOOL_PARAM_KEYS` define 10 typed switches: `bs, gys, tm, tk, jk, ky, tst, cs, lz, lm`.)*

| Switch (`URL key`) | `Renhuai123/ziwei-doushu` Options & Default (`INSPECTED_EXTERNAL_CODE`) | B3 `vn-tam-hop-default` / Runtime (`B3_VERIFIED_REPO_FACT`) |
|---|---|---|
| `brightnessSchool` (`bs`) | **`'default'`** (`QS` 7-tier) / `'XD2'` (5-tier) / `'XD1'` (7-tier) / `'ZZ'` (Trung Châu 5-tier) | Hardcoded `T1` 14 majors (5-tier) + 8 unsourced rows in [`starStatus.json`](../../../../backend/src/data/starStatus.json); `D1-B`/`P2-BR` isolates `w2-iztro-juan2` |
| `gengYearSihua` (`gys`) | **`'GYWYT'`** (陽武陰同) / `'GYWTY'` / `'GYWFT'` / `'GYWFX'` / `'GYWTX'` (`MING_W1_AI`) | Hardcoded `GYWYT` in [`tuHoaMap.json`](../../../../backend/src/data/tuHoaMap.json); `D-3 L-10` holds `W1` (`GYWTX`) vs `WS2`/`T1`/`iztro` (`GYWYT`) `UNRESOLVED` |
| `tianmaSchool` (`tm`) | **`'year-branch'`** / `'month-branch'` | Year-branch only ([`tuviRules.mjs`](../../../../backend/src/engine/tuviRules.mjs#L195-L196)) |
| `tiankongSchool` (`tk`) | **`'normal'`** (`Thái Tuế + 1`) / `'shun-jia-shi'` | Hardcoded `Thái Tuế + 1` ([`tuviRules.mjs`](../../../../backend/src/engine/tuviRules.mjs#L228)); hour-`Thiên Không` (`Địa Không`) separated |
| `jiekongSchool` (`jk`) | **`'double'`** (`正副双星` yin-stem swap) / `'single'` / `'zhanyan'` | Symmetric `isTriet = true` on both branches ([`tuviRules.mjs`](../../../../backend/src/engine/tuviRules.mjs#L265-L266)); `SP-01` refuses markers |
| `kuiyueSchool` (`ky`) | **`'qs1'`** (Tân: `Khôi Dần, Việt Ngọ`) / `'qs2'` / `'zhong-yiming'` / `'network'` | Single table ([`khoiMap.json`](../../../../backend/src/data/khoiMap.json), [`vietMap.json`](../../../../backend/src/data/vietMap.json)): `Canh=Sửu/Mùi`, `Tân=Ngọ/Dần`, `Bính-Đinh=Hợi/Dậu`; `T1 Canh=Ngọ/Dần` noted |
| `tianshiTianshang` (`tst`) | **`'normal'`** (fixed Nô/Tật) / `'zhongzhou'` (swap on Âm Nam/Dương Nữ) | Hardcoded fixed Nô/Tật (`thienThuongSwap: false` in [`schoolProfile.js`](../../../../backend/src/engine/schoolProfile.js)) |
| `changshengSchool` (`cs`) | **`'yin-yang-shun-ni'`** / `'shui-tu'` (Thổ=申) / `'huo-tu'` (Thổ=寅) | Hardcoded Thủy-Thổ at Thân (`tsStart[5]=9`) + `isThuan` (`yin-yang-shun-ni`) |
| `lateZishi` (`lz`) | **`'next-day'`** / `'current-day'` (Nghê Sư) / `'all-current'` / `'day-cur-time-next'` | Hardcoded `tyHour: 'keepSolarDate'` ([`schoolProfile.js`](../../../../backend/src/engine/schoolProfile.js)) — keeps entered solar date, diverging from external `'next-day'` |
| `leapMonth` (`lm`) | **`'split'`** (`days 1–15` prior month; `rawLunarDay > 15` advances, `algorithm.ts` L173–176) / `'prev-month'` / `'next-month'` / `'origin-month'` | Hardcoded `leapMonth: 'day15'` (`resolveAnSaoMonth`, `tuviRules.mjs` L22–26 uses `lunarDay < 15`, so `day === 15` advances — `DIVERGES_ON_DAY_15_BOUNDARY`, verified on `72/72` `day === 15` leap rows across `year-1960/1984/1990`); [`classicalMajor.js`](../../../../backend/src/time/classicalMajor.js) refuses leap days 1–14 |

---

## 6. Validation & Integrity Checks

Run from repository root:

```bash
node scripts/research/validate-cross-school-disputes.mjs
node --test scripts/research/validate-cross-school-disputes.test.mjs
node scripts/research/validate-research.mjs
node scripts/research/freeze-research.mjs --check
```
