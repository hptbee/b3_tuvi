# Batch 12 — Matched Tết 2027 development vector comparison

The exact [aggregate matched receipt](tet-matched-vector-comparison.aggregate.json) covers accepted base `585f53ecf7625bd0a04be4ddea8ce9fc7e72b8a9` and pushed implementation head `e32c1aa5f494d437a46a0542a3451a3b0c4340dc`, tree 2fd52213b568dbf115094ff6cedf56497eaedb1f. Candidate actual strict CLI exited 0, 1,655 released/86 active keys, warmSucceeded=true, readiness ready, diagnostics [], exact clean start/end verified. Baseline immutable accepted run with old worker (old ready census only), all actual COMPLETE; separately verified genuine warm readiness on 50 exact-base witnesses. Extra bounded baseline pass was necessary to retain ordered vector digests missing from earlier aggregate, not blanket rerun. No raw inputs, identifiers or vectors committed.

Both primary and controls independently match all six ordered SHA-256 digests: synthetic input ordering, reporting/canonical member order, per-major outcome U8, function-palace index U8, Tier1 and Tier1A masks U16LE. Equal encoded vectors imply zero *tested major-slot* transitions, including zero raw clean losses and zero palace drift; all Tier1 and Tier1A bits unchanged. This is stronger than net count parity but does not bind each served unit/prose or per-member Thân host identity separately. Same accepted caster and no registry/artifact changes; host aggregates unchanged, no full performance claim.

| Metric | Accepted base | Candidate | Delta |
|---|---:|---:|---:|
| Priority input / reporting / canonical | 624 / 338 / 312 | 624 / 338 / 312 | 0 |
| Controls input / reporting / canonical | 96 / 52 / 48 | 96 / 52 / 48 | 0 |
| Priority clean major | 2248 | 2248 | 0 |
| Priority NOT_EVALUABLE | 2662 | 2662 | 0 |
| Control clean major / NE | 310 / 406 | 310 / 406 | 0 / 0 |
| Distinct priority major-empty | 7 (3F,4M) | 7 (3F,4M) | 0 |
| Distinct priority Tier1-empty | 1 (F) | 1 (F) | 0 |
| Female clean major / NE | 1136 / 1332 | 1136 / 1332 | 0 / 0 |
| Male clean major / NE | 1112 / 1330 | 1112 / 1330 | 0 / 0 |
| Four-priority Tier1 (raw) | 10 | 10 | 0 |
| Four-priority Tier1A (raw) | 0 | 0 | 0 |
| Thân host Tier1 (raw) | 332 | 332 | 0 |
| Raw clean loss / error | 0 / 0 | 0 / 0 | 0 |

Actual 8,736 primary + 1,344 control major selections all COMPLETE. No Phase15 actual new coverage gain. Real malformed context fixes remain independently verified. Source authority blockers prevent further eligibility; do not replace determined negatives or unresolved with generic fallback. Source and registry semantics unchanged; review of actual customer-facing served prose and production/full release gates remain separate.
