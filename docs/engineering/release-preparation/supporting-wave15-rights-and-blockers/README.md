# Anti 2 Wave 15 (PR 1) — Source & Rights Decision Closure & Supporting Release Blockers

> **Governance Lock (`INERT` / `WITHHELD` — `9c8bb9b14b79d2c9b988870e53ffe298eb4a8def`):**
> - `publication: "WITHHELD"` | `registeredInV3Release: false` | `interpretationAllowed: false`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `releaseAuthorized: false`
> - `authenticatedSourcesCount: 0` | `clearedRightsCount: 0` | `claimedReleasedDelta: 0`
> - Zero Anti 1 canonical files (`v3-release.v1.json`, `adoptionPins.v2.json`, `v3Runtime.js`, `CURRENT_STATUS.md`, `MASTER_ROADMAP.md`, `sources.json`, `source-identity.json`, `frontend/`) are modified by this PR.

---

## 1. Deliverables & Canonical Digests

| Artifact | Scope | Canonical `packageSha256` |
| :--- | :--- | :--- |
| [`source-rights-decision-closure.v1.json`](source-rights-decision-closure.v1.json) | Workstream A: `GATE-RIGHTS-IZTRO-01`, `GATE-RIGHTS-WIKISOURCE-02`, `GATE-PLATE-NAJ-03` decision-ready drafts, 8-edition lineage matrix, `30`-cell WS checklist, `37`-cell / `22`-loci NAJ human paleographer worksheet, 5-gate historical authentication checklist | `3c49bb062789d67cd80f90ce8a46053a6f3f725a04ea4e42b37097cea052980a` |
| [`supporting-release-blockers-closure.v1.json`](supporting-release-blockers-closure.v1.json) | Workstream B: PR `#920` vs PR `#917` cross-check (`4` surgical pure-J2 patches + `1` Batch K1 `"bán"` patch), `Batch K1` (`57->61`), `HW-02/06` (`61->63`), `P3` (`76` cells + `Q1-C2-ALL-6` impossibility), `GATE-P2-HAO-IDENTITY-05` (`20` Hao cells), `GATE-EDITION-VARIANT-04` (`10` cells), `GATE-BRANCH-LOCUS-LAVONG-06`, and `S0->S6` readiness ledger | `6124b8faa64537c5e7dc9d1dc44d3f6d7b2150c1df52a4a66eed38b73b04211c` |
| [`SOURCE_RIGHTS_DECISION_CLOSURE.md`](SOURCE_RIGHTS_DECISION_CLOSURE.md) | Human-readable Owner, Legal, and Paleographer decision closure brief (Workstream A) | Pins `3c49bb062789...` |
| [`SUPPORTING_BLOCKERS_AND_ANTI1_HANDOFF.md`](SUPPORTING_BLOCKERS_AND_ANTI1_HANDOFF.md) | Human-readable Supporting blocker closure & Anti 1 surgical handoff brief (Workstream B) | Pins `6124b8faa645...` |
| [`verify.mjs`](verify.mjs) | Deterministic `--check` verifier for LF endings, links, path hygiene, `packageSha256`, pinned SHA-256s, PR `#920` patch parity, `33+208=241` cell parity, and live chart witnesses | Deterministic check |
| [`supportingWave15RightsAndBlockers.test.mjs`](../../../../backend/test/supportingWave15RightsAndBlockers.test.mjs) | Focused `node --test` regression suite | Focused test |

---

## 2. Verification Commands

```bash
node docs/engineering/release-preparation/supporting-wave15-rights-and-blockers/verify.mjs --check
node --test backend/test/supportingWave15RightsAndBlockers.test.mjs
```
