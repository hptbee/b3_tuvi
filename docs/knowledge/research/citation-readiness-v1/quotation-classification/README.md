# Quotation remediation classification (Agent C1)

This directory gives each of the 1,982 T1/V1/H1 quotation occurrences in the v3 inventory a traceable remediation disposition. It also gives a prioritised matrix that migration tooling can consume.

- **Rule-based AI classification.** It is not legal advice and not human review. Rights are `UNKNOWN` for every row, and `RELEASE_AUTHORIZED` is NO for every row.
- **No change was made.** No text was replaced or shortened. No frozen file, backend file or Codex path was edited. No git command was run.
- **No T1, V1 or H1 text is stored here.** Rows carry the inventory `id`, file, JSON path or line, range, sha256, lengths and locators only.

## Files

| File | Content |
| --- | --- |
| [REMEDIATION_MATRIX.json](REMEDIATION_MATRIX.json) | The header holds vocabularies, rules, priorities, check and blocker definitions, input hashes and `counts`. `rows` holds 1,982 rows, one per line, keyed by the inventory id. |
| [CLASSIFICATION.md](CLASSIFICATION.md) | Rules, their order and reasons, evidence dependencies, priorities and limits |
| [counts.mjs](counts.mjs) | Read-only check: coverage, an independent re-derivation of the rules, recounts, and a no-text check |

## Result

Units are occurrences, as defined by the inventory.

| Strategy | Occurrences | T1 | V1 | H1 |
| --- | --- | --- | --- | --- |
| RETAIN_PENDING_RIGHTS_REVIEW | 772 | 315 | 394 | 63 |
| LOCATOR_AND_HASH_CANDIDATE | 339 | 183 | 132 | 24 |
| MINIMAL_EXCERPT_CANDIDATE | 67 | 37 | 25 | 5 |
| CANONICAL_REFERENCE_CANDIDATE | 389 | 242 | 129 | 18 |
| REQUIRED_FOR_TEXTUAL_COLLATION | 152 | 62 | 72 | 18 |
| HUMAN_EDITORIAL_REVIEW | 123 | 70 | 44 | 9 |
| ENGINEERING_BLOCKED | 140 | 79 | 53 | 8 |
| **All** | **1,982** | **988** | **849** | **145** |

**Priorities:** P1 80, P2 475, P3 515, P4 912. P4 means the row waits on the rights review or on a backend change.

**Findings beyond the inventory:**

- **The inventory's `dependents` (127) covers only the v1 and v2 rows that recount text.** The same rows are also carried, by hash only, in v2 `SOURCE_REPRODUCIBILITY_MATRIX.json` (72), `SUPPORTING_SCRATCH_INVENTORY.json` (55), `t1-batch-1` and `t1-batch-2` (36 + 36), v3 `qing-excerpts/EXCERPT_INDEX.json` (55) and v3 `COPYRIGHTED_ROW_REGISTRY.json` (53). All of these survive a locator + hash replacement. The two v2 rows missing from the registry are outside its MISSING_SOURCE scope.
- **Offsets of the quote in its cited line are recorded only for the 72 v1 T1 rows, under two conventions.** t1-batch-1 `quoteSpan.prefixChars` is measured in the whitespace-stripped line. t1-batch-2 `quoteOffsetInLine` is in the unstripped line, and its unit and base are not stated. See CLASSIFICATION.md §4. Offsets are missing for the other 1,910 occurrences.
- **The engineering bindings cover 308 occurrences** (D3 211, D6 70, S9C 27). 140 of them are ENGINEERING_BLOCKED and 168 are RETAIN under R1, with their blockers kept on each row.
- **A further engineering binding is not listed in OPTIONS.md D1–D10.** `backend/test/sprint9cDiscovery.test.mjs` binds `sprint-9c/passages/<slug>.txt` by digest, and it requires each review's `$.quotation` to lie inside that span (`crossReview.js` `spanContains`). This affects 27 occurrences.
- **51 occurrences are copies of approved claim spans** in `docs/knowledge/passages/*/span.txt` (21 spans). 38 of them are R7, and 32 are canonical (24 of those are self-canonical R7).
- **The inventory and its links were re-checked** wherever the matrix relies on them, and all agree: every occurrence was re-hashed in place, every dependent row hash was compared with the occurrence hash, and the 27 projection inputs and 211 occurrences in them were reproduced.

## Evidence receipt

**Commands.** No git command was run.

