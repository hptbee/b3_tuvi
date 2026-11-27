# Wave 24 Workstream D: Advanced Evidence & Cross-School Witnesses (`D01–D10`)

- **Workstream:** `[Anti2][SchoolEvidence]` Wave 24 Workstream D (`D01–D10`, `P1`)
- **Pinned Base SHA:** `28f083d383a003682edf5632090edb47705f8b92`
- **Canonical Package:** [wave24-advanced-evidence-and-witnesses.v1.json](./wave24-advanced-evidence-and-witnesses.v1.json)
- **Pinned `packageSha256`:** `d00c9191e8dd5ebb64a5e903f8b4f00790377d795bf5f09e6954d6f88a6bb17b`
- **Audit Reports:**
  - [FORMATION_AND_SCHOOL_EVIDENCE_AUDIT.md](./FORMATION_AND_SCHOOL_EVIDENCE_AUDIT.md) (`D01–D05`, `D10`)
  - [SEVEN_AXIS_AND_GOLDEN_WITNESSES.md](./SEVEN_AXIS_AND_GOLDEN_WITNESSES.md) (`D06–D09`)

## Governance Locks

- `status: "INERT"`, `publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `registeredInV3Release: false`
- `interpretationAllowed: false`, `publicExposure: false`, `promotedToCatalog: false`, `runtimeActivated: false`
- `ownerAuthorized: false`, `releaseAuthorized: false`, `isPermissionToPublish: false`, `claimedReleasedDelta: 0`
- `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`
- `winnerProfileId: null`, `decisionOutcome: "AI_NO_DECISION"`, `definiteFutureEventPredictionsAllowed: false`
- `scoring: "NONE"`, `netting: false`, `universalPrecedence: null`

## Deliverable Scope (`D01–D10`)

1. **`D01` Formation Evidence Audit:** Audited all `14` Wave 23 (`#989`) specs (`42` `validateTreeV3Ext`-valid ASTs, `30` live witnesses) plus deep audits of `combo_01, combo_03, combo_09, combo_10, combo_41, combo_46` and committed `WF12-03`/`WF16-05`/`WF16-07` evaluators. Surfaced the `guardSafePlainData` `256`-node failure blocking `combo_46`, `relative_offset_branch` missing D-3 guard on `hoa_loc` (`combo_22`), `combo_01` missing `hoa_tinh`/`linh_tinh` in breaker, and `combo_09` `0/22` `Tý`-hour unbroken impossibility under `DN_AGREE_STRICT`.
2. **`D02` Breaker, Restoration & Impossibility Witnesses:** Executed live `ENGINE_CAST` witnesses covering unbroken establishment, breaking (`phá cách`), restoration/variant boundary, non-erasing coexistence (`Lộc Tồn` + `Tả Hữu` + `Linh Tinh`), and documented classical impossibility without inventing unattested restorations.
3. **`D03` VCD & `Mệnh–Thân` Geometry:** Verified `evaluateTrungChauVcdVirtualLayer` returns `UNRESOLVED_D5` (`D5_NOT_ADOPTED`, `borrowedStarsMutateOccupancy: false`, `geometryGrantsBorrowing: false`, `canonicalBorrowedMainStarIds: []`), preserving the invariant that opposite-palace stars are never copied into natal placements; verified all `12` hours land strictly on the `6` even `Thân` offsets `{0,2,4,6,8,10}`.
4. **`D04` Tứ Hóa Five Unresolved Stems:** Audited `Mậu, Canh, Tân, Nhâm, Quý` across all `10` profiles in `EXTENDED_TU_HOA_PROFILES`, strictly preserving Khâm Thiên `21/40` attested and `19/40` `UNRESOLVED_OR_GATED` (`promotedToPrimaryAttestation: false`, `winnerProfileId: null`, `decisionOutcome: "AI_NO_DECISION"`).
5. **`D05` Temporal Doctrine & Calendar Boundaries:** Verified `WPQ-01..08`, `1990-06-15 h=8` `Thìn` vs `Mão` major-period split, `computeNatalVsAnnualDauQuanBoundary` `UNRESOLVED`, `2117-02-01` `isB3LunarYearUncertain === true` + fail-closed Phi Tinh, and `1995-10-03` leap 8th-month witness (`lifeEventPredictionsEmitted: 0`).
6. **`D06–D08` Seven-Axis `18`-Rule Synthesis Audit:** Partitioned all `7` axes / `18` rules into `3` natural groupings (`Mệnh–Thân` & `Mệnh–Tài–Quan–Di`; `Phúc–Điền`/`Phu–Tử`/`Di–Nô`; `Phụ–Huynh`/`Tật Ách`) and bound `18` live discriminating witnesses (including countervailing `Thiên Phủ` TPTC `Thiên Tướng+Thất Sát` and `Nhất Lục` `Mệnh<->Tật` offset `7`).
7. **`D09` Golden Evidence Corpus:** Reused `goldenChartCorpus.js` (`106/106` entries across `DIM_01..DIM_10`) and packaged `15` compact representative Wave 24 live entries with explicit timezone/calendar provenance separated from abstract combinatorial enumeration.
8. **`D10` Rolling Independent Review Status:** Recorded read-only GitHub PR state (`0` open Anti 3 formation/synthesis PRs; `#992` Codex Draft, `#968` Anti 1 lint; `#921..#924` & `#989` merged) and exact Anti 3 readiness gaps on `28f083d3`.

## Verification Commands

- `node docs/engineering/release-preparation/advanced-wave24-evidence-and-witnesses/verify.mjs --check`
- `node --test backend/test/anti2Wave24AdvancedEvidence.test.mjs`
