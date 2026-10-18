# Batch 36 validation evidence

Executed: `node docs/knowledge/research/knowledge-first-batch-36/validate.mjs`; `node --test docs/knowledge/research/knowledge-first-batch-36/validate.test.mjs`; `npm run docs:links:test`; `npm run docs:links`; `git diff --check`, including staged diff check. Results are recorded in [checkpoint evidence](evidence.json). Historical validators and source artifacts remain unchanged.

Print verification remains UNKNOWN / INCOMPLETE due to actual CONNECT403; zero images inspected. The inherited Batch33 CLI scope-guard failure is recorded in [baseline limitation](../knowledge-first-batch-34/baseline-validation.json) and is not reported as PASS. The baseline focused suite passed42/42; new adapters apply the current research scope without weakening old checks. Application CI/browser E2E are NOT_RUN_RESEARCH_ONLY.
