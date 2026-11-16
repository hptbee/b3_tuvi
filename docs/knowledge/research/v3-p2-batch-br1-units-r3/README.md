# Batch BR1 r3: same-ID source successor of P2:thien_co:huynh_de:1 (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). AI domain research by Claude (`claude-opus-5-5`). It records no human, expert or owner decision, and no review, approval or release.

It is a successor of the r2 unit in `../v3-p2-batch-br1-units-r2/huynh-de-units-br1r2.json`, which is not edited.

## Why

The recorded independent rejection of the r2 record `a1a30448` (2026-11-16, MEDIUM `conditional_applicability`) found an encoding error. The clause J2:555 天機廟旺有二人 holds at 廟 or 旺. The r2 exclusion negated it as `[V, Đ, B, H]`, which means "not 廟", so a 旺 seat would be EXCLUDED.

Today's solo seats give the same results, because none of them is graded 旺. The SCOPE-1 alternative is different: it reads the clause for every seat of the host and keeps this arm, so it would wrongly exclude the W2 旺地 seats Mão and Dậu.

## What changed (nothing else)

- **The negated grade arm `$.items[3]`** is now `not(or([M], [V]))`. The same arm is restated in each alternative that carries the exclusion.
  - This is the encoding that the registered wave-G2 successor packets use for 廟旺.
  - `[Đ, B, H]` was not used because it is not a decodable leaf (`UNSUPPORTED_LEAF_ENCODING`).
  - `or([Đ], [B], [H])` was not used because it would not exclude a 利益 seat (Thìn and Tuất).
- **`notes`** gain one r3 sentence.
- **`supersedes.unitDigest`** is the r2 unit digest registered in `palace-registry-pins.v1.json` (family `huynhdebr1r2`).

## Evidence

- `tools/equivalence.mjs` → `equivalence.json`, with brightness evaluated under a SYNTHETIC in-memory W2 approval (test only):
  - all 7 witnesses give the same result as r2, both simulated and on today's default path;
  - the negated arm is exact on all 12 W2 seats of Thiên Cơ: MATCH at 陷地, 得地, 利益 and 和平; NO_MATCH at 入廟 and 旺地; UNRESOLVED at the 閑 seat.
- `validate-batch-br1-r3.mjs` checks that every other field equals the r2 unit.
- Registration: `backend/scripts/registerPalaceSuccessors.mjs` (family `huynhdebr1r3`).
- Editorial: `docs/engineering/release-preparation/huynh-de-br1r3-cohort`.
