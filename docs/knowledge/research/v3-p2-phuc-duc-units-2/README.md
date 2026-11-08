# Phúc Đức batch 2: four pair clauses, one per new star × palace cell (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`); AI domain research by Claude (`claude-opus-5-5`); no human, expert or owner decision and no release. Helpers: `../v3-p2-palace-units-lib/lib.mjs`; witnesses: `../v3-p2-palace-units-lib/tools/search-witnesses.mjs <this dir> --write`. Batch 1 (`../v3-p2-phuc-duc-units`) is untouched.

| Unit | J2 | Clause | Pair | Polarity | Exclusion |
| --- | --- | --- | --- | --- | --- |
| `P2:tu_vi:phuc_duc:1` | 790 | 破軍同勞心費力不安 | Tử Vi + Phá Quân (Sửu/Mùi) | unfavourable | own mid-entry tail 加羊陀鈴空劫福薄 (EX-1, applied entry-wide) + co-host Phá Quân tail J2:805 (CO-1) + CO-1 arms |
| `P2:cu_mon:phuc_duc:1` | 801 | 天機同心忙不安 | Cự Môn + Thiên Cơ (Mão/Dậu) | unfavourable | own tail J2:801 + co-host Thiên Cơ tail J2:791 + CO-1 arms |
| `P2:thien_tuong:phuc_duc:1` | 802 | 紫微同快樂 | Thiên Tướng + Tử Vi (Thìn/Tuất) | favourable | own tail J2:802 + co-host Tử Vi tail J2:790 + CO-1 arms |
| `P2:pha_quan:phuc_duc:1` | 805 | 廉貞同辛勤 | Phá Quân + Liêm Trinh (Mão/Dậu) | unfavourable | own tail J2:805 + co-host Liêm Trinh tail J2:797 + CO-1 arms |

Source disagreement (disclosed, never netted): J2:790 Tử Vi entry reads Tử Vi + Phá Quân as 勞心費力不安, while J2:805 Phá Quân entry reads it as 紫微同安樂. Only the Tử Vi side is encoded here.

Not authored (blocked, re-verified against J2:790-814): Thái Dương (J2:793 忌耗 tail → fail closed), Vũ Khúc (J2:794 入廟 grade clause → D-1; 見火鈴星安逸 zone tail), Thất Sát (J2:803 陷地 grade-keyed adverse → D-1), Thiên Phủ (J2:798 耗忌 tail), Thiên Lương (no entry), Thiên Tướng solo opening (no solo support in the palace-family tooling; the pair clause is used instead). Registered by `backend/scripts/registerPalaceUnits.mjs` (family `phucduc2`, wave 5).
