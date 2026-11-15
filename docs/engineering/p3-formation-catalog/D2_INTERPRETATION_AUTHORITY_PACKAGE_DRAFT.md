# D-2 formation interpretation authority: decision package (DRAFT)

**Status: `DRAFT_RECOMMENDATION_NOT_ADOPTED`.** Prepared by an AI author (Claude Opus 5.5) on branch `p3/formation-catalog-v2` from `main` `3b47f537`. This file recommends only. It adopts nothing, approves nothing, changes no pin and releases nothing. The owner decides through the lightweight decision procedure in `AGENTS.md`.

It builds on [D2_FORMATION_AUTHORITY_CONTRACT](../../planning/D2_FORMATION_AUTHORITY_CONTRACT.md) (`D2-FORMATION-AUTHORITY/v1`, still `RECOMMENDED_PENDING_OWNER_ADOPTION`). That contract settles structural status only. This package lists what must also be decided before any formation prose can become public.

## 1. Present state (evidence)

| Item | State |
| --- | --- |
| Formation V3 definitions | 46 = V1 7 + catalog V1 9 + catalog V2 30 (18 conflict variants, 12 capture-bound) |
| Evidence COMPLETE | 8 (FD-01..06, FD-P3-27, FD-P3-28) |
| Reach structural APPLIES on the 1,152-chart cohort | 3 (FD-02, FD-06, FD-P3-28) |
| Interpretation-eligible | 0; `interpretationAllowed` is false on every result |
| WITHHELD Vietnamese drafts | 6, NOT_REVIEWED ([interpretation-candidates.withheld.json](interpretation-candidates.withheld.json)) |
| Blocked operands for formations | brightness (MDC-P2BR/1 covers P2 palaces only), Tứ Hóa, Tuần/Triệt scope, birth stem, undefined sets |

## 2. Decisions D-2 must take

Each row is a separate decision. Adopting one does not imply the others.

| Id | Question | Options | Recommendation |
| --- | --- | --- | --- |
| D2P-1 | Adopt the structural contract | Adopt `D2-FORMATION-AUTHORITY/v1` as written; or with edits; or reject | Adopt, with one edit: name `conflictHold` and `evidenceHolds` (already implemented) as rules that can only lower a status or evidence state |
| D2P-2 | `definitionDigest` algorithm (D2-R1 needs it; none is adopted) | (a) sha256 of canonical JSON of the frozen definition; (b) a hash of selected fields only | (a), with key-sorted canonical JSON. A digest over every field means any edit forces fresh review |
| D2P-3 | How a conflict variant group (the 9 groups FD-V05..FD-V55) is decided | (a) a fresh, independent tie-break review by a registered AI reviewer, then an owner decision record per group; (b) keep both readings permanently and show both; (c) withdraw the formation | (a) per group. Until a group is decided its variants stay UNRESOLVED (`VARIANT_CONFLICT_OPEN`). Where the variants share one predicate (combo_07, combo_11), the record can say so and pick the predicate without picking a reviewer |
| D2P-4 | Which evidence tier can ever carry prose | Only `source_bound` with an AI_ACCEPTED decision and COMPLETE evidence; or also `capture_bound` | `source_bound` only. A capture (FD-C*) is promoted only by adding a reviewed span file plus an accepted decision in a separate PR |
| D2P-5 | Unapproved zone conventions (`CONV-HOI-HOP-ZONE`, `CONV-HOP-CHIEU-ZONE`, `CONV-CHIEU-ZONE`) | Approve an alternative per convention; or leave UNRESOLVED | Decide each one separately with a cited source. For `CONV-CHIEU-ZONE`, `opposite` is unsatisfiable and not source-stated (escalation review on #609), so `aspect` is the only live candidate |
| D2P-6 | 19.5 qualifier effects (chiết giảm, the exemption list, the bần tiện mitigation) | Successor qualifier-effect contract; or keep `NOT_AUTHORIZED` | Keep `NOT_AUTHORIZED` until a successor contract defines the Sát tinh and Bại tinh sets. Prose must never say "weakened" without one |
| D2P-7 | Undefined source sets (Sát tinh, Bại tinh, Tứ Sát, Tam Không, "nhiều sao xấu") | Bind them to a source-stated enumeration; or keep them UNRESOLVED | Bind only where a source enumerates the set. Do not borrow P2-SETS lists into formations without a decision that names formations |
| D2P-8 | Operand activation for formations | Extend MDC-P2BR/1 scope; adopt Tứ Hóa, Tuần/Triệt-scope and birth-stem contracts | One explicit decision per operand that names formation definitions. P2 activation does not carry over |
| D2P-9 | Interpretation unit form | A reviewed unit bound to `(definitionId, definitionDigest, passageDigest)`, released under Release governance V2 | Adopt. Wording: traditional framing ("Theo sách ghi"), both polarities kept, no certain medical, mortality or fertility prediction. Mortality wording (phu-giai/90) also needs an explicit editorial safety rule |
| D2P-10 | Display and peers | Formations shown beside star units with no precedence or netting (D2-R6); anchored only to listed anchors (D2-R7) | Adopt as written. If no formation unit is released for an anchor, show a neutral unavailable message, never general text |
| D2P-11 | Runtime formula changes (formulaV1) | One reviewed PR per formation (D2-R9) | Adopt. Pending items: `loc_ma_tan_bien_xung` `menh_or_opposite` defect; combo_54 `formulaComparison` re-review |

## 3. Minimum path for the first public formation (illustrative, not a plan to release)

FD-P3-28 (Phiếm Thủy Đào Hoa) is the only source-bound definition with COMPLETE evidence and no blocked operand that reaches APPLIES on real charts. To publish its prose, all of the following would be needed:

1. D2P-1 and D2P-2 adopted.
2. D2P-9 adopted.
3. A reviewed interpretation unit bound to the FD-P3-28 digest and released under governance V2.
4. HTTP and UI integration showing it only on a matching chart.

None of these exists today.

## 4. Counterexamples the adopted rules must keep

| Case | Expected |
| --- | --- |
| A conflict variant whose geometry matches (FD-V07A, Cự Nhật at Mệnh) | UNRESOLVED (`VARIANT_CONFLICT_OPEN:combo_07`), held status disclosed |
| A capture whose geometry matches (FD-C29) | UNRESOLVED (`SOURCE_EVIDENCE_INCOMPLETE`) |
| A hold-free copy of a held definition passed by a caller | Evidence is still lowered by the pooled definition's holds |
| A formation with brightness once MDC-P2BR/1 is active for P2 | Still `BLOCKED_OPERAND:brightness` |
| Structural APPLIES with no released unit | No prose; `interpretationAllowed` false |
