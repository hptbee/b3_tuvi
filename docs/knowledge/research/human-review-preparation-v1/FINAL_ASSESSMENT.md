# Final assessment: human review preparation v1

This packet turns existing research into decisions that real people can make: the owner, qualified readers, a Source Review panel, and an independent case designer. It adds **no new Tử Vi knowledge claims**.

**Scope limits.**
- Nothing is approved, verified, activated or released. **Source Review eligibility is 0 of 19**, and no gate is MET.
- No AI-proposed scenario is a c9 case, and no panel decision, reviewer identity or signature is supplied.
- The rights findings are not legal advice. Rights holders for T1, V1 and H1 remain **UNKNOWN**.

**Counts.** All figures are reproducible:
- `HUMAN_REVIEW_PRIORITY_MATRIX.json` is rebuilt by `build-priority-matrix.mjs`.
- Each worker's `counts.mjs` checks its own figures.
- `validate-human-review-preparation.mjs` checks the packet.

## Decisions, by who must make them

The priority matrix has **92 canonical decision rows**:
- 31 are tier 1, meaning on the Source Review batch-1 path or a cross-cutting standard;
- 51 are tier 2;
- 10 are tier 3.

Owners: OWNER 40, DOMAIN_REVIEWER 47, PANEL 5, READER_MING 16, READER_QING 3, READER_VN 1, LEGAL_ADVISOR 2, ENGINEERING_OWNER 4. A row may have more than one owner.

States: OWNER_DECISION_PENDING 38, HUMAN_REVIEW_PENDING 49, PANEL_DECISION_PENDING 4, INDEPENDENT_CASE_DESIGN_PENDING 1, RIGHTS_PENDING 11, ENGINEERING_PENDING 6, RESEARCH_PREPARED 7. A row may have more than one state.

Owner decisions are separated from expert readings:
- [OWNER_DECISION_PACKET.md](OWNER_DECISION_PACKET.md) — three proposed sessions.
- [DOMAIN_ADJUDICATION_PACKET.md](DOMAIN_ADJUDICATION_PACKET.md).
- [SOURCE_REVIEW_BATCH_1.md](SOURCE_REVIEW_BATCH_1.md) — panel acts.

## Workstreams

### R1 — Rights policy

- **14 owner decisions (RP-01–14).** These cover the 1,982 occurrences (T1 988, V1 849, H1 145), with 1,111 distinct texts by core hash and 1,229 by NFC.
- **Minimum viable owner decision: RP-01 to RP-04.** It unblocks migration *planning* for 795 occurrences, or 880 with an H1 locator + hash default.
  - Planning is not execution: 723 of the 795 lack source offsets, and every row stays RIGHTS_PENDING.
- **Highest-risk groups:**
  - all 145 H1 occurrences, because H1 is the only source with a restrictive site term observed;
  - 192 project-wording occurrences, 123 of them in D3 projection inputs;
  - the 80 P1 rows;
  - 8 occurrences over 150 code points.
- **Engineering-bound:** 308 (140 ENGINEERING_BLOCKED + 168 RETAIN).

### R2 — R10

- **Three documented positions:** A, whole entry; C, each attribute; P, both. No new position was invented and none is chosen.
- **Recorded scope:** 4 audit statements in 2 entries.
- **Applied generally:** 5 entries, 14 statements, 7 of them SOURCE_SUPPORTED. The baseline is 178 statements, 69 SOURCE_SUPPORTED.
- **One reviewer question.** The reading goes to the domain reviewer; adoption as a standard goes to the owner.

### R3 — 陷 / 閑宮

- **One coordinated question, Q-BR-01,** replaces SA-04/05/06 and HW31-A-10/B-06/C-12.
  - Parts A and B are readings; part C is owner policy, about evaluating a clause with another profile's grades.
- **Reach:** 19 conditional specs, 2 predicate specs, 2 formula rows and 4 legacy rules. 0 runtime cells carry a 閑 code.
- **New finding:** "0 陷 among the 15 list cells" holds only for W2 and W1C.

### R4 — The 12 re-pin cases

- **Grouping:** G1 Thạch Trung 3, G2 Nhật Lệ 2, G3 Thủy Trừng 3, G4 Cự Nhật 2, G5 文曲 1, G6 de-ngo-hung-do 1.
- **Review:** V1 reproduced all 12 locator decisions. Nothing is applied; OD-1 must be decided consistently with RP-04.

### R5 — Textual variants

- **30 items (TXV-01–30).** By tier: 21 P1, 2 P2, 7 P3. By state: 21 HUMAN_REVIEW_PENDING, 2 OWNER_DECISION_PENDING, 7 RESEARCH_PREPARED.
- **Can change interpretation:** 13 yes, 5 conditional. **Can change rule identity:** 10 yes, 6 conditional.
- **Record corrections:** TXV-08 (日/月 is a real divergence) and TXV-12 (CIS-A-02 丙戊 vs WS3 丙戌, plus the 丁巳 co-variant).

