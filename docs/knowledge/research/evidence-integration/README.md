# Evidence integration, source reconciliation and research CI

Baseline: `origin/main` `7f2731e9a407da371bb8bec67695918bdcb74e39` (PRs #78–#81). Branch `claude/evidence-integration-research-ci`.

Verified state at the baseline:
- 185 records, 165/168 contextual cells, 3 locator-only;
- 20 open dispositions, 0 resolved;
- 14 approved internal claims, all publicly withheld;
- 0 eligible Source Review candidates.

This packet is research-only. It approves nothing, changes no calculation or runtime behaviour, and does not edit historical packets.

## Checkpoint 1 — evidence audit and source reconciliation

| Topic | Result | File |
| --- | --- | --- |
| Ming witness identity | NAJ 内閣文庫 子060-0001 (catalogue verified directly) and Batch 6's archive.org item are **one physical copy and one digitization**. Historical IDs are kept, with five supersession records. | [SOURCE_IDENTITY_RECONCILIATION.md](SOURCE_IDENTITY_RECONCILIATION.md), [source-identity.json](source-identity.json) |
| Image access | 33/33 NAJ regions re-acquired with byte-identical hashes; Batch 6 leaf hashes reproduced. Unlike Batches 34–36, this run could reach the archive. | [naj-region-reacquisition.json](naj-region-reacquisition.json), [ACCESS_LIMITATIONS.md](ACCESS_LIMITATIONS.md) |
| W1 readings | A second blind AI pass (archive route) agrees with the earlier passes on 梁, 吏, 不, 亥, 紫微同/諧老, 也尅, 終, 田園, the 火焚 tail and 天府同. 酉 is read with an alternative 巳 because the archive.org leaf is cropped there (the uncropped NAJ pass read 酉). 使/便 still disagrees; 太/大 and 胥 stay uncertain. It flags new uncertain points (〻〻, 左右〔星魁?〕會). All readings are AI-only. | [WITNESS_DEPENDENCY_MATRIX.md](WITNESS_DEPENDENCY_MATRIX.md), [blind-reading-archive-route.json](blind-reading-archive-route.json) |
| Vietnamese sources | V1 and T1 hashes reproduced; V2 ⊂ V1 in all 6 sampled passages; H1 confirmed as a self-described excerpt; 118 quotations audited (2 silent spelling normalisations corrected) | [VIETNAMESE_SOURCE_VERIFICATION.md](VIETNAMESE_SOURCE_VERIFICATION.md), [vietnamese-quote-audit.json](vietnamese-quote-audit.json), [vietnamese-reacquisition.json](vietnamese-reacquisition.json) |
| Structural placement | Exhaustive 12/12 derivation from the classical placement verse, cross-checked against the engine's ring tables. Every PR #81 sampled result is confirmed and now proven for the standard rule. | [STRUCTURAL_PLACEMENT_VERIFICATION.md](STRUCTURAL_PLACEMENT_VERIFICATION.md), [structural-derivation.mjs](structural-derivation.mjs) |
| Evidence gain | De-duplicated: 0 new physical witnesses; 1 verified custody route; new AI transcriptions of already-held leaves | [CORRECTED_EVIDENCE_GAIN.md](CORRECTED_EVIDENCE_GAIN.md) |
| Validation and review | `node docs/knowledge/research/evidence-integration/validate-checkpoint1.mjs` | [REVIEW_NOTES.md](REVIEW_NOTES.md) |

## Checkpoint 2 — controlled knowledge integration

| Topic | Result | File |
| --- | --- | --- |
| Intake of the 10 PR #81 proposals | 6 accepted as partial or new research evidence; 1 dependent-witness only; 1 deferred to review-only (registry); claim notes research-only; source policy accepted | [EVIDENCE_INTAKE_LEDGER.md](EVIDENCE_INTAKE_LEDGER.md) |
| Dispositions | 20 carried forward with `batch37Observation`; 6 gain observations (5 narrowing, 1 dependent-witness: B4D09); **20 open / 0 resolved** | [dispositions.json](dispositions.json), [DISPOSITION_CONTINUITY.md](DISPOSITION_CONTINUITY.md) |
| Record supplements | 8 unindexed supplements on existing record IDs (no record cloned, counts unchanged) | [comparison-supplements.json](comparison-supplements.json) |
| Claims | 14/14 unchanged and faithful to their pinned sources; 6 carry research-only variant notes; no predicate affected; low-priority re-review note for `interp-quanshu-phuc-co-cu-host` | [CLAIM_IMPACT_CHECK.md](CLAIM_IMPACT_CHECK.md), [claim-impact-check.json](claim-impact-check.json) |
| Editions | Review-only proposal (registry is runtime-read and pinned) | [EDITION_DEPENDENCY_AUDIT.md](EDITION_DEPENDENCY_AUDIT.md), [edition-metadata-proposal.json](edition-metadata-proposal.json) |
| Source roles | Evidence-based role policy | [SOURCE_SELECTION_POLICY.md](SOURCE_SELECTION_POLICY.md) |
| Canonical changes | Disposition carry-forward plus README and roadmap entries; index, registry and claims unchanged | [CANONICAL_UPDATE_MANIFEST.md](CANONICAL_UPDATE_MANIFEST.md) |
| Validation | `validate-checkpoint2.mjs` plus mutation tests | [REVIEW_NOTES.md](REVIEW_NOTES.md) |

## Checkpoint 3 — research CI and final assessment

| Topic | Result | File |
| --- | --- | --- |
| Research CI job | New `research` job in `.github/workflows/ci.yml`: no path filter, no npm install, no browser; base commit is the trust root | [scripts/research/README.md](../../../../scripts/research/README.md) |
| Current-state validator | Frozen history read from the base commit (batch snapshot hashes plus a supplementary manifest), policy-loosening detection, pinned index rebuild and rollback detection, records, span hashes, status contract, comparison endpoints, disposition continuity, approved-claim pins, new-packet validators | `scripts/research/validate-research.mjs`, `research-ci.config.json`, `frozen-research-manifest.json` |
| Historical validators | Checkpoint-bound. Not run on the current tree, but replayable at their own commit (Batch 36 passes at `068ac0c`). | `scripts/research/replay-checkpoint.mjs` |
| Regression tests | 23 scenarios (including the attacks found in review) | `scripts/research/validate-research.test.mjs` |
| Final assessment | 165/168 contextual; 20 open / 0 resolved; 0 eligible Source Review candidates; next step is a human paleographic re-read | [FINAL_ASSESSMENT.md](FINAL_ASSESSMENT.md), [SOURCE_REVIEW_READINESS_DELTA.md](SOURCE_REVIEW_READINESS_DELTA.md), [FINAL_VALIDATION.md](FINAL_VALIDATION.md) |
