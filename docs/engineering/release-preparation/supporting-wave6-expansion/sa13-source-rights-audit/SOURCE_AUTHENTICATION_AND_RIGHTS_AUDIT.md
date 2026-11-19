# Supporting-Star Source Authentication and Rights Audit & Decision Queue (`SA-13`)

> **Status:** `INERT_SOURCE_AUTHENTICATION_AND_RIGHTS_AUDIT_VERIFIED` (`schema: "b3.wave6-sa13-source-rights-queue/1"`, `policy: "b3-release-policy/3"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`).
> **State Boundary:** `RESEARCHED != AUTHORED != REGISTERED != REVIEWED != RELEASED != RUNTIME_AUTHORIZED != SERVED != DEPLOYED`. Nothing in this audit fabricates human reviewer identity, clears third-party copyright, authenticates a historical edition, adopts a domain contract, or registers a public V3 reading.

---

## 1. Executive Summary & Authoritative Policy Inputs

This dossier records the **Wave 6 `SA-13` Source Authentication and Rights Audit** across all **7 supporting-star source families**, all **14 prepared release-preparation batches (`batch-a`..`batch-n`, `105` cohorts across `100` distinct cells)**, the **12 remaining unprepared `SOURCE_READY` cells**, the **359 `BLOCKED_WITH_EVIDENCE` cells**, and the **79 canonical general supporting-star identities (`80` canonical audit records)**:

- **Machine-Readable Decision Queue:** [source-rights-decision-queue.v1.json](./source-rights-decision-queue.v1.json) (`schema: "b3.wave6-sa13-source-rights-queue/1"`)
- **Automated Verification Suite:** [supportingWave6Sa13SourceRights.test.mjs](../../../../../backend/test/supportingWave6Sa13SourceRights.test.mjs)
- **Authoritative Governance & Rights Inputs:**
  - [RELEASE_GOVERNANCE_V2.md](../../../../tuvi/RELEASE_GOVERNANCE_V2.md) (`b3-release-policy/3`, `OD-REL-01..04`, `OD-P2-01..04`, `OD-REV-CARBON-01`, `OD-REV-DEFAULT-AGY-01`)
  - [INTERPRETATION_EDITORIAL_POLICY.md](../../../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) (`OD-INTERP-01`, `OD-INTERP-02`, `OD-UX-01`, Rule D & Rule G)
  - [OD-SRC-TB-01.decision.md](../../../../planning/adoption/OD-SRC-TB-01.decision.md) (Tân Biên evidence text: locator and hash only; no new Tân Biên text committed after 2026-11-14)
  - [OD-REV-CLAIMS-01.decision.md](../../../../planning/adoption/OD-REV-CLAIMS-01.decision.md) (add-only supporting claims disclosure: `addDisputedReadings`, `markThemesDisputed`, `markCohostUnresolved`; no new citations or rights/authentication clearance)
  - [source-context-manifest.json](../../supporting-release-audit/source-context-manifest.json) (`b3.supporting-private-context-reproduction/2`) and [supporting-release-audit/README.md](../../supporting-release-audit/README.md) ([matrix.generated.json](../../supporting-release-audit/matrix.generated.json))
  - [RIGHTS_MATRIX.json](../../../../knowledge/research/citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json) (`citation-readiness-v1/rights-readiness`, `releaseAuthorized: "NO"`)
  - [supporting-wave5-batches/README.md](../../supporting-wave5-batches/README.md), [QUEUE_AND_OVERLAP_AUDIT.md](../../supporting-wave5-batches/QUEUE_AND_OVERLAP_AUDIT.md), and [dependency-queue.v1.json](../../supporting-wave5-batches/dependency-queue.v1.json)
  - [SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md), [than-and-w1-leads-audit.v1.json](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/than-and-w1-leads-audit.v1.json), and [naj-w1-wave3-supporting-audit.json](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/naj-w1-wave3-supporting-audit.json)

