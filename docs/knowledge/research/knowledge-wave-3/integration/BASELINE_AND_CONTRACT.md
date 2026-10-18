# Wave 3 baseline and shared contract (Lead, Checkpoint 0)

## Baseline (verified on `origin/main` = `788c4cb`, merge of PR #87)

| Measure | Value | Source |
| --- | --- | --- |
| Canonical research records | 187 | `KNOWLEDGE_RECORD_INDEX.json` → metrics.persistedRecords |
| Contextual major-star/palace cells | 167/168 (1 locator-only: Thất Sát × Tài Bạch) | same, contextualCells / locatedOnlyCells |
| Formation identities | 63 | `knowledge-wave-2/FORMATION_EVIDENCE_DELTA.json` |
| Formations with a Chinese passage for their own configuration | 56 (60 counting related-pattern passages) | wave-2 `maturity-counts.mjs` |
| Recorded formation passages | 281 | same |
| Source-vs-runtime observations | 167 | wave-2 `FORMATION_FORMULA_DISCREPANCIES.md` |
| Supporting-star inventory records | 52 (86 runtime entries) | wave-2 `SUPPORTING_STAR_INVENTORY.json` |
| Unresolved research dispositions | 20 | `evidence-integration/dispositions.json` |
| Approved internal claims (publicly withheld) | 14 | `evidence-integration/claim-impact-check.json` → count |
| Source Review candidates eligible | 0/16 | wave-2 `SOURCE_REVIEW_READINESS.md` |
| Human-verified W1 readings | 0 | wave-2 `VALIDATION.md` |

## Isolation

The repository owner's standing instruction is to use only the checkout at `D:\Project\b3_tuvi` and create no new worktree. The Wave 3 specification allows a safe research-only output handoff instead of worktrees, so this wave uses one:

- Each agent writes only inside its own directory: Agent A → `formation/`, Agent B → `supporting/`, Agent C → `temporal/`. Temporary files go to a scratch directory outside the repository.
- Agents run no git commands. The Lead commits each track separately, checks each commit's path scope, and owns `integration/` and the packet README.
- The coordinator branch is `claude/knowledge-wave-3-parallel`. It was created with `--no-track` from `origin/main` and has no upstream.

## Shared evidence definitions

**Witnesses.** These are the same labels as wave 2; dependencies are not independent witnesses.

| Label | Witness |
| --- | --- |
| W1 | Ming print 《新鍥希夷陳先生紫微斗數全書》, NAJ 子060-0001. Stored transcriptions in `knowledge-wave-2/w1-transcriptions/` are **AI-read and not human-verified**. |
| WS1 / WS2 / WS3 | Qing 全書 transcriptions on Wikisource: 卷一 rev 7913704, 卷二 rev 1963110, 卷三 rev 2268626 |
| IZ3 / W2 | iztro / derived-juan2 copies of the Qing transcription family. These are the same family as WS*, **not independent**. |
| DZ | Daozang 《紫微斗數》. A different work. |
| T1 | Tân Biên, a separate Vietnamese profile |
| V1 | Dependent translation |
| H1 | Relays T1 |

Not independent: a second AI read; a scan, OCR or translation of the same witness; Wikisource and iztro copies of the same Qing family.

**Formation evidence classes.** EXACT_NAMED, SAME_CONFIGURATION_OTHER_NAME, PARTIAL_CONDITION, SOURCE_VARIANT, RELATED_DIFFERENT_SEMANTICS, MODERN_CONVENTION_ONLY, VIETNAMESE_AUTHORED_ONLY, NOT_FOUND, UNRESOLVED.

**Gap progress labels.** RESOLVED, MATERIAL_EVIDENCE_GAIN, NARROWED, HUMAN_VERIFICATION_REQUIRED, ACCESS_BLOCKED, CODEX_HANDOFF, STILL_OPEN. A gap is RESOLVED only when its exact question is answered by attributable evidence.

**Source provenance and meaning are separate dimensions.** Each record states both:

- `sourceSupport`: what the witnesses attest;
- `semanticClarity`: whether the conditions are definable.

## Forbidden changes

The following stay unchanged:

- application code and engines (natal and temporal);
- `combination-research.json`, `sources.json`, `combinations.json`, `formulaV1.mjs`, `rulesV2.json`;
- the canonical 168-cell index;
- claims, dispositions, review decisions and release permissions;
- validators and CI;
- every earlier research packet, including wave 2.

`expertVerified` is never set to true. No golden case is declared. Proposed changes go to the Codex handoff.

## Output contract

Each track directory holds:

- `README.md`, with a checkpoint status: last completed unit, remaining work, evidence paths, open questions, dependencies, validation status;
- one machine-readable JSON file for every substantive matrix;
- `HUMAN_REVIEW_REQUESTS.md`, with IDs prefixed `HW3-A`, `HW3-B` or `HW3-C`, each giving an exact frame, candidate readings and their consequence;
- `CODEX_PROPOSALS.md`, which leaves out anything PR #85 or #86 already did;
- `SELF_CRITIQUE.md`.

Files are UTF-8 with LF line endings. Wave-2 evidence is cited by path and line, never copied in bulk.
