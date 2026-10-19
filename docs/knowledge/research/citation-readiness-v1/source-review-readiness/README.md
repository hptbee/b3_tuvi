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
- **Smallest next batch for actual human review:** tuhoa_nham and NC-01, with dai_han_anchor as an optional third. The reasons are in READINESS.md §Groupings 6.

## Findings

These findings are recorded here only. They are not applied to frozen files.

1. **Wikisource licence.** v3 F says "Wikisource CC BY-SA is already known". The v3 licence file says no licence template was observed on the pinned revisions and that CC BY-SA is general background only. This packet records the status as UNKNOWN.
2. **NC-02 and NC-03 locators.** Neither has a line-level governing locator. A 斗君 heading sits inside the committed WS2 range 139–155, at WS2 145 and 147, but no record binds NC-02 to those lines.
3. **iztro upstream reuse terms.** They are not recorded in the inputs.

## Evidence receipt

**Commands** (run from the repo root; `<scratch>` is the session scratchpad):

```
node <scratch>/cr/C3/build-readiness.mjs        # writes READINESS.json only
node docs/knowledge/research/citation-readiness-v1/source-review-readiness/counts.mjs   # exit 0, problems []
tr -d '\r' < <file> | sha256sum                  # input hashes (LF content)
```

The builder is scratch only: `build-readiness.mjs` has sha256 `bc64483c94f48a1395e869829064eb42538dee5d7b1a6374338e28ac5e8f31f1`.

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

`counts.mjs` fails if any input hash changes, the contract's included. If the Lead edits CONTRACT.md, the input hash has to be refreshed.

**Outputs:**

| File | sha256 |
| --- | --- |
| READINESS.json | `55bb3b5082118dd51e79494e87f09ea87375fbd048e8be08f2b6162de0e38c00` |
| READINESS.md | `b92aef5d63ea799b12e97d1366077ae7a852269ce54043f871fefe0ab110f22f` |
| counts.mjs | `eb597e8d81446c8e37e1f7833ee44a37d38d0e1d4ff4e879384cadcfdb5f12e8` |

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
