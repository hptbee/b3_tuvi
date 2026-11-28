# Anti 2 Wave 25 — Selective Sources, Paleography & Cross-PR Handoffs (`WS-F` + `WS-G` Complete)

> **Mandatory Governance Lock (`INERT` / `WITHHELD` / `AI_NO_DECISION`, 21 Locks):**
> - `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false`
> - `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false`
> - `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`
> - `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `definiteFutureEventPredictionsAllowed: false` | `scoring: "NONE"` | `netting: false` | `universalPrecedence: null`
> - Zero mutations to `backend/src/**`, `docs/planning/**`, [`TEST_FIXTURES.md`](../../TEST_FIXTURES.md), `v3-release.v1.json`, prior Wave 19–24 files, or `.b3/**`.

---

## 1. Deliverables & Canonical Digest (`6` Owned Files)

| Artifact | Scope | State / Digest |
| :--- | :--- | :--- |
| [`wave25-sources-and-handoffs.v1.json`](wave25-sources-and-handoffs.v1.json) | Complete Wave 25 `workstreamFSelectiveSources` (`F01–F08`) + `workstreamGHandoffsReconciliation` (`G01–G06`) + `23` pinned upstream anchors atop `ad32ee8f` | `packageSha256 = 972213195e623198631ead841c00944dd03e1190fbbe1e76541086e9a0bbba05` (`1,855` lines `< 4,500`) |
| [`SELECTIVE_SOURCES_AND_PALEO_F01_F08.md`](SELECTIVE_SOURCES_AND_PALEO_F01_F08.md) | Detailed Workstream F (`F01–F08`) audit report: `2026-11-28` lawful API receipts, *Juan 4* ff. `1–3`, `6` prioritized paleographic packets, Wikisource drift, Trung Châu/Bắc Phái, and `335/334` selective closure | Pins `972213195e62...` |
| [`WAVE25_HANDOFF_AND_REGISTRY_G01_G06.md`](WAVE25_HANDOFF_AND_REGISTRY_G01_G06.md) | Detailed Workstream G (`G01–G06`) report: PR `#1011/#1012/#1014` + PR 4 registry, 5-item Anti 1 & Anti 3 handoffs, [`TEST_FIXTURES.md`](../../TEST_FIXTURES.md) registration handoff, `335/334` final accounting & 7-layer guard | Pins `972213195e62...` |
| [`README.md`](README.md) | Package index, combined WS-F + WS-G summary, and verification commands | Pins `972213195e62...` |
| [`verify.mjs`](verify.mjs) | Deterministic `--check` verifier (`--strict-pr-scope` opt-in) for LF endings, path hygiene, markdown links, `< 4,500L` JSON guard, `packageSha256`, `12` `proofReceiptSha256` digests, `23` pinned anchors, `21` locks, and `F01–F08` + `G01–G06` invariants | Deterministic check |
| [`anti2Wave25SourcesAndHandoffs.test.mjs`](../../../../backend/test/anti2Wave25SourcesAndHandoffs.test.mjs) | Standalone `node --test` regression suite (`{ strictPrScope: false }` + porcelain-z/git-scope negative & positive guards) | Focused test |

---

## 2. Combined Workstream F (`F01–F08`) & Workstream G (`G01–G06`) Summary

- **Workstream F (`F01–F08`):** Consumes [`wave24-archives-and-reconciliation.v1.json`](../archives-wave24-editions-and-reconciliation/wave24-archives-and-reconciliation.v1.json) (`#1002`: `13` independent / `8` derivative / `14` `ACCESS_BLOCKED`) without rescanning `54` plates or rerunning `#993`'s `34 + 400` scan; records live `2026-11-28` receipts (`0/14` unlocked, *Juan 4* ff. `1–3` `ACCESS_BLOCKED_UNRECOVERED`), packages `10` `PALEO-W23` + `13` `#993` into `6` prioritized packets (`PALEO-PKT-01..06`, `expertVerified: false`), compares Wikisource `revid=7913704` vs `revid=13706661` (`line 284`), verifies `ia:ziweidoushujiang0003lubi` (`OL27892678M`) + `ia:xingfajituiduans0000wang` (`OL28203807M`) and `19` unresolved Bắc Phái slots (`21/40` attested), and reopens `0/34` + `0/400` (`335/334`, `claimedReleasedDelta: 0`).
- **Workstream G (`G01–G06`):** Reconciles merged Wave 25 Anti 2 PRs `#1011` (`2fc7f884`), `#1012` (`c60f2333`), `#1014` (`ad32ee8f`) and PR 4 atop `ad32ee8f` (`0` file overlap, all `4` JSONs `< 4,500`L), emits 5-item Anti 1 and Anti 3 handoffs (including open `combo_22` D-3 bypass & `combo_01` breaker omission, verified `combo_46` fix, `#1011` `B10` operators, `W25-D-01..04`, `W25-GC-01..10`), supplies recommended [`TEST_FIXTURES.md`](../../TEST_FIXTURES.md) classification lines for all `4` Wave 25 Anti 2 suites, and enforces `RESEARCHED != AUTHORED != REGISTERED != REVIEWED != RELEASED != RUNTIME_AUTHORIZED != SERVED != DEPLOYED` (`runtime_served: NOT_VERIFIED`, `deployed: NOT_VERIFIED`, `claimedReleasedDelta: 0`).

---

## 3. Verification Commands

```bash
node docs/engineering/release-preparation/archives-wave25-sources-and-handoffs/verify.mjs --check --strict-pr-scope
node --test backend/test/anti2Wave25SourcesAndHandoffs.test.mjs
node scripts/check-doc-links.mjs
```
