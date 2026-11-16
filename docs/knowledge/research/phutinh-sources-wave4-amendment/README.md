# P0 Append-Only Amendment to Wave 4 Source Attribution (2026-11-17)

> **Status:** P0 Attribution Correction (`preserveFrozenHistory: true`). Frozen files in `docs/knowledge/research/phutinh-sources-wave4/` are untouched.

## 1. Finding & Correction
- Four `co_than` records (`co_than:tu_tuc`, `co_than:phu_the`, `co_than:phu_mau`, `co_than:dien_trach`) in PR #688 misattributed clauses from Wikisource 《紫微斗數全書》 卷一〈諸星問答論·問七殺星所主若何？〉 (`實成敗之孤辰... 在子息，而子息孤單；居夫婦而鴛衾半冷。會刑囚於田宅、父母，刑傷父母`) to Cô Thần (`co_than`).
- In that passage, `孤辰` is an epithet for **Thất Sát (`that_sat`)**, not the supporting star `co_than`.
- All 4 `co_than` cells are **retracted back to `NO_SOURCE`** (`225 -> 221` `SOURCE_RESEARCHED`; `723 -> 727` `NO_SOURCE`) and their 2 prepared cohorts (`P2:co_than:tu_tuc:1`, `P2:co_than:phu_the:1`) are **quarantined** (`QUARANTINED_WRONG_STAR_SUBJECT_THAT_SAT`).
- Nothing is transferred into Chính Tinh (`Codex` owns Chính Tinh).

## 2. Full 17-Record Audit
- **4 retracted:** `co_than:tu_tuc`, `co_than:phu_the`, `co_than:phu_mau`, `co_than:dien_trach`.
- **13 verified valid (with existing blockers preserved):** `thien_hinh:phu_mau`, `thien_hinh:huynh_de`, `thien_khoc:menh`, `thien_hu:menh`, `thien_khoc:phu_mau`, `thien_hu:phu_mau`, `thien_thuong:menh`, `thien_su:menh`, `quan_phu_1ee7:thien_di`, `dai_hao:dien_trach`, `huu_bat:dien_trach`, `kiep_sat:tu_tuc`, `thai_tue:thien_di`.
