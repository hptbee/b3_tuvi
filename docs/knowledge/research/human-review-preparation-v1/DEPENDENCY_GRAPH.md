# Dependency graph (Lead)

This page shows how decisions depend on each other, and what each one unblocks. Edges come from the worker data:
- R1 `dependsOn`
- R6 `decisionOrder` and preconditions
- R3 admissibility rules
- the R7 and R8 dossier preconditions
- the `sourceReviewBatch1` requirements in `HUMAN_REVIEW_PRIORITY_MATRIX.json`

An edge `A → B` means **B needs A first**. No node grants runtime use or release.

## Source Review batch 1

```mermaid
flowchart TD
  HW3C08[HW3-C-08 standard owner] --> PANEL[PANEL-APPOINT]
  HRP01[HRP-01 protocol rules] --> PANEL
  PANEL --> NCSCOPE[NC01-SCOPE panel]
  R5[R-5 NAJ terms] --> C8[c8 evidence]
  R3[R-3 Wikisource] --> C8
  HW10a[HW-10.a / .b] --> NHAMC7[tuhoa_nham.c7 panel]
  SA14[SA-14 owner] --> NHAMC7
  TPOP01[TP-OP-01 c3 operands] --> NHAMC7
  TPOP01 --> C9N[C9-DESIGNER tuhoa_nham]
  TP03[TP-03 birth-year stem boundary] --> NHAMC7
  TP03 -.-|linked; one owner session| HW3C10
  TP04[TP-04 leap month] --> C9N
  TP05[TP-05 子 hour] --> C9N
  HW01[HW-01 Ming cell, only for a Ming claim] -.-> NHAMC7
  NHAMC7 --> C9N
  NCSCOPE --> NCC7[NC-01.c7 panel]
  WV1[NC01-WV-1 reading] --> NCC7
  HW3C10[HW3-C-10 year boundary] --> NCC7
  HW3C06[HW3-C-06, only S-A or S-C] -.-> NCC7
  AGE[NC01-AGE-CONV, only S-A] -.-> NCC7
  NCC7 --> C9C[C9-DESIGNER NC-01]
  C8 --> SCORE[separate scoring addendum]
  C9N --> SCORE
  C9C --> SCORE
  SCORE --> ENG[TP-ENG-01 / engineering: separately authorised, not here]
```

Dashed edges are conditional.

## Cross-cutting standards

```mermaid
flowchart TD
  HWF05[HWF-05 Ming frames] -.-> QBRA[Q-BR-01.A]
  HWF05 -.-> QBRB[Q-BR-01.B]
  QBRA --> QBRB
  QBRC[Q-BR-01.C owner] --> QBRB
  QBRA --> CIS[19 conditional specs; PS-A-17, PS-A-45; combo_20, combo_50; TV-23, TV-24, TD-15, TD-17]
  QBRB --> CIS
  QBRC --> CIS
  R10R[R10 reading, domain reviewer] --> R10O[R10 adoption, owner]
  R10O --> SA01[closes SA-01; CIS-A-06 still blocked by HW31-A-07, SA-11, SA-06]
```

R3's admissibility rules:
- B-b needs A3.
- B-d needs C-LABELLED or C-POLARITY.
- B-e needs HWF-05.

## Rights and citation remediation

```mermaid
flowchart TD
  RP01[RP-01] --> RP02[RP-02 = R-1 = OD-2]
  RP01 --> RP03[RP-03]
  RP01 --> RP04[RP-04 frozen-file mechanism]
  RP11[RP-11] --> RP12[RP-12 Git history]
  RP02 --> RP05[RP-05 engineering-bound]
  RP04 --> RP05
  RP02 --> RP07[RP-07]
  RP04 --> RP07
  RP02 --> RP08[RP-08]
  RP02 --> RP13[RP-13]
  RP10[RP-10 legal] --> RP06[RP-06]
  RP10 --> RP09[RP-09 permission]
  RP02 --> RP14[RP-14 pilot]
  RP03 --> RP14
  RP04 --> RP14
  RP04 --- OD1[OD-1 re-pin application: decide consistently]
  REPIN[12 re-pin readings] --> OD1
```

## Smallest decisions with the widest reach

1. **RP-01 to RP-04** (owner): these unblock migration *planning* for 795 occurrences. Execution still needs RP-05, the source offsets, and rights.
2. **HW3-C-08, HRP-01 and PANEL-APPOINT** (owner): every panel and designer record depends on them.
3. **Q-BR-01** (one coordinated question): it replaces SA-04, SA-05, SA-06 and three HW31 items, and reaches 19 conditional specs.
4. **TP-OP-01** (one reading): it covers c3 for both tuhoa_nham and tuhoa_canh.
5. **R10** (one ruling, plus owner adoption): it closes SA-01.
