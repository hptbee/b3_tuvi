# `OD-D7-PUBLIC-TEMPORAL-01` & `OD-D4-D5-D7-PUBLIC-SURFACE-01` — Inert Decision Readiness Memo for `P6E-T007`

> **Status:** `INERT_DECISION_READINESS_MEMO` (`ownerAuthorized: false`, `releaseAuthorized: false`, `runtimeActivated: false`, `claimedReleasedDelta: 0`).
> Technical decision readiness memo for `P6E-T007` only. Grants **no** owner adoption, source authentication, rights clearance, editorial approval, route activation, or runtime publication authority.
> Preserves all `5` existing files under `docs/planning/adoption/pending/D7/` and all `8` immutable files under `docs/planning/adoption/contracts-2026-12-13/` **100% byte-untouched**.

---

## 1. Governance Posture & Delegated Ruling Reference

- **Memo Identifiers:** `OD-D7-PUBLIC-TEMPORAL-01` (public temporal surface boundary) and `OD-D4-D5-D7-PUBLIC-SURFACE-01` (unified reuse readiness across `MDC-D4-SUMMARY/1`, `MDC-D5-MENH-STRUCT/1`, and `MDC-D7-ASSESS/1`).
- **Campaign / Ruling Reference:** Target `P6E-T007` activation under the campaign delegation framework referenced as `OD-DEL-CARBON-PHASE6C-7B-01` (Decision #6 Option A, `F-01`, `F-07`) with `OWNER-DELEGATION-2026-12-26`.
  - **Truthfulness Notice:** Neither `OD-DEL-CARBON-PHASE6C-7B-01` nor an `OWNER-DELEGATION-2026-12-26` GitHub `#issuecomment-` permalink is committed in this worktree; no Owner approval, review result, or URL is fabricated here.
- **Required Activation Flow (`AUTHORITY_V2` Two-PR Rule):**
  1. **Adoption PR A:** Commit real Owner-delegated GitHub `#issuecomment-` relay permalink matching `OWNER_INSTRUCTION_URL` ([authorityV2.js](../../../../../backend/src/knowledge/semantics/domainContracts/authorityV2.js#L90)), add the next sequential `AUTHORITY_V2.scope-00X.json` extension, append exact LF SHA-256 record pins to [adoptionPins.v2.json](../../../../../backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json) (currently `24` entries), and mirror the scope extension in both `V2_SCOPE_EXTENSIONS` and `V3_V2_SCOPE_EXTENSIONS`.
  2. **Base-Move PR B:** Advance `V3_DOMAIN_AUTHORITY_V2_BASE` to Adoption PR A's merged commit and perform the reviewed consumer hold/pin updates cataloged in §5 below.
- **Byte-Untouched Baseline Preservation (Verified LF SHA-256 from Disk):**
  - Existing `docs/planning/adoption/pending/D7/` (`5` files untouched):
    - [AUTHORITY_V2.scope-d7.staged.json](./AUTHORITY_V2.scope-d7.staged.json) (`0cfd5dcc2206ef6aaf951b066d52aafeca13dde21a594d7d6ca0bdef00d3c6ec`)
    - [D7.adoption.v2.staged.json](./D7.adoption.v2.staged.json) (`7847a7f67dedbecd271aa55b8a9a474c28ffc313f96a4fef3f0ef68398fc7ea5`)
    - [D7.ai-delegated.draft.json](./D7.ai-delegated.draft.json) (`39d566e6189d6e077c7acd200674bced4fcec678bc6f10ce0f26a837fa9dde89`)
    - [D7.decision-record.md](./D7.decision-record.md) (`7f1d2009bf3b559d94a30fef495abc0a9822fe0dcadeaf6ae0759228ccfa7d49`)
    - [DECISION_MEMO.md](./DECISION_MEMO.md) (`fe70ee12e186b9446864a8c46101cae3ce1e5083e0e9b885e5a8d06654b17aec`)
  - Immutable `docs/planning/adoption/contracts-2026-12-13/` (`8` files untouched; `6` D4/D5/D7 contract docs & specs pinned in [contracts.js](../../../../../backend/src/knowledge/semantics/domainContracts/contracts.js#L280-L299) — `D4_SUMMARY_DECISION_SPEC` `:280`, `D5_MENH_STRUCT_DECISION_SPEC` `:287`, `D7_ASSESS_DECISION_SPEC` `:294` — plus `DECISION_CONTRACT_SCOPE006_DELEGATED.md` and `scope006-formation-decisions.v1.json` untouched).
- **Pre-Existing Active Prerequisites (`docs/planning/adoption/v2/`):**
  - [D5.ai-delegated.v2.json](../../v2/D5.ai-delegated.v2.json) (`9a844f5b54516371ea3192da8f8bd9102f12ee3cb33810610d918cae6354dadc`, `MDC-D5/1#D5-1A` `tu_tuc` only)
  - [D7.ai-delegated.v2.json](../../v2/D7.ai-delegated.v2.json) (`b3ec4302c15b1fc09ba433837fa700e4435cc415bb86b4893d6db1c5aa7d4f33`, `MDC-D7/1#D7-LN1` calculation only)
  - Upstream campaign proposal context: [OD-DEL-CARBON-PHASE5A-01.decision.md](../../OD-DEL-CARBON-PHASE5A-01.decision.md).

---

## 2. Exact Reuse Architecture (`SC-06`, Zero Duplicate Engines)

All three surfaces **reuse** existing pure backend runtime modules; their contract metadata (`contract(...)` entries) is registered separately in [contracts.js](../../../../../backend/src/knowledge/semantics/domainContracts/contracts.js#L440-L448) (`MDC-D4-SUMMARY` `:440`, `MDC-D5-MENH-STRUCT` `:443`, `MDC-D7-ASSESS` `:446`), which holds pure data only and contains no runtime engine exports. No parallel synthesis, VCD, or temporal calculation engine is introduced.

| Contract & Decision Key | Contract Doc LF SHA-256 | Spec ID & LF SHA-256 | Reused Engine Export & Location | Mandatory Hard Constraints |
| --- | --- | --- | --- | --- |
| `MDC-D4-SUMMARY/1` (`DK.D4_SUMMARY_V1`: `MDC-D4-SUMMARY/1#D4-SUMMARY-V1`) | [DECISION_CONTRACT_D4_SUMMARY.md](../../contracts-2026-12-13/DECISION_CONTRACT_D4_SUMMARY.md) — `2666390abc4002a0bfe3c5239db65788d2b6bdeb4ec8c5d7742a18c8cc482926` | `D4-SUMMARY-DFR/1` ([d4-summary-decisions.v1.json](../../contracts-2026-12-13/d4-summary-decisions.v1.json)) — `381f3e8085573b83c441acc7324ba2a2e59f591ba721b251d7202e4a4934333e` | `authorizePublicD4Summary` ([releasedSynthesisSections.js](../../../../../backend/src/interpretation/releasedSynthesisSections.js#L2014-L2070)) | Byte budget `<= 262,144` bytes (`256 KiB`); requires `D4-A + D4-ENTAILMENT-V1 + D4-SUMMARY-V1` in `DECISION_LANES.V2`; `method: 'NONE'`, `scoring: 'NONE'`, `netting: false`, `winner: null`, `freeFormProseAllowed: false`; requires independent `b3-release-policy/3` AI editorial review of fixed static templates (`SEVEN_THEME_STATIC_SUMMARY_TEMPLATES_VI` already wired at [releasedSynthesisSections.js](../../../../../backend/src/interpretation/releasedSynthesisSections.js#L3381) and [L3932-L3936](../../../../../backend/src/interpretation/releasedSynthesisSections.js#L3932-L3936); `0` unreviewed count-interpolated `summaryLinesVi` sentences). |
| `MDC-D5-MENH-STRUCT/1` (`DK.D5_MENH_STRUCT_V1`: `MDC-D5-MENH-STRUCT/1#D5-MENH-STRUCT-V1`) | [DECISION_CONTRACT_D5_MENH_STRUCT.md](../../contracts-2026-12-13/DECISION_CONTRACT_D5_MENH_STRUCT.md) — `95303f471083043eda47a58be1f909231329c6888b5ad79caf88c4e95e6ea11f` | `D5-MENH-STRUCT-DFR/1` ([d5-menh-struct-decisions.v1.json](../../contracts-2026-12-13/d5-menh-struct-decisions.v1.json)) — `94d810696ab10a46fc9688877d4b449911fa5802ce3103f14aee13591e222e63` | `evaluateD5MenhStructuralGeometry` ([d5VoChinhDieu.js](../../../../../backend/src/knowledge/semantics/domainContracts/d5VoChinhDieu.js#L593-L654)), schema `b3.d5-menh-structural-geometry/1` (`:13`) | Geometry & 4-school dispute disclosure ONLY (`FOUR_SCHOOL_IDS` at `:179`: `b3_d5_contract`, `nam_phai_quanshu`, `vn_tam_hop`, `trung_chau`); `publication: 'WITHHELD'`, `borrowedStarsMutateOccupancy: false`, `oppositeStemBorrowed: false`, `brightnessAtEmptyBranch: 'NOT_EVALUATED'`, `proseAllowed: false`, `scoring: 'NONE'`, `netting: false`, `winner: null`, `borrowingStatus: 'WITHHELD_D5_S2'` (`D5-S2` borrowing `BLOCKED`). |
| `MDC-D7-ASSESS/1` (`DK.D7_ASSESS_V1`: `MDC-D7-ASSESS/1#D7-ASSESS-V1`) | [DECISION_CONTRACT_D7_ASSESS.md](../../contracts-2026-12-13/DECISION_CONTRACT_D7_ASSESS.md) — `1b2cef1a5da012375978e6c19514512057fd7457748a0a73936b60b8f8d78338` | `D7-ASSESS-DFR/1` ([d7-assess-decisions.v1.json](../../contracts-2026-12-13/d7-assess-decisions.v1.json)) — `537fa8ff173883c624ca30c061d97b15f6d3e554ad493901bf996c3785b4567f` | `buildTemporalAssessment` alias, `evaluatePublicTemporalDisplaySurface`, `handleSharedTemporalDisplayRequest` (see mapping below) | Immutable contract; `requires: ['D7-LN1', 'OD-D3-TUHOA-AB']`; `SHARED_TEMPORAL_DISPLAY_MAX_BYTES = 128 * 1024` (`131,072` bytes); `datedEventProblemsCount === 0`; all `10` `TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES` locked; `DV-3` `decadeStem: null` locked unless a future additive `MDC-D7-ASSESS/2` is authorized. |

### Exact `MDC-D7-ASSESS/1` Symbol Mapping & Verified Runtime Behavior

- **`buildTemporalAssessment` Alias (`P6D-T002`):** Exported at [sharedTemporalDisplay.js](../../../../../backend/src/time/sharedTemporalDisplay.js#L2036) as `export const buildTemporalAssessment = buildSharedTemporalIntelligenceEnvelope;` (definition at [sharedTemporalDisplay.js](../../../../../backend/src/time/sharedTemporalDisplay.js#L1445)). Asserted in [phaseHTemporalDoctrinalDisplay.test.mjs](../../../../../backend/test/phaseHTemporalDoctrinalDisplay.test.mjs#L731).
- **Public Gate Function:** `evaluatePublicTemporalDisplaySurface` ([sharedTemporalDisplay.js](../../../../../backend/src/time/sharedTemporalDisplay.js#L1356-L1378)) wraps `evaluateSharedTemporalDisplayInternal` and `buildPublicSurfaceHoldSummary` ([sharedTemporalDisplay.js](../../../../../backend/src/time/sharedTemporalDisplay.js#L362-L399)).
- **Pure Request Helper:** `handleSharedTemporalDisplayRequest` ([advancedStructural/index.js](../../../../../backend/src/knowledge/semantics/advancedStructural/index.js#L348-L447)) rejects forged charts, spoofed authority/override keys, and `allowLateTySingleChartOverride`.
- **Verified `1984` Leap-Year Divergence Span (`69 / 297 / 366`, `81.15%` non-divergent):**
  - `YEAR_1984_DIVERGENCE_SPANS` ([sharedTemporalDisplay.js](../../../../../backend/src/time/sharedTemporalDisplay.js#L203-L206)) covers `1984-05-30..1984-06-28` and `1984-11-23..1984-12-31` (`69` civil days diverged, `1,210` chart diffs; [d7Temporal.js](../../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js#L34)).
  - `year1984Disclosure` is attached across all `366` days of `1984` ([sharedTemporalDisplay.js](../../../../../backend/src/time/sharedTemporalDisplay.js#L903-L914)), while `withinDivergenceSpan === true` strictly scopes the public hold (`CALENDAR_1984_UTC7_VS_UTC8_HOLD` at [L373](../../../../../backend/src/time/sharedTemporalDisplay.js#L373)), `changedStructuralConditions` ([L1691](../../../../../backend/src/time/sharedTemporalDisplay.js#L1691)), and `countervailingEvidence` (`CALENDAR_1984_UTC7_VS_UTC8_DISCLOSURE` at [L1834](../../../../../backend/src/time/sharedTemporalDisplay.js#L1834)) to the `69` divergent days, leaving the other `297 / 366` days (`81.15%`) disclosure-bearing without false divergence holds (verified by full `366`-day sweep in [phaseHTemporalDoctrinalDisplay.test.mjs](../../../../../backend/test/phaseHTemporalDoctrinalDisplay.test.mjs#L730-L837)).
- **`DV-3` `decadeStem: null` Lock:** Emitted as `decadeStem: null` with `decadeTuHoaStatus: 'WITHHELD_NON_NATAL_L10'` on both `dv1Candidate` and `dv4Candidate` in fallback and placed paths ([sharedTemporalDisplay.js](../../../../../backend/src/time/sharedTemporalDisplay.js#L714), [L732](../../../../../backend/src/time/sharedTemporalDisplay.js#L732), [L1168](../../../../../backend/src/time/sharedTemporalDisplay.js#L1168), [L1195](../../../../../backend/src/time/sharedTemporalDisplay.js#L1195)). Changing this requires a new additive contract (`MDC-D7-ASSESS/2`), never in-place mutation of `MDC-D7-ASSESS/1`.

---

## 3. Mandatory Public Leak-Guard & Schema Compatibility (`m6m7ConsistencyAuditor.js`)

### Public vs Internal Schema Separation

- **MUST emit on public temporal surface:** `PUBLIC_TEMPORAL_SURFACE_SCHEMA = 'b3.public.temporal-surface/1'` ([sharedTemporalDisplay.js](../../../../../backend/src/time/sharedTemporalDisplay.js#L64)), bounded at `SHARED_TEMPORAL_DISPLAY_MAX_BYTES = 128 * 1024` (`131,072` bytes, `:65`).
- **MUST NEVER emit on any public surface:** `TEMPORAL_ASSESSMENT_SCHEMA = 'b3.temporal-assessment/1'` ([sharedTemporalDisplay.js](../../../../../backend/src/time/sharedTemporalDisplay.js#L223)), because it directly matches forbidden regex `/b3\.temporal-/i` in `FORBIDDEN_PUBLIC_LEAK_SCHEMA_PATTERNS`.

### Exact `7` Forbidden Schema Regexes (`m6m7ConsistencyAuditor.js:187-195`)

Source: [m6m7ConsistencyAuditor.js](../../../../../backend/private/integrationHub/m6m7ConsistencyAuditor.js#L187-L195).

1. `/b3\.private-/i`
2. `/b3\.temporal-/i`
3. `/b3\.m6-/i`
4. `/b3\.m7-/i`
5. `/b3\.chart-evidence\//i`
6. `/b3\.formations-ast\/3-ext/i`
7. `/m6m7ConsistencyAuditor/i`

### Exact `29` Forbidden Public Leak Keys (`m6m7ConsistencyAuditor.js:155-185`)

Source: [m6m7ConsistencyAuditor.js](../../../../../backend/private/integrationHub/m6m7ConsistencyAuditor.js#L155-L185) (`FORBIDDEN_PUBLIC_LEAK_KEYS`, **29 keys** verified verbatim):

| # | Key | # | Key | # | Key |
| --- | --- | --- | --- | --- | --- |
| 1 | `wave5ControlledSynthesis` | 11 | `daiVanPointer` | 21 | `eventDate` |
| 2 | `releasedEditorialEnvelope` | 12 | `luuNienPointer` | 22 | `predictedDate` |
| 3 | `experimentalStructuralEnvelope` | 13 | `threePlateOverlay` | 23 | `predictedEvent` |
| 4 | `linkageDimensions` | 14 | `tamBan` | 24 | `datedEvent` |
| 5 | `bridgeDigest` | 15 | `temporalBoundary` | 25 | `numericScore` |
| 6 | `auditDigest` | 16 | `temporalReadiness` | 26 | `polarityScore` |
| 7 | `trungChau60` | 17 | `fourLayerIsolation` | 27 | `nettedPolarity` |
| 8 | `phiTinh` | 18 | `d4ContractBoundary` | 28 | `netScore` |
| 9 | `formationsV3Ext` | 19 | `d4GovernanceGuard` | 29 | `totalScore` |
| 10 | `formationParity` | 20 | `unresolvedAndCountervailing` | | |

### Additional Mandatory Public-Surface Hygiene Locks

- **Strip `generalTuHoaLibrary`:** Unreviewed `generalTuHoaLibrary` returned by `getGeneralTuHoaLibraryProfiles` / `evaluateSharedTuHoaPhiTinh` ([sharedTuHoaPhiTinhRuntime.js](../../../../../backend/src/knowledge/semantics/tuHoaPhiTinh/sharedTuHoaPhiTinhRuntime.js#L1061), [L1661](../../../../../backend/src/knowledge/semantics/tuHoaPhiTinh/sharedTuHoaPhiTinhRuntime.js#L1661), [L1668](../../../../../backend/src/knowledge/semantics/tuHoaPhiTinh/sharedTuHoaPhiTinhRuntime.js#L1668)) MUST be stripped from any public temporal/synthesis DTO until independently reviewed.
- **No Raw Han / No Scoring / No Netting / No Dated Events:**
  - `0` raw Han characters on public DTOs (`rawHanAutoAliasingForbidden: true`, [sharedTemporalDisplay.js](../../../../../backend/src/time/sharedTemporalDisplay.js#L98)).
  - `scoring: 'NONE'`, `netting: false`, `winner: null`, `method: 'NONE'`, `publication: 'WITHHELD'` (for structural-only surfaces).
  - `findDatedEventProblems(payload).length === 0` (`datedEventProblemsCount: 0`, [sharedTemporalDisplay.js](../../../../../backend/src/time/sharedTemporalDisplay.js#L274), [L394](../../../../../backend/src/time/sharedTemporalDisplay.js#L394), [L442](../../../../../backend/src/time/sharedTemporalDisplay.js#L442), [L1374](../../../../../backend/src/time/sharedTemporalDisplay.js#L1374), [L2025](../../../../../backend/src/time/sharedTemporalDisplay.js#L2025)).
- **All `10` Filtered-Out Temporal Surfaces Locked (`TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES`, [sharedTemporalDisplay.js](../../../../../backend/src/time/sharedTemporalDisplay.js#L75-L86)):** `ANNUAL_THIEN_MA_T1`, `P7_T05`, `ANNUAL_THIEN_DUC_NGUYET_DUC`, `DAI_VAN_TU_HOA`, `ANNUAL_TU_HOA`, `T1_ANNUAL_LUU_BRANCH_IDS`, `CAT3E_DAU_QUAN_11_PALACES`, `NGUYET_HAN`, `DONG_HAN_CHILDHOOD`, `GENERIC_LUU_NIEN`.

---

## 4. Boundary Parity Confirmation (`F-07`, `DECISION_CONTRACT_D7_ASSESS.md:19`)

To eliminate backend/frontend divergence prior to activating any public route:

| Boundary Gate | Backend (`sharedTemporalDisplay.js` / Planned `POST /api/v3/structural-synthesis`) | Frontend ([readingLayers.js](../../../../../frontend/src/tuvi/readingLayers.js#L994-L1213)) | Required Parity Rule |
| --- | --- | --- | --- |
| **`leapDay15` (`<= 15`) on `natal` & `viewConv`** | `buildPublicSurfaceHoldSummary` holds `LEAP_MONTH_DAY_LE_15_HOLD` when `leap?.natalIsLeapMonth && leap.natalLunarDay <= 15` ([L366-L368](../../../../../backend/src/time/sharedTemporalDisplay.js#L366-L368)) and `VIEW_LEAP_MONTH_DAY_LE_15_HOLD` when `leap?.viewIsLeapMonth && leap.viewLunarDay <= 15` ([L369-L371](../../../../../backend/src/time/sharedTemporalDisplay.js#L369-L371)). | `isLeapFirstHalf` holds when `isLeapDay15` or `lunarDay >= 1 && lunarDay <= 15` ([L1000-L1007](../../../../../frontend/src/tuvi/readingLayers.js#L1000-L1007), [L1290-L1292](../../../../../frontend/src/tuvi/readingLayers.js#L1290-L1292)). | Both sides MUST fail closed (`held: true`, suppress pointers/decades) on `natal` AND `viewConv` leap days `1..15`. |
| **`e4bTetVsLapXuan`** | `buildPublicSurfaceHoldSummary` holds `E4B_TET_VS_LAP_XUAN_HOLD` when `birth.divergesOrUncertain` or `view.divergesOrUncertain` ([L376-L378](../../../../../backend/src/time/sharedTemporalDisplay.js#L376-L378)). | `isE4bBoundary` checks `effectiveCalendar?.e4bTetVsLapXuan?.birth?.divergesOrUncertain \|\| view?.divergesOrUncertain \|\| e4bDivergence === true` ([L1009-L1012](../../../../../frontend/src/tuvi/readingLayers.js#L1009-L1012)). | Both sides MUST treat `e4bTetVsLapXuan` divergence/uncertainty as **fail-closed** (`held: true`), never disclosure-only on the public surface. |
| **`1984 UTC+7 vs UTC+8`** | `year1984Disclosure` attached across all `366` days; hold `CALENDAR_1984_UTC7_VS_UTC8_HOLD` scoped strictly to `withinDivergenceSpan === true` (`69` divergent days, `:373`). | `is1984Utc7VsUtc8` surfaces `year_1984_utc7_utc8` disclosure ([L994-L998](../../../../../frontend/src/tuvi/readingLayers.js#L994-L998), [L1082-L1086](../../../../../frontend/src/tuvi/readingLayers.js#L1082-L1086)). | Ensure `P6D-T001` / `P6D-T003` consumes the backend `withinDivergenceSpan` flag directly so non-divergent `297 / 366` days remain consistent with backend hold policy. |
| **`DV-1` `classicalLabel`** | Adjacent-palace start (`Phụ Mẫu` / `Huynh Đệ`), `winner: null`. | **Already corrected on disk** at [readingLayers.js:1204](../../../../../frontend/src/tuvi/readingLayers.js#L1204) (*"tại cung kế cận theo chiều thuận/nghịch: Phụ Mẫu hoặc Huynh Đệ, không khởi tại cung Mệnh"*). | Keep locked against regression; never revert to Mệnh-start wording. |
| **Server-Cast-Only Request Guard (`<= 8,192` bytes)** | Target route `POST /api/v3/structural-synthesis` (**not yet mounted** in `backend/src/routes/` or `backend/src/app.js` in this worktree) MUST match the existing `<= 8,192`-byte JSON body guard pattern of [v3ChartReadingRoutes.js:7](../../../../../backend/src/routes/v3ChartReadingRoutes.js#L7) and [v3ReleaseRoutes.js:12](../../../../../backend/src/routes/v3ReleaseRoutes.js#L12), delegating to `handleSharedTemporalDisplayRequest` ([advancedStructural/index.js:348-447](../../../../../backend/src/knowledge/semantics/advancedStructural/index.js#L348-L447)). | Client sends raw birth input only (`day`, `month`, `year`, `hour`, `gender`) + bounded view request; never pre-cast `chart` / `palaces`. | Reject forged charts (`BLOCKED_CLIENT_CHART_FORBIDDEN`), spoofed authority keys (`AUTHORITY_SPOOFING_FORBIDDEN` via `SPOOF_KEY_RX` at `advancedStructural/index.js:39`), `allowLateTySingleChartOverride` (`LATE_TY_OVERRIDE_FORBIDDEN`), and fail closed on month-uncertain **`1967-07-07`** (`BOUNDARY_UNCERTAIN`) and **`hour === 23`** (late-Tý). |

---

## 5. Exact Base-Move PR B & Consumer Pin Update Checklist for `P6E-T007`

When `P6E-T007` executes Adoption PR A → Base-Move PR B (and only after a real `#issuecomment-` permalink is merged on trusted base), update and re-verify **every** site below:

1. **[backend/src/knowledge/semantics/domainContracts/authorityV2.js](../../../../../backend/src/knowledge/semantics/domainContracts/authorityV2.js#L82-L88):**
   - Append the new `AUTHORITY_V2.scope-00X.json` `{ path, sha256 }` pin to `V2_SCOPE_EXTENSIONS` (currently `scope-001`..`scope-005`).
2. **[backend/src/knowledge/v3Release/v3Inputs.js](../../../../../backend/src/knowledge/v3Release/v3Inputs.js#L2374-L2379):**
   - Mirror the exact same entry into `V3_V2_SCOPE_EXTENSIONS` (parity asserted by `domainAuthorityV2ScopeExtension.test.mjs`).
3. **[backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json](../../../../../backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json):**
   - Append the exact LF SHA-256 hash(es) of the newly committed `docs/planning/adoption/v2/*.json` record(s) (currently `24` entries; append-only).
4. **[backend/src/interpretation/releasedSynthesis.js](../../../../../backend/src/interpretation/releasedSynthesis.js#L1156) & [L1216](../../../../../backend/src/interpretation/releasedSynthesis.js#L1216):**
   - Imports of `D4_SUMMARY_V1_KEY` at `:33` and `:54`.
   - Line `1156`: `if ([DK.D5_1A, DK.D5_MENH_STRUCT_V1, DK.D7_ASSESS_V1].some((key) => on(key) && !staged.has(key))) return false;` — verify `staged` reflects genuine V2 keys once adopted.
   - Line `1216`: `if (status !== expectedStatus || on(D4_SUMMARY_V1_KEY)` — explicitly update this inert hold guard only in the reviewed consumer PR when `MDC-D4-SUMMARY/1#D4-SUMMARY-V1` is legitimately active and static templates have passed `b3-release-policy/3` editorial review.
5. **[backend/private/integrationHub/m6EvidenceBridge.js](../../../../../backend/private/integrationHub/m6EvidenceBridge.js#L602-L626):**
   - `NEVER_ACTIVATED_HOLD_PREFIXES` (`:602-609`): `'D2-FORMATION-AUTHORITY/'`, `'D4-SYNTHESIS-METHOD/'`, `'D5-VCD-BORROWING/'`, **`'MDC-D4-SUMMARY/'`**, **`'MDC-D5-MENH-STRUCT/'`**, **`'MDC-D7-ASSESS/'`**.
   - `UNADOPTED_PROSE_OR_LEGACY_KEYS` (`:611-619`): `'MDC-D2/1'`, `'MDC-D4/1'`, `'MDC-D5/1'`, `'MDC-D5/1#D5-VCD'`, `'MDC-D7/1'`, `'MDC-D7/1#D7'`, `'mdc-d7/1#d7-ln1'`.
   - `UNTRUSTED_RUNTIME_HOLD_PREFIXES` (`:621-626`): `'MDC-D2/'`, `'MDC-D4/'`, `'MDC-D5/'`, `'MDC-D7/'`.
   - Lift ONLY the explicitly adopted prefixes from `NEVER_ACTIVATED_HOLD_PREFIXES` while **keeping** `UNTRUSTED_RUNTIME_HOLD_PREFIXES` closed for injected/untrusted runtimes (`runtime !== defaultV3Release`).
6. **[backend/test/backendHardening.test.mjs](../../../../../backend/test/backendHardening.test.mjs#L253-L279) & [L345-L350](../../../../../backend/test/backendHardening.test.mjs#L345-L350):**
   - `PRIVATE_SYNTHESIS_IMPORTERS` (`:253`): `['interpretation/releasedSynthesis.js', 'interpretation/releasedSynthesisSections.js']`.
   - `SHARED_TEMPORAL_DISPLAY` (`:254`): `'time/sharedTemporalDisplay.js'`.
   - `serverReach` / `appReach` assertions (`:272-279`): currently assert `serverReach.has(abs) === false` and `appReach.has(abs) === false` for `[...PRIVATE_SYNTHESIS_IMPORTERS, SHARED_TEMPORAL_DISPLAY]`. Update ONLY with an explicit, reviewed route-boundary amendment when mounting `POST /api/v3/structural-synthesis`.
   - `semanticsLines(SHARED_TEMPORAL_DISPLAY)` (`:345-350`): exact allow-listed `semantics/` import list (`plainSnapshot.js`, `authority.js`, `contracts.js`, `d7Temporal.js`).
7. **[backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js](../../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js#L348-L380):**
   - `clauseReadiness` (`:348-354`), `proseOf` (`:355-363`), `safeAuthorityOption` (`:368-373`), and `buildTemporalEvaluation` (`:375-380`) accept `options.authority` (defaulting to `null`). Pass genuine server-owned `publishedAuthority` cleanly at the trusted caller (never a silent `null` downgrade when authority is expected).
8. **Optional Route Mounting (Separate Reviewed Security Check):**
   - `POST /api/v3/structural-synthesis` is not mounted in `backend/src/app.js` or `backend/src/routes/` at this base SHA; mounting requires explicit `<= 8,192`-byte body validation, leak-guard verification (`0` hits against `29` keys / `7` schema regexes), and updated `backendHardening.test.mjs` reachability test.

---

## 6. Verification Matrix & Open Non-Delegable / Pre-Activation Requirements

| Lifecycle Stage | `MDC-D4-SUMMARY/1` | `MDC-D5-MENH-STRUCT/1` | `MDC-D7-ASSESS/1` / `PUBLIC_TEMPORAL_SURFACE` |
| --- | --- | --- | --- |
| **`INERT` Memo** | YES (this memo) | YES (this memo) | YES (this memo) |
| **`IMPLEMENTED` (Engine Code on Disk)** | YES (`authorizePublicD4Summary`, static `SEVEN_THEME_STATIC_SUMMARY_TEMPLATES_VI`) | YES (`evaluateD5MenhStructuralGeometry`) | YES (`buildTemporalAssessment`, `evaluatePublicTemporalDisplaySurface`, `handleSharedTemporalDisplayRequest`) |
| **`TESTED` (Unit/Guard Suites)** | Covered by existing synthesis tests (re-verify in PR B) | Covered by existing D5 tests (re-verify in PR B) | YES (`phaseHTemporalDoctrinalDisplay.test.mjs`, including 366-day 1984 sweep) |
| **`RUNTIME_AUTHORIZED` (`AUTHORITY_V2`)** | **NO** (`ownerAuthorized: false`) | **NO** (`ownerAuthorized: false`) | **NO** (`ownerAuthorized: false`) |
| **`RELEASED` (`b3-release-policy/3`)** | **NO** (requires independent AI editorial review of static templates) | **NO** (`publication: 'WITHHELD'`; geometry disclosure only) | **NO** (`publication: 'WITHHELD'`; structural pointers only) |
| **`SERVED` (HTTP Route Mounted)** | **NO** | **NO** | **NO** (`POST /api/v3/structural-synthesis` not mounted; `appReach` blocks reachability) |
| **`DEPLOYED` (Docker / Production)** | **NO** (`NOT_RUN — Docker DEFERRED`) | **NO** (`NOT_RUN — Docker DEFERRED`) | **NO** (`NOT_RUN — Docker DEFERRED`) |

### Open Non-Delegable / Pre-Activation Requirements

- Real GitHub `#issuecomment-` relay permalink and reviewed Adoption PR A + Base-Move PR B under `AUTHORITY_V2` (cannot be fabricated by any AI agent).
- Independent `b3-release-policy/3` AI editorial review (`gemini-4-carbon-high` / `gemini-4-hydrogen-high` under `OD-REV-DEFAULT-AGY-01`, or `gemini-4-carbon-medium` escalation under `OD-REV-CARBON-01`) of fixed static D4 section/theme templates prior to public D4 summary release.
- Explicit Owner policy confirmation if `DV-3` `decadeStem` is ever requested (`MDC-D7-ASSESS/2` additive contract required), or if `D5-S2` star borrowing / `D5-S1b` / `D5-S3` are ever reopened.
- Source authentication (`sourceAuthentication: 'UNRESOLVED'`), rights clearance (`rights: 'UNRESOLVED'`), and human paleographic verification (`expertVerified: false`, `GATE-PLATE-NAJ-03`) remain open and unclaimed.
- Docker packaging and production deployment remain **DEFERRED** per Owner directive (2026-11-02).