### Core Non-Fabrication Invariant (`OD-REL-03` & `OD-REL-04`)
Per [RELEASE_GOVERNANCE_V2.md](../../../../tuvi/RELEASE_GOVERNANCE_V2.md) §1 and §4:
1. **`sourceAuthentication: "UNRESOLVED"`** across 100% of records and cohorts. AI agents may never set `AUTHENTICATED`. When `UNRESOLVED`, every released public entry carries `provenance.sourceAuthentication: "unverified"` and the mandatory Vietnamese disclosure sentence.
2. **`rights: "UNRESOLVED"`** across 100% of records and cohorts. AI agents may never decide copyright clearance or set `CLEARED` / `NOT_REQUIRED`.

---

## 2. Canonical 7-Family Source Authentication & Rights Classification Matrix

Every supporting-star source family in the repository is classified using the canonical schema vocabulary (`verified`, `disputed`, `incomplete`, `restricted`, `unresolved`) while strictly preserving `sourceAuthentication: "UNRESOLVED"` and `rights: "UNRESOLVED"`:

| # | Source Family ID | Primary Committed File / Manifest | Schema Classification (Primary / Secondary) | Prepared Cohorts (`105`) | Unprepared / Other Scope | Policy & Registration Status | `sourceAuthentication` / `rights` |
| :---: | --- | --- | :---: | :---: | --- | --- | :---: |
| **1** | `J2` | [derived-juan2.txt](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) (`b824c61e...`) | `verified` (`disputed`, `unresolved`) | **`98 / 105`** (`92` in Batches A–M + `6` in Batch N) | `1` temporal `MDC-D7/1` cell (`dau_quan:quan_loc` `J2:764`) | **Policy-eligible for canonical V3 registration** under `OD-INTERP-01` & `RELEASE_GOVERNANCE_V2` once required `MDC-SUP*` contracts (and `SUP-EXT-BLOCKERS` for unresolved leaves) are adopted; **zero new source/rights/locator gate**. | `UNRESOLVED` / `UNRESOLVED` |
| **2** | `TOAN_THU_WIKISOURCE_J1` | [qing-ku-xu.txt](../../../../knowledge/research/supporting-stars-c2/evidence/qing-ku-xu.txt) & [LICENSE_AND_ATTRIBUTION.md](../../../../knowledge/research/source-reproducibility-v3/qing-excerpts/LICENSE_AND_ATTRIBUTION.md) | `verified` (`unresolved`) | **`4 / 105`** (Batch K: `thien_khoc`/`thien_hu` at `menh` & `phu_mau`) | `WS-CONTRIB` CC BY-SA 4.0 / GFDL attribution tracked | **Policy-eligible under current project policy** once `MDC-SUPGRP/1` is adopted; **zero new source/rights/locator gate**. | `UNRESOLVED` / `UNRESOLVED` |
| **3** | `J3` | [derived-juan3.txt](../../../../knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt) (`J3:518`) | `incomplete` (`verified`, `unresolved`) | **`1 / 105`** (`P2:thien_ma:phu_the:1` in Batch E) | Cross-references `J2:516` (`加殺不美`) | **Blocked** on `J3_LOCATOR_SUPPORT` + `SUPCTX_ESSAY_J3_SCOPE_NOTE` registration support in the V3 supporting compiler. | `UNRESOLVED` / `UNRESOLVED` |
| **4** | `NAJ_W1` (`W1_NAJ`) | [w1_juan4_restorations_wave13.txt](../../../../knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt) (NAJ `子060-0001`) | `incomplete` (`disputed`, `unresolved`) | **`2 / 105`** (`P2:thien_ma:phu_the:2` in Batch E; `P2:van_khuc:phuc_duc:1` in Batch K) | `16` `NAJ W1` plates + `13` `OD-SUP-W1-LEADS-01` leads | **Blocked** on human folio plate verification (`W1_PRIMARY_PLATE_NOT_HUMAN_VERIFIED` / `W1_V2_F0025_PRIMARY_RESTORATION`, `W1_SCOPE_OUTSIDE_J2_553_847`, `W1_BRIGHTNESS_TABLE_CROSS_CHECK`). | `UNRESOLVED` / `UNRESOLVED` |
| **5** | `TOAN_THU_ZHU_XING_WEN_DA` | [qing-hinh.txt](../../supporting-five-foundation/evidence/qing-hinh.txt) & [qing-dieu.txt](../../supporting-five-foundation/evidence/qing-dieu.txt) (*Toàn Thư* Q1 `諸星問答`) | `incomplete` (`disputed`, `unresolved`) | **`0 / 105`** | **`2` remaining `SOURCE_READY` cells** (`thien_hinh:menh`, `thien_dieu:menh`) | **Blocked** on `OD-SUP-THAN-01#Q1b` (`守命身` / `守身命` scope ruling) + `SUPPORTING_TOAN_THU_QA_SOURCE_FAMILY` + `THIEN_HINH_MIAO_REVERSAL_UNRESOLVED`. | `UNRESOLVED` / `UNRESOLVED` |
| **6** | `TAN_BIEN_1973` | [source-context-manifest.json](../../supporting-release-audit/source-context-manifest.json) (PDF `941b1045...b4458`, 277 pp.) | `restricted` (`incomplete`, `unresolved`) | **`0 / 105`** | **`359` `BLOCKED_WITH_EVIDENCE`** + **`9` remaining `SOURCE_READY`** (`Q1a` = 4, `Q2` = 5) + **`6` general records** (`REPRODUCIBLE_WITH_AUTHORIZED_SOURCE`) + `2` `notReproducible` | **Strictly governed by [OD-SRC-TB-01](../../../../planning/adoption/OD-SRC-TB-01.decision.md)**: raw PDF excerpts stay uncommitted (`.b3/ai-review/source-context/`); requires local authorized PDF rebuild + rights/scope decisions (`OD-SUP-THAN-01#Q1a/#Q2`) before new contextual registration. | `UNRESOLVED` / `UNRESOLVED` |
| **7** | `CLASS_D_MODERN_COPYRIGHTED` | Quarantined external corpus (listed in [naj-w1-wave3-supporting-audit.json](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/naj-w1-wave3-supporting-audit.json)) | `restricted` (`unresolved`) | **`0 / 105`** | `2016 ISBN 978-988-8317-12-7`, Master Ni `CC BY-NC-SA 4.0`, Nguyễn Mạnh Bảo 1958 (`ic`), commercial portals, `0/75` unverified scrape | **`QUARANTINED_DO_NOT_INGEST`**: permanently excluded from all public and private B3 knowledge packets. | `UNRESOLVED` / `UNRESOLVED` |

