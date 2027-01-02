# Phase 13 recovery: candidate review queue (R55/R56, v1)

**Preparation only**. This metadata snapshot is not a release registry, approval, report intake, rights grant, source authentication or effective reviewer assignment. It is outside production-loader directories; do not register it, import the private drafts, or run publication based on it. Actual approval must come from independent eligible review bound to the actual reviewed digest after all applicable dependencies; post-release corrective revisions first need the genuine old-digest QA finding.

## Exact snapshot scope

- Accepted base: 0f96d3ff79fc2c26bf278a2ceb37cdaecead7dbc.
- Historical checkpoint (#1203): bc00046fcd3ffe5e7d07348f2c9566fc94506798; 1,616 ledger/artifact IDs, 1,593 released. No change.
- Source candidate (#1210): 51f8e9e5a45e46556d69239eab927cf216607f11. Its derived packet has 224 additional IDs. The snapshot is **not** evidence that these IDs were in a canonical WITHHELD ledger at the checkpoint. Track canonical registration separately under R52. A staged candidate digest is not an approval.
- Prior private queue: 341 distinct IDs (C 69/E 144/remediation 8/REV89–90 120). It overlaps exactly 213 of the additional 224: 69 C and 144 E. This inventory adds the missing 4 bounded DN + 7 J1 candidate IDs. There are **352 distinct review targets** (224 new + 128 post-release draft targets), not 565. The five historical rejected siblings of the R43 targets are separately indexed and not additional work items.
- The 224 split into 211 draft candidates after dependencies, 3 conservative reported holds, 6 proposed correction drafts not in the current packet, 2 alternative draft selections, and 2 explicit complement holds. None is publication-eligible from this inventory. The three reported holds are deliberately not promoted to a recorded rejection without a genuine receipt.
- The cohort IDs reflect actual authored packages, not the locked Master Plan's task numbering. Product task mappings reflect star/palace scope (including E-03/04 and E-05/06/07 splits). These mappings do not edit the DAG or prove task completion.
- Four C candidates cite a predecessor separately queued under R43. The old digest is preserved; after any genuine successor approval, reconcile the exact current predecessor and applicable retirement/witness rules before review/release. Do not transfer old approvals.
- The two J1 complement :2 IDs stay held until both required :1 approvals and the atomic PR condition; a source binding pass is not approval. The other J1 and DN candidates still need the applicable witness and dependency review.
- Per-candidate positive/negative witness evidence and R59 potential canonical group counts are unknown for these 352 targets. The separate R59 formation diagnostics cover eight different staged formation candidate identities, not any of these 224 P2 additions; do not attach those results to a historical same-ID formation or count them as released gain. See the R59 lane for digest-bound formation potential (separate paired development cohort, no holdout).
- The queue retains source-family names, source file hashes and source-revision/digest metadata from already tracked files; the private correction packets and proofs are referenced only by hash. No source prose, raw review receipt, transcript, private export or new approval is checked in. Existing unresolved rights/authentication statuses are retained. Under OD-REL-03/04 unresolved status is not itself a publication veto: review the actual documented rights constraints and provenance/disclosure under the existing policy; never claim clearance/authentication.

## R25/R43 and R56 private packet preservation

- R25: Long Đức/Thiên La/Địa Võng at Tử Tức, old 607/608/605 served words; proposed draft 551/559/556. These are source-bound **private drafts** with the provenance note included in the earlier scoped word audit. Their old released digest stays unchanged.
- R43: five distinct existing released targets with rejected-prose reuse defects identified in historical audit; each keeps the exact old digest and distinct rejected sibling digest/report hash. Draft checks do not replace the actual independent QA finding or fresh independent editorial review of a new release digest. No historical rejection is changed.
- REV89 and REV90 each contain 5 locked families × 12 palace IDs (60 + 60; no extra 3 invented). Their private v2 bytes are preserved separately. The previously reported 3 extra IDs remain unverified history, not a task prerequisite; native Windows verification stays separate. REV91 is optional only as a stretch; the mandatory I-06 quality audit still depends on actual I-05.
- The existing private Dice projection 2,142 → 1,482 is a diagnostic, not an accepted release gain or evaluation result.
- Six C2 fixes + two C3 alternative drafts are preserved by the correction-packet hash. Their draft digests are distinguishable from actual authored candidate digests and are not new release digests.
- Restore the exact packet files from the authorized owner-private evidence store (do not commit them). The existing REV89/90 archive is named B3-TuVi-REV89-90-cloud-drafts-v2.zip, with its exact SHA-256 in the manifest. Its two JSON members can be extracted and renamed to the packet filenames listed in the manifest. The 8 remediation and 8 candidate-correction packets are separate private evidence. Never substitute regenerated prose for the original pinned bytes. A later authorized revision uses a new manifest version, not edits to this snapshot or fabricated approval fields.

## Validate without publication

The manifest is [review-queue.metadata.v1.json](review-queue.metadata.v1.json). It pins per-cohort JSON row shards, 224 authored-candidate digests, old released/rejected history and private packet hashes. Validation never writes release files. Run from a checkout with both immutable checkpoint commits available:

    node docs/engineering/release-preparation/phase13-review-queue/verify-review-queue.mjs

This checks the exact Git checkpoint, tracked source pins, candidate roster, historical ledger/artifact, 352 unique rows, role/hold/lineage metadata and null approval/release fields. It labels actual candidate/private evidence not run unless provided. For the full read-only candidate and private-byte verification, use a clean separate checkout at the **exact** #1210 source commit and an authorized directory containing the four private packet filenames in the manifest:

    node docs/engineering/release-preparation/phase13-review-queue/verify-review-queue.mjs --candidate-root /path/to/clean-source-worktree --private-dir /path/to/authorized-private-packets

If the private archive file is present, its bytes are verified as well. No user-facing content is emitted. For negative metadata controls, which modify only temporary copies:

    node --test docs/engineering/release-preparation/phase13-review-queue/verify-review-queue.test.mjs

This snapshot is deliberately conservative: do not mark publication gates complete, use non-active Astra profiles, close I-05/I-06, or consume holdouts because metadata validation succeeds.
