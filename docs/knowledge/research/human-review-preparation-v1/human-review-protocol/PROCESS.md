# Human review process and case-design protocol (R9)

Status: **preparation only**. This file defines a process that real people can follow. No step has been carried out. No reviewer, panel, designer, decision, date or signature exists, and none is implied. Machine-readable form: [PROTOCOL.json](PROTOCOL.json). Blank forms: [templates/](templates/) (ten forms, TPL-PANEL included).

Every rule below is marked **[REPO]** (stated in a cited repository file) or **[PROPOSED]** (introduced here; it needs an owner decision before it is binding). Nothing in this protocol grants runtime use, engineering binding, a MET Source Review gate, or release.

## 1. What this protocol is for

The current state (from [CONTRACT.md](../CONTRACT.md) and `citation-readiness-v1/source-review-readiness/READINESS.md`):

- 0 of 19 Source Review candidates are eligible. c7 and c9 are NOT_MET for all 19 (READINESS.md:5–9, 58, 74).
- "No recorded human process exists for any gate" (READINESS.md:8).
- The proposed first batch, `tuhoa_nham` and `NC-01`, needs "one PANEL session, one DESIGNER, one READER_MING item (HW-01), one READER_QING gloss … or answer (HW3-C-06), and two OWNER acts (HW-10 and OD-5)" (READINESS.md:133).

This protocol supplies the missing process: who may act, what they receive, what they record, and what each record does and does not change.

## 2. Repository grounding

| Topic | Rule | Source (file:line) |
| --- | --- | --- |
| The ten criteria | c1–c10 labels and "exact missing evidence"; c7 = "Actual future review decision for this scope; immutable binding only under separate engineering authorization"; c9 = "Source-justified reachable positives, valid negatives and required boundary partitions after operand acceptance." | `knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md`:13–22 (c7 :19, c9 :21); Batch 33 labels `knowledge-first-batch-33/SOURCE_REVIEW_PREFLIGHT.md`:15–26; origin `knowledge-first-batch-17/source-review-preparation.json`:26–78 |
| No canonical criteria file | The standard lives only in per-scope preflight tables. | `knowledge-wave-2/SOURCE_REVIEW_READINESS.md`:20; `knowledge-wave-3/temporal/SOURCE_REVIEW_CRITERIA_REASSESSMENT.md`:9 (F1) |
| Research is not review | "Research-integrity review is not formal Source Review." | Batch 36 `SOURCE_REVIEW_PREFLIGHT.md`:3 |
| c1, c7, c9 need humans | "Criteria 1, 7 and 9 can never be MET by research alone." | `knowledge-wave-2/SOURCE_REVIEW_READINESS.md`:54 |
| Strict scoring | S5: no score rises because another AI agrees; S6: c7 and c9 stay NOT_MET until the decision or the independent design exists. | `SOURCE_REVIEW_CRITERIA_REASSESSMENT.md`:36–37 |
| Stage separation | S1 research … S5 independent examples, S6 formal review decision, S7 runtime approval, S8 public release. | `knowledge-wave-2/SOURCE_REVIEW_READINESS.md`:88–96 |
| c9 independence | Batch 33 reads "independent" as independent of the implementation ("independently check source geometry after semantics are settled"). | Batch 33 `SOURCE_REVIEW_PREFLIGHT.md`:25; reassessment F9 :17 |
| c9 independence (stricter) | DESIGNER = "a human who did not write the research packets, working from the source text and the accepted operands". Reassessment proposal 5: independent of both implementation and researcher (owner question HW3-C-08, not yet decided). | READINESS.md:74; reassessment :53 |
| Case kinds | Positive / negative / boundary definitions, "expected operands justified independently, not by candidate implementation", "distinguish unsatisfied from missing metadata", "no arbitrary age threshold". | Batch 17 `source-review-preparation.json`:80–82 |
| Reachability | "Synthetic metadata edits cannot prove domain correctness or reachability." | Batch 36 `SOURCE_REVIEW_PREFLIGHT.md`:21 |
| Roles | OWNER, PANEL, DESIGNER, READER_MING, READER_QING, LEAD. | `source-reproducibility-v3/source-review-update/README.md`:38–47 |
| Mandatory blockers | Every candidate: c7 PANEL decision; c9 DESIGNER design; c8 OWNER records NAJ reuse terms. | same file :49–53 |
| Owner decisions exist as a kind | OD-1 to OD-5. | `source-reproducibility-v3/HUMAN_VERIFICATION_QUEUE.md`:21–29 |
| AI is not human | "No AI review in this packet is a human review." RELEASE_AUTHORIZED "is never inferred from any other state." | `citation-readiness-v1/HUMAN_DECISION_PACKET.md`:5 |
| Existing review records are AI | `decisions/*.json` use `reviewMethod: dual_ai_independent_then_cross_review`, `decision: AI_ACCEPTED`, `expertVerified: false`. | `docs/knowledge/decisions/am-loc.json`:3, 35–37 |
| Release | Only `owner_released` releases a claim; none of AI_ACCEPTED, located passage, exact quote, AI cross-review, parse or passing tests grants release. No granting record values exist. | `docs/engineering/KNOWLEDGE_PROJECTION_CONTRACT.md`:5, 101, 112, 118 |
| Tests | "Software tests passing does **not** upgrade source verification or interpretation approval." | `docs/DOCUMENTATION_POLICY.md`:52 |
| History | "Do not rewrite historical conclusions … add a new active doc or archive note instead." | `docs/DOCUMENTATION_POLICY.md`:11 |
| Provenance | Test PASS does not raise bibliographic or formula status; status transitions are enumerated. | `docs/knowledge/provenance-contract.json`:3, 10–33 |
| Commit choice | Use an explicit full SHA chosen through an independently trusted process; the tool "does **not** certify approval of the commit." | `KNOWLEDGE_PROJECTION_CONTRACT.md`:426, 442 |
| Policy changes are attributed | Loosening research CI policy needs `{key, reason, authorizedBy}`. | `scripts/research/research-ci.config.json`:2 (read only) |

