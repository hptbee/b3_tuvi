# Owner decision packet (Lead)

This packet lists the decisions that belong to the **project owner**: policy, standards, rights and conventions. It does not include readings of the sources, which belong to a qualified human (see [DOMAIN_ADJUDICATION_PACKET.md](DOMAIN_ADJUDICATION_PACKET.md)), or panel acts (see [SOURCE_REVIEW_BATCH_1.md](SOURCE_REVIEW_BATCH_1.md)).

**AI-prepared; the owner decides.**
- Every item is in `OWNER_DECISION_PENDING` or `RIGHTS_PENDING`.
- No choice is selected or defaulted, and no prepared recommendation is a decision.
- Recording a decision grants no runtime use, no MET gate and no release.
- Use the blank owner form `TPL-OWNER` ([human-review-protocol/templates/owner-decision.md](human-review-protocol/templates/owner-decision.md)).

Ids are canonical; aliases are listed in [CROSS_AGENT_RECONCILIATION.md](CROSS_AGENT_RECONCILIATION.md). Every row is also in `HUMAN_REVIEW_PRIORITY_MATRIX.json`.

## Recommended sessions

The order follows the smallest decisions that unblock the most work: first the standards and process the review depends on, then the rights records gate c8 depends on, then the conventions the batch-1 cases depend on.

### Session O1 — containment, standard and process (unblocks every review record)

| Id | Decision | Unblocks | Evidence |
| --- | --- | --- | --- |
| RP-01 | Interim rule: no new T1/V1/H1 text in any new file | Stops exposure growing at no cost | [rights-policy/RIGHTS_POLICY.md](rights-policy/RIGHTS_POLICY.md) |
| RP-11 | Repository distribution posture (public, no licence) | Context for every rights choice | rights-policy |
| HW3-C-08 | The Source Review standard: adopt S1–S6, keep the wave-2 convention, or other. This includes what "independent" means for c9. **Standard owner.** S1–S6 is an unadopted proposal. | How every gate tally reads; c9 independence for both candidates | `knowledge-wave-3/temporal/HUMAN_REVIEW_REQUESTS.md:14` |
| HRP-01 | Adopt or amend the PROPOSED rules of the review protocol (panel size and quorum, qualifications, identifiers, COI table, IND-05–10, reachability limits, disagreement procedure, filing) | Any panel, reader or designer record | [human-review-protocol/PROCESS.md](human-review-protocol/PROCESS.md) |
| PANEL-APPOINT | Appoint the Source Review panel (TPL-PANEL), using pseudonymous identifiers and COI forms | All panel acts (c1–c4 ratifications, c7) | human-review-protocol, nc01-review |

### Session O2 — rights records (gate c8; quotation policy)

| Id | Decision | Unblocks | Evidence |
| --- | --- | --- | --- |
| RP-02 (= R-1 = v3 OD-2) | Default handling per source for T1, V1 and H1 | With RP-01, RP-03 and RP-04: migration *planning* for 795 occurrences (880 with an H1 locator + hash default). Every row stays `RIGHTS_PENDING`. | rights-policy |
| RP-03 | Consolidation unit: core hash or exact NFC | Duplicate handling | rights-policy |
| RP-04 | Mechanism for changing frozen research files. This is the general case; v3 **OD-1** is the re-pin instance, and the two must be decided consistently. | OD-1, RP-05, RP-07, RP-14 | rights-policy; `source-reproducibility-v3/HUMAN_VERIFICATION_QUEUE.md:25` |
| R-5 (= OD-5) | Record the NAJ reuse terms. No NAJ image is copied. | c8 for both candidates | `citation-readiness-v1/RIGHTS_DECISION_REGISTER.md` |
| R-3 | Wikisource attribution and share-alike handling | c8 for both candidates | same |
| R-4 | iztro transcription notices (only if iztro copies are shown to reviewers) | c8 (conditional) | same |
| RP-10 | Legal questions (LEGAL_ADVISOR, run in parallel). No legal conclusion is drawn here. | RP-06, RP-09 | rights-policy |

### Session O3 — profile policy and conventions (batch-1 cases depend on these)

| Id | Decision | Unblocks | Evidence |
| --- | --- | --- | --- |
| HW-10.a / .b | May a named, source-scoped Tứ Hóa profile exist beside the runtime row, and what is the runtime row called? (.c, the default profile, is needed only before a runtime change.) | `tuhoa_nham.c7` precondition | [tuhoa-profile/TUHOA_PROFILE_DECISIONS.md](tuhoa-profile/TUHOA_PROFILE_DECISIONS.md) |
| SA-14 | 壬 化科 binding for 全書 clauses: 天府 or 左輔. Without it, SR-C-03 stays blocked on this point. | `tuhoa_nham.c7` precondition | tuhoa-profile; `citation-readiness-v1/semantic-adjudication/DECISION_TABLES.md` |
| TP-03 + HW3-C-10 | The year boundary. TP-03 is for the birth-year stem keying natal Tứ Hóa; HW3-C-10 is for temporal rules. They are separate, linked questions; decide them in one session. | Boundary cases for both candidates | tuhoa-profile; `knowledge-wave-3/temporal/HUMAN_REVIEW_REQUESTS.md:16` |
| TP-04 | Leap-month convention for the lunar birth month (links HW3-C-05) | tuhoa_nham boundary cases | tuhoa-profile |
| TP-05 | 子-hour and day-rollover convention | tuhoa_nham boundary cases | tuhoa-profile |
| R10 (owner part) | Adopt the reviewer's R10 ruling as the classification standard. The reading itself is the domain reviewer's. | Closing R10 / SA-01 | [r10-adjudication/R10_DECISION.md](r10-adjudication/R10_DECISION.md) |
| Q-BR-01.C | May a 全書 clause be evaluated with another profile's grades? Options: C-STRICT, C-LABELLED, C-POLARITY or C-NONE, plus legacy labels for TD-15/17. | The 14 affected conditional specs that depend on part C only (of 19 in total) | [brightness-adjudication/BRIGHTNESS_DECISION.md](brightness-adjudication/BRIGHTNESS_DECISION.md) |

### Later, or conditional

| Id | Decision | Condition |
| --- | --- | --- |
| NC01-AGE-CONV | Age-on-anchor convention | Only if the panel chooses NC-01 scope S-A |
| OD-1 | Apply the 850734 re-pin map to frozen records, or keep it as an addendum only | After RP-04 and the 12 re-pin readings |
| RP-05 to RP-09, RP-12 to RP-14 | Engineering-bound rows, term sequences, wording rows, editorial rows, permission, Git history, copies outside the inventory, pilot scope | After session O2 (see the rights-policy approval sequence) |
| TP-02, HW-10.c, TP-ENG-01 | Cross-layer table, default profile, engineering prerequisites | Only before any runtime change. **Not authorised here.** |
| TXV-02, TXV-07 (and owner parts of TXV-03, TXV-13, TXV-30) | Owner parts of textual-variant items | See textual-variant-adjudication |
| HW-11 | Commission a search for a second printed 全書 | Non-blocking |

## What no owner decision here does

- It does not mark a gate MET; scoring is a separate append-only addendum.
- It does not activate a predicate or select a runtime profile.
- It does not change `tuHoaMap.json` or `starStatus.json`.
- It does not apply a re-pin.
- It does not replace a quotation.
- It does not authorise release.
