# Rights policy: quotation handling decisions (worker R1)

Worker R1 of `human-review-preparation-v1`. This directory prepares **owner decisions** on how to handle the 1,982 T1/V1/H1 quotation occurrences.

- **It is preparation only.** It is not legal advice, not a human review and not an authorisation.
- **Nothing was changed.** No text was replaced, shortened or removed. No frozen file, backend file or `scripts/research/` path was edited. No rights holder was contacted. No git command was run.
- **No T1, V1 or H1 text appears here.** The packet uses ids, hashes, lengths, counts and field labels only.
- **Rights holders stay `UNKNOWN`** for every T1/V1/H1 layer.
- **States come from the contract only.** The states used are `OWNER_DECISION_PENDING`, `RIGHTS_PENDING`, `HUMAN_REVIEW_PENDING` and `ENGINEERING_PENDING`. No `RELEASE_AUTHORIZED` or verified state is claimed.

## Scope

- **Inventory and classification are reused, not rebuilt.** The inventory is the v3 `QUOTATION_INVENTORY.json`. The classification is C1's `REMEDIATION_MATRIX.json`.
- **Options are prepared per source and layer.** They cover T1, V1, H1 and the 9 RIGHTS_MATRIX layers. The six options are:
  - retain;
  - shorten;
  - locator + hash;
  - consolidate;
  - permission;
  - remove.
- **Groups are prioritised by impact.** Impact means count, P1/P2 priority, engineering binding and frozen status.
- **The packet also defines** the highest-risk groups, the minimum viable owner decision and an approval sequence.

## Files

| File | Content |
| --- | --- |
| [RIGHTS_POLICY.md](RIGHTS_POLICY.md) | The readable owner packet: minimum viable decision, approval sequence, partition, risk groups, options, per-source table and all decisions. |
| [RIGHTS_POLICY_OPTIONS.json](RIGHTS_POLICY_OPTIONS.json) | Machine-readable form. It holds `inputs`, `totals`, `engineeringBound`, `minimumViableDecision`, `decisionPartition`, `highRiskGroups`, `decisionReach`, `optionApplicability`, `options`, `optionsBySource`, `sourceLayers`, `decisions` (RP-01 to RP-14) and `approvalSequence`. |
| [counts.mjs](counts.mjs) | Read-only self-check. It recomputes every count from `REMEDIATION_MATRIX.json` and validates the decision records. It exits 1 on any problem and resolves paths from its own location. |

## Key counts

**Unit.** Counts are in occurrences, with distinct texts given by core hash and by NFC.

- **Total:** 1,982 occurrences.
  - T1 988, V1 849, H1 145.
  - 1,111 distinct by core hash; 1,229 by exact NFC.
- **Engineering-bound:** 308 occurrences.
  - By binding: D3 211, D6 70, S9C 27.
  - By strategy: 140 ENGINEERING_BLOCKED and 168 RETAIN, matching C1.
  - They sit in 42 files.
- **Frozen history:** all 1,982 rows carry D1_FROZEN_HISTORY. 1,123 of them are in non-Markdown files.
- **Minimum viable decision:** RP-01, RP-02, RP-03 and RP-04.
  - Together they make 795 occurrences plannable: T1 462, V1 286, H1 47.
  - The 795 are 541 distinct texts by core hash, in 70 files.
  - With an H1 locator + hash default, 880 become plannable.
- **Still waiting after the minimum viable decision:**
  - RP-05 (engineering): 308.
  - RP-06 (term sequences): 604.
  - RP-07 (wording comparison): 152.
  - RP-08 (editorial): 123.
- **Highest risk:**
  - H1: 145 occurrences, of which 82 are passages. A restrictive site term was observed.
  - Project wording: 192 occurrences, of which 123 are in D3 projection inputs.
  - P1 rows: 80.
  - Occurrences over 150 code points: 8.

## Limits

- **The groups inherit C1's rule-based fields** and the v3 inventory's AI classification.
- **Two questions were not examined and stay `UNKNOWN`:**
  - whether D3 strings reach any public output;
  - the scope of copies outside the inventory. Those copies are counted only in v3 awareness runs of 20+ core characters.
- **The Codex planner's suggestion counts are not reconciled** with C1's strategies.
- **No legal conclusions are drawn.** RP-10 lists the legal questions.

## Evidence receipt

**Commands.** No git command was run.

```
node <scratch>/explore.mjs, node <scratch>/nums.mjs        # read-only tallies of REMEDIATION_MATRIX.json fields
node <scratch>/r1/build.mjs                                  # only writer of RIGHTS_POLICY_OPTIONS.json (imports predicates from counts.mjs)
node docs/knowledge/research/human-review-preparation-v1/rights-policy/counts.mjs   # exit 0, problems []
mutation run (mirror tree under <scratch>/r1/mut; repo untouched)                    # 13 mutations, all exit 1
```

`<scratch>` is `C:/Users/NCPC/AppData/Local/Temp/claude/D--Project-b3-tuvi/f6c989f6-7a60-4a76-8a01-852d9c2a3876/scratchpad`. The Node version was v22.23.2.

**Mutation test.** Each mutation was applied to a mirrored copy, and `counts.mjs` exited 1 for every one.

| Mutation | Problems reported |
| --- | --- |
| a group's occurrence count changed | 1 |
| a group's distinct-core count changed | 1 |
| a `RELEASE_AUTHORIZED` state added to a decision | 2 |
| a person's name used as `decisionOwner` | 1 |
| a layer's rights holder asserted | 1 |
| a decision duplicated in the approval sequence | 1 |
| an applicability count changed | 1 |
| the engineering-bound totals changed | 1 |
| `releaseAuthorized` set to YES | 1 |
| an unknown `QR-` id added | 1 |
| a partition group dropped | 1 |
| a CRLF file added to the directory | 1 or more |
| input drift in `REMEDIATION_MATRIX.json` | 1 or more |