---

## 3. Exact `102 / 105` Policy-Eligible vs `3 / 105` Locator/Plate-Gated Prepared Cohorts

Across all **14 batches (`batch-a`..`batch-n`, `105` prepared cohorts)**:

### 3.1 The `102` Policy-Eligible Cohorts (`98` `J2` + `4` `TOAN_THU_WIKISOURCE_J1`)
- **Total Cohorts:** **`102 / 105`** (`98` `J2` [`92` in Batches A–M + `6` in Batch N] + `4` `TOAN_THU_WIKISOURCE_J1` in Batch K).
- **Distinct Cell Accounting (`97` / `98` cells):**
  - Across all 14 batches there are `100` distinct cells (`94` in Batches A–M + `6` in Batch N).
  - Subtracting the `3` locator/plate-gated cohorts (`100 - 3 = 97` single-cohort-equivalent cell delta) leaves **`98` distinct cells** covered by the `102` policy-eligible cohorts (`92` distinct cells in Batches A–M + `6` distinct cells in Batch N; `97` cells with single/paired `J2`/`J1` coverage plus the 3-limb `loc_ton:dien_trach` successor cell).
- **Policy Eligibility Finding:** Every one of these `102` cohorts cites committed, SHA-256-pinned classical Chinese *Toàn Thư* text (`derived-juan2.txt` or `qing-ku-xu.txt`) that is **already policy-eligible for canonical V3 registration without any new source, rights, or locator gate** once its required domain contract subset (`MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1`) — and, for the `53` unresolved-leaf cohorts (`47` in Batches F–J/L/M + `6` in Batch N), its `SUP-EXT-BLOCKERS` semantic ruling — is adopted.
- **Immediate Clean Fast-Lane Subset (`49` Clean Policy-Eligible Cohorts):**
  - `9` in `batch-a-supctx-ready-1` (`J2`, `MDC-SUPCTX/1`)
  - `9` in `batch-b-supctx-ready-2` (`J2`, `MDC-SUPCTX/1`)
  - `8` in `batch-c-supbr-ready` (`J2`, `MDC-SUPBR/1` + `MDC-SUPCTX/1`)
  - `8` in `batch-d-supset-ready-1` (`J2`, `MDC-SUPCTX/1` + `MDC-SUPSET/1`)
  - `6` in `batch-e-supset-and-trio-ready` (`J2`, `MDC-SUPBR/1` + `MDC-SUPCTX/1` + `MDC-SUPSET/1`; excluding `thien_ma:phu_the:1..2`)
  - `6` in `batch-k-supgrp-cohost-ready` (`4` `TOAN_THU_WIKISOURCE_J1` Khốc/Hư + `2` `J2` Xương/Khúc Huynh Đệ; excluding `van_khuc:phuc_duc:1`)
  - `3` in `batch-m-v3-sibling-successors` (`J2`, `P2:loc_ton:dien_trach:2..4` superseding withheld `:1`)

