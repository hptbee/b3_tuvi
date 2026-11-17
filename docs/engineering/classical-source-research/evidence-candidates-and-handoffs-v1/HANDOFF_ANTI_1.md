# Anti 1 Handoff — Governance, Source-Ambiguity Escalation & Domain Contracts (`c1c817b2`)

- **Package:** `evidence-candidates-and-handoffs-v1` | **Baseline commit:** `c1c817b2f208f402b55e95090a00fe439477d3c9`
- **Audience:** **Anti 1** (Governance, `b3-release-policy/3` Editorial Pipeline & Owner Domain-Contract Readiness)
- **Machine Payload:** [structured-candidates.json](./structured-candidates.json) (validated by [validate-classical-candidates.mjs](../../../../scripts/research/validate-classical-candidates.mjs))
- **Status Guard:** All candidates remain `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `editorialRelease: "WITHHELD"`, `sourceFidelity: "NOT_REVIEWED"`, `traditionalValidation: "NONE"`. Nothing here adopts a contract, authenticates an edition, clears rights, or authorizes publication.

---

## 1. Live Reviewer Governance State (`c1c817b2` — Verified)

Verify every editorial queue action against the live `c1c817b2` governance state recorded in [Antigravity Agent Workflow](../../../../docs/engineering/ANTIGRAVITY_AGENT_WORKFLOW.md) and [ai-reviewers.json](../../../../docs/knowledge/releases/ai-reviewers.json):

| Governance Item | Live Status at `c1c817b2` | Exact Boundary & Required Action |
|---|---|---|
| **`OD-REV-CARBON-01`** ([decision](../../../../docs/planning/adoption/OD-REV-CARBON-01.decision.md)) | **ADOPTED (`#714`, `bcbb3372`)** | Multi-provider `REVIEWER_MODEL_POLICY` authorizes `gemini-4-carbon-medium` (`provider: "google"`, `tier: "escalation"`), replacing `claude-fable-5-2` for research verification, source-ambiguity/contradiction checks, advisory review, and **escalation** editorial reviews (`OD-P2-03`). |
| **`carbon-medium-escalation`** ([ai-reviewers.json](../../../../docs/knowledge/releases/ai-reviewers.json#L68-L88)) | **REGISTERED (`#715`, `fd8d0118`)** | Registered add-only under `OD-REV-CARBON-01` (`registeredBy.agent: "antigravity-argon"`, `model: "gemini-pro-orchestrator-argon"`). Ready immediately for **genuine escalation reviews** carrying a non-placeholder `escalationReason` under [RELEASE_GOVERNANCE_V2.md](../../../../docs/tuvi/RELEASE_GOVERNANCE_V2.md) §9.2 / `OD-P2-03`. |
| **`OD-REV-DEFAULT-AGY-01`** ([decision](../../../../docs/planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md)) | **ADOPTED (`#716`, `d0726d8f`)** | Owner decision replacing Claude Opus and Sonnet across the board with Google Gemini on `tier: "default"`: authorizes **`gemini-4-carbon-high`** (primary `default` reviewer, replacing Opus) and **`gemini-4-hydrogen-high`** (secondary `default` reviewer, replacing Sonnet) in `REVIEWER_MODEL_POLICY`, superseding the former `INERT` proposal. Anthropic `claude-opus-4-6-thinking` and `claude-sonnet-4-6` remain non-allowlisted. |
| **`carbon-high-editorial`** ([ai-reviewers.json](../../../../docs/knowledge/releases/ai-reviewers.json#L89-L109)) | **REGISTERED (`#717`, `c1c817b2`)** | Registered add-only under `OD-REV-DEFAULT-AGY-01` (`provider: "google"`, `model: "gemini-4-carbon-high"`, `tier: "default"`, `registeredAt: "2026-11-17T18:04:00Z"`). Unblocks ordinary first-pass `default`-tier editorial reviews for the pending **`1 + 21 + 3`** queue: `thien_luong.r3` (`REVISIONS-6.json`), `21` prepared Major-Star V3 units (`REVIEW_PENDING`), and `3` eligible Supporting-Star V3 units (`P2:da_la:tat_ach:1`, `P2:hoa_tinh:phuc_duc:1`, `P2:dia_kiep:menh:2` in [review-bundles.json](../../../../docs/engineering/release-preparation/supporting-withheld-review-bundles/review-bundles.json); `P2:loc_ton:dien_trach:1` stays `HOLD_DO_NOT_SUBMIT`). |

> **Ready Dual-Tier Pipeline & `OD-P2-03` Separation:** Both **`carbon-high-editorial`** (`default`, `#717`) and **`carbon-medium-escalation`** (`escalation`, `#715`) are now registered and ready. Run ordinary first-pass reviews for the pending `1 + 21 + 3` queue on **`carbon-high-editorial`** (`gemini-4-carbon-high`), and invoke **`carbon-medium-escalation`** (`gemini-4-carbon-medium`) strictly when an `OD-P2-03` escalation criterion genuinely triggers (such as the 9 source-ambiguity/contradiction benchmarks in §2). `carbon-medium-escalation` MUST NEVER be substituted for ordinary `default`-tier reviews.

---

## 2. Concrete Escalation Benchmarks Ready for `carbon-medium-escalation` (`OD-P2-03`)

The source research across Streams A–F surfaces **nine concrete classical ambiguity / textual-contradiction benchmarks** that directly satisfy `OD-P2-03` criteria (*ambiguous classical Chinese*, *conflicting traditions/editions*, *unresolved cát/hung polarity*, *high-impact fidelity dispute*):

### 2.1 Ming `W1` vs. Qing `WS` Female Polarity Inversion (`OD-INTERP-01` / `OD-INTERP-02`)

- **Target:** `dao_hoa` & `thien_hinh` in female `tai_bach` / `dien_trach` (`RF-P3-dao_hoa-thien_hinh-tai_bach-dien_trach-W1_variant` in [structured-candidates.json](./structured-candidates.json)).
- **Conflict:**
  - Ming `W1` (`w1_juan5a_I.txt:68`, `卷五` frame `32 R`): `若桃花刑殺要敗絕空亡為吉若諸吉廟旺不佳` (**auspicious `為吉`** for `桃花/刑殺/空亡`, **`不佳`** for `諸吉廟旺`).
  - Qing `WS3` / `DJ3` ([derived-juan3.txt](../../../../docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt#L99)): `若桃花刑殺要敗絕空亡為兇，若諸吉廟旺則佳` (**exact opposite polarity `為兇` / `則佳`**).
- **Escalation Action:** Under [INTERPRETATION_EDITORIAL_POLICY.md](../../../../docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md) Rule D and `OD-INTERP-02`, require human plate verification (`HW-*`) of `W1` frame `32 R` and preserve both readings visibly in any future female-native `tai_bach` / `dien_trach` or `dao_hoa` / `thien_hinh` unit; never silently adopt one side.

### 2.2 NAJ `W1 卷之四` Primary Plate Corrections vs. `WS2` / `derived-juan2.txt` Corruptions

Stream B's direct inspection of National Archives of Japan (`NAJ`) master plates (`子060-0001`, `卷之四` `v2_f0002`–`0028`) resolves four high-impact defects currently distorting `derived-juan2.txt` and `COVERAGE_MATRIX.md`:

| Cell / Unit | `derived-juan2.txt` (`WS2`) Reading | NAJ `W1 卷之四` Primary Plate Reading | Anti-1 Escalation / Governance Action |
|---|---|---|---|
| **`no_boc:liem_trinh`** (`BOD`, `UNMAPPED:OTHER:FABRICATED_PAIR`) | [derived-juan2.txt#L718](../../../../docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt#L718): `天同同多奴多婢` (impossible pair) | `v2_f0017` / `crop_v2_f0017_liemtrinh.jpg`: **`天府同多奴多婢`** (valid Thìn/Tuất co-host pair!) | Commit local transcription/crop evidence for `v2_f0017` to retire `UNMAPPED:OTHER:FABRICATED_PAIR` (`RF-P2-no_boc-liem_trinh-W1-fix`). Analogously check `phuc_duc:tu_vi` (`J2:790` `天機同` → `W1 v2_f0024 R` `天府同享福終身`). |
| **`quan_loc:thien_dong`** (`SL`, `SOURCE:MID_ENTRY_TAIL`) | [derived-juan2.txt#L743](../../../../docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt#L743): `太陽昌曲科權祿吉美天姿，同權貴太陰同，陷宮胥更論` | `v2_f0019 R10–L1`: **`太陰同加權祿吉美天梁同權貴太陰同陷宮胥吏論`** (no `太陽`) | Adjudicate `CSI-D-055` clause split using `W1 v2_f0019`: eliminates corrupt `太陽昌曲...` (there is NO `太陽` in `W1` `天同` Quan Lộc, only `太陰`), `天姿，同`, and `胥更`, proving `太陰同加權祿吉美` + `天梁同權貴` + `太陰同陷宮胥吏論` (`RF-P2-quan_loc-thien_dong`). |
| **`thien_di:thien_phu`** (`SL`, `CLAUSE_BOUNDARY`) | [derived-juan2.txt#L694](../../../../docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt#L694): `天府出外遇貴人扶，持同紫微發福` | `v2_f0015 R9–10`: **`天府出外遇貴人扶持同紫微發福`** (unpunctuated; matches `v2_f0014 L2` `扶持`) + independent Ming solo verse [w1_shisi_A.txt#L115](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt#L115) `天府若居遷動位 平生定是作奇工` | Confirm `扶，持` comma is purely modern editorial mis-punctuation AND issue lexical ruling on `遷動位 = Thiên Di` across dual blind AI reads `w1_shisi_A:115` / `w1_shisi_B:111` (`RF-P2-thien_di-thien_phu`). |
| **`huynh_de:liem_trinh`** (`REL`, modern gloss note) | [derived-juan2.txt#L559](../../../../docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt#L559): appends `兄弟感情融洽，但兄弟不多。` | `v2_f0003 R3–4`: terminates cleanly at **`見羊陀火鈴空劫有尅且不和`** | Promotes `huynh_de:liem_trinh:2` review disclosure (`"suspected modern gloss"`) to primary-plate proof that the final sentence is a post-Ming interpolation (`RF-P2-huynh_de-liem_trinh-W1-gloss-boundary`). |

### 2.3 P3 Formation Textual Conflicts (`W1` vs. `WS3` / `derived-juan3.txt`)

| Formation | Ming `W1` Reading | Qing `WS3` / `DJ3` Reading | Escalation Question (`carbon-medium-escalation`) |
|---|---|---|---|
| **`combo_15`** (*Thạch Trung Ẩn Ngọc*) | [w1_tongyuan_E.txt#L77](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt#L77): `丙戊主困` (matching `J2:292` `丙戊生人孤寡夭折`) | [derived-juan3.txt#L427](../../../../docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt#L427) / `WS3:495`: `丙戊主男` | Resolve `主困` vs `主男` truncation/variant, plus `formulaV1` Tý-only upgrade & omitted `Hóa Khoa` (`w1_shisi_A:90-92`). |
| **`combo_17`** (*Song Lộc Triều Viên*) | [w1_tongyuan_E.txt#L184](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt#L184): `雙祿重逢終身富貴` | [derived-juan3.txt#L512](../../../../docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt#L512) / `WS3:594`: `雙祿重返終身富貴` | Confirm `重逢` in Ming `W1` vs `重返` typo in `WS3`, and reconcile classical `雙祿守命` (both in Mệnh) vs modern `108s` neither-Lộc-in-Mệnh (`Tài/Quan`). |
| **`combo_53`** (*Cát Xứ Tàng Hung*) | [w1_dingju_C.txt#L75](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt#L75): `祿逢沖破吉處藏凶` + `太微賦註解` (`55 R`) | [w1_tongyuan_E.txt#L185](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt#L185) & [derived-juan3.txt#L513](../../../../docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt#L513): `祿逢冲破吉也成凶` | Reconcile `吉處藏凶` vs `吉也成凶` title/reading split and identify breaking agent (`Hóa Kỵ` in `W1` `55 R` vs `T1` `Phá Quân`). |
| **`combo_62`** (*Đồng Lương Tỵ Hợi*) | [w1_tongyuan_D.txt#L76](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt#L76): `梁同巳亥男多浪蕩女多淫` (noting `己/巳` print similarity) | [derived-juan3.txt#L291](../../../../docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt#L291) / `WS3:291`: `梁同己亥...` (and `V1 p.38` `梁月`) | Adjudicate `巳亥` vs `己亥` vs `V1` `梁月`, and whether `Thiên Lương` tọa thủ at Tỵ/Hợi (`T1`) counts beside `Thiên Đồng`. |

---

## 3. Chính Tinh Matrix Reclassification Corrections

Apply the following evidence-backed updates to [COVERAGE_MATRIX.md](../../../../docs/planning/chinhtinh-campaign/COVERAGE_MATRIX.md) (remaining `7` `NS`/`SL` cells in `structured-candidates.json`):

1. **`dien_trach:that_sat` (`NS` → `SL` / `BOD`):** `COVERAGE_MATRIX.md:196–200` missed existing `KRB37` lead [qa-that_sat-excerpt.txt#L3](../../../../docs/knowledge/research/knowledge-first-batch-12/qa-that_sat-excerpt.txt#L3) (`會刑囚於田宅、父母，刑傷父母，產業難留`). NAJ `W1` (`v2_f0023`) confirms standalone `七殺` is also absent from `卷之四` `田宅宮`, matching `tai_bach:that_sat`, `tat_ach:tham_lang`, `tat_ach:thien_luong`, and `phuc_duc:thien_luong` as pre-digital `W1` absences.
2. **Apply Pending Reclassification Proposals (`COVERAGE_MATRIX.md:198–200`):**
   - `quan_loc:thien_dong`: `SL` → `BD1` / `BOD` after committing NAJ `W1` `v2_f0019` resolution of `J2:743`.
   - `tat_ach:tham_lang`: `NS` → `SL` / `BOD` (`KRB37` [qa-tham_lang-excerpt.txt#L3](../../../../docs/knowledge/research/knowledge-first-batch-11/qa-tham_lang-excerpt.txt#L3) + [ws1-7913704.txt#L34](../../../../docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt#L34)).
   - `huynh_de:pha_quan`: `SL` → `BD1` (`J2:567` already confirmed by `NAJ W1 v2_f0004 R1`).
3. **Bounded `NS` Silences Confirmed Pre-Digital:** `phuc_duc:thien_luong` (`v2_f0025` solo absent; 3 co-host clauses only in `J2:791,792,796`), `tat_ach:thien_luong` (`v2_f0013` solo absent; Wikisource `卷一 問天梁` remains [locator-only](../../../../docs/engineering/release-preparation/thien-luong-tat-ach-j1/README.md)), and `tai_bach:that_sat` (`v2_f0011` solo absent; `v2_f0010 L` fixes `如耗劫` → `加耗劫天空`).

---

## 4. Pending Domain-Contract Packages (`D-2`, `D-5`, `D-7`/`T01`, `D-1`/`D-3`, `MDC-SUP*`, `D-4`)

### 4.1 `D-2` Formations, Tie-Breaks & External Engine Caveats

- **Minimal `D-2` Package Ready ([D2.decision-record.md](../../../../docs/planning/adoption/pending/D2/D2.decision-record.md), [D2_INTERPRETATION_AUTHORITY_PACKAGE_DRAFT.md](../../../../docs/engineering/p3-formation-catalog/D2_INTERPRETATION_AUTHORITY_PACKAGE_DRAFT.md)):** Adopting `MDC-D2/1#D2-STRUCT` (`D2P-1,4,10`), `MDC-D2/1#D2-DIGEST` (`D2P-2` sorted-key `definitionDigestV1`), and `MDC-D2/1#D2-UNIT` unlocks **1** immediate clean unit (`FD-P3-28`, *Phiếm Thủy Đào Hoa*, [FD-P3-28.interpretation-candidate.withheld.json](../../../../docs/planning/adoption/pending/D2/FD-P3-28.interpretation-candidate.withheld.json)) for fresh `default`-tier editorial review via `carbon-high-editorial`.
- **Wave-3 Predicate Gap Across the `26` Unencoded P1 Formations:** `11` have entries in `PREDICATE_SPECIFICATIONS.json` (`combo_10, 13, 15, 16, 17, 23, 35, 50, 30, 37, 62`); **`15` lack predicate specs** (`combo_04, 14, 21, 45, 46, 51, 52, 02, 22, 31, 42, 44, 47, 53, 56` — note `stream-f.json` metadata wrote `14` alongside the `15`-ID list). Four entries require deprecation/withdrawal review (`combo_31` vs `半天折翅`, `combo_42` unattested same-palace, `combo_51` `MODERN_CONVENTION_ONLY`, `combo_52` misnamed `兩重天祿天馬`).
- **Four High-Conflict Formation Tie-Breaks & External Comparison Caveats (`Stream D` & `Stream E`):**
  - **`combo_54` (*Phủ Tướng Triều Viên*):** `B3` `combinations.json` (`Tài+Quan`) vs `Tân Biên 19.2.5` (`FD-P3-54` bright host `Mệnh/Quan` + partner aspecting) vs `W1 定貴局` (`Mệnh ∈ {Dần, Thân}` + `Phủ/Tướng` in `Tài/Quan`, `1.4%` hit rate) vs external `Renhuai123/ziwei-doushu` `patterns.ts` `detectFuXiangChaoYuan` (`24.3%` fallback leak whenever strict #19 fails).
  - **`combo_03` (*Cơ Nguyệt Đồng Lương*):** `W1 gusui_F` (`三合` AND `寅申`, `若無四星三考難成`) vs `B3` `modern-108s` (`Mệnh/Tài/Quan` without `Dần/Thân`; `FD-06` `CONV-HOI-HOP-ZONE`) vs external `patterns.ts` (`sanFangAllStars` including `Thiên Di` + non-classical `三星会`).
  - **`combo_05` (*Nhật Nguyệt Tịnh Minh*):** `W1 gusui_F` (`Mệnh Sửu`, `Nhật Tỵ`, `Âm Dậu` strictly) vs `Tân Biên 19.2.15` (`Mệnh/Quan` `Sửu` or `Mùi`, merging `明珠出海`) vs external `patterns-dinggui.ts #12` (`Mệnh 巳 or 酉`, flagged `MODERN_HEURISTIC_DO_NOT_ADOPT_AS_CLASSICAL`).
  - **`combo_41` (*Mã Đầu Đới Kiếm* / *Kình Dương Nhập Miếu*):** `B3 formulaV1` cleanly separates `Thìn/Tuất/Sửu/Mùi` (`notASynonymOf: Mã Đầu Đới Tiễn`) from `Mệnh Ngọ + Kình`, whereas external `patterns.ts` calls `Mệnh Ngọ + Kình` potentially `good` while `patterns-dinggui.ts #10` marks `马头带剑` `unreachable` (`wrong`).
- **29 `W1`-Attested Missing Formations (`Stream D`):** `28` `MISSING_FROM_B3_CLASSICAL` + `dingpin-07` (`君子在野`, where external code inverted `而吉臨陷地` → `而言臨陷地`) are staged in [structured-candidates.json](./structured-candidates.json) with committed `W1` anchors; `2` are astronomically unreachable (`0/144`: `dinggui-27 金輿扶駕`, `dingfu-04 蔭印拱身`), and `8` (`dingza-01..08` `定雜局`) require `D-7` temporal adoption.

### 4.2 `D-5` Vô Chính Diệu (`VCD`) Borrowing

- Under [D5_VO_CHINH_DIEU_CONTRACT.md](../../../../docs/planning/D5_VO_CHINH_DIEU_CONTRACT.md), **only `D5-S1` (`J2:602` Tử Tức `如本宮無星曜專看對宮...主有幾子`)** is recommended pending owner adoption (`R-MAIN`, `R-SECTION`, `R-LITERAL` unanimous `MATCH` -> `BORROWING_CONTEXT` only; `D5-S1b` child-count transfer, `D5-S2` Mệnh, and `D5-S3` other 11 palaces stay `WITHHELD`).
- Explicitly reject silent adoption of Trung Châu universal `借星安宮` (used in `iztro` / `Renhuai123` `algorithm.ts`) or VN `VCD Tam Không` / `V1` opposite-as-`chủ` until dedicated school contracts exist.

### 4.3 `D-7` / `P7-T01` Temporal Scope & Calendar Boundary Divergence (`leapDay15`, `1984 UTC+7/UTC+8`)

- **`Đại Hạn` Adjacent-Palace Conflict (`W1-K` vs. Mệnh-Start):** Both `W1-K (80R)` and `WS2:173–175` start `Đại Hạn` at the **adjacent palace** (`Phụ Mẫu` / `Huynh Đệ`, a 10-year shift relative to Mệnh-start in [tuviRules.mjs](../../../../backend/src/engine/tuviRules.mjs), `iztro`, Trung Châu, Bắc Phái, and `T1` Method 1) and omit explicit start-age = Cục. Keep `DV-1..5` split pending `W1 卷六` human re-read; advance only narrow `MDC-D7/1#D7-LN1` (`LUU_THAI_TUE` pointer-only, [D7.decision-record.md](../../../../docs/planning/adoption/pending/D7/D7.decision-record.md)) and `P7-T01` (`EMPHASIS_ONLY` contract per [OD_P7_T01_SCOPE_DECISION.md](../../../../docs/planning/OD_P7_T01_SCOPE_DECISION.md)).
- **`leapDay15` Divergence (`Stream C`):** Across the `26,328`-chart `v4.0-13d` audit (`1960`, `1984`, `1990`), B3 `day15` (`lunarDay >= 15`) and external/iztro `split` (`lunarDay > 15`) diverge on **`100%` (`72/72`)** of `day === 15` leap rows (`1960 6L-15`, `1984 10L-15`, `1990 5L-15`).
- **`1984 UTC+7 vs UTC+8` Calendar Divergence (`Stream C`):** `0` diffs in `1960` and `1990`, but **`69` days (`1,210` chart diffs)** in `1984`: Span 1 (`1984-05-30..1984-06-28`) and Span 2 (`1984-11-23..1984-12-31`, where `UTC+8` inserts `1984-10L` flagged `UNRESOLVED` in `astro-utc8-v1.json`, while `UTC+7` has no leap month 10). Keep explicit calendar/leap profile pins mandatory before any temporal or natal `D-7` boundary expansion.

### 4.4 Remaining `D-1`, `D-3`, `D-4`, `OD-REL-HD-01` & `MDC-SUP*` Gates

- **`D-1` / `D-3` Remaining Major-Star Cells:** `OPEN:TD-DN-GRADE-P2` (`7` cells touched, `4` sole blocker) and `MDC-D3/1#D3-HUA-AGREE` (`8` cells touched, `2` sole blocker; note `W1` `Canh = 陽武同相` `GYWTX` vs `WS2/T1/iztro` `陽武陰同` `GYWYT`).
- **Staged Supporting Contracts (`INERT`):** [MDC-SUPCTX/1](../../../../docs/planning/adoption/pending/MDC-SUPCTX/README.md), [MDC-SUPBR/1](../../../../docs/planning/adoption/pending/MDC-SUPBR/README.md), [MDC-SUPGRP/1](../../../../docs/planning/adoption/pending/MDC-SUPGRP/README.md), and [MDC-SUPSET/1](../../../../docs/planning/adoption/pending/MDC-SUPSET/README.md) remain `DRAFT_PENDING_LEAD_SELECTION` (gate `30` clean cohort units and `304` `BLOCKED_WITH_EVIDENCE` cells; note `P2-SETS` / `OD-REL-HD-01` for `J2:604` also blocks `tu_tuc:thai_duong`, `tu_tuc:thai_am`).
- **`D-4` Minimal Synthesis (`MDC-D4/1#D4-A`):** [D4.decision-record.md](../../../../docs/planning/adoption/pending/D4/D4.decision-record.md) formalizes `method: NONE` (`0/9` public sections) and `presentationOrder` metadata only (`J2:664`, `J2:601–603`).

---

## 5. Edition Provenance & Quarantine Rules (`Stream A` & `Stream D`)

1. **Toyo Bunko `VII-3-157` (`106001887`) Is `鈔本` (Manuscript), Not Verified Ming Woodblock:** Official Toyo Bunko Kanseki Database catalog confirms `新刊希夷陳先生紫微斗數全集` (`VII-3-157`, Maema Kyōsaku 1942) is a 1-volume undivided **manuscript copy (`鈔本`)** with `has_image: false` (parallel to NLK `1143448` Korean MS). **Never** cite `VII-3-157` as an authenticated Ming print or silently substitute Taipei `集文` / `竹林` reprints for it.
2. **`W2` (`iztro` / Wikisource) Post-1904 Recension Provenance:** Direct comparison across NLK (`1303038693` Shanghai Guangyi Shuju post-1904; `1143483` 1958 Taiwan Zhulin Shuju), Chen Chaoyin (2021, see [luo-attribution-scholarship-v1](../../../../docs/engineering/release-preparation/luo-attribution-scholarship-v1/README.md)), and NAJ `W1` (`子060-0001`, no Luo preface) proves `W2` is a post-1904 3-juan reorganized recension carrying the pseudonymous 1550 Luo Hongxian preface and copyist corruptions (`天姿`, `胥更`, `天同同`, `扶，持`). Keep `W1`, `W2`, and `T1` strictly separated — **zero silent witness substitution**.
3. **Quarantine Against `Renhuai123` Prose & Classics (`Stream D`):** `0/75` entries in `lib/classics/data/*` are verbatim Ming/Qing primary texts ([external-classics-screening-v1](../../../../docs/engineering/release-preparation/external-classics-screening-v1/README.md)); `lib/nihai/*`, `docs/tianji-ziwei/*` (`CC BY-NC-SA 4.0`), `heming-knowledge.ts`, `StarDetailPanel.tsx` Ni blocks, and `19` `MODERN_HEURISTIC_DO_NOT_ADOPT_AS_CLASSICAL` detectors are strictly quarantined from B3 editorial intake.
