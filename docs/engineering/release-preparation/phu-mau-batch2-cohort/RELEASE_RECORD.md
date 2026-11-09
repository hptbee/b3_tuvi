# Phụ Mẫu batch 2: release record

Branch `chinhtinh/remaining-phu-mau`, base `feature/chinhtinh`. **Merging publishes** the three units below. Basis: owner decision OD-H5-SCOPE-01 (P-D; given in chat, recorded by an AI agent, not pinned). Every record carries the code-owned J2:818(b)/(c) notice in `relationNoticeVi`; J2:818(e) is disclosed beside it. No owner or domain decision is adopted here; no source authentication or rights clearance is claimed.

| Unit | Clause | Polarity | Outcome | Digest | Reviewer agent |
| --- | --- | --- | --- | --- | --- |
| `P2:vu_khuc:phu_mau:1` | J2:824 武曲克早，退祖業不刑 (solo) | unfavourable | RELEASED | `a09b204f…05b8` | `aa0c3510ab57b96b6` |
| `P2:that_sat:phu_mau:1` | J2:834 七殺克早離祖，六親骨肉孤獨 (solo) | unfavourable | RELEASED | `e084f7ee…0fa2` | `aa7a5720c33c9e328` |
| `P2:pha_quan:phu_mau:1` | J2:835 破軍克早離祖，更名寄養免刑 (solo) | unfavourable | RELEASED | `cc72efa6…1b4f` | `a57c70aa0b1bd7794` |

Encoding: `docs/knowledge/research/v3-p2-phu-mau-units-2/README.md` (solo gate SCOPE-1 under D-8a; entry-level malefic tails EX-1 for J2:824/834; CO-1 supporting-star arms J2:836/839/840/845, plus J2:841/843 for Phá Quân). Family `phumau2`, wave 5.

## Review history

One round each, all approved, none rejected. Each review ran in a fresh Claude Code subagent (profile `claude-opus-editorial`, model `claude-opus-5-5`) given only `bundle.json` (from `prepare-ai-review.mjs --library v3`) and `policy.md` (a copy of `INTERPRETATION_EDITORIAL_POLICY.md`). The Vũ Khúc report was first refused by `record-ai-review.mjs` as `AI_REPORT_MALFORMED` (its findings used the key `note` instead of `text`); the same reviewer re-emitted it with the key renamed and the decision, verdicts, timestamp and digest unchanged, and that report was recorded. Open finding: one LOW (Vũ Khúc, Vietnamese wording: the "cát tinh chưa được xác định" rationale is attached to all five supporting stars, including Lộc Tồn and Khôi Việt whose clauses carry no 吉星 operand); not revised.

**Independence.** A fresh subagent of the authoring session is not a separate, non-authoring session. The owner decides at merge whether this satisfies RELEASE_GOVERNANCE_V2 §3.
