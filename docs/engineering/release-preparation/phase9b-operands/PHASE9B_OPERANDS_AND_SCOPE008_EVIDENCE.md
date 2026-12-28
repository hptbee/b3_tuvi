# Phase 9B Operands & `AUTHORITY_V2.scope-008` Evidence Memo

- **Scope:** Phase 9B (`P9B-01`–`P9B-04`) + Phase 9E (`P9E-01`–`P9E-03`) zero-new-authority backend improvements and honest `AUTHORITY_V2.scope-008` evidence boundary under [Phase 9 — Knowledge expansion and interpretation depth](../../../planning/PHASE_9_KNOWLEDGE_DEPTH.md).
- **Branch / Base:** `anti1/p9b-operands-and-lifecycle` atop `6d97e1de` (`main`).
- **Governance Locks:** Zero authority/pin edits (`V3_DOMAIN_AUTHORITY_BASE`, `V3_DOMAIN_AUTHORITY_V2_BASE`, `adoptionPins*.json`, `AUTHORITY_V2*.json` unchanged), zero release/ledger edits (`v3-release.v1.json`, `ai-release-ledger.json`, `v3Content.js`, `v3Inputs.js` unchanged), zero `frontend/` edits, `scoring: NONE`, `netting: false`, `winner: null`, `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED`.

## 1. Verified `P9B-01`–`P9B-04` Operand Findings

### `P9B-01` — Brightness & Branch Grades by Star, Palace, and School

- **48 major P2 units carrying supporting-star exclusion `brightness` leaves:** Scanning all pinned major-star P2 packets (`palace-registry-pins.v1.json`: `32`, `palace-successor-pins.v1.json`: `1`, `tai-bach-registry-pins.v1.json`: `14`, `p2-registry-pins.v1.json`: `1`; total `48` units: `39` `READY`, `9` `READY_PENDING_DECISION`) confirms supporting-star exclusion brightness leaves across `kinh_duong`, `da_la`, `van_khuc` (already authorized under active `MDC-SUPBR/1#SUP-BR`) and `van_xuong`, `hoa_tinh`, `linh_tinh`, `huu_bat` (unapproved under `MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01`).
- **Engine bottleneck removed (zero new authority):** `p2PendingOutcome` in `backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js` previously hard-refused `P2_DECISION_CONFLICT:MDC-P2BR/1#P2-BR+MDC-SUPBR/1#SUP-BR` even when a unit's brightness leaves cleanly partitioned disjoint star classes (`14` major stars vs `SUPBR_CONTRACT_STARS`).
- **Boundaries preserved:** `BR-MV-PAIR` (`["M","V"]` ordered pair only), `BR-CONTEST` (`CROSS_LINE_GRADE_CONTEST`), `UNKNOWN_CELL`, `OVERLAY_PENDING_QBR01A` (`Q-BR-01a`), `DN_BOUNDARY_OPEN` (non-Tý/Ngọ hours for Thái Dương), and non-`SUPBR` supporting stars (`van_xuong`, `hoa_tinh`, `linh_tinh`, `huu_bat` -> `BRIGHTNESS_UNAPPROVED`) stay strictly fail-closed with zero cross-school fallback.

### `P9B-02` — Solo, Co-Host, Flank, Opposition, Tam Phương Tứ Chính & `2/24` Asymmetric Major Pairs

- Across all `24` feasible dual-major pairs ([Phase 8B Star × Palace Report](../phase8b-star-palace-depth/PHASE8B_STAR_PALACE_REPORT.md)), `22/24` are symmetric and `0/24` are unreleased; the remaining `2/24` asymmetric pair dispositions are:
  1. **`thai_duong + thien_luong`:** Asymmetric because `J2` records distinct palace-specific clauses under the two host chapters rather than mirrored text across every shared palace; symmetry is never manufactured without independent chapter prose.
  2. **`that_sat + tu_vi`:** Asymmetric because `M3:menh:that_sat:02` (`DEAD_MAJOR_UNIT_ALLOWLIST`) and opposing chapter verses create non-mirrored coverage vs `tu_vi` chapters; reciprocal selection remains governed by per-host verified clauses.

