# Wave 9B Independent Primary Analysis (`MDC-LEVELC/2`, `Scope-006`, `F12/EXP-4`, `MDC-BR-COMPLETE/1`, `D4/D5/D7`)

- **Document Class:** `NOT_A_DECISION_RECORD`
- **Role & Attribution Note:** `authorType: "AI_PRIMARY_ANALYSIS"`, `ownerDecisionRecorded: false`. Compiled in Antigravity Wave 9B writer session `W9B-READINESS-WRITER` against read-only baseline `anti1-w9-baseline` (`559f8e4d526856a90849035ecbdcdee5ab6d3132`). Paired `INDEPENDENT_ADVERSARIAL_REVIEW` is reserved for Wave 9C and is **not** created in this package.
- **Target Pin Path:** `docs/planning/adoption/records-2026-12-27/WAVE9-SCOPE006-LEVELC2-D4D5D7.primary-analysis.md`
- **Hard Governance Locks:**
  - `status: "INERT"`
  - `publication: "WITHHELD"`
  - `editorialRelease: "WITHHELD"`
  - `sourceAuthentication: "UNRESOLVED"`
  - `rights: "UNRESOLVED"`
  - `expertVerified: false`
  - `claimedReleasedDelta: 0`
  - `activationStatus: "ACTIVATION_BLOCKED_PENDING_OWNER_GITHUB_DELEGATION_AND_TWO_PR_AUTHORITY_V2"`
- **Verified Live Baseline Pins:**
  - `V3_DOMAIN_AUTHORITY_V2_BASE`: `fd6c5e1ad851531c5b3273fdcfc70be535bb4759` (`backend/src/knowledge/v3Release/v3Runtime.js:66`).
  - `v3-release.v1.json` LF SHA-256: `b4faf5b7a1526a962e28d309c5f506c9c5562db6760fa92a892e602ca77a6b90` (`1,255` candidates: `1,236` `released`, `19` `withheld`).
  - `ai-release-ledger.json` LF SHA-256: `f6902ec0b3c2d029bf9e17429b12e7f04882e6cc25c8ce8839f202dd56ac0b43`.
  - `scope006-formation-decisions.v2.json` LF SHA-256: `cce01a6fd020122075f06984544d1a746deb62bef7ebe86d0d91eb394ccd5aba`.
  - `REVISIONS-48.staged.json` LF SHA-256: `e01ccc1cb3cd3fe97a145106d47fb96ea53f80db1a3fe68ad7fe2090ac4d9c92`.
  - `wave2-overlay-reviewed-pins.v1.json` `pinsDigest`: `aa5381e7fa2975b9139b49b50ce41594aa7a14265a2ea78f699f3de1a2761c65`.
  - No Owner GitHub `#issuecomment-` delegation permalink exists for Wave 9 (`gh` search returned `[]`). Zero Owner signatures, approvals, or `apiRequestId`s are fabricated.

---

## 0. Mandatory Fail-Closed Governance Invariants

1. **Two-PR `AUTHORITY_V2` Lane Required:** Because `AUTHORITY_V2` scope extensions are strictly add-only, none of `MDC-LEVELC/2`, `MDC-SCOPE006-FORM/2`, `MDC-D4-SUMMARY/1`, `MDC-D5-MENH-STRUCT/1`, or `MDC-D7-ASSESS/1` may take effect until `Adoption PR A` (with a real Owner `#issuecomment-` permalink) merges to `origin/main` and a separate `Base-Move PR B` advances `V3_DOMAIN_AUTHORITY_V2_BASE`.
2. **Zero Automatic Editorial Releases:** Substantive or structural readiness authorizes zero releases. Every new or revised card requires an independent digest-bound `b3-release-policy/3` AI editorial review (`gemini-4-carbon-high`, `gemini-4-hydrogen-high`, or authorized escalation `gemini-4-carbon-medium`).
3. **Non-Delegable Holds Preserved:** `GATE-PLATE-NAJ-03` (`expertVerified: false`), `OD-RIGHTS-WIKISOURCE-02` (`rights: "UNRESOLVED"`), `GATE-HIST-AUTH-04` (`sourceAuthentication: "UNRESOLVED"`), `OD-SRC-TB-01` (zero barred *Tân Biên* text), `Docker DEFERRED`, and `M0/M1 DEFERRED` remain untouched.
4. **Doctrinal Policy Locks:** `OD-INTERP-01/02`, `OD-UX-01`, `scoring: "NONE"`, `netting: false`, `winner: null`, `governs != occupies`, `Mệnh != Thân`, `borrowedStarsMutateOccupancy: false`, `datedEventProblems === 0`.

