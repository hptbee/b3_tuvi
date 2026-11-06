# Tài Bạch batch 4: the Cự Môn pairs read from both entries (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`); AI domain research by Claude (`claude-opus-5-5`); no human, expert or owner decision and no release. Earlier packets are not edited; helpers come unchanged from `../v3-p2-tai-bach-units-2/lib.mjs`.

| Unit | J2 | Clause | Pair | Exclusion |
| --- | --- | --- | --- | --- |
| `P2:thien_co:tai_bach:2` | 636 | 巨門同鬧中求取 | Thiên Cơ + Cự Môn (Mão/Dậu) | six malefics: own tail 加羊陀火鈴空劫一生有成有敗 (EX-1) and Cự Môn tail 加羊陀火鈴空劫破財多端 (CO-1) |
| `P2:cu_mon:tai_bach:2` | 647 | 天機同財氣生身，所作不一 | Cự Môn + Thiên Cơ | same two tails |
| `P2:thien_dong:tai_bach:2` | 640 | 巨門同財氣進退 | Thiên Đồng + Cự Môn (Sửu/Mùi) | own tail 加四殺空劫或九流人生財成家 (EX-1, fail-closed) and Cự Môn tail (CO-1) |
| `P2:cu_mon:tai_bach:3` | 647 | 天同同白手成家 | Cự Môn + Thiên Đồng | Cự Môn tail (EX-1) and Thiên Đồng tail (CO-1) |

- The six malefics are host-gated (B3-ADJ-v1-016); HOST_PLUS_OPPOSITE makes an opposite-only malefic APPLIES_UNDER_CONVENTION (not served).
- CO-1 supporting-star arms J2:653-656 (Văn Xương 陷地, Văn Khúc 家忌, Tả Phù / Hữu Bật / Lộc Tồn 耗忌) are UNRESOLVED when present; J2:657-660 are subsumed.
- 九流人吉 after 天同同白手成家 is a note about the person (NOT_CHART_FACT): not encoded, disclosed.
- EX-1 PAIR_LEVEL is never decisive here (the co-host tail lists the same six stars) and is disclosed as not computable.

Files: `units.src.mjs`, `build-units.mjs`, `tai-bach-units-4.json`, `witness-inputs.json` (from `../v3-p2-tai-bach-units-2/tools/search-witnesses.mjs <this dir> --write`), `validate-tai-bach-4.mjs` and its test.
