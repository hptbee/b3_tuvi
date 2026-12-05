# `MDC-LEVEL-C-DERIVED-PILOT-01` — Workstream G: Minimal Private/INERT Level C Controlled Derived Interpretation Pilot (`18` Cells)

> [!IMPORTANT]
> **FAIL-CLOSED GOVERNANCE LOCK (`INERT` PRIVATE PILOT ONLY):**
> - `status: "INERT"` | `inert: true` | `servingEligible: false` | `regime: "derived_rule"` | `explicitRulePresent: false`
> - `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false` | `interpretationAllowed: false` | `publicExposure: false`
> - `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`
> - **Manifest SHA-256:** `65d9488d7eb002a6e262c257e36c1908ba6e598c33d5c5461e0405d82cd30e6b`
> - **Private Pilot Module:** [`controlledDerivedSupportingPilot.js`](../../../../../backend/private/integrationHub/controlledDerivedSupportingPilot.js)
> - **Regression Suite:** [`controlledDerivedSupportingPilot.test.mjs`](../../../../../backend/test/controlledDerivedSupportingPilot.test.mjs)
> - **Machine Manifest:** [`pilot-manifest.v1.json`](./pilot-manifest.v1.json)

---

## 1. Level C Pilot Scope & Epistemic Boundary

Under the canonical 948-cell supporting-star census ([`successor.v2.json`](../../../../engineering/release-preparation/supporting-wave19-canonical-948-census/successor.v2.json)) and Phases D/E triage ([`supporting-phase-de-reconciliation-and-triage.v1.json`](../../../../engineering/release-preparation/supporting-phase-de-reconciliation-and-triage/supporting-phase-de-reconciliation-and-triage.v1.json)), **`139`** of the **`400`** `NO_SOURCE` supporting-star cells across **`18`** supporting stars fall under `GENERAL_GLOSS_OR_FORMULA_ONLY`:

- Each of the 18 stars already has a released **general** star-knowledge record (`supporting-stars-v1.<starId>`) in [`supporting-star-release.v1.json`](../../../../../backend/src/knowledge/stars/supporting-star-release.v1.json) and [`ai-release-ledger.json`](../../../../knowledge/releases/supporting-stars-v1/ai-release-ledger.json), backed by classical placement formulas or general-star glosses (e.g., Quanshu Vol. 2 Doctor-12 glosses `derived-juan2.txt:L100-L108`, Quanshu/Toàn Tập placement verses, or retained Tân Biên general sections).
- None of those 139 cells has an explicit 12-palace rule in checked classical corpora (`explicitRulePresent: false`). Under `INTERPRETATION_EDITORIAL_POLICY.md` §7 (`OD-UX-01`), general star knowledge must never be silently substituted into a star×palace reading.
- **Level C Controlled Derived Pilot (`MDC-LEVEL-C-DERIVED-PILOT-01`):** Selects **1 representative non-`menh` cell per star (`18` cells across all `18` `GENERAL_GLOSS_OR_FORMULA_ONLY` stars)** inside the private Layer 4 `integrationHub` boundary (`backend/private/integrationHub/controlledDerivedSupportingPilot.js`), strictly tagged as `regime: "derived_rule"` (never `"explicit_rule"`), `inert: true`, and `servingEligible: false`.
- Selecting non-`menh` cells ensures `0` overlap with the `PALEO-PKT-01` / *NAJ* `Juan 4` ff. `1–3` physical plate lacuna (`GATE-PLATE-NAJ-03`) and `0` overlap with `v3-release.v1.json`.

---

## 2. Exact `18` Selected `GENERAL_GLOSS_OR_FORMULA_ONLY` Pilot Cells

