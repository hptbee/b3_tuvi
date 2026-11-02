# Wave 2B J2:219 relation sweep: reviewed relation and witness successors

**Date:** 2026-11-02. **Base:** `main` `7a33727e`. **Author:** Claude (AI domain research lead). This is research. It is not an Owner decision, an adoption, an editorial verification or a release. `reviewState: PROPOSED_NOT_REVIEWED` until an independent review is recorded.

## Why

`M3:menh:liem_trinh:09` (六丙生人命坐子午卯酉，橫發橫破不耐久) was held from release because the mitigation `15b` (此星最喜天相同宮能化其惡, J2:219) is live on every Tí/Ngọ chart where `09` applies and the frozen Wave 2B packet records no relation. The same defect class was open on the whole J2:219 entry (see [next-cohort assessment §5](../v3-m3-menh-next-cohort-assessment/README.md)).

## What changed (engineering, no frozen file edited)

| File | Role |
| --- | --- |
| [`wave2-relation-successors.v1.json`](../../../../backend/src/knowledge/semantics/interpretationV3/wave2-relation-successors.v1.json) | 9 relation successors, applied on top of the frozen relation registry (its own digest is unchanged) |
| [`wave2-witness-successors.v1.json`](../../../../backend/src/knowledge/semantics/interpretationV3/wave2-witness-successors.v1.json) | 4 superseded witness expectations and 1 new witness |
| `wave2Sources.js` | `applyWave2RelationSuccessors`, `applyWave2WitnessSuccessors`; both files are SHA-256 pinned in `wave2-registry-pins.v1.json`, and the final relation digest is pinned too |
| `build-witness-successors.mjs` (this directory) | Derives the witness expectations with the packet's **research** evaluator (`eval-lib.mjs`), not the V3 evaluator; `--check` detects drift |

A successor may only replace or append one unordered pair between two known Wave 2 units, as `type: qualifies`, `relationStatus: UNRESOLVED`, `peerEffect: LIVE_PEER`. It can never encode an exclusion or a mitigation, since the source states no scope.

## The sweep (J2:219, scope of 其惡 unstated)

`15b` (CHARACTER, FORTUNE; holds only at Tí/Ngọ, where 天相 shares the palace) against every adverse or mixed Liêm Trinh unit that can hold on the same chart:

| Pair | Before | After | Reason |
| --- | --- | --- | --- |
| 15b ~ 02 | LIVE_PEER | unchanged | already recorded |
| 15b ~ 05 | SHOWN_TOGETHER, "disjoint domains" | **LIVE_PEER UNRESOLVED** | the "disjoint domains" claim was itself a scope ruling |
| 15b ~ 09 | none | **LIVE_PEER UNRESOLVED** | the blocker |
| 15b ~ 10b, 13, 25, 26a, 26b | none | **LIVE_PEER UNRESOLVED** | adverse readings that can hold with 天相 present; scope unstated |
| 15b ~ 06 | NONE | unchanged | 破軍 only at Mão/Dậu, 天相 only at Tí/Ngọ: cannot co-hold |
| 15b ~ 07, 11a, 11b, 21 | none | none | seats Tị/Hợi: cannot co-hold |
| 14b ~ 05, 13 | none | **LIVE_PEER UNRESOLVED** | 雖惡殺沖破不為下局 (female) shares 殺/沖破 vocabulary with these clauses |
| 14b ~ 09 | none | **none (open question for review)** | 橫破 is not 惡殺沖破 and no operand overlaps; recording it would contest every female Bính chart on a vocabulary coincidence |
| `thien_tuong:04c` (J2:312, released) | SHOWN_TOGETHER external | unchanged | its digest is bound to the release; cross-entry absence guard stays a separate item |

## Effect (research evaluator, then confirmed by the production evaluator)

- `09`: Tí/Ngọ with 天相 → `CONTESTED` (not served); Mão/Dậu → `APPLIES`. The frozen Tí/Bính positive becomes CONTESTED, so a new Mão/Dậu positive witness `positive_mao_dau_successor` is added (1966-09-08 h21 male).
- `15b` and `05`: expectations and live-peer sets are superseded where they change.
- `verifyP2Wave2` passes on **1,191** ENGINE_CAST observations (1,190 + 1); the production evaluator agrees with the research evaluator on every one.

## Not done

- No release record, allowlist, editorial cohort or pin for a release is changed. `09` stays out of `v3-release.v1.json`. A new editorial text and a fresh digest-bound independent review are still required before it is released (draft kept outside the repository).
- The coverage JSON (`MENH_14_STAR_COVERAGE_2026-11.json`) and ledger v6 are not regenerated; this change moves `09` from VERIFIED (Tí positive) to VERIFIED (Mão/Dậu positive) and nothing else.
- `05` could be un-withheld in a later review (CONTESTED at Tí/Ngọ with 擎羊 and for female charts, APPLIES elsewhere); not attempted here.
