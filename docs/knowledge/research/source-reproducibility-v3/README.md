# Source reproducibility v3

This is an append-only research addendum to [v2](../source-reproducibility-v2/README.md). It works on four follow-ups:

- **P0, the 136 citations of `全覽?oldid=850734`.** That URL points to a page with no text of its own.
- **P0, the 諸兇 vs 諸吉 reading conflict and the de-ngo-hung-do status.**
- **P1, the scope and use of T1/V1 quotations.**
- **P1, deeper source verification:** re-downloading T1, the supporting rows that have no copy in the repo, and the 19 Source Review candidates.

**Scope: research only.** None of the following was changed: runtime code, backend, frontend, the projection, the release policy, canonical records, claims, dispositions, or any earlier frozen packet. No copyrighted T1/V1/H1 text and no PDF is committed. Nothing is SOURCE_VERIFIED. The rights review is not legal advice.

**Owner decisions** were given in chat and are recorded in [CONTRACT.md](CONTRACT.md):

1. Re-download T1 independently, to scratch only.
2. Commit bounded excerpts from the Qing 全書 revisions that are pinned and sha1-checked.
3. Deliver one addendum in one Draft PR.

## Workers

Six agents worked in parallel. Each wrote only to its own directory, and none ran git. Two independent reviewers then checked their output: R1 for the text, R2 for provenance and licensing.

| Directory | Agent | Result |
| --- | --- | --- |
| [repin-850734/](repin-850734/README.md) | A | Re-pin map for the 136 citations: 78 exact, 24 variant, 1 ambiguous, 34 bare page references, 0 not found |
| [reading-conflicts/](reading-conflicts/README.md) | B | 諸兇/諸吉 is a divergence between copy families. de-ngo-hung-do's status is consistent; v2's OD-04 mixed up two vocabularies. |
| [quotation-rights/](quotation-rights/README.md) | C | 1,982 quoted T1/V1/H1 occurrences across 254 files. Facts and options for the owner. |
| [t1-reacquisition/](t1-reacquisition/README.md) | D | T1 re-downloaded independently; its hash matches the pin |
| [qing-excerpts/](qing-excerpts/README.md) | E | 121 Qing rows excerpted. Supporting rows with no repo copy fell from 220 to 99. |
| [source-review-update/](source-review-update/README.md) | F | 0/19 candidates eligible, no score raised. 4 blockers caused by scratch-only sources are closed. |

## Start here

- [FINAL_ASSESSMENT.md](FINAL_ASSESSMENT.md)
- [HUMAN_VERIFICATION_QUEUE.md](HUMAN_VERIFICATION_QUEUE.md)
- [VALIDATION.md](VALIDATION.md)

## Checks

Run from the repository root:

```bash
node docs/knowledge/research/source-reproducibility-v3/validate-source-reproducibility-v3.mjs
```

```bash
node --test docs/knowledge/research/source-reproducibility-v3/validate-source-reproducibility-v3.test.mjs
```

The copyright guards run only when `B3_T1_TEXT` and `B3_V1_TEXT` point to the text layers, which are kept outside the repository.
