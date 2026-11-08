# Phu Thê batch 1: four pair clauses, one per newly covered star, with the CO-1 supporting-star arms (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). AI domain research by Claude (`claude-opus-5-5`). No human, expert or owner decision, and no release. Helpers: `../v3-p2-palace-units-lib/lib.mjs`. Witnesses: `../v3-p2-palace-units-lib/tools/search-witnesses.mjs <this dir> --write`. The released `P2:pha_quan:phu_the:*` units are not touched.

| Unit | J2 | Clause | Pair | Polarity | Exclusion |
| --- | --- | --- | --- | --- | --- |
| `P2:liem_trinh:phu_the:1` | 583 | 七殺同亦刑，且欠和 | Liêm Trinh + Thất Sát (Sửu/Mùi) | unfavourable | CO-1 arms only |
| `P2:that_sat:phu_the:1` | 590 | 廉貞主生離 | Thất Sát + Liêm Trinh (Sửu/Mùi) | unfavourable | CO-1 arms only |
| `P2:thien_co:phu_the:1` | 578 | 天梁同宜年長 | Thiên Cơ + Thiên Lương (Thìn/Tuất) | neutral | co-host tail J2:589 (CO-1), own 羊陀火鈴 (subset), CO-1 arms |
| `P2:thien_luong:phu_the:1` | 589 | 天機招美淑 | Thiên Lương + Thiên Cơ (Thìn/Tuất) | favourable | own tail J2:589 (EX-1), co-host 羊陀火鈴 (subset), CO-1 arms |

Release precondition H4 is met by encoding the supporting-star lines J2:592-597 as CO-1 arms. Every arm fails closed (UNRESOLVED) when its star is in Phu Thê:
- J2:592 Văn Xương 不宜陷地: grade (D-1).
- J2:593 Văn Khúc 忌星 / 相生: D-3 / undefined set.
- J2:594 Lộc Tồn 截路空亡 / 相生: 空亡 not adopted.
- J2:596 Kình Dương / Đà La 入廟…陷地: grade.
- J2:597 Hỏa Tinh / Linh Tinh 入廟…陷地: grade.
- J2:595 Tả Phù / Hữu Bật 諧老: an arm only for the two adverse units, where it runs against the clause.

Some lines are not arms. J2:598 魁鉞 carries no 刑克 verdict. J2:599 鬥君 is annual.

The adverse units carry no malefic exclusion. Their own and co-host 羊陀火鈴 tails (主生離, 克三妻) run in the same direction. They are separate readings and are disclosed, not dropped.

Filter re-checks:
- No grade-keyed clause appears in the host or co-host entries.
- No 耗/忌/空亡 operand appears in any applicable tail.
- Both pairs are standard same-palace pairs.
- The Thiên Cơ/Thiên Lương reciprocal clauses differ in polarity (N vs F). They are shown separately with a relation notice.

Files:
- `units.src.mjs`
- `build-units.mjs`
- `phu-the-units.json`
- `witness-inputs.json` (30 engine casts)
- `validate-phu-the.mjs` and its test

Registered by `backend/scripts/registerPalaceUnits.mjs` (family `phuthe1`, compiler wave 5).
