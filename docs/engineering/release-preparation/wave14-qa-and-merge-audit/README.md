# Wave 14 Workstream D — `#909`–`#914` Merge-Sequence Audit, Live Coverage Recomputation & QA Evidence

> **Governance Lock (Audit-Only / Zero New Releases):** This package ([`wave14-merge-and-coverage-audit.v1.json`](wave14-merge-and-coverage-audit.v1.json), `packageSha256 = f840e7141c92deeba97ec163193b556f7ac2a36e00f16d3f7e90118d51d39881`) audits `origin/main` `289fc22daa91216d1d4fe85d7d51682536742451` (`bce34b37..289fc22d`). It adopts **0** domain contracts, authenticates **0** classical sources, clears **0** rights, and publishes **0** new V3 interpretations.

## 1. Forensic Merge-Sequence Audit (`bce34b37..289fc22d`, PRs `#909`–`#914`)

| PR | Merge SHA | Branch Topology | Main 1st-Parent | Files | Role |
| :--- | :--- | :--- | :---: | ---: | :--- |
| #909 | `c03c1496` | `hptbee/anti1/wave13-tier1-carbon-decision-review` -> `main` | Yes | `7` | Anti 1 Wave 13 Carbon-led OD-SUP-TIER1-01 Option B decision review & readiness proof |
| #910 | `c7233e6c` | `hptbee/anti2/wave13-source-expansion` -> `main` | Yes | `8` | Anti 2 Wave 13 supporting-star 25-cell classical source expansion, W1/Qing collation & rights triage |
| #911 | `8cbf9aa1` | `hptbee/anti2/wave13-candidates-r2ab` -> `anti2/wave13-source-expansion` | Stacked | `6` | Anti 2 Wave 13 batches R2A (7) & R2B (5) = 12 net-new INERT cells merged into source-expansion branch |
| #912 | `a0d4ddf9` | `hptbee/anti2/wave13-candidates-r2cd` -> `anti2/wave13-candidates-r2ab` | Stacked | `7` | Anti 2 Wave 13 batches R2C (6) & R2D (7) = 13 net-new INERT Dai Hao / Tieu Hao cells merged into r2ab branch |
| #913 | `d6846d95` | `hptbee/anti2/wave13-candidates-r2ab` -> `anti2/wave13-source-expansion` | Stacked | `7` | Stacked rollup of #912 (R2C/R2D) from r2ab into source-expansion branch atop #911 (R2A/R2B) |
| #914 | `289fc22d` | `hptbee/anti2/wave13-source-expansion` -> `main` | Yes | `10` | Rollup of stacked Wave 13 candidate batches R2A–R2D (#911–#913, 25 net-new INERT cells) onto main |

- **Main first-parent chain:** `bce34b37 -> c03c1496 -> c7233e6c -> 289fc22d`.
- **Stacked branch rollup verified:** `#911` (`8cbf9aa1`) merged `R2A/R2B` into `anti2/wave13-source-expansion`; `#912` (`a0d4ddf9`) merged `R2C/R2D` into `anti2/wave13-candidates-r2ab`; `#913` (`d6846d95`) merged `#912` into `#911` on `anti2/wave13-source-expansion`; `#914` (`289fc22d`) rolled the combined `25`-cell Wave 13 candidate set onto `main`.
- **`#909` preservation proof:** `git diff c03c1496..289fc22d` across all **7** files of `#909` is empty (**`0` clobbered or lost bytes**, all 7 Git blob SHA-1s identical at `289fc22d`).
- **File & runtime integrity:** **25** distinct net changed files across `bce34b37..289fc22d` (`7` from `#909` + `8` from `#910` + `10` from `#914`), **`0`** overlapping/conflicting files, and **`0`** edits under protected paths (`backend/src/`, `frontend/`, `deploy/`, `docs/knowledge/releases/`, `docs/planning/adoption/v2/`).
- **`v3-release.v1.json` SHA-256 preservation:** Identical LF SHA-256 `ffb83a08f4e4ca2b9db0a52c1266c396d0444137a5ce2ac8276f2763b3485421` across `bce34b37`, `c03c1496`, `c7233e6c`, `289fc22d`, and working tree.

## 2. Live Recomputed Coverage & Candidate Pipeline on `289fc22d`

- **General Major Stars:** **14/14 RELEASED (100%)** (`0` WITHHELD).
- **General Supporting Stars:** **79/79 RELEASED (100%)** (`0` WITHHELD in artifact).
- **V3 Contextual Release Artifact:** **237/248 RELEASED (95.56%)**, **11 WITHHELD** (**0** net-new releases since `bce34b37`):
  - **Chính Tinh:** **203** released units across **155/168** cells (92.26%), **14/14** Mệnh stars, **10** withheld units.
  - **Phụ Tinh:** **34** released units across **33/948** cells (3.48%), **1** withheld unit (`P2:loc_ton:dien_trach:1`).
- **Runtime Authority & Witnessed Serving:**
  - `V3_DOMAIN_AUTHORITY_BASE = 57eee2073cd44fc8c19cfb8aad15f92f2804af3f`, `V3_DOMAIN_AUTHORITY_V2_BASE = 048371b397227c5c585fb26be3c106e1a71eddd7` (`20` active decisions; supporting active keys: `SUP-EX1`, `SUP-ZONE`, `SUP-SOLO`; `6` supporting keys strictly `INERT`).
  - **237/237** released V3 units runtime-authorized (`V3_COMMITTED_UNSERVED = []`).
  - Witnessed real-chart serving on `289fc22d`: **234** served + **3** contract-held `not_evaluable` (`M3:menh:that_sat:02` `CONTESTED`, `M3:menh:thai_duong:02a` `UNRESOLVED`, `P2:vu_khuc:tat_ach:1` `OVERLAY_PENDING_QBR01A`), **0/11** `WITHHELD` served, and **34** supporting units served across **33** distinct cells.
