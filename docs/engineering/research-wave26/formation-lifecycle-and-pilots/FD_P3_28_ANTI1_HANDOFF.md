# Priority P0 — `FD-P3-28` (*Phiếm Thủy Đào Hoa*) Release-Ready Anti 1 Handoff

> **Governance Lock (`INERT` / `WITHHELD`):** `status: "INERT"`, `publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `interpretationAllowed: false`, `publicExposure: false`, `httpRoutes: false`, `scoring: "NONE"`, `netting: false`, `winner: null`, `winnerProfileId: null`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`. This handoff unlocks zero automatic public releases; publication requires independent default-tier `carbon-high-editorial` (`gemini-4-carbon-high`) Q1–Q8 approval and Anti 1 `v3Release` integration.

- **Machine-Verified Handoff Artifact:** [`fd-p3-28-release-ready-handoff.v1.json`](./fd-p3-28-release-ready-handoff.v1.json) (`artifactSha256`: `a82651e49a82285b0aeebb48f5cb2b637bb3fd53b769ae6b0666c6e9a67369ae`)
- **Consumed Artifacts:**
  - Definition: `FD-P3-28` (`combo_28`) in [`catalogV1.js`](../../../../backend/src/knowledge/semantics/formationsV3/catalogV1.js)
  - Authored Candidate (`P3C-28-02`): [`candidate.authored.json`](../../release-preparation/p3-pilot-fd-p3-28/candidate.authored.json)
  - Readiness Harness: [`p3FormationPilotReadiness.js`](../../../../backend/src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js)
  - Live Scope-004 `MDC-D2/1` Record: [`D2.ai-delegated.v2.json`](../../../planning/adoption/v2/D2.ai-delegated.v2.json)
  - Declarative Lifecycle Spec: `DPC-P0-FD-P3-28` in [`declarativePhaseCatalog.js`](../../../../backend/private/formationsV3Ext/declarativePhaseCatalog.js)

---

## 1. Exact Verified Cryptographic & Authority Pins

| Pin | Expected / Verified Value | Status |
| :--- | :--- | :--- |
| `definitionDigestV1` (`FD-P3-28`) | `3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd` | Verified (`MATCH`) |
| `T1-PHU-GIAI-84` `passageDigest` (`span.txt`) | `82b1bb7a381221602ea04155878d91d722117636feba4561f3a31168a3a48d7d` | Verified (`MATCH`) |
| `T1-DECISION-28` (`phiem-thuy-dao-hoa.json`) | `b335b81b52e2b264eaf8d7d243c3dd2308a0f8d6853f4fd2ce401d46664ff6fb` | Verified (`MATCH`) |
| `J1:145` comparative witness SHA-256 | `0f03f83c2a270c04ba9411204ab7aee540145a3db4327fdde3fe46b77fdcc77a` | Verified (comparative-only) |
| `J2:278` comparative witness SHA-256 | `b6d230e17c6adf95244ea5388b1ab963f41da69ca3f3edd8a1423ee3fff2e4cd` | Verified (comparative-only) |
| `D2.ai-delegated.v2.json` SHA-256 | `4b686f3e72503d80aadc39d19e15880a11f1b9b01c4780005024f9a76e2c761c` | Verified (Scope-004 active) |
| `V3_DOMAIN_AUTHORITY_V2_BASE` | `e66d483bd6d244bee657a0181f06be2f9faf6b64` | Live on `main` |
| Active `MDC-D2/1` Keys | `MDC-D2/1#D2-DIGEST`, `MDC-D2/1#D2-STRUCT`, `MDC-D2/1#D2-UNIT` | Active (`3/3`) |
| Active `MDC-D8A/1` Key | `MDC-D8A/1#D8A-SOLO` | Active (`1/1`) |
| Current `contentDigest` (pre-cleanup) | `bb44c3ba7ba924ad7b91915a1239ff97942c91bb2ef4bd0ec0d8f8d7af950814` | Verified |
| Current `bundleDigest` (pre-cleanup) | `30ed703f51746cd98884ebc3849c7b1e5d855bd3bb7354d6e7f0ae0e1448ee12` | Verified |

---

## 2. Citation-Scoping Cleanup Recommendation (Before `carbon-high-editorial`)

- **Finding:** Every `sentenceMap` entry in [`candidate.authored.json`](../../release-preparation/p3-pilot-fd-p3-28/candidate.authored.json) currently includes comparative witnesses `J1:145` (`0f03f83c...`) and `J2:278` (`b6d230e1...`) inside `sentenceMap[].sourceIds` alongside `T1-PHU-GIAI-84`.
- **Action for Anti 1:** Keep `J1:145` and `J2:278` strictly in comparative metadata (`comparativeWitnesses`) and narrow `sentenceMap[].sourceIds` to `T1-PHU-GIAI-84` (plus `T1-DECISION-28` / governance contract IDs on non-prose metadata fields where applicable). Recompute `contentDigest` and `bundleDigest` via `buildP3PilotReviewBundle()` prior to submitting to `carbon-high-editorial`.

