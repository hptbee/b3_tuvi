# OD-SRC-TB-01 — Tân Biên evidence text: locator and hash only

- **Decided by:** the product owner, in chat, 2026-11-14.
- **Recorded by:** Claude Code (claude-opus-5-5). It asked the question below and records only the answer; this file does not widen the decision.

## Question put to the owner (verbatim)

> RIGHTS_MATRIX/sources.json say not to commit Tân Biên text verbatim (rights uncertain), but whole Tân Biên sections are already committed as evidence in supporting-luu-ha-1 (§3.54) and supporting-tanbien-pairs-1 (13 sections, my earlier PR). New contextual units (Phá Toái successor, 5 new units) would follow the same evidence pattern. How should Tân Biên evidence text be handled?

Options offered:

1. **"Chỉ locator + hash (Recommended)":** "Từ nay không commit thêm văn bản Tân Biên; bằng chứng mới dùng manifest locator + hash và dựng lại cục bộ từ PDF. Các file đã commit giữ nguyên, ghi rõ là tồn tại trước quyết định, để xử lý sau."
2. "Gỡ cả file đã commit."
3. "Cho phép commit mục ngắn."

## Owner answer (verbatim)

> Chỉ locator + hash (Recommended)

## What this decision means

- **No new Tân Biên text.** From 2026-11-14, no change may add new Tân Biên (Thái Thứ Lang, *Tử Vi Đẩu Số Tân Biên*) source text to the repository.
- **Locator and hash instead.** New evidence uses a committed locator and hash manifest (edition, PDF URL and sha256, page, section, transform, text sha256). The text itself is rebuilt locally from the authorized PDF into the gitignored `.b3/` folders.
- **Files already committed stay as they are.** These Tân Biên evidence files existed before this decision. They are marked as such and are left for a later decision:
  - `supporting-luu-ha-1` §3.54;
  - `supporting-tanbien-pairs-1`;
  - `v3-p2-supporting-*` evidence;
  - `supporting-campaign/source-audit/*` evidence.

## What it does not do

- It does not clear rights or authenticate the source. Both stay `UNRESOLVED`.
- It does not change any release, review or digest.
- It does not decide what happens to the files already committed.
