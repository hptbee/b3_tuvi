# TPL-OWNER — Owner policy decision form

| Field | Value |
| --- | --- |
| Template ID / version | TPL-OWNER / 1 |
| Layer | L2 Owner policy decision |
| Filled by | OWNER |
| JSON skeleton | [owner-decision.template.json](owner-decision.template.json) |
| Process step | P2 (policy) or P3 (rights record), see [PROCESS.md](../PROCESS.md) |

This form is blank. It records no decision and grants nothing. An owner policy decision is **not** a domain reading (L3), a case design (L4), engineering validation (L5) or release authorization (L6).

## 1. Record header (common to all templates)

| Field | Instruction | Value |
| --- | --- | --- |
| recordId | Assigned by LEAD at filing. | `<to be filled by recorder (LEAD) at filing>` |
| subject.itemIds | Question / item IDs from the packet (e.g. HW-10, OD-5, R-1). | `<to be filled by OWNER>` |
| subject.workflowStatesBefore | States the item carried before this record, contract vocabulary only. | `<to be filled by OWNER>` |
| evidencePacket.packetId | From the TPL-DIST record you received. | `<to be filled by LEAD>` |
| evidencePacket.commitSha | Full 40-character commit SHA of the packet. | `<to be filled by LEAD>` |
| evidencePacket.manifestSha256 | sha256 of the LF packet manifest. | `<to be filled by LEAD>` |
| evidencePacket.filesRead | Paths you actually read. | `<to be filled by OWNER>` |
| author.role | `OWNER` | `<to be filled by OWNER>` |
| author.reviewerIdentifier | Stable identifier, not necessarily a legal name. | `<to be filled by OWNER>` |
| author.coiDisclosureRef | recordId of your TPL-COI. | `<to be filled by OWNER>` |
| author.aiAssistanceDisclosure | Which AI tools, if any, you used and for what. | `<to be filled by OWNER>` |
| recordedAt | YYYY-MM-DD | `<to be filled by OWNER>` |
| signature.method / value | e.g. signed commit, signed document, owner-held register. | `<to be filled by OWNER>` |
| supersedes | recordId this replaces, else empty. | |

## 2. Decision

| Field | Instruction | Value |
| --- | --- | --- |
| decisionKind | One of PROFILE_POLICY, RIGHTS_RECORD, QUOTATION_POLICY, SCOPE_POLICY, STANDARD_AMENDMENT, REPIN_APPLICATION_POLICY, OTHER_POLICY. | |
| questionId | | |
| questionStatement | The question in your own words. | |
| optionsPresented | Option IDs and their source refs exactly as the packet lists them. | |
| chosenOptionId | Empty unless outcome is DECIDED. | |
| outcome | DECIDED, DEFERRED, DECLINED_TO_DECIDE or NEEDS_MORE_EVIDENCE. | |
| rationale | Your reasons. | |
| consequencesAcknowledged | Copy each consequence ID from the packet that you accept. | |
| scope | Exactly which items, sources, editions, profiles. | |
| effectiveFrom | YYYY-MM-DD | |
| reviewBy | Optional re-review date. | |

## 3. Explicitly not decided by this form (fixed)

- Whether any reading is historically or doctrinally correct (L3).
- Whether any case is valid or reachable (L4).
- Any legal conclusion about rights. Unknown rights stay `UNKNOWN`; a RIGHTS_RECORD records observed terms and an owner choice only.
- Runtime use, engineering binding, a MET gate, or release (`doesNotAuthorize`, all fixed false).

## 4. Effect on workflow state

Only `outcome = DECIDED` clears `OWNER_DECISION_PENDING` (or `RIGHTS_PENDING` for a RIGHTS_RECORD) for the named question. Any other outcome leaves the state in place.
