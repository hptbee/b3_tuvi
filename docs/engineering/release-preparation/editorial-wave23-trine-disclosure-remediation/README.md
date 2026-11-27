# Anti 2 Wave 23 (Workstreams A06–A08) — PR #968 Editorial Defect Forensics & Staged Trine-Disclosure Remediation

> **Mandatory Governance Lock (`INERT` / `WITHHELD` / `AI_NO_DECISION`):**
> - `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false`
> - `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false`
> - `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`
> - `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `definiteFutureEventPredictionsAllowed: false` | `scoring: "NONE"` | `netting: false`
> - Zero mutations to `backend/src/knowledge/v3Release/`, `backend/src/knowledge/stars/aiReleasePolicy.js`, `docs/planning/adoption/`, `docs/tuvi/RELEASE_GOVERNANCE_V2.md`, `docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md`, or committed `REVISIONS-1..31` / `REVISIONS-32` candidates.

---

## 1. Deliverables & Canonical Digest

| Artifact | Scope | Canonical `packageSha256` |
| :--- | :--- | :--- |
| [`wave23-trine-disclosure-remediation.v1.json`](wave23-trine-disclosure-remediation.v1.json) | Workstream A06 (PR #968 forensics on `origin/main` `d822dc7b`: `25` cleared false positives, `16` remaining defects = `12` hard + `4` new offenders, `75` committed baseline offenders) + Workstream A07 (`16` source-backed staged `REVISIONS-33` / `V3-QA-11..26` corrections + `64` live `ENGINE_CAST` chart witnesses) | `d20a3a4677023bcb9187ca34de88b5554174685982102b73ae73de8114c376f7` |
| [`README.md`](README.md) | Forensics report, PR #968 disposition recommendation, remediation table, and 5-point Anti 1 handoff | Pins `d20a3a467702...` |
| [`verify.mjs`](verify.mjs) | Deterministic `--check` verifier for LF endings, path hygiene, markdown links, `packageSha256`, `proofReceiptSha256`, governance locks, `v3Content` / Rule G / trine-lint validation, source SHA-256 spans, and `64` live `castLocalChart` witnesses | Deterministic check |
| [`anti2Wave23EditorialTrineRemediation.test.mjs`](../../../../backend/test/anti2Wave23EditorialTrineRemediation.test.mjs) | Focused `node --test` regression suite asserting PR #968 pass criteria on all `16` staged corrections | Focused test |

---

## 2. Workstream A06 — Independent Forensics of PR #968 on `origin/main` (`d822dc7b`)

Inspection of `origin/anti1/phase5-backend-test-fixes` (commit `5b8c1ec8`, merge-base `8f8b4234` with `origin/main` `d822dc7b`) against all `248` `v3-release.v1.json` / `readV3Inputs()` records and [`v3TrineDisclosureBaseline.json`](../../../../backend/test/fixtures/v3TrineDisclosureBaseline.json) (`75` committed entries, ceiling `75`) establishes:

1. **Original `main` (`d822dc7b`) [`v3TrineDisclosure.test.mjs`](../../../../backend/test/v3TrineDisclosure.test.mjs) results:**
   - `14` hard failures (`MDC-P2SETS/1#P2-KIAN`, `#P2-SISHA`, or `#P2-SHA`)
   - `102` baseline-class offenders (`75` committed baseline + `27` `newOffenders`)
   - `41` total non-baseline test failures (`14 + 27`), `0` fixed baseline entries.