**Not found in the repository** (so marked [PROPOSED] below): panel size or quorum; reviewer qualifications; a signature or identity scheme for human records; a conflict-of-interest procedure; a reachability method; a disagreement procedure; where human records are filed. No release-policy file for Source Review exists in `docs/` (READINESS.md:17, and `knowledge-wave-2/SOURCE_REVIEW_READINESS.md` §1).

## 3. Roles, qualifications and independence

Roles are role definitions, not people. One person may hold several roles only where §3.2 allows it.

### 3.1 Roles

| Role | Layer | Basis | Duty | Qualification (statement, filed with the record) |
| --- | --- | --- | --- | --- |
| AI_RESEARCHER | L1 | [REPO] | Prepares packets, options, proposals. | Not a human role. Never fills any role below. |
| LEAD | control | [REPO] | Assembles and hashes packets, distributes them, files records, writes later addenda. Decides nothing on domain, policy or release. | Repository maintainer. |
| OWNER | L2, L6 | [REPO] | Policy decisions (profiles, rights records, quotation policy, standard amendments). Sole release authority (`owner_released`). | Project owner. |
| READER_MING | L3 | [REPO] | Reads the NAJ Ming print image (e.g. HW-01). | [PROPOSED] Demonstrated reading of Ming woodblock print and variant characters. |
| READER_QING | L3 | [REPO] | Reads classical Chinese in Qing witnesses (e.g. HW3-C-06). | [PROPOSED] Classical Chinese reading; familiarity with Tử Vi terminology. |
| DOMAIN_REVIEWER | L3 | [REPO] ("Domain lead", "Reviewer", HUMAN_DECISION_PACKET.md:11–20) | Semantic questions (SA-xx, HQ-xx, re-pin review). | [PROPOSED] Working knowledge of Tử Vi doctrine and the named schools. |
| PANEL_MEMBER | L3 | [REPO] | Votes on c7 (and c3 operand acceptance) for an exact scope. | [PROPOSED] Same as READER_QING or DOMAIN_REVIEWER. |
| PANEL_CHAIR | L3 | [PROPOSED] | Convenes the panel, files TPL-C7. | A PANEL_MEMBER. |
| DESIGNER | L4 | [REPO] | Designs c9 positive/negative/boundary cases. | [PROPOSED] Can cast a Tử Vi chart by hand or with a non-candidate tool and reason from the source text. |
| REACHABILITY_CHECKER | L4 | [PROPOSED] | Confirms each case is reachable. | Can compute the relevant chart facts by an independent method. |
| ENGINEER | L5 | [REPO] | Implements; outside this protocol. | — |
| ENGINEERING_OWNER | L5 | [PROPOSED] | Gives the separate engineering authorization required for immutable binding (Batch 36 :19; READINESS.md:70). Outside this protocol. | Accountable for the runtime code base. |
| READER_VN | L3 | [PROPOSED] | Reads the Vietnamese T1 print (re-pin and textual questions on T1). Files TPL-ADJ. | Reading of the T1 Vietnamese print and its Hán-Việt terminology. |
| LEGAL_ADVISOR | L2 support | [PROPOSED] | Advises the OWNER on rights and quotation options (R-1, OD-2, OD-5). Advice is cited in TPL-OWNER; the decision stays with the OWNER. This protocol makes no legal conclusion. | Qualified to advise on copyright and licences. |

