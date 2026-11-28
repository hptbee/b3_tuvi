# Frontend API handoff (for Codex)

> **Historical handoff:** This document records an earlier API/UI snapshot, not the current feature inventory. In particular, statements below that all interpretation is withheld predate the released V3 contextual-reading flow. For current chart presentation, public/private boundaries and V3 reading behavior, see [Tử Vi frontend chart integration](../tuvi/FRONTEND_CHART_INTEGRATION.md). Historical proposals do not authorize a release or domain change.

Audience: whoever owns `frontend/src`. This document reads the frontend **read-only** and records what the UI can rely on, how fields map to the existing validators, gaps found, and **proposals only**. No route, source or frontend file was changed. Normative details are in [PUBLIC_API_CONTRACT_V1.md](PUBLIC_API_CONTRACT_V1.md); tests that pin them are `backend/test/publicApiContract.test.mjs`.

## 1. What the UI can rely on

1. Every `/api` response is JSON with `Cache-Control: no-store`, including errors, 404, 429 and CORS preflight. Parse the body only after checking `response.status`; a non-2xx body is one of five envelopes (contract section 1) and its text is not contractual.
2. Interpretation is **always** withheld and constant: statements have `prose: null`, empty claim/evidence arrays, `availabilityStatus: "insufficient_evidence"`, `publicInterpretationReleased: false`; topics have `prose: null`; `wholeChart.score: null`; every time capability has `interpretation: null` and `publicFortune: false`. Meanings answer 403 `INTERPRETATION_WITHHELD` for any method. The UI may hard-code the "withheld" presentation; it must not infer "no issues" from `insufficient_evidence`.
3. Structural facts are stable: 12 palaces keyed by branch position (`"1".."12"`), `functionId` set of 12, one Thân overlay statement (`thanOverlay: true`), star ids, `relations` as branch positions.
4. Pinned exact key sets (a missing or extra key is a contract break and fails the backend test): chart root and `normalizedChart`, palace, star instance, statement, star-in-statement, `formulaEvaluations` item, `time`, the ten `capabilities`, topics, the seven answers, combination items.
5. Numbers are always integers (ages, branch positions, `decadeIndex`); ids are strings; `null` is used for "not applicable", never missing keys, inside pinned objects.
6. Quotas: 120 requests/60 s per socket address across charts, analyze, ask, combinations, health. The chart page makes about three calls per chart (generate, analyze, match) and each option change (year branch, minor age, major age) re-calls analyze, so bursts of option changes can exhaust the budget; use the existing debounce/abort and honour `Retry-After` on 429 (already done by `publicApiFailure.js`).

## 2. Field mapping to current frontend code

| Consumer | Endpoint | Fields read | Validator and result |
| --- | --- | --- | --- |
| `App.jsx` (`/la-so`) | `POST /charts/generate` | whole body passed down; error uses `body.details.join('. ') \|\| body.error` | No schema validation. Works with E3 (`details`) and E1 (`error`); a 429 (E4) has `error` as an object, so `err.message` becomes `[object Object]` (see gap G3). |
| `CenterInfo.jsx`, `TuViChart.jsx`, `chartExport.js` | chart | `lunarInfo.{lunarDay,lunarMonth,lunarYear,isLeapMonth,canName,chiName}`; `tuviInfo.{menh,boxes,anSaoMonth,textAmDuong,nguHanhBanMenh,cucInfo,chuMenh,chuThan,thuanLy,cucKhacMenh}` | All present in the contract. Display strings in `boxes[*].majorStars` etc. carry brightness suffixes; `PalaceBox.jsx` re-typesets `(M)`. |
| `CachCucPanel.jsx` | `POST /combinations/match` | sends `tuviInfo.boxes`, `tuviInfo.menh`, `menhChi`; reads `combinations[*].{name,type,description,formula_text,summary,verification_status,disclaimer?,tags?}` | `validCombinations` matches the contract (all required strings are fixed public strings). Unused but available: `catalogId`, `sourceProfile`, `placements`, `evidence`, `gradeStatus`, `certainty`, `identityStatus`, `engineeringState`. The panel shows `summary` text as the only explanatory text; it is the constant "Interpretation withheld..." sentence. |
| `StructuredAnalysis.jsx` | `POST /interpretations/analyze` | sends `{day,month,year,hour,gender,viewYearBranch, minorPeriod?, majorPeriod?}`; reads `statements[*].{statementId,palaceId,functionId,thanOverlay,stars,relations,runtimeMatchStatus,formationConditions,breakingConditions,formulaEvaluations[*].name}`, `time.capabilities.{tieu_han_modern,dai_han_modern,thien_duc,nguyet_duc}` | `validAnalysisBody`, `validMinorResponse`, `validMajorResponse` in `structuredAnalysisContract.js`. All checks agree with the live API for the five cohort inputs and for the minor, major, stem and mutagen options (the backend integration test `structuredAnalysisContract.integration.test.mjs` also feeds real responses to them). |
| `TuViChart.jsx` | `GET /meanings/v2/{star,palace}/...` | status and `code` only | 403 + `INTERPRETATION_WITHHELD` maps to the withheld state via `publicApiFailure.js`. No other meaning content is possible. |
| (none) | `POST /interpretations/ask`, `GET /combinations`, `GET /health` | not consumed | Contract tests cover them; there is no frontend consumer for `/ask`. |

