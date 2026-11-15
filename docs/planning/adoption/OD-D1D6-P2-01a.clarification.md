# OD-D1D6-P2-01a — Clarification of Q1b (閑 seats) in OD-D1D6-P2-01

- **Decided by:** the product owner, in chat, 2026-11-15. It clarifies [OD-D1D6-P2-01](OD-D1D6-P2-01.decision.md) Q1b.
- **Recorded by:** Claude Code (claude-opus-5-5). The question and the answer are copied exactly as given; nothing is added.

## Question put to the owner (verbatim)

> Q1b nói "Các vị trí mang nhãn 閑 giữ UNRESOLVED". Code hiện tại: tại ô có 閑, chỉ điều kiện 陷 thành UNRESOLVED, còn điều kiện tốt vẫn trả lời theo cấp in sẵn của ô (vd. Tham Lang ở Dần in 和平 → điều kiện 廟 = không khớp). Bạn muốn áp quy tắc nào cho P2?

Options offered:

1. **"Mọi điều kiện = UNRESOLVED (Recommended)":** "Đọc đúng chữ của Q1b: tại ô có 閑, mọi điều kiện độ sáng (kể cả 廟/旺/得) đều UNRESOLVED. Cần sửa code và tính lại số ô/witness trong gói nghiên cứu."
2. "Chỉ điều kiện 陷."

## Owner answer (verbatim)

> Mọi điều kiện = UNRESOLVED (Recommended)

## Meaning

- **Scope:** P2 palace units (`MDC-P2BR/1`).
- **Rule:** at every seat that carries the 閑 overlay, every brightness condition evaluates UNRESOLVED. That covers favourable conditions (廟, 旺, 得, 利, 平) as well as 陷. The printed base grade of a 閑 seat is never used to decide a P2 brightness leaf.
- **Unchanged:** the existing Mệnh D-1 record and its R12 rule. This clarification does not touch them.
- **Not activated:** this record activates nothing, releases nothing, and does not authenticate a source or clear rights.
