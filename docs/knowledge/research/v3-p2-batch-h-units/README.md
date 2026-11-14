# Batch H: palace-family encodings of two REF001 pair clauses (research packets)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). AI domain research by Claude (`claude-opus-5-5`). It records no human, expert or owner decision and makes no release. Two new immutable packets, one per function palace; no earlier packet is edited.

**Why.** The two clauses below already have frozen REF001 star-spec encodings (`P2:thai_am:phu_mau:5`, `P2:thien_co:tu_tuc:5` in `../v3-p2-ref001-star-specs/star-specs.json`). Neither is registered, and the existing registration paths cannot take them without a new mechanism:

- the REF001 cohort path (`V3_REF001_COHORTS`) carries only convention-free co-host units (exclusion `null`; asserted by `backend/test/v3Publication.test.mjs`), while both units carry EX-1 / B3-ADJ-v1-016 exclusions;
- the prepared-palace registration (`V3_PREPARED_PALACE_REGISTRATION`) is bounded to exactly one record (`P2:that_sat:thien_di:5`);
- the frozen encodings predate the palace-family conventions: no CO-1 supporting-star or own-entry arms, no co-host entry tails (for Phụ Mẫu the Thiên Đồng tail 加羊陀火鈴空劫父母不全 would not exclude Địa Không / Địa Kiếp, unlike the released reciprocal `P2:thien_dong:phu_mau:1`), no grade-keyed co-host arm (J2:615 陷宮有克), and no P2-J2-604 / P2-SISHA declaration.

So the clauses are re-encoded here under new ids. The REF001 units are not edited and stay research-only; the corpus keeps one unit per id.

**Operands.** Presence, co-host and branch predicates and the recorded AUTHORITY_V2 decisions of MDC-P2SETS/1 only (`docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json`): P2-SISHA (四殺) and P2-J2-604 (Tử Tức notice, luminary arm by occupancy). No brightness leaf; no 忌, 化, bare 殺, 吉, 耗, bare 空 or 相生 operand.

**Exclusion layout.** `or([ $.items[0]` in-palace adverse tails (EX-1, EXCLUDED), `$.items[1]` any of the six malefics only in the opposite palace (UNRESOLVED), `$.items[2]` CO-1 supporting-star and own-entry malefic arms (UNRESOLVED), `$.items[3]` (Tử Tức only) the co-host Thái Âm grade-keyed limb 陷宮有克 gated at Dần (R-GRADE, UNRESOLVED) `])`.

| Unit | J2 | Clause | Seat | Status / keys | Supersedes in practice |
| --- | --- | --- | --- | --- | --- |
| `P2:thai_am:phu_mau:6` | 828 | 天同同極美 (favourable; last clause of the line, no tail follows) | with Thiên Đồng (Tý / Ngọ); no seat gated | pending: P2-SISHA | REF001 `P2:thai_am:phu_mau:5` (unregistered) |
| `P2:thien_co:tu_tuc:7` | 607 | 太陰同二三人 (neutral; end tail 加羊陀火鈴空劫全無子 directly follows) | with Thái Âm (Dần / Thân); Dần gated (Thái Âm H on rt-engine-convention) | pending: P2-J2-604 | REF001 `P2:thien_co:tu_tuc:5` (unregistered) |

**Reciprocals.** The Thiên Đồng entry reads the Âm–Đồng pair as 太陰同父母雙全 (agreeing; released). The Thái Âm entry reads the Cơ–Âm pair with another count (J2:615) that does not contradict 二三人; there is no registered cell dispute and it is not one of the five RC-B pairs. Counts are never netted.

Clauses of the same entries that were not authored are listed with reasons in each packet's `notAuthored`.

## Witnesses

`tools/search-witnesses.mjs --write` produced 14 engine casts (`castLocalChart`, gender 1 / -1, COMPUTED calendars): positive at both Phụ Mẫu seats and at the ungated Tử Tức seat (Thân), the gated Dần seat, tail, opposite-palace, supporting-star, wrong-host and other-seat roles. `expected` is the intrinsic result of the encoded trees; `registeredToday` is UNRESOLVED for every role (both units are READY_PENDING_DECISION), re-checked with `--registered`. `backend/test/p2BatchHServed.integration.test.mjs` replays every witness through the real runtime under a simulated main base.

Files: `units.src.mjs`, `build-units.mjs`, the two `*-units-h.json` packets, `witness-inputs.json`, `tools/search-witnesses.mjs`, `validate-batch-h.mjs` (+ test). Cohort drafts: `docs/engineering/release-preparation/{phu-mau,tu-tuc}-h-cohort/` (builder `docs/engineering/release-preparation/batch-h-cohorts/build-candidates.mjs`).

## Registration

Only the Phụ Mẫu packet is registered (`backend/scripts/registerPalaceUnits.mjs`, family `phumauh`, wave 5). The Tử Tức packet is **not registered**: adding cell `thien_co:tu_tuc` to the published palace family brings in its registered cell dispute CSI-D-032 (kind `structural_impossible_branch`, J2:607 天梁同在寅宮, a different clause), which the fixed published dispute closure in `backend/src/knowledge/semantics/interpretationV3/p2Palaces.js` does not admit, so the whole published palace registry fails closed. Admitting it changes that gate and needs its own review. The packet, its witnesses (checked on the private registry with `--registered` before this was found) and the `tu-tuc-h-cohort` editorial draft stay research / preparation only.