2. **PR #968 (`5b8c1ec8`) tightened `trineDisclosureFindings` results on `d822dc7b`:**
   - **Legitimately clears exactly `25` false positives (`2` hard + `23` `newOffenders`) with `0` false negatives:**
     - `6` via **primary subject-star exemption** (`ADVERSE.has(subjectStar) && !exclAdverse && !condOtherAdverse`): `P2:da_la:phu_mau:1`, `P2:da_la:quan_loc:1`, `P2:da_la:tat_ach:1`, `P2:dia_kiep:menh:2`, `P2:hoa_tinh:phuc_duc:1`, `P2:linh_tinh:phu_mau:1`.
     - `19` via **tightened `NOT_EVALUATED` Vietnamese phrasing regex** (`2` previously-hard: `P2:thai_duong:phu_mau:1`, `P2:tham_lang:thien_di:1`; `17` previously-`newOffenders`: `P2:huu_bat:{huynh_de,phu_mau,phuc_duc,tat_ach,thien_di}:1`, `P2:loc_ton:{dien_trach:2,phu_mau:1,phuc_duc:1}`, `P2:ta_phu:{dien_trach,huynh_de,phu_mau,tat_ach,thien_di}:1`, `P2:thien_dong:tat_ach:1`, `P2:thien_luong:tai_bach:1`, `P2:van_xuong:{tat_ach,thien_di}:1`).
   - **Keeps `16` genuine non-baseline editorial defects visible (`12` `HARD_FAILURE` + `4` `NEW_OFFENDER`):**
     - `12` `HARD_FAILURE`: `P2:liem_trinh:no_boc:1`, `P2:pha_quan:huynh_de:1`, `P2:thai_am:dien_trach:1`, `P2:thai_am:huynh_de:1`, `P2:thai_am:tu_tuc:1`, `P2:thai_duong:dien_trach:1`, `P2:thai_duong:phu_the:1`, `P2:thien_dong:huynh_de:1`, `P2:thien_luong:phu_mau:1`, `P2:vu_khuc:huynh_de:1`, `P2:vu_khuc:phu_the:1`, `P2:vu_khuc:quan_loc:1` (all `12` disclose `cung đối diện` but omit the `tam hợp` non-evaluation sentence).
     - `4` `NEW_OFFENDER`: `P2:thai_duong:quan_loc:1` (discloses `cung đối diện (Thiên Di)` but omits `tam hợp` non-evaluation), `P2:liem_trinh:tat_ach:1` (omits both `cung đối diện` and `tam hợp` non-evaluation under CO-1), `P2:huu_bat:tu_tuc:1` (omits both `cung đối diện` and `tam hợp` under `MDC-SUPCTX/1#SUP-ZONE`), `P2:van_khuc:thien_di:1` (omits both `cung đối diện` and `tam hợp` under `MDC-SUPCTX/1#SUP-ZONE`).
   - **Committed baseline (`75` entries):** All `75/75` committed baseline records are currently `released` and **all `75/75` still fail PR #968's check** (`65` disclose opposite palace only and omit `tam hợp` non-evaluation; `10` omit both opposite palace and `tam hợp` non-evaluation). They remain grandfathered in [`v3TrineDisclosureBaseline.json`](../../../../backend/test/fixtures/v3TrineDisclosureBaseline.json) (`BASELINE_CEILING = 75`).
3. **Exact PR #968 Disposition Recommendation:**
   - **ACCEPT & PRESERVE** PR #968's tightened `trineDisclosureOf` logic (`5b8c1ec8`) — do **not** weaken the regex further and do **not** expand `v3TrineDisclosureBaseline.json` past `75`.
   - **REBASE** `origin/anti1/phase5-backend-test-fixes` onto `origin/main` (`d822dc7b`, noting the un-rebased branch diff currently drops newer Wave 21/22 packages merged after `8f8b4234`).
   - **REMEDIATE** all `16` remaining genuine editorial defects through Anti 1's governed post-release QA pipeline (`V3-QA-11..26` -> `REVISIONS-33` -> `gemini-4-carbon-high` + `gemini-4-hydrogen-high`) so `v3TrineDisclosure.test.mjs` passes cleanly without baseline inflation.

---

## 3. Workstream A07 — Staged Editorial Remediations (`16/16` `WAVE23-TRINE-STAGED-01..16`)

Non-conflicting reservation: committed revisions span `REVISIONS-1..31`, Wave 15 reserves `REVISIONS-32` (`M3:menh:that_sat:19`), and committed QA findings span `V3-QA-01..10`. This package stages `REVISIONS-33` (`WAVE23-TRINE-STAGED-01..16`) paired with `V3-QA-11..26`:

