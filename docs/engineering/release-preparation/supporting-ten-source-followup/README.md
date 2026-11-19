# Supporting-star source and Wave 7 accounting follow-up

Status: **research only; no adoption, registration, editorial approval, or release**.
This note is for Anti 1 review and does not modify the shared source index or release artifacts.

The [ten-star existing-candidate inventory](./EXISTING_CANDIDATES.md) identifies
each prepared unit, verifies its pinned source and batch-file digests, and lists
the existing offline witness counts and unresolved decisions. Run
`node docs/engineering/release-preparation/supporting-ten-source-followup/audit-existing.mjs --check`
from the repository root to repeat that audit.

## Hữu Bật × Điền Trạch

The [ten-star triage](../supporting-ten-star-audit/README.md) records this cell as
`BLOCKED_WITH_EVIDENCE / NO_SOURCE`. That label must not be read as a claim that
the repository has no relevant passage. The existing [Wave 4 source index](../../../knowledge/research/phutinh-sources-wave4/sources.authored.json)
records a **group** passage at [Juan 3 line 257](../../../knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt#L257), and its
[README](../../../knowledge/research/phutinh-sources-wave4/README.md) also points to
[line 281](../../../knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt#L281).
The [amendment](../../../knowledge/research/phutinh-sources-wave4-amendment/amendments.authored.json)
independently records the line 257 section and the joint subject stars.

Both passages concern `財宅` in a compound configuration involving major stars;
`左右` occurs together with `祿存` in a qualifying sentence. They do not establish
an individual Hữu Bật interpretation or resolve the exact relationship and domain
of the combined subjects. The existing index retains `JOINT_SUBJECT_DOMAIN_BLOCKED`,
`COSTAR_RELATION_SCOPE`, and `LIMITED_COMPOUND`. Neither passage justifies an
independent candidate or changing the cell's release state. Anti 1 can reconcile
the triage label with the group evidence after checking its classification rules;
the blockers must remain in force until their authorities are resolved.

## Wave 7 distinct-cell accounting

At main `235629f010687b7b23a1dd352357fe9a89f768ab`, the generated queue has
105 cohorts across 100 distinct cells, one of which was already released. Its
bucket column `Cells (Net-New Over V3)` counts distinct cells against the V3
baseline **within each bucket**, not the incremental union after earlier buckets.
The following independently recomputed union excludes already released cells:

| Bucket | New against baseline | Already in an earlier bucket | Increment to union | Cumulative union |
| --- | ---: | ---: | ---: | ---: |
| 7.1 | 19 | 0 | 19 | 19 |
| 7.2 | 8 | 0 | 8 | 27 |
| 7.3 | 15 | 1 | 14 | 41 |
| 7.4 | 6 | 0 | 6 | 47 |
| 7.5 | 2 | 0 | 2 | 49 |
| 7.6 | 5 | 0 | 5 | 54 |
| 7.7 | 45 | 0 | 45 | 99 |

The cross-bucket duplicate is `loc_ton:dien_trach`. Adding the historical
14-cell baseline gives `14 → 33 → 41 → 55 → 61 → 63`; the final two
buckets add 5 and 45 cells respectively to reach the hypothetical 113-cell
union. The queue displays `63 → 113` on both rows because both refer to the same
SA-14 Wave 6.6 projection; neither row individually adds 50 cells. These are
projections conditional on the applicable contracts and governance, not releases.

The counts can be reproduced by grouping `preparedCandidates` in
[`wave7-release-queue.generated.json`](../supporting-wave7-release-queue/wave7-release-queue.generated.json)
by `phaseABucket`, discarding `cellAlreadyReleasedInV3`, and taking the union of
`cellKey` in bucket order. The committed queue passes its generator drift check.