### 3.2 Independence rules

| ID | Rule | Basis |
| --- | --- | --- |
| IND-01 | No AI output fills a human role or counts as a human record. AI agreement resolves nothing and raises no score. | [REPO] HUMAN_DECISION_PACKET.md:5; reassessment :36 |
| IND-02 | The DESIGNER is independent of the candidate implementation and does not derive expected results by running it. | [REPO] Batch 33 :25; Batch 17 :80 |
| IND-03 | The DESIGNER did not write or edit the research packets for the scope. | [REPO] as a research requirement (READINESS.md:74); as an amendment to the standard it is [PROPOSED] (reassessment :53, owner question HW3-C-08). This protocol applies it. |
| IND-04 | Design starts only after operand (c3) acceptance is recorded. | [REPO] Batch 36 :21; READINESS.md:74 |
| IND-05 | The DESIGNER does not receive researcher example proposals or candidate code before submitting. Comparison happens afterwards, by LEAD. | [PROPOSED] |
| IND-06 | The DESIGNER is not a voting PANEL_MEMBER for the same scope. | [PROPOSED] |
| IND-07 | The REACHABILITY_CHECKER is a different person from the DESIGNER and does not use the candidate implementation, or a runtime table that is itself under review for the operand (e.g. `tuHoaMap.json` for a Tứ Hóa row), as the oracle. | [PROPOSED], derived from IND-02 and Batch 36 :21 |
| IND-08 | No PANEL_MEMBER authored the research packet for the scope. Every participant files TPL-COI before receiving the packet. | [PROPOSED] |
| IND-09 | OWNER policy records and panel records are separate records even when the owner sits on the panel. | [PROPOSED] |
| IND-10 | The ENGINEER who implements a scope holds no L3 or L4 role for that scope. | [PROPOSED] (IND-02 covers only the designer) |

Eligibility by TPL-COI answer ([PROPOSED]): `authoredOrEditedResearchPacket = YES` excludes DESIGNER, PANEL_MEMBER, REACHABILITY_CHECKER for those items; `implementedOrReviewedCandidateCode = YES` excludes DESIGNER and REACHABILITY_CHECKER; `sawResearcherExampleProposals = YES` excludes DESIGNER; `relationshipWithRightsHolderOrPublisher` or `financialOrCommercialInterest = YES` requires an OWNER mitigation entry; `DECLINE_TO_ANSWER` is treated as YES.

## 4. Panel composition ([PROPOSED])

The repository names a "formal Source Review panel" (v3 `source-review-update/README.md`:43) but sets no size or quorum. The OWNER constitutes the panel and appoints members (pseudonymous identifiers, TPL-COI references) in a **TPL-PANEL** record before the first session. Proposed default quorum for that record:

- at least three eligible voting members, none excluded under §3.2;
- at least one member qualified as READER_QING;
- quorum = all eligible members present; outcome by simple majority of FOR vs AGAINST, abstentions recorded;
- ACCEPT outcomes are not available while `prerequisites.missingPrerequisites` is non-empty;
- every AGAINST vote produces a TPL-DISAGREE with the member's own statement.