### 3.2 The `3` Locator / Primary-Plate Gated Cohorts (`2` Distinct Cells)
1. **`P2:thien_ma:phu_the:1`** ([batch-e-supset-and-trio-ready/batch.v1.json](../../supporting-wave5-batches/batch-e-supset-and-trio-ready/batch.v1.json), cell `thien_ma:phu_the`, source family `J3`):
   - **Committed Source:** [derived-juan3.txt](../../../../knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt) (`J3:518` `天馬四生妻宮富貴還當封贈` + `J2:516` `加殺不美`).
   - **Registration Gates:** `J3_LOCATOR_SUPPORT` and `SUPCTX_ESSAY_J3_SCOPE_NOTE` (requires V3 supporting compiler locator support for `J3` lines alongside `MDC-SUPCTX/1` + `MDC-SUPSET/1`).
2. **`P2:thien_ma:phu_the:2`** ([batch-e-supset-and-trio-ready/batch.v1.json](../../supporting-wave5-batches/batch-e-supset-and-trio-ready/batch.v1.json), cell `thien_ma:phu_the`, source family `NAJ_W1`):
   - **Committed Source:** [w1_juan4_restorations_wave13.txt](../../../../knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt) (`NAJ 子060-0001` `v2_f0006` col 6 restoration `天馬坐妻宮必主得妻才加吉星同主貴美夫婦`, separating standalone `天馬` from Qing `DJ2:598` `天魁天鉞` column-fusion corruption).
   - **Registration Gates:** `W1_PRIMARY_PLATE_NOT_HUMAN_VERIFIED` and `W1_SCOPE_OUTSIDE_J2_553_847`.
3. **`P2:van_khuc:phuc_duc:1`** ([batch-k-supgrp-cohost-ready/batch.v1.json](../../supporting-wave5-batches/batch-k-supgrp-cohost-ready/batch.v1.json), cell `van_khuc:phuc_duc`, source family `NAJ_W1`):
   - **Committed Source:** [w1_juan4_restorations_wave13.txt](../../../../knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt) (`NAJ 子060-0001` `v2_f0025` R col 2 restoration of the omitted `文曲` Phúc Đức verse).
   - **Registration Gates:** `W1_V2_F0025_PRIMARY_RESTORATION`, `W1_BRIGHTNESS_TABLE_CROSS_CHECK`, and `SUPCTX_W1_RESTORATION_SCOPE`.

### 3.3 Per-Batch Source & Policy-Eligibility Breakdown (`14` Batches, `105` Candidates)

