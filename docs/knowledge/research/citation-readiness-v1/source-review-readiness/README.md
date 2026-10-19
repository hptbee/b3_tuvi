# Source Review readiness (Agent C3)

This directory follows [CONTRACT.md](../CONTRACT.md). Agent C3 ran no git command and made no network request. It edited no frozen packet, score, gate state, claim, disposition, profile or runtime file. The files here contain no T1, V1 or H1 text and no source passage text, only locators, line numbers and short operand names. Nothing here is SOURCE_VERIFIED, no AI review is human review, and `RELEASE_AUTHORIZED` is NO for every candidate.

| File | Content |
| --- | --- |
| [READINESS.json](READINESS.json) | The 19 candidates, each gate by gate. Every unmet gate carries the exact act needed, the role that must do it (v3 roles) and its contract states. The file also holds the six groupings. |
| [READINESS.md](READINESS.md) | Summary table, the c7/c8/c9 focus, the groupings and the next batch. |
| `counts.mjs` | A read-only re-derivation. It writes nothing; exit 0 means pass. |

## Result

- **0 of 19 eligible.**
- **No score changed.** The recorded gates equal the frozen Wave 3 `finalScores`, the v3 `currentScores` and the Wave 3.1 `wave31Score` values.
- **Gates:** 177 of 190 are unmet and 13 are N_A. None is MET.
- **c7, c9 and c8:** c7 and c9 are NOT_MET for all 19, and c8 is PARTLY for all 19.
- **Qing governing lines:** 10 of 25 are committed. This was re-derived from the `EXCERPT_INDEX.json` ranges, and it agrees with v3 for all 25 lines.
- **Proposed next batch for actual human review:** tuhoa_nham and NC-01, with dai_han_anchor as an optional third. This is not a minimality claim; the selection rule and disclosures are in READINESS.md §Groupings 6.

## Findings

These findings are recorded here only. They are not applied to frozen files.

1. **Rights evidence.** The NAJ, Wikisource and iztro terms have been AI-observed by C2 (EV-NAJ-SECONDARY-USE, EV-WS1/2/3-RENDER, EV-IZTRO-LICENSE), so each is EVIDENCE_AVAILABLE. None is owner-recorded, so c8 stays PARTLY.
   - When v3 was written, its statement that "Wikisource CC BY-SA is already known" was unsupported; the v3 licence file records that the footer was unobserved.
   - C2 has since observed a site-wide CC BY-SA 4.0 footer. Edits from 2020 and 2023 may fall under 3.0.
2. **NC-02 and NC-03 locators.** Neither has a line-level governing locator. A 斗君 heading sits inside the committed WS2 range 139–155, at WS2 145 and 147, but no record binds NC-02 to those lines.

## Evidence receipt

**Commands** (run from the repo root; `<scratch>` is the session scratchpad):

```
node <scratch>/cr/C3/build-readiness.mjs        # writes READINESS.json only
node docs/knowledge/research/citation-readiness-v1/source-review-readiness/counts.mjs   # exit 0, problems []
tr -d '\r' < <file> | sha256sum                  # input hashes (LF content)
```

The builder is scratch only: `build-readiness.mjs` has sha256 `9d995fb8f06b4d835090aa1a8a12df7a36235782630d5d72169ff3c1d7334486`.

**Inputs.** Paths are relative to `docs/knowledge/research/`, and each hash is a sha256 over the LF content. All the files are LF already. The hashes for the candidates, dossiers, v1 blockers, standard and excerpt index equal the values that v3 F recorded.

| Input | sha256 |
| --- | --- |
| citation-readiness-v1/CONTRACT.md | `22b5296c16707b61b8cca33c986058f0ff00716cf95d5d5a6b0e3f7edbe2d1df` |
| knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md | `3b41774558a25c5a9091efeb6e9939433aa4711a675f9c8f629f88e1b54f27ca` |
| knowledge-wave-3/temporal/SOURCE_REVIEW_CANDIDATES.json | `da04f42a33acd51e5707452193b8f4430c3403f7e3eb712c8400ec3ab16b164f` |
| knowledge-wave-3-1/source-review/SOURCE_REVIEW_DOSSIERS.json | `5fc0fd517bf3bbbca7739681965762b6fed579f0a9779efe3d0be0ff2cfe739b` |
| knowledge-wave-3-1/source-review/EXAMPLE_PROPOSALS.json | `3d3a2b31985d43bd92b171d39cd3c6058a30d66962ac53440fe27b421b225557` |
| source-reproducibility-v1/SOURCE_REVIEW_BLOCKERS.json | `9686f80ea8515c3e920e7b398a9d8a433a63f9396b9c6228505135a71cd73d70` |
| source-reproducibility-v3/source-review-update/CANDIDATE_REASSESSMENT.json | `b7e2c87cb6780ffb0106cf5270e2877b28a5750e0d9096473daa5c451d97181c` |
| source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json | `f9a2f776180bd9abf2b9acd6e15af31fcf12c22ef33c370151aad72c65a16443` |
| source-reproducibility-v3/qing-excerpts/LICENSE_AND_ATTRIBUTION.md | `6456a01482f38b4d846476cd5da90b22899bd55c3981e8542358679bccfe0aff` |
| source-reproducibility-v3/HUMAN_VERIFICATION_QUEUE.md | `71ae50394f57c41cbe774df2402b3d55b545f95e53ac56c486684e31d17df8c7` |
| knowledge-wave-2/SOURCE_REVIEW_READINESS.md | `a766d2711ecd10e81837b0ea6b4c3c98c0a74ac02f928b031ebbf3ca3c586e69` |
| citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json (C2) | `144efdc1809b83f8d12f2530f82c304a0916105afa4d6914bfdbb01b0b1b1a4b` |

`counts.mjs` fails if any input hash changes, including CONTRACT.md and the C2 RIGHTS_MATRIX.json. If either is edited, its input hash has to be refreshed.

**Outputs:**

| File | sha256 |
| --- | --- |
| READINESS.json | `af49bfac9fb1eac3460672a6ba50c32315217b651c455e7b28d08942f422bc90` |
| READINESS.md | `59f26acb27b63816e547b33c3864dc3d852d95de0d6c17db9c3a8da51f88d4ae` |
| counts.mjs | `4c7a5e33beaaa83d06e3cd0de08cf45bf099e68227263ac19e207be9cb2881a1` |

README.md is not hashed, because it contains this table.

**What `counts.mjs` checks:**

- the input hashes;
- that every recorded gate equals the frozen value in all three sources;
- that every unmet gate has an act, a role and states, and that every N_A gate has none;
- that the states use only the contract vocabulary, with no `RELEASE_AUTHORIZED` or `ENGINEERING_READY`;
- that every candidate is ineligible;
- the committed flags, re-derived from the excerpt ranges (10 of 25);
- the example counts against `EXAMPLE_PROPOSALS.json`;
- the stored counts;
- that the groupings refer to real ids, and that every line of the next batch is committed;
- that no 6-character CJK run in these files occurs in the Qing excerpts, the iztro copies, the W1 transcriptions or the frozen pack texts, and that no CJK run reaches 12 characters.
