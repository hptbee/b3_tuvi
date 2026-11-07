# Complete private source inputs for six supporting records

Stacked after [#420](https://github.com/hptbee/b3_tuvi/pull/420) and
[#422](https://github.com/hptbee/b3_tuvi/pull/422). This tooling slice changes
no record, content digest, source revision, ledger, registry or release artifact.
All 45 supporting records remain WITHHELD; there are no registered reviews or
new public releases here. Claude retains editorial-review/release ownership.

## Why this follow-up exists

The two data cohorts deliberately retain only small tracked source anchors.
Those anchors plus hashes are not sufficient input for source-fidelity review.
The default review-preparation path therefore remains
`BLOCKED_FULL_ORIGINAL_CONTEXT`. This follow-up supplies an explicit, bounded
way to bind the complete **private** parsed sections to the existing bundle.
It does not replace the seven-dimension rubric or grant reviewer permission.

The engineering session actually prepared all six complete inputs:
Thái Tuế, Quan Phù, Thiếu Âm, Tướng Quân, Đẩu Quân and Phá Toái.
[The handoff metadata](handoff.json) records their exact current identities,
content/source/editorial pins, complete-bundle hashes and source-context hashes.
No source prose or complete bundle is committed. Each full source section was
inspected independently, including shared passages and adverse/conditional
tails; hashes prove consistency with that observation, not authenticity.

## Local preparation

Place the exact full parsed section, normalized to LF without a trailing LF,
in `.b3/ai-review/source-context/<parsedSectionLfSha256>.txt`. The expected
hash comes from the canonical source definition. Use a regular, single-link
file under real directories; no symlink or arbitrary source-path argument is
accepted. Then use the existing tool:

```sh
node scripts/release/prepare-ai-review.mjs --library supporting --star thai_tue --complete-source-context --dry-run
node scripts/release/prepare-ai-review.mjs --library supporting --star thai_tue --complete-source-context
```

Repeat for the six exact star IDs in the metadata. The complete bundle is
written only under ignored `.b3/ai-review/supporting/`. Normal preparation
without the new option remains blocked, even if a local source cache exists.
Missing or changed bytes fail closed; another filename or URL cannot select a
different input. No live model/reviewer request is made.

The loader verifies the canonical full-section hash, exact parser-line range,
clause hash and every cited UTF-8 anchor mapping. It deduplicates identical
sections while rejecting contradictory source identity. Reads are bounded to
64KiB per file and four sections per bundle. The resulting input explicitly
says `COMPLETE_PARSED_SOURCE_CONTEXT` and
`PARSED_TEXT_HASH_ONLY_NOT_AUTHENTICATION`. The content digest and current
release evaluation remain unchanged.

## Editorial handoff

Transfer the private complete bundles and exact matching contexts to the
separate eligible Claude review session through the normal private workflow.
Give each actual reviewer only its isolated current-record input, not other
records, prior verdicts or the authoring conversation.
Verify the hashes against this metadata before review. The reviewer must assess
the full source and Vietnamese text, all adverse/favourable clauses, conditional
and shared-subject boundaries, disagreements, and remaining school/profile
limits. It may reject the content. Record only actual execution provenance and
the genuine digest-bound verdict through existing tooling.

No historical source authentication, image inspection, raw-PDF hash
verification or rights clearance is claimed. Those statuses remain UNRESOLVED.
No proposal or preparatory bundle is an approval. Canonical audit output without
the private source files/explicit option still correctly describes incomplete
default review input. Publication continues to require the existing canonical
release evaluator and a genuine registered decision.

## Verification scope

Focused tests cover synthetic positive source completion; missing, changed,
oversized, malformed and nonregular inputs; symlink files/ancestors and
hardlinks; source/range/clause/UTF-8 mutation; conflicting identity;
unsupported library/option use; all six current canonical identities; and real
HTTP privacy. Independent security review reconstructed all six actual saved
bundles and matched their complete-bundle and context hashes. Its fresh focused
run passed8/8, with no HIGH/MEDIUM findings. This was engineering review only.

The complete optimized affected backend pool (32 registered files, four workers)
passed **198 tests**, exit0 / `RESULT null`. Existing `ai-review-tools.test.mjs`
passed **10/10**, preserving the original main/supporting/contextual/V3 review
workflow. Star/V3/contextual builders, full-SHA trusted-base ledger, freeze,
research, completion-matrix and documentation checks are run on this slice.
No full backend or fresh full frontend pass is claimed.

No Docker, deployment, hosted CI or browser E2E is involved. The parent PR's
full-frontend startup limitation is reported separately; this backend tooling
change does not change frontend presentation or claim to fix that issue.
