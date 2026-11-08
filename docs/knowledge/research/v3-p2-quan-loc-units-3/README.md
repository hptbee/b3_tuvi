# Quan Lộc batch 3: the reciprocal Tử Vi + Phá Quân pair clauses with both mid-entry tails and the CO-1 supporting-star arms (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`); AI domain research by Claude (`claude-opus-5-5`); no human, expert or owner decision and no release. New immutable packet beside the frozen batch-1 packet `../v3-p2-quan-loc-units` and the r2 successor `../v3-p2-quan-loc-units-r2` (their released digests bind their bytes, so they are not extended). Built with `../v3-p2-palace-units-lib`; registered by `backend/scripts/registerPalaceUnits.mjs` (family `quanloc3`, wave 5). Witnesses: `../v3-p2-palace-units-lib/tools/search-witnesses.mjs <this dir> --write` (22 engine casts, ENGINE_CAST_NOT_INDEPENDENT_GOLDEN).

| Unit | J2 | Clause | Pair | Exclusion |
| --- | --- | --- | --- | --- |
| `P2:tu_vi:quan_loc:2` | 738 | 破軍同鬧中安身 (mixed) | Tử Vi + Phá Quân (Sửu/Mùi) | own mid-entry tail J2:738 加羊陀火鈴平常 + co-host Phá Quân mid-entry tail J2:754 加羊陀火鈴平常 (EX-1 mid-entry extension / CO-1, host gate B3-ADJ-v1-016) + CO-1 arms J2:756-763 |
| `P2:pha_quan:quan_loc:4` | 754 | 紫微同宮名振揚 (favourable) | Phá Quân + Tử Vi (Sửu/Mùi) | the same two tails (own J2:754, co-host J2:738) + CO-1 arms J2:756-763 |

CO-1 arms: 文曲 / 左輔 / 右弼 + 羊陀火鈴空劫 EXCLUDED (J2:756-758); 右弼陷宮, 擎羊陷地, 鈴星陷地 brightness leaves UNRESOLVED (D-1 open); 陀羅…加吉星 UNRESOLVED (吉星 undefined); 火星…早年成敗 EXCLUDED (J2:762). Arms that name 羊陀火鈴 are subsumed by the tails.

Why these two are computable: neither entry has a grade-keyed adverse clause, a 耗 / 忌 / 空亡 operand, a 見 zone tail or an end tail; the grade-keyed openings 紫微廟旺… / 破軍廟旺… are favourable and solo-scoped (batch-1 convention). The two clauses read the same chart differently (CSI-D-053, soft reciprocal divergence 鬧中安身 vs 名振揚): each unit discloses the other in its relation notice; neither is merged or netted.

Re-verified against `derived-juan2.txt` J2:737-764 and not authored (blocker): Tử Vi + Thiên Phủ 天府同權貴名利兩全 (co-host J2:745 無羊陀火鈴空耗全美, 耗 identity; 見空劫平常 zone); Tử Vi + Thiên Tướng 天相加內外權貴清正 (co-host J2:750 天相…陷地成敗, D-1); Thiên Phủ (J2:745 耗 / 見空劫; co-host Vũ Khúc 陷宮); Thiên Cơ (J2:739 陷宮退官失職, D-1); Thái Dương (J2:740 太陰同 rejected under Thái Âm 陷地 J2:746, D-1; 科祿權 D-3); Vũ Khúc (J2:742 陷宮及陀鈴劫忌, D-1/D-3); Thiên Đồng (J2:743 陷宮胥更論, D-1); Thái Âm (J2:746 陷地, D-1); Tham Lang (J2:747 陷宮貪汙之官, D-1); Cự Môn (J2:749 陷宮遭悔吝, D-1); Thiên Lương (J2:752 廟午 and co-host 陷宮 clauses, D-1); Phá Quân other pairs (武曲同加權祿 D-3 + Vũ 陷宮; 廉貞同 blocked by J2:744 紫微會三方文職諭, R2).

Files: `units.src.mjs`, `build-units.mjs`, `quan-loc-units.json`, `witness-inputs.json`, `validate-quan-loc.mjs` (+ test).
