# Điền Trạch batch 4: three solo openings and the Thiên Lương + Thiên Cơ pair clause (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`); AI domain research by Claude (`claude-opus-5-5`); no human, expert or owner decision and no release. New immutable packet beside the frozen batch-1 and batch-3 packets (`../v3-p2-dien-trach-units`, `../v3-p2-dien-trach-units-3`). The exclusion builder and the CO-1 supporting-star arms J2:780-787 (release precondition H4) are batch 1's; the solo seat gate (SCOPE-1, D-8a S1) is the Huynh Đệ batch-1 form. Witnesses: `tools/search-witnesses.mjs --write` (30 engine casts).

| Unit | J2 | Clause | Seat | Exclusion |
| --- | --- | --- | --- | --- |
| `P2:tu_vi:dien_trach:1` | 766 | 紫微茂盛自置旺相 (favourable) | Tử Vi alone (Tý/Ngọ); Thiên Phủ / Tham Lang / Thất Sát seats UNRESOLVED | own tail 加羊陀火鈴空劫，有置有去 (EX-1) + CO-1 arms |
| `P2:thien_co:dien_trach:1` | 767 | 天機退祖新創置 (mixed, both limbs kept) | Thiên Cơ alone (every co-host is read by the entry) | CO-1 arms only (the entry has no tail) |
| `P2:thien_phu:dien_trach:1` | 773 | 天府田園茂盛，守祖自置旺相 (favourable) | Thiên Phủ alone; Liêm Trinh / Vũ Khúc seats UNRESOLVED (廉貞武曲同 not split) | own end tail 見羊陀火鈴空劫更少，有成敗 (EX-1, host gate) + CO-1 arms |
| `P2:thien_luong:dien_trach:1` | 778 | 天機同不見羊陀火鈴空劫，終有田宅 (favourable) | Thiên Lương + Thiên Cơ (Thìn/Tuất) | own 不見 condition over the six malefics (host gate) + CO-1 arms |

Disclosed, not merged: the co-host Thiên Cơ clause for the same pair, J2:767 天梁同有置晚年富 (favourable, a different reading). Open disputes touching these lines: DSP-19 (得左右昌曲 belongs to the 天相同 clause, not encoded) and DSP-20 (origin coding KEEP / SELF / LEAVE; the units state their own wording only).

## Cells not taken (re-verified against derived-juan2.txt J2:766-787)

- **Thái Dương J2:768**: 太陽入廟得祖業 and 陷地逢羊陀火鈴空劫全無 are grade-keyed (D-1); the 巨門同 pair also meets co-host Cự Môn 陷地無分 (J2:776); 太陰同加吉星 has an undefined set.
- **Vũ Khúc J2:769-770**: 單居旺地 / 陷地 (SOLO-DEF, D-1) governs the entry; 破軍大耗同 has 耗.
- **Thiên Đồng J2:771**: end tail 加羊陀火鈴空忌全無 has 忌 (D-3) and a bare 空.
- **Thái Âm J2:774**: 太陰入廟田多，陷地加忌 (D-1, D-3).
- **Tham Lang J2:775**: 貪狼陷宮退祖一世田少，廟旺有祖業 (D-1).
- **Cự Môn J2:776**: 巨門廟旺橫發置買，陷地無分 (D-1).
- **Phá Quân J2:779**: end tail 耗忌全無 (耗 identity, 忌 D-3).
- **Thất Sát**: no host entry in 田宅宮.

Files: `units.src.mjs`, `build-units.mjs`, `dien-trach-units.json`, `witness-inputs.json`, `tools/search-witnesses.mjs`, `validate-dien-trach.mjs` (+ test). Registered by `backend/scripts/registerPalaceUnits.mjs` (family `dientrach4`, wave 5).
