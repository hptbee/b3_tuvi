# Domain-blocker unblock package: D-3 and the remaining domain blockers (2026-11-15)

> **Status: DRAFT — RESEARCH ONLY, NOT ADOPTED.** Prepared by an AI author (Claude Opus 5.5) from a delegated workstream brief. It records no owner decision, adoption, approval, editorial review or release. Nothing here activates a contract or changes a pin. The per-cell readings are a static reading of Juan 2 against adopted decision scopes. No unit was compiled or evaluated, and no test was run.

Baseline: `origin/main` `e267b36a`. Machine-readable form: [inventory.generated.json](../knowledge/research/chinhtinh-domain-blockers-2026-11-15/inventory.generated.json), produced by [build-inventory.mjs](../knowledge/research/chinhtinh-domain-blockers-2026-11-15/build-inventory.mjs) (`--check` verifies it). Source: `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (J2; unauthenticated transcription, rights not cleared).

## 1. Main finding: the BLOCKED_D3 / BLOCKED_H5 labels are stale

The [coverage matrix](chinhtinh-campaign/COVERAGE_MATRIX.md) takes these 30 classes from `remaining-cells.json`, which was recomputed against `feature/chinhtinh` `643020a5`. That was before the AUTHORITY_V2 lane was switched on (`V3_DOMAIN_AUTHORITY_V2_BASE` `8bb26890`). The generator checks that each record below is present and that its LF sha256 is pinned. On main these decisions are **active**:

| Record | Active keys |
| --- | --- |
| `adoption/v2/M3-D3.ai-delegated.v2.json` | `MDC-D3/1#L-10` (S1, S2, S4: all-profile agreement; bare 忌 = 化忌 as an attributed identification; natal only) |
| `adoption/v2/P2-SETS.ai-delegated.v2.json` | `P2-JI`, `P2-SISHA`, `P2-SHA`, `P2-XIANGSHENG-ZHI`, `P2-HAO`, `P2-KONG`, `P2-KIAN`, `P2-J2-604` (H5), `P2-RECIPROCAL` |
| `adoption/v2/M3-D1-D6.ai-delegated.v2.json` | `MDC-D1-D6/1#D1`, `#DN-COMBINED` (Mệnh only) |
| `adoption/M3-D8.adoption.json`, `M3-D8A.adoption.json` | `D8-REG`, `D8A-SOLO` |