### `P9B-03` — Natal vs Viewing-Time Tứ Hóa and Tuần/Triệt Operands

- **Time-base isolation:** `createD3Hook` (`backend/src/knowledge/semantics/domainContracts/d3TuHoa.js`) strictly enforces `layer === 'NATAL'`; any non-natal layer (`DECADAL`, `ANNUAL`, etc.) evaluates `UNRESOLVED` with `TU_HOA_DECADAL_OUT_OF_SCOPE` before touching any natal star/carrier lookup, preventing natal/viewing-time mixing or silent school-table switching.
- **Tuần/Triệt marker completeness:** `S6-SP01-KONG` (`d2FormationAuthority.js` & `scope006FormationReadiness.js`) strictly requires `markersKnown === true`; charts lacking explicit Tuần/Triệt marker flags fail closed `UNRESOLVED` (`MARKERS_KNOWN_FALSE`).

### `P9B-04` — `3,005` Released Selections with Unresolved Peers Decomposition

From [phase8e-final-eval.v1.json](../phase8e-temporal-closure/phase8e-final-eval.v1.json) (`140,000` attempted major-star placements across `10,000` charts: `20,457` clean, `3,005` `released_with_undetermined_peers`, `61,505` `no_applicable`, `55,033` `not_evaluable`, `0` errors), the exact per-palace decomposition of the `3,005` `released_with_undetermined_peers` placements is:

| Palace | `released_with_undetermined_peers` | Share of `3,005` | Primary Observed Cause |
| --- | ---: | ---: | --- |
| `menh` | **1,967** | 65.46% | Co-hosted `SCOPE-1` / `EX-1` / `B3-ADJ-v1-016` / Rule-E `CONTESTED` peers (`P2M3:pha_quan:menh:25..28`, `that_sat:02`) beside a valid served peer |
| `tai_bach` | **448** | 14.91% | Unlifted `SCOPE-1` / `EX-1` / `Q-BR-01a` / `DN_BOUNDARY_OPEN` peer alongside released co-host/derived unit |
| `tat_ach` | **307** | 10.22% | Unlifted `SCOPE-1` / `EX-1` / `CO-1` peer alongside released unit |
| `dien_trach` | **89** | 2.96% | Unresolved same-cell peer (`tham_lang:dien_trach:1` etc.) alongside released co-host `:2` |
| `quan_loc` | **84** | 2.80% | Unresolved `CO-1` / `EX-1` peer alongside released Quan Lộc unit |
| `phu_the` | **52** | 1.73% | Unresolved same-cell peer alongside released Phu Thê co-host unit |
| `no_boc` | **36** | 1.20% | Unresolved `DN_BOUNDARY_OPEN` / `EX-1` peer alongside released Nô Bộc unit |
| `phuc_duc` | **15** | 0.50% | Unresolved same-cell peer (`thai_duong:phuc_duc:1`) alongside released co-host `:3` |
| `tu_tuc` | **7** | 0.23% | Unresolved same-cell peer alongside released Tử Tức unit |
| `phu_mau` | **0** | 0.00% | — |
| `thien_di` | **0** | 0.00% | — |
| `huynh_de` | **0** | 0.00% | — |
| **Total** | **3,005** | **100.00%** | Valid served peers preserved; unsupported alternatives stay truthfully marked `undetermined: true` |

## 2. Implemented Zero-New-Authority Backend Fixes

