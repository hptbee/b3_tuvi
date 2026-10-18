# Research CI engineering remediation

Baseline: `12f12d9f1717a5768fbafc50c63b8c71e374676e` (PR84 already merged).
PR82/83 engineering findings only; no source approval or historical text changes.
The original expected baseline was `dee49e0`; Git fetch with the existing GitHub
credential helper established the newer main. Separate branch/worktree keeps the
research branches untouched. GitHub REST/GraphQL reads were forbidden in this environment.

| Finding | Severity | Reproduction and decision | Result |
| --- | --- | --- | --- |
| CI P1 policy roots | High | Before fix `resolvePolicy` accepted fabricated source-registry, research-root and manifest paths, individually and together. This demonstrates configuration redirection, not an independently demonstrated public-claim activation. | VERIFIED_AND_FIXED: recognized trust-field allowlist, effective base values on undeclared changes, reject unknown fields. |
| CI P2 packets | Medium | New metadata packet without validator/tests returned no commands. Independent review also reproduced nested-scope bypass. | VERIFIED_AND_FIXED: discover new nested roots and recursively detect data; require scope, validator and tests. |
| Base trust | High | CI dispatch without merge-base accepted working-tree evidence; config/manifest bootstrap was implicit. | VERIFIED_AND_FIXED: orchestrator fails closed; explicit local-only fallback is non-authoritative. |
| H-07 manifest | Low | Compare PR83 manifest with its first parent: 94 old entries, 18 additions, zero removed/rewritten, all 18 hashes valid and all audit files covered. | VERIFIED_NO_CHANGE_NEEDED: manifest and overrides left unchanged. |
| H-08 audit metadata | Medium | Audit register and formation supplement previously had no structural integrity check. | Dedicated read-only checker and corruption regressions; see scripts/research/audit-integrity.mjs. |

Policy declarations and validator code are review boundaries, not cryptographic
approval. A malicious authorized code/workflow change can still remove checks;
remote branch protections require the owner's repository settings. No reviewer
identity or protection setting is invented. High coverage is not historical verification.

Historical packets, source registry, decisions, claim bindings, all 14 internal
claims and public withholding are unchanged. The current canonical index retains
187 records and 167 contextual cells. Research classification COMPLETE_NOW never
becomes formula acceptance. No browser, frontend or backend behavior changed.

Validation and independent review outcomes are recorded in the PR description.

## Executed verification

- Core CI tests: 31 passed; audit integrity tests: 15 passed (46 combined, zero skips).
- CI-mode current-state validator: base-anchored, 1,733 frozen files, 187 records,
  182 comparisons, zero problems; freeze check: zero additions/changes.
- Documentation-link tests, link scan and whitespace checks passed.
- Independent core review found the nested packet discovery bypass; the fix and
  both nested regressions were independently rerun (30 core tests at that point).
- Independent H08 review reran 14 tests before the identity-set correction and checked the 94/39 relationships,
  historical compatibility, source relationships and absence of approval flags.

The H08 checker validates identities, counts, fields, file/fragment references and
non-promotion. Numeric line/page/section annotations are bibliographic suffixes:
it checks the containing file, not whether a §number proves the passage's meaning.
It does not reopen books, authenticate editions, verify medical/predictive claims
or certify research conclusions. Existing byte hashes provide independent history
protection. GitHub Actions results are not inferred from local execution.

The H08 reviewer found coherent substitution could retain cardinality39 while swapping in an already-decided formation. The fix binds the exact canonical PASSAGE_NOT_LOCATED subset and each original decision, with an additional corruption regression.
