# Thiên Di batch 2: four solo openings (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). This is AI domain research by Claude (`claude-opus-5-5`); no human, expert or owner decided anything here. The source is Juan 2 遷移宮 (J2:687-711), `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (LF sha256 `b824c61e…`). It is unauthenticated, and rights are UNRESOLVED. The batch-1 packet `v3-p2-thien-di-units` is frozen and has not been edited.

| Unit | J2 | Clause | Mode | Malefics in Thiên Di | Open co-hosts (UNRESOLVED) |
| --- | --- | --- | --- | --- | --- |
| `P2:thien_co:thien_di:1` | 689 | 天機出外遇貴居家有是非 (MIXED, both limbs kept) | EX4 | 羊陀火鈴 EXCLUDED (own tail 加羊陀火鈴在外多是非身不安靜) | none (巨門/天梁/太陰 listed) |
| `P2:cu_mon:thien_di:1` | 697 | 巨門出外勞心不安，與人不足多是非 (UNFAVOURABLE) | OPEN | six UNRESOLVED (tail 愈甚 intensifies; not an exclusion) | Thái Dương, Thiên Cơ, Thiên Đồng |
| `P2:thien_tuong:thien_di:1` | 698 | 天相出外貴人提撕 | EX4 | 羊陀火鈴 EXCLUDED (tail in 廉貞同 limb, read entry-level; PAIR_LEVEL alt.) | none |
| `P2:thien_luong:thien_di:1` | 699 | 天梁出外近貴貴人成就 | OPEN | six UNRESOLVED (no tail) | Thái Dương |

**EX4.** The own tail names four malefics and no 空劫, so Địa Không or Địa Kiếp alone APPLIES. The CO-1 arm J2:702 文昌 / J2:705 右弼 加…空劫 is not subsumed: Văn Xương or Hữu Bật together with Không or Kiếp is UNRESOLVED. **OPEN.** With no exclusion-type tail, the malefic CO-1 lines are live. J2:707 and J2:708 are grade-keyed (陷地/入廟, D-1 not adopted). Any of the six malefics is therefore UNRESOLVED, never EXCLUDED, and is never served as a milder reading. Every unit carries the J2:706 Lộc Tồn 會 arm (UNRESOLVED on presence), as in batch 1.

## Cells not taken (re-verified against derived-juan2.txt)

- **Thái Âm J2:695**: 入廟…陷宮招是非 is grade-keyed (D-1). It also blocks every Thái Âm pair (J2:689 太陰同, 690, 692).
- **Phá Quân J2:701**: 入廟在外崢嶸 is grade-keyed (D-1). The tail 加文昌文曲武曲相會 uses the meeting verb 會. It also blocks the Tử Vi + Phá Quân pair (J2:688).
- **Tham Lang J2:696**: the tail 加羊陀火鈴空劫耗殺流年遭兵劫掠 has 耗 and a bare 殺 (both undefined) and is annual (流年). 廉貞同加四殺 is an undefined set. The entry-level tail cannot be dropped.
- **Thiên Phủ J2:694**: the source comma splits 扶，持, so the clause boundary is unsafe. There is no own tail. The Liêm Trinh / Vũ Khúc pair inherits J2:693 三方有兇殺死於外道 (兇殺 undefined, a mortality reading) and the adverse Vũ Khúc opening.
- **Pairs with Liêm Trinh** (J2:693 兇殺, 三方, 死於外道) are not taken.
- **Pairs whose two entries read differently** are not taken, for example 天梁 + 天機 (J2:689 出外稱意 vs J2:699 藝術途中走). Two readings are never concatenated.

Files: `lib.mjs`, `units.src.mjs`, `build-units.mjs`, `witness-inputs.json` (`tools/search-witnesses.mjs <this dir> --write`, 31 engine casts) and `validate-thien-di-2.mjs`. The packet is registered as Tài Bạch-registry family `thiendi2` (`palace: thien_di`).
