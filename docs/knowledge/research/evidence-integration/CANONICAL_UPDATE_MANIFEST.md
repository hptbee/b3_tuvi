# Canonical update manifest (Checkpoint 2)

| File | Change | Why |
| --- | --- | --- |
| `docs/knowledge/research/evidence-integration/dispositions.json` | **New latest disposition carry-forward** (20 open, additive `batch37Observation`) | Existing convention: each packet carries the full set forward |
| `docs/knowledge/research/evidence-integration/comparison-supplements.json` | New, unindexed supplements EI37-S01…S08 on existing record IDs | Evidence attached without cloning records or changing counts |
| `docs/knowledge/research/evidence-integration/claim-impact-check.json` | New research-only variant notes for 6 claims | No claim field changed |
| `docs/README.md` | Appended a checkpoint entry | Existing convention (Batches 35–36) |
| `docs/planning/ROADMAP_KNOWLEDGE_RESEARCH.md` | Appended a checkpoint entry | Existing convention |

**Deliberately unchanged:**
- **`docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json`:** no new records, so the deterministic rebuild is identical. Metrics stay 185 records, 165/168 contextual, 3 locator-only.
- **`docs/knowledge/sources.json`:** runtime-read and pinned; the edition proposal is review-only.
- **`docs/knowledge/interpretation-claims.json`, `interpretation-decisions/*`, claim spans, binding contracts:** unchanged (hash-verified).
- **Every historical packet:** unchanged, including PR #78/#81 (pinned in `checkpoint1-evidence.json`). Historical snapshot hashes recorded by earlier batches are checked by the Checkpoint 3 research CI.
- **Engine, data tables, formulas, runtime and frontend:** unchanged.