Not active: `MDC-P2BR/1#P2-BR` and `#P2-BR-DN` (implemented in #602 but not adopted), `D8-L-AGREE/2`, `D3-HUA-AGREE`, `D6`.

**D-3 is therefore decided and implemented.** The `createD3Hook` evaluator in `d3TuHoa.js` is wired in `domainContractBatch.js`, L-10 is a P2-reachable key, and released units are already served under it (for example `P2:pha_quan:dien_trach:1`). H5 (J2:604) is decided as P2-J2-604. Across the 30 cells, **no cell is now blocked by D-3 or H5 alone.** For most of them, the real remaining gate is palace brightness.

## 2. Inventory of the 30 cells (static)

"Cleared by" lists active keys that remove a blocker `remaining-cells.json` still lists. "Residual" lists the open questions in §3.

| Cell | Matrix | Cleared by (active) | Residual |
| --- | --- | --- | --- |
| menh:thai_duong | BD3 | L-10, D1, DN-COMBINED, D8A | — (8 READY M3 units blocker-covered: 02a, 04c, 06a, 06b, 08a, 08b, 17, 20a; 08b and 20a lifted by L-10) |
| quan_loc:thai_duong | BD3 | L-10 | — (caveat: J2:740 inheritance, E-3) |
| quan_loc:vu_khuc | BD3 | L-10 | Q-P2BR |
| tat_ach:thai_duong | BD3 | L-10 | Q-P2BR + Q-TD-DN-P2 |
| phu_the:thai_am | BD3 | L-10, HAO, KONG, SISHA | Q-HAOJI |
| huynh_de:thien_dong | BD3 | L-10, SHA, SISHA, KIAN, KONG | Q-P2BR |
| huynh_de:thai_am | BD3 | L-10, KIAN, SISHA, KONG | — (solo seats only) |
| tu_tuc:thai_duong | BH5 | P2-J2-604 | Q-P2BR + Q-TD-DN-P2 |
| tu_tuc:thai_am | BH5 | P2-J2-604 | Q-P2BR |
| menh:that_sat | BOD | D1, D8A, D8-REG | Q-KONG-349 + Q-RPP1 |
| phu_mau:thai_duong | BOD | RECIPROCAL, SISHA, KONG | Q-P2BR + Q-TD-DN-P2 |
| phu_mau:tham_lang | BOD | SHA | Q-P2BR |
| phu_mau:thien_co | BOD | SHA, SISHA, KONG | Q-P2BR |
| phu_mau:thien_luong | BOD | SISHA, KONG, RECIPROCAL | Q-P2BR + Q-J2-833 |
| phuc_duc:that_sat | BOD | — | Q-P2BR + Q-SOLO-P2 |
| dien_trach:thai_duong | BOD | JI, KONG | Q-P2BR + Q-TD-DN-P2 |
| no_boc:liem_trinh | BOD | — | Q-P2BR (E-2: 天同同 pair not encodable) |
| thien_di:liem_trinh | BOD | KIAN | Q-XIONG |
| thien_di:tham_lang | BOD | SISHA, HAO, KONG | Q-SOLO-P2 + Q-XIONG + Q-LIUNIAN |
| tat_ach:vu_khuc | BOD | SISHA | Q-P2BR |
| tat_ach:thien_dong | BOD | L-10, SISHA | — (Đồng-Cự pair) |
| tat_ach:liem_trinh | BOD | RECIPROCAL | Q-P2BR |
| tai_bach:liem_trinh | BOD | HAO, KONG | Q-P2BR |
| tai_bach:pha_quan | BOD | KONG | Q-P2BR |
| tu_tuc:thien_dong | BOD | JI, P2-J2-604 | Q-P2BR |
| phu_the:thien_phu | BOD | KIAN, XIANGSHENG-ZHI | Q-SZ-EXT |
| phu_the:thai_duong | BOD | HAO, SISHA, KONG | Q-P2BR + Q-TD-DN-P2 |
| phu_the:vu_khuc | BOD | JI | Q-XIONG |
| huynh_de:thai_duong | BOD | SHA, SISHA, KONG | Q-P2BR + Q-TD-DN-P2 |
| huynh_de:vu_khuc | BOD | SHA, RECIPROCAL | Q-P2BR |

The cells' bad seats remain bad readings. Every residual arm stays UNRESOLVED and is never dropped. Health, kin and fertility clauses are shown as classical tendencies ("Theo sách ghi"), never as certain predictions.

**Summary:**
- 4 cells have no open decision on the static reading: menh:thai_duong, quan_loc:thai_duong, huynh_de:thai_am and tat_ach:thien_dong. Each still needs a unit, an evaluator run, a fresh AI editorial review and regression.
- 16 cells need exactly one decision.
- 10 cells need two or more.

## 3. Unblock ranking (cells unblocked by one decision alone)

| Rank | Decision | Cells unblocked alone | Cells touched | State |
| --: | --- | --: | --: | --- |
| 1 | **Q-P2BR**: activate `MDC-P2BR/1#P2-BR` | 12 | 20 | The owner answered OD-D1D6-P2-01 / -01a (Q1 = B, strict 閑). Only an adoption record and pin are missing. |
| 2 | **Q-XIONG**: identity of bare 兇 / 兇殺 / 耗殺 | 2 | 3 | Open; P2-SHA leaves these UNRESOLVED |
| 3 | **Q-HAOJI**: 耗忌 in a 加-list, as two members or one compound | 1 | 1 | Open; D-3 record leftUnresolved |
| 3 | **Q-SZ-EXT**: 相生 beyond 寅 (天府, 土) | 1 | 1 | Open; P2-XIANGSHENG-ZHI residue |
| — | **Q-TD-DN-P2**: Thái Dương P2 grade leaves outside Nô Bộc / Tài Bạch | 0 alone (**6 with Q-P2BR**) | 6 | Owner Q3 limited DN to two palaces; only the owner can widen it |
| — | Q-SOLO-P2 (單居 / 獨守 in palaces) | 0 | 2 | Open |
| — | Q-KONG-349 (落空亡, Mệnh Thất Sát) | 0 (1 with Q-RPP1) | 1 | Open |
| — | Q-J2-833 (tail scope, Thiên Lương Phụ Mẫu) | 0 (1 with Q-P2BR) | 1 | Open |
| — | Q-RPP1 (OD-PP-1 co-live, REVISIONS for :19) | — | 1 | Editorial work, not a domain decision |
| — | Q-LIUNIAN (流年 clause) | — | 1 | Out of natal scope (temporal deferred) |

Q-P2BR followed by Q-TD-DN-P2 would clear 18 of the 30 cells at the decision level. That is a ceiling, not a release forecast:
- Strict 閑 seats and contested grades stay UNRESOLVED.
- Under P2-BR-DN, Thái Dương is decided only at 子 or 午 hours.

## 4. Decision packages

### Q-P2BR (12 cells alone; 18 with Q-TD-DN-P2)
- **Question:** Should the recorded owner answer in OD-D1D6-P2-01 / -01a be activated as `MDC-P2BR/1` S1 (and S2)?
- **Evidence:**
  - The owner's answers in `docs/planning/adoption/OD-D1D6-P2-01.decision.md` and `OD-D1D6-P2-01a.clarification.md`.
  - The contract `P2_DECISION_CONTRACT_BRIGHTNESS.md` (spec `p2-brightness-decisions.v1.json` sha256 `b4c68771…`).
  - The code in `d1Brightness.js`, from #602.
- **Need:** an owner-adoption or AI-delegated record for `MDC-P2BR/1`, pinned on the trusted base. This is a coordinator or owner action; this PR does not write it.
- **Effect:** the grade-keyed adverse clauses (陷地 / 陷宮) of these 12 cells become decidable on non-閑, non-contested seats:
  - quan_loc:vu_khuc, huynh_de:thien_dong, huynh_de:vu_khuc;
  - tu_tuc:thai_am, tu_tuc:thien_dong;
  - phu_mau:tham_lang, phu_mau:thien_co;
  - no_boc:liem_trinh;
  - tat_ach:vu_khuc, tat_ach:liem_trinh;
  - tai_bach:liem_trinh, tai_bach:pha_quan.

### Q-TD-DN-P2 (6 cells together with Q-P2BR)
- **Cells:** tat_ach, tu_tuc, phu_mau, dien_trach, phu_the and huynh_de for Thái Dương. It also affects the Thái Dương co-host arms of Thái Âm cells.
- **Readings:**
  - (a) Keep `DN_GRADE_OPEN`, as Q3 currently answers.
  - (b) Widen DN-AGREE/1 + COMBINED to all P2 palaces, decided at 子 / 午 only.
  - (c) Grade Thái Dương P2 leaves by the W2 seat table without a day/night term.
- **Evidence:** J2:164 夜生陷日生廟旺, the edition's only day/night grade rule, which is stated for Mệnh. J2:818 uses the same logic for Phụ Mẫu (P-D notice).
- **AI note:** (b) is the conservative analogue of the adopted Mệnh rule. (c) has no J2 support for dropping the day/night term.

### Q-XIONG (2 cells alone: thien_di:liem_trinh, phu_the:vu_khuc; also thien_di:tham_lang)
- **Locators:** J2:581 兇娶因妻去產, J2:693 三方有兇殺死於外道, J2:696 空劫耗殺.
- **Readings:**
  - (a) Keep UNRESOLVED permanently. The adverse arm cannot be proven absent, so the cells stay closed.
  - (b) 兇殺 = the 四殺 members (擎羊, 陀羅, 火星, 鈴星), like P2-SHA's bare 殺.
  - (c) 兇殺 = 四殺 + 空劫. A wider set, which J2 does not state.
- J2:693 is a mortality-grade clause. Under any reading it may only be shown as a classical warning.

### Q-HAOJI (1 cell: phu_the:thai_am)
- **Locators:**
  - J2:585 加羊陀火鈴空劫耗忌;
  - J2:648 and J2:655, where the same list ends in 耗忌;
  - J2:654 has 家忌, for which the Ming witness reads 耗忌.
- **Readings:**
  - (a) A list. 耗 is 大耗 or 小耗 (P2-HAO, disjunctive, disclosed) and 忌 is 化忌 (L-10).
  - (b) A compound operand that is undefined (the D-3 record's leftUnresolved).
- **AI note:** In all three lines 耗忌 closes a 加-list whose other items are single stars, which favours (a). The 家忌 / 耗忌 variant at J2:654 is the counter-evidence, and it keeps (b) visible.

### Q-SZ-EXT (1 cell: phu_the:thien_phu)
- **Question:** Under SZ-A′, 相生 is decidable only at 寅. There 木 does not generate 土, so 天府相生 (J2:584) can never match. Should 相生 be extended to other branch elements (J2:61-64)?
- **Option (a):** keep SZ-A′; the opening stays closed. The tail 晚娶得諧老 needs its own parse.

### Q-KONG-349 + Q-RPP1 (menh:that_sat)
- The meaning of 落空亡無威力 (J2:349) is open: 地空, Tuần (旬空), Triệt (截路空亡) or 空亡 as a separate star. P2-KONG is P2-only and leaves J2:349 open. 8 READY M3 units are blocker-covered but sit beside this unresolved contrary clause under OD-PP-1. `:19` also needs a REVISIONS successor.

### Q-SOLO-P2, Q-J2-833, Q-LIUNIAN
- **Q-SOLO-P2:** whether 單居 / 獨守 means "no main star co-host" (as HOST-STARS-EXACT/2 does for Mệnh) or "no star at all". Locators: J2:696 and 804.
- **Q-J2-833:** whether the J2:833 tail attaches to the whole Thiên Lương entry or only to the last pair.
- **Q-LIUNIAN:** 流年 stays outside natal scope.

## 5. What was implemented

- **No adopted-but-unimplemented D-3 evaluator gap was found.** L-10, the unassigned-cell guard, the lexical guards (D3-AM2 / D3-AM3), the decadal guard and the profile-pin check are all in `d3TuHoa.js` and wired.
- **Added:** `build-inventory.mjs`, a reusable declarative inventory. It:
  - derives the active decision set from the pinned records with `closeDecisions`;
  - fails if a "cleared by" key is not active;
  - checks the matrix counts (7 / 2 / 21);
  - evaluates Mệnh M3 units with the existing `blockerGroups.unitBlockerCoverage`.
- No mapping was invented. Disputed Tứ Hóa cells (庚 Khoa, 庚 Kỵ, 辛 Quyền, 壬 Khoa) stay UNRESOLVED under L-10.

## 6. Proposed coordinator patches (not applied here)

1. **Coverage matrix.**
   - Problem: `scripts/planning/build-chinhtinh-coverage.mjs` classifies these cells from `remaining-cells.json` (recomputed against `643020a5`), so it does not see AUTHORITY_V2.
   - Proposal: read the active key set as `build-inventory.mjs` does, and reclassify blocker types:
     - D-3 → L-10;
     - H5_J2_604 → P2-J2-604;
     - UNDEFINED_SET 四殺 / 殺 / 吉星 → SISHA / SHA / JI;
     - KIEN_ZONE → KIAN;
     - 耗 → HAO;
     - 空 → KONG;
     - RECIPROCAL → RC.
   - Each reclassification keeps its leftUnresolved residue.
   - Then regenerate COVERAGE_MATRIX.md and refresh `remaining-cells.json` on main.
2. **P2-J2-604 S8 ("on every Tử Tức reading").**
   - Problem: three released Tử Tức records predate the decision and carry no J2:604 notice: `P2:liem_trinh:tu_tuc:1`, `P2:cu_mon:tu_tuc:1` and `P2:thien_luong:tu_tuc:1`.
   - Proposal: REVISIONS successors with fresh AI review, then optionally a `sectionScopeNotices`-style check.
   - Also: the comment in `sectionScopeNotices.js` ("J2:604 is not ruled") is now outdated.
3. **MDC-P2BR/1 adoption record and pin** (Q-P2BR), if the coordinator or owner chooses to record OD-D1D6-P2-01.

## 7. Escalations

- **E-1 (Tứ Hóa stem variants).**
  - Disputed cells:
    - 庚 Khoa: Thái Âm against Thiên Đồng in Ming W1-AI.
    - 庚 Kỵ: Thiên Đồng against Thiên Tướng in Ming W1-AI.
    - 辛 Quyền: Thái Dương against Thiên Lương in T1.
    - 壬 Khoa: Tả Phù against Thiên Phủ in Ming and Qing.
  - Under L-10 these stay UNRESOLVED.
  - Reading them needs a human paleographic read of Ming 冊1 f76L c10 and the 卷五 戌 lists (HW-01, HWF-13, HW31-B-03), plus a T1 archive-scan collation ([OD_D3_TUHOA_DECISION](OD_D3_TUHOA_DECISION.md) L-15 / L-16).
  - Affected cells here: quan_loc:thai_duong and huynh_de:thai_am (辛 Quyền, 壬 Khoa), and the 忌 arms on 庚 charts.
- **E-2 (J2:718).** 廉貞…天同同多奴多婢: Liêm Trinh and Thiên Đồng never share a palace. The likely corruption is unknown (天府同? 天相同?), and no second witness is collated.
- **E-3 (J2:740).** Is 左右昌曲魁鉞同更君科祿權 governed by 太陽入廟 or independent? If governed, quan_loc:thai_duong moves to Q-P2BR + Q-TD-DN-P2.
- **E-4 (J2:585).** 夫同同內助 is most likely 天同同. That is a text variant, not attested by a second witness here.
- **E-5 (scope of Q-TD-DN-P2).** The owner explicitly limited DN to Nô Bộc and Tài Bạch (Q3). Widening it needs the owner, not an AI-delegated record.

TESTS: NOT_RUN — OWNER-DIRECTED DEVELOPMENT MODE.