| Batch ID | Batch Manifest | Total Candidates | Distinct Cells | Policy-Eligible (`102`) | Locator/Plate-Gated (`3`) | Source Families |
| --- | --- | :---: | :---: | :---: | :---: | --- |
| `batch-a-supctx-ready-1` | [batch.v1.json](../../supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json) | `9` | `9` | `9` | `0` | `J2` (`9`) |
| `batch-b-supctx-ready-2` | [batch.v1.json](../../supporting-wave5-batches/batch-b-supctx-ready-2/batch.v1.json) | `9` | `9` | `9` | `0` | `J2` (`9`) |
| `batch-c-supbr-ready` | [batch.v1.json](../../supporting-wave5-batches/batch-c-supbr-ready/batch.v1.json) | `8` | `8` | `8` | `0` | `J2` (`8`) |
| `batch-d-supset-ready-1` | [batch.v1.json](../../supporting-wave5-batches/batch-d-supset-ready-1/batch.v1.json) | `8` | `8` | `8` | `0` | `J2` (`8`) |
| `batch-e-supset-and-trio-ready` | [batch.v1.json](../../supporting-wave5-batches/batch-e-supset-and-trio-ready/batch.v1.json) | `8` | `7` | `6` | `2` (`thien_ma:phu_the:1..2`) | `J2` (`6`), `J3` (`1`), `NAJ_W1` (`1`) |
| `batch-f-supctx-ext-gated` | [batch.v1.json](../../supporting-wave5-batches/batch-f-supctx-ext-gated/batch.v1.json) | `10` | `10` | `10` | `0` | `J2` (`10`) |
| `batch-g-supbr-ext-gated` | [batch.v1.json](../../supporting-wave5-batches/batch-g-supbr-ext-gated/batch.v1.json) | `7` | `7` | `7` | `0` | `J2` (`7`) |
| `batch-h-supset-ext-gated-1` | [batch.v1.json](../../supporting-wave5-batches/batch-h-supset-ext-gated-1/batch.v1.json) | `8` | `8` | `8` | `0` | `J2` (`8`) |
| `batch-i-supset-ext-gated-2` | [batch.v1.json](../../supporting-wave5-batches/batch-i-supset-ext-gated-2/batch.v1.json) | `8` | `8` | `8` | `0` | `J2` (`8`) |
| `batch-j-supset-ext-gated-3` | [batch.v1.json](../../supporting-wave5-batches/batch-j-supset-ext-gated-3/batch.v1.json) | `7` | `7` | `7` | `0` | `J2` (`7`) |
| `batch-k-supgrp-cohost-ready` | [batch.v1.json](../../supporting-wave5-batches/batch-k-supgrp-cohost-ready/batch.v1.json) | `7` | `7` | `6` | `1` (`van_khuc:phuc_duc:1`) | `TOAN_THU_WIKISOURCE_J1` (`4`), `J2` (`2`), `NAJ_W1` (`1`) |
| `batch-l-supgrp-blocked-ext` | [batch.v1.json](../../supporting-wave5-batches/batch-l-supgrp-blocked-ext/batch.v1.json) | `6` | `4` | `6` | `0` | `J2` (`6`) |
| `batch-m-v3-sibling-successors` | [batch.v1.json](../../supporting-wave5-batches/batch-m-v3-sibling-successors/batch.v1.json) | `4` | `2` | `4` | `0` | `J2` (`4`) |
| `batch-n-pre553-menh-ext-6` | [batch.v1.json](../../supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json) | `6` | `6` | `6` | `0` | `J2` (`6`) |
| **Total (`14` Batches)** | **Batches A–N** | **`105`** | **`100`** (`97` excl. `3` gated) | **`102`** (`98` `J2` + `4` `J1`) | **`3`** (`1` `J3` + `2` `NAJ_W1`) | **`sourceAuthentication` & `rights`: `UNRESOLVED`** |

---

## 4. General Supporting-Star Release & `OD-SRC-TB-01` Reproducibility Audit (`79` Stars / `80` Records)