Validator facts confirmed against the API:

- Major age window: the validator accepts `before_first_period` only for `nominalAge < 6` and `after_last_period` only for `nominalAge > 121`. The API closes the window by Cục number (2..6), so the earliest `before` age is 5 and the earliest `after` age is 122; these thresholds are conservative and never reject a real response.
- `validMajorResponse` requires `decadeStartAge - 10*decadeIndex` in 2..6 (Cục number) and `decadeEndAge = decadeStartAge + 9`; both hold.
- Mutagen rows must have exactly the seven keys listed in the contract and appear in the order Lộc, Quyền, Khoa, Kỵ; confirmed.
- The strings `MINOR_PIN`, `MINOR_SOURCE`, `*_COMPATIBILITY` are duplicated constants in the frontend. They match today. If the backend pin changes, the frontend rejects every period response as "invalid analysis" (fails closed). Treat these as a coupled release.

## 3. Gaps found

Severity: **A** = can mislead a user or leak intent, **B** = robustness/consistency, **C** = polish.

| Id | Sev | Finding | Evidence |
| --- | --- | --- | --- |
| G1 | A | `/analyze` statements list `formulaEvaluations` that `/combinations/match` would **not** return. In the cohort every evaluation has `publicInterpretationAllowed: false`, whereas `/match` returns only `structuralMatchAllowed: true` items. The UI shows both under "structural match only", so the same formation name can appear in one panel and not in the other, with `sourceProfile`/`engineeringState` metadata (`VARIANT`, `tan-bien-xung`) the UI does not explain. | live response, `publicAnalysis.js` passes `formulaEvaluations` through |
| G2 | A | Brightness is an **engine convention** (Tân Biên table, school `vn-tam-hop-default`) but the UI prints it as fact: `độ sáng M`, with the same `(M)` already in `displayName`. Statement stars have no `brightnessLabel`. Tứ Hóa (`tuHoa`) is P-VN-EDITORIAL and is not labelled anywhere. | `StructuredAnalysis.jsx` line 62; contract section 4 |
| G3 | B | **Confirmed.** 429 is the only error whose `error` is an object (E4) on charts/analyze/ask/combinations. `App.jsx:146` (on `ce214d8`; `:150` before #155) builds `new Error(body.error)` (after `body.details?.join`), so a rate-limited chart page shows `[object Object]`. This happens for both the backend 429 and the nginx `@rate_limited` 429, which return the same E4 object envelope. The fix is frontend-owned (Codex): render `typeof body.error === 'string' ? body.error : body.error?.message`, or reuse `publicApiFailure.js` (P3-UI). `StructuredAnalysis` is fine (`publicApiFailure.js` keys on status). `CachCucPanel` swallows all errors. | `App.jsx` line 146 on `ce214d8`; `numerologyRateLimit.js` |
| G4 | B | Five error envelopes (E1..E5) with only some carrying `code`. Parse failures, 413 and chart validation have no machine code, so the UI can distinguish them only by status and message text. | contract section 1 |
| G5 | B | `/combinations/match` never returns 4xx: bad boxes, `menhIndex` 13, unknown `sourceProfile` all give `200 {count:0}`. The panel then shows "no formations" for a malformed chart, indistinguishable from "none apply". It is also a client-supplied-chart endpoint (the only one). | `combinationRoutes.js`; probe |
| G6 | B | `/ask` silently maps an unknown `topic` to `menh` and gives `statementId: palace:menh`. | `questions.js` |
| G7 | B | **RESOLVED** (backend commit `0d1c132`): the public `time.research` block now keeps status enums only; `reviewedExcerpt` and `annualStarExcerpt` repository paths are removed and the contract test value-scans every public string for repository locators. No UI consumer was affected (`structuredAnalysisContract.js` does not read `research`). | `publicAnalysis.js` |
| G8 | C | Chart response is ~47 KB and duplicates every star twice (`tuviInfo.boxes` strings and `normalizedChart.palaces[*].stars`) plus `byStarId`. The UI only reads `tuviInfo`/`lunarInfo`. | live size |
| G9 | C | `normalizedChart` can be `null` in the contract (normalization failure) but no consumer checks it; harmless today because none reads it. | `chartRoutes.js` |
| G10 | C | `/api/health` reports `database: "disconnected"` when SQLite is not initialised (the chart and analysis routes do not need it) and shares the throttled budget. | `app.js` |
| G11 | C | A weak `ETag` accompanies `no-store`; harmless, but proxies may treat the pair inconsistently. | headers |
| G12 | C | Dates before 1200-01-31 or after 2199-12-31 are rejected; the client `validateBirthInput` must stay aligned (not re-verified here; frontend read-only). Calendar V4 narrows the range to 1960-01-01..2199-12-31 (§7). | `chartInput.js` |
| G13 | B | **Blocked, not exposed (sprint Domain Expansion and Time Analysis V2, Worker F).** The lưu niên Thái Tuế palace pointer (`luuThaiTuePosition`, profile `quanshu-ming-qing-year-branch-palace-v1`) is not in `/analyze`. The caller-supplied branch path is source-backed (TEMPORAL_SOURCE_VALIDATION_V2 TSV-05, TSV-09, TSV-01 SUPPORTED), and a public analogue exists (`thien_duc`, `nguyet_duc`). What is missing is authority: ruling E-A9-04 states that activation or exposure of the positional viewing-year pointer is REQUIRES_POLICY_CHANGE (TEMPORAL_STRUCTURE_V1 section 4 repeats it), and the anchor choice for lưu niên stays an owner decision (three incompatible anchors; TEMPORAL_STRUCTURE_V1 section on monthly layer). TSV-01 also rests on 12 year headings plus one worked example, not a stated general sentence. Dated views are excluded in any case (TSV-07 and TSV-13 to TSV-15 carry calendar conventions and windows). **Who decides:** the project owner (policy change under E-A9-04), with the domain reviewer for the anchor. **What Codex should do now:** nothing; do not look for `luu_thai_tue` or `luu_nien` data. `capabilities.luu_nien` stays `{status:"blocked"}` and `research.luu_nien` stays `BLOCKED_SOURCE`. If the owner approves later, the planned shape is an additive `time.capabilities.luu_thai_tue` driven only by `viewYearBranch`, projecting `id, status, profile, branch, palaceId, functionId, interpretation: null`; it is a palace position, never a fortune. | `backend/test/publicApiContract.test.mjs` (guard test), E-A9-04 |

## 4. Proposals (smallest safe API change each; none applied)

Each is additive or presentation-neutral, keeps pinned keys backward compatible unless stated, and would need a backend change plus updates to the contract and `publicApiContract.test.mjs`. Owner decision is required for P1 (P5 is done).

| Id | Addresses | Proposal | Rationale and risk |
| --- | --- | --- | --- |
| P1 | G1 | In `publicAnalysis`, drop `formulaEvaluations` items whose `publicInterpretationAllowed` is `false` (or add `structuralMatchAllowed` and let the UI filter). | Aligns the two surfaces with the rule already used by `/match`. Removes `engineeringState`/`sourceProfile` exposure for non-displayable formations. Breaking for any consumer showing them; the current UI would simply list fewer names. |
| P2 | G2 | **No API change needed for labelling.** UI: caption brightness and Tứ Hóa as "theo quy ước của hệ thống (bảng Tân Biên)" / "quy ước biên tập", keep `displayName` as is, and prefer `brightness` code only when `brightnessStatus === "known"`. If a label is wanted in `/analyze`, add `brightnessLabel` to the statement star (additive). | Convention is stated in the contract; the field already exists on `/charts/generate`. Additive key changes the pinned star key set (update test). |
| P3 | G3, G4 | UI: render only `typeof body.error === 'string' ? body.error : body.error?.message`, or reuse `publicApiFailure` for the chart page. API (optional, additive): add `code` to E1 responses (`INVALID_JSON`, `PAYLOAD_TOO_LARGE`, `INVALID_INPUT`) and to E3 (`INVALID_INPUT`). | The UI fix alone solves G3 with no backend risk. Adding `code` keeps `error` strings unchanged. |
| P4 | G5 | Return 400 `{error, code:"invalid_combination_input"}` when `boxes` is not an object with 12 palaces or `menhIndex` is outside 1..12; keep 200 for unknown `sourceProfile` (or make it 400 too). Alternative with zero API change: the UI skips the call unless the chart has 12 boxes. | Makes "malformed" distinct from "no match". Existing tests (`combinationRoute.integration.test.mjs`) pin leniency, so they would need updating; hence flagged as a decision. |
| P5 | G7 | **DONE.** `time.research` reduced to status enums without file paths (`0d1c132`). | Resolved on `claude/backend-domain-sprint`. |
| P6 | G6 | Return 400 `{ok:false,error:"unknown_topic",prose:null}` for an unknown non-empty `topic`. | Prevents a wrong-statement answer. No UI consumer today, so lowest priority. |
| P7 | G8 | Add an opt-out such as `?compact=1` (or a separate field list) to omit `byStarId` and duplicated lists; or document that the UI should not cache the full payload. | Size/latency only; defer until measured. |
| P8 | G10 | Document or provide a probe that does not use the public budget (already listed as a deployment requirement in [PUBLIC_API_COMPATIBILITY.md](PUBLIC_API_COMPATIBILITY.md)). | Operational, not a contract change. |

Recommended order for Codex: P3-UI and P2-UI first (frontend only, no coordination), then raise P1 and P4 with the owner before any backend change.

## 5. How to keep this honest

- Any frontend validator change that accepts something new should be mirrored by a contract entry; any backend change that alters a pinned key set must fail `publicApiContract.test.mjs` first.
- Do not assert on computed values in UI tests derived from this API (star placements, ages, branches); the contract pins shapes only and the engine conventions can change by owner decision.
- Registration: `backend/scripts/runTests.mjs` and `docs/engineering/TEST_FIXTURES.md` registration for `publicApiContract.test.mjs` is already done by the integrator.
- The contract test pins HTTP status, machine `code` and key shapes, not message wording, so UI copy changes do not interact with it.

## 6. E2E status

Four Playwright specs failed identically on `main` at `760c76b` and on this branch: `meaning-dialog.spec.js:13` and `:40`, `chart.spec.js:38`, `modern-minor-placement.spec.js:69`. They asserted older Vietnamese error strings that the UI had replaced with locally owned messages (`publicApiFailure.js`). #155 (Codex, merged as `ce214d8`) updated those specs. This branch merged with `ce214d8`, run in an isolated clone on separate ports, passes 60/60. The API behaviour those specs exercise (403 `INTERPRETATION_WITHHELD`, error envelopes) is unchanged and covered by `publicApiContract.test.mjs`.

## 7. Calendar V4 (versioned contract)

Normative text: [PUBLIC_API_CONTRACT_V1](PUBLIC_API_CONTRACT_V1.md) §11. Convention specification: [B3_CALENDAR_CONVENTION_V1](calendar/B3_CALENDAR_CONVENTION_V1.md). Owner decisions: [OD_CALENDAR_V4_DECISION_RECORD](../planning/OD_CALENDAR_V4_DECISION_RECORD.md). The backend implements it; Codex owns every UI change. This section gives facts and suggestions, not frontend code.

### 7.1 What changes for the UI

| Topic | Contract | UI consequence |
| --- | --- | --- |
| Supported range | **1960-01-01 to 2199-12-31**, a Gregorian civil date in Vietnam time (UTC+7). The range is whole years. | `birthInput.js` (`BIRTH_RANGE_TEXT`, the 1200 year bound, the 31/01/1200 rule) and the `BirthForm.jsx` year `min` still say 1200..2199. Aligning them to 1960..2199 closes G12 for Calendar V4. Numerology keeps its own 1200..2199 range and is not affected. |
| Convention label | `b3-vietnamese-utc7/v1` | It can be shown as a caption; it should not be translated into a historical claim. |
| Out-of-range error | `400 { error, code: "DATE_OUT_OF_SUPPORTED_RANGE", details: string[] }` on `/charts/generate` and `/analyze`. `code` is present if and only if the input is a well-formed proleptic Gregorian date (safe-integer fields, the day exists) outside 1960-01-01..2199-12-31. Other validation errors stay plain E3 without `code`. | Branch on status 400 plus `code`. `details` stays a string array, so the chart page's current `details.join` keeps working. `/ask` returns E5 `{ ok: false, error: 'analysis_failed', prose: null, code: 'DATE_OUT_OF_SUPPORTED_RANGE' }` for the same dates. |
| Success block | Additive root key `calendar: { convention, certainty: "COMPUTED" \| "BOUNDARY_UNCERTAIN", reason: null \| "NEW_MOON_NEAR_LOCAL_MIDNIGHT" \| "PRINCIPAL_TERM_NEAR_LOCAL_MIDNIGHT" }` on `/charts/generate` and `/analyze`. | Optional to display. The current validators ignore unknown root keys, so nothing breaks if it is not read. |
| Changed dates | 4 spans, 120 dates, lunar values differ from the previous converter: 1961-05-14..06-12, 1964-10-05..11-03, 1965-02-01..03-02 (Tết 1965 is now 1965-02-01) and 1967-12-01..12-30. In addition, 2054-05-07..06-05 (30 dates) now returns the best astronomical estimate and is flagged `BOUNDARY_UNCERTAIN`. Nothing else changed. | A chart for these dates differs from one produced before Calendar V4. Any saved export or screenshot from before is stale. |
| Flagged dates | 1,139 dates (37 month-long spans: one in 1967, the rest in 2031–2199) carry `BOUNDARY_UNCERTAIN`. Their values equal the previous converter's except 2054-05-07..06-05 (best estimate). The public time overlay is not gated by the flag; show the notice alongside any time placement. | Candidate for a small notice (7.2). |

### 7.2 Public-safe display suggestion (for Codex to adapt)

These are suggestions for wording and placement, not requirements. Keep them neutral:
- no mention of ephemerides, margins, research files, regions or "the old converter";
- no suggestion that the chart is wrong or that the user should pick a different date.

- **Always (optional).** Show a quiet caption near the lunar date, for example: "Âm lịch theo quy ước lịch Việt Nam hiện hành (múi giờ UTC+7)." Do not print the raw label `b3-vietnamese-utc7/v1` as primary text. If shown at all, it belongs in a detail or tooltip.
- **When `certainty === "BOUNDARY_UNCERTAIN"`.** Show a non-alarming notice next to the lunar date, for example: "Ngày sinh này rơi đúng lúc trăng mới (sóc) gần nửa đêm, nên ngày âm lịch có thể lệch một ngày tùy cách tính thiên văn. Lá số được lập theo quy ước của hệ thống." Use the same notice for both `reason` values. Do not show the reason code itself.
- **When `code === "DATE_OUT_OF_SUPPORTED_RANGE"`.** Show a field-level message on the year or date, for example: "Hệ thống hiện hỗ trợ ngày sinh dương lịch từ 01/01/1960 đến 31/12/2199." Avoid wording that implies the date is invalid in itself.
- **Do not** compute or display an alternative lunar date client-side, and do not infer certainty from the date. The flag comes only from the API.

### 7.3 Order of work for Codex

1. Align the client range (`birthInput.js`, `BirthForm.jsx`) to 1960..2199 once the backend change ships. Until then the API still accepts 1200..2199.
2. Handle `DATE_OUT_OF_SUPPORTED_RANGE` (E3 plus `code`) in the chart page and in `StructuredAnalysis`.
3. Optionally render the `calendar` block per 7.2.

E2E specs that assert the old 1200 bound or its messages need updating with step 1.
