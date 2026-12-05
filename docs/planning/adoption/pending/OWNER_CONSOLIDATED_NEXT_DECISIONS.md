# Consolidated Owner Next Decisions & Governance Reconciliation (`INERT` / `WITHHELD`)

> [!IMPORTANT]
> **FAIL-CLOSED GOVERNANCE LOCK (`21/21` LOCKS ENFORCED — ZERO AUTOMATIC RELEASE):**
> - `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false` | `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false` | `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false` | `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `definiteFutureEventPredictionsAllowed: false` | `scoring: "NONE"` | `netting: false` | `universalPrecedence: null`
> - **Baseline `origin/main`:** `7aee8de4` (`#1027`–`#1036`; `V3_DOMAIN_AUTHORITY_V2_BASE = 84b94e339e3cecacdf661e5ed07ff06caca3804c`; `v3-release.v1.json`: `281` registered = `237` `RELEASED` [`203` Major + `34` Supporting across `33` cells] + `44` `WITHHELD` [`11` earlier + `33` Tier-1 pure-`J2` awaiting `0/33` `gemini-4-carbon-high` editorial reviews]).
> - **Companion Machine Artifacts:** [`od-dom-clusters-94-and-gated-184.v1.json`](OD-DOM-CLUSTERS-94-01/od-dom-clusters-94-and-gated-184.v1.json) (`571c312b...`), [`noncluster-and-pipeline-closure.v1.json`](../../../engineering/release-preparation/supporting-noncluster-and-pipeline-closure/noncluster-and-pipeline-closure.v1.json) (`6d1f4974...`), [`acquisition-and-recovery.v1.json`](../../../engineering/release-preparation/supporting-open-source-acquisition-and-recovery/acquisition-and-recovery.v1.json) (`d9b2afcb...`), [`AUTHORITY_V2.scope-004.staged.json`](OD-DOM-CLUSTERS-94-01/AUTHORITY_V2.scope-004.staged.json), and [`cluster94Contracts.js`](../../../../backend/src/knowledge/domain/cluster94Contracts.js).

---

## 1. Rule-Precedence Reconciliation: `OD-REL-02..04` vs. Legacy `GATE-RIGHTS-IZTRO-01` vs. Hard Exclusions

1. **Live Canonical Publication Policy (`b3-release-policy/3` — [`RELEASE_GOVERNANCE_V2.md`](../../../tuvi/RELEASE_GOVERNANCE_V2.md)):**
   - **`OD-REL-02`:** Publication is **automatic** once a record passes integrity, automated regression validation, and independent AI editorial verification (`gemini-4-carbon-high` / `gemini-4-hydrogen-high` on tier `default`, or `gemini-4-carbon-medium` on tier `escalation`).
   - **`OD-REL-03`:** Rights clearance cannot be decided by an AI. Where unknown, it is recorded internally as `rights: "UNRESOLVED"`, **does not block publication**, and is not shown to users.
   - **`OD-REL-04`:** Historical-source authentication is recorded separately and never claimed. When `sourceAuthentication: "UNRESOLVED"`, the published entry carries one short, plain Vietnamese disclosure sentence.
   - **Live Precedence:** `OD-REL-02..04` is the **active governing release policy** on `main` (already applied across all `237` released V3 records, including `226` `J2` units, and governing the `33` registered `WITHHELD` Tier-1 pure-`J2` units in [`TIER1_REVIEW_SUBMISSION_INDEX.md`](../../../engineering/release-preparation/supporting-toan-thu-tier1-w26-context-1/TIER1_REVIEW_SUBMISSION_INDEX.md)).
2. **Legacy Draft `GATE-RIGHTS-IZTRO-01` (`OD-RIGHTS-IZTRO-01`):**
   - [`source-rights-decision-closure.v1.json`](../../../engineering/release-preparation/supporting-wave15-rights-and-blockers/source-rights-decision-closure.v1.json) and [`OWNER_CONSOLIDATED_NEXT_DECISIONS.md`](../../../engineering/release-preparation/supporting-noncluster-and-pipeline-closure/OWNER_CONSOLIDATED_NEXT_DECISIONS.md) (`#1033`) packaged `GATE-RIGHTS-IZTRO-01` (`IZTRO-OPT-A` MIT root precedence vs page-footer `"© 2025 iztro.com All rights reserved."` dual-notice + no-new-mirror vs `B1/B2/C`).
   - **Reconciled Precedence:** Under `OD-REL-03`, `rights: "UNRESOLVED"` **does not block publication** of `J2`-sourced units that pass domain contracts (`84b94e33`) and `b3-release-policy/3` editorial verification. `OD-RIGHTS-IZTRO-01` remains an **optional Owner risk/attribution hygiene disposition** (never a publication blocker overriding `OD-REL-02..04`, and never legal clearance).
