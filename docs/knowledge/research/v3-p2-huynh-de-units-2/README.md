# Huynh Đệ batch 2: the Thất Sát opening with its branch clause (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). AI domain research by Claude (`claude-opus-5-5`); not a human, expert or owner decision and not a release. New immutable packet; batch 1 (`../v3-p2-huynh-de-units`) is unchanged. Helpers come from `../v3-p2-palace-units-lib/lib.mjs`.

| Unit | J2 | Clause | Seat | Valence |
| --- | --- | --- | --- | --- |
| `P2:that_sat:huynh_de:1` | 566 | 七殺主孤克，在子午寅申宮方有三人，也不和宜各人 | Thất Sát at Tý / Ngọ / Dần / Thân (always solo) | unfavourable |

## Re-verification of the batch-1 exclusion

Batch 1 left this entry out because "the opening 主孤克 runs against its own branch clause". Re-read, the two do not contradict each other:
- 主孤克 is the headline: isolation and harm among siblings.
- 在子午寅申宮方有三人 says that **only** (方) at those four branches are there three siblings.
- 也不和宜各人 ("still not harmonious; better to live apart") keeps the 克 reading on that branch.

The unit is therefore the opening and the branch clause read together, scoped to the four branches the source names. The entry has no 廟/旺/陷 grade clause, no 耗/忌/空亡 operand and no bare 殺.

## Encoding

- **Condition.** `host_stars` exact on Thất Sát, so the solo gate is the condition root. Paired seats fail it and the unit DOES_NOT_APPLY.
- **Branch scope.** The first exclusion arm is `branch` on the other eight branches. Thất Sát alone at Thìn / Tuất is EXCLUDED. The headline alone is not authored for those seats, because it gives no count there.
- **CO-1 arms.** All of these are UNRESOLVED:
  - Văn Xương / Văn Khúc / Tả Phù / Hữu Bật: the entry's own favourable tail 加昌曲左右更好 (J2:566) and J2:568-570;
  - Lộc Tồn: J2:571 (bare 殺, 相生);
  - Kình Dương / Hỏa Tinh / Linh Tinh: J2:572-574, which are grade-keyed (D-1).
- **No modifier invented.** Đà La, Địa Không and Địa Kiếp have no line of their own in this section and the entry has no malefic tail, so the source gives no modifier for them.
- **Out of scope.** J2:575 (鬥君) is an annual reading.

## Files

- `units.src.mjs`, `build-units.mjs`, `huynh-de-units-2.json`
- `witness-inputs.json`: 7 engine casts, produced by `tools/search-witnesses.mjs --write`
- `validate-huynh-de-2.mjs` and its test

Registered by `backend/scripts/registerPalaceUnits.mjs` (family `huynhde2`).
