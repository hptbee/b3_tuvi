# Anti 2 Wave 24 — Editions, Lineage, Paleography & Final Cross-PR Reconciliation (`WS-E` + `WS-F`)

> **Mandatory Governance Lock (`INERT` / `WITHHELD` / `AI_NO_DECISION`):**
> - `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false`
> - `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false`
> - `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`
> - `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `definiteFutureEventPredictionsAllowed: false` | `scoring: "NONE"` | `netting: false`
> - Zero mutations to `backend/src/**`, `docs/planning/**`, prior Wave 19–23 artifacts, or `.b3/**`.

---

## 1. Deliverables & Canonical Digest

| Artifact | Scope | State / Digest |
| :--- | :--- | :--- |
| [`wave24-archives-and-reconciliation.v1.json`](wave24-archives-and-reconciliation.v1.json) | Complete Wave 24 `workstreamE` (`E01–E10`: `21`-entry edition triage, live `2026-11-27` API probes, `10` `PALEO-W23` + `13` `#993` paleography, Trung Châu `Lục/Vương` + Bắc Phái 3-category lineage, selective gate extensions & `0`-reopen closure) + `workstreamFReconciliation` (`F01–F06`: peer PRs `#998/#997/#999/#1001` + PR 5 reconciliation) | `packageSha256 = 08e45950d425c7720d6466f3db840ff9da2ed8c2ca3ad23033c372e3cc84d429` |
| [`EDITION_LINEAGE_AND_PALEOGRAPHY_AUDIT.md`](EDITION_LINEAGE_AND_PALEOGRAPHY_AUDIT.md) | Detailed Workstream E (`E01–E10`) audit report | Pins `08e45950d425...` |
| [`WAVE24_FINAL_RECONCILIATION.md`](WAVE24_FINAL_RECONCILIATION.md) | Detailed Workstream F (`F01–F06`) cross-PR reconciliation, `948`/`168` accounting & Anti 1/Anti 3 handoffs | Pins `08e45950d425...` |
| [`README.md`](README.md) | Package index, combined WS-E + WS-F summary, and 5-point Anti 1 & Anti 3 handoff | Pins `08e45950d425...` |
| [`verify.mjs`](verify.mjs) | Deterministic `--check` verifier for LF endings, path hygiene, markdown links, `packageSha256`, `14` `proofReceiptSha256` digests, `17` pinned upstream anchors, live `28f083d3` parity, `-z` NUL-delimited Git scope audit, and `E01–E10` + `F01–F06` invariants | Deterministic check |
| [`anti2Wave24ArchivesAndReconciliation.test.mjs`](../../../../backend/test/anti2Wave24ArchivesAndReconciliation.test.mjs) | Focused `node --test` regression suite + [`TEST_FIXTURES.md`](../../TEST_FIXTURES.md) classification for all `5` Wave 24 test suites | Focused test |

---

## 2. Summary of Workstreams E (`E01–E10`) & F (`F01–F06`)

- **Workstream E (`E01–E10`):** Triages `#988`'s `13` independent + `8` derivative witnesses (`21/21` `CATALOG_DISCOVERED`, `0` derivative double-counting), records live `2026-11-27` read-only API results (Wikisource `卷四`/`全集`/`捷覽` missing, `卷一` at `revid=13706661`, `ia:ziweidoushujiang0003lubi` proving `ISBN 9787309094718` is Lục Bân Triệu w/ Vương Đình Chi *Bổ Chú*, `7/7` OpenLibrary cards, honest `ACCESS_BLOCKED` on Harvard/LoC/HathiTrust/ctext/NLK/Zinbun/Google Books, missing *Juan 4* ff. `1–3` unrecovered), consolidates `10` `PALEO-W23` + `13` `#993` variants under `aiVisualReading !== humanPaleographerAuthentication` (`expertVerified: false`), grounds Trung Châu (`#979`/`#989`) and Bắc Phái 3-category lineage (`21/40 attested, 19/40 UNRESOLVED_OR_GATED`), and reopens `0/34` locator-only + `0/400` `NO_SOURCE` cells.
- **Workstream F (`F01–F06`):** Reconciles all four open Wave 24 peer PRs atop `28f083d3` (`#998` WS-A `75`-unit trine baseline, `#997` WS-B supporting quality & `184`-gated/`301`-unreleased audit, `#999` WS-C `33` Tier-1 atomic units + `decisionCatalog16` set-overlap + `13` missing Major + `M3:menh:that_sat:19`, `#1001` WS-D advanced validation catching critical **`combo_46`** `257 > 256` & **`combo_22`** D-3 bypass) alongside PR 5 (`WS-E/F`) and classifies all `5` Wave 24 test suites in [`TEST_FIXTURES.md`](../../TEST_FIXTURES.md).

---

## 3. Five-Point Anti 1 & Anti 3 Handoff

1. **Handoff Point 1 — Anti 3 Critical Defects (`#1001`):** Fix `combo_46` (`evaluateExt.js:909` `guardSafePlainData` `257 > 256` `TREE_LIMIT_OR_SHAPE`) and `combo_22` D-3 bypass (`evaluateRelativeOffsetBranchLeaf` missing `d3TuHoaActive` on `1975-03-14 h=22`), while preserving D03 `UNRESOLVED_D5`, D04 `21/40` attested / `19/40` `UNRESOLVED_OR_GATED`, D05 `WPQ-01..08`, D06–D08 `scoring: "NONE"` / `netting: false`, and D09 golden parity (`106 + 15`).
2. **Handoff Point 2 — Anti 1 Governed `REVISIONS` & Quality Gates (`#998`, `#997`, `#991`):** Rebase `#968`, route `#991`'s `16` `REVISIONS-33` + `#998`'s `75` committed-baseline units (`5 × 15`-unit `COHORT_A1..A5`, `0` overlap w/ `#991`, `REVISIONS-32` kept for `M3:menh:that_sat:19`) through `b3-release-policy/3` `gemini-4-carbon-high` editorial review, and block `#997`'s `15/25` defective drafts, `1` invalid + `15` weak witnesses, and `0/6` W18 promotions.
3. **Handoff Point 3 — Owner Decisions & `948`/`168` Accounting (`#999`, `#997`):** Preserve `335` historical / `334` active eligible (`0` reintroduction of `339`), enforce `decisionCatalog16` set-overlap (`OD-SUP-TIER1-01`/`Scope-003`/`SUPBR/SUPSET/SUPGRP` = `24` distinct cells, NOT `72`, `full334Assured: false`), and hold `c03EditorialSubmissionIndex` (`33` Tier-1 atomic units, `approvedCount: 0`) pending Owner adoption.
4. **Handoff Point 4 — Paleography, Archival Lacunae & Rights Gates (`E01–E10`):** Keep `PALEO-W23-01..10`, `GATE-PLATE-NAJ-03`, `GATE-RIGHTS-WIKISOURCE-02` (`revid=13706661` drift), `GATE-RIGHTS-IZTRO-01`, `GATE-HIST-AUTH-04`, `TRUNG_CHAU_AND_BAC_PHAI_CLASS_D_RIGHTS`, `OD-SRC-TB-01`, and `OD-SUP-KV-01` strictly `UNRESOLVED` / `expertVerified: false`; never substitute `ia:20260506_20260506_1217` or claim `NAJ 子060-0001` covers *Juan 4* ff. `1–3`.
5. **Handoff Point 5 — Strict Non-Mutation & Post-Merge Sync:** Zero mutations to `backend/src/**`, `docs/planning/**`, Wave 19–23 files, or `.b3/**` (`claimedReleasedDelta: 0`). Anti 1 updates `CURRENT_STATUS.md`, `MASTER_ROADMAP.md`, and `successor.v1.json` only after `#997–#1001` and PR 5 merge.

---

## 4. Verification Commands

```bash
node docs/engineering/release-preparation/archives-wave24-editions-and-reconciliation/verify.mjs --check
node --test backend/test/anti2Wave24ArchivesAndReconciliation.test.mjs
node backend/test/fixtureClasses.test.mjs
node scripts/check-doc-links.mjs
```
