# TPL-COI — Conflict-of-interest and independence disclosure

| Field | Value |
| --- | --- |
| Template ID / version | TPL-COI / 1 |
| Layer | Process control |
| Filled by | Every human participant, before receiving the packet for a role |
| JSON skeleton | [conflict-of-interest-disclosure.template.json](conflict-of-interest-disclosure.template.json) |
| Process step | P1, see [PROCESS.md](../PROCESS.md) |

This form is blank. A disclosure is not a disqualification by itself; the eligibility table in [PROCESS.md](../PROCESS.md) §3 decides which roles a "yes" excludes. Disclosures are filed before the participant's first record and refreshed whenever an answer changes (by a new TPL-COI that supersedes the old one, never by editing).

## 1. Record header

Fill the common header in [PROCESS.md](../PROCESS.md) §8. `evidencePacket` may be empty if no packet has been received yet.

## 2. Scope

| Field | Instruction | Value |
| --- | --- | --- |
| scope.items[] | Item / candidate IDs this disclosure covers. | |
| scope.rolesSought[] | e.g. DESIGNER, PANEL_MEMBER, READER_MING. | |

## 3. Questions (YES / NO / DECLINE_TO_ANSWER)

| Question | Answer |
| --- | --- |
| authoredOrEditedResearchPacket — any packet for these items? | |
| implementedOrReviewedCandidateCode | |
| sawResearcherExampleProposals | |
| sitsOnPanelForSameItem | |
| priorPublicPositionOnThisReading | |
| relationshipWithRightsHolderOrPublisher | |
| financialOrCommercialInterest | |
| personalRelationshipWithOtherParticipants | |
| usedAIToolsForThisItem | |

`details`: explain every YES and every DECLINE_TO_ANSWER.

## 4. Mitigation (filled by LEAD or OWNER)

| Field | Value |
| --- | --- |
| mitigation (recusal, role change, none) | |
| eligibleRoles[] | |
| ineligibleRoles[] | |