| # | `cellId` | `starId` | `palaceId` | `generalSourceUnitId` | `derivationMethod` | Verified `formulaBasis` Citation |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `an_quang:thien_di` | `an_quang` | `thien_di` | `supporting-stars-v1.an_quang` | `CONTROLLED_FORMULA_AND_GENERAL_GLOSS_TO_PALACE_PROJECTION` | Quanshu Vol. 1 general blessing verse & Vol. 7 n250/n258 generic template; T1 §3.35 (`t1-3-35.txt:L1-L8`) general gloss: thông minh, vui vẻ, ôn hòa, cứu khổn phò nguy. |
| 2 | `bac_si:quan_loc` | `bac_si` | `quan_loc` | `supporting-stars-v1.bac_si` | `CONTROLLED_DOCTOR12_GLOSS_TO_PALACE_FUNCTION_PROJECTION` | Quanshu Vol. 2 (`derived-juan2.txt:L100`): `"博士屬水主聰明"`; T1 Lộc Tồn ring ordinal 0 placement (`k-t1-bac.txt:L1-L12`). |
| 3 | `giai_than:phuc_duc` | `giai_than` | `phuc_duc` | `supporting-stars-v1.giai_than` | `CONTROLLED_FORMULA_AND_GENERAL_GLOSS_TO_PALACE_PROJECTION` | Quanshu Vol. 2 L155 placement formula (`安天德月德解神訣`); T1 placement (`n-t1-an-giai.txt:L13`) co-seat with Phượng Các & `t1-giai-anchors.txt` ("đức độ, phúc thọ"). |
| 4 | `hi_than:phu_the` | `hi_than` | `phu_the` | `supporting-stars-v1.hi_than` | `CONTROLLED_DOCTOR12_GLOSS_TO_PALACE_FUNCTION_PROJECTION` | Quanshu Vol. 2 (`derived-juan2.txt:L107`): `"喜神屬火主喜氣"`; T1 Lộc Tồn ring ordinal 7 placement (`k-t1-bac.txt:L1-L12`). |
| 5 | `long_duc:phuc_duc` | `long_duc` | `phuc_duc` | `supporting-stars-v1.long_duc` | `CONTROLLED_FORMULA_AND_GENERAL_GLOSS_TO_PALACE_PROJECTION` | Wanli 1607 12-god sequence (L205/L273) & T1 Thái Tuế ring (`k-t1-tue.txt`); T1 §3.63 (`t1-3-63.txt:L1-L5`) general gloss: đức độ, đoan chính, hòa nhã, giải trừ tai họa. |
| 6 | `long_tri:thien_di` | `long_tri` | `thien_di` | `supporting-stars-v1.long_tri` | `CONTROLLED_FORMULA_AND_GENERAL_GLOSS_TO_PALACE_PROJECTION` | Quanshu Vol. 2 L120 / Toàn Tập Vol. 3 (`long-phuong.txt:L1-L3`): `"安龍池鳳閣星訣：龍池起子順行辰，生年便是福元真"`; Wanli 1607 L307 general palace-strength rule. |
| 7 | `luc_si:thien_di` | `luc_si` | `thien_di` | `supporting-stars-v1.luc_si` | `CONTROLLED_DOCTOR12_GLOSS_TO_PALACE_FUNCTION_PROJECTION` | Quanshu Vol. 2 (`derived-juan2.txt:L101`): `"力士屬火主權勢"`; T1 Lộc Tồn ring ordinal 1 placement (`k-t1-bac.txt:L1-L12`). |
| 8 | `nguyet_duc:phuc_duc` | `nguyet_duc` | `phuc_duc` | `supporting-stars-v1.nguyet_duc` | `CONTROLLED_FORMULA_AND_GENERAL_GLOSS_TO_PALACE_PROJECTION` | Quanshu Vol. 2 L153 placement formula (`安天德月德解神訣`); T1 §3.48 (`t1-3-48.txt:L1-L4`) general gloss: đức độ, đoan chính, nhân hậu. |
| 9 | `phi_liem:phu_the` | `phi_liem` | `phu_the` | `supporting-stars-v1.phi_liem` | `CONTROLLED_DOCTOR12_GLOSS_TO_PALACE_FUNCTION_PROJECTION` | Quanshu Vol. 2 (`derived-juan2.txt:L106`): `"飛廉屬火主孤"`; T1 Lộc Tồn ring ordinal 6 placement (`k-t1-bac.txt:L1-L12`). |
| 10 | `phong_cao:quan_loc` | `phong_cao` | `quan_loc` | `supporting-stars-v1.phong_cao` | `CONTROLLED_FORMULA_AND_GENERAL_GLOSS_TO_PALACE_PROJECTION` | Quanshu Vol. 2 L126 placement heading (`台輔封誥`); T1 §3.38 (`t1-3-38.txt:L1-L3`) general gloss: lợi ích thi cử, cầu công danh, chủ bằng sắc nhưng ưa hình thức. |
| 11 | `phuc_binh:phu_mau` | `phuc_binh` | `phu_mau` | `supporting-stars-v1.phuc_binh` | `CONTROLLED_DOCTOR12_GLOSS_TO_PALACE_FUNCTION_PROJECTION` | Quanshu Vol. 2 (`derived-juan2.txt:L108`): `"伏兵屬火主口舌"`; T1 Lộc Tồn ring ordinal 10 placement (`k-t1-bac.txt:L1-L12`). |
| 12 | `phuong_cac:thien_di` | `phuong_cac` | `thien_di` | `supporting-stars-v1.phuong_cac` | `CONTROLLED_FORMULA_AND_GENERAL_GLOSS_TO_PALACE_PROJECTION` | Quanshu Vol. 2 L120 / Toàn Tập Vol. 3 (`long-phuong.txt:L1-L3`): `"鳳閣戌上逆數子，遇至生年是吉神"`; Wanli 1607 L307 general palace-strength rule. |
| 13 | `tau_thu:tai_bach` | `tau_thu` | `tai_bach` | `supporting-stars-v1.tau_thu` | `CONTROLLED_DOCTOR12_GLOSS_TO_PALACE_FUNCTION_PROJECTION` | Quanshu Vol. 2 (`derived-juan2.txt:L105`): `"奏書屬金主福祿"` & L162 `飛天三殺`; T1 Lộc Tồn ring ordinal 5 placement (`k-t1-bac.txt:L1-L12`). |
| 14 | `thanh_long:quan_loc` | `thanh_long` | `quan_loc` | `supporting-stars-v1.thanh_long` | `CONTROLLED_DOCTOR12_GLOSS_TO_PALACE_FUNCTION_PROJECTION` | Quanshu Vol. 2 (`derived-juan2.txt:L102`): `"青龍屬木主喜氣"`; T1 Lộc Tồn ring ordinal 2 placement (`k-t1-bac.txt:L1-L12`). |
| 15 | `thien_duc:phuc_duc` | `thien_duc` | `phuc_duc` | `supporting-stars-v1.thien_duc` | `CONTROLLED_FORMULA_AND_GENERAL_GLOSS_TO_PALACE_PROJECTION` | Quanshu Vol. 2 L153 placement formula (`安天德月德解神訣`); T1 §3.48 (`t1-3-48.txt:L1-L4`) general gloss: đức độ, đoan chính, nhân hậu. |
| 16 | `thien_hy:tu_tuc` | `thien_hy` | `tu_tuc` | `supporting-stars-v1.thien_hy` | `CONTROLLED_FORMULA_AND_GENERAL_GLOSS_TO_PALACE_PROJECTION` | Quanshu Vol. 2 L136 `安紅鸞天喜訣` & `"紅鸞天喜屬水"` (`derived-juan2.txt:L98`); T1 general gloss (`t1-hy-joy.txt:L1-L2`): vui vẻ, hòa nhã, may mắn đáng mừng. |
| 17 | `truc_phu:quan_loc` | `truc_phu` | `quan_loc` | `supporting-stars-v1.truc_phu` | `CONTROLLED_FORMULA_AND_GENERAL_GLOSS_TO_PALACE_PROJECTION` | Quanshu Vol. 2 L162 `飛天三殺` formula & T1 Thái Tuế ring (`k-t1-tue.txt`); T1 §3.61 (`t1-3-61.txt:L1-L2`) general gloss: gây rắc rối, ngăn trở mọi việc. |
| 18 | `tue_pha:tai_bach` | `tue_pha` | `tai_bach` | `supporting-stars-v1.tue_pha` | `CONTROLLED_FORMULA_AND_GENERAL_GLOSS_TO_PALACE_PROJECTION` | Wanli 1607 12-god list (L205/L273) & T1 Thái Tuế ring offset 6 (`k-t1-tue.txt:L1-L6`); T1 §3.62 (`tue-pha.txt:L1-L2`): ngang ngược, phá tán. |

