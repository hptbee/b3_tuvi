# A12 rights-aware Vietnamese product integration

**Not legal advice.** Scope: assess how selected interpretations can be used in a Vietnamese product, and recommend conservative defaults per source (T1, V1, H1, Wikisource, NAJ, iztro) for backlog rows RP-01..RP-14 and R-3..R-5. No legal conclusion, no permission granted, no rights holder contacted, human gate unchanged, no protected text reproduced.

Files: [RIGHTS_INTEGRATION.md](RIGHTS_INTEGRATION.md) (safe-now / blocked table first), [DECISIONS.json](DECISIONS.json) (12 records, 17 dispositions), [ESCALATIONS.json](ESCALATIONS.json) (empty), [counts.mjs](counts.mjs) (read-only recount, prints "A12 counts OK").

## Limits

- Inherits R1 (rights-policy) and C2 (rights-readiness) findings without reopening them; R1-only figures (795, 880, 723, 308) are not recomputed.
- Terms were observed on 2026-10-19 by earlier workers; this worker retrieved no web content.
- Paraphrase tiers are a working test, not a legal boundary.

## Evidence receipt

Inputs (sha256 of LF content):

| Path | sha256 |
| --- | --- |
| docs/knowledge/research/citation-readiness-v1/quotation-classification/REMEDIATION_MATRIX.json | 39154d8d918f421dfe682ad430ead0dc7cc51d7227fcb39683f7c9d359b242a4 |
| docs/knowledge/research/human-review-preparation-v1/rights-policy/RIGHTS_POLICY_OPTIONS.json | f51190bcb2f0815d84cd7b1339ff4ee097fc7591e2267a4be2a44006d5cc0a1f |
| docs/knowledge/research/human-review-preparation-v1/rights-policy/RIGHTS_POLICY.md | 25df679f77e36e82c2cdf8b61c4a2b3e4fb25878755205092d63be5c4063035f |
| docs/knowledge/research/citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json | 144efdc1809b83f8d12f2530f82c304a0916105afa4d6914bfdbb01b0b1b1a4b |
| docs/knowledge/research/citation-readiness-v1/rights-readiness/RIGHTS.md | 9edf2ffde2df955d91220954dab51a7fa35a40af0ef84bed679d72e56bc5ff77 |
| docs/knowledge/research/vietnamese-editorial-adjudication-v1/CONTRACT.md | 896ec94adfa7f8224405ee9a51f01d474c2c10ca63d3030aed73b84d5d0204a0 |
| docs/knowledge/research/vietnamese-editorial-adjudication-v1/BACKLOG_ASSIGNMENT.json | 7d1bee83c53b16ed1e1f4ae218a6cc6c7851cf5d942f9e680f85f6ad1e7e7dad |
| docs/knowledge/sources.json | 15749672a8a7781db4ae6c8ccbdf06f58fe0b78f268e71f5eaa396c62b503671 |

Commands: `node docs/knowledge/research/vietnamese-editorial-adjudication-v1/a12-rights/counts.mjs` from the repo root. Output: T1 988, V1 849, H1 145; 1,982 occurrences; 642 attribution not in place; 80 P1; 8 over 150 code points; 140 engineering-blocked; A12 dispositions match the 17 assigned rows; exit 0 ("A12 counts OK"). No git commands were run.

Scratch generator (not committed; disclosed): scratchpad file `a12gen.py` in the session scratchpad wrote DECISIONS.json and ESCALATIONS.json; LF sha256 7bd841670e68d48a2246b9a235f61b8d6bd7bfd5effc98feb40d1341ed59cebc.

Model id (self-reported, quoted from my system prompt): "You are powered by the model named Sonnet 5.5. The exact model ID is claude-sonnet-5-5."