Verified directly against [supporting-star-release.v1.json](../../../../../backend/src/knowledge/stars/supporting-star-release.v1.json), [source-context-manifest.json](../../supporting-release-audit/source-context-manifest.json), and [matrix.generated.json](../../supporting-release-audit/matrix.generated.json):

1. **Public General Release Artifact (`79 / 79` Catalog Identities `released`):**
   - All `79` catalog supporting stars are `released` in [supporting-star-release.v1.json](../../../../../backend/src/knowledge/stars/supporting-star-release.v1.json) under `policy: "b3-release-policy/3"`, each carrying `provenance.sourceAuthentication: "unverified"`.
   - Under `OD-UX-01` ([INTERPRETATION_EDITORIAL_POLICY.md](../../../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) §7), general star knowledge is **never** substituted for missing contextual star×palace readings.
2. **80-Record Audit Classification Breakdown (`78` `RELEASED`, `1` `SOURCE_BLOCKED`, `1` `RECORD_BLOCKED`):**
   - **`72` records (`NOT_REQUIRED`):** Complete source lines are committed in the tracked research packet and require no external PDF context rebuild.
   - **`6` records (`REPRODUCIBLE_WITH_AUTHORIZED_SOURCE`, classified `RELEASED`):**
     - `supporting-stars-v1.thien_tai` (Tân Biên §3.56, p. 46, `pdfSection`, `contextSha256: 152933c7...`)
     - `supporting-stars-v1.giai_than` (Tân Biên §3.47, p. 45, `pdfSection`, `contextSha256: 05316a7e...`)
     - `supporting-stars-v1.thai_tue` (Tân Biên §3.58, p. 47, `parsedSection`, `contextSha256: 35594208...`)
     - `supporting-stars-v1.thieu_am` (Tân Biên §3.59 explicit individual OR branch, p. 47, `parsedSection`, `contextSha256: 4dbd406f...`)
     - `supporting-stars-v1.quan_phu_f9` (Tân Biên §3.60, p. 47, `parsedSection`, `contextSha256: ab71978b...`)
     - `supporting-stars-v1.dau_quan` (Tân Biên §3.51, p. 46, `parsedSection`, `contextSha256: f049315b...`)
     - Per [OD-SRC-TB-01.decision.md](../../../../planning/adoption/OD-SRC-TB-01.decision.md), reproducibility never relies on pre-decision committed Tân Biên files, so `CLEAN_CHECKOUT` is absent (`0` records) and every bound row carries `reviewInputBinding: "MANIFEST_CLAIM_VERIFIED_LOCALLY_ONLY"`.
   - **`1` record (`SOURCE_BLOCKED`, `NOT_REPRODUCIBLE`, still `released` in public artifact):**
     - `supporting-stars-v1.pha_toai` (`contextSha256: 337f3c95...`): at its `REVISIONS-11` (`OD-REV-CLAIMS-01`) digest `4b7e65306095...`, the recorded gr3 approvals also consulted an operator-supplied private excerpt of Tân Biên §8.44 not reproduced by [source-context-manifest.json](../../supporting-release-audit/source-context-manifest.json). Re-binding requires a future revision/review on reproducible input alone.
   - **`1` record (`RECORD_BLOCKED`, `NOT_REPRODUCIBLE`, `withheld`):**
     - `supporting-stars-v1.tuong_quan` (`contextSha256: a207164e...`): primary Tân Biên §3.67 record carries Han characters in `publicContent` (`RECORD_MALFORMED`) and its 5th clause hash does not reproduce via `pypdf` p. 48; the catalog star `tuong_quan` is served publicly by the secondary record `supporting-stars-v1.tuong_quan.toan_thu` (`RELEASED`, `NOT_REQUIRED`).

---

## 5. Remaining 12 Unprepared `SOURCE_READY` Cells & Quarantine Guardrails

