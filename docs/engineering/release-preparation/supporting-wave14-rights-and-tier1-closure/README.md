# Anti 2 Wave 14 — Source Rights/Authentication Closure & Tier-1 28-Cell Evidence Closure

> **Governance Lock (`INERT` / `WITHHELD`):** Nothing in this package adopts a domain contract, clears edition rights, authenticates historical exemplars, approves editorial prose, or modifies Anti 1 canonical release artifacts (`v3-release.v1.json`, `CURRENT_STATUS.md`, `MASTER_ROADMAP.md`, `adoption/v2/`). All `publication` fields remain `"WITHHELD"`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `registeredInV3Release: false`, `interpretationAllowed: false`.

## Pinned Machine-Verified Artifacts (`origin/main` `289fc22daa91216d1d4fe85d7d51682536742451`)

| Artifact | Scope | Canonical `packageSha256` |
| :--- | :--- | :--- |
| [`source-rights-authentication-closure.v1.json`](source-rights-authentication-closure.v1.json) | 5-way separation & decision-ready closure for `GATE-RIGHTS-IZTRO-01`, `GATE-RIGHTS-WIKISOURCE-02`, `GATE-PLATE-NAJ-03` + `ALT-A/B/C` source-substitution tradeoffs | `1025bb1fe79eca16167cf4dcc8c0702b1f7b8f004e72ff978900f810626adcd2` |
| [`tier1-28-independent-evidence-closure.v1.json`](tier1-28-independent-evidence-closure.v1.json) | Independent byte-exact cross-collation of all `28` Tier-1 cells (`24` pure-J2 `33->57` + `4` Wikisource Batch K1 `57->61`), newly surfaced pre-editorial defects & `4` multi-regime split specs | `4f28303846b308032f404f2c39d8eab10df8ba308cad55cd741912d6ab0cd460` |

## Companion Decision Briefs & Anti 1 Handoffs

- [`SOURCE_RIGHTS_AND_AUTHENTICATION_CLOSURE.md`](SOURCE_RIGHTS_AND_AUTHENTICATION_CLOSURE.md) — Owner decision options (`DRAFT — NOT YET AUTHORIZED BY OWNER`), observed license/ToU hashes, and `IZ-TRANSCRIPTION` vs `WS2` vs `NAJ W1` substitution tradeoffs.
- [`TIER1_EVIDENCE_CLOSURE_AND_ANTI1_HANDOFF.md`](TIER1_EVIDENCE_CLOSURE_AND_ANTI1_HANDOFF.md) — Actionable Anti 1 handoff closing the `33 -> 57` (24 pure-J2) and `57 -> 61` (4 Batch K1 Khốc–Hư) evidence gaps prior to `gemini-4-carbon-high` editorial submission.

## Deterministic Verification

```bash
node docs/engineering/release-preparation/supporting-wave14-rights-and-tier1-closure/verify.mjs --check
node --test backend/test/supportingWave14RightsAndTier1Closure.test.mjs
```