```
node <scratch>/cr/C1/refs.mjs      # scan research/scripts/backend for occurrence hashes and QR ids
node <scratch>/cr/C1/refs2.mjs ... # per-file JSON key of each matching hash
node <scratch>/cr/C1/refs3.mjs     # dependent-row shapes (v1, v2 t1-batch, v3 registries, sprint-9c)
node <scratch>/cr/C1/build.mjs     # only writer of REMEDIATION_MATRIX.json
node docs/knowledge/research/citation-readiness-v1/quotation-classification/counts.mjs   # exit 0, problems [], leaks 0
node <scratch>/cr/C1/mutate.mjs    # 8 in-memory mutations via C1_MATRIX, all detected (exit 1)
sha256sum <files>                  # LF content
```

`<scratch>` = `C:/Users/NCPC/AppData/Local/Temp/claude/D--Project-b3-tuvi/291a8a8d-767b-4a38-b536-843048b9d2f3/scratchpad`. Node v22.23.2.

**Mutation test** (`mutate.mjs`). Each mutation made `counts.mjs` exit 1:

| Mutation | Problems |
| --- | --- |
| drop a row | 7 |
| duplicate a row | 7 |
| wrong strategy | 2 |
| wrong priority | 3 |
| wrong hash | 1 |
| wrong count | 2 |
| RELEASE_AUTHORIZED state | 1 |
| text field added | 1 |

**Scratch scripts.** Not committed.

| sha256 | File |
| --- | --- |
| `5d3124e1685058ec525434bd3a555158daa0849db1c5481762a70fc5a2347dae` | `build.mjs` |
| `9443cf163a28478e5a75c64642944ac9f567c4d2e517969877cae2ee2f7c15f6` | `mutate.mjs` |
| `3ff541e7f8263f41cc13c611868c80c9da04ac8d9f01c8d9c4b8d7b94b0779da` | `refs.mjs` |
| `9c27bb1003a16cba68fbc9be2449935c330aa2757d632f2efdbaee4f6c1adf2f` | `refs2.mjs` |
| `9ebca15fb42a300997942336f2992826715a58ed559e46e28606b22bf2b80d31` | `refs3.mjs` |

**Repo inputs** (sha256 of LF content). `counts.mjs` checks every row of this table except the contract against `REMEDIATION_MATRIX.json` `inputs`. The contract is recorded here only, because the Lead owns it.