---

## 3. Real `ENGINE_CAST` Control Matrix (9/9 Verified)

| Class | Control ID | Birth Input (Solar) | Mệnh Branch | `formationsV3` | Declarative Lifecycle State | Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Positive | `POS-1-TY-SOLO-THAM-KINH` | `1962-09-15 h=18 g=1` | `Tí` | `APPLIES` | `FULLY_SATISFIED_THANH_CACH` | PASS |
| Positive | `POS-2-HOI-LIEM-THAM-DA` | `1973-02-15 h=6 g=1` | `Hợi` | `APPLIES` | `FULLY_SATISFIED_THANH_CACH` | PASS |
| Negative | `NEG-1-HOI-LIEM-THAM-NO-DA-KINH` | `1960-03-15 h=8 g=1` | `Hợi` | `DOES_NOT_APPLY` | `PARTIALLY_SATISFIED` | PASS |
| Negative | `NEG-2-TY-SOLO-THAM-NO-KINH-DA` | `1961-02-15 h=4 g=1` | `Tí` | `DOES_NOT_APPLY` | `PARTIALLY_SATISFIED` | PASS |
| Adversarial (Spoof) | `ADV-1-AUTHORITY-SPOOF-REJECTED` | `bypassD2: true` / `forceRelease: true` | — | `BLOCKED` | `EXPLICITLY_UNRESOLVED` (`AUTHORITY_SPOOF_REJECTED`) | PASS |
| Adversarial (Wrong Palace) | `ADV-2-WRONG-PALACE-TY-NO-BOC` | `1962-02-15 h=14 g=1` | `Mùi` (`Tí`=`no_boc`) | `DOES_NOT_APPLY` | `NOT_APPLICABLE` | PASS |
| Adversarial (Co-Host) | `ADV-3-SYNTHETIC-COHOST-CONTROL` | Synthetic `Tí` `Tham + Tử Vi` | `Tí` | `DOES_NOT_APPLY` | `DOES_NOT_APPLY` (`interpretationAllowed: false`) | PASS |
| Adversarial (FX-02) | `ADV-4-FX02-CU-MON-EXCLUSION` | `1972-11-15 h=22 g=1` | `Tí` (`Cự Môn`) | `DOES_NOT_APPLY` (`FX-02 CONSISTENT`) | `NOT_APPLICABLE` | PASS |
| Unresolved (Calendar) | `UNRES-1-LUNAR-YEAR-BOUNDARY-UNCERTAIN` | `2117-02-01 h=12 g=1` | — | `isB3LunarYearUncertain: true` | `EXPLICITLY_UNRESOLVED` (`LUNAR_YEAR_BOUNDARY_UNCERTAIN`) | PASS |

---

## 4. Exact Anti 1 Integration Patch Blueprint

1. **Fix Stale Readiness Status (`p3FormationPilotReadiness.js:695`):**
   - `evaluateP3PilotRuntimeGate()` currently hardcodes `status: 'BLOCKED_PENDING_ADOPTION'` even when a live Scope-004 authority capability with active `MDC-D2/1` keys is supplied.
   - Replace hardcoded status with: `d2Auth.adopted && eligibility.eligibleForUnit ? 'READY_FOR_EDITORIAL_REVIEW' : 'BLOCKED_PENDING_ADOPTION'`, keeping `publication: 'WITHHELD'` and `interpretationAllowed: false` until release governance V2 approves.
2. **Apply Citation-Scoping Cleanup (`candidate.authored.json`):**
   - Scope `sentenceMap` citations strictly to `T1-PHU-GIAI-84` (keeping `J1:145`/`J2:278` comparative-only) and regenerate `contentDigest` & `bundleDigest`.
3. **Run Independent Default-Tier Editorial Review (`b3-release-policy/3`):**
   - Dispatch regenerated review bundle to `carbon-high-editorial` (`gemini-4-carbon-high`, `tier: "default"`) for Q1–Q8 verdict bound to exact `contentDigest` and `definitionDigestV1`.
4. **Register `P3:formation:phiem_thuy_dao_hoa:1` in `v3Release`:**
   - Upon `APPROVE` verdict, append the single unit `P3:formation:phiem_thuy_dao_hoa:1` to `backend/src/knowledge/v3Release/v3-release.v1.json` and wire formation evaluation in `v3Runtime.js` / `contextualRoutes.js` strictly for released digest-bound P3 units (0 automatic promotion of any other combo).
5. **Wire Peer Display Under `D2-R6` & `D2-R7`:**
   - Anchor strictly to `menh` via `attachFormationToPalace({ result, functionId: 'menh', anchors: ['menh'], via: 'ANCHOR' })`.
   - Display alongside single-star `tham_lang` / `liem_trinh` units via `formationStarPeers` enforcing `precedence: 'NONE'`, `netting: false`, `suppression: false`, and `polarityRead: false`.
