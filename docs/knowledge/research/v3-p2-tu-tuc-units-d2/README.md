# Tử Tức, decision-gated cell tu_tuc:thien_tuong (research packet)

**Scope.** This packet is research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). It is AI domain research by Claude (`claude-opus-5-5`). It records no human, expert or owner decision and makes no release.

It is a new, immutable packet beside the frozen batch-1 packet (`../v3-p2-tu-tuc-units`), and it reuses that packet's CO-1 supporting-star arms. Batch 1 cited the wrong lines for those arms, recorded there as a known LOW defect. This packet cites the correct ones: 左輔 is J2:623, 祿存 is J2:627, and the run is J2:623-630. The solo seat gate (SCOPE-1, D-8a S1) is the same form as in Điền Trạch batch 4.

| Unit | J2 | Clause | Seat | Status / blockers |
| --- | --- | --- | --- | --- |
| `P2:thien_tuong:tu_tuc:1` | 618 | 天相無羊陀火鈴同有二子成器 (favourable) | Thiên Tướng alone (Sửu, Mão, Tỵ, Mùi, Dậu, Hợi). The entry reads Tử Vi and Vũ Khúc in their own clauses. The Liêm Trinh seat is UNRESOLVED. | `READY_PENDING_DECISION`: `MDC-P2SETS/1#P2-J2-604`, `#P2-KIAN`, `#P2-SHA`, `#P2-SISHA` (P2-SHA requires P2-SISHA) |

## Exclusion

The exclusion is an `or` of four parts.

1. **`items[0]`, the opening's own 無羊陀火鈴同.** A 四殺 member in Tử Tức excludes the reading. A member that sits only in the opposite palace gives UNRESOLVED (P2-SISHA presence scope).
2. **`items[1]`, the limb 有殺先招祀子居長，親生一二子.** Under P2-SHA, a bare 殺 after 有 means the 四殺 members, which give EXCLUDED. 七殺, 地空, 地劫 and 劫殺 give UNRESOLVED. The limb is never dropped. It is kept whole and disclosed.
3. **`items[2]`, the entry end tail 見羊陀火鈴空劫必克，宜偏室生 (EX-1, entry-level).** Under P2-KIAN, a bare 見 in a tail means presence in the host palace. The adversarial condition S7 makes the J2:601 對宮 instruction a named zone in Tử Tức. So a listed star found only in the opposite palace gives UNRESOLVED and is never dropped. The PAIR_LEVEL alternative is recorded.
4. **`items[3]`, the CO-1 arms.** Tả Phù gives UNRESOLVED (J2:623 破殺, a compound). Lộc Tồn gives UNRESOLVED (J2:627 主孤…諸殺).

Section notices are disclosed in the cohort copy and never encoded as predicates:

- **J2:601:** OD-H5-SCOPE-01 (T-D). Its 殺 stays UNRESOLVED under the SHA carve-out.
- **J2:604:** P2-J2-604. 必然絕祀 is quoted verbatim, the 必然 / 恐 contrast is kept, and its conditions are UNRESOLVED. The luminary arms do not reach Thiên Tướng.

## Not authored

- **有殺 limb as its own unit.** Its condition (四殺 in Tử Tức) always meets the entry-level end tail, so it would evaluate EXCLUDED on every chart where it holds. It is kept as `items[1]` instead.
- **Pair clauses 紫微同… and 武曲同有三人.** These are outside this cell.

## Witnesses

`tools/search-witnesses.mjs --write` produced 9 engine casts. The unit is not registered, because `palace-registry-pins.v1.json` is a shared file. The tool therefore overlays a registration in memory, computed as `registerPalaceUnits.mjs` would compute it. It writes nothing outside this directory.

**State described.** `expected` is the intrinsic (decided-semantics) result of the encoded tree, checked in a second pass with a READY overlay. `registeredToday` records what the registered path computes today with no MDC-P2SETS/1 key active: UNRESOLVED (`P2_DECISION_PENDING`) for every role, by design. The packet is registered as family `tutucd2`; the tool's overlay replaces that registration in memory with one computed from the current build.

| Role | `expected` |
| --- | --- |
| positive | APPLIES |
| excluded_sisha_member | EXCLUDED |
| excluded_khong_kiep | EXCLUDED |
| unresolved_kiep_sat | UNRESOLVED |
| opposite_only_malefic | UNRESOLVED |
| unresolved_support | UNRESOLVED |
| listed_cohost | DOES_NOT_APPLY |
| open_cohost | UNRESOLVED |
| wrong_host | DOES_NOT_APPLY |

## Files

- `units.src.mjs`
- `build-units.mjs` (applies the decision gate and requires-closure)
- `tu-tuc-units.json`
- `witness-inputs.json`
- `tools/search-witnesses.mjs`
- `validate-tu-tuc-d2.mjs` and its test

The cohort is `docs/engineering/release-preparation/tu-tuc-d2-cohort/`.
