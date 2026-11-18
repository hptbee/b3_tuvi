# Supporting Campaign — Wave 13 Foundation, Semantic Fixes & PR #722 Integration

This directory captures the operational Wave 13 census, PR #722 classical integration, homonym/IP guardrails, and the semantic bugfix resolution ledger built atop PR #719 (Wave 12) and Anti 3 PRs #720–#722.

## Contents

- [COVERAGE_REPORT.md](./COVERAGE_REPORT.md): Verified 948-cell progression (`464 -> 473/948 SOURCE_RESEARCHED`, `+5` classical + `+4` *Tân Biên* group cells; `475 NO_SOURCE`; `359 BLOCKED_WITH_EVIDENCE`; `99 SOURCE_READY`; `49` prepared cohorts across `47` distinct cells [`47/45` Wave-3 per `REC-CENSUS-01` + `2/2` Wave-13]).
- [pr722-and-semantic-audit-wave13.json](./pr722-and-semantic-audit-wave13.json): Full ledger resolving all 13 `SUPSET-BUG-01..05`, `SUPCTX-BUG-01..04`, and `SUPBR-BUG-01..04` findings alongside PR #722 `Set A` (`5`), `Set B` (`48` blocked + `31` ready/withheld/released enrichments), NAJ `W1` restorations (`van_khuc:phuc_duc` `v2_f0025 L`, `thien_ma:phu_the` `v2_f0006 L5-6`), `4` non-palace leads, `7` homonym/IP guardrails, and `12` *Tân Biên* rejections/quarantines.
- Related artifacts:
  - [Wave 13 Research Packet](../../../knowledge/research/phutinh-sources-wave13/README.md)
  - [NAJ W1卷之四 Restorations](../../../knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt)
  - [Wave 13 Actionable Cohorts](../../release-preparation/supporting-wave13-prepared-cohorts/README.md)
  - [Vietnamese Tam Hợp Foundation Audit v1](../vn-tam-hop-foundation-audit-v1/README.md)
  - [SUPBR Bugfix Audit](../../release-preparation/supporting-toan-thu-wave3-supbr-prepared/SUPBR_BUGFIX_AUDIT.md)