---

## 3. Fail-Closed Runtime Guard & Owner Decision Required

1. **Runtime Guard (`guardLevelCPublicEmission`):** Located in [`controlledDerivedSupportingPilot.js`](../../../../../backend/private/integrationHub/controlledDerivedSupportingPilot.js). Unconditionally throws `LEVEL_C_PUBLIC_EMISSION_BLOCKED` on any attempt to emit Level C derived records into public V3 release artifacts or public HTTP responses, or on any spoofed `servingEligible` / `adopted` / `editorialVerified` / `explicit_rule` override.
2. **Owner Decision Required (`MDC-LEVEL-C-DERIVED-PILOT-01`):** Before any editorial submission (`b3-release-policy/3`), public V3 registration, or runtime serving can even be proposed, the Owner must explicitly decide:
   - **Option A (Authorize Controlled Derived Pilot Contract):** Approve a formal Level C `derived_rule` contract defining explicit UI disclosure (`regime: "derived_rule"`, `explicitRulePresent: false`), mandatory provenance attribution to `generalSourceUnitId`, and the bounded 18-cell pilot scope (`0` automatic releases; still gated on independent `gemini-4-carbon-high` editorial review and rights/source authentication closure).
   - **Option B (Reject Derived Palace Rules — Keep `GENERAL_GLOSS_OR_FORMULA_ONLY` Closed):** Keep all `139` `GENERAL_GLOSS_OR_FORMULA_ONLY` cells strictly unserved in contextual palace readings unless explicit classical 12-palace prose is recovered.
3. **Zero Public Exposure:** Nothing under `backend/src/**`, `frontend/src/**`, `backend/server.js`, or `deploy/backend.Dockerfile` imports `backend/private/**` or references this pilot.