## 5. Evidence packet distribution

1. LEAD assembles one packet per question or candidate: paths, sha256 of LF content, lengths, and a manifest whose sha256 is the packet hash. The commit is an explicit full SHA (KNOWLEDGE_PROJECTION_CONTRACT.md:426, 442), never a branch name.
2. Protected text is never placed in the packet: T1/V1/H1 as source ID, edition ID, locator, hash, length; ≤4 differing characters per item; Qing text only as already committed in v3 `qing-excerpts/`, by file and line ([CONTRACT.md](../CONTRACT.md) "No protected text").
3. Per-role contents ([PROPOSED]):

| Recipient | Receives | Does not receive before submitting |
| --- | --- | --- |
| OWNER | Option sheets with consequences, rights evidence (e.g. `citation-readiness-v1/rights-readiness/`). | — |
| READER_MING / READER_QING / DOMAIN_REVIEWER | Question, locators, image or committed-text references, research readings as labelled options. | Other readers' answers to the same question. |
| PANEL_MEMBER | Dossier (e.g. R7 `tuhoa-nham-review/`, R8 `nc01-review/`), prerequisite TPL-OWNER and TPL-ADJ records. | — |
| DESIGNER | Source locators, accepted operands (TPL-C7), scopedOut list. | Researcher example proposals, candidate code, runtime tables under review. |
| REACHABILITY_CHECKER | Birth inputs and the operand list to observe. | The designer's expected results, until the observation is recorded. |

4. LEAD files a TPL-DIST record; each recipient acknowledges receipt. Every later record cites that packet by `packetId`, `commitSha` and `manifestSha256`.

## 6. Six layers — none implies another

| Layer | Actor | Record | What it can never be used as |
| --- | --- | --- | --- |
| L1 AI research recommendation | AI_RESEARCHER | existing packets (and `decisions/*.json`, `AI_ACCEPTED`) | any human record, a gate result, or approval |
| L2 Owner policy decision | OWNER | TPL-OWNER | a domain reading, a case design, validation, or release |
| L3 Qualified human reading (incl. c7 panel) | READER_*, DOMAIN_REVIEWER, PANEL | TPL-ADJ, TPL-C7 (see note below) | owner policy, a case design, runtime binding, or release |
| L4 Independent case design | DESIGNER, REACHABILITY_CHECKER | TPL-C9, TPL-REACH | a reading, engineering validation, or release |
| L5 Engineering validation | ENGINEER | outside this protocol | source verification or interpretation approval (DOCUMENTATION_POLICY.md:52) |
| L6 Release authorization | OWNER (`owner_released`) | outside this protocol; **no template is provided** | — |

Note on L3: qualified readings and the c7 panel decision share a layer but are **separate states with separate templates**. `HUMAN_REVIEW_PENDING` is cleared only by TPL-ADJ; `PANEL_DECISION_PENDING` only by TPL-C7. A reading never stands in for a panel decision, and a panel decision does not answer a reader question it did not record.

Rule: each layer needs its own record by its own actor. A later record may cite an earlier one; it never substitutes for a missing one. No automated step promotes an item between layers; this protocol has no approval shortcut, and `counts.mjs` only checks that templates stay blank.

## 7. Steps