| Staged ID | QA ID | `unitId` | Class | Rev | Missing Disclosure | `servedUnder` Decisions | Required `b3-release-policy/3` Review | Owner Prereq |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| `WAVE23-TRINE-STAGED-01` | `V3-QA-11` | `P2:thai_duong:quan_loc:1` | `NEW_OFFENDER` | `1 -> 2` | Trine non-eval | `[]` | `gemini-4-carbon-high` + `gemini-4-hydrogen-high` | `none` |
| `WAVE23-TRINE-STAGED-02` | `V3-QA-12` | `P2:liem_trinh:no_boc:1` | `HARD_FAILURE` | `0 -> 1` | Trine non-eval | `MDC-P2SETS/1#P2-KIAN, P2-SISHA` | `gemini-4-carbon-high` + `gemini-4-hydrogen-high` | `none` |
| `WAVE23-TRINE-STAGED-03` | `V3-QA-13` | `P2:pha_quan:huynh_de:1` | `HARD_FAILURE` | `0 -> 1` | Trine non-eval | `MDC-P2SETS/1#P2-KONG, P2-SISHA` | `gemini-4-carbon-high` + `gemini-4-hydrogen-high` | `none` |
| `WAVE23-TRINE-STAGED-04` | `V3-QA-14` | `P2:vu_khuc:huynh_de:1` | `HARD_FAILURE` | `0 -> 1` | Trine non-eval | `MDC-P2SETS/1#P2-KIAN, P2-KONG, P2-SISHA` | `gemini-4-carbon-high` + `gemini-4-hydrogen-high` | `none` |
| `WAVE23-TRINE-STAGED-05` | `V3-QA-15` | `P2:thien_dong:huynh_de:1` | `HARD_FAILURE` | `0 -> 1` | Trine non-eval | `MDC-P2SETS/1#P2-KIAN, P2-KONG, P2-SISHA` | `gemini-4-carbon-high` + `gemini-4-hydrogen-high` | `none` |
| `WAVE23-TRINE-STAGED-06` | `V3-QA-16` | `P2:vu_khuc:quan_loc:1` | `HARD_FAILURE` | `0 -> 1` | Trine non-eval | `MDC-P2SETS/1#P2-KONG, P2-SISHA` | `gemini-4-carbon-high` + `gemini-4-hydrogen-high` | `none` |
| `WAVE23-TRINE-STAGED-07` | `V3-QA-17` | `P2:thai_am:tu_tuc:1` | `HARD_FAILURE` | `0 -> 1` | Trine non-eval | `MDC-P2SETS/1#P2-J2-604, P2-KONG, P2-SISHA` | `gemini-4-carbon-high` + `gemini-4-hydrogen-high` | `none` |
| `WAVE23-TRINE-STAGED-08` | `V3-QA-18` | `P2:thai_am:dien_trach:1` | `HARD_FAILURE` | `0 -> 1` | Trine non-eval | `MDC-P2SETS/1#P2-KONG, P2-SISHA` | `gemini-4-carbon-high` + `gemini-4-hydrogen-high` | `none` |
| `WAVE23-TRINE-STAGED-09` | `V3-QA-19` | `P2:thai_am:huynh_de:1` | `HARD_FAILURE` | `1 -> 2` | Trine non-eval | `MDC-P2SETS/1#P2-KIAN, P2-KONG, P2-SISHA` | `gemini-4-carbon-high` + `gemini-4-hydrogen-high` | `none` |
| `WAVE23-TRINE-STAGED-10` | `V3-QA-20` | `P2:vu_khuc:phu_the:1` | `HARD_FAILURE` | `1 -> 2` | Trine non-eval | `MDC-P2SETS/1#P2-KIAN, P2-KONG` | `gemini-4-carbon-high` + `gemini-4-hydrogen-high` | `none` |
| `WAVE23-TRINE-STAGED-11` | `V3-QA-21` | `P2:thien_luong:phu_mau:1` | `HARD_FAILURE` | `0 -> 1` | Trine non-eval | `MDC-P2SETS/1#P2-KONG, P2-SHA, P2-SISHA` | `gemini-4-carbon-high` + `gemini-4-hydrogen-high` | `none` |
| `WAVE23-TRINE-STAGED-12` | `V3-QA-22` | `P2:liem_trinh:tat_ach:1` | `NEW_OFFENDER` | `0 -> 1` | Opposite + Trine | `MDC-P2BR/1#P2-BR` | `gemini-4-carbon-high` + `gemini-4-hydrogen-high` | `none` |
| `WAVE23-TRINE-STAGED-13` | `V3-QA-23` | `P2:thai_duong:phu_the:1` | `HARD_FAILURE` | `0 -> 1` | Trine non-eval | `MDC-P2SETS/1#P2-HAO, P2-KONG, P2-SISHA` | `gemini-4-carbon-high` + `gemini-4-hydrogen-high` | `none` |
| `WAVE23-TRINE-STAGED-14` | `V3-QA-24` | `P2:thai_duong:dien_trach:1` | `HARD_FAILURE` | `0 -> 1` | Trine non-eval | `MDC-P2SETS/1#P2-KONG, P2-SISHA` | `gemini-4-carbon-high` + `gemini-4-hydrogen-high` | `none` |
| `WAVE23-TRINE-STAGED-15` | `V3-QA-25` | `P2:huu_bat:tu_tuc:1` | `NEW_OFFENDER` | `0 -> 1` | Opposite + Trine | `MDC-SUPCTX/1#SUP-EX1, SUP-ZONE` | `gemini-4-carbon-high` + `gemini-4-hydrogen-high` | `none` |
| `WAVE23-TRINE-STAGED-16` | `V3-QA-26` | `P2:van_khuc:thien_di:1` | `NEW_OFFENDER` | `0 -> 1` | Opposite + Trine | `MDC-SUPCTX/1#SUP-EX1, SUP-ZONE` | `gemini-4-carbon-high` + `gemini-4-hydrogen-high` | `none` |