| sha256 | File |
| --- | --- |
| `22b5296c16707b61b8cca33c986058f0ff00716cf95d5d5a6b0e3f7edbe2d1df` | `docs/knowledge/research/citation-readiness-v1/CONTRACT.md` (as read) |
| `e8de1b2132a29da22d80958b465deb66768618c0e250c029b9766811807b9e71` | `docs/knowledge/research/source-reproducibility-v3/quotation-rights/QUOTATION_INVENTORY.json` |
| `b00fcb4bd611c6d492c773cf9bfbf0d6d08e08efd326ff4579d8d41b51e2a0fa` | `…/quotation-rights/README.md` |
| `fb9aa0c11d89fa5bfdecf816329e20933a9eaac4b5f553c78e798623ea99ba6f` | `…/quotation-rights/OPTIONS.md` |
| `677babc909d01e515a9b2340a59f5fb624af6f819129835b540d74c912100dfa` | `…/quotation-rights/counts.mjs` (helpers imported read-only) |
| `72a795a9478a345675af0901d350977224e25b50024e101c1b37414baa37b5f7` | `docs/knowledge/research/source-reproducibility-v1/SCRATCH_ROW_INVENTORY.json` |
| `5a6e4caf83f3863b270b93d2c26a86639121de05b31153c91684ef9bc89e72ff` | `…/source-reproducibility-v1/counts.mjs` |
| `7b661e8b683d6f1f79b5eb3d008d2ecb5a2de842af69660f8810fc2733511b02` | `…/source-reproducibility-v2/SOURCE_REPRODUCIBILITY_MATRIX.json` |
| `311db7ab354eb070aa2066ddcdb55fecd33cd942d883dc1f09663e0f333e3478` | `…/source-reproducibility-v2/supporting-scratch/SUPPORTING_SCRATCH_ROWS.json` |
| `6b7cd63ddaece04a0baf29934f9b3380526198b339694302a438eb6068eebebc` | `…/source-reproducibility-v2/supporting-scratch/counts.mjs` |
| `bd8700e41fbd31a7c1f9cf8d15882f536157624b9431e7fc6f7911ff978a930a` | `…/source-reproducibility-v2/SUPPORTING_SCRATCH_INVENTORY.json` |
| `931e51f8dfa117540527542b7a1f0b430e4e89559fb65bdafe5248a64558f8f6` | `…/source-reproducibility-v2/t1-batch-1/T1_BATCH_1_VERIFICATION.json` |
| `0d633254840c9111353e348a79d80aec7cbdd4bfc5a5c375167193cd2ce01fb1` | `…/source-reproducibility-v2/t1-batch-2/T1_BATCH_2_VERIFICATION.json` |
| `f9a2f776180bd9abf2b9acd6e15af31fcf12c22ef33c370151aad72c65a16443` | `…/source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json` |
| `27789e54866523243bca80866044f3981fb29e6ffd64f0a23032429ae6c79891` | `…/source-reproducibility-v3/source-review-update/COPYRIGHTED_ROW_REGISTRY.json` |
| `0da8cef3fb5182f518fbbf130913b63fa844b5151a881a9f3f22b961cd61954e` | `…/source-reproducibility-v3/source-review-update/counts.mjs` |
| `6a26fdaafb098044407e9f7818edde7772c658a9543d0d32ec9bfa23b12de2b1` | `…/source-reproducibility-v3/validate-source-reproducibility-v3.mjs` |
| `8079eafa5cadf9f5a23bd9ad2c4b840f6944710040bd11a8b906e220561a0686` | `docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json` |
| `f5520e51dd3a8b427e4cf0880343cfd87186bbf53c3af76b81da06525c06d0de` | `docs/knowledge/research/sprint-9c/review-manifest.json` |
| `39d242a927e3d4066a50f6076b8749e6ca0870e978346478a31ddef5dd9dcffb` | `backend/src/knowledge/projection/researchInputs.js` |
| `2f6d4746d0149afc4168ff7484e605872d8b2aa3b9d0e402f4350bb31fcaafd2` | `backend/src/knowledge/projection/adapters.js` |
| `b3d8b6e3d6287249c5b7f9a64a29a49e994ae3fa5421cef97df9284f10fb47b0` | `backend/src/knowledge/projection/wave3Supporting.js` |
| `93e79383d190507c74885cea14d4f6eac0285abad78e2722b0a3949107201a92` | `backend/src/knowledge/projection/wave3Formation.js` |
| `1ad3c4a131cdbf46aa85c943c9b09d12abdc073aff3d609806894885851b4796` | `backend/src/knowledge/crossReview.js` |
| `a804dea145c45daa3d084a98300104f43364bdb4f26c6861a5976c7035ba14e8` | `backend/test/sprint9cDiscovery.test.mjs` |
| `b3d68689e7251fb65dbacd2650c22ceeeeee90f2fd51ec48f4d77e8ad5fb0c29` | `backend/test/formationIntegration.test.mjs` |
| `8fd056548c734249407002f55d2bc3dea5ea4459ffd0c141186d22014ce1705d` | `docs/knowledge/formation-engineering-integration.json` |
| `4c9fba17052003277a900b52e3d9aa4da0087b23eef7bd024341d3c07033e3a2` | `scripts/research/wave2-integrity.mjs` |
| `976e801b9a9f7d4b43c3f8133a35c8c4c6824c44d874b7a093319bdd1b941c9b` | `scripts/research/audit-integrity.mjs` |
| `dda8c41f6b49ef28298d37ff4bffc7c49ebaeba6c6c38d7bc61065c4691613c1` | `scripts/research/validate-research.mjs` |
| `245a82fd9b48bf93bb6e80fc1c185284a050eca0c27f934e6a25299a4ba2100b` | `scripts/research/research-ci.config.json` |
| `e41ef94c9608f2836efb088bed09f47400f14544ef9aba4e542733e6b584b0b6` | `scripts/research/README.md` |

The `validate-research.mjs` and `scripts/research/README.md` pins were updated by the Lead after merging `main` (PR #102: a `maxBuffer` for `git cat-file` and a README pointer to the read-only planner). Neither change touches the D3, D6 or S9C bindings used for classification. `counts.mjs` reports drift of these two research-CI tooling pins as a warning, not a failure, because CI regression fixtures run an older `validate-research.mjs` in a clone; every other input pin still fails on drift.

Approved-span containment also read `docs/knowledge/passages/*/span.txt` (23 files) in memory only.

**Outputs** (sha256 of LF content):

| sha256 | File |
| --- | --- |
| `dd10ac4b87d4fd1218384a4ed796bdcb2d663f9cefb8405cc9df382c55e38921` | `REMEDIATION_MATRIX.json` |
| `ad6ed726e115b69a626372c78a5a45d503df36e43d84a722d97f8baff71e2275` | `counts.mjs` |
| `c09151b202c9189043efb06ab7b6490321ec0c5c77e757a0d109d95d29a9e5fc` | `CLASSIFICATION.md` |
