# Owner Governance Escalation — Risk-Sensitive B3 Merge Policy Separation (Workstream B)

> [!IMPORTANT]
> **STATUS: `ESCALATED_AWAITING_OWNER_DECISION` (`INERT` — `.b3/research-policy.json` NOT SILENTLY MODIFIED)**
> - Audited baseline: `origin/main` commit `87cd0339` (post-commit `2aa5f203` which set `"auto_merge": "authorized"` in `.b3/research-policy.json`).
> - Live `.b3/research-policy.json` remains **unmodified** in accordance with Workstream B governance rules (never silently alter merge policy, branch protection, protected paths, or authorization requirements).

---

## 1. Exact Governance Discrepancy Detected

Automated audit (`auditB3ResearchMergePolicy` in `backend/src/knowledge/semantics/autonomousAuthority/adapters.js`) detects **3 concrete discrepancies** between `.b3/research-policy.json` (commit `2aa5f203`) and the Autonomous Authority trust boundary (`policyEngine.js`, `executor.js`, `RELEASE_GOVERNANCE_V2.md`):

1. **`AUTO_MERGE_AUTHORIZED_WITH_REQUIRE_CI_FALSE`:** `.b3/research-policy.json` enables `"auto_merge": "authorized"` globally for `main` while setting `"require_ci": false`.
2. **`AUTO_MERGE_AUTHORIZED_WITH_REQUIRE_REVIEW_FALSE`:** `.b3/research-policy.json` sets `"require_review": false`, whereas privileged authority stages (`ADOPTION_PR`, `RUNTIME_BASE_MOVE`, `WITHHELD_REGISTRATION`, `EDITORIAL_REVIEW`, `PUBLIC_RELEASE`) strictly require distinct independent verification and digest-bound Gemini editorial review.
3. **`PROTECTED_PATHS_INCOMPLETE` (`6` missing trust-root prefixes):** `.b3/research-policy.json` sets `"allow_protected_paths": false` over 5 paths, but omits 6 critical authority/release prefixes:
   - `backend/src/knowledge/semantics/domainContracts/`
   - `backend/src/knowledge/semantics/autonomousAuthority/`
   - `scripts/trust/`
   - `docs/knowledge/releases/`
   - `.github/`
   - `.b3/`

---

## 2. Implemented Risk-Sensitive Enforcement (No Policy Weakening)

Without weakening the authority trust boundary or mutating `.b3/research-policy.json`, `policyEngine.js`, `executor.js`, and `adapters.js` now distinguish two risk tiers:

- **`ORDINARY_ENGINEERING`:** Unprotected research, private engine, test, and ordinary documentation PRs touching zero paths in `CANONICAL_PRIVILEGED_PROTECTED_PATHS`.
- **`PRIVILEGED_AUTHORITY`:** Any PR executing an Autonomous Authority stage or touching any path in `CANONICAL_PRIVILEGED_PROTECTED_PATHS`:
  - **ALWAYS** forbids GitHub `auto_merge` (`privilegedAutoMergePermitted: false`, `prAutoMergeEnabled: true -> HARD_BLOCK`).
  - **ALWAYS** requires `strictLiveGates: true` (missing gate booleans fail closed instead of succeeding).
  - **ALWAYS** requires independently derived Git/disk `repoState` (ignoring caller-supplied `repoState`).
  - **ALWAYS** requires distinct `independentVerifier` (and `editorialReview` where applicable) receipts + TOCTOU live `HEAD` revalidation.

---

## 3. Escalated Owner Decision Needed

To resolve the `.b3/research-policy.json` discrepancy cleanly on `main`, the Owner (`hptbee`) may approve expanding `.b3/research-policy.json`'s `protected_paths` to cover all 11 canonical prefixes above and explicitly documenting the `ordinary` vs `privileged_authority` tier split (`require_ci: true`, `require_review: true`, `auto_merge: false` for privileged paths).