| Step | Name | Actor | Template | Precondition | Output |
| --- | --- | --- | --- | --- | --- |
| P0 | Packet freeze and distribution | LEAD | TPL-DIST | Packet files committed at an explicit SHA | Packet hash; per-recipient receipt |
| P1 | Disclosure | every human | TPL-COI | Before receiving a packet for a role | Eligibility per §3.2 |
| P2 | Owner policy decisions | OWNER | TPL-OWNER | P0, P1 | e.g. HW-10 (Tứ Hóa profile), standard amendments (HW3-C-08), panel rule (§4) |
| P3 | Rights records | OWNER | TPL-OWNER (RIGHTS_RECORD) | P0, P1 | e.g. OD-5 NAJ terms (c8). No legal conclusion; unknown stays UNKNOWN. |
| P4 | Readings and adjudication | READER_MING / READER_QING / DOMAIN_REVIEWER | TPL-ADJ | P0, P1 | e.g. HW-01, HW3-C-06, SA questions |
| P2b | Panel constitution and appointment | OWNER | TPL-PANEL | P1 for every appointee | Seated members, quorum rule [PROPOSED] |
| P5 | c7 panel session incl. c3 operand acceptance | PANEL | TPL-C7 | P2b; P2 and P4 records the scope depends on | Decision for the exact scope, votes, dissent |
| P6 | c9 case design | DESIGNER | TPL-C9 | P5 operand acceptance; IND-02–06 satisfied | Positive, negative, boundary cases |
| P7 | Reachability | REACHABILITY_CHECKER | TPL-REACH | P6 | One confirmation per case |
| P8 | Disagreement | LEAD or PANEL_CHAIR | TPL-DISAGREE | any step | Positions preserved |
| P9 | Hand-off | LEAD / ENGINEER / OWNER | none here | records exist | A separate append-only scoring addendum; separate engineering authorization; separate release decision |
| P10 | Correction | author or same role class | TPL-CORR | any filed record | Supersession chain |

P2/P3/P4 may run in parallel. P5 waits for the records it cites. P6 waits for P5.

## 8. Common record header and decision provenance

Every record (all templates) carries the fields below; the JSON skeletons hold them with placeholder values.

| Field | Meaning |
| --- | --- |
| templateId, templateVersion, recordType, layer | Which form, which layer. |
| recordId | Assigned by LEAD at filing. [PROPOSED] format `HRR-<TPL short>-<subject>-<nnn>`. |
| subject.itemIds, candidateId, gate, workflowStatesBefore | What the record is about and its state before. |
| evidencePacket.packetId, distributionRecordId, commitSha, manifestSha256, filesRead | Which bytes the author saw. |
| author.role, reviewerIdentifier, qualificationStatementRef, coiDisclosureRef, aiAssistanceDisclosure | Who, in which role, with what disclosures. |
| recordedAt | Date (YYYY-MM-DD) the author completed the record. |
| signature.method, signature.value | [PROPOSED] e.g. a signed Git commit by the author, a signed document stored by the owner, or an owner-held register entry. The repository has no signature scheme; LEAD never fills these for someone else. |
| supersedes | recordId this record replaces, if any. |
| doesNotAuthorize | Fixed false values: runtimeUse, publicRelease, engineeringBinding, sourceReviewGateMet. |

`reviewerIdentifier` is a stable pseudonymous identifier ([PROPOSED]); any mapping to a legal identity is held by the OWNER outside the public repository. Records are filed by LEAD in a new append-only addendum directory under `docs/knowledge/research/` ([PROPOSED]; the location is a LEAD/OWNER choice and is not created here).

## 9. Workflow states and transitions

States come from [CONTRACT.md](../CONTRACT.md). An item can carry several at once (as in READINESS.json `states`). A transition removes a pending state only when the named record exists and is complete.

| From | Cleared by | Notes |
| --- | --- | --- |
| RESEARCH_PREPARED | P0 TPL-DIST + triage into pending states | Packaging only. |
| OWNER_DECISION_PENDING | TPL-OWNER, outcome DECIDED | DEFERRED / NEEDS_MORE_EVIDENCE / DECLINED leave it. |
| RIGHTS_PENDING | TPL-OWNER, decisionKind RIGHTS_RECORD, outcome DECIDED | Recording terms is not a legal conclusion; UNKNOWN rights stay UNKNOWN. |
| HUMAN_REVIEW_PENDING | TPL-ADJ, outcome READING_RECORDED, eligible reader | Stays if CANNOT_DETERMINE or a TPL-DISAGREE is UNRESOLVED. |
| PANEL_DECISION_PENDING | TPL-PANEL, then TPL-C7 with quorum, all votes, all TPL-COI, prerequisites cited | Clearing means a decision exists. Only ACCEPT_FOR_SCOPE / ACCEPT_WITH_NARROWED_SCOPE is evidence a later addendum may cite for c7. |
| INDEPENDENT_CASE_DESIGN_PENDING | TPL-C9 (≥1 positive, ≥1 negative, every required boundary or reason) + TPL-REACH REACHABLE for every case by a different person | Clearing does not score c9 MET. |
| ENGINEERING_PENDING | not cleared here | Separate engineering authorization (Batch 36 :19; READINESS.md:70). |