### R6 — Tứ Hóa profile

- **15 decisions:** OWNER 8, DOMAIN_REVIEWER 5, PANEL 2. HW-10 is split into .a/.b/.c for its Tứ Hóa half.
- **Matrix:** 28 rows over the 4 differing cells (庚科, 庚忌, 辛權, 壬科) and 8 witnesses. 7 rows are AI-only Ming.
- **No profile is selected.** All 5 profile options are `selected: false`.
- **New decisions:** TP-OP-01, TP-02, TP-03, TP-04, TP-05 and TP-ENG-01.

### R7 — tuhoa_nham dossier

- **Gates:** 7 unmet, unchanged.
- **c7 preconditions:** HW-10.a, SA-14, TP-OP-01, TP-03, HW3-C-08, plus HW-01 for any Ming claim.
- **c9 requirements:** filed on TPL-C9 and TPL-REACH, with 10 scenario properties labelled AI_PROPOSAL_NOT_C9.
- **Reachability:** every input can be reached, but a 全書 output cannot be observed in the runtime.

### R8 — NC-01 dossier

- **Gates:** 10 unmet, unchanged.
- **Scope options:** S-A, S-B and S-C (S-C was proposed by R8). The panel has not chosen, and the age criteria are not pre-marked N_A.
- **Owner prerequisites:** HW3-C-08, HW3-C-10 and the c8 records.

### R9 — Review protocol

- **Six separated layers** and 14 roles, some PROPOSED.
- **10 blank templates:** TPL-OWNER, ADJ, C7, C9, REACH, PANEL, COI, DIST, DISAGREE and CORR.
- **Process:** steps P0–P10 map each state to the record that clears it. There is no approval shortcut. Every PROPOSED rule needs owner adoption (HRP-01).

## Reviews

**V1 (sources and textual accuracy).** No BLOCKER and 1 MAJOR (TXV-12 context), which was fixed.
- Reproduced: R4 locators 12/12; R5's named items 5/5, plus 30/30 Qing readings; R3 3/3; R6 4/4 cells × 6 witnesses; R2 locator hashes 11/11; 170/170 receipt hashes.

**V2 (conditional semantics and Source Review).** No BLOCKER and 4 MAJORs, all fixed:
- SA-14 as an owner precondition;
- HW3-C-08 routed to the standard owner;
- no gate status in panel records;
- the TPL-C9 fields.

It also reproduced the R7 reachability counts with an independent implementation.

**V3 (rights, provenance, integrity).** No BLOCKER and 1 MAJOR (R5's self-check failed on backend drift), which was fixed.
- Leak scan: 15 hits, all names or hash hex. Hashes recomputed: 199, 0 mismatches.

**Minor findings.** The reviewers raised 27 minor findings: V1 6, V2 12, V3 9.
- 26 were fixed by the owning workers.
- V3-10 (two field shapes for "no outcome selected") is handled by the packet validator, which rejects a selected outcome in either shape (`outcomeSelected: true` or a non-null `selectedOutcome`).

Details are in [CROSS_AGENT_RECONCILIATION.md](CROSS_AGENT_RECONCILIATION.md).

**Follow-up.** One bounded follow-up review (V3) checked the fixes and the Lead integration.
- All 6 MAJORs were confirmed fixed, along with 8 of the 9 minors spot-checked.
- It found 2 MAJORs and 6 minors in the Lead integration, all fixed:
  - a Qing verse quoted outside the committed excerpts;
  - an R3 README that did not disclose its git command;
  - the 陷/閑宮 aliases attached to the wrong part;
  - the year-boundary node merged in the dependency graph;
  - Markdown claims and ids the validator did not check;
  - an unannotated hash drift;
  - a pending row without an owner;
  - Ming-print questions not routed to READER_MING.

See [VALIDATION.md](VALIDATION.md).

## Recommended next actions

1. **Owner session O1:** RP-01, RP-11, HW3-C-08, HRP-01, PANEL-APPOINT.
2. **Owner session O2:** RP-02 to RP-04, R-5, R-3 and R-4. RP-10 runs in parallel with a legal advisor.
3. **Owner session O3:** HW-10.a/.b, SA-14, TP-03 with HW3-C-10, TP-04, TP-05, Q-BR-01.C, and adoption of R10.
4. **Readers:** TP-OP-01, NC01-WV-1, Q-BR-01.A/B (after HWF-05), R10, SA-13, and HW-01 if a Ming scope is wanted.
5. **One panel session for batch 1, then independent c9 design and reachability checks.** A separate scoring addendum follows. Any runtime change needs separate engineering and release authorisation.
