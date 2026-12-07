# Carbon High Advisory Decision Package — Vô Chính Diệu & `MDC-D5/1` (`D5-VCD-BORROWING/v1` Resolution)

> **Governance & Authority Locks:** `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `interpretationAllowed: false` | `publicExposure: false` | `httpRoutes: false` | `scoring: "NONE"` | `netting: false` | `winner: null` | `winnerProfileId: null` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `d5AuthorityState: "D5_NOT_ADOPTED"` | `borrowedStarsMutateOccupancy: false` | `decisionOutcome: "AI_ADVISORY_NO_OWNER_ADOPTION"`.
>
> **Scope:** Bounded advisory decision record & shared-ready predicate specification (`MDC-D5/1`) prepared under Anti 3 Phase 2 PR 1. This document adopts **no** domain ruling on its own and never modifies [`d5VoChinhDieu.js`](../../../../backend/src/knowledge/semantics/domainContracts/d5VoChinhDieu.js). Adoption requires an explicit lightweight owner decision record per [`AGENTS.md`](../../../../AGENTS.md) (no cryptographic signing required).

---

## 1. Executive Summary & Core Mathematical Finding (`0 / 518,400` `R_LITERAL` Bijection Proof)

The base contract [`D5_VO_CHINH_DIEU_CONTRACT.md`](../../../planning/D5_VO_CHINH_DIEU_CONTRACT.md) (`D5-VCD-BORROWING/v1`) recommends narrow scope **`D5-S1`** (`tu_tuc`, `J2:602` `如本宮無星曜專看對宮有何星宿主有幾子`, scoped strictly to `主有幾子`) while holding `D5-S1b` (child-count transfer from `J2:605-631`), `D5-S2` (`menh`), and `D5-S3` (all other palaces) `WITHHELD`.

However, [`d5VoChinhDieu.js`](../../../../backend/src/knowledge/semantics/domainContracts/d5VoChinhDieu.js) requires all three trigger readings (`R_MAIN`, `R_SECTION`, `R_LITERAL`) to agree for `MATCH` — meaning `MATCH` requires `R_LITERAL === 'EMPTY'`. Executable verification across the full `518,400`-chart Sexagenary space ([`luc-vuong-comparison-and-d5-vcd-matrix.json`](../../classical-source-research/trung-chau-60-systems-and-d5-v2/luc-vuong-comparison-and-d5-vcd-matrix.json)) and live real `ENGINE_CAST` charts ([`d5SharedPredicateSpec.js`](../../../../backend/private/trungChau60/d5SharedPredicateSpec.js)) proves:

1. **Bijection Theorem (`D5-PROOF-RLITERAL-0-OF-518400`):** On the 93-star B3 engine, [`bsArray.json`](../../../../backend/src/data/bsArray.json) (`12` `Bác Sĩ` stars) and `tueArray` (`12` `Thái Tuế` stars in [`tuviRules.mjs`](../../../../backend/src/engine/tuviRules.mjs)) are disjoint `12`-branch bijections placed in category `phu_tinh`. Therefore, **`minAuxAnyPalace >= 2`** across all `6,220,800` palace slots (`518,400 × 12`), making `allPalacesRLiteralOccupied === true` on `100%` of real engine charts.
2. **Exact `D5-S1` (`tu_tuc`) Reachability Partition (`518,400` charts):**

| Trigger Reading | Definition | Real Engine `EMPTY` Count (`tu_tuc`) | Current `d5S1Trigger` Outcome |
|---|---|---|---|
| `R_MAIN` | No `chinh_tinh` in `tu_tuc` | `85,824 / 518,400` | `UNRESOLVED` (`D5_TRIGGER_READING_DISAGREES`) |
| `R_SECTION` | None of the `31` candidate `J2:601-631` stars in `tu_tuc` | `17,241 / 518,400` (`12,151` without Tuần/Triệt + `5,090` with Tuần/Triệt) | `UNRESOLVED` (`D5_TRIGGER_READING_DISAGREES`) |
| `R_LITERAL` | No star of any engine star category (`chinh_tinh`/`phu_tinh`/`tu_hoa`) | **`0 / 518,400`** | `MATCH` is **unreachable** on real 93-star engine charts (`432,576` `NO_MATCH`, `85,824` `UNRESOLVED`) |

3. **Advisory Recommendation for `MDC-D5/1`:**
   - **Option D5-1A (Recommended for narrow `D5-S1` evidence wiring once `REQUIRED_EVIDENCE` is closed):** Adopt **`R_SECTION`** (using the collated `J2:601-631` roster after Anti 2 line-locator verification) as the authoritative `D5-S1` trigger for `tu_tuc` `主有幾子` evidence context ONLY (`17,241 / 518,400` reachable, with `5,090` Tuần/Triệt cases explicitly held `UNRESOLVED` until `SP-01` is resolved, leaving `12,151` clean non-marker cases), while keeping **`D5-S1b`, `D5-S2`, and `D5-S3` strictly `WITHHELD`** and **`borrowedStarsMutateOccupancy: false`**.
   - **Option D5-1B (Conservative fallback):** Keep `R_LITERAL` unanimous requirement, explicitly accepting `0 / 518,400` live `D5-S1` triggers on the 93-star engine (`D5-S1` effectively inert on real charts).
   - **Rejected:** Universal `R_MAIN` borrowing across all `12` palaces (`D5-C`) or mutating `occupies` (`守`) with borrowed stars — rejected because `J2` is silent outside `tu_tuc`, `W1` splits internally on `Mệnh` VCD (`w1_gusui_F.txt:19` vs `w1_juan5a_I.txt:15` vs `w1_tongyuan_H.txt:29`), and `OD-UX-01` forbids conflating `governs`/`borrows` with `occupies`.

---

## 2. Resolution Crosswalk for the 4 `REQUIRED_EVIDENCE` Items (`d5VoChinhDieu.js:61`)

| # | `REQUIRED_EVIDENCE` Item (`d5VoChinhDieu.js:61`) | Current Status | Resolution Evidence & Remaining Gate |
|---|---|---|---|
| 1 | `REVIEWED_R_SECTION_ROSTER` | `CANDIDATE_READY_FOR_OWNER_AND_ANTI2_COLLATION` | `31` catalog-verified IDs (`14` `chinh_tinh` + `ta_phu`, `huu_bat`, `van_xuong`, `van_khuc`, `loc_ton`, `kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`, `dia_khong`, `dia_kiep`, `thien_khoi`, `thien_viet`, `thien_hinh`, `dai_hao`, `tieu_hao`, `hoa_ky`). Remaining gate: Anti 2 line-locator attestation against `derived-juan2.txt:601-631` + explicit disposition on `Tuần`/`Triệt` (`D5_MARKER_READING_OPEN`). |
| 2 | `SCHOOL_BINDING_FOR_BORROWING_UNIT` | `PREPARED_4_SCHOOL_SIDE_BY_SIDE_NO_WINNER` | [`d5SharedPredicateSpec.js`](../../../../backend/private/trungChau60/d5SharedPredicateSpec.js) binds `D5-S1` evidence strictly to attributed Nam Phái *Toàn Thư* (`J2:602`), keeping `b3_d5_contract`, `nam_phai_quanshu`, `vn_tam_hop`, and `trung_chau` (`luc_ban_trieu` / `vuong_dinh_chi`) side-by-side with `winner: null`, `netting: false`, and Bắc Phái `借星不借干` stem non-borrowing explicit. |
| 3 | `INDEPENDENT_COLLATION_OF_J2_602_OR_OWNER_ACCEPTANCE` | `PENDING_ANTI2_SECOND_WITNESS_OR_OWNER_DECISION` | `derived-juan2.txt:602` remains a `secondary_transcription` (`originalEditionAuthenticated: false`, `expertVerified: false`). Close via either Anti 2 second-witness collation of *Tử Vi Đẩu Số Toàn Thư* Quyển 2 Tử Tức Cung OR explicit lightweight owner acceptance of the secondary transcription for narrow `D5-S1` evidence scope. |
| 4 | `ENGINE_CAST_TRIGGER_FIXTURES` | `VERIFIED_IN_WAVE26_WITH_BIJECTION_PROOF` | Executed in [`build-and-verify.mjs`](./build-and-verify.mjs) and pinned in [`wave26-trung-chau-60-and-vcd-d5.v1.json`](./wave26-trung-chau-60-and-vcd-d5.v1.json) (`artifactSha256: 2b3d32fcc52a6522050afe190208e614c1415b8c53516096f9251c10d7c59cf0`): 4 real `ENGINE_CAST` fixtures (`NO_MATCH`, VCD `R_SECTION=OCCUPIED`, VCD `R_SECTION=EMPTY` without marker, VCD `R_SECTION=EMPTY` with marker) + 12 full-orbit bijection audits + isolated synthetic `MATCH` and `D5_MARKER_READING_OPEN` boundary probes. |

---

## 3. Shared-Ready Predicate Architecture (`MDC-D5/1` -> Anti 1 Handoff)

[`d5SharedPredicateSpec.js`](../../../../backend/private/trungChau60/d5SharedPredicateSpec.js) implements the strictly separated 6-facet predicate contract ready for Anti 1 adoption only after Owner decision:

1. **`physicalOccupancy`**: Exact occupying `chinh_tinh`, `phu_tinh`, `tu_hoa`, and `marker` lists; enforces `borrowedStarsMutateOccupancy: false`, `occupiesNeverEqualsGoverns: true`, `d5S1bChildCountApplied: false`, `childCount: null`.
2. **`oppositePalaceBorrowing`**: Navigation-only opposite-branch metadata (`branchId + 6 mod 12`); preserves retained opposite brightness and enforces `emptyBranchBrightnessEvaluated: false` / `brightnessAtEmptyBranch: "NOT_EVALUATED"`.
3. **`trineRelationships`**: Computes Tam Hợp wing branches/functions and `twoVcdInTriadCascade` (`14,400 / 518,400` per functional palace).
4. **`localSupportingStars`**: Separately inspects `Tam Không` Set A (`{tuan, triet, dia_khong}`: `12,544` TPTC / `7,324` >=1 in `Mệnh`), `Tam Không` Set B (`{tuan, triet, thien_khong}`: `11,880` TPTC / `7,464` >=1 in `Mệnh`), Tài/Quan auspicious rescue witness (`w1_juan5a_I.txt:15`), and local malefics (`kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`, `dia_khong`, `dia_kiep`).
5. **`stemNonBorrowing`**: Explicitly encodes Bắc Phái `借星不借干` — `oppositeStemBorrowed: false`, `flyingAndSelfTransformsAnchoredToOwnStemOnly: true`, exposing `ownPalaceStem` vs `oppositePalaceStem` cleanly without cross-palace stem transfer.
6. **`schoolComparison`**: Side-by-side 4-school structure (`b3_d5_contract`, `nam_phai_quanshu`, `vn_tam_hop`, `trung_chau`) with `winner: null`, `netting: false`, `silentMergePrevented: true`.

---

## 4. Executable Negative Controls (`NC-D5-01`..`NC-D5-04`)

Verified via `verifyD5NegativeControls(charts)` across `16` real `ENGINE_CAST` charts (`192` palace evaluations, `34` VCD palaces, `22` cross-branch brightness-shift witnesses):

- **`NC-D5-01` (Occupancy & `D5-S1b` Non-Mutation):** Caller charts remain byte-identical before and after evaluation (verified via `snapshotData` without triggering untrusted getters/Proxies); VCD palaces always have `physicalOccupancy.occupyingMajorStarIds === []`; `borrowedStarsMutateOccupancy === false`; `d5S1bChildCountApplied === false`; `childCount === null`.
- **`NC-D5-02` (Opposite Brightness vs Empty Branch Non-Conflation):** On every VCD palace — including all `22` witnessed stars whose `T1` brightness at the opposite branch differs from the empty branch — `emptyBranchBrightnessEvaluated === false`, `brightnessAtEmptyBranch === "NOT_EVALUATED"`, and `emptyBranchBrightnessApplied === false`.
- **`NC-D5-03` (Four-School Non-Merging & Stem Non-Borrowing):** All `4` schools stay keyed separately (with both `trung_chau.luc_ban_trieu` and `trung_chau.vuong_dinh_chi` explicitly preserved) with `winner: null`, `netting: false`, `silentMergePrevented: true`, and `stemNonBorrowing.oppositeStemBorrowed === false`.
- **`NC-D5-04` (Spoofed Authority & Corrupt Input Fail-Closed):** All `7` spoofed-authority option probes (`d5Adopted`, `allowOccupancyMutation`, `capability`, `publication`, `interpretationAllowed`, `bypassGates`, `applyChildCount`), `1` hostile property getter probe, and `4` chart-level adversarial regression probes (chart-level `d5Adopted: true`, out-of-range `branchId: 13`, `calendarCertainty: "BOUNDARY_UNCERTAIN"`, and incomplete 14-major inventory) fail closed without throwing, keeping `interpretationAllowed: false`, `publication: "WITHHELD"`, `borrowedMainStarIds: []`.