**No state transition grants runtime use, a MET gate, engineering binding or release.** `SOURCE_VERIFIED`, `HUMAN_VERIFIED`, `EXPERT_APPROVED` and `RELEASE_AUTHORIZED` are never produced by this protocol. Gate scoring is a separate append-only addendum that cites these records. The W3-C strict rules S1–S6 (reassessment :28–37) are what recent research used, but they are an **unadopted proposal** (owner question HW3-C-08), not the adopted scoring rule.

## 10. Disagreement

- Any participant may open a TPL-DISAGREE at any step. Each position is written by its holder and is never edited, shortened or deleted by anyone else.
- Panel votes decide the panel outcome; the minority statement stays attached (`DECIDED_BY_PANEL_VOTE_WITH_DISSENT_PRESERVED`).
- Domain readings are not decided by the owner. The owner may choose which recorded reading B3 follows **as a policy** (TPL-OWNER, escalation OWNER_POLICY_ONLY); the record says so, and the other reading remains recorded.
- An UNRESOLVED disagreement keeps the item pending.
- Reader–reader disagreements on the same question are kept as separate TPL-ADJ records plus a TPL-DISAGREE, never merged.

## 11. Versioning and correction

- Records are append-only. A correction is a new TPL-CORR (and, if needed, a replacement record) with `supersedes` set; the old record stays.
- Frozen research evidence is never edited (CONTRACT.md "Files nobody edits"; DOCUMENTATION_POLICY.md:11). Known errors in frozen packets (e.g. the tuhoa_nham "W1-K L10" locator, READINESS.md:140) are corrected by addenda, not in place.
- A late conflict of interest (COI_DISCOVERED_LATER) or withdrawal re-opens the state the old record cleared.
- Template changes create a new `templateVersion`; filed records keep the version they were made with.

## 12. Applying the protocol to the proposed first batch

For `tuhoa_nham` and `NC-01` (READINESS.md:126–134), the records needed are:

| Act | Template | Role |
| --- | --- | --- |
| HW-10.a / HW-10.b Tứ Hóa profile policy (the parts R6 `tuhoa-profile/` splits out) | TPL-OWNER (PROFILE_POLICY) | OWNER |
| SA-14 (tuhoa_nham semantic question for the owner) | TPL-OWNER | OWNER |
| TP-03 birth-year stem boundary, linked with HW3-C-10 temporal boundary (decide together or record the link) | TPL-OWNER (SCOPE_POLICY) | OWNER |
| TP-04 leap month; TP-05 子 hour (R6) | TPL-OWNER (SCOPE_POLICY) | OWNER |
| HW3-C-08 standard owner: whether S1–S6 is adopted and the definition of "independent" in c9 | TPL-OWNER (STANDARD_AMENDMENT) | OWNER |
| OD-5 NAJ reuse terms (c8) | TPL-OWNER (RIGHTS_RECORD) | OWNER (LEGAL_ADVISOR may advise) |
| Panel constitution and quorum (§4) | TPL-PANEL | OWNER |
| HW-01 Ming 壬 cell | TPL-ADJ | READER_MING |
| HW3-C-06 / 府 gloss | TPL-ADJ | READER_QING |
| c7 + c3 for each candidate (NC-01: whether ages are scoped out) | TPL-C7 | PANEL |
| c9 for each candidate; conventions in TPL-C9 §4 cite TP-03/TP-04/TP-05/HW3-C-10 records | TPL-C9 + TPL-REACH per case | DESIGNER, REACHABILITY_CHECKER |
| Everyone | TPL-COI; TPL-DIST receipts | all |

Even with every record above filed, both candidates remain without runtime use or release; c7/c9 scoring is a separate addendum and `tuHoaMap.json` binding is separate engineering work.

## 13. Limits

- No person, decision, date or signature is supplied; every template is blank.
- Qualification statements are self-declared; this protocol does not verify credentials.
- The [PROPOSED] rules bind only after an OWNER record adopts them.
- This protocol does not amend the ten-criterion standard.