3. **Hard Exclusions That Remain Strictly Enforced (Never Overridden by `OD-REL-02..04`):**
   - **[`OD-SRC-TB-01`](../OD-SRC-TB-01.decision.md):** Prohibits committing new *Tân Biên* text into the repo across all `171` barred Tân Biên cells and `34` `SOURCE_LOCATOR_ONLY` cells (`0` paraphrasing evasion).
   - **[`OD-SUP-KV-01`](../OD-SUP-KV-01.decision.md):** Permanently excludes `12` Clause 2 pair-subject `魁鉞` cells and holds `thien_khoi:tat_ach` (`1` Clause 4 cell) pending human paleographic verification.
   - **Human / Edition / School Isolations:** `GATE-PLATE-NAJ-03` (`0/27` `expertVerified`), `GATE-RIGHTS-WIKISOURCE-02` (`WS-CONTRIB` / CC BY-SA share-alike review `WS-LEG-01..05`), `8` `QUARANTINED` (`4` Wave 4 `co_than` + `4` Wave 13 Xiaoer), and `OD-WANLI-1607-SCHOOL-PROFILE` (`26` cross-school antecedents / `44` total *Wanli 1607* matrix) remain hard isolations.

---

## 2. `OD-DOM-CLUSTERS-94-01` (`scope-004` Staged Authority Ready, `0` Automatic Releases)

- **Staged Scope Extension:** [`AUTHORITY_V2.scope-004.staged.json`](OD-DOM-CLUSTERS-94-01/AUTHORITY_V2.scope-004.staged.json) (`b3.domain-authority-v2-scope-extension/1`, `STAGED_PENDING_OWNER_ADOPTION`, `extendsGenesisSha256 = a5509d0bb6e794a1ee69f8691966c04a4036936c543c29a3e5c79bbe72427b2e`).
- **Fail-Closed Backend Contract Module & Unit Test:** [`backend/src/knowledge/domain/cluster94Contracts.js`](../../../../backend/src/knowledge/domain/cluster94Contracts.js) + [`backend/test/cluster94Contracts.test.mjs`](../../../../backend/test/cluster94Contracts.test.mjs) (keeps all `94` cluster cells / `96` atomic units strictly `WITHHELD` / non-serving until genuine `AUTHORITY_V2` `scope-004` adoption + PR 2 base move + secondary sub-gates + `b3-release-policy/3` editorial approvals).
- **Exact Cluster Partition (`8 + 46 + 26 + 14 = 94` cells / `96` units; `0` overlap with `90` non-cluster gated):**
  1. `OD-P2-HAO-01` (`CLUSTER_HAO_INTERPRETATION`, `MDC-P2-HAO/1`): `8` cells / `8` units (plus `11` impossible Hao cells outside `94`: `7` wholly impossible + `4` separable valid-clause cells).
  2. `OD-COSTAR-PAIRING-01` (`CLUSTER_COSTAR_PAIRING`, `MDC-COSTAR/1`): `46` cells / `48` units (`huu_bat:tai_bach` & `ta_phu:tai_bach` carry `2` units each).
  3. `OD-SUPBR-EXT-01` (`CLUSTER_EXTENDED_BRIGHTNESS`, `MDC-SUPBR-EXT/1`): `26` cells / `26` units (`hoa_tinh`, `linh_tinh`, `kinh_duong`, `da_la`; overrides `hoa_tinh:no_boc` & `linh_tinh:dien_trach` `or`-branches).
  4. `OD-SPEC-AUX-VAR-01` (`CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS`, `MDC-SPEC-AUX-VAR/1`): `14` cells / `14` units (reconciles W17/W21 nominal `15` typo -> `14`).
