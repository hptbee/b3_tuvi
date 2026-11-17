# Supporting Decision Contract — `MDC-SUPGRP/1`

- **Contract ID:** `MDC-SUPGRP/1`
- **Decision Key:** `MDC-SUPGRP/1#SUP-GRP`
- **Status:** `DRAFT_PENDING_LEAD_SELECTION` / `INERT`

## Rules
1. **`SUP-GRP` (`CO_HOST_ONLY`):** A `JOINT` pair/group reading for `stars = [s1, s2, ...]` at `palace` evaluates `MATCH` **only if** every `s_i` in `stars` is present in `palace` on the cast chart (`hostStars.has(s_i)` for all `i`). Otherwise it evaluates `NO_MATCH` / `DOES_NOT_APPLY` (never fires on a single member).
2. **Mandatory Disclosure:** Every unit using `MDC-SUPGRP/1` must disclose in `relationNoticeVi` and `sourceDisclosureVi` that the reading applies only when the named stars co-occupy the same function palace.

## Non-Goals (Explicitly Excluded)
- `COSTAR_RELATION_SCOPE` (major + supporting formations)
- `LIMITED_TEMPORAL` (`Đẩu Quân`, `Thái Tuế`, `Thiên Sứ`, `Thiên Thương`)
- `BRIGHTNESS_OUTSIDE_SUPBR` (`Hỏa`, `Linh`, `Xương`, `Tả`, `Hữu`, `Lộc Tồn`)
- `LIMITED_COMPOUND` (`財福`, `財宅`) and `ODD_TOKEN` (`羊玲`, `羊鈴主`)
- `DZ1485` (`萬曆續道藏` 十八飛星) — hard-excluded (`NON_APPLICABLE_STAR_SYSTEM`)
- `OD-SUP-KV-01` Point 2 (`Thiên Khôi–Thiên Việt` 12 cells) — remains barred
