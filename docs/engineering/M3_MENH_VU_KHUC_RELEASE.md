# Vũ Khúc × Mệnh release record (cohort `menh-vu-khuc-1`)

**Status:** release record for branch `claude/menh-v3-cohort-vu-khuc`. **Merging the pull request publishes** the two records below (automatic release, OD-REL-02). This record is not an owner decision, adopts no domain decision (D-8 / D-8a stay open) and claims no source authentication or rights clearance.

## Released records (after merge)

The whole verified, gate-closed Vũ Khúc × Mệnh set ([MENH_14_STAR_COVERAGE_2026-11](../planning/MENH_14_STAR_COVERAGE_2026-11.md) §3): `P2M3:vu_khuc:menh:03a` (J2:183 最喜甲己生人福厚, favourable) and `P2M3:vu_khuc:menh:04a` (J2:183 會貪遇火化吉為上格, favourable). The cell has no other verified unit. Text: [candidates.authored.json](../knowledge/research/v3-m3-menh-vu-khuc-editorial/candidates.authored.json), with `03a` revised twice by [REVISIONS-4](../knowledge/releases/v3-interpretation-units/revisions/REVISIONS-4.json) on the normal rejection-motivated path (no correction entry is used or added).

## Reviews (append-only AI ledger)

Every review is by profile `claude-opus-editorial` (`claude-opus-5-5`, tier default), each a fresh Claude Code subagent.