**Scratch script** (not committed):

| sha256 | File |
| --- | --- |
| `dc45dd670edb337968537299553cf175232ab44e04eb9ceb7c8f0ea6af936614` | `r1/build.mjs` |

**Inputs.** Hashes are sha256 of the LF content. `counts.mjs` fails on drift of the two pinned research inputs and pins no CI tooling.

| sha256 | File | Check |
| --- | --- | --- |
| `39154d8d918f421dfe682ad430ead0dc7cc51d7227fcb39683f7c9d359b242a4` | `docs/knowledge/research/citation-readiness-v1/quotation-classification/REMEDIATION_MATRIX.json` | pinned in counts.mjs |
| `144efdc1809b83f8d12f2530f82c304a0916105afa4d6914bfdbb01b0b1b1a4b` | `docs/knowledge/research/citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json` | pinned in counts.mjs |
| `fcb8a3ce7a53858ce2b6647f2001e6853adfa19c3b929c7f470710307756f333` | `docs/knowledge/research/human-review-preparation-v1/CONTRACT.md` | read only |
| `c09151b202c9189043efb06ab7b6490321ec0c5c77e757a0d109d95d29a9e5fc` | `docs/knowledge/research/citation-readiness-v1/quotation-classification/CLASSIFICATION.md` | read only |
| `1c191065729843808ab4bfc21a2f31e61264fdc7d6c10bb7adb4b75a7390a27a` | `docs/knowledge/research/citation-readiness-v1/quotation-classification/README.md` | read only |
| `9edf2ffde2df955d91220954dab51a7fa35a40af0ef84bed679d72e56bc5ff77` | `docs/knowledge/research/citation-readiness-v1/rights-readiness/RIGHTS.md` | read only |
| `42335bc98e8b87baba252edc9fdb2b0767ba53d46f63b780d7a5e2d06541bdeb` | `docs/knowledge/research/citation-readiness-v1/RIGHTS_DECISION_REGISTER.md` | read only |
| `f7d1fc9edcf6e0f286231474fc0969d0705ad8554de4290fb9059cba31b80f7f` | `docs/knowledge/research/citation-readiness-v1/HUMAN_DECISION_PACKET.md` | read only |
| `4bed76baa3db064b07d3b734c932aa4226cbcc4d4aee528dceb4375c23c80891` | `docs/knowledge/research/citation-readiness-v1/CROSS_TRACK_RECONCILIATION.md` | read only |
| `e8de1b2132a29da22d80958b465deb66768618c0e250c029b9766811807b9e71` | `docs/knowledge/research/source-reproducibility-v3/quotation-rights/QUOTATION_INVENTORY.json` | read only |
| `fb9aa0c11d89fa5bfdecf816329e20933a9eaac4b5f553c78e798623ea99ba6f` | `docs/knowledge/research/source-reproducibility-v3/quotation-rights/OPTIONS.md` | read only |
| `b00fcb4bd611c6d492c773cf9bfbf0d6d08e08efd326ff4579d8d41b51e2a0fa` | `docs/knowledge/research/source-reproducibility-v3/quotation-rights/README.md` | read only |
| `15749672a8a7781db4ae6c8ccbdf06f58fe0b78f268e71f5eaa396c62b503671` | `docs/knowledge/sources.json` | read only |
| `993d67202dbab3f2d8f2b3efadf727fb7c641fea567787ef5819e381c1f1007c` | `docs/engineering/CITATION_REMEDIATION_PLAN.md` | read only (background) |
| `71ae50394f57c41cbe774df2402b3d55b545f95e53ac56c486684e31d17df8c7` | `docs/knowledge/research/source-reproducibility-v3/HUMAN_VERIFICATION_QUEUE.md` (L25 OD-1, L26 OD-2) | read only (Lead review fix) |
| `0aad81e68ba4212c099788613894618ec164388c540a2d61dc5f03b5ae9d6780` | `human-review-preparation-v1/repin-human-review/` file holding `ownerDecision` OD-1 (as read; owned by R4) | read only (Lead review fix) |

The `REMEDIATION_MATRIX.json` hash differs from the one in C1's own receipt (`dd10ac4b…`). The difference is recorded here and was not investigated, because this packet only reads the committed file. The `counts` block and all row-level recounts agree with C1's published totals.

**Lead review fixes applied** (V3-02, V3-03, V3-07, V3-09): RP-02 carries aliases citation-readiness-v1 R-1 and v3 OD-2; RP-04 cross-references v3 OD-1 as its re-pin instance, to be decided consistently; the role HUMAN_REVIEWER is renamed DOMAIN_REVIEWER; C1 rule labels are written `C1-R1`, `C1-R6`, and so on (counts.mjs tests `necessity` instead of the raw rule value for C1-R1). The builder was re-run and `counts.mjs` re-run: exit 0, problems [].

**Outputs** (sha256 of LF content; this README is not self-hashed):

| sha256 | File |
| --- | --- |
| `f51190bcb2f0815d84cd7b1339ff4ee097fc7591e2267a4be2a44006d5cc0a1f` | `RIGHTS_POLICY_OPTIONS.json` |
| `25df679f77e36e82c2cdf8b61c4a2b3e4fb25878755205092d63be5c4063035f` | `RIGHTS_POLICY.md` |
| `60447383cded31311d1e320278616caf83e764b39a484216f15bbee46e23fe2d` | `counts.mjs` |
