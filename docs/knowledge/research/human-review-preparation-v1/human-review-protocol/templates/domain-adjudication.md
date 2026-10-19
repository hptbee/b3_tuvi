# TPL-ADJ — Domain adjudication form (qualified human reading)

| Field | Value |
| --- | --- |
| Template ID / version | TPL-ADJ / 1 |
| Layer | L3 Qualified human reading |
| Filled by | READER_MING, READER_QING, READER_VN or DOMAIN_REVIEWER |
| JSON skeleton | [domain-adjudication.template.json](domain-adjudication.template.json) |
| Process step | P4, see [PROCESS.md](../PROCESS.md) |

This form is blank. A reading recorded here is one qualified human's reading. It clears `HUMAN_REVIEW_PENDING` only; `PANEL_DECISION_PENDING` is a separate state cleared only by TPL-C7. It is not an owner policy, not a c7 panel decision, not a c9 design, and it grants nothing.

## 1. Record header

Fill the common header described in [PROCESS.md](../PROCESS.md) §8: recordId, subject.itemIds, subject.workflowStatesBefore, evidencePacket (packetId, commitSha, manifestSha256, filesRead), author (role, reviewerIdentifier, qualificationStatementRef, coiDisclosureRef, aiAssistanceDisclosure), recordedAt, signature (method, value), supersedes. Every value starts as `<to be filled by reader>`.

## 2. Question and witnesses

| Field | Instruction | Value |
| --- | --- | --- |
| questionId | e.g. HW-01, HW3-C-06, SA-04 (SA-04–06 are one question). | |
| readerKind | READER_MING, READER_QING, READER_VN or DOMAIN_REVIEWER. | |
| witnessesExamined[] | For each: sourceId, editionId, locator, sha256 of the image or LF text you examined, how you accessed it. | |
| readingsPresentedByResearch[] | Reading IDs and refs as the packet lists them. You may reject all of them. | |

## 3. Your reading

| Field | Instruction | Value |
| --- | --- | --- |
| readersOwnReading | Your own words. Do **not** copy T1/V1/H1 passages; where a character difference matters, give only the differing characters (at most 4 per item). Qing text only by committed file and line. | |
| selectedReadingId | A research reading ID if yours matches one; empty otherwise. | |
| outcome | READING_RECORDED, CANNOT_DETERMINE_FROM_EVIDENCE, EVIDENCE_INSUFFICIENT_NEEDS_OTHER_WITNESS or QUESTION_MALFORMED. | |
| confidence | HIGH, MEDIUM or LOW. | |
| reasons | Palaeographic, grammatical or contextual reasons. | |
| alternativesNotExcluded[] | Readings you cannot rule out. | |
| openQuestions[] | | |
| consultedOthers[] | Identifiers of people consulted. Each must have a TPL-COI on file. | |

## 4. Qualification statement (referenced by author.qualificationStatementRef)

Describe the competence relevant to this question (e.g. reading Ming woodblock print, classical Chinese grammar, Tử Vi doctrine). A statement, not a credential check; the LEAD files it with the record.

## 5. Effect on workflow state

`READING_RECORDED` clears `HUMAN_REVIEW_PENDING` for this question only, unless a TPL-DISAGREE on the same question is `UNRESOLVED`. Any other outcome leaves the state in place. A reading never sets a Source Review gate.
