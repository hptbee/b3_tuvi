# Exact-content canonical registration: Thiên Trù and Thiên Thọ

Started from main `674313a2c6fb73733ffe709b09a4a7d65ba60940` (13 supporting
records). **Serialized integration base:** Agent 2 PR [#384](https://github.com/hptbee/b3_tuvi/pull/384),
commit `b3866a865370b570284564ef9075a434e118c036`, including freeze correction
[#382](https://github.com/hptbee/b3_tuvi/pull/382). Both prerequisites are now merged;
this PR targets main and reconciles `57e5f06a` after #383/#384/#386. No competing registration or overwrite of Agent 2
sources, records, review artifacts or cohort documents is proposed.

## What is registered

Reuse the exact [#379 candidates and sources](../supporting-tru-tho-1/README.md).
No candidate, original text, Vietnamese paragraph or prepared digest is edited.

| Star | Prepared and canonical content digest |
| --- | --- |
| Thiên Trù | `947aa6d548048f06bf0d9b0ef9798e291bdf58c9e72db5f8770e779224d05c50` |
| Thiên Thọ | `bde5dc232525c5b8f199f7dfb10ecf38bbad40ab51f09c630967ca7fc5d4c7b1` |

The existing pinned composer finishes its original Quốc Ấn/C2 derivation, then
appends this explicitly pinned prepared cohort. Canonical record IDs and the
registration status are derived; new source revisions bind that canonical
identity. Source claims, conditions, exclusions, classification, aliases,
editorial versions and content digests are retained. Source files are checked
against whitelisted paths before reading. No research discovery, existing-record
revision, new evaluator or executable meaning is added.

All **15** incoming records/source definitions and AI-ledger/artifact entries are
preserved exactly, including the original main 13 and Agent 2's two additions.
[baseline.json](baseline.json) pins those identities and history. This branch adds
only two empty-decision ledger entries and two WITHHELD artifact entries:

| Count | Integration base | This PR |
| --- | ---: | ---: |
| Canonical supporting records | 15 | 17 |
| WITHHELD | 15 | 17 |
| RELEASED | 0 | 0 |
| New eligible editorial approvals | 0 | 0 |

The historical frozen 12-record packet and ID export remain unchanged. The
existing frontend adapter recognizes the two new identities and continues to
hide withheld content. Birth inputs, placements, school defaults and public
contract versions are unchanged. Placement evidence is reused from #369/#282,
not counted as newly verified. V3/main-star releases are not modified.

## Narrow regression false-positive correction

The actual prepared Thọ paragraph contains the standalone disclaimer “đây không
phải dự báo tuổi thọ của người đọc”. The current reader-addressed detector mistook
that nonprediction for a lifespan claim. Rewriting it would change the required
prepared digest; broadly exempting negation would weaken the guard.

Only this exact normalized standalone sentence is recognized as a disclaimer.
Any extra words remain subject to every detector, and predictions in adjacent
sentences remain checked. No general attribution or negation waiver is added.
Adversarial prefix/suffix, comma/colon, embedded and unaccented predictions remain
rejected. Agent 2's Thương prediction blocker remains unchanged. Independent
security review confirmed this limited correction; it is not an editorial
approval or a policy/reviewer eligibility change.

## Genuine current-digest review inputs

[handoff.json](handoff.json) binds both actual canonical records, source revisions,
editorial versions and canonical/LF bundle hashes. Regenerate privately:

```sh
node scripts/release/prepare-ai-review.mjs --library supporting --star thien_tru
node scripts/release/prepare-ai-review.mjs --library supporting --star thien_tho
```

The bundles live only in ignored `.b3/ai-review/supporting/`. Both have integrity
and regression checks true, `aiVerification:false`, and only `AI_NO_DECISION`.
Match their hashes before a genuine separate eligible registered editorial run.
No callable Claude/Fable tool or Claude CLI was available in this session; GPT
engineering/domain reviews are not substituted for a registered reviewer.

Original-print authentication and rights remain UNRESOLVED. No report, request ID,
approval, rejection, source authorization or publication permission is created.

## Verification and independent review

Final serialized-tree checks: **69/69** focused backend cases, **52/52** complete
ledger-checker cases, **241/241** frontend adapter/contract/transport cases.
These runs are distinct, with overlap; no aggregate unique-test count is claimed.
Tests exercise actual source/bundle derivation, byte-preserved prior identities,
missing/tampered/cross-record inputs, current digests, CRLF, revisions/history and
actual withheld HTTP/private-bundle paths. Temporary CLI fixtures copy all current
declared dependencies. A stale C2 fixture assumed it was the last cohort; its
engineering slice/count controls now assert C2's exact original positions rather
than changing C2 content. One frontend cohort-list fixture was similarly updated.

The frozen assembler/validator, builder, trusted-base ledger, research integrity
and freeze checks pass on the serialized tree. Original main's 13 missing C2
freeze pins were reproduced on untouched main and are fixed by prerequisite #382,
not by altering Agent 2 evidence here. The separate fixture-catalog check still
fails on the inherited unclassified `menh05aDecisionReadiness.test.mjs`; it is not
hidden or weakened. Full backend/frontend suites, browser E2E, hosted CI, Docker
and deployment are not claimed.

Independent engineering review verified all 15 prior record objects/source
definitions deeply, existing ledger/artifact prefixes, C2 invariance and both
exact current bundles. It found the initial disclaimer blocker; the narrow fix
was reviewed against 30 adversarial combinations and three extra life/zero-width
controls. No remaining HIGH/MEDIUM findings. Independent source/domain checks
reuse #379's complete original entries and unchanged authored text; none grants
eligible editorial approval, source authentication or Windows verification.
