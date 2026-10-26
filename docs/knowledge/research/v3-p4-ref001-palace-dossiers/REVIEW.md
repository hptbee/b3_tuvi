# Independent AI review — P4 successor packet

Reviewer: isolated Codex agent `/root/p4_source_review`, operating read-only under the repository reviewer role. Source evidence and surrounding lines were supplied, not merely the proposed conclusions. The reviewer inspected the current local source texts, P1/P2/P3 lineages, authored dossiers/methods/reconciliation and validators. This is AI research review, not Claude participation, human/expert approval or a release-governance authorization.

## Findings and corrections

| ID | Severity | Finding | Correction and recheck |
|---|---|---|---|
| P4-R01 | MEDIUM | The initial giáp-method explanation omitted a distinct favourable rescue branch in W1 F:39 | Preserved both 或/又或 branches and the adverse tail. 生旺酉地, 不並臨 and 及 remain explicitly unparsed; no Dậu/grade/quorum or Boolean execution is inferred. Independently checked against original/context. |
| P4-R02 | MEDIUM | The P2-identified J2:818 closing-method gap was absent from the candidate survey | Added the Phụ Mẫu-local candidate with exact source/context and severe traditional clauses. 余試之屢驗矣 remains a source author's self-report, not verified empirical evidence. No hidden predicate or D-4 activation. Independently rechecked. |
| P4-R03 | MEDIUM | A reconciliation citation could point to a different existing unit while retaining a valid file hash; later nested method citations also needed validation | Validator now checks the resolved unit identity/content, reconciliation detail coverage, and all dimension/survey/branch source-ID references. Regression mutations include valid-but-wrong /units/0 and missing nested source IDs. Independently rerun. |
| P4-R04 | MEDIUM | Method/source metadata could be changed to published/authenticated/rights-cleared without rejection | Added root/source provenance locks and adversarial mutations for WITHHELD/UNRESOLVED states. Independently rerun. |
| P4-L01 | LOW | A bounded method selection could appear exhaustive and omit requested method dimensions/counting variants | Added main-star/supporting-presence comparison, dimension findings and explicit survey gaps. Source variants are not converted to scores or an activated majority rule. Independently rechecked. |

After corrections, the independent reviewer reported **no remaining HIGH or MEDIUM findings**. The LOW survey note was resolved by explicit coverage and limitations. The reviewer independently verified all20 source/context hashes, all12 palace identities, exact retention of119 unique P2 records and section classifications, then ran the validator and all25 tests successfully.

Reviewed authored SHA-256 values (full file bytes):

- `palaces.authored.json`: `22b84b84d1338462d989fe97ddc3650ec9abc114f4df32cab26d05fd0d8a4946`
- `methods.authored.json`: `70e3c606c3e6807d17653b228129c7f8830eb646a2af25b7dfa2e5997801cfa7`
- `reconciliation.authored.json`: `e4e0f044fe117b55d90006119cad418c45bc6ee67425c823b29d048da96991f1`
- `counterexamples.authored.json`: `53f7073cc1a8af9eb5d301d3075c3ce06a3a0ab936a9608e8b03ae104b2adfca`

## Limits

The review covers local text and static research specifications. It does not establish runtime evaluator parity, historical authenticity, rights clearance, human/expert approval, scientific validity, or independently audited natal-chart oracles. The two counterexample witnesses remain inherited synthetic P2 controls. The known CSI16 source-clause gap remains unresolved rather than repaired. D-4 and D-5 remain unselected; other school/source gates remain open as recorded.

## Phase 0 follow-up: generated artifact storage

The same isolated reviewer independently inspected the schema `/2` reference codec, source pins, own-property JSON pointer handling, quote bounds, semantic digest, schema compatibility and preservation of the original expanded artifact. No authored research file was changed.

One MEDIUM finding, P4-STORAGE-R01, was confirmed and fixed: immediate `process.exit()` after a large stdout write could truncate `--expanded`/`--materialize` when piped. The CLI now drains stdout through natural shutdown. Two subprocess regressions independently capture the entire output. The original25 tests remain, with10 codec/CLI regressions added.

Independent recheck passed all35 tests, the validator and deterministic build check. Both CLI modes produce exactly1,979,152 bytes and the original expanded SHA-256 `07e4f8f224a3bdee6b60fcb650db46820d8c9f6fcf181df8c697447f722e1186`. No remaining HIGH/MEDIUM correctness findings were reported. Schema/versioning and materialization instructions were rechecked. Final freeze integrity is verified separately after registration; remote CI and runtime integration are not claimed by this review.
