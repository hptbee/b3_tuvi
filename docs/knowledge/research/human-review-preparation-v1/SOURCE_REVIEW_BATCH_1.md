# Source Review batch 1: tuhoa_nham and NC-01 (Lead)

This is the first small batch prepared for a **real** Source Review session.

**Current state.**
- **Eligibility stays 0 of 19.** No gate is MET, and every recorded status is copied unchanged from `citation-readiness-v1/source-review-readiness/READINESS.json`. The packet validator checks this gate by gate.
- No panel decision, reviewer identity or signature is supplied.
- No AI-proposed scenario is a c9 case; each is labelled `AI_PROPOSAL_NOT_C9`.

**What a panel record does not do.** A panel record does not score a gate. Scoring is a separate, append-only addendum written after the records exist (`human-review-protocol/PROCESS.md`). The S1–S6 scoring rule is an unadopted proposal until the standard owner rules on HW3-C-08.

Dossiers: [tuhoa-nham-review/DOSSIER.md](tuhoa-nham-review/DOSSIER.md) (R7) and [nc01-review/DOSSIER.md](nc01-review/DOSSIER.md) (R8). Process and templates: [human-review-protocol/](human-review-protocol/PROCESS.md) (R9).

## Recorded gate status (unchanged)

| Candidate | c1 | c2 | c3 | c4 | c5 | c6 | c7 | c8 | c9 | c10 | Unmet | Eligible |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | ---: | --- |
| tuhoa_nham (SR-C-03) | PARTLY | PARTLY | PARTLY | N_A | N_A | N_A | NOT_MET | PARTLY | NOT_MET | PARTLY | 7 | no |
| NC-01 | PARTLY | PARTLY | PARTLY | PARTLY | NOT_MET | NOT_MET | NOT_MET | PARTLY | NOT_MET | NOT_MET | 10 | no |

The criteria are c1–c10 from `knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md:13-22`.

## What each candidate needs before a c7 decision

Requirements are drawn from `HUMAN_REVIEW_PRIORITY_MATRIX.json` (`sourceReviewBatch1`), which the builder checks resolve to real rows.

### tuhoa_nham — scope "壬 化科 = 天府 (全書, natal)"

1. **Owner:**
   - HW3-C-08 (the standard)
   - HRP-01 (protocol rules)
   - PANEL-APPOINT
   - HW-10.a / .b (named profile beside the runtime row)
   - **SA-14** (壬 化科 binding; without it SR-C-03 stays blocked)
   - TP-03 (birth-year stem boundary), TP-04 (leap month), TP-05 (子 hour)
   - R-5 (NAJ terms) and R-3 (Wikisource)
2. **Readers:**
   - TP-OP-01, the c3 operand expansion (READER_QING, or explicit panel acceptance)
   - HW-01, the Ming 壬 cell — only if the scope makes a Ming claim
3. **Panel:** ratify c1 and c2. The governing lines are WS2 76 and 82. Within the ratified WS2 76–84 range, lines 77, 79, 81 and 83 are **not committed** and their content is unknown. Then the c7 decision, `tuhoa_nham.c7` (TPL-C7).
4. **c9:** an independent human designer (C9-DESIGNER) who wrote none of the research.
   - Design starts after c3 and the c7 profile name are recorded, without seeing the AI properties.
   - A separate reachability checker files one TPL-REACH record per case.
   - Expected outcomes come from the source, never from the runtime.
   - **Reachability:** every input can be reached, but a 全書 output cannot be observed in the runtime, which has one table (左輔 for 壬) and no profile selector. The two profiles differ when 天府 and 左輔 fall in different palaces.
5. **Engineering:** TP-ENG-01. This comes only after approval and needs separate authorisation. **Not here.**

### NC-01 — scope options are open; the panel has not chosen

1. **Owner:**
   - HW3-C-08, which also covers what "independent" means. It is not a panel question.
   - HRP-01 and PANEL-APPOINT
   - HW3-C-10, the year boundary, which decides the birth-year triad near new year. It is linked to TP-03.
   - R-5 and R-3; R-4 only if iztro copies are shown
   - NC01-AGE-CONV, only under S-A
2. **Panel:** NC01-SCOPE. **The scope option comes first**:
   - S-A: ages included; every gate stays open.
   - S-B: anchor and direction only. c5, c6 and c10 lose their age objects only once the panel records that, and c6 still needs an explicit exclusion.
   - S-C: a step without absolute ages. This option was proposed by R8 and is not listed in the record.

   Then ratify c1–c4 and make the c7 decision (`NC-01.c7`). Recorded statuses are **not** pre-marked N_A.
3. **Readers:**
   - NC01-WV-1 (自/起), needed for every option
   - HW3-C-06 (S-A; S-C for the step)
   - NC01-WV-2, only if W1 is relied on
4. **c9:** same designer independence and blinding as above. Coverage minimum: all four triads × both sexes, plus negatives and boundaries.

## Shared session plan (proposed)

1. Owner session O1: HW3-C-08, HRP-01, PANEL-APPOINT.
2. Owner session O2 (rights): R-5, R-3, R-4.
3. Owner session O3 (conventions): HW-10.a/.b, SA-14, TP-03 + HW3-C-10, TP-04, TP-05.
4. Readers, which can run in parallel: TP-OP-01, NC01-WV-1, HW-01 (if Ming scope), HW3-C-06 (if S-A/S-C).
5. One panel session, with candidate-prefixed question ids PQ-NHAM-xx and PQ-NC01-xx:
   - the NC01-SCOPE decision;
   - c1–c4 ratifications;
   - the c7 decisions for both candidates.
6. An independent c9 designer and a reachability checker per candidate.
7. A separate scoring addendum (not part of this packet) re-scores the gates from the recorded evidence.

**Nothing in this plan authorises runtime use, a table change, a profile selector, a default profile or release.**
