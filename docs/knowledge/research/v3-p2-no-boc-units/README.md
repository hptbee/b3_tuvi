# Nô Bộc batch 1: three pairs and one solo opening (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`); AI domain research by Claude (`claude-opus-5-5`); no human, expert or owner decision. Source: Juan 2 奴仆宮 (J2:712-736), `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (LF sha256 `b824c61e…`), unauthenticated; rights UNRESOLVED.

| Unit | J2 | Clause | Seat | Own exclusion |
| --- | --- | --- | --- | --- |
| `P2:tu_vi:no_boc:1` | 713 | 天相同得力 | Tử Vi + Thiên Tướng (Thìn/Tuất) | 加擎羊火鈴陀羅欠力 / 加空劫招怨逃走 (EX-1) |
| `P2:thien_phu:no_boc:1` | 719 | 天府得力一呼百諾 | solo (SCOPE-1, D-8a); + Liêm Trinh UNRESOLVED | 加陀羊火鈴空劫多背主，逃走 (EX-1) |
| `P2:thien_phu:no_boc:2` | 719 | 紫微同助主天家 | Thiên Phủ + Tử Vi (Dần/Thân) | same tail (EX-1) |
| `P2:thien_tuong:no_boc:1` | 723 | 紫微同多奴多婢 | Thiên Tướng + Tử Vi (Thìn/Tuất) | 加羊陀火鈴空劫欠力逃走 (EX-1, entry-level) |

## Supporting-star lines J2:727-736 (precondition H4, CO-1)

Re-read one by one (see `lib.mjs`). The arms are co-host exclusions, each conditioned on that supporting star being in Nô Bộc:

- J2:728 文曲…陷宮無分: grade-keyed, so a brightness leaf (R-GRADE). It stays UNRESOLVED until D-1 is adopted.
- J2:729 左輔 and J2:730 右弼 …加羊陀火鈴空劫耗忌: fail closed (UNRESOLVED). 耗 has no fixed referent and is not assumed to be Đại Hao; 忌 needs D-3.
- J2:731 祿存…見羊陀火鈴耗忌欠力: fail closed (UNRESOLVED) for the same reason.

The following are subsumed, because any of the six malefics in Nô Bộc already EXCLUDES:

- the malefic clauses of J2:727 and J2:728;
- J2:732 擎羊, J2:733 陀羅 and J2:734 火星;
- J2:735 鈴星, including its 耗忌 limb, which needs Linh Tinh in the palace.

J2:727 文昌入廟獨守 and J2:729 左輔獨守旺相 are favourable and are disclosed, not encoded. J2:736 鬥君 is annual.

## Filters re-checked

- No 陷/廟/旺 grade, 耗, 忌 or 空亡 operand in J2:713, 719 or 723. 旺主 in J2:713 is a verb and its object ("makes the master prosper"), not a grade, as in the released 天梁奴多旺主 (J2:724).
- Co-host entries agree: Tử Vi 天相同得力 and Thiên Tướng 紫微同多奴多婢; the Tử Vi entry has no clause on Thiên Phủ. Every co-host malefic tail is subsumed.
- No fabricated pair: all three are standard same-palace pairs.
- The released `P2:thien_luong:no_boc:2` is untouched.
- Not taken: entries with grade-keyed adverse clauses (Thiên Cơ, Thái Dương, Vũ Khúc, Liêm Trinh, Thái Âm, Tham Lang, Cự Môn, Phá Quân) and the Thiên Đồng 旺相 opening. These need D-1. The Vũ Khúc pair of J2:719 is also excluded, because its co-host entry opens 武曲旺宮.

The packet is registered as family `noboc1` (`palace: no_boc`) in the Tài Bạch-family registry (`backend/scripts/registerTaiBach.mjs`). Files: `lib.mjs`, `units.src.mjs`, `build-units.mjs`, `witness-inputs.json` (`tools/search-witnesses.mjs <this dir> --write`, 28 engine casts), `validate-no-boc.mjs`.