All `16/16` staged revisions preserve `sourceRevision` bit-for-bit, pass `validPublicEditorial`, `validPublicContent`, `!rightsWordingIn`, Rule G `personalPredictionHits` delta `<= 0`, and pass **both** PR #968's tightened `trineDisclosureFindings` and `main`'s original `trineDisclosureFindings` (`0` hard failures, `0` new offenders). Each unit is backed by `4` live `ENGINE_CAST` chart witnesses (`64` total via `castLocalChart`: `positiveClean`, `positiveWithTrineAdverse`, `negativeTriggerOrOpposite`, `negativeConditionNotMet`).

---

## 4. Five-Point Anti 1 Handoff

1. **Handoff Point 1 — PR #968 Disposition & Rebase:**
   Merge/keep commit `5b8c1ec8`'s tightened `trineDisclosureOf` logic in [`v3TrineDisclosure.test.mjs`](../../../../backend/test/v3TrineDisclosure.test.mjs) (`25` false positives legitimately cleared, `0` false negatives), rebase `origin/anti1/phase5-backend-test-fixes` cleanly onto `origin/main` (`d822dc7b`), and never expand `v3TrineDisclosureBaseline.json` beyond `75`.
2. **Handoff Point 2 — Post-Release QA Findings (`V3-QA-11..26`):**
   Record fresh independent `b3.v3-qa-finding/1` (`defect_confirmed`) reports for the `16` current released digests in `docs/knowledge/releases/v3-interpretation-units/qa-findings/` and register `V3-QA-11..26` in [`v3Revisions.js`](../../../../backend/src/knowledge/v3Release/v3Revisions.js) (since all `16` units hold `approved` decisions on their current `baseDigest`).
3. **Handoff Point 3 — `REVISIONS-33.json` Registration & Zero Definition Mutation:**
   Land `workstreamA07StagedRemediations.stagedRevisions33Payload` as `docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-33.json` (preserving `REVISIONS-32` for `M3:menh:that_sat:19`); `sourceRevision` and `servedUnder` remain invariant on all `16` records, and `none` require a new Owner Decision to repair prose disclosure.
4. **Handoff Point 4 — Fresh `b3-release-policy/3` Editorial Reviews:**
   Ensure both `carbon-high-editorial` (`gemini-4-carbon-high`) and `hydrogen-high-editorial` (`gemini-4-hydrogen-high`) profiles are present in `ai-reviewers.json` under `OD-REV-DEFAULT-AGY-01`, review each new `candidateContentDigest`, sync `ai-release-ledger.json`, and run `buildV3Release.mjs --write` + `v3TrineDisclosure.test.mjs`.
5. **Handoff Point 5 — Remaining `75` Baseline Offenders (`BASELINE_CEILING = 75`):**
   Keep tracking the `75` grandfathered `released` baseline entries (`65` missing trine non-evaluation sentence, `10` missing both opposite and trine) for future `V3-QA` shrinkage waves so `v3TrineDisclosureBaseline.json` only shrinks over time.

---

## 5. Verification Commands

```bash
node docs/engineering/release-preparation/editorial-wave23-trine-disclosure-remediation/verify.mjs --check
node --test backend/test/anti2Wave23EditorialTrineRemediation.test.mjs
```
