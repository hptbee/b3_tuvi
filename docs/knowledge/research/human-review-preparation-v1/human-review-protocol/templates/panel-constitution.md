# TPL-PANEL — Panel constitution and appointment record

| Field | Value |
| --- | --- |
| Template ID / version | TPL-PANEL / 1 |
| Layer | L2 Owner policy decision (owner act) |
| Filled by | OWNER; each appointee accepts and discloses |
| JSON skeleton | [panel-constitution.template.json](panel-constitution.template.json) |
| Process step | P2b, before any TPL-C7, see [PROCESS.md](../PROCESS.md) |

This form is blank. The repository names a "formal Source Review panel" (v3 `source-review-update/README.md`:43) but defines no size, quorum or appointment procedure, so every rule on this form is **[PROPOSED]**. Constituting a panel decides nothing about any candidate and grants nothing.

## 1. Record header

Fill the common header in [PROCESS.md](../PROCESS.md) §8. `author.role` is OWNER.

## 2. Mandate and rules

| Field | Instruction | Value |
| --- | --- | --- |
| panelId | | |
| mandate.candidateIds[] | e.g. the proposed first batch. | |
| mandate.criteria | c7 and c3 operand acceptance (fixed). | |
| mandate.scopeNote | | |
| quorumRule | PROPOSED default: PROCESS.md §4. | |
| decisionRule | e.g. simple majority of FOR vs AGAINST, abstentions recorded. | |
| identityRegisterHolder | Who holds the identifier-to-identity mapping, outside the public repository. | |
| termOrSessionLimit | | |
| replacementRule | | |

## 3. Appointments (one row per appointee)

| reviewerIdentifier (pseudonymous) | panelRole: PANEL_CHAIR / PANEL_MEMBER / ALTERNATE | qualificationStatementRef | coiDisclosureRef (TPL-COI) | eligibilityPerSection3: ELIGIBLE / INELIGIBLE / ELIGIBLE_WITH_MITIGATION | acceptanceOfAppointment | signature.method | signature.value |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | |

An appointee without a TPL-COI on file cannot vote. An INELIGIBLE appointee is not seated.
