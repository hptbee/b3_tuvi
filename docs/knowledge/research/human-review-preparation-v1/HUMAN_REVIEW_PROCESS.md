# Human review process (Lead summary)

The operational process and the blank templates are owned by R9. See:
- [human-review-protocol/PROCESS.md](human-review-protocol/PROCESS.md)
- [human-review-protocol/PROTOCOL.json](human-review-protocol/PROTOCOL.json)
- [human-review-protocol/templates/](human-review-protocol/README.md)

This page is a short orientation. Where the two differ, R9's files govern.

## Six layers; none implies another

| Layer | Actor | Record |
| --- | --- | --- |
| L1 AI research recommendation | AI researcher / Lead | This packet (`RESEARCH_PREPARED`) |
| L2 Owner policy decision | Owner | TPL-OWNER, TPL-PANEL (appointment) |
| L3 Qualified human reading; c7 panel decision | Readers / domain reviewer; panel | TPL-ADJ (clears `HUMAN_REVIEW_PENDING`); TPL-C7 (clears `PANEL_DECISION_PENDING`) — separate states, separate templates |
| L4 Independent case design | Independent designer; separate reachability checker | TPL-C9, TPL-REACH |
| L5 Engineering validation | Engineer | No template here, on purpose |
| L6 Release authorisation | Owner, under the existing release contract | No template here, on purpose |

**Every record also carries:**
- TPL-COI (conflict of interest);
- TPL-DIST (which evidence packet version was distributed);
- TPL-DISAGREE (minority positions are preserved);
- TPL-CORR (corrections supersede; they never edit in place).

**Common header fields:**
- packet id, commit SHA, manifest hash and files read;
- a pseudonymous `reviewerIdentifier`;
- the COI reference;
- AI-use disclosure;
- the date;
- signature placeholders;
- `supersedes`;
- a fixed `doesNotAuthorize` block.

## State transitions

| From | Cleared by | Note |
| --- | --- | --- |
| `OWNER_DECISION_PENDING` | A TPL-OWNER record | Policy only |
| `HUMAN_REVIEW_PENDING` | A TPL-ADJ record by a qualified reader | A reading, not an approval |
| `PANEL_DECISION_PENDING` | A TPL-C7 record by an appointed panel | Does **not** score a gate |
| `INDEPENDENT_CASE_DESIGN_PENDING` | TPL-C9 by an independent designer, plus TPL-REACH by a different person | Only after c3 (operand acceptance) |
| `RIGHTS_PENDING` | A TPL-OWNER rights record | Stays `UNKNOWN` unless the owner records terms |
| `ENGINEERING_PENDING` | Never cleared in research | Needs separate engineering authorisation |

**Clearing any state never grants runtime use, a MET gate, an engineering binding or release.** Gate scoring is a separate, append-only addendum.

## Grounded vs PROPOSED

**Grounded in the repository:**
- c1–c10 and the timing of c9 ("after operand acceptance");
- c1, c7 and c9 cannot be met by research alone;
- AI agreement raises no score;
- designer independence from the implementation;
- the positive, negative and boundary definitions;
- only `owner_released` releases;
- no history rewriting.

R9's files cite the file and line for each.

**PROPOSED, and binding only after the owner adopts them (HRP-01):**
- panel size and quorum;
- qualifications;
- the identifier scheme;
- the COI eligibility table;
- IND-05–10;
- reachability-oracle limits;
- the disagreement procedure;
- filing locations and record-id formats;
- the roles PANEL_CHAIR, REACHABILITY_CHECKER, LEGAL_ADVISOR, ENGINEERING_OWNER and READER_VN.

The Source Review standard itself, S1–S6 and the meaning of "independent", belongs to HW3-C-08 (standard owner).