After Batch N (`6` pre-`J2:553` `Mệnh` cohorts prepared in [batch-n-pre553-menh-ext-6/batch.v1.json](../../supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json)), exactly **`12` unprepared `SOURCE_READY` cells** remain (tracked in [than-and-w1-leads-audit.v1.json](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/than-and-w1-leads-audit.v1.json)):

1. **`2` Classical *Toàn Thư* Q&A Cells (`TOAN_THU_ZHU_XING_WEN_DA`, `OD-SUP-THAN-01#Q1b`):**
   - `thien_hinh:menh` ([qing-hinh.txt](../../supporting-five-foundation/evidence/qing-hinh.txt), `天刑守命身…入廟則吉`, gated on `OD-SUP-THAN-01#Q1b`, `SUPPORTING_TOAN_THU_QA_SOURCE_FAMILY`, `THIEN_HINH_MIAO_REVERSAL_UNRESOLVED`)
   - `thien_dieu:menh` ([qing-dieu.txt](../../supporting-five-foundation/evidence/qing-dieu.txt), `天姚守身命…`, gated on `OD-SUP-THAN-01#Q1b`, `SUPPORTING_TOAN_THU_QA_SOURCE_FAMILY`)
2. **`9` Tân Biên Cells (`TAN_BIEN_1973`, `OD-SRC-TB-01` + `OD-SUP-THAN-01#Q1a/#Q2`):**
   - **`Q1a` (`4` `"Cung Mệnh, Thân"` / `"Cung Mệnh Thân"` cells):** `tue_pha:menh` (§3.62), `thien_ma:menh` (§3.30), `dao_hoa:menh` (§3.36), `hong_loan:menh` (§3.36).
   - **`Q2` (`5` Ch.14 Phu Thê & Ch.11 Tật Ách preamble cells):** `thai_tue:phu_the`, `tuong_quan:phu_the`, `phuc_binh:phu_the` (Ch.14 p. 208), `thien_khoc:tat_ach`, `thien_hu:tat_ach` (Ch.11 p. 181).
3. **`1` Temporal Annual/Monthly Pointer Cell (`MDC-D7/1`):**
   - `dau_quan:quan_loc` (`J2:764` `鬥君遇吉其年月財官旺...`, gated on `MDC-D7/1` temporal pointer separation, plus Tân Biên §3.51 under `OD-SRC-TB-01`).

### Mandatory Edition, Author & Identity Quarantine Guardrails (`#734`)
- **1581 *Tiệp Lãm* vs `NAJ W1`:** Never conflate `1581 Tiệp Lãm` (`10×22` preview plates) with `NAJ W1` (`子060-0001`); exclude the `2016 ISBN 978-988-8317-12-7` modern editorial apparatus and unverified Anhui holding claim.
- **Toyo Bunko `VII-3-157` (`106001887`):** Cite catalog metadata and `REC-TB-01..03` only; never claim imaged folio inspection (`hasImage: false`).
- **Nguyễn Phát Lộc vs Nguyễn Mạnh Bảo:** Never merge Nguyễn Phát Lộc (*Tử Vi Hàm Số* / *Tử Vi Tổng Hợp*, 1974, Class B/C) with Nguyễn Mạnh Bảo (*Tử-vi bổ-túc*, 1958, LoC `LCCN 90147980`, HathiTrust `rightsCode: "ic"`, Class C/D in-copyright).
- **6 Mandatory Identity Isolations:** `GR-01` (`天空` in *Toàn Thư* = `dia_khong`, never `thien_khong`), `GR-02` (`兩重華蓋` != `hoa_cai`), `GR-03` (`武曲寡宿` != `qua_tu`), `GR-04` (`台輔`/`三台`/`八座` office/palace terms != `thai_phu`/`tam_thai`/`bat_toa`), `GR-05` (`an_quang`/`thien_quy` Chinese *Toàn Thư* prose silence), and `GR-06` (`dai_hao` != `tue_pha`, P0 retractions `hoa_cai:no_boc` & `hong_loan:no_boc`, and Class D IP quarantine).

---

## 6. Verification Commands

```bash
node --test backend/test/supportingWave6Sa13SourceRights.test.mjs
```
