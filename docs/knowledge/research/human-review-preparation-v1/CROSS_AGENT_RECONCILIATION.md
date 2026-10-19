# Cross-agent reconciliation (Lead)

How the nine workstreams were joined into one packet:
- the canonical ids;
- the Lead rulings on conflicts;
- the record corrections;
- the disagreements kept open;
- the deviations from the contract.

Workers' own files are not rewritten by the Lead. Every fix listed here was applied by the owning worker after review.

## 1. Canonical ids and aliases

| Canonical | Aliases | Ruling |
| --- | --- | --- |
| RP-02 | R-1 (citation-readiness-v1), OD-2 (v3) | One answer settles all three |
| R-5 | OD-5 | The NAJ terms record (gate c8) |
| R10 | SA-01 | The reading goes to the domain reviewer; adoption as a classification standard goes to the owner. This supersedes the routing "domain lead" in citation-readiness-v1 `HUMAN_DECISION_PACKET.md:15`, which is not edited. |
| Q-BR-01 (parts A, B, C) | SA-04, SA-05, SA-06, HW31-A-10, HW31-B-06, HW31-C-12(a), HW31-C-12(b) | One coordinated process; parts A and B are readings, part C is owner policy |
| TP-OP-01 | R7 `c3-gloss`, tuhoa_nham.c3, tuhoa_canh.c3 | One operand-expansion reading (18 abbreviations) |
| TP-ENG-01 | R7 `ENG-SELECTOR` | Engineering prerequisites; not authorised here |
| HW-10 | Parts .a, .b, .c (Tứ Hóa half only) | The formation-name half of HW-10 is out of scope and stays as recorded |
| TXV-01 … TXV-30 | TC-01…15, HQ-B-01, HQ-B2-0x, SA-21, HW3-B-09 and others (per `mapsTo`) | The TXV prefix avoids LEGACY_MEANING_AUDIT's TV-01…24 |
| PQ-NHAM-xx, PQ-NC01-xx, OQ-NC01-xx | (formerly PQ-01…13 in both dossiers) | Prefixed per candidate to avoid collisions in one panel session |

The machine-readable map is `HUMAN_REVIEW_PRIORITY_MATRIX.json` (`aliases`; each row's `aliases`).

## 2. Lead rulings

1. **TP-03 and HW3-C-10 are separate questions, linked.** HW3-C-10 is the year boundary for temporal rules, routed to "domain lead / policy" (`knowledge-wave-3/temporal/HUMAN_REVIEW_REQUESTS.md:16`). TP-03 is the same kind of convention applied to the birth-year stem that keys natal Tứ Hóa.
   - Both are owner decisions with domain-reviewer input, and neither belongs to the panel.
   - One owner session is recommended for TP-03, TP-04, TP-05, HW3-C-10 and HW3-C-05.
   - This settles V2-05 and V3-05, which disagreed on aliasing.
2. **SA-14 is an owner precondition of `tuhoa_nham.c7`.** Without it, SR-C-03 stays blocked on this point (SA-14 decision table; `DECISION_TABLES.md:248-262`) (V2-01).
3. **HW3-C-08 belongs to the standard owner, not the panel.** It covers adopting S1–S6 and defining "independent" for c9. S1–S6 is presented everywhere as an unadopted proposal (V2-02, V2-11).
4. **A panel record does not score a gate.** Approval records carry the prior status plus evidence references for a later, append-only scoring addendum (V2-03).
5. **Role vocabulary.** All workers use R9's roles. LEGAL_ADVISOR, ENGINEERING_OWNER and READER_VN were added as PROPOSED roles. HUMAN_REVIEWER became DOMAIN_REVIEWER (V3-07, V2-16).
6. **Convention decisions TP-04 (leap month) and TP-05 (子 hour)** were added to R6, so the tuhoa_nham boundary properties have owners. Boundary properties that rest on conventions are convention partitions (`sourceDefinesThisBoundary` = NO), not source-defined boundaries (V2-15, V2-04).
7. **Runtime-dependent self-checks are drift-guarded.** R3, R5 and R6 read `backend/` files. Codex is changing `backend/`, and research CI runs packet checks on every PR. Each such check runs strictly only while the file's recorded LF sha256 matches; otherwise it is skipped with a warning (V3-01).

## 3. Corrections to earlier records

These are recorded here and in the workers' files. Earlier frozen files are not edited.

| Item | Correction | Where |
| --- | --- | --- |
| 日/月 (WS2 L199 vs W2 L51) | v2 and TC called it an alignment artefact; it is a real family divergence (iztro zh_CN reads 日) | TXV-08 |
| CIS-A-02 | Records 丙戊 while citing WS3:530, which reads 丙戌. The same note also reads 丁巳 (the co-variant). | TXV-12 |
| R10 pointers | R10 does not originate in knowledge-wave-2. It starts at `knowledge-wave-3-1/integration/VALIDATION.md:48`, and `R10_REEXAMINATION.json` is in source-reproducibility-v1. | r10-adjudication |
| "0 陷 among the 15 閑 list cells" | Holds only for W2 and the Ming chart W1C. WQC/WS3 and the Ming 卷五 tables grade some list cells 陷. | brightness-adjudication |
| HW-10 "reused unchanged" | The Tứ Hóa half was split into .a/.b/.c | tuhoa-profile |
| HW-01 / visual-collation | `visual-collation/` holds no Ming Tứ Hóa evidence | tuhoa-profile |

## 4. Hash drifts explained (from PR #103)

The Lead edited three citation-readiness-v1 files in PR #103 after their workers had recorded hashes. In each case the current hash is the merged, frozen content on `main`, and each worker that read the file noted the drift.

| File | Recorded by its worker | Why it changed |
| --- | --- | --- |
| `source-review-readiness/READINESS.md` | `59f26acb…` | NOT_MET wording fix |
| `quotation-classification/REMEDIATION_MATRIX.json` | `dd10ac4b…` | Tooling input pins re-pinned after merging `main` |
| `repin-adjudication/counts.mjs` | `e7dd95ce…` | The freeze-manifest key is now located by column |

## 5. Disagreements kept open

- **R10:** positions A (whole entry), C (each attribute) and P (both) stay open. There is no default.
- **Q-BR-01:** no reading of 閑宮 or 陷地 is chosen. The Ming self-contradiction on 庚 (the 四化訣 row against the 戌 list) is stated, not resolved.
- **The whole Ming column is AI-only, from one model family.** No human has read the NAJ images.
- **Same-family agreement is not corroboration.** All Qing witnesses are treated as one family.
- **The decider for R10** was recorded inconsistently in the record. The Lead's routing is in §1.
- **The NC-01 scope option S-C** was proposed by R8 and is not in the record. It is labelled as such.
- **The formula consumer lists differ:** R6's string scan finds 45 consumers, against wave-3's 15/25/37/51. This is noted, not reconciled.
- **The Codex planner's suggestion counts** (1,347 / 104 / 531) are not reconciled with C1's strategies (R1 note).

## 6. Contract deviations

- **R3 and R5 each ran one read-only `git status`** against the contract's no-git rule. Neither changed anything.
  - R5 disclosed it in its README.
  - R3 disclosed it to the Lead, but its README still said "No git command was run". The follow-up review caught this (V3F-02), and R3 has since corrected its README.
- R4 replaced some 4-character runs copied from REPIN_MAP's `supports` fields with placeholders, as a protective redaction.
- No worker wrote outside its directory. No worker added a hash pin on `scripts/research/*`, `.github/*` or the freeze manifest.
