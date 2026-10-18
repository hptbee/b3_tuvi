# Validation evidence

From repository root:

```bash
node docs/knowledge/research/knowledge-first-batch-21/validate.mjs
node --test docs/knowledge/research/knowledge-first-batch-21/validate.test.mjs
npm run docs:links:test
npm run docs:links
git diff --check
git diff --cached --check
```

Executed: packetvalidator PASS;33tests PASS,0failed/skipped;docslinktests/check PASS. The suite includes30frozenbaseline tests plus3artifact-integrity regressions: mismatched valid sentence spans, word-order/approval mutation in punctuation hypotheses, and lost prior/canonical protection. They are synthetic evidence-integrity mutations, not natalcharts, independent source-comparative fixtures or expert cases.

Validator reuses existing status/span/disposition/index/inventory helpers. It verifies empty newcorpusrecords/comparisons,109/89/104baseline inventory, canonicalindex byte preservation,20additive dispositions,364historicalhashes against committedmain,3exact replicationcontrols, hypothesisnonapproval and no eligiblecandidate. Source-review/runtime/public states are unchanged. Upstreamrawfile/blob/byte identities and excerpt transformations were independently recomputed from the actual Gitpin; hash consistency is not originalprintauthentication.

Baseline main0f7de547b0f5263dcdf78b6dcec59fbe574bfbbe mergesPR74. Batch20fullvalidator and30tests ran before21files were created. Its historicalscopeallowlist remains frozen; currentadapter uses purehelpers and protects oldbytes rather than weakening oldguards. No canonical refresh or application code changes; appCI,frontendtests/browserE2E not run.

Researchintegrity PASS doesnotchange NO_MATERIAL_EVIDENCE_GAIN or NO_ELIGIBLE_CANDIDATE. No skipped test, sourceaccess failure or unperformedapproval is reportedPASS.

Initial cachedwhitespacecheck rejected finalblanklines in the three rawMarkdownexcerpts. Parent removed finalblanklines as presentation-only storage normalization, documented the transform, recomputed localspan/filehashes and directly matched the finalexcerpts against their rawGitselectedranges before rerunningchecks. Characters/punctuation/order remain unchanged; originalrawselected-span hashes retained.
