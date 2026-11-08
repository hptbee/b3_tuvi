# Nô Bộc batch 2: Thất Sát solo opening (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`); AI domain research by Claude (`claude-opus-5-5`); no human, expert or owner decision. Source: Juan 2 奴仆宮 (J2:712-736), `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (LF sha256 `b824c61e…`), unauthenticated; rights UNRESOLVED. Batch 1 (`../v3-p2-no-boc-units`) is untouched; its `lib.mjs` (tree helpers, CO-1 arms J2:727-736) and `tools/search-witnesses.mjs` are reused unchanged.

| Unit | J2 | Clause | Seat | Own exclusion |
| --- | --- | --- | --- | --- |
| `P2:that_sat:no_boc:1` | 725 | 七殺欺主有剛強之仆，多盜家財 (unfavourable) | solo (SCOPE-1, D-8a); + Tử Vi UNRESOLVED; Vũ Khúc / Liêm Trinh governed by the entry's own pair clauses | 加羊陀火鈴空劫全，難招 (EX-1, entry-level) |

The CO-1 supporting-star arms are those of batch 1 (J2:728 Văn Khúc 陷宮, R-GRADE; J2:729-731 Tả Phù / Hữu Bật / Lộc Tồn 耗忌, fail closed).

## Filters re-checked against the exact characters

- J2:725 has no 陷/廟/旺 grade, no 耗, 忌 or 空亡, no 見 zone, no 吉/貴/四殺 set and no bare 殺 (七殺 is the host's name).
- Every other uncovered Nô Bộc cell is blocked by a grade clause in the host entry (D-1): Thiên Cơ J2:714 入廟/陷; Thái Dương J2:715 入廟旺/陷宮; Vũ Khúc J2:716 旺宮; Thiên Đồng J2:717 旺相 (also 若見空劫); Liêm Trinh J2:718 陷地/入廟; Thái Âm J2:720 廟地/陷地; Tham Lang J2:721 陷地; Cự Môn J2:722 入廟; Phá Quân J2:726 入廟/陷宮.
- Thất Sát's own pair clauses 武曲同背主 and 廉貞欠力 are not authored: their co-host entries carry grade clauses (J2:716 旺宮, J2:718 陷地/入廟).

Registered as family `noboc2` (`palace: no_boc`) in the Tài Bạch-family registry. `witness-inputs.json` comes from `node ../v3-p2-no-boc-units/tools/search-witnesses.mjs <this dir> --write` (7 engine casts plus a VCD chart).
