# Wave 18 Workstream E2 — Supporting-Star Expansion (`241 -> 290 / 948`)

> [!IMPORTANT]
> **GOVERNANCE STATUS: `INERT_CANDIDATE_EXPANSION_WITHHELD` (Fail-Closed)**
> - Canonical manifest: [`supporting-wave18-wave3-expansion.v1.json`](supporting-wave18-wave3-expansion.v1.json)
> - Canonical `packageSha256`: `7ee5ea41b9b68b2c6649b4f0340af5e39822d9cd15e785ef4966d712ff3725c9`
> - Governance locks: `publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `ownerAuthorized: false`, `releaseAuthorized: false`, `isPermissionToPublish: false`, `claimedReleasedDelta: 0`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.
> - **Zero publication or authorization claim:** This package converts 49 classical non-Tân-Biên Wave 3 `SOURCE_RESEARCHED` cells into structured, witness-verified `INERT` candidate records compatible with [`evidenceReadinessContract.mjs`](../supporting-wave16-evidence-contracts/evidenceReadinessContract.mjs). It does not release any V3 reading, adopt any domain ruling, authenticate any source, or clear any legal rights.

---

## 1. Accounting Summary (`241 -> 290 / 948`)

| Metric | Count | Notes |
| :--- | :---: | :--- |
| Total supporting-star matrix (`79 stars × 12 palaces`) | `948` | Canonical B3 supporting-star contextual matrix |
| Prior Wave 16 structured evidence ledger | `241` | [`evidence-readiness-contract-and-241-ledger.v1.json`](../supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json) |
| **Wave 18 E2 added `INERT` candidate cells** | **`49`** | **`0` overlap with prior `241` cells** |
| **New structured supporting pipeline total** | **`290`** | **`241 + 49 = 290 / 948` (`30.59%`)** |
| Remaining barred by `OD-SUP-KV-01` | `12` | Khôi/Việt contextual cells excluded under Owner ruling |
| Remaining `NO_SOURCE` | `646` | No repository-captured source or bounded heading locator |
| Partition check (`290 + 12 + 646`) | `948` | Exact partition of the 948-cell matrix |

### Breakdown of the 49 Added Cells

| Wave 3 Status | Count | `evidenceReadinessContract.mjs` Outcome | Basis / Next Gate |
| :--- | :---: | :--- | :--- |
| `W3_SOURCE_READY` | `6` | `NEEDS_DOMAIN_DECISION` (`6`) | Captured T1 clauses + private proposals (`thai_tue:phu_the`, `tue_pha:menh`, `tuong_quan:phu_the`, `phuc_binh:phu_the`, `thien_khoc:tat_ach`, `thien_hu:tat_ach`), gated on chapter context / `OD-SUP-THAN-01` contracts. |
| `W3_SOURCE_LIMITED` | `43` | `INSUFFICIENT_EVIDENCE` (`43`) | `21` individual heading locators + `21` group heading locators in [`census.generated.json`](../../supporting-campaign/palace-source-index/census.generated.json) (body text not yet captured in repo) + `1` token-identity-limited capture (`hoa_cai:menh`, `TAN_TOKEN_IDENTITY_UNRESOLVED`). |
| **Total** | **`49`** | **`6 NEEDS_DOMAIN_DECISION` + `43 INSUFFICIENT_EVIDENCE`** | **All 49 cells verified with `49/49` positive + `49/49` negative live `ENGINE_CAST` chart witnesses (`98` total) via `castLocalChart`.** |

---

## 2. Exact Blockers for Reaching `300+ / 948`

With the structured pipeline now at **`290 / 948`**, **all** repository-captured non-Tân-Biên Wave 3 `SOURCE_READY` and `SOURCE_LIMITED` cells have been converted into structured candidate records. Reaching **`300+ / 948`** requires closing at least **10** additional cells from the remaining **`658`** cells outside the pipeline:

1. **`12` cells — `SOURCE_CAPTURED_BARRED_OD_SUP_KV_01`:**
   - Barred by Owner ruling `OD-SUP-KV-01`. Cannot enter the candidate pipeline unless the Owner explicitly rescinds or scopes `OD-SUP-KV-01`.
2. **`646` cells — `NO_SOURCE`:**
   - Bounded absence in currently committed repository corpora (`J2`, `J3`, `NAJ_W1`, `T1` ch.4–15 census).
   - Advancing past `290` without rescinding `OD-SUP-KV-01` requires **new classical primary source acquisition and verified text capture** (e.g., additional authenticated Quanshu/GuSui/classical treatise palace passages committed under `docs/knowledge/research/` with exact LF SHA-256 pins) before authoring new `INERT` candidates.

---

## 3. Reproducible Build & Verification

```bash
node scripts/build-wave18-supporting-expansion.mjs
node docs/engineering/release-preparation/supporting-wave18-wave3-expansion/verify.mjs --check
node --test backend/test/supportingWave18Expansion.test.mjs
```