**What each reviewer saw (bundle-only).** Each reviewer was given one directory with exactly two files and told to read nothing else (no repository file, no git, no web, no path named inside the bundle):
- `bundle.json`: the bundle written by `scripts/release/prepare-ai-review.mjs --library v3` for the current digest, unchanged except that, for a revised record, `editorialDefinition.revision.rationale` (the author's stated reason) is replaced by `{redacted, sha256}`; the bundle's own `reviewBundleRedactions` lists this. A revised bundle still carries `revision.baseDigest` and `revision.motivatedBy` (a report path string), so the reviewer could infer that an earlier digest had been rejected, but not why.
- `policy.md`: `docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md` (sha256 `cf165d06…5624`).

The brief named those two files and their sha256, the rubric rules and the report template. It did not state the author's verdict, any revision rationale or any earlier reviewer's verdict or findings. The host transcripts confirm each reviewer read only those two files and ran one command (the UTC time).

| Unit | Decision | Reviewed digest | Bundle sha256 | Report sha256 | reviewedAt |
| --- | --- | --- | --- | --- | --- |
| `03a` | rejected | `303b091724deb4f0aa64ee9570a92ab062d6ad6dd47106fca756b70aef580687` | `b0efb774…bd60` | `dc115e95000446d3f3c7fb9fbe38fde292a66c5c2d0eb975a9408c4d5fd16f18` | 2026-11-01T14:31:52Z |
| `03a` | rejected | `720885aaafdaeca87d4a83ed50d2248f4446772f8cc997ab28de85bba7ae6950` | `338692e5…387d` | `da6ee3412536751169a1216187a15693d7e8f13ab57b3dabd4ce51bf8dfba3f6` | 2026-11-01T14:35:15Z |
| `03a` | approved | `19755d2ad3872ac23509fe0d6717c61e19476e0f7820b7723b30ffba3f316785` | `b54f4674…581a` | `3292d8cf0d2ea2554ce28c2ff788eb0861110a2d4c5137602210242d88a7f0b9` | 2026-11-01T14:37:29Z |
| `04a` | approved | `ac23de47c5db3028e19bd99c93ce999f9dce7e4de6b0e7d9702f5d68a1e181f5` | `b9e8a8aa…027a` | `b2fad523016c7121b34b893d8211c691a914c5274de364bb8144df22b2fc6eb9` | 2026-11-01T14:32:22Z |

Rejections stay in history. `03a` was rejected first (disputes_and_gaps, MEDIUM) for omitting the female-chart clauses of the same J2:183 prose (女命入廟權貴; 陷地值殺孤單，刑夫克子兼且不正), then (disputes_and_gaps, MEDIUM) for naming both unfavourable verse lines but not the favourable male (J2:191) and female (J2:194) verses. Each revision is a new digest reviewed by a new reviewer.

**Known gap in `04a` (independent code/domain review, MEDIUM, recorded here rather than hidden).** The approved `04a` text names the J2:183 fallen-seat clause, the male verse J2:192 and the female verse J2:195, but not the female J2:183 clauses (女命入廟權貴; 陷地值殺孤單，刑夫克子兼且不正) or the favourable verses J2:191 and J2:194, which `03a` was revised to name. `04a` is never served on a female chart (the J2:195 peer contests it; a test pins a female chart where that peer alone blocks it), so no reader who sees `04a` is on a chart those female clauses address; J2:191/J2:194 are favourable lines. The approval cannot be revised in place: a revision needs a recorded rejection of its base, and none exists or may be created. A later reviewed successor (a new review rejecting `04a` on this ground, then a revision) is the path if the Owner wants parity with `03a`.

## Provenance (host-recorded claims, not confirmed with the provider)

Parent session `7fdb6650-b369-44a2-b154-7f054e713775`. Request ids are not visible inside a reviewer session (each report's `provenanceEvidence` says so); the ids below are read from the host transcripts (`subagents/agent-<id>.jsonl`), host-recorded model `claude-opus-5-5`. The Owner should check them before merging.

- **03a (1st, rejected)**: agent `a2a5e320987690bf1`, transcript sha256 `61e6bb4a607ff069e472d8165c633856237fa8c080c3d2e5983bfa8873d450da`, 2026-11-01T14:31:11.558Z–14:32:31.394Z. Request ids: `req_011CgcNPiozKXRZzTBtWoZxB`, `req_011CgcNQ48akCYELiWYzESnx`, `req_011CgcNShfriwUfRQJdcXW83`, `req_011CgcNUsUWw9QB21pPgR4ES`.
- **03a (2nd, rejected)**: agent `a67dfda218f42b484`, transcript sha256 `a5717c66ae743296135440f774e57c277eebd4f616bdd1fb35cfa2b54b2e8469`, 14:34:26.692Z–14:35:56.256Z. Request ids: `req_011CgcNe7Gj4ej5VYLwqDQBG`, `req_011CgcNeRTsfD5TERRnnvPiH`, `req_011CgcNhieokAkzzpih75hJC`, `req_011CgcNjxVKJuca3U326wS9X`.
- **03a (3rd, approved)**: agent `a63ca1454bc259556`, transcript sha256 `ee883bf95ad7a029f737390846aeeb783c0afd770c3abe4c5fb829feb20311fc`, 14:36:42.439Z–14:38:33.046Z. Request ids: `req_011CgcNp86P18vJ71k6miSHq`, `req_011CgcNph41cGSi45suCNa3L`, `req_011CgcNsYsU3QvUdGoo7WkjF`, `req_011CgcNunZnUPjZZXYrbSbXk`, `req_011CgcNwSA1hWd3on6Hcb63b`.
- **04a (approved)**: agent `ac89ec1bc3e76c5f0`, transcript sha256 `04df390e877fb775d832b2c9b622ad881a62329e9e44d4d4e8dcda07282eec16`, 14:31:11.566Z–14:33:06.529Z. Request ids: `req_011CgcNPjMUJvH7EvzoG3phj`, `req_011CgcNQ4c6ozjkUJZJ3zdwQ`, `req_011CgcNUwReKzZySVnMsH3Cv`, `req_011CgcNXRjnTkoYvSVMLcxHH`.

Independence: each reviewer is a fresh subagent of the session that authored the text. Whether that counts as the "separate review session" of RELEASE_GOVERNANCE_V2 §3 is for the Owner to accept at merge, as for #345 and #348.

## Builder

Dry run before any review was recorded: 12 candidates, 7 released, the 2 new records `WITHHELD` / `AI_NO_DECISION`. After recording: 9 released, 3 withheld (the three remaining Ref001 records). `buildV3Release.mjs --check` and `check-star-ledger.mjs` pass.

## Engineering (smallest change)

- `v3Inputs.js`: `V3_WAVE_COHORTS` (one pinned editorial cohort per star, with its pinned units file) replaces the single `waveCohort`/`waveUnits` pair; each cohort is derived and verified exactly as before.
- `v3Execution.js`: the cell of each released wave unit is read from its source unit, not parsed from the id.
- `v3Runtime.js`: a `DOES_NOT_APPLY` / `EXCLUDED` result counts as a settled negative only when it is convention-free. A negative with a decisive convention (here `04a`'s EX-1 tail for the six 中格 stems, whose alternative reading would apply) marks the selection undetermined. No Phá Quân case changed.
- `v3Content.js` / `v3Policy.js`: the two ids, their public identities and definition digests.

## Serving (real charts, live HTTP, `backend/test/v3WaveRelease.integration.test.mjs`)

Selection Vũ Khúc / Mệnh:

| Birth input | Result |
| --- | --- |
| 1969-03-19 h16 male | released: `03a`, `04a` |
| 1960-01-10 h4 male | released: `03a`, undetermined (`04a` convention-dependent zone) |
| 1965-03-24 h16 male | released: `04a` |
| 2004-05-24 h14 female | not_evaluable (`03a` CONTESTED by the female verse) |
| 2011-09-17 h16 male | not_evaluable (`04a` EXCLUDED only under EX-1) |
| 1998-03-17 h4 female | no_applicable |
| 1984-06-17 h6 female | no_applicable (Vũ Khúc not in Mệnh) |
| 1967-07-07 h18 male | not_evaluable (uncertain calendar) |

## Research packets

- New packet [v3-m3-menh-vu-khuc-editorial](../knowledge/research/v3-m3-menh-vu-khuc-editorial/README.md) with its own validator and test.
- New [ledger v4](../knowledge/research/v3-p2-cell-coverage-ledger-v4/README.md) built against this release artifact (v3 is immutable).
- `freeze-research.mjs` added manifest entries only: the #348 Phá Quân editorial packet (previously unfrozen on `main`), the new cohort packet and ledger v4. No existing pin changed.
