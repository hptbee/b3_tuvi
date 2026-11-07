# Phúc Đức batch 1: four favourable pair clauses with the CO-1 supporting-star arms (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`); AI domain research by Claude (`claude-opus-5-5`); no human, expert or owner decision and no release. Helpers: `../v3-p2-palace-units-lib/lib.mjs` (palace-parametric); witnesses: `../v3-p2-palace-units-lib/tools/search-witnesses.mjs <this dir> --write`.

| Unit | J2 | Clause | Pair | Exclusion |
| --- | --- | --- | --- | --- |
| `P2:thien_co:phuc_duc:1` | 791 | 天梁同享福 | Thiên Cơ + Thiên Lương (Thìn/Tuất) | own tail 加羊陀火鈴空劫奔走不得寧靜 (EX-1) + CO-1 arms |
| `P2:thien_dong:phuc_duc:1` | 796 | 天梁同清閑快樂 | Thiên Đồng + Thiên Lương (Dần/Thân) | CO-1 arms only (no tail on either side; no Thiên Lương entry) |
| `P2:thien_dong:phuc_duc:2` | 796 | 太陰同享福 | Thiên Đồng + Thái Âm (Tý/Ngọ) | co-host Thái Âm tail J2:799 (CO-1) + CO-1 arms |
| `P2:thai_am:phuc_duc:1` | 799 | 天同同安靜無憂 | Thái Âm + Thiên Đồng (Tý/Ngọ) | own tail J2:799 (EX-1) + CO-1 arms |

Release precondition H4: the supporting-star lines J2:806-814 are encoded as CO-1 arms (Quan Lộc r2 pattern):
- J2:807-809 Tả Phù / Hữu Bật / Lộc Tồn + any of 羊陀火鈴空劫 in Phúc Đức → EXCLUDED (host gate B3-ADJ-v1-016; opposite-only → APPLIES_UNDER_CONVENTION).
- J2:813 火星欠安勞力辛勤, J2:814 鈴星勞苦 → EXCLUDED when present.
- J2:806 文昌 陷地遇羊陀火鈴空劫, J2:811 擎羊 陷宮, J2:812 陀羅 陷地 → brightness leaves (R-GRADE, D-1 open) → UNRESOLVED.
- Not arms: J2:810 魁鉞 (no adverse verdict); J2:815-816 annual/period.
- Where a six-malefic tail applies, every arm is subsumed (kept for traceability, never decisive).

Filter re-checks: no grade-keyed adverse clause in the host or co-host entries (Thái Âm 入廟享福快樂 is favourable, solo-scoped); no 耗/忌/空亡 operand in any applicable tail (J2:793 忌耗 belongs to the Thái Dương entry; J2:798 耗忌 to Thiên Phủ); all pairs are standard same-palace pairs; reciprocal Đồng–Âm clauses have the same polarity and are shown separately.

Files: `units.src.mjs`, `build-units.mjs`, `phuc-duc-units.json`, `witness-inputs.json` (31 engine casts), `validate-phuc-duc.mjs` and its test. Registered by `backend/scripts/registerPalaceUnits.mjs` (family `phucduc1`, compiler wave 5).
