# OD-REV-CLAIMS-01: per-record revisions may add disclosure of an unresolved reading (add-only)

- **Decided by:** the product owner, in chat, 2026-11-14.
- **Recorded by:** Claude Code (claude-opus-5-5), which asked the question and records the answer as given. This file does not widen the decision.

## Question put to the owner (verbatim)

> The revised luu_ha/pha_toai wording now passes review, but reviewers reject the structured claims (theme disputed:false, cohost fixed to pha_toai, no disputes entry). Revisions may never change structured claims (RELEASE_GOVERNANCE_V2). How should the structural part be fixed?

Options offered:

1. **"Mở rộng revision (Recommended)"**: "Quyết định mới cho phép revision thêm (add-only) disputedReadings và đặt disputed:true / đánh dấu cohost UNRESOLVED, không đổi nguồn hay polarity; sửa code + test, rồi review lại hai bản ghi."
2. "Sửa registration."
3. "Dừng, giữ nguyên."

## Owner answer (verbatim)

> Mở rộng revision (Recommended)

## What this decision authorizes

A per-record editorial revision (`b3.star-record-revisions/1`) may also make the following add-only structural changes. Each one only discloses a reading the source leaves unresolved:

- **Add disputes.** It may add `disputedReadings` entries. Their evidence must be citations the record already has; no new citation is allowed.
- **Mark themes disputed.** It may change a theme's `disputed` flag from `false` to `true`, never the other way.
- **Mark an operand unresolved.** It may mark a condition's co-host operand as unresolved. The condition stays non-executable, and the alternative readings are listed.

## What it does not do

- It does not change source evidence, polarity, gaps, status, citations or any other structured field.
- It does not make anything executable.
- It does not remove a dispute.
- It does not touch secondary records.
- **Fresh review still required.** Every changed digest still needs its own genuine editorial review before publication.
- **Source status unchanged.** It does not clear rights or authenticate any source.