---

## 1. `MDC-LEVELC/2` (`SUP-LEVELC-DFR/2` — WS01)

- Live audit of `v3-release.v1.json` + `supportingLevelCCohorts.js` (`839` supporting Level-C units; `847` `LEVEL_C` stratum total in `w9-prose-hygiene.json` including `8` major derived) confirms exactly **`39`** overlapping `:1` cards (`37` shadowed + `2` EXP-4: `P2:huu_bat:menh:1`, `P2:ta_phu:no_boc:1`), leaving `847 - 37 - 2 = 808` non-overlapping `LEVEL_C` cards.
- Every one of the `39` cards currently carries `"không ghi câu luận trực tiếp"` and exceeds `600` total public words (clean-room concise complement re-authoring is required post-adoption under `CONCISE_COMPLEMENT_TEMPLATE.md`).
- **Strict fallback predicate (fail-closed):**
  ```js
  explicitResults.length > 0 &&
  explicitResults.every(r => r.conventionFree === true && r.result === 'DOES_NOT_APPLY')
  ```
  `EXCLUDED`, `undetermined`, `CONTESTED`, `UNRESOLVED`, `not_evaluable`, missing explicit (`length === 0`), unknown convention, invalid chart identity, and VCD `menh` (`starInPalace === false`) **never** trigger `derived_fallback`. `formation_peer` coexists non-suppressingly (`F-06`).
