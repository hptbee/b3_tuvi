# TPL-DISAGREE — Disagreement record (minority positions preserved)

| Field | Value |
| --- | --- |
| Template ID / version | TPL-DISAGREE / 1 |
| Layer | Process control (applies to any layer) |
| Filled by | LEAD or PANEL_CHAIR; each position written by its holder |
| JSON skeleton | [disagreement.template.json](disagreement.template.json) |
| Process step | P8, see [PROCESS.md](../PROCESS.md) |

This form is blank. Rules:

- Every position is kept in its holder's own words. No position is deleted, shortened or rewritten by anyone else, including after a vote.
- A majority vote decides the panel outcome but does not remove the minority statement.
- The owner may choose among recorded positions **only as a policy** (escalation `OWNER_POLICY_ONLY`); that choice does not make the other reading wrong, and it is recorded as a TPL-OWNER record.
- AI agreement is not a position holder and resolves nothing.

## 1. Record header

Fill the common header in [PROCESS.md](../PROCESS.md) §8.

## 2. Subject

| Field | Instruction | Value |
| --- | --- | --- |
| subjectRecordIds[] | Records the disagreement concerns. | |
| question | | |

## 3. Positions (one block per position)

| positionId | holderIdentifier | holderRole | statement (holder's own words) | evidenceRefs | isMinority |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

## 4. Resolution

| Field | Instruction | Value |
| --- | --- | --- |
| resolution | UNRESOLVED, RESOLVED_BY_NEW_EVIDENCE, DECIDED_BY_PANEL_VOTE_WITH_DISSENT_PRESERVED, ESCALATED_TO_OWNER_AS_POLICY or WITHDRAWN_BY_HOLDER (withdrawal only by the holder, in writing). | |
| resolutionBasis | | |
| itemStaysPending | YES / NO. UNRESOLVED always means YES. | |
| escalation | NONE, PANEL or OWNER_POLICY_ONLY. | |
