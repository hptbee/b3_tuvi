# Self-critique — Track C, Phase 1

## Legacy meaning audit

- **One witness family.** Almost every locator points to the Qing Quanshu transmission (iztro Juan2, edition unauthenticated). Vietnamese prose sources for star symbolism were not in the repository. So SCHOOL_SPECIFIC is probably under-counted (only 2), and some of the 36 LEGACY_UNATTRIBUTED statements may be ordinary Vietnamese-school content. HW31-C-07 asks for the page check.
- **Researcher judgement in every row.** Splitting the text into statements and mapping Vietnamese paraphrase to Chinese terms (for example 性剛 → "gia trưởng", 衣祿 → "áo gấm") are inferences. A different split would change the counts. The boundary between LEGACY_UNATTRIBUTED and INSUFFICIENT_EVIDENCE is my own rule (silence vs partial topical overlap) and is applied by hand.
- **Same text, two classes.** Q:147 and Q:164 attach traits under 入廟. I classified those as SOURCE_SUPPORTED_WITH_CONDITIONS, but Q:127 and Q:183 traits as SOURCE_SUPPORTED. That is consistent with where the condition is written, not with any accepted gloss of clause scope.
- **CONTRADICTED is used sparingly.** There are 4 such statements: two unconditional intensifiers, one unreachable brightness condition, and one label set. The intensifier cases rest on inference (HW31-C-06).
- **Text-match check.** It is a fragment-containment test. 175 statements matched automatically. TG-05 was checked by hand: its fragment is a split of "y lý, tôn giáo và sư phạm".
- **Audited commit.** c687009 is taken from the Lead's message. Under the contract I ran no git command and verified only the files on disk.
- **Historical statements.** The 16 seed.js statements are kept so that their classification is not lost. Whether a deployed database still holds them depends on its seed history, which I cannot observe.

## Source Review

- **No score was raised.** That is correct under rule S1–S6. But I added one proposed downgrade (combo_57 c5) from my own reading of the same line. A stricter rule would be to propose nothing without a second reader.
- **The examples are mine.** They are therefore not criterion-9 designs, however carefully their reachability is checked. They are specified to full lunar inputs, which makes independent checking possible. It does not make them independent.
- **The algebra rests on one page.** `reachability-algebra.mjs` encodes verses from one iztro documentation page (W2 lineage). The 紫微 borrow rule is standard practice; only its day-1 anchors are checked against the verse. 火鈴 direction follows that page's worked example; other schools count 鈴 differently. Examples use 火鈴 only as an exclusion filter.
- **Calendar assumptions.** Reachability counts exclude day 30 and leap months, and they assume every sexagenary year has 12 months of at least 29 days. That holds for a 60-year cycle but is not proven here. The 子-hour day-change variant is avoided where possible, but SR-C-06 N1 needs the 子 hour by definition.
- **Selection.** I reassessed the Wave 3 shortlist and no other candidate. combo_11 (Thất Sát Triều Đẩu) is major-star-centred and might matter more for Agent A than NC-01 does.
- **Not yet synced.** I have not read A's or B's Wave 3.1 output. Four of the five dossiers are PRELIMINARY_AWAITING_SYNC.
