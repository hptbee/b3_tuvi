# Phase 5A Decision Contract `MDC-D5-MENH-STRUCT/1` (`D5-MENH-STRUCT-DFR/1`) — Zero-Borrowing Mệnh VCD Structural Disclosure (`D5-S2` Kept Borrowing-Withheld)

- **Contract ID:** `MDC-D5-MENH-STRUCT/1` (`adoptionName: "D5-MENH-STRUCT"`)
- **Decision Spec:** [`d5-menh-struct-decisions.v1.json`](./d5-menh-struct-decisions.v1.json)
- **Baseline Contract:** [`D5_VO_CHINH_DIEU_CONTRACT.md`](../../D5_VO_CHINH_DIEU_CONTRACT.md) (strictly separate from live [`MDC-D5/1#D5-1A`](../v2/D5.ai-delegated.v2.json) `tu_tuc` `J2:602` scope)
- **Campaign Delegation Proposal:** [`OD-DEL-CARBON-PHASE5A-01`](../OD-DEL-CARBON-PHASE5A-01.decision.md) (`OWNER-DELEGATION-2026-12-13`)
- **Paired Doctrinal & Adversarial Evidence:** [`PHASE5A-DOCTRINAL.primary-analysis.md`](../records-2026-12-13/PHASE5A-DOCTRINAL.primary-analysis.md), [`PHASE5A-DOCTRINAL.adversarial-review.md`](../records-2026-12-13/PHASE5A-DOCTRINAL.adversarial-review.md)
- **Governance Posture:** `PROPOSED_AWAITING_OWNER_ADOPTION` (`ownerAuthorized: false`, `releaseAuthorized: false`, `runtimeActivated: false`, `claimedReleasedDelta: 0`, `borrowingStatus: "WITHHELD_D5_S2"`, `proseAllowed: false`).

## Normative Statement

- **`D5-MENH-STRUCT-V1` (Zero-Borrowing Structural & 4-School Dispute Disclosure at Mệnh Only):** Preserve `D5-S2` cross-palace star borrowing, `brightnessAtEmptyBranch` re-evaluation, star occupancy mutation (`borrowedStarsMutateOccupancy: false`, `oppositeStemBorrowed: false`), `D5-S1b` (`tu_tuc` child counts `J2:605-631`), `D5-S3` (other 10 palaces), and `FD-02` (`combo_32`) P3 prose strictly **`BLOCKED` / `WITHHELD`**. Authorize ONLY zero-borrowing structural geometry pointers (`isMenhVcd`, opposite `Thiên Di` & `Tam Hợp` `Tài Bạch`/`Quan Lộc` star-list references labeled `"OPPOSITE_PALACE_NOT_OCCUPYING"`, dual `Tam Không` marker presence `{Tuần, Triệt, Địa Không}` vs `{Tuần, Triệt, Thiên Không}`) plus explicit attribution of the `4` unresolved classical conventions (`w1_gusui_F.txt:19`, `w1_juan5a_I.txt:15,18-20` + `w1_tongyuan_H.txt:29`, `T1` *Tân Biên* `p.32,53`, and `V1 p.18`).

## Mandatory Fail-Closed Invariants

1. **Dual `Tuần`/`Triệt` Guard Identical to `d5VoChinhDieu.js:66,138-142`:** Check both `stars.some(s => s.category === 'marker')` and `Boolean(palace?.isTuan || palace?.isTriet)` across Mệnh and Thiên Di; whenever Tuần or Triệt touches Mệnh or Thiên Di (including unknown/boundary marker states), hold deterministically `UNRESOLVED` (`TUAN_TRIET_UNCERTAINTY` / `D5_MARKER_READING_OPEN`).
2. **Strict Non-Mutation & `OD-UX-01` Identity Isolation (`borrowedStarsMutateOccupancy: false`):** Opposite-palace `chính tinh` in Thiên Di MUST NEVER populate Mệnh's `occupies` array, trigger Mệnh P2/M3 star lookups (`OD-UX-01`), or undergo brightness evaluation (`brightnessAtEmptyBranch: "NOT_EVALUATED"`).
3. **Zero Silent Borrowing or Merger:** Competing schools (`W1-F` vs `W1-I`/`W1-H` vs `T1` vs `V1`) stay side-by-side with `winner: null`, `scoring: "NONE"`, `netting: false`, and `publication: "WITHHELD"`; non-VCD Mệnh (`chinh_tinh.length > 0`) returns `NOT_APPLIED`; `GATE-PLATE-NAJ-03` stays closed (`expertVerified: false`).
