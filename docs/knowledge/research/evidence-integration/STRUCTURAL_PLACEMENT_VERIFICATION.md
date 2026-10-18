# Structural placement verification

## What was checked

PR #81's [`structural-colocation.mjs`](../vietnamese-source-verification/structural-colocation.mjs) samples 74,064 charts from B3's engine. A finite sample showing "NEVER" is not a proof. This checkpoint therefore adds an **exhaustive derivation** that does not depend on sampling: [`structural-derivation.mjs`](structural-derivation.mjs), with output in [structural-derivation-output.json](structural-derivation-output.json).

## Method

1. **Independent rule encoding.** Offsets are hand-encoded from the classical placement verses as reproduced in an iztro documentation page retained in B3 ([review-context.txt](../fortune/modern-minor/review-context.txt), line 57). That page is the same transmission lineage as W2, not an independent classical text.
   - 安紫微諸星訣「紫微逆去天機星，隔一太陽武曲辰，連接天同空二宮，廉貞居處方是真」 gives 紫微 0, 天機 −1, 太陽 −3, 武曲 −4, 天同 −5, 廉貞 −8.
   - 安天府諸星訣「天府順行有太陰，貪狼而後巨門臨，隨來天相天梁繼，七殺空三是破軍」 gives 天府 0, 太陰 +1, 貪狼 +2, 巨門 +3, 天相 +4, 天梁 +5, 七殺 +6, 破軍 +10.
   - 天府 is the mirror of 紫微 across the 寅–申 axis. The verses do **not** state this rule; it is taken from standard practice and from the engine (`thienPhuPos = fixChi(18 - tuViPos)`, checked textually by the validator).
2. **Cross-check against the engine's tables.** The hand-encoded offsets equal `backend/src/data/tuviRing.json` / `phuRing.json` (`offsetsAgree: true`). The mirror formula equals the engine's `thienPhuPos = 18 − tuViPos` (`mirrorAgrees: true`). The engine was not executed for this step and not modified.
3. **Exhaustion.** All fourteen major stars are fixed relative to 紫微, so there are exactly 12 major-star layouts (one per 紫微 branch). Enumerating the 12 is a complete proof **for this placement rule**.
   - 三方四正 is tested as offsets {0, +4, +6, +8} from the first star's palace.

## Results (exhaustive, 12/12 configurations)

| Pair | Same palace | In 三方四正 | 74,064-chart sample (PR #81) | Agreement |
| --- | --- | --- | --- | --- |
| Thiên Đồng + Thái Dương | NEVER | **never** | NEVER; meeting never | ✓ |
| Thiên Đồng + Thái Âm | Tý, Ngọ | yes | Tý, Ngọ | ✓ |
| Thiên Đồng + Thiên Lương | Dần, Thân | yes | Dần, Thân | ✓ |
| Thiên Đồng + Cự Môn | Sửu, Mùi | yes | Sửu, Mùi | ✓ |
| Cự Môn + Thiên Lương | NEVER | **never** | NEVER | ✓ |
| Cự Môn + Thái Âm | NEVER | **never** | NEVER | ✓ |
| Thiên Cơ + Thiên Lương | Thìn, Tuất | yes | Thìn, Tuất | ✓ |
| Thiên Cơ + Cự Môn | Mão, Dậu | yes | Mão, Dậu | ✓ |
| Thiên Cơ + Thái Âm | Dần, Thân | yes | Dần, Thân | ✓ |
| Tử Vi + Thiên Cơ | NEVER | **never** | NEVER; meeting never | ✓ |
| Tử Vi + Thiên Đồng | NEVER | **never** | NEVER | ✓ |
| Tử Vi + Thiên Phủ | Dần, Thân | yes | Dần, Thân | ✓ |
| Tử Vi + Thiên Tướng | Thìn, Tuất | yes | Thìn, Tuất | ✓ |
| Thiên Tướng + Liêm Trinh | Tý, Ngọ | yes | Tý, Ngọ | ✓ |

The sample spells Tý as "Tí" (engine label). Same branch.

## Review of the sampling script

- **Coverage:** it keeps one chart in seven; the derivation shows that this is irrelevant because only the 紫微 position matters, and the sample reaches all 12 (its branch sets equal the exhaustive ones).
- **Extraction:** substring match on `majorStars` labels such as "Thái Âm (M)". No label is a substring of another star's label. Correct.
- **Indexing and geometry:** boxes 1..12 with wrap `((i-1+off)%12)+1`; offsets {0,4,6,8}. Correct.
- **Hidden assumption:** the sample depends on the engine. The derivation removes that dependency and confirms the engine's ring tables match the verse.

## Scope of the conclusion

- These are statements about the **standard 14-star placement** (the verse and the engine agree). Under that rule each NEVER is **proven**, not just sampled.
- They show whether a written *same-palace* or 三方四正 relation is possible. They do **not** say what a historical author meant (for example a looser 會/見 relation, a different school's placement, or a scribal operand). They are not historical evidence about which wording is original.
- New, stronger facts beyond PR #81: Cự+Lương, Cự+Âm and Tử+Đồng are not even in each other's 三方四正.
