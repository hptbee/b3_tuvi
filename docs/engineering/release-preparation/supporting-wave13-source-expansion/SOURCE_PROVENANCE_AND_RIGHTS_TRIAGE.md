# Wave 13 Source Provenance, Edition Collation & Rights Triage

> **Governance Lock (`RELEASE_GOVERNANCE_V2.md`):** `authenticatedSourcesCount: 0`, `clearedRightsCount: 0`, `releasedCount: 0`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `publication: "WITHHELD"`.

## 1. Source Stream Breakdown (25 Verified Cells)

- **`NAJ_W1` (Ming woodblock `子060-0001`):** `6` cells (`thien_la:menh`, `dia_vong:menh`, `thai_tue:tai_bach`, `thai_tue:quan_loc`, `thien_khoi:thien_di`, `thien_viet:thien_di`). Single-pass AI transcriptions on disk; `expertVerified: false`.
- **`TOAN_THU_J2` (`derived-juan2.txt`):** `11` cells (`dai_hao` / `tieu_hao` across `phu_the`, `tu_tuc`, `tai_bach`, `no_boc`, `phuc_duc`, plus `tieu_hao:dien_trach` proving `耗 != 破軍`).
- **`TOAN_THU_WIKISOURCE_J1` (`oldid=7913704`, `sha1=b13e1db3...`):** `4` cells (`tam_thai:menh`, `bat_toa:menh`, `dai_hao:phu_mau`, `tieu_hao:phu_mau`).
- **`TOAN_THU_WIKISOURCE_J2` (`oldid=1963110`, `sha1=0e567caa...`):** `2` cells (`hong_loan:phu_the` collated with `w1_juan3_f79_C.txt:8-9`, and `dau_quan:menh` completing 12/12 `dau_quan` cells).
- **`TOAN_THU_QING_QA` (`qa-ziwei-excerpt.txt` / `qa-duong-excerpt.txt`):** `2` cells (`tam_thai:quan_loc`, `bat_toa:tu_tuc`).

## 2. Open Owner, Rights & Domain Gates

| Gate ID | Required Actor | Cells | Scope |
| :--- | :--- | ---: | :--- |
| `GATE-RIGHTS-IZTRO-01` | Owner / Legal | `11` | 11 Wave 13 Hao cells backed by derived-juan2.txt (iztro MIT LICENSE vs page footer conflict) |
| `GATE-RIGHTS-WIKISOURCE-02` | Owner / Legal | `8` | 8 Wave 13 cells backed by Wikisource pinned revisions 7913704 / 1963110 or Qing QA excerpts (CC BY-SA 3.0/4.0 + GFDL) |
| `GATE-PLATE-NAJ-03` | Human Paleographer + Owner | `6` | 6 Wave 13 Ming NAJ W1 cells (CC0/NAJ secondary use metadata; single-pass AI transcriptions, expertVerified: false) |
| `GATE-P2-HAO-IDENTITY-05` | Owner / Domain Governance | `13` | All 13 Đại Hao / Tiểu Hao cells (bare 耗 token binding between dai_hao vs tieu_hao; J2:779 proves 耗 != 破軍) |
| `GATE-BRANCH-LOCUS-LAVONG-06` | Owner / Domain Governance | `2` | thien_la:menh & dia_vong:menh (fixed branch seat 辰/戌 vs supporting star entity mapping + cohost/temporal split) |
| `GATE-D7-TEMPORAL-SCOPE-07` | Owner / Domain Governance | `4` | dau_quan:menh, thai_tue:tai_bach, thai_tue:quan_loc, hong_loan:phu_the (MDC-D7/1 temporal/age-threshold boundary) |
| `GATE-BAT-TOA-SOLO-COLLATION-08` | Owner / Domain Governance | `1` | bat_toa:tu_tuc (Qing-only solo 八座 in 問太陽 without 三台; Ming collation pending) |

## 3. Rejected Outcome-Only Leads & Quarantined Systems

| Rejection ID | Target | Category | Reason |
| :--- | :--- | :--- | :--- |
| `W13-REJ-01` | `bat_toa:quan_loc` | `GR_04_COURT_RANK_AND_OUTCOME_ONLY` | EX-FF-05/GR-04 bars court-rank idiom 則三臺八座矣, and 武職論 explicitly names 坐命 (menh), not 官祿宮 (career outcome != hosting palace). |
| `W13-REJ-02` | `thien_khoi:tat_ach` | `OUTCOME_DOMAIN_NO_NAMED_PALACE` | 痼疾尤多 is an illness outcome, not a named functional palace 疾厄宮; rejected independently by Tracks A1-W1, A1-Qing, and Phase E Verifier. |
| `W13-REJ-03` | `thien_viet:tat_ach` | `OUTCOME_DOMAIN_NO_NAMED_PALACE` | Symmetric with thien_khoi:tat_ach; outcome != 疾厄宮 host placement. |
| `W13-REJ-04` | `thien_ma:thien_di` | `OUTCOME_DOMAIN_NO_NAMED_PALACE` | 遠郡 / 終身奔走 are mobility/wealth outcomes without explicit 遷移宮 host placement. |
| `W13-REJ-05` | `thien_ma:tat_ach` | `OUTCOME_DOMAIN_NO_NAMED_PALACE` | 災病 is a health outcome under 身命 / 流年 transit, not a natal 疾厄宮 host clause. |
| `W13-REJ-06` | `thien_khoc:tat_ach` | `OUTCOME_DOMAIN_NO_NAMED_PALACE` | 有疾人 is an outcome under 天刑守命身, not a 疾厄宮 placement clause. |
| `W13-CONTAM-01` | `DZ1485_CTEXT_WIKISOURCE_18_FLYING_STARS` | `DIFFERENT_STAR_SYSTEM_BARRED` | Confirmed 18-flying-star system with incompatible placement formulas (e.g. 三台起戌/八座起辰); strictly barred per EX-CONTAM-01 and MDC-SUPGRP/1. |
