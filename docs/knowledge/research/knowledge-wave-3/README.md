# Knowledge wave 3: parallel research, consolidation and review readiness

This wave continues from Knowledge Research Wave 2 (PR #87, merged as `788c4cb`). It aims at semantic completeness, consistent source scoping and readiness for independent review. Adding more documents was not the goal.

## Scope

**Research and documentation only.** None of the following was changed:

- application code;
- the natal and temporal engines;
- `combinations.json`, `formulaV1.mjs`, `rulesV2.json`, `combination-research.json`, `sources.json`;
- the 168-cell index;
- claims, dispositions, review decisions and release permissions;
- existing validators and CI (this packet adds only its own validator);
- any earlier research packet.

No formation was activated, the default Tứ Hóa profile is unchanged, and `expertVerified` is never true. Every Ming W1 reading in this packet is **AI-only**, and nothing in it measures or claims better prediction accuracy.

## Organisation

Three research agents ran concurrently, each owning one directory. A Lead coordinated them, owns `integration/`, and committed each track separately after checking the paths it touched. The repository owner's standing instruction is to use only the existing checkout, so this wave did not use worktrees (see [integration/BASELINE_AND_CONTRACT.md](integration/BASELINE_AND_CONTRACT.md)).

| Directory | Owner | Content |
| --- | --- | --- |
| [formation/](formation/README.md) | Agent A | Adjudication of all 63 formations, triage of the 167 wave-2 observations, 45 predicate-specification proposals, high-impact conflicts |
| [supporting/](supporting/README.md) | Agent B | Semantics for 30 supporting stars, brightness provenance, Tứ Hóa variant matrix, profile compatibility, coverage-model proposal |
| [temporal/](temporal/README.md) | Agent C | Temporal calculation and interpretation matrix, source-specific profiles, natal/temporal interaction, Source Review criteria reassessment, 19 rescored candidates and 8 packs |
| [integration/](integration/FINAL_ASSESSMENT.md) | Lead | Baseline and contract, cross-domain conflict register, gap progress, consolidated human-review queue, the single Codex handoff, validator request, final assessment, validation |

## Start here

- [integration/FINAL_ASSESSMENT.md](integration/FINAL_ASSESSMENT.md) — results by area (A–G).
- [integration/CROSS_DOMAIN_CONFLICT_REGISTER.md](integration/CROSS_DOMAIN_CONFLICT_REGISTER.md) — the 21 cross-track items.
- [integration/CODEX_HANDOFF.md](integration/CODEX_HANDOFF.md) and [integration/CODEX_VALIDATOR_REQUEST.md](integration/CODEX_VALIDATOR_REQUEST.md).
- [integration/HUMAN_REVIEW_QUEUE.md](integration/HUMAN_REVIEW_QUEUE.md).
- [integration/VALIDATION.md](integration/VALIDATION.md).

## Reproducing the figures

Run each of these from the repository root:

```bash
node docs/knowledge/research/knowledge-wave-3/integration/counts.mjs
```

```bash
node docs/knowledge/research/knowledge-wave-3/formation/counts.mjs
```

```bash
node docs/knowledge/research/knowledge-wave-3/supporting/counts.mjs
```

These are read-only recount scripts, not validators.

## Validation

Research CI requires a packet validator and tests. On the owner's instruction the Lead added them: `validate-wave3.mjs` (read-only checks of structure, identities, counts and invariants) and `validate-wave3.test.mjs` (one failing fixture per check). Run each from the repository root:

```bash
node docs/knowledge/research/knowledge-wave-3/validate-wave3.mjs
```

```bash
node --test docs/knowledge/research/knowledge-wave-3/validate-wave3.test.mjs
```

They check integrity only; they do not approve source semantics. Codex may review or replace them (integration/CODEX_VALIDATOR_REQUEST.md).