1. **`P9B-01` Disjoint Star-Class Brightness Co-Dispatch:**
   - `backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js`: added `createDisjointBrightnessHook({ d1Hook, supBrHook })` dispatching `14` major stars -> `d1Hook` (`MDC-P2BR/1`), `SUPBR_CONTRACT_STARS` (`van_khuc`, `kinh_duong`, `da_la`) -> `supBrHook` (`MDC-SUPBR/1`), and all other supporting stars (`van_xuong`, `hoa_tinh`, `linh_tinh`, `huu_bat`) -> `undefined` (fail-closed `BRIGHTNESS_UNAPPROVED`). `p2PendingOutcome` permits `[DK.P2_BR, DK.SUP_BR]` strictly when `majorBrLeaves.length > 0 && supBrLeaves.length > 0`, while preserving `P2_DECISION_CONFLICT:MDC-P2BR/1#P2-BR+MDC-SUPBR/1#SUP-BR` for non-disjoint combinations.
   - `backend/src/knowledge/semantics/domainContracts/contracts.js`: exported additive `P2_CO_DISPATCH_REACHABLE_DECISION_KEYS` (`[...P2_REACHABLE_DECISION_KEYS, DK.SUP_BR].sort()`) while keeping frozen `P2_REACHABLE_DECISION_KEYS` untouched so existing wave-5 pins and isolation invariants remain intact.
2. **`P9E-01` / `P9E-02` `Q-19.5` Non-Gating Qualifier Fix:**
   - `backend/src/knowledge/semantics/formationsV3/scope006FormationReadiness.js`: narrowed `applyCandidateSimulatedGates` with `NON_GATING_Q195_CATEGORY_B_IDS` (`FD-P3-06` `combo_06` Minh Châu Xuất Hải, `FD-04` `combo_09` Nguyệt Lãng Thiên Môn) so `Q-19.5` `DIMINISHES` qualifiers do not block structural establishment when `simGates.d2p7NonGatingPreface === true` (matching [DECISION_CONTRACT_SCOPE006_FORM_V2.md](../../../planning/adoption/contracts-2026-12-16/DECISION_CONTRACT_SCOPE006_FORM_V2.md) `S3`). Breaking qualifiers, undefined-set exclusions, `d2p7NonGatingPreface: false`, and all Category-C / Wave-4 formations (`FD-V38B`, `FD-V05A`, `FD-V11A`, `FD-P3-54`, `FD-05`) remain strictly fail-closed with `QUALIFIER_UNRESOLVED`.
3. **`P9E-02` / `P9E-03` Authority-Gated Dynamic Lifecycle & Safe Public 4-Axis Projection:**
   - `backend/src/knowledge/v3Release/v3Execution.js`: `runFormation` now forwards capability-verified Scope-006/Scope-007 authority flags (`d3TuHoaActive`, `d3AllTuHoaUnanimousActive`, `d1BrightnessActive`, `sp01MarkerActive`, `ext01ThanActive`, `ext07DirectionActive`) into `evaluateDynamicFormationLifecycle` when `includeDynamicLifecycle === true`, resolving live `FORMATION_TRANSFORMED_BIEN_CACH` on `W3-W1-COMBO_57` (`combo_57`) and `W3-GATED-02-COMBO_44` (`combo_44`) under active `S6-D3-NATAL` + `MDC-D3/1#L-10` while keeping disputed-stem `W3-DISP-21-PATTERNS_27` (`patterns-27`) and unapproved operands fail-closed.
   - `backend/src/knowledge/v3Release/v3Runtime.js`: `evalFormationRecord` invokes `evalRecord(..., true)` (`includeDynamicLifecycle: true`) and projects the result exclusively through exported `projectPublicFormationLifecycle(staticLifecycle, dynamicLifecycle)` against the strict 4-axis public DTO allowlist (`thanhCach ∈ {SOURCE_BACKED, UNRESOLVED}`, `phaCach ∈ {UNRESOLVED, QUALIFIER_HELD, DISPUTED_HELD}`, `bienCach === UNRESOLVED`, `cuuGiai ∈ {UNRESOLVED, GATED_HELD}` matching `frontend/src/tuvi/v3PublicInterpretations.js` and `SC05_FOUR_AXIS_LIFECYCLE_ENUMS`). Raw `dynamicLifecycle`, AST/predicate/rule IDs, and tampered governance locks are never leaked; `bienCach` remains clamped to `UNRESOLVED` on the public wire until a coordinated frontend + backend schema PR widens `validLifecycle`.
