# Tài Bạch: 39 host-configuration status matrix (successor 2)

> Successor of the frozen [STATUS.md](../v3-p2-tai-bach-decisions/STATUS.md), which the research freeze manifest pins and cannot be rewritten. This file supersedes its rows.

> **Update (branch `chinhtinh/tai-bach`, base `feature/chinhtinh` `1fe65288`).** Rows refreshed against the current release: #413 and #418 are merged, so their configurations are RELEASED (10 units, 5 cells, 7 configurations). D-8 S1/S2 (#430, `docs/planning/adoption/M3-D8.adoption.json`) adopts the 11 D8-REG registry conventions (DSP-12, DSP-59, DSP-64, DSP-11, DSP-58, DSP-65, B3-ADJ-v1-016, EX-1, EX-2, EX-4, RD-10) and states what is not decided (S2). It does **not** define the 吉 / 貴 / 四殺 sets (RU.UNDEFINED_SET, A-45, outside D8-REG) and S3 (D8-L-AGREE/2) is not adopted. See "D-8 S1/S2 re-check" below.

> AI research (Claude, claude-opus-5-5). Not an owner decision, editorial verification or release. Base: `main` `bff78e83`. Configurations come from [`host-patterns.json`](../v3-p2-tai-bach-inventory/host-patterns.json) (14 singles, 24 pairs, and the VCD class, which has 24 sub-configurations counted here as 1). Inventory dispositions and clause ids come from [`matrix.json`](../v3-p2-tai-bach-inventory/matrix.json).

## How the mapping was verified
- **RELEASED on main:** the AI release ledger (`docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json`) and `ai-reviews/` on main contain exactly two Tài Bạch units: `P2:tu_vi:tai_bach:1` and `P2:thien_phu:tai_bach:1`. Both conditions are `same_palace [tu_vi, thien_phu]` (`../v3-p2-tai-bach-units/tai-bach-units.json`), so both map to the one pair Tử Vi + Thiên Phủ.
- **PR #413** (`claude/tai-bach-b1-solo`, OPEN) and **PR #418** (`claude/tai-bach-b3-cu-mon-pairs`, OPEN, stacked on #413): read from `v3-p2-tai-bach-units-2/tai-bach-units-2.json` and `v3-p2-tai-bach-units-4/tai-bach-units-4.json` on those branches.
  - `tu_vi:2` = `host_stars [tu_vi] exact`, or Tử Vi + Tham Lang AND `unresolved formation`. It maps to solo Tử Vi; the pair arm is UNRESOLVED and serves nothing.
  - `thien_co:1` = `host_stars [thien_co] exact` and `cu_mon:1` = `host_stars [cu_mon] exact`: solo.
  - `thien_dong:1` = solo Thiên Đồng, or Thiên Đồng + Thái Âm AND `unresolved formation`. It maps to solo; the pair arm serves nothing.
  - `thien_co:2` and `cu_mon:2` = `same_palace [thien_co, cu_mon]`; `thien_dong:2` and `cu_mon:3` = `same_palace [thien_dong, cu_mon]`.
- **PR #416** (CLOSED, withdrawn): `pha_quan:1` = Phá Quân present AND branch ids [1, 7] (solo Phá Quân seats); `pha_quan:2` and `tu_vi:3` = `same_palace [pha_quan, tu_vi]`.
- `P2:thai_am:tai_bach:1/2`, `P2:thien_luong:tai_bach:1` and `P2:tham_lang:tai_bach:1` appear in no repository file or PR branch examined. Their configuration is **UNKNOWN**; they are listed below only against the star, not mapped to a configuration.

## Status legend
| Status | Meaning |
| --- | --- |
| RELEASED | Unit released on main |
| IN PR #413 / IN PR #418 | Unit in an open, unmerged PR (not released) |
| BLOCKED (decision) | Source exists; served units wait on the named owner decision(s) |
| NOT AUTHORED | Inventory marks clause units executable under existing gates; no P2 unit exists on main or in #413/#418 |
| SOURCE-LIMITED | Source located but gives no computable chart condition; no owner decision named |
| NO SOURCE | No source statement for this configuration in J2 財帛宮 |