- **Two-PR Activation Sequence (after Owner decision comment):** PR 1 updates `contracts.js`, materializes `docs/planning/adoption/v2/AUTHORITY_V2.scope-004.json` + `*.adoption.v2.json` + `adoptionPins.v2.json` + `authorityV2.js` / `v3Inputs.js` (`V3_DOMAIN_AUTHORITY_V2_BASE` unchanged); PR 2 advances `V3_DOMAIN_AUTHORITY_V2_BASE` in [`v3Runtime.js`](../../../../backend/src/knowledge/v3Release/v3Runtime.js). Grants **`0` automatic releases**.

---

## 3. Complete Ordered List of Remaining Owner Decisions & Active Queues

| Order | Decision / Queue ID | Scope & Exact Counts | Current Status | Remaining Mandatory Gates After Disposition |
| :---: | --- | --- | --- | --- |
| **1** | **Tier-1 Pure-`J2` Editorial Queue (`OD-SUP-TIER1-01` adopted) & `OD-REL-02..04`** | `24` pure-`J2` cells / `33` registered `WITHHELD` units (`33 -> 57` conditional ceiling); plus optional `OD-RIGHTS-IZTRO-01` hygiene (`131` unreleased + `226` released `J2`) | **`OD-SUP-TIER1-01` ADOPTED** (`84b94e33`); editorial `0/33`; `OD-REL-03` non-blocking | `0/33` genuine `gemini-4-carbon-high` approvals (`b3-release-policy/3`), `4`-cell split-regime coherence, `sourceAuthentication: UNRESOLVED` disclosure (`OD-REL-04`) |
| **2** | **`M3:menh:that_sat:19` & Staged Major/Supporting Revisions** | `+1` Mệnh unit (`that_sat:menh`, `+0` cells); `75` staged baseline major trine fixes (`REVISIONS-34..38`); `2` actionable supporting (`W25-D-01/02`) | **Awaiting Owner disposition / editorial review** | Isolated `wave2ThatSat19IsolatedSuccessor.js` wiring + fresh Round-2 `gemini-4-carbon-high` reviews (`b3-release-policy/3`) |
| **3** | **`OD-DOM-CLUSTERS-94-01`** (`scope-004` staged ready) | `94` cluster cells (`96` units): `OD-P2-HAO-01` (`8`), `OD-COSTAR-PAIRING-01` (`46`/`48`), `OD-SUPBR-EXT-01` (`26`), `OD-SPEC-AUX-VAR-01` (`14`) | **Staged (`AUTHORITY_V2.scope-004.staged.json`), awaiting Owner disposition** | Target evaluator promotion (`cluster94InertEvaluator.mjs` + `cluster94Contracts.js`), PR 1/PR 2 `AUTHORITY_V2` base move, secondary sub-gates (`OD-P3-COSTARS`, `OD-Q1-COSTAR-01`, `OD-SUP-J3-COMPOUND-PALACE-01`, `OD-SUP-VERB-HAO-01`, `OD-SUPCTX-S4-01`, `GATE-EDITION-VARIANT-04`, `OD-SUP-THAN-01`, `OD-SUP-QUANTITY-01`, `MDC-D3/1`), `b3-release-policy/3` |
| **4** | **Separable Hao (`4`) vs. Wholly Impossible Hao (`7`)** (`GATE-P2-HAO-IDENTITY-05`) | `11` non-cluster Hao cells (`7` wholly impossible `0/1,728` + `4` separable `{dai_hao, tieu_hao} × {tai_bach, tu_tuc}`) | **Awaiting Owner disposition** (`silentDeletionProhibited: true`) | Explicit impossibility ruling; `4` separable cells preserve valid sub-clauses (`J2:642`, `ws13:2`) ONLY alongside explicit contradiction disclosures (`J2:648/655/656`, `J2:628`/`ws13:5`) |
| **5** | **Grounded Non-Cluster Fixed-Seat & Domain/Temporal Gates** (`90` non-cluster minus `11` Hao = `79`) | `thien_thuong:no_boc` (`1`, `TEMPORAL_D7_GATED`, `ws2-1963110.txt#L37`) & `thien_su:tat_ach` (`1`, `HUMAN_PLATE_VERIFICATION_GATED`, `w1_shisi_A.txt#L149`) — both grounded & separate from `192`; `29` `MDC-D7/1`; `27` `GATE-PLATE-NAJ-03` (`22` loci, `37` total overlap); `23` `OD-RIGHTS-WIKISOURCE-02` (`4` Batch K1 + `19` other; `30` checklist / `84` overlap); [`OD-SUP-THAN-01`](../../../engineering/supporting-campaign/contextual-wave-2/OD-SUP-THAN-01.draft.md) (`Q1`/`Q1b`/`Q2`) | **Awaiting Owner / legal / human paleographer disposition** | `MDC-D7/1#D7-LN1` leaves `11` `CAT3E` Đẩu Quân (`12/144` match vs `132/144` diverge) & `NGUYET_HAN` locked; `0/27` `expertVerified` on NAJ `子060-0001`; `WS-LEG-01..05` + `sources.json` L21 amendment + `b3-release-policy/3` |
| **6** | **Tier A / Tier B Final `13` Chính Tinh (`OD-CT13-01..06`) & `MDC-LEVEL-C-DERIVED-PILOT-01`** | `OD-CT13-01..06`: `13` unreleased Major cells (**Tier A**: `5` newly contextualized; **Tier B**: `8` lacking new primary passages); [`MDC-D2/1`](D2/DECISION_MEMO.md) (`FD-P3-28`), [`MDC-D4/1`](D4/DECISION_MEMO.md), [`MDC-D7/1`](D7/DECISION_MEMO.md), `MDC-LEVEL-C-DERIVED-PILOT-01` (pending derived-pilot decision reference) | **Awaiting Owner disposition** | Sub-rulings (`OPEN:TD-DN-GRADE-P2`, `MDC-D3/1#D3-HUA-AGREE`, `OPEN:HAOJI-COMPOUND`, `OPEN:XIANGSHENG-LEFT`, `Q-XIONG`, `OPEN:SET-OUTSIDE-PALACE`, `OPEN:J2-604-LEFT`), `HW-*` plates, and dedicated derived-pilot contract/spec before any activation |
| **7** | **Source Pipeline (`93` cells + `5` W21 Backups, `25` W25 Drafts) & *Wanli 1607* Separate-School (`26` / `44`)** | `6` `SOURCE_READY_CANDIDATE` + `30` W20 + `23` W21 + `34` `SOURCE_LOCATOR_ONLY` (`+ 5` W21 backups; `DRAFT-01..25`); **`26` *Wanli 1607* cross-school antecedents** (`EXT_WANLI_XU_DAOZANG_ZWDSS_1607`, overlapping `171` Tân Biên barred cells) + `43` pipeline + `1` backup (`DRAFT-11`) = **`44` *Wanli 1607*** | **Unresolved (`INERT` / school-isolated)** | `0/6` `SOURCE_READY` unlock without `GATE-T1-CONTEXT-CONTRACT` + `OD-SUP-THAN-01` + `OD-SRC-TB-01`; `OD-WANLI-1607-SCHOOL-PROFILE` strictly isolates *Wanli 1607* (`6-M-H` / `chiYear+2`), **never** merged with Toàn Thư or Nam Phái; `10` Quanshu temporal drafts (`ast: null`) await Anti 3 temporal evaluator |
| **8** | **Hard Exclusions & External Archive Blockers (`192` Barred/Quarantined + `400` `NO_SOURCE`)** | `171` [`OD-SRC-TB-01`](../OD-SRC-TB-01.decision.md) + `13` [`OD-SUP-KV-01`](../OD-SUP-KV-01.decision.md) (`12` Clause 2 + `1` Clause 4) + `8` `QUARANTINED` (`4` `co_than` + `4` Xiaoer) = `192`; `400` `NO_SOURCE` (`11` `menh` *NAJ Juan 4* ff. `1–3` lacuna + `389` open-archive exhausted across `14` `ACCESS_BLOCKED` editions); `GATE-HIST-AUTH-04` (`301/301`) | **Hard-excluded / Access blocked** | Physical/paywalled edition acquisition (`shuge.org`/`aks.ac.kr`/Toyo Bunko/NLK), `AUTH-PREREQ-01..05` collation, and signed specialist attestation (`0` authenticated today) |