4. **Verification Suite:** `backend/test/phase9bOperandsAndDynamicLifecycle.test.mjs` registered in `backend/scripts/runTests.mjs` and documented once in [TEST_FIXTURES.md](../../TEST_FIXTURES.md).

## 3. Honest Owner-Gated `AUTHORITY_V2.scope-008` Boundary

No new domain authority is created or activated by this PR. Advancing beyond the zero-new-authority fixes above requires a real, reviewable Owner GitHub comment/review permalink matching `OWNER_INSTRUCTION_URL` in `backend/src/knowledge/semantics/domainContracts/authorityV2.js` (`^https://github\.com/hptbee/b3_tuvi/(?:(?:pull|issues)/[1-9]\d{0,9}#issuecomment-[1-9]\d{0,19}|pull/[1-9]\d{0,9}#pullrequestreview-[1-9]\d{0,19})$`) plus a dedicated two-PR adoption/base-move sequence for `AUTHORITY_V2.scope-008`:

| Candidate Domain Ruling | Estimated 10k-Corpus Volume / Scope | Why Owner-Gated (`scope-008` Prerequisite) |
| --- | --- | --- |
| Non-Mệnh `SCOPE-1` (solo-host agreement beyond Mệnh) | `~20,773` placements | `MDC-D8A/1#D8A-SOLO` is strictly Mệnh-scoped; non-Mệnh solo-host lifting requires explicit Owner contract scope |
| `EX-1` exclusion-tail convention generalization | `~8,886` placements | `EX-1` tail exclusions alter negative/undetermined boundaries across multiple non-Mệnh palace chapters |
| `B3-ADJ-v1-016` convention ruling | `~2,983` placements | Unadopted local/project convention currently held fail-closed under `CONVENTION-NOT-ADOPTED/1` |
| `CO-1` co-host non-netting disclosure beyond `P2:liem_trinh:quan_loc:1` | Multi-palace co-host cells | `QUAN_LOC_R2_REACHABLE_DECISION_KEYS` scopes `CO1-REPORT-BOTH` strictly to `P2:liem_trinh:quan_loc:1` |
| `Q-BR-01a` (`OVERLAY_PENDING_QBR01A` strict `閑` overlay rule) | Idle-seat major brightness leaves | `OD-D1D6-P2-01a` holds every `閑` overlay seat fail-closed pending explicit Owner grade ruling |
| `DN_BOUNDARY_OPEN` (non-Tý/Ngọ hour day/night boundary for Thái Dương) | Non-Tý/Ngọ Thái Dương brightness cells | `DN-AGREE/1` authorizes only `子` (NIGHT) and `午` (DAY); all 10 intermediate hours remain open |
| `MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01` (`van_xuong`, `hoa_tinh`, `linh_tinh`, `huu_bat` brightness) | Supporting-star exclusion brightness leaves outside `SUPBR_CONTRACT_STARS` | Currently `UNAPPROVED` (`BRIGHTNESS_UNAPPROVED`); requires source-bound supporting brightness tables and Owner adoption |

### Non-Delegable External Holds Preserved Unchanged

- `GATE-PLATE-NAJ-03` (`expertVerified: false`), `OD-RIGHTS-WIKISOURCE-02` (`rights: UNRESOLVED`), `GATE-HIST-AUTH-04` (`sourceAuthentication: UNRESOLVED`), `OD-SRC-TB-01` (zero Tân Biên prose reuse), J1 Thiên Lương missing local corpus, `M0`/`M1` DEFERRED, Docker/deployment DEFERRED, `P6E-T001` (`MODERN_HEURISTIC_DO_NOT_ADOPT` quarantine), and `P3:formation:tai_loc_giap_ma:1` (`WITHHELD` / `AI_NO_DECISION`).