## Singles (14)
| # | Host | Status | Units / clause ids | Notes |
| ---: | --- | --- | --- | --- |
| 1 | Cự Môn | RELEASED | `cu_mon:1` | L647-4/-5 not in the PR |
| 2 | Liêm Trinh | BLOCKED (D-1, 耗/天空 identity) | L641-1; L641-2; L642-3 | Re-checked: same-entry grade-keyed adverse 陷宮先難後易 (L641-2) keeps L641-1 UNRESOLVED until D-1; end tail 如耗劫天空 needs [耗/天空 identity](../v3-p2-tai-bach-decisions/D-04-KONG-IDENTITIES.md) (audit J) |
| 3 | Phá Quân | BLOCKED (D-1) | `pha_quan:1` (withdrawn #416); L651-1/-2/-3, L652-4 | L652-4 also needs 空劫 identity and [EX-1](../v3-p2-tai-bach-decisions/EX-1-ENTRY-TAILS.md) |
| 4 | Thái Âm | BLOCKED (D-1, D-8) | L644-1/-2/-6 | `thai_am:1/2` configuration UNKNOWN |
| 5 | Thái Dương | BLOCKED (D-1) | L637-1/-2/-4 | L637-4 also D-3 and D-8 |
| 6 | Tham Lang | BLOCKED (D-1) | L645-1/-2/-4 | `tham_lang:1` configuration UNKNOWN |
| 7 | Thất Sát | NO SOURCE | none | Neutral unavailable message ([VCD.md](../v3-p2-tai-bach-decisions/VCD.md) §6) |
| 8 | Thiên Cơ | RELEASED | `thien_co:1` | |
| 9 | Thiên Đồng | RELEASED | `thien_dong:1` | |
| 10 | Thiên Lương | BLOCKED (D-1, D-04, EX-1) | L649-1/-2, L650-2 | `thien_luong:1` configuration UNKNOWN |
| 11 | Thiên Phủ | RELEASED (this PR) | `thien_phu:2` = L643-1 天府富足, L643-2 as its exclusion | Audit J M3 (bare 見 zone) is settled by adopted D8-REG B3-ADJ-v1-016; packet `v3-p2-tai-bach-units-5` |
| 12 | Thiên Tướng | BLOCKED (D-3) | L648-1, L648-5 | L648 tail contains 耗忌 (investigation H C-1) |
| 13 | Tử Vi | RELEASED | `tu_vi:2` | |
| 14 | Vũ Khúc | BLOCKED (空亡 identity; D-3) | L638-1/-2/-3/-6, L639-3 | L639 tail 極怕空亡 (C-2); L638-2 化吉 needs D-3 |

## Pairs (24)
| # | Pair | Status | Units / clause ids | Notes |
| ---: | --- | --- | --- | --- |
| 15 | Cự Môn + Thái Dương | BLOCKED (CO-1, D-1, 未/末 variant) | L637-5, L647-1 | |
| 16 | Cự Môn + Thiên Cơ | RELEASED | `thien_co:2`, `cu_mon:2` | |
| 17 | Cự Môn + Thiên Đồng | RELEASED | `thien_dong:2`, `cu_mon:3` | |
| 18 | Liêm Trinh + Phá Quân | BLOCKED (EX-1, 耗/天空 identity) | L652-3 | Audit J H2: CO-1 Liêm tail 如耗劫天空 |
| 19 | Liêm Trinh + Tham Lang | BLOCKED (生/同 variant) | L641-3, L641-4 | |
| 20 | Liêm Trinh + Thất Sát | BLOCKED (耗/天空 identity, EX-1) | L642-1 | |
| 21 | Liêm Trinh + Thiên Phủ | BLOCKED (D-3) | L643-4 | Also source-limited (廉貞武曲 reading) |
| 22 | Liêm Trinh + Thiên Tướng | BLOCKED (D-3, 耗/天空 identity) | L642-2, L648-4 | |
| 23 | Phá Quân + Tử Vi | BLOCKED (D-1) | `pha_quan:2`, `tu_vi:3` (withdrawn #416); L634-3, L652-2 | |
| 24 | Phá Quân + Vũ Khúc | BLOCKED (空亡 identity, EX-1) | L638-4, L652-1 | Audit J H3 |
| 25 | Thái Âm + Thái Dương | BLOCKED (D-8, D-3) | L637-3, L644-3 | L644-3 executable per H; L637-3 needs D-8/D-3. UNKNOWN whether L644-3 alone can ship |
| 26 | Thái Âm + Thiên Cơ | BLOCKED (CO-1, D-1) | L636-4, L644-4 | |
| 27 | Thái Âm + Thiên Đồng | BLOCKED (D-1) | L644-5 | Re-checked: Thái Âm entry 陷宮成敗不聚 is grade-keyed adverse (R-GRADE) |
| 28 | Thái Dương + Thiên Lương | NO SOURCE | none | No pair clause in J2 (inventory) |
| 29 | Tham Lang + Tử Vi | BLOCKED (D-1) | L645-3 | Re-checked: Tham Lang entry 陷地貧窮 is grade-keyed adverse (R-GRADE) |
| 30 | Tham Lang + Vũ Khúc | SOURCE-LIMITED | L639-2 | |
| 31 | Thất Sát + Tử Vi | BLOCKED (D-8 吉) | L635-3 | |
| 32 | Thất Sát + Vũ Khúc | BLOCKED (空亡 identity) | L639-1 | |
| 33 | Thiên Cơ + Thiên Lương | BLOCKED (CO-1) | L636-3, L650-1 | |
| 34 | Thiên Đồng + Thiên Lương | BLOCKED (D-1) | L640-3, L649-3 | Re-checked: Thiên Lương entry 陷宮辛勤求財度日 is grade-keyed adverse; the pair is released atomically or not at all |
| 35 | Thiên Phủ + Tử Vi | RELEASED | `tu_vi:1`, `thien_phu:1` | |
| 36 | Thiên Phủ + Vũ Khúc | BLOCKED (D-3) | L643-4 | Also source-limited |
| 37 | Thiên Tướng + Tử Vi | BLOCKED (D-3, 耗 identity) | L634-4, L648-2 | Audit J H1: CO-1 Thiên Tướng tail 耗忌 |
| 38 | Thiên Tướng + Vũ Khúc | BLOCKED (空亡 identity, D-3, D-8) | L638-5, L648-3 | |

## VCD (1 class, 24 sub-configurations)
| # | Configuration | Status | Notes |
| ---: | --- | --- | --- |
| 39 | Tài Bạch Vô Chính Diệu | NO SOURCE | Borrowing needs [D-5 S3](../v3-p2-tai-bach-decisions/D-5-S3-VCD-BORROWING.md) (not adopted); neutral unavailable |

## Counts (kept separate)
| Layer | Count |
| --- | ---: |
| Host configurations | 39 (14 + 24 + 1) |
| RELEASED configurations | 1 (Tử Vi + Thiên Phủ) |
| IN PR #413 configurations | 4 (solo Tử Vi, Thiên Cơ, Thiên Đồng, Cự Môn) |
| IN PR #418 configurations | 2 (Cự Môn + Thiên Cơ, Cự Môn + Thiên Đồng) |
| BLOCKED configurations | 23 (singles 7, pairs 16) |
| NOT AUTHORED configurations | 5 (singles 2, pairs 3) |
| SOURCE-LIMITED configurations | 1 |
| NO SOURCE configurations | 3 (Thất Sát solo, Thái Dương + Thiên Lương, VCD) |
| Released P2 units on main | 2 |
| P2 units in open PRs | 8 (#413: 4, #418: 4) |
| P2 units in withdrawn PR #416 | 3 |
| P2 unit ids with UNKNOWN configuration | 4 (`thai_am:1/2`, `thien_luong:1`, `tham_lang:1`) |
| Branch cells | 72 single + 48 pair (from `host-patterns.json` `counts`); per-cell release status is not tracked here (UNKNOWN) |
| Inventory clause units | 75 (+4 rejected) |

A configuration counts as RELEASED or IN PR when at least one unit covers it; that does not mean every clause or branch cell of it is covered.

## D-8 S1/S2 re-check (this PR)
| Item | Before | Now | Why |
| --- | --- | --- | --- |
| Thiên Phủ solo (L643-1, exclusion L643-2) | NOT AUTHORED (audit J M3: 見 zone) | RELEASED, `P2:thien_phu:tai_bach:2` | B3-ADJ-v1-016 adopted (S1); HOST_PLUS_OPPOSITE alternative computed, opposite-only = APPLIES_UNDER_CONVENTION, not served |
| 吉 / 貴 / 四殺 limbs (L635-3, L637-3, L638-3, L638-6, L640-4, L648-3, L635-2, L644-6) | BLOCKED (D-8 sets) | still BLOCKED | RU.UNDEFINED_SET is not a D8-REG id; S1 does not define any set. Most also need D-1 or D-3 |
| 左右 limbs (L635-2, L637-3, L644-6) | DSP-12 not adopted | DSP-12 adopted, still BLOCKED | Each also needs 吉 (undefined set) or 化祿 / 權祿 (D-3) |
| EX-1 standalone end-tail units on solo charts (L636-5, L647-5, L650-2, ...) | BLOCKED (EX-1 not adopted) | chosen form now decides, not authored | Result is APPLIES_UNDER_CONVENTION with ALTERNATIVE_NOT_COMPUTABLE:EX-1/PAIR_LEVEL and EX-1/ENTRY_LEVEL; not a convention-free APPLIES, so not served by the current gateway. L648-5 also D-3; L652-4, L642-3, L639-3 identity |
| Tử Vi + Thất Sát (L635-3) | BLOCKED (D-8 吉) | still BLOCKED | 吉 undefined set |

## Counts after this PR
| Layer | Count |
| --- | ---: |
| RELEASED configurations | 8 (7 + Thiên Phủ solo) |
| RELEASED Tài Bạch units | 11 |
| RELEASED cells (star × Tài Bạch) | 5 (Thiên Phủ × Tài Bạch was already released through `thien_phu:1`) |
| NOT AUTHORED configurations | 0 (Thiên Phủ released; the other four re-classified BLOCKED (D-1), Liêm Trinh also identity) |
| BLOCKED configurations | 27 |
