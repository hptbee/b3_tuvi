# Self-critique — Track C (Phase 1 and Phase 2)

## Phase 2: critic findings and how each was handled

All 13 findings were accepted. Two were accepted only in part; the reasons are given here, as the Lead asked.

| Finding | Action |
| --- | --- |
| BLOCKER: 諸星問答論 excerpts were never read | Accepted. All 14 excerpts (`knowledge-first-batch-9..12/qa-*-excerpt.txt`) are now locators (QA:). After the CP4 audit, 19 statements are reclassified against Phase 1 and 2 were added by splitting. Totals were recomputed. The Phase 1 headline "giải ách belongs to Thiên Phủ" was wrong and has been withdrawn. HW31-C-02 and HW31-C-07 were rewritten. |
| ↳ TS-04 (implied move to SOURCE_SUPPORTED) | **Partly rejected.** QA that_sat:3 實成敗之孤辰 attests 成敗 but not "bất ngờ" (sudden), so under rule R4 the class is INSUFFICIENT_EVIDENCE. |
| ↳ TD-05 (implied move to SOURCE_SUPPORTED) | **Partly rejected.** QA duong:3 女為夫主 holds for a female chart, so "chồng" is WITH_CONDITIONS. "con trai" was split off as TD-05b and stays LEGACY_UNATTRIBUTED; no witness gives a son symbol. |
| MAJOR M1: S1 and B1 are unreachable only under 地空 | Accepted. Both are labelled operand-dependent, with counts under the year-branch 天空: S1 2,900 and B1 145, which match the critic. P1–P4 also carry that count (145 each). The dossier no longer says the flank geometry is profile-independent. |
| Served count 170 vs 171; rules = 6 | Accepted. The count is now computed: 172 of 178 served, because 6 statements come from `rules` (TD-18 is LIFE_OUTCOME). Phase 1 had both numbers wrong. |
| SR-C-07 B1 = 144 | Accepted. B1 now excludes the other 四殺/劫空. |
| SR-C-07 B2 羊陀夾忌 confound | Accepted. The note is added, and B2b (丁 year, 巨門化忌) is a clean variant. |
| 夾忌 precedents (IZ3 L476, NATAL L64, L547) | Accepted. The c5 downgrade proposal is withdrawn and HW31-C-09 is closed. |
| Inconsistent class rules | Accepted. Rules R1–R4 are now written down and applied to every statement. CONTRADICTED went from 4 to 0. |
| VK-11 → WITH_CONDITIONS (Q:638) | Accepted. |
| No enumerator | Accepted. `inputSpace()` and `enumerate()` were added to `reachability-algebra.mjs`, and `example-builder.mjs --check` reproduces every count. |
| Contract §43 implies a new gate | Accepted. `contentKind` is now metadata only, and §4 is retitled "Release (no new gate)". |
| NITs: "176 verbatim"; TV-24 locators; 南派 scope | Accepted. The text check now separates 173 literal matches from 5 spliced or paraphrased statements. TV-24 cites Q:57 and QA ziwei:3. The 南派 label is described as covering the whole table. |

## CP4 audit round

- **R1–R4 applied evenly.** VK-11 had been moved to WITH_CONDITIONS from palace-level conditions that belong to VK-12; under R3 it is SOURCE_SUPPORTED again (Q:72, QA vu_khuc:3). CM-02 was promoted from a 身命-limited dispute clause; it is back to INSUFFICIENT_EVIDENCE. TD-04, TD-08, TA-06 and DG-03 no longer carry missing conditions: the conditioned layers are recorded in the notes, as R3 says. The TV-06, TV-24 and TD-15 notes now drop the withdrawn Phase 1 wording.
- **Disagreement with A, kept on purpose.** TD-08, TD-09, TA-07 and TA-08 stay SOURCE_SUPPORTED, while A calls the two entries LEGACY_FLATTENS_CONDITIONS. Both views hold at different levels: A's is about the entry, C's about the attribute. The omitted adverse branches are recorded on TD-09b and TA-09. If the owner adopts a "most restrictive layer" rule (HW31-C-02), these move to WITH_CONDITIONS.
- **SR-C-06.** P1–P4 and N1/N2 are now marked operand-dependent, like S1/B1: 1,740 inputs under the hour operand vs 145 under the year-branch operand for each positive.
- **Rule locators.** These now point at the condition/description lines (38–39, 42–43, 75–76, 79–80; 75–80 for the qualifier) and are marked as composite text, not literal substrings.

## Remaining limits

- **One witness family.** The witnesses are still one family: Qing Quanshu via the iztro pin, prose plus Q&A. The Q&A is the same pin, not independent corroboration. No 天機 or 天梁 Q&A excerpt is in the repository.
- **Vietnamese prose.** It enters only through A's matrix (T1 lines) and the wave-2 brightness matrix. SCHOOL_SPECIFIC is probably still under-counted.
- **Rules R1–R4 are mine.** They were written after the critic's review and need ratification (HW31-C-06). Rule R3 (any unconditional layer → SOURCE_SUPPORTED) is generous. A stricter "most restrictive layer" rule would move five statements back.
- **Splits and mappings.** Statement boundaries and the Vietnamese↔Chinese term mapping remain researcher inference.
- **Commit identity.** c687009 and 0f97d39 come from Lead messages. No git command was run.
- **Examples.** They are still researcher-written, so none is a criterion-9 design. Reachability excludes day 30 and leap months.
- **Placement verses.** The algebra's verses come from one iztro page (W2 lineage). Agent B reports a Ming witness for the 安南北斗諸星 verse (AI-only). That supports the major-star offsets, not 火鈴, 劫空 or 天空.
- **Shortlist.** combo_11 was not added. NC-01 ranks ahead of it under the ranking rule (0.375 vs 0.5).
