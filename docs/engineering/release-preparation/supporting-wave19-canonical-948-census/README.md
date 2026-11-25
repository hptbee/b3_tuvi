# Supporting-Star Wave 19 — Canonical 948-Cell Coverage Reconciliation & Wave 3 Passage Audit

> **Fail-closed governance notice:** `publication: WITHHELD`, `registeredInV3Release: false`, `interpretationAllowed: false`, `ownerAuthorized: false`, `releaseAuthorized: false`, `isPermissionToPublish: false`, `claimedReleasedDelta: 0`, `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED`. Live released supporting coverage remains unchanged at **33 cells (34 units)** in `backend/src/knowledge/v3Release/v3-release.v1.json`.

- **Schema:** `b3.supporting-wave19-canonical-948-census/1`
- **Canonical Package SHA-256:** `15015adb19e322ada13acc4e75c14695de085b11b9521660340f8272283bf22f`
- **Generator:** `scripts/build-wave19-canonical-948-census.mjs`
- **Verifier:** `docs/engineering/release-preparation/supporting-wave19-canonical-948-census/verify.mjs --check`

## 1. Canonical Mutually Exclusive 948-Cell Partition (Workstream D1)

Every one of the `79 × 12 = 948` supporting-star × functional-palace cells belongs to **exactly one** category (`overlap = 0`, `omissions = 0`, `sum = 948`):

| Canonical Category | Cell Count | Notes |
| --- | ---: | --- |
| `RELEASED` | 33 | Live released in `v3-release.v1.json` (34 units) |
| `AUTHORED_CANDIDATE_EVIDENCE_COMPLETE` | 24 | PR #928 Tier-1 pure-J2 (33 atomic units), awaiting governance/editorial |
| `AUTHORED_CANDIDATE_BLOCKED_OR_GATED` | 184 | Remaining unreleased 241-ledger cells gated on domain/rights/auth/D7 |
| `SOURCE_READY_CANDIDATE` | 6 | Wave 18 `W3_SOURCE_READY` cells (0 newly upgraded in D2 audit) |
| `SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE` | 43 | Wave 18 `W3_SOURCE_LIMITED` cells (all 43 verified locator-only in D2) |
| `BARRED_TAN_BIEN_OD_SRC_TB_01` | 171 | Tan Bien cells from Waves 9–13 outside the 290-cell structured pipeline |
| `BARRED_KV_POINT2_OD_SUP_KV_01` | 12 | Khoi/Viet Point 2 barred cells |
| `QUARANTINED` | 8 | 4 Wave 4 `co_than` Wikisource wrong-star-subject + 4 Wave 13 Xiaoer |
| `MATHEMATICALLY_UNREACHABLE` | 2 | Fixed-seat impossible: `thien_su:menh`, `thien_thuong:menh` |
| `NO_SOURCE` | 465 | 464 exhausted + 1 P0-retracted `hong_loan:no_boc` (`EXHAUSTED_ZERO_LEGITIMATE_HITS`) |
| **TOTAL** | **948** | **Disjoint = 0 overlaps, 0 omissions** |

## 2. Exact Reconciliation of `473` vs `290` vs `646`

Three prior artifacts used different grouping boundaries over the same 948-cell matrix:

1. **Structured Pipeline (`290` cells in Wave 18):**
   - `33` `RELEASED` + `24` `AUTHORED_CANDIDATE_EVIDENCE_COMPLETE` + `184` `AUTHORED_CANDIDATE_BLOCKED_OR_GATED` (`= 241` ledger cells) + `6` `SOURCE_READY_CANDIDATE` + `43` `SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE` (`= 49` Wave 18 cells) = **`290`**.
2. **Wave 18 `remainingNoSourceCount = 646`:**
   - Wave 18 subtracted only `290` structured cells and `12` `OD-SUP-KV-01` barred cells from `948`, grouping the remaining `646` cells together.
   - Exact decomposition: `465` true `NO_SOURCE` + `171` `BARRED_TAN_BIEN_OD_SRC_TB_01` + `8` `QUARANTINED` + `2` `MATHEMATICALLY_UNREACHABLE` = **`646`**.
3. **Wave 14 Census `473 SOURCE_RESEARCHED` / `475 NO_SOURCE`:**
   - `473 SOURCE_RESEARCHED` = `33` `RELEASED` + `198` unreleased 241-ledger cells already researched by Wave 14 + `49` Wave 18 cells (`6 + 43`) + `171` `BARRED_TAN_BIEN_OD_SRC_TB_01` + `12` `BARRED_KV_POINT2_OD_SUP_KV_01` + `8` `QUARANTINED` + `2` `MATHEMATICALLY_UNREACHABLE` = **`473`**.
   - `475 NO_SOURCE` = `465` true `NO_SOURCE` + `10` cells newly sourced after Wave 14 into the 241-cell ledger (`bach_ho:phu_the`, `bach_ho:thien_di`, `bat_toa:tu_tuc`, `dai_hao:phu_mau`, `dau_quan:menh`, `dieu_khach:phu_the`, `tang_mon:phu_the`, `thien_hinh:phu_the`, `thien_thuong:no_boc`, `tieu_hao:phu_mau`) = **`475`**.

## 3. Workstream D2 — Primary-Text Audit of the 43 `W3_SOURCE_LIMITED` Cells

- **Audited cells:** 43
- **Primary classical text files audited on disk:** 26
- **Upgraded to `SOURCE_READY_CANDIDATE`:** 0
- **Remaining `SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE`:** 43

All 43 `W3_SOURCE_LIMITED` cells were checked against `docs/knowledge/research/phutinh-sources-wave3/cells.generated.json` (all 43 have `wave3Basis: BASELINE_UNCHANGED` and zero Wave 3 classical rows) and against all 26 primary classical text files on disk (`derived-juan2.txt`, `derived-juan3.txt`, `w1-transcriptions/*`, `juan1-fawei-excerpt.txt`, `w1_juan4_restorations_wave13.txt`, Qing/Wikisource excerpts, and Q&A excerpts):

- **42 cells** (`21` group-heading-only + `21` individual-heading-only) only have heading locators (`T1:...`) in `palace-source-index/census.generated.json` (1956 Tan Bien retypeset PDF, barred under `OD-SRC-TB-01`, with no body text captured in the repository).
- **1 cell** (`hoa_cai:menh`) only has a single Tan Bien line (`t1-section-3.44.txt` L7, barred under `OD-SRC-TB-01`) with unresolved token `Tan` (`TAN_TOKEN_IDENTITY_UNRESOLVED`).
- **8 textual near-misses / false-positive traps** across the classical corpus (e.g., Toan Thu `天空` = hour-based `dia_khong` not `thien_khong`; temporal `二限` verses; adjacent palace sections; general 12-star Bac Si glosses; formation name `两重華蓋`; pediatric Xiaoer physiognomy) were inspected and explicitly disproved with pinned `spanLfSha256` digests.

