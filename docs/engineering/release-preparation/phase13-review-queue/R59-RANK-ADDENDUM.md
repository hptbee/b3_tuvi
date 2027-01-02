# R55 / R59 digest-bound rank addendum v1

The immutable R55/R56 v1 queue and its row shards are unchanged. The earlier unknown field remains accurate for that historical snapshot; this separate [rank addendum](review-queue.r59-rank-addendum.v1.json) supplies subsequently measured potential for all 224 staged contextual IDs **by exact candidate ID and content digest**. The 128 old-release corrective/personalization draft targets remain unknown as successors. A correction draft or different digest must not inherit a rank. No status, reviewer eligibility, review receipt, authority, public artifact or release changed.

The R59 source diagnostic partition contains 624 priority inputs (338 reporting groups) and 96 controls (52 reporting groups); match/negative/UNKNOWN/no-host counts are inputs, not chart or group counts. Positive groups and empty major, major-host-empty and tier-1 group potentials are reporting groups, **not** canonical deduplicated keys. Do not sum per-item groups across overlapping candidates. UNKNOWN remains UNKNOWN; no host is separate from negative. The separate formation-rank analysis still covers different staged identities. Neither diagnostic is a paired before/after released gain or final evaluation, and neither uses sealed holdouts.

Only aggregates, candidate IDs, digests, and the hash of the private diagnostic are committed here. No raw chart identifiers, private text, or review receipts. Run the read-only join checks:

    node docs/engineering/release-preparation/phase13-review-queue/verify-r59-rank-addendum.mjs
    node --test docs/engineering/release-preparation/phase13-review-queue/verify-r59-rank-addendum.test.mjs

With authorized access to the raw R59 report, optionally verify all 224 projected summaries:

    node docs/engineering/release-preparation/phase13-review-queue/verify-r59-rank-addendum.mjs --private-rank-report /path/to/authorized/rank.json

Do not use this inventory as an authority or release gate. A changed digest, different population, or future measured rank requires a new addendum, not mutation of the prior evidence.
