# TPL-CORR — Correction / supersession record

| Field | Value |
| --- | --- |
| Template ID / version | TPL-CORR / 1 |
| Layer | Process control |
| Filled by | The author of the original record, or another holder of the same role class (a panel record is corrected by the panel) |
| JSON skeleton | [correction-supersession.template.json](correction-supersession.template.json) |
| Process step | P10, see [PROCESS.md](../PROCESS.md) |

This form is blank. Records are append-only. A correction never edits or deletes the record it corrects, and never edits frozen research evidence. The superseded record stays in place; readers follow the `supersedes` chain to the newest record.

## 1. Record header

Fill the common header in [PROCESS.md](../PROCESS.md) §8. Set `supersedes` to the superseded recordId.

## 2. What is superseded

| Field | Instruction | Value |
| --- | --- | --- |
| supersededRecordId | | |
| supersededRecordSha256LF | sha256 of the superseded record's LF content. | |
| supersededRecordCommitSha | Commit in which it was filed. | |
| reasonCategory | FACTUAL_ERROR, NEW_EVIDENCE, CLERICAL, COI_DISCOVERED_LATER, SCOPE_CHANGE or WITHDRAWAL. | |
| whatChanged | Field-level description. | |
| newEvidenceRefs[] | Packet IDs / hashes of new evidence, if any. | |
| replacementRecordId | The new full record, if one replaces it. | |
| effectOnWorkflowStates[] | Which pending states return or clear. A withdrawal or COI discovery re-opens the state the old record cleared. | |

`originalRemainsInPlace` is fixed text in the JSON skeleton and must not be changed.
