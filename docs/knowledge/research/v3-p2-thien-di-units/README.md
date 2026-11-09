# Thiên Di batch 1: two Tử Vi pairs and two solo openings (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`); AI domain research by Claude (`claude-opus-5-5`); no human, expert or owner decision. Source: Juan 2 遷移宮 (J2:687-711), `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (LF sha256 `b824c61e…`), unauthenticated; rights UNRESOLVED.

| Unit | J2 | Clause | Seat | Own exclusion |
| --- | --- | --- | --- | --- |
| `P2:tu_vi:thien_di:1` | 688 | 天府同出入通達 | Tử Vi + Thiên Phủ (Dần/Thân) | end tail 加羊陀火鈴空劫在外不安靜 (EX-1) |
| `P2:tu_vi:thien_di:2` | 688 | 天相同在外發財 | Tử Vi + Thiên Tướng (Thìn/Tuất) | same tail (EX-1) |
| `P2:thai_duong:thien_di:1` | 690 | 太陽宜出外發福不耐靜守 (whole) | solo (SCOPE-1, D-8a); + Thiên Lương UNRESOLVED | 加羊陀火鈴空劫在外心身不清閑 (EX-1) |
| `P2:thien_dong:thien_di:1` | 692 | 天同出外遇貴人扶持 | solo (SCOPE-1, D-8a) | 加羊陀火鈴空劫在外少遂誌 (EX-1) |

## Supporting-star lines J2:702-710 (precondition H4, CO-1)

Re-read one by one (see `lib.mjs`). Every malefic-triggered adverse clause (J2:702-705, 707-710, including the grade-keyed 擎羊/陀羅 陷地 and 火星獨守 clauses, which need that malefic in Thiên Di) is subsumed: any of the six malefics in Thiên Di already EXCLUDES. Not subsumed: J2:706 祿存…會羊陀火鈴空劫與人多不足意. 會 is a meeting verb (EX-2: elsewhere in tam phương tứ chính is UNRESOLVED); the zone is not encoded, so the arm takes the wider reading and is UNRESOLVED whenever Lộc Tồn is in Thiên Di. J2:702 文昌…小人不足 is disclosed, not encoded (it does not run against these readings; Quan Lộc r2 J2:757 precedent). J2:711 鬥君 is annual.

## Filters re-checked

- No 陷/廟/旺, 耗, 忌 or 空亡 operand in J2:688, 690, 692 or the co-host entries J2:694 and 698.
- Co-host entries agree (同紫微發福, 紫微同吉利). The Thiên Tướng clause 廉貞同加羊陀火鈴招是非小人不足, read entry-level, is subsumed.
- No fabricated pair: the two pairs are standard same-palace pairs.
- Not taken from the shortlist: the Thái Âm pairs (J2:689, 690). The co-host Thái Âm entry has the grade-keyed 陷宮招是非 (J2:695), so they fail closed.

The packet is registered as family `thiendi1` (`palace: thien_di`) in the Tài Bạch-family registry (`backend/scripts/registerTaiBach.mjs`). Files: `lib.mjs`, `units.src.mjs`, `build-units.mjs`, `witness-inputs.json` (`tools/search-witnesses.mjs <this dir> --write`, 26 engine casts), `validate-thien-di.mjs`.
