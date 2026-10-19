# Wave 3.1 final assessment

## How to read this

**Reproducing the figures.** Every number below comes from these scripts, run from the repository root:

- `node docs/knowledge/research/knowledge-wave-3-1/integration/counts.mjs`;
- `major-stars/counts.mjs`;
- `source-review/example-builder.mjs --check`.

**Scope.** This is research only. None of the following changed: the engines, formulas, brightness values, profiles, the meaning API, the SQLite store, the canonical index, claims, dispositions or release permissions. No figure here measures prediction accuracy.

**Baseline.** See [BASELINE_AND_CONTRACT.md](BASELINE_AND_CONTRACT.md) (`main` = `e76c252`; the branch has since merged `c687009`, PRs #91 and #92). Cross-track results are in [CROSS_DOMAIN_RECONCILIATION.md](CROSS_DOMAIN_RECONCILIATION.md).

## Status by deliverable

The six statuses are kept separate. **None** of the deliverables below has SOURCE VERIFIED, RUNTIME CHANGE AUTHORIZED or PUBLIC RELEASE ALLOWED.

| Deliverable | RESEARCH COMPLETE | SOURCE VERIFIED | HUMAN REVIEW REQUIRED | ENGINEERING READY | RUNTIME CHANGE AUTHORIZED | PUBLIC RELEASE ALLOWED |
| --- | --- | --- | --- | --- | --- | --- |
| Major-star cells (28) | 28 | 0 | 19 | 0 | 0 | 0 |
| Conditional interpretation specs (26) | 26 | 0 | 19 | 0 (CIS-A-25 withdrawn after the audit, because its 加 knob is still open) | 0 | 0 |
| Conflict topics (10) | 10 | 0 | 10 | 2 (only for flagging the combo_30/48 defaults and adding a regression) | 0 | 0 |
| Legacy meaning audit (14 stars, 178 statements) | yes | no | yes (11 active requests) | no (handoff W31-L* are proposals) | no | no (unchanged) |
| Source Review candidates (19) | yes | no | yes | no | no | no; 0 eligible |

## 1. Major-star semantic depth

| Measure | Before | After |
| --- | --- | --- |
| Canonical compared cells (`comparedCellsIncludingDisputed`) | 41 | **41, unchanged.** Under the counting contract, only canonical records count, and this packet adds none. |
| Under-compared contextual cells | 126 | 126 in the canonical index |
| Packet-level comparisons (`packetComparedCells`) | — | 28 cells: 4 AGREE, 16 CONDITIONAL, 8 CONFLICT, 0 GENERIC_ONLY |

The packet counts are reported separately from canonical coverage. They are not added to 41.

**The 4 AGREE cells are not independently corroborated.** Their T1 prose matches W2 item by item, which looks like derivation from W2.

**Findings.**

- **陷地 verses for 七殺/武曲 are held.** The 全書 grade rows give these stars no 陷 cell. W2's own 閑宮 list (W2:56–60) is a candidate referent.
- **廉殺 in 遷移.** The 全書 layers differ in the modifiers they require.
- **W2 and WS3 brightness tables are kept apart.** They disagree on 巨門 辰戌, 太陰 寅 and the 太陽 陷 set.
- **W2 and T1 conflict for 官祿/財帛.**
- **天同戌 + 丁** has no 丁 year-stem referent for 化忌.

There are 195 evidence rows, of which 48 are AI-only Ming readings. The quote rows contain 240 unique quotes. A critic matched them against their sources.

111 quote rows cite WS1/WS3/T1 copies that exist only in the session scratch area, so they cannot be reproduced from the repository. The 140 rows that cite repository files match their lines exactly (`major-stars/README.md`).

## 2. High-impact source conflicts

Of the 10 topics, 5 are new and 5 confirm earlier waves.

- **combo_30.** The default can never fire. The encoding is faithful to the retained span, and that span's rule is itself impossible. Whether the web page also reads that way is AI-indicated only, so HW3-A-12 stays open.
- **combo_48.** The default can never fire. A second AI reading of the image gives 羊貞夾. Its loose reading would co-fire with combo_58, for the Mệnh anchor only.
- **combo_20/50.** Narrowed. Liêm and Sát share a palace only at 丑/未, and no table grades either star 陷 there.
- **庚 Tứ Hóa.** In the Ming 卷五 化凶 year lists (AI reading), the one clean pairing is the 戌 list (J:178), which pairs 庚 with 天同. The other loci are confounded. This agrees with the runtime and the Qing table, and contradicts the Ming 四化訣 row 日武同相.
- **Ming frames 75–76R** are newly transcribed (AI-only). They give the 魁鉞 丙丁 pair as 亥/酉, which matches the runtime.
- **Confirmed from earlier waves:** combo_41, combo_49, combo_53, 天空, and the brightness disputes.

## 3. Legacy website meaning audit

All 14 major stars and 178 current statements were classified:

| Classification | Statements |
| --- | ---: |
| SOURCE_SUPPORTED | 69 |
| SOURCE_SUPPORTED_WITH_CONDITIONS | 40 |
| LEGACY_UNATTRIBUTED | 31 |
| INSUFFICIENT_EVIDENCE | 29 |
| HUMAN_REVIEW_REQUIRED | 7 |
| SCHOOL_SPECIFIC | 2 |
| CONTRADICTED | 0 |

**Served statements.** 172 statements are served; the 6 that come from `rules` are not.

**The fallback.** 139 of 168 cells receive generic star text framed as a palace reading ("Tại cung X: …"). 138 of those cells have a palace-specific canonical record.

**"0 contradicted" depends on C's class rules R1–R4.** Those rules need human ratification (HW31-C-06). After a critic BLOCKER, C read the 諸星問答論 excerpts already in the repository. The Phase-1 headline ("giải ách belongs to Thiên Phủ") was withdrawn. Against Phase 1, 19 statements were reclassified and 2 were split.

A and C disagree on four Mệnh statements (TD-08/09, TA-07/08). A judges the entry as a whole and finds the legacy text flattens its conditions; C judges single attributes and finds them supported. The disagreement stays open (reconciliation R10).

Proposals only: the meaning contract (`source-review/MEANING_CONTRACT_PROPOSAL.md`) and the handoff W31-L1…L6. No content was replaced or published.

## 4. Source Review

**0 of 19 candidates are eligible.** Criteria 7 and 9 are NOT_MET for every candidate, and no score moved in this wave.

| Pack | Candidate | MET / PARTLY / NOT_MET / N_A | Status |
| --- | --- | --- | --- |
| SR-C-03 | Tứ Hóa 壬 | 0 / 5 / 2 / 3 | BLOCKED |
| SR-C-06 | combo_57 | 0 / 5 / 5 / 0 | BLOCKED |
| SR-C-02 | NC-01 | 0 / 5 / 5 / 0 | BLOCKED |
| SR-C-07 | combo_07 | 0 / 5 / 5 / 0 | BLOCKED |
| SR-C-08 | combo_41 | 0 / 5 / 5 / 0 | BLOCKED |

**Examples.** There are 37 **proposed** examples: 13 positive, 12 negative and 12 boundary.

- Each one has a full lunar birth input and a derivation from its source rule.
- Each was checked for reachability with a placement algebra that does not use the engine. `example-builder.mjs --check` reproduces the counts.
- None is a golden case, and none counts as a criterion-9 design.
- SR-C-06's S1/B1 are unreachable **only under the 地空 operand**.

**Blockers.** Criterion 9 needs an independent designer (HW31-C-10). Profile decisions are still missing.

## 5. Human verification

31 new requests (30 active). The single most important is the 陷/閑宮 question, which three tracks raised independently. See [HUMAN_REVIEW_QUEUE.md](HUMAN_REVIEW_QUEUE.md).

## 6. Source-profile decisions still required

- What 陷 refers to, and whether 閑宮 is a weak grade (R1).
- The 天空 operand for 全書 clauses (R2; HW3-B-09).
- 庚 and 壬 Tứ Hóa (HW-01).
- The combo_30 default profile (HW31-B-04).
- Whether the loose 羊貞夾 reading is acceptable (HW31-B-05).
- Whether the legacy channel may keep serving unattributed statements (HW31-C-01).
- Which W2 or WS3 table governs brightness-keyed clauses.

## 7. Engineering handoff

There is one deduplicated handoff with 15 items: [CODEX_HANDOFF.md](CODEX_HANDOFF.md).

These need separate authorization:

- W31-F1;
- W31-L1, L2, L3 and L4;
- W31-M1, M2 and M3, if a meaning layer is built.

W31-L6 also needs a frozen-file override.

## 8. Validation

See [VALIDATION.md](VALIDATION.md).
