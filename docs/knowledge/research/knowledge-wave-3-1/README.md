# Knowledge wave 3.1: semantic depth and source review

This packet continues from Wave 3 (PR #89). It makes major-star interpretation knowledge more conditional and better attributed, narrows the high-impact source conflicts, audits the legacy website meanings against the research, and strengthens the Source Review dossiers.

## Scope

**Research only.** None of the following changed:

- engines, star placement, formulaV1 and rulesV2;
- brightness values and default profiles;
- the meaning API, the SQLite store and the canonical index;
- claims, dispositions, review decisions and release permissions;
- earlier packets, existing validators and CI.

This packet adds only its own validator. `expertVerified` is never true. Every Ming W1 reading here is **AI-only**. Nothing here measures or claims better prediction accuracy.

## Organisation

Three agents ran at the same time, one per directory, and a Lead coordinated them. Each track had an independent critic and a fix round. The source-review track was finalised only after receiving the results of the other two tracks.

The owner's standing instruction is to use only this checkout, so no worktrees were used (see [integration/BASELINE_AND_CONTRACT.md](integration/BASELINE_AND_CONTRACT.md)).

| Directory | Owner | Content |
| --- | --- | --- |
| [major-stars/](major-stars/README.md) | Agent A | 28 cell comparisons and 26 conditional specs |
| [source-conflicts/](source-conflicts/README.md) | Agent B | 10 conflict topics; Ming frames 75–76R transcribed (AI) |
| [source-review/](source-review/README.md) | Agent C | Legacy meaning audit (14 stars, 178 statements), meaning-contract proposal, 5 dossiers, 37 proposed examples |
| [integration/](integration/FINAL_ASSESSMENT.md) | Lead | Baseline, reconciliation, final assessment, human-review queue, Codex handoff, validation |

## Checks

Run each of these from the repository root.

The packet's own checks:

```bash
node docs/knowledge/research/knowledge-wave-3-1/validate-wave3-1.mjs
```

```bash
node --test docs/knowledge/research/knowledge-wave-3-1/validate-wave3-1.test.mjs
```

Read-only recounts:

```bash
node docs/knowledge/research/knowledge-wave-3-1/integration/counts.mjs
```

The validator checks integrity only; it does not approve source semantics. Codex review is requested (handoff W31-V1).