- **Consumer audit delta:** In addition to `CONSUMER_CHECKLIST.md` (updated for post-#1144 file splits `StarPalaceLayers.jsx` and `hubHelpers.js`), **`3` extra consumers** must be updated atomically before emitting `derived_fallback`:
  - `frontend/src/components/ChartPrintSummary.jsx:103`
  - `frontend/src/components/ChartReadings.jsx:123,127`
  - `backend/src/knowledge/semantics/interpretationV3/supportingExp4Prepared.js:98,429,447`

---

## 2. `Scope-006` Formations (`MDC-SCOPE006-FORM/2` — WS07)

- All **`29/29`** formations in `scope006-formation-decisions.v2.json` (`15` Cat-B delegated + `14` Cat-C Owner-gated) matched their live `canonicalDefDigest` in `catalogV1/V2/W1/W1Ext` (`0` mismatches, `0` missing).
- **Ceiling:** `<= 38` total P3 formations (`10` currently released + `28` eligible; `combo_25`/`FD-P3-25` stays `CONTESTED`/`UNRESOLVED` on bare *Lộc*). Cat-B-only ceiling: `<= 25` (`10 + 15`).
- **Closed fixes:** `leaves.js` (`BLOCKED_OPERAND:tu_hoa` closes the `stars_in_zone` D-3 bypass) and `v3ChartReadings.js:65,101` (`formation_peer` coexistence).
- **Remaining Gate-2 items:** `dinggui-08` (`CW-62` 4-profile AST at `catalogW1Ext.js:3508,3536,3640`), `dingfu-03` v2 re-pin (`v3Inputs.js:2751-2767` & `v3Policy.js:180,195`), `v3PublicInterpretations.js:13,48` (`validLifecycle`), `NEON-P5C-02/04/05`, raw Han cleanup check (`P2:liem_trinh:quan_loc:1` is currently `withheld` with no public content; `:2` is `released` and carries raw Han), `formulaV1.mjs` (63 top-level `FORMULAS` (89 unique raw `id:` literals)) ↔ `P3:formation:<slug>:1` explicit slug mapping, and reconciling the 5-entry roster difference between `scope006-formation-decisions.v2.json` and `scope006FormationReadiness.js` `FORMATION_READINESS_ROSTER`.

---

## 3. `F12` Provenance & `EXP-4` Readiness (WS08)

- All **`12`** staged editorial reports (`10` PR `#1109` base [`8` approved, `2` rejected] + `2` WS2 `+r1` approved) have **`12/12` disjoint reviewer sessions**.
- `REVISIONS-48.staged.json` matches LF SHA-256 `e01ccc1cb3cd3fe97a145106d47fb96ea53f80db1a3fe68ad7fe2090ac4d9c92` and remains unapplied to the live ledger.
- Historical isolated replay projection: `1,236 → 1,243` (Step 1: base 10 reports, `+7`) `→ 1,243` (Step 2: `REVISIONS-48.staged.json`) `→ 1,246` (Step 3: 2 `+r1` approvals, `+3`). Cohort split: **`7` non-EXP-4** (Stage 1A) + **`3` EXP-4** (Stage 1B).
- **Live `req_*` audit:** `0/1,657` total V3 reports (`0/1,400` `carbon-high-editorial`, `0/249` `claude-opus-editorial`, `0/8` `carbon-medium-escalation`) carry provider `req_*` API request IDs, because the Antigravity host runtime does not expose provider `req_*` IDs. Under `RELEASE_GOVERNANCE_V2.md:196,282,283` (`L196` = `OD-REL-01`, `L282` = `Provenance evidence / AI_PROVENANCE_EVIDENCE_MISSING`, `L283` = `Separate changes`; `L278` = step 0 profile registration, `L280` = step 2 review), Owner acceptance of transcript/conversation UUID provenance via a real GitHub comment permalink is required before recording these reports into the live ledger.

---

## 4. `MDC-BR-COMPLETE/1`, `F5-S1`, `J1`, and `D4/D5/D7` (WS11 & WS12)

- **Gate 3A (`F5-S1`):** `wave2OverlayReviewAdapter.js` binds `pinsDigest` `aa5381e7fa2975b9139b49b50ce41594aa7a14265a2ea78f699f3de1a2761c65`, keeping `J2:135` (`DSP-58`, `role: "condition"`) distinct from `J2:137` (`DSP-10` / `RU.ERSHA`, `FAIL_CLOSED_UNRESOLVED`), `inProfile: false`, `editorialRelease: "WITHHELD"`.
- **Gate 3B (`J1` Major 5):** `J1 Thiên Lương` is absent locally. `3` J1-gated cells vs `2` `NO_STANDALONE_CLASSICAL_CLAUSE` (`that_sat:tai_bach`, `thien_luong:phuc_duc`); `0` cells ready for authoring today.
- **`MDC-BR-COMPLETE/1`:** Deferred under the same `AUTHORITY_V2` and `sourceAuthentication: "UNRESOLVED"` / `rights: "UNRESOLVED"` locks; zero brightness school-winner overrides are enacted in Wave 9B.
- **`D4/D5/D7` Boundary & Leak Guard:**
  - `backend/private/integrationHub/m6m7ConsistencyAuditor.js:155-185` defines **`29` keys** (not 30) in `FORBIDDEN_PUBLIC_LEAK_KEYS`, and lines `187-195` define **`7` regexes** in `FORBIDDEN_PUBLIC_LEAK_SCHEMA_PATTERNS`.
  - Public surface byte caps: `b3.public.temporal-surface/1` `<= 128 KiB` (`sharedTemporalDisplay.js:64-65`), D4 summary `<= 256 KiB` (`releasedSynthesisSections.js:1132`).
  - **3 temporal parity gaps** remain vs post-#1144 `frontend/src/tuvi/readingLayers.js:1611-1679`: (1) missing `viewConv` `leapDay15` checks, (2) `e4bTetVsLapXuan` (`isE4bBoundary`, L1624) excluded from `hasUncertainty` (L1625), and (3) `1984 UTC+7/UTC+8` divergence (`is1984Utc7VsUtc8`, L1621) excluded from `hasUncertainty` (L1625).
  - `D5-S2` Mệnh VCD borrowing remains `BLOCKED`/`WITHHELD` (`borrowedStarsMutateOccupancy: false`).
  - Parallel PR W9-1 WS-14 UI fixes (`StarQuickView.jsx`, `BirthHourPage.jsx`, `ChartPrintSummary.jsx`, canonical `computePalaceCoverageByFnId` in `hubHelpers.js`) are **not yet merged** on this baseline.

---

## 5. Hygiene & Benchmarks Summary (WS13)

- `check-v3-prose-hygiene` (`w9-prose-hygiene.json`): `ok: true`, `exitCode: 0`, `1,255` candidates (`1,236` released, `19` withheld), **`30` unique `MAJ_EXP` allowlisted offenders** (`0` regressions; `2` of the `30`, `P2:thien_tuong:tai_bach:2` & `:3`, carry `STALE_REVISION_META`).
- `stratifiedWitnessCorpus.test.mjs`: `23` `ENGINE_CAST` / `B3_CALENDAR` regression witnesses (not expert-verified goldens).
- `REFERENCE_CHART_001`: `expertVerified: false`. `TEST_FIXTURES.md:94-96`: zero expert-verified golden charts on disk. `144`-layout benchmark: deferred post-activation.

---

## 6. Explicit Statement of Non-Action

This memo records **zero** Owner decisions, approves **zero** records, registers **zero** editorial reviews, advances **zero** authority bases, and publishes **zero** units (`claimedReleasedDelta: 0`).
