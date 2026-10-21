# V2 delivery — 2026-10-21

- Baseline: `1e82fb9e19eabecdae6b2ea4703ccf4c6740410d`.
- Implementation/evidence commit: `c09a88e9bad0a6547c42732d425f2cd815f8b81c`.
- Branch/worktree: `codex/semantic-regression-v2`, `D:/Project/b3_tuvi-integ`.
- [Draft PR #142](https://github.com/hptbee/b3_tuvi/pull/142), base `main`, open and not merged.
- [Hosted CI run #584](https://github.com/hptbee/b3_tuvi/actions/runs/39576689463) for the implementation commit was observed **queued**, conclusion null. This is not hosted CI success. A subsequent documentation-only delivery commit has its own check state; consult the PR checks for current status.

Local verification: backend CI PASS (95.39% lines/91.49% branches), frontend 413 tests/lint/build PASS, docs PASS, base-anchored research/freeze PASS, research regressions 84 PASS/one existing Windows symlink skip. Focused final semantic/contradiction checks and all nineteen mutation detector hashes were revalidated. The final changed selected mutation sample has nineteen assertion kills and no other outcomes; initial crash-sensitive evidence is preserved separately.

Important unresolved work: twelve malformed-relation desired-contract probes intentionally FAIL; Claude owns the production correction. PR #139 is merged into a Claude branch but is not in baseline main. Seven semantic scope decisions, source authenticity, independent month/leap labels, full-range Vietnamese calendar proof and expert goldens remain open. No runtime/source/release decision was changed, merged or deployed.

See the [verification report](../SEMANTIC_REGRESSION_V2_REPORT.md), [eight-area progress report](../SEMANTIC_REGRESSION_V2_PROGRESS.md), [plan](../SEMANTIC_REGRESSION_V2_PLAN.md) and [explicit Claude handoff](CLAUDE_HANDOFF.md).
