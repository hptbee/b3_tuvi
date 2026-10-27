# Sprint F1 — V3 publication identity and review preparation

Baseline `979283b02d7f8f224cffae0dc117aebddca6fcc4`, after #216–#225.
This implements infrastructure, not a registered review or publication decision.

The registered family is `v3-interpretation-units`, version 1. Its single pilot
is `P2:tham_lang:phuc_duc:2`, reversibly encoded as
`v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjI`. The shared governance schema's `starId`
contains that filename-safe token; the actual host remains Tham Lang in Phúc Đức
with Liêm Trinh. There is no CSI alias and no general-star permission transfer.
P3 projections do not create another executable unit.

The canonical source definition binds the exact clause, original P2 semantic
record, anchors/cohost/palace, conditions/exclusions, polarity and strength,
conventions/alternatives, complete P1 relation metadata and three verified source
spans with edition/family/context. REL-R-03 SHOWN_TOGETHER and open SCOPE-1 remain
research relations; no scope winner is selected. Frozen inputs are not rewritten.

`sourceRevision` hashes this versioned definition. `editorialVersion` hashes all
Vietnamese fields and sentence/source mappings. The canonical content digest uses
the existing recursively sorted canonical JSON and SHA-256, covering family/unit/
record identity, both revisions, the exact public presentation and governance
provenance disclosure. Any wording or meaningful definition change invalidates
an old digest. A source-definition change needs an explicit versioned registration
update; the text-only revision mechanism cannot alter the source contract.

`createAiReleaseEvaluator` remains the sole publication evaluator, unchanged under
`b3-release-policy/3`: integrity, regression and registered digest-bound independent
AI review. Existing reviewer/report validation, immutable reports, base-authorized
profiles, append-only ledgers and separate rights/authentication statuses apply.
The new initial ledger entry has **zero decisions**, both separate statuses
UNRESOLVED, and the artifact contains only a WITHHELD identity, no draft text.
No prior ledger, report, artifact or reviewer registry is changed.

## Safe preparation

From the repository root:

```sh
node backend/scripts/buildV3Release.mjs --check
node scripts/release/prepare-ai-review.mjs --library v3 --star v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjI --dry-run
```

Dry-run prints only identity/digest/check metadata and writes nothing. Omitting
`--dry-run` writes the current private review bundle under ignored `.b3/ai-review/`;
it executes no reviewer and records no decision. Never commit or publicly serve
that bundle. The #222 research assessment is not a registered publication review.

After separate authorization, obtain an actual independent default-tier registered
review with truthful provenance. The existing `record-ai-review.mjs --library v3`
validates and records that actual report. No report is generated or recorded by
this sprint. Rejection is retained as history. A subsequent text revision uses a
new immutable `REVISIONS-n.json` under this family's release directory, with the
exact rejected base digest, recorded registered motivating report, complete new
Vietnamese fields and new sentence/source mappings. It preserves the source
identity, changes the editorial/content digests and requires a fresh review.
Missing, stale, forged or unregistered motivation fails closed.

Ledger sync and artifact write are explicit future CLI actions, never automatic
review/publication. The append-only checker reads the same effective revision
chain as the builder and review tools. Public serving is implemented separately
and must independently combine current publication permission with actual chart
applicability; an internal APPLIES result grants nothing.

Focused tests: `node --test backend/test/v3Publication.test.mjs`. Positive approvals,
rejections, report writes and revisions are isolated synthetic fixtures only.
Source hash integrity does not authenticate a transcription or clear rights.
