# Citation readiness v1: citation adjudication and Source Review readiness

This is an append-only research packet. It turns the existing evidence into structured material that the project owner and qualified human reviewers can decide on. It is also meant for Codex's citation-remediation migration planner.

**Research only.** None of the following is changed: backend, frontend, `scripts/research/citation-remediation/`, the projection, the Meaning API, canonical records, frozen packets, claims, dispositions, the release policy, SQLite or Source Review approvals.

The packet does none of the following:

- migrate a citation;
- activate a predicate;
- change a profile;
- grant any permission.

**Status and evidence rules.**

- RELEASE_AUTHORIZED is NO everywhere.
- No AI review is human review.
- The packet contains no T1, V1 or H1 text, and no NAJ image.
- The rights findings are not legal advice.

## Workers and reviews

Six workers ran in parallel, each owning one directory, and none ran git. Two independent reviewers then checked them, followed by one bounded follow-up review.

| Directory | Worker | Result |
| --- | --- | --- |
| [repin-adjudication/](repin-adjudication/README.md) | B1 | 137 occurrences re-checked. Of the 37 flagged, 25 are now settled by evidence and 12 still need a human. |
| [textual-conflicts/](textual-conflicts/README.md) | B2 | 15 conflicts, none genuine. 叠/迭 and 凋/雕 are consistent with iztro's zh_TW converter. |
| [semantic-adjudication/](semantic-adjudication/README.md) | B3 | 24 question records with decision tables, none with an outcome selected |
| [quotation-classification/](quotation-classification/README.md) | C1 | All 1,982 occurrences classified for remediation |
| [rights-readiness/](rights-readiness/README.md) | C2 | 17 source/layer rights entries from primary terms. The repo is public with no licence. |
| [source-review-readiness/](source-review-readiness/README.md) | C3 | 19 candidates assessed gate by gate; 0 eligible |

## Start here

- [FINAL_ASSESSMENT.md](FINAL_ASSESSMENT.md)
- [HUMAN_DECISION_PACKET.md](HUMAN_DECISION_PACKET.md), with the recommended decision order
- [RIGHTS_DECISION_REGISTER.md](RIGHTS_DECISION_REGISTER.md)
- [CROSS_TRACK_RECONCILIATION.md](CROSS_TRACK_RECONCILIATION.md), with the counting units
- `CITATION_READINESS_MATRIX.json` and `SOURCE_REVIEW_READINESS_MATRIX.json`, both rebuilt by `build-matrices.mjs`
- [VALIDATION.md](VALIDATION.md)

## Checks

Run these from the repository root:

```bash
node docs/knowledge/research/citation-readiness-v1/validate-citation-readiness.mjs
```

```bash
node --test docs/knowledge/research/citation-readiness-v1/validate-citation-readiness.test.mjs
```

```bash
node docs/knowledge/research/citation-readiness-v1/build-matrices.mjs --check
```

The copyright guards run only when `B3_T1_TEXT` and `B3_V1_TEXT` point to the external text layers.
