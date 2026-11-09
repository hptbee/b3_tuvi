# Post-release QA and corrections, 2026-11-09

**Author:** Claude Code (claude-opus-5-5), AI agent. No human reviewer, approval or authorization is recorded here.
**Authority:** AI-delegated QA decision `docs/planning/adoption/AI-QA-POST-RELEASE-01.decision.md`. It depends on the owner's chat delegation of 2026-11-09, which the Lead agent relayed.

## Method

1. **QA review.** Each alleged defect went to its own fresh Opus subagent. The agent was given only the QA bundle (`bundles/`) and the editorial policy, and judged the current digest.
2. **Confirmed defects.** These became code-listed QA findings (`RECORDED_V3_QA_FINDINGS`). Their reports are in `docs/knowledge/releases/v3-interpretation-units/qa-findings/`.
3. **Refuted defects.** These are kept here as evidence only. They are not listed, and the unit is not changed.
4. **Corrections.** Confirmed defects were corrected in REVISIONS-15 (`post_release_correction`). Each new digest had one fresh editorial review through `prepare-ai-review` / `record-ai-review`.
5. **No verdict shopping.** No approved digest was re-reviewed editorially, and no approval was carried to a changed digest.
6. **Engineering review.** An independent Opus agent (`ad7ae3a19e05d3fb8`) returned PASS with no blocking findings. Its LOW findings were fixed:
   - the base digest must have a recorded decision;
   - a separate used-findings set;
   - a future-timestamp bound.

## Results

| Unit | QA digest | QA agent | Verdict | Outcome |
|---|---|---|---|---|
| P2:tham_lang:phuc_duc:3 | 18b697ac… | a69f7d13c1976971a | not confirmed | Stays released. J2:790's tail belongs to the Tử Vi entry, which does not name 貪狼. J2:806-814 are other stars' own entries. |
| P2:thien_tuong:quan_loc:5 | 75d23744… | a6bf0aaf99be8d70c | not confirmed | Stays released. J2:742 is Vũ Khúc's own entry tail. Follow-up: a vu_khuc:quan_loc unit, UNRESOLVED (陷宮) until D-1. |
| P2:that_sat:thien_di:5 | d708352c… | afb75c0b94f047c2f | not confirmed | Stays released. J2:706 is Lộc Tồn's own entry. |
| P2:thien_tuong:dien_trach:1 | 31e58f5b… (approved) | a0eb3958ffe190989 | confirmed (MEDIUM) | V3-QA-01. Only `relationNoticeVi` is rewritten. New digest b07c011a3316…; editorial agent a038bed1a1582d270 approved it. **RELEASED.** |
| M3:menh:thien_dong:04a | ffd4ac61… (approved, held by V3_PUBLIC_RIGHTS_WORDING) | aa03f882de7fd6e76 | confirmed (HIGH) | V3-QA-02. Only `sourceDisclosureVi` is rewritten. New digest 77393c5e4373…; editorial agent a58967bf4930c327f approved it. **RELEASED.** |

## Disclosures

- **Điền Trạch hold.** Before its correction landed, Điền Trạch :1 was withheld at its old digest by `V3_QA_FINDING_OPEN`. It was never served at both digests.
- **04a report, re-emitted.** The first 04a report was refused as `AI_REPORT_MALFORMED`: its findings used the keys field, span and note. The reviewer re-emitted its own report in the required shape, with the same decision and content.
- **Điền Trạch report, escaping.** The Điền Trạch report's `provenanceEvidence` path backslashes were JSON-escaped by the recorder. This was a serialization fix only; the content is unchanged.
- **Placeholder review times.** Both editorial reports carry `reviewedAt` 2026-11-09T00:00:00Z, as the reviewers wrote it.
- **Not fixed: Tử Tức lineage labels.** The labels J2:621/625 should read J2:623/627. They are in the frozen packet `tu-tuc-units.json`, so the fix needs a successor packet. Public text and predicates are unaffected.