- **Supporting-Star Candidate Pipeline Denominator (`241/948`):**
  - Exact disjoint union: **178** baseline (`33` released + `105` Anti-2 prepared + `40` Anti-3 `Q1–Q4`) + **38** Wave 12 (`#908`, `R1A:10 + R1B:10 + R1C:18`) + **25** Wave 13 (`#911/#912/#914`, `R2A:7 + R2B:5 + R2C:6 + R2D:7`) = **241/948** distinct cells (**33** RELEASED + **208** INERT/WITHHELD).
  - Disjointness verified across all **36** pairs of the 9 disjoint buckets (`baseline178`, `R1A..R1C`, `R2A..R2D`, `barred43`): **`0` overlaps**.
  - Partition completeness: `241 pipeline + 43 barred/quarantined/unreachable + 664 remaining unauthored eligible = 948`.
- **Wave 13 `OD-SUP-TIER1-01` Governance State:** `AWAITING_OWNER_DECISION` (`ownerAuthorized: false`, Carbon High advisory verdict: `ADOPT_AS_PROPOSED`).

| Batch | Wave | PR | Cells | Governance Lock | `packageSha256` (12) |
| :--- | :--- | :--- | ---: | :--- | :--- |
| `R1A` | `wave12` | #908 | `10` | `WITHHELD` / `registeredInV3Release: false` | `72b63071a456` |
| `R1B` | `wave12` | #908 | `10` | `WITHHELD` / `registeredInV3Release: false` | `8954b5ff9236` |
| `R1C` | `wave12` | #908 | `18` | `WITHHELD` / `registeredInV3Release: false` | `a05be0fc975a` |
| `R2A` | `wave13` | #911 | `7` | `WITHHELD` / `registeredInV3Release: false` | `a5591f837bc3` |
| `R2B` | `wave13` | #911 | `5` | `WITHHELD` / `registeredInV3Release: false` | `8ed7468275d4` |
| `R2C` | `wave13` | #912 | `6` | `WITHHELD` / `registeredInV3Release: false` | `c034dece30d4` |
| `R2D` | `wave13` | #912 | `7` | `WITHHELD` / `registeredInV3Release: false` | `688db3caf471` |

## 3. Executed QA Evidence on `origin/main` `289fc22d`

| Check ID | Result | Counts | Summary |
| :--- | :--- | :--- | :--- |
| `build-v3-release-check` | `PASS` (exit `0`) | `1` pass / `0` fail / `0` skip | v3-release.v1.json deterministic check PASS (237 RELEASED, 11 WITHHELD, 248 registered; LF SHA-256 ffb83a08f4e4ca2b9db0a52c1266c396d0444137a5ce2ac8276f2763b3485421) |
| `build-star-release-check` | `PASS` (exit `0`) | `2` pass / `0` fail / `0` skip | star-release.v2.json (14 released, 0 withheld) & supporting-star-release.v1.json (79 released, 0 withheld) up to date |
| `supporting150-acceptance-and-privacy` | `PASS` (exit `0`) | `46` pass / `0` fail / `0` skip | 46/46 PASS: 34 released supporting units served across 33 distinct cells on real HTTP routes; 40 unregistered Q1-Q4 host-positive requests returned 0 prose; API & log privacy matrices clean |
| `v3-release-integrity-and-serving` | `PASS` (exit `0`) | `8` pass / `0` fail / `0` skip | 8/8 PASS: full 237/237 released V3 units verified on real ENGINE_CAST charts (234 served + exact 3 contract-held not_evaluable; 0/11 WITHHELD served) & backend/frontend publicTextGuard parity across 14/14 main + 79/79 supporting stars |
| `domain-authority-v2-and-wiring` | `PASS` (exit `0`) | `28` pass / `0` fail / `0` skip | 28/28 PASS: AUTHORITY_V2 fail-closed invariants, genesis/scope pinning, and production V3_DOMAIN_AUTHORITY_V2_BASE=048371b397227c5c585fb26be3c106e1a71eddd7 combined capability verified |
| `wave12-and-wave13-supporting-suites` | `PASS` (exit `0`) | `18` pass / `0` fail / `0` skip | 18/18 PASS across 5 test files: Wave 12 Tier-1 28-cell remediation & 38 R1A-R1C candidates + Wave 13 Carbon OD-SUP-TIER1-01 review, 25 source discoveries, & 25 R2A-R2D candidates (103 expansion cells combined preflight, 0 errors) |
| `check-doc-links` | `PASS` (exit `0`) | `1810` pass / `0` fail / `0` skip | Documentation link check PASSED (1810 markdown files scanned on 289fc22d; re-verified after Wave 14 Workstream D doc reconciliation) |

### Explicit Non-Run Scope
- **Docker / Deployment:** **`NOT_RUN — Docker DEFERRED`** (Owner directive 2026-11-02; `deploy/backend.Dockerfile` remains untouched).
- **Full-Repo Suites / Frontend / E2E / Hosted CI:** **`NOT_RUN`** — full `runTests.mjs all`, frontend Vitest, browser E2E, unrelated numerology suites, and hosted CI were not executed and are **not** claimed PASS.

## 4. Deterministic Verification

```bash
node docs/engineering/release-preparation/wave14-qa-and-merge-audit/build-and-verify.mjs --check
node --test backend/test/wave14MergeAuditAndDocs.test.mjs
node scripts/check-doc-links.mjs
```