---

## 4. Copy-Paste Bounded Owner Decision Block for `OD-DOM-CLUSTERS-94-01` (`DRAFT — NOT YET AUTHORIZED`)

```text
DRAFT — NOT YET AUTHORIZED BY OWNER
Decision ID: OD-DOM-CLUSTERS-94-01 (Formal Cluster Adoption Scope Selection)
Baseline HEAD: 7aee8de4 (V3_DOMAIN_AUTHORITY_V2_BASE=84b94e339e3cecacdf661e5ed07ff06caca3804c)
Staged Scope Extension: docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/AUTHORITY_V2.scope-004.staged.json
Pinned Closure Artifact: noncluster-and-pipeline-closure.v1.json (packageSha256=6d1f4974cd456a0125bb29c2434f003e2d30a352a38fcdeda8cba6847b43aada)
Pinned Cluster Artifact: od-dom-clusters-94-and-gated-184.v1.json (packageSha256=571c312b9aa94d2873cb537415464d32f40d265795c7e5729eb65bd879f72cd8)
Selected Cluster Options (select per cluster or DEFER):
  - OD-P2-HAO-01: [OPTION_B_STRICT_BAC_SI_RING_8_CELLS_ONLY | DEFER_ALL_22_HAO] (7 wholly impossible + 4 separable Hao clauses keep explicit contradiction disclosures; silent deletion prohibited)
  - OD-COSTAR-PAIRING-01: [OPTION_A_INCREMENTAL_Q1A_6_PLUS_P3_COSTARS | DEFER_ALL_46] (OD-SUP-J3-COMPOUND-PALACE-01 & OD-SUP-VERB-HAO-01 remain UNRESOLVED until dedicated rulings)
  - OD-SUPBR-EXT-01: [OPTION_A_KEEP_NON_J2_BRIGHTNESS_UNRESOLVED | OPTION_B_QING_WQC_WS3_WITH_CONFLICT_DISCLOSURE | OPTION_B_MING_W1V_WITH_CONFLICT_DISCLOSURE | DEFER_ALL_26]
  - OD-SPEC-AUX-VAR-01: [OPTION_A_DUAL_TRADITION_DISCLOSURE_PLUS_S4 | DEFER_ALL_14]
Target Evaluator & Adoption Mechanism: Promote cluster94InertEvaluator.mjs leaves alongside backend/src/knowledge/domain/cluster94Contracts.js via two reviewed PRs (PR 1: contracts.js + AUTHORITY_V2.scope-004.json + *.adoption.v2.json + adoptionPins.v2.json + authorityV2.js/v3Inputs.js; PR 2: V3_DOMAIN_AUTHORITY_V2_BASE move in v3Runtime.js).
Explicit Non-Claims: 0 automatic releases; secondary domain sub-gates, GATE-RIGHTS-WIKISOURCE-02, GATE-PLATE-NAJ-03, sourceAuthentication=UNRESOLVED (OD-REL-04 disclosure), and b3-release-policy/3 (gemini-4-carbon-high, OD-REL-02..03) remain mandatory before any unit transitions to released.
Authorized By: [OWNER GITHUB HANDLE / ISSUE OR PR COMMENT PERMALINK] on [YYYY-MM-DD].
```

---

## 5. Verification References

- See [`OWNER_DECISION_QUEUE.md`](OWNER_DECISION_QUEUE.md) and [`OWNER_CHINHTINH_FINAL_13_DECISION_PACKAGE.md`](CHINHTINH-FINAL-13/OWNER_CHINHTINH_FINAL_13_DECISION_PACKAGE.md) for queue-level and Tier A/B Chính Tinh decision packages.
- See [`supporting-regime-matrix-and-defect-audit/README.md`](../../../engineering/release-preparation/supporting-regime-matrix-and-defect-audit/README.md) for the `255`-unit interpretive regime matrix, `68`-unit residual defect audit, and `948`-cell `79×12` coverage tables.
- See [`supporting-open-source-acquisition-and-recovery/acquisition-and-recovery.v1.json`](../../../engineering/release-preparation/supporting-open-source-acquisition-and-recovery/acquisition-and-recovery.v1.json) for all `400` `NO_SOURCE`, `192` barred/quarantined (`OD-SRC-TB-01` / `OD-SUP-KV-01`), and `26` *Wanli 1607* separate-school antecedents.
