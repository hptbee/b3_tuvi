# Phase 13 — Domain Gap Audit & Root-Cause Inventory

- **Audited Canonical Baseline (`origin/main`):** `78bac5bee56b6476227f459c8d6d2fec4cd2a65e` (PR [`#1195`](https://github.com/hptbee/b3_tuvi/pull/1195) MERGED, `2026-12-30`; Phase 11B PR [`#1192`](https://github.com/hptbee/b3_tuvi/pull/1192) MERGED at `402c9274`)
- **Canonical Release Artifact:** [`v3-release.v1.json`](../../backend/src/knowledge/v3Release/v3-release.v1.json) (LF SHA-256 `eabbe5bdcecc7a7ae395eb17a0ce0b9db79832a795e0d43a7acddf05102baed5`)
- **Canonical Editorial Ledger:** [`ai-release-ledger.json`](../knowledge/releases/v3-interpretation-units/ai-release-ledger.json) (LF SHA-256 `9570e81bdb2d8694fcef3777f0e22507052370b36058a2ed22c225dbf5a9c5b3`, `1,616` entries, `0` `req_*` fabrications)
- **Active Authority Posture:** `74` active keys (`2` `AUTHORITY_V1` on `57eee207` + `72` `AUTHORITY_V2` on `V3_DOMAIN_AUTHORITY_V2_BASE = a4d1dd919f99771bd0484d9f01517e79edc9de9e`, [`AUTHORITY_V2.scope-008.json`](adoption/v2/AUTHORITY_V2.scope-008.json))
- **Master Plan & Companion Docs:** [Master Plan (72 tasks)](PHASE_13_MASTER_IMPLEMENTATION_PLAN.md) · [Chart Coverage Matrix](PHASE_13_CHART_COVERAGE_MATRIX.md) · [Tết 2027 Priority Cohort](PHASE_13_TET_2027_PRIORITY_COHORT.md) · [Research & Decision Backlog](PHASE_13_RESEARCH_AND_DECISION_BACKLOG.md) · [Evaluation & Exit Criteria](PHASE_13_EVALUATION_AND_EXIT_CRITERIA.md)

---

## 1. Executive State Summary (`78bac5be`)

Phase 10–12 delivered `1,616` registered V3 interpretation units (`1,593` `RELEASED` & `RUNTIME_AUTHORIZED`, `23` `WITHHELD` with `0` `publicContent`, `1,587` live-servable `SERVED`), closed `15/15` Category-B Scope-006 formations (`29` released `P3:formation:*` units), closed `24/24` dual-major symmetry, and maintained `0` prose-hygiene offenders under `check-v3-prose-hygiene.mjs --strict`.

Despite this strong foundation, **six high-impact domain, engineering, and UX gaps** limit chart-level depth, real-chart coverage, formation visibility, and reader personalization on real server-cast charts:

| Gap ID | Domain / Subsystem | Verified Quantified Gap @ `78bac5be` | Root Cause | Primary Phase 13 Waves |
| :--- | :--- | :--- | :--- | :--- |
| **G13-01** | **Empty charts & `NOT_EVALUABLE` residual unknowns** | Phase 10H dev-10k: `407` empty charts, `39,037` `not_evaluable` (`27.88%`), `2,822` unresolved peers (`2,386` at Mệnh); post-Scope-008 dev-10k `CO1-OPPOSING-NONNET` impacts `6,449` placements, Mệnh Rule-E `CONTESTED` holds `1,295` placements, `tham_lang` `BR_CONTEST` holds `739` placements | Existing base `:1` clauses predate `MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET`; Mệnh Rule-E `CONTESTED` has no non-netting contract; `tham_lang` contested seats lack audited `BR-MV-PAIR` eligibility | **13A, 13B, 13C, 13D** |
| **G13-02** | **Major-star cell depth & `8` derived major cells** | `8` major cells remain `MAJOR_LEVEL_C_DERIVED` (`that_sat:tai_bach:1`, `thien_luong:phuc_duc:1`, `that_sat:dien_trach:1`, `tham_lang:tat_ach:1`, `thien_luong:tat_ach:1`, `thien_dong:quan_loc:1`, `thien_phu:thien_di:1`, `thien_phu:phu_the:1`); already-approved `P2:thien_phu:phu_the:2` is held `WITHHELD` by PR `#1188` F1 guard; Mệnh branch+stem pure-`J2` & non-Mệnh pure-`J2` clauses remain unauthored | `MDC-LEVELC-MAJOR/1` has no `derived_fallback` mechanism (unlike supporting `MDC-LEVELC/2`); Mệnh branch+stem clauses and remaining pure-`J2` clauses across 12 palaces need governed cohorts | **13B, 13E, 13J** |
| **G13-03** | **Supporting-star explicit depth beyond pure-`J2`** | `SUP_EXP=230` (pure-`J2` exhausted in Phase 12C); `J1` `iztro` Q&A (`qa-assistants-excerpt.txt`) & *Phát Vi Luận* (`juan1-fawei-excerpt.txt`) sit unused locally (`~10–18` units); `P2:van_khuc:tai_bach:3..4` honestly rejected on `家忌` | `MDC-CT13-06-J1/1` remains inert; non-delegable external holds (`OD-SRC-TB-01`, `GATE-PLATE-NAJ-03`, `OD-RIGHTS-WIKISOURCE-02`, `OD-SUP-KV-01`) bound other sources | **13B, 13F** |
| **G13-04** | **Category-C formations (`13` units) & `19` invisible formations in synthesis** | `FORMATION=29` released (`15/15` Cat-B done), while `13` Cat-C Scope-006 formations remain blocked (`tai_loc_giap_ma:1`, `combo_01`, `combo_03`, `combo_19`, `combo_27`, `combo_05`, `combo_11`, `combo_15`, `combo_38`, `combo_25`, `dinggui-01`, `dinggui-25`, `dingfu-02`); **CRITICAL BUG:** [`releasedSynthesisSections.js:433-489`](../../backend/src/interpretation/releasedSynthesisSections.js#L433-L489) hardcodes only `11` entries in `CANONICAL_P3_FORMATION_BINDINGS` (`10` released + `1` withheld), making **`19/29` released formations completely invisible** to whole-chart structural synthesis! | Cat-C requires `MDC-SCOPE009-FORM/1` + `NEON-P5C-01..05` AST/caveat wiring; `releasedSynthesisSections.js` binding table was never updated after Wave 11–12 formation releases | **13B, 13G, 13H** |
| **G13-05** | **`LEVEL_C` repetition (`3,132` High-Dice pairs)** | `847` `LEVEL_C` cards still have **`3,132` cross-palace pairs with bigram `Dice >= 0.80`** (`check-v3-prose-hygiene.mjs --strict`), concentrated in `66`-pair (12×11/2) unupgraded star families | Phases 9–12 upgraded `14` families (`REVISIONS-81..85`); top `25` remaining `66`-pair families (`300` cards) account for `1,650` high-Dice pairs | **13I** |
| **G13-06** | **Reader-facing UX friction, `SUP_EXP` click latency & measurement drift** | (a) `v3ChartReadings.js` (`/v3/chart`) averages `~31 KiB` (well below `256 KiB` cap) yet omits `SUP_EXP` prose, forcing extra client round-trips; (b) duplicate `<select>` palace dropdowns appear across `TuViChart.jsx:198` & `ChartReadings.jsx:415` plus overlapping `<ChartReadings>` / `<ElevenLayerReadingHub>` UX; (c) Layer 2 (`Mệnh–Thân`) & Layer 5 (`Tam Phương / Nhị Hợp / Giáp Cung`) lack clickable jump navigation & evidence status badges; (d) `1,728`-chart grid reported `1,683` (Phase 11) vs `1,681` (Phase 12) due to gender/grid parameterization drift | Incremental feature growth without unified reading-hub consolidation or canonical pinned multi-cohort runner | **13A, 13H, 13K, 13L** |

---

## 2. Quantified Residual Unknowns & High-ROI Unlocking Levers (`G13-01`)

Verified from [`phase10c-168-cell-post-scope008.v1.json`](../engineering/release-preparation/phase10c-predicate-operand-hardening/phase10c-168-cell-post-scope008.v1.json) and [`PHASE10H_FINAL_EVALUATION_REPORT.md`](../engineering/release-preparation/phase10h-final-evaluation/PHASE10H_FINAL_EVALUATION_REPORT.md):

1. **`MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET` Under-Utilization (`6,449` dev-10k placements):**
   - Adopted in Phase 10B (`AUTHORITY_V2.scope-008.json`), active on `origin/main` today with **`0` new authority needed**.
   - Hundreds of legacy `:1` base clauses still fold opposing supporting-star exclusion arms into `exclusion`, forcing `FORMATION_UNDEFINED` / `not_evaluable` across `6,449` dev-10k placements instead of clean-slate `:N` + atomic retirement cohorts emitting non-netted coexisting readings (`scoring: 'NONE'`, `netting: false`, `winner: null`).
2. **Mệnh Rule-E `CONTESTED` Lock (`1,295` Mệnh placements; `2,386` Mệnh unresolved peers):**
   - `P2M3:pha_quan:menh:25..28` (`4` released units) and `M3:menh:that_sat:02` (`1` released unit, `0` served charts) remain held as `CONTESTED` / `not_evaluable` under Mệnh Rule-E (`1,295` Mệnh placements in dev-10k, including `170` peer collisions on `that_sat:19` vs `that_sat:02`).
   - Targeted by bounded Scope-009 contract `MDC-MENH-RULE-E-NONNET/1` (Wave 13B -> Wave 13C), preserving both competing readings side-by-side (`winner: null`, `netting: false`).
3. **`tham_lang` `BR_CONTEST` Audit (`739` dev-10k placements):**
   - Across `tai_bach` (`287`), `huynh_de` (`162`), `dien_trach` (`17` peer + unknowns), and sibling palaces, `tham_lang` encounters `CROSS_LINE_GRADE_CONTEST` (`{廟, 旺}` at `Tuất`/`Thìn` etc.) totaling `739` dev-10k placements.
   - Where the classical `J2` verse specifies `廟旺` (`['M', 'V']`), `MDC-BR-COMPLETE/1#BR-MV-PAIR` (already active in `AUTHORITY_V2`!) resolves agreed `['M', 'V']` seats deterministically without relaxing single-letter `['M']` disputes or `Q-BR-01a` `閑` seats.
4. **Legitimate Non-Delegable Holds Preserved Fail-Closed (Never Weakened):**
   - `DN_BOUNDARY_OPEN` (`10` intermediate Thái Dương hours), `Q-BR-01a` (`閑` idle seats), `B3-ADJ-v1-016` (rejected opposite-palace rule), `OD-SUPBR-EXT-01` (`van_xuong`/`hoa_tinh`/`linh_tinh`/`huu_bat` brightness), `MDC-D3/1#L-10` (`4` disputed natal Tứ Hóa slots across `Canh`/`Tân`/`Nhâm`), `D-04` `Thiên Không` undefined formation, and Mệnh `D8A-SOLO` isolation.

---

## 3. Critical Synthesis & Formation Visibility Audit (`G13-04`)

Inspection of [`backend/src/interpretation/releasedSynthesisSections.js`](../../backend/src/interpretation/releasedSynthesisSections.js#L433-L489) confirms a silent production visibility defect:

- `v3-release.v1.json` currently contains **`29` `RELEASED` `P3:formation:*` V3 units** (plus `1` `WITHHELD`: `P3:formation:tai_loc_giap_ma:1`).
- `CANONICAL_P3_FORMATION_BINDINGS` at `releasedSynthesisSections.js:439-451` hardcodes ONLY **`11` legacy entries** (`10` pre-Wave-12 released + `1` withheld `tai_loc_giap_ma:1`).
- Consequently, **all `19` formations released in Waves 12, 9D, 10F, and 12C are silently dropped** by `getReleasedP3FormationCatalog()` and `matchTrustedReleasedFormation()`:
  1. `P3:formation:luong_trung_hoa_cai:1`
  2. `P3:formation:de_ngo_hung_do:1`
  3. `P3:formation:nhat_nguyet_tat_ach:1`
  4. `P3:formation:khoi_viet_giap_menh:1`
  5. `P3:formation:hoa_linh_giap_menh:1`
  6. `P3:formation:quyen_loc_sinh_phung:1`
  7. `P3:formation:sinh_bat_phung_thoi:1`
  8. `P3:formation:tai_du_tu_cuu:1`
  9. `P3:formation:nhat_sinh_co_ban:1`
  10. `P3:formation:khong_kiep_giap_menh:1`
  11. `P3:formation:loc_ma_boi_an:1`
  12. `P3:formation:ta_huu_dong_cung:1`
  13. `P3:formation:am_loc:1`
  14. `P3:formation:minh_chau_xuat_hai:1`
  15. `P3:formation:nguyet_lang_thien_mon:1`
  16. `P3:formation:nhat_nguyet_tat_ach_menh:1`
  17. `P3:formation:minh_chau_xuat_hai_quan_loc:1`
  18. `P3:formation:nguyet_lang_thien_mon_quan_loc:1`
  19. `P3:formation:kinh_da_giap_menh:1`
- **Phase 13 Fix (`P13H-01`):** Replace the stale 11-entry hardcoded map with canonical catalog-driven binding covering all `29` currently released `P3:formation:*` units (and automatically extensible to all `42` post-Wave-13G Category-C formations) while failing closed on `WITHHELD` units and verifying `contentDigest` + `sourceAttribution` integrity.

---

## 4. Complete Census of `23` `WITHHELD` + `6` Released-But-Unservable Units (`G13-02` / Wave 13J)

Every single non-serving unit on `78bac5be` is explicitly accounted for in [Research & Decision Backlog §5](PHASE_13_RESEARCH_AND_DECISION_BACKLOG.md#5-complete-disposition-inventory-23-withheld--6-released-but-unservable-units-wave-13j):

- **`23` `WITHHELD` units (`0` `publicContent`):**
  - `5` permanently superseded/rejected `OD-PP-1` records (`P2M3:pha_quan:menh:{04a,05,07,12,14}`) -> `PERMANENT_WITHHELD_PRESERVED`.
  - `2` permanently superseded pre-Phase-10 records (`P2:cu_mon:tu_tuc:1`, `P2:loc_ton:dien_trach:1`) -> `PERMANENT_WITHHELD_PRESERVED`.
  - `8` Phase 10/11B/11C editorial rejections already superseded by clean Phase 11B/12B/12C successors (`P2:cu_mon:tat_ach:2`, `P2:cu_mon:quan_loc:5`, `P2:thien_phu:phuc_duc:3`, `P2:thai_duong:phuc_duc:6`, `P2:cu_mon:phuc_duc:4`, `P2:thien_co:phuc_duc:4`, `P2:loc_ton:tu_tuc:2`, `P2:linh_tinh:phuc_duc:3`) -> `PERMANENT_WITHHELD_SUPERSEDED` (subtotal `15` permanently superseded/rejected).
  - `1` `MDC-LEVELC-MAJOR/2`-gated already-approved unit (`P2:thien_phu:phu_the:2`) -> **unlockable in Wave 13E (`P13E-01`)** after `MDC-LEVELC-MAJOR/2`.
  - `1` Category-C formation (`P3:formation:tai_loc_giap_ma:1`, `dingfu-03`) -> **unlockable in Wave 13G (`P13G-02`)** after `MDC-SCOPE009-FORM/1` + `NEON-P5C-05`.
  - `4` Phase 11B major rejections without successors yet (`P2:liem_trinh:tai_bach:4`, `P2:liem_trinh:tai_bach:6`, `P2:thien_co:quan_loc:5`, `P2:thai_duong:phu_the:3`) -> **audited & clean-successor assessed in Wave 13J (`P13J-02`)**.
  - `2` Phase 12C supporting rejections (`P2:van_khuc:tai_bach:3`, `P2:van_khuc:tai_bach:4`, `VH-B2-04` `家忌` scribal hold) -> **conservative fail-closed successor assessment (`:5..:6`) in Wave 13F (`P13F-03`)**.
- **`6` `RELEASED`-but-unservable units (`1,593 - 1,587 = 6`):**
  - `4` Mệnh Rule-E `CONTESTED` units (`P2M3:pha_quan:menh:25..28`) -> **unlockable in Wave 13C (`P13C-04`)** post-`MDC-MENH-RULE-E-NONNET/1`.
  - `2` allowlisted dead major units (`M3:menh:that_sat:02` [Rule-E `CONTESTED` drag from `that_sat:03a`] & `M3:menh:thai_duong:02a` [`DN_BOUNDARY_OPEN` / `Q-BR-01a` overlap]) -> **audited in Wave 13C/13J (`P13C-04`, `P13J-01`)**; `thai_duong:02a` stays honestly documented if `DN_BOUNDARY_OPEN` keeps it closed.

---

## 5. `LEVEL_C` Repetition & Personalization Audit (`G13-05` / Wave 13I)

Live `check-v3-prose-hygiene.mjs --strict` confirms `LEVEL_C=847` cards produce **`3,132` cross-palace pairs with bigram `Dice >= 0.80`** (down from `4,538` pre-Phase 9 -> `4,076` Phase 9 -> `3,462` Phase 11 -> `3,132` Phase 12A).

Each unupgraded 12-palace supporting star family contributes $\binom{12}{2} = 66$ high-Dice pairs. Five clean 60-card cohorts (`REVISIONS-86..90`, `300` clean-room cards across `25` top `66`-pair families) reduce `HIGH-DICE PAIRS` by **`25 × 66 = -1,650`** (`3,132 -> 1,482`, beating the **`< 1,500` stretch threshold**) while preserving `<= 599` served words, `0` raw Hán, `0` *Tân Biên* violations (`OD-SRC-TB-01`), and `100%` independent `gemini-4-carbon-high` editorial review. Optional Batch 6 (`REVISIONS-91`, next `5` `66`-pair families = `60` cards) yields an additional `-330` (`1,482 -> 1,152`) if schedule capacity permits.

---

## 6. Reader-Facing Product & Architectural Gaps (`G13-06` / Waves 13H & 13K)

1. **`SUP_EXP` Delivery Latency vs `256 KiB` Cap:** [`v3ChartReadings.js:131`](../../backend/src/knowledge/v3Release/v3ChartReadings.js#L131) enforces a `256 KiB` hard ceiling while current real-chart `/v3/chart` responses average `~31 KiB` (`7.42–50.76 KiB` measured across `1,728` charts). Surfacing `SUP_EXP` readings directly in `v3ChartReadings.js` (or bounded pre-hydrated Layer 4/11 projection with fail-closed byte-budget fallback) eliminates extra click-to-fetch round-trips for explicit supporting readings without ever embedding `847` `LEVEL_C` cards.
2. **Cross-Palace Synthesis Depth (`P13H-02..05`):** Wire `NHAT_LUC_1_6` (Nhị Hợp 1–6) and `KHI_SO_VI_1_9` (Khí Số Vị 1–9) structural geometry alongside all `6` core cross-palace reader journeys (`Mệnh–Thân`, `Mệnh–Tài–Quan–Di`, `Phu Thê–Phúc Đức`, `Tài Bạch–Điền Trạch`, `Quan Lộc–Thiên Di`, `Tử Tức–Phúc Đức`), align `/api/v3/structural-synthesis` backend/frontend parity, and harden deduplication, contradiction display, and deterministic ordering (`scoring: 'NONE'`, `netting: false`, `winner: null`).
3. **UI Control Consolidation & Accessibility (`P13K-02..04`):** Deduplicate overlapping `<ChartReadings>` / `<ElevenLayerReadingHub>` views and duplicate palace `<select>` controls (`TuViChart.jsx:198` & `ChartReadings.jsx:415`), add clickable palace-jump navigation & epistemic status badges on Layer 2 (`Mệnh–Thân`) and Layer 5 (`Tam Phương / Nhị Hợp / Giáp Cung`), and prove `0` public/private leaks and `0` `axe-core` violations.
