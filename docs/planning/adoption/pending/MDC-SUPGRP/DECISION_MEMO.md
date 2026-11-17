# Decision Memo — `MDC-SUPGRP/1` (Supporting Pair/Group Co-Host Attribution)

## 1. Problem Statement
Out of **111 `BLOCKED_WITH_EVIDENCE`** cells in Wave 6 (`118` in Wave 7), **17** W3/W4 cells are blocked by `JOINT` pair/group attribution (`Khốc–Hư` × `Mệnh`/`Phụ Mẫu`, `Tả–Hữu` × `Phu Thê`/`Tài Bạch`, `Kình–Đà` × `Phu Thê`/`Tử Tức`, etc.). Without an explicit owner ruling, `JOINT` pair clauses remain unencodable even when all named stars co-occupy the target palace.

## 2. Exact Owner Choices
- **Q1 (`SUPGRP-ATTR`):**
  - **Option A (Recommended — `CO_HOST_ONLY`):** A `JOINT` pair/group palace clause fires **only** when every named star of the pair/group simultaneously occupies that function palace on the chart, with mandatory joint-reading disclosure.
  - **Option B (`CO_HOST_OR_UNRESOLVED`):** Same runtime rule as Option A; explicitly marks never-co-occupying pairs (`Kình–Đà`, `Khôi–Việt`) as `DOES_NOT_APPLY` / `UNRESOLVED` for single-palace `JOINT` rules.
  - **Option C (Keep current bar):** Do not encode any `JOINT` palace units (`0` unlocked).
- **Q2 (`SUPGRP-SCOPE`):** Restrict strictly to co-hostable classical pairs (`Tả Hữu`, `Xương Khúc`, `Khốc Hư`, `Hỏa Linh`, `Không Kiếp`, `Tam Thái–Bát Tọa`, `Ân Quang–Thiên Quý`, `Thai Phụ–Phong Cáo`, `Long Phượng`, `Cô Quả`).
- **Q3 (`OD-SUP-KV-01` Point 2):** Confirm `OD-SUP-KV-01` Point 2 (`Thiên Khôi–Thiên Việt` 12 cells) remains barred unless explicitly amended.
- **Q4 (Adoption Posture):** Delegated (`AUTHORITY_V2.scope-supgrp.staged.json`), direct `b3.owner-adoption/1`, or keep `DRAFT_PENDING_LEAD_SELECTION` / `INERT`.

## 3. Structural Findings & Fail-Closed Guardrails
- `Kình Dương–Đà La` and `Thiên Khôi–Thiên Việt` **never co-occupy** the same palace in B3 placement (`Lộc Tồn ± 1`, `Khôi–Việt` opposite/non-co-host). Under `CO_HOST_ONLY`, they never fire at runtime.
- `DZ1485` (`萬曆續道藏` 十八飛星, 〈定諸宮分合〉) uses a different 18-star system with severe name clashes (`死符=天刑`) and is **hard-excluded** (`NON_APPLICABLE_STAR_SYSTEM`).
