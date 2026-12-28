# Public API contract V1 (Tử Vi routes)

This contract covers the public Tử Vi routes mounted by `backend/src/app.js`. See [CURRENT_STATUS](../planning/CURRENT_STATUS.md) for release and deployment status. API behavior and software tests do not establish domain accuracy.

Companions: [security boundary](PUBLIC_API_SECURITY.md) (why fields are withheld), [reader compatibility and quota configuration](PUBLIC_API_COMPATIBILITY.md), [frontend handoff](FRONTEND_API_HANDOFF.md) (UI mapping, gaps, proposals). The internal meaning schemas in [MEANING_API_V2_CONTRACT.md](MEANING_API_V2_CONTRACT.md) are **not** public: those routes return 403 (section 3).

## 1. Conventions that apply to every route

| Topic | Contract |
| --- | --- |
| Base path | `/api`. Anything else under `/api` that is not listed returns 404 `{error, code:"NOT_FOUND"}`. Paths **outside** `/api` (including `/`) also end in a terminal JSON 404 with the same constant body, never Express's HTML `Cannot GET /<path>`, and the path, method and query are never echoed. |
| Transport | JSON only. Requests: `Content-Type: application/json`, default body limit **256 KiB** (413 above). Structural synthesis uses an 8 KiB parser and V3 handlers also check serialized request size. Responses: `application/json; charset=utf-8`. |
| Response headers | Every response, including errors, 429, CORS preflight and the non-`/api` 404, carries: `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, `Cross-Origin-Resource-Policy: same-site`, `Cache-Control: no-store`. CORP `same-site` blocks no-cors embedding from other sites; CORS-mode reads by the SPA are governed by the CORS row below. |
| Caching | Every response, including errors, 429 and CORS preflight, carries `Cache-Control: no-store`. A weak `ETag` is also emitted by Express; consumers must not rely on it (a conditional request still returns 200 with a body in practice). |
| CORS | `Access-Control-Allow-Origin: *`. No cookies, no credentials, no authentication. Preflight (`OPTIONS`) returns 204 and is exempt from the rate budget. |
| Statelessness | Nothing about a request is stored. Calculation routes are pure functions of the body (same body, byte-identical response). The server computes the chart itself; client-supplied charts or analyses are rejected (`/analyze`, `/ask`) or treated as untrusted input (`/combinations/match`). |
| Unknown request fields | Ignored. They cannot enable internal, preview, role or release behaviour (tested with forged `includeInternal`, `claims`, `role`, `approved`, auth-like headers). |
| Rate limit | One shared budget for all non-numerology routes: **120 requests / 60 s per socket address** (`API_RATE_LIMIT`, `API_RATE_WINDOW_MS`; process-local; forwarded headers are ignored). Every response carries `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` (epoch seconds). Over budget: 429 with `Retry-After` (seconds) and the E4 envelope. Numerology has its own limiter and is not charged twice. See [PUBLIC_API_SECURITY.md](PUBLIC_API_SECURITY.md). |
| Privacy | Birth data and names are never persisted or logged (logs contain a fixed route/operation label). `/analyze` and `/ask` do not echo the name. `/charts/generate` echoes the caller's own input in `normalizedChart.input`. Error bodies never echo request data and never contain HTML or stack traces. |
| Request id | An `x-request-id` header of at most 80 characters is echoed back; longer values are dropped. |
| Versioning | There is no version segment. Compatibility rules are in section 9. |

### Error envelopes

Five shapes exist today. All are JSON, `no-store`, and free of request data.

| Id | Shape | Where |
| --- | --- | --- |
| E1 | `{ error: string }` | malformed JSON (400 `JSON không hợp lệ`), oversize body (413 `Dữ liệu gửi lên quá lớn`), `lunar` conversion failure (400), `POST` handler 500s (`Lỗi tính toán lá số`, `Lỗi đối chiếu cách cục`, `Lỗi phân tích lá số`, `Lỗi hỏi đáp lá số`) |
| E2 | `{ error: string, code: string }` | 404 `NOT_FOUND`; 404 `STAR_NOT_FOUND` (section 12); 403 `INTERPRETATION_WITHHELD`; 400 from `/analyze` (`client_chart_rejected`, `invalid_minor_period`, `invalid_major_period`, `invalid_view_year_branch`, `knowledge_bundle_invalid`); 415 `UNSUPPORTED_CHARSET`/`UNSUPPORTED_ENCODING`; 400 `INVALID_PATH`/`INVALID_BODY`; 500 `INTERNAL_ERROR` |
| E3 | `{ error: "Dữ liệu lập lá số không hợp lệ", details: string[] }` | birth input validation failure on `/charts/generate` and `/analyze` (messages in section 4) |
| E4 | `{ ok: false, error: { code, message, fields: [] } }` | 429 `RATE_LIMITED` on **all** routes; every numerology error |
| E5 | `{ ok: false, error: string, prose: null }` | `/ask` failures: `unknown_question`, `client_analysis_rejected`, `analysis_failed`, `missing_statement` |

Consumers should branch on **HTTP status first**, then on `code` where one exists (E2/E4), and treat `error`/`message` text as non-contractual display text. The contract test accordingly pins status, `code` and key shape, not message wording (the validation `details` strings in section 4 are advisory display text too).

## 2. Route inventory

| Method and path | Purpose | Success | Section |
| --- | --- | --- | --- |
| `POST /api/charts/generate` | Compute natal chart | 200 chart | 4 |
| `POST /api/interpretations/analyze` | Structured (non-interpretive) analysis plus time capabilities | 200 analysis | 5 |
| `POST /api/interpretations/ask` | One of seven structured answers | 200 answer | 6 |
| `GET /api/combinations` | Formation catalog (identity only) | 200 array | 7 |
| `POST /api/combinations/match` | Structural formation matches for a chart | 200 `{count, combinations}` | 7 |
| `GET /api/stars` | Publication state of the 14 main stars (index) | 200 `{schema, stars[14]}` | 12 |
| `GET /api/stars/:starId` | One star: withheld, or released general content | 200 envelope; 404 `STAR_NOT_FOUND` | 12 |
| `GET /api/supporting-stars` | Publication state of the supporting-star cohort (index) | 200 `{schema, stars[79]}` | 13 |
| `GET /api/supporting-stars/:starId` | One supporting star: withheld, or released general content | 200 envelope; 404 `STAR_NOT_FOUND` | 13 |
| `POST /api/contextual-interpretations` | Contextual V1 | 200 contextual envelope | 14 |
| `POST /api/released-interpretations/v3` | Selected star and palace | 200 selection envelope | 15 |
| `POST /api/released-interpretations/v3/chart` | Readings by palace | 200 chart readings | 15.1 |
| `POST /api/v3/structural-synthesis` | Structural summary, geometry and time | 200 evaluated or held | 16 |
| `ALL /api/meanings/*` | Withheld | 403 always | 3 |
| `GET /api/health` | Liveness | 200 `{status, database, v3Release}` | 8 |
| `/api/numerology/*` | Separate product; own contracts, limiter and E4 envelope | see numerology docs | 8 |
| `/api/test-direct` | Removed | 404 | 3 |

## 3. Explicitly withheld, removed or unavailable

| Item | Behaviour | Test |
| --- | --- | --- |
| Meanings (V1 and V2, every method, any path under `/api/meanings`, case-insensitive) | **403** `{error:"Interpretation content is not publicly released.", code:"INTERPRETATION_WITHHELD"}`. No lookup, no database access, no opt-in parameter, header or role. | yes |
| Interpretation prose | `prose: null` on every statement, topic and answer; `publicInterpretationReleased: false`. | yes |
| Claim linkage | `claimIds`, `claimApplicability`, `ruleEvidence`, `sourceReferences`, `supportingEvidence`, `contradictoryEvidence` are always `[]`. No claim id, locator, approval, grant, release-permission or experimental metadata appears anywhere in tested responses. | yes |
| Availability | Constant: `availabilityStatus: "insufficient_evidence"`, `limitations: ["public_interpretation_withheld"]` per statement. The value is **not** evidence that a chart is unremarkable. | yes |
| Whole-chart score | `wholeChart.score: null`; each topic has `limitations` containing `no_numeric_life_score`; `suc_khoe` also `not_a_medical_or_life_event_conclusion`. | yes |
| Time fortune | `time.interpretation: null`; every capability that can carry it has `interpretation: null`, `publicFortune: false`, `interpretationStatus: "blocked"` (never `true`/released). Blocked stubs: `tieu_han`, `luu_nien`, `luu_tinh`, `tu_hoa_han`. | yes |
| Repository locators | `time.research` carries status enums only; no repository path or excerpt file name appears in any public string. | yes |
| Combination prose | Catalog `description`, `formula_text`, `summary`, `disclaimer` are fixed public strings; `interpretationReleased: false`; `expertVerified: false`; `tags: []`. | yes |
| `/api/test-direct` | 404 in every environment. | yes |

## 4. `POST /api/charts/generate`

### Request

| Field | Type | Bounds |
| --- | --- | --- |
| `day`, `month`, `year` | integer, or integer string (`^-?\d+$`, trimmed) | real Gregorian date from **1960-01-01** through **2199-12-31** |
| `hour` | integer or integer string | 0..23 (clock hour; 23 and 0 both map to Tí) |
| `gender` | integer | `1` male, `-1` female. No other value. |
| `name` | optional string, `null` or `""` | trimmed length at most 100 |

**Calendar V4 (section 11):** the date bound narrows to 1960-01-01..2199-12-31, with `code: "DATE_OUT_OF_SUPPORTED_RANGE"`. The response gains a `calendar` block, and the calendar convention becomes `b3-vietnamese-utc7/v1`.

Floats, booleans, arrays and objects are not integers. A non-object body (array, string, `null`) is E3 with `details: ["Thiếu dữ liệu lập lá số"]`.

Validation messages (E3 `details`, Vietnamese, may contain several): `Ngày dương lịch không tồn tại`; `Ngày sinh dương lịch phải từ 01/01/1960 đến 31/12/2199` (section 11.2); `Giờ phải là số nguyên từ 0 đến 23`; `Giới tính phải là 1 (nam) hoặc -1 (nữ)`; `Họ tên phải là chuỗi`; `Họ tên tối đa 100 ký tự`.

### Response 200 (top level, exactly four keys)

| Key | Type | Notes |
| --- | --- | --- |
| `lunarInfo` | object | `lunarDay` int 1..30, `lunarMonth` int 1..12, `lunarYear` int, `isLeapMonth` bool, `canName` string, `chiName` string, `canIndex` int 0..9, `chiIndex` int 1..12 (`chiName` = `BRANCHES[chiIndex-1]`, Tí first). Calendar convention, see below. |
| `tuviInfo` | object | Raw engine output (legacy shape, kept for the chart UI and `/combinations/match`). |
| `calendar` | object | Calendar convention, certainty and boundary information (section 11.3). |
| `normalizedChart` | object or `null` | Domain model; `null` only if normalization fails (not observed). |

`tuviInfo`: `menh` int 1..12 (branch index), `than` int 1..12, `cucInfo` string (`"... cục"`), `boxes` object keyed `"1".."12"`, `nguHanhBanMenh`, `textAmDuong`, `thuanLy`, `cucKhacMenh`, `chuMenh`, `chuThan` (strings), `anSaoMonth` int, `isLeapMonth` bool, `schoolId` string (`"vn-tam-hop-default"`), `luuHaTable` string (`"t1-tan-bien-8-31"`: the Lưu Hà birth-stem table that placed the star, [OD-CALC-LH-01](../planning/OD_CALC_LH_01_DECISION_RECORD.md); additive since 2026-10-29). Each box: `cungName` string (function label such as `MỆNH`, `PHU THÊ`, possibly `MỆNH / THÂN`), `chiName`, `fullCanChi`, `majorStars`/`goodStars`/`badStars` string arrays (**display strings that embed brightness, e.g. `"Thất Sát (M)"`**), `daiHan` int, `trangSinh` string, `isTuan` bool, `isTriet` bool, `thang` int (the normalizer also accepts an optional `minorStars` list, but the engine does not currently emit it).

`normalizedChart` (exact key set): `ok` true, `version` 1, `schoolId`, `input {name,day,month,year,hour,gender}` (echo; `name` is `""`/`null` when absent), `lunar {lunarDay,lunarMonth,lunarYear,canIndex,chiIndex,canName,chiName,isLeapMonth}`, `menhPalaceId` string `"1".."12"`, `thanPalaceId`, `cuc {name, number}` (number int 2..6), `banMenh`, `amDuong`, `thuanLy`, `cucKhacMenh`, `chuMenh`, `chuThan`, `anSaoMonth`, `palaces[12]`, `byStarId`, `unknownStars[]` (empty for current catalog).

Palace (exact keys): `id` string `"1".."12"` (**earthly-branch position, not function**), `branchId` int, `branchName` string, `functionId` (one of `menh phu_mau phuc_duc dien_trach quan_loc no_boc thien_di tat_ach tai_bach tu_tuc phu_the huynh_de`), `functionLabel`, `functionStatus` (`known`), `isThan`, `isMenh` bool, `daiHan` int, `trangSinh`, `isTuan`, `isTriet`, `fullCanChi`, `thang`, `stars[]`. Thân is an overlay flag on a function palace, never a 13th palace.

Star instance (exact keys): `instanceId` string, `starId` string (stable snake_case id), `canonicalName`, `displayName` (includes `(M)`-style suffix when brightness is known), `status` (`known`), `category` (`chinh_tinh` `phu_tinh` `tu_hoa`), `list` (`major` `good` `bad`; `minor` reserved), `palaceId`, `brightness` (`M V Đ B H` or `null`), `brightnessStatus` (`known` `none` `unparsed`), `brightnessLabel` (`Miếu Vượng Đắc Bình Hãm` or `null`; null iff `brightness` null), `element` (string or `null`), `elementStatus` (`known` `unknown`), `association` (`null` or `{type:"tu_hoa", sourceStarId, sourceName, status:"same_palace"|"unresolved"}`).

`byStarId`: `{ [starId]: [{instanceId, palaceId, brightness, list}] }`.

### Structural facts versus engine conventions

| Field(s) | Class | Basis |
| --- | --- | --- |
| Star membership per palace, palace function order, `isTuan`, `isTriet`, `menh`, `than`, `cuc`, `daiHan` labels | Engine output (deterministic) | Computation under the default school `vn-tam-hop-default` (chủ Mệnh by year branch, Phá Toái, Đường Phù, leap month day-15 rule, late-Tí hour keeps solar date, etc.; see `backend/src/engine/schoolProfile.js`). Other schools would place some stars differently. |
| `brightness`, `brightnessLabel`, `(M)` suffixes | **Engine convention** | Runtime table equal to the Vietnamese source table (Tân Biên), selected as `vn-tam-hop-default`. Source tables disagree on some cells; see [BRIGHTNESS_PROFILES.md](BRIGHTNESS_PROFILES.md). Not a source-neutral fact. UIs should present it as the engine's convention. |
| `association` (Tứ Hóa), Hóa star placement | **Editorial convention P-VN-EDITORIAL** | Table in `tuHoaMap.json`; Canh Khoa/Kỵ, Tân Quyền, Nhâm Khoa are recorded as convention choices ([CALCULATION_AUDIT.md](quality/CALCULATION_AUDIT.md) H-1). |
| `lunarInfo` and all lunar fields | **Calendar conventions** | Solar to lunar conversion fixed to UTC+7 (`Asia/Ho_Chi_Minh`); leap-month handling per school; valid only 1960-01-01 to 2199-12-31. |
| `than`, `menh` indexes, branch relations (`tamHop`, `xungChieu`, `giap`, `tamPhuongTuChinh`) | Structural geometry | Fixed arithmetic on the 12 branch positions. |

## 5. `POST /api/interpretations/analyze`

### Request

The chart fields of section 4 (same validation, same E3), plus optional:

| Field | Type | Bounds |
| --- | --- | --- |
| `viewYearBranch` | string; `null`/`""` = absent | Any string accepted. One of the 12 names (`Tí Sửu Dần Mão Thìn Tị Ngọ Mùi Thân Dậu Tuất Hợi`) places Thiên Đức / Nguyệt Đức; others give `reason: "unknown_year_branch"`. A non-string is 400 `invalid_view_year_branch`. |
| `minorPeriod` | `{profile, nominalAge}` exactly these two own keys | `profile` = `iztro-pinned-age1-sex-triad`; `nominalAge` integer 1..120. Present but invalid (including `null`) is 400 `invalid_minor_period`. |
| `majorPeriod` | `{profile, nominalAge}` exactly these two own keys | `profile` one of `iztro-pinned-menh-cuc-decadal`, `...-stem`, `...-mutagen`; `nominalAge` integer 1..125. Invalid is 400 `invalid_major_period`. |
| `normalizedChart` | forbidden | Presence (any value) is 400 `client_chart_rejected`. |

`nominalAge` is **caller supplied**; the server derives no age and applies no calendar boundary (`ageDerivation: "not_applied"`).

### Response 200 (exact root keys)

`ok` true, `usage` `"structured_analysis"`, `schoolId`, `chartSource` `"server"`, `palaceFunctions` (12 function ids in fixed order), `palaceCount` 12, `statements[13]`, `time`, `wholeChart`.

**Statement** (13 = 12 physical palaces + 1 Thân overlay with `thanOverlay: true`, `statementId` `"than:<branch>"`, `topic` `"than"`): exact keys `statementId` (`"palace:<functionId>"`), `palaceId` (branch position string), `functionId`, `topic`, `thanOverlay`, `schoolId`, `stars[]`, `coLocatedStarIds[]`, `markers {tuan, triet}`, `relations {tamHop[2], xungChieu, giap[2], tamPhuongTuChinh[4]}` (branch positions as ints), `formulaEvaluations[]`, `runtimeMatchStatus` (`matched`/`not_matched`), `formationConditions` (`unknown`), `breakingConditions` (`not_implemented`), the six always-empty arrays, `availabilityStatus`, `limitations`, `prose`, `publicInterpretationReleased`, `usage`.

Star in a statement: `starId`, `displayName` (with brightness suffix), `list`, `brightness`, `brightnessStatus`, `tuHoa` (`null` or `{type, sourceStarId, sourceName, status}`; engine convention P-VN-EDITORIAL). It carries no `brightnessLabel`, `category` or `element`.

`formulaEvaluations[]` item (exact keys): `catalogId`, `name`, `sourceProfile` (e.g. `tan-bien`, `modern-108s`: formation conventions are source scoped), `formulaVersion` (`s9-v1`), `formationStatus` (`matched`), `gradeStatus` (`not_applicable` `not_certified` `met` `not_met`), `identityStatus`, `engineeringState`, `publicInterpretationAllowed` (bool), `expertVerified` (always `false`). A matched formation is a structural fact under that profile, not a prediction.

**`time`** (exact keys): `ok`, `usage` `"natal_annotation_only"`, `natalDecadeLabels[12] {palaceId, functionId, daiHan}`, `capabilities`, `interpretation: null`, `research`, `boundaries {timezone:"Asia/Ho_Chi_Minh", leapMonthFortune:"not_evaluated", genderEffect:"not_evaluated", ageConvention:"not_approved"}`.

`capabilities` has exactly ten keys:

| Key | Shape |
| --- | --- |
| `dai_han_label` | `{status:"read_existing_natal_annotation", interpretation:"not_approved", fortuneFormula:"not_applied", reason}` |
| `tieu_han`, `luu_nien`, `luu_tinh`, `tu_hoa_han` | `{id, status:"blocked", reason:"no_approved_formula", interpretation:null}` |
| `leap_month_fortune` | `{id, status:"not_applied", reason, interpretation:null}` |
| `thien_duc`, `nguyet_duc` | closed fields `publicFortune:false, interpretation:null, interpretationStatus:"blocked"`, plus `id`, `status` (`not_applied` or `branch_placed`), `reason` (when not applied), `branch`, `branchPlacement`, `palaceMapping`, `palaceId`, `functionId`, `functionLabel`; when placed also `profile:"ziwei-quanshu-wikisource-juan2"`, `convention:"hko-earthly-branch-forward"`. A branch placement, not a fortune. |
| `dai_han_modern` | `id, profile, nominalAge, sourceId, sourcePin, ageInput:"caller_supplied", ageDerivation:"not_applied", calendarCompatibility, branch, branchPlacement, palaceMapping, palaceId, functionId, functionLabel, decadeIndex, decadeStartAge, decadeEndAge, publicFortune:false, interpretation:null, interpretationStatus:"blocked", boundaries{...}, status, reason`. `status`: `not_applied` (`missing_explicit_profile_and_nominal_age`, `invalid_major_period`, `before_first_period`, `after_last_period`), `blocked` (`modern_*_not_approved`, `invalid_chart`), `branch_placed`. Stem profile adds `heavenlyStem`, `stemPlacement`. Mutagen profile adds `mutagenScope:"natal_physical_palaces"`, `mutagenPlacement`, `mutagens[4]` of `{mutagenId, mutagenLabel, sourceStarId, sourceStarName, palaceId, functionId, functionLabel}` (order Lộc, Quyền, Khoa, Kỵ). `decadeEndAge = decadeStartAge + 9`. |
| `tieu_han_modern` | same family as above for the minor profile; when placed adds `birthYearBranch`, `birthYearBranchSource:"server_natal_lunar_year"`. |

These are branch/palace placements under the pinned `iztro-modern-software` source (`sourceId`, `sourcePin`); they are **not** full astrolabe computations and carry no fortune meaning.

**Not exposed:** the internal lưu niên Thái Tuế pointer (`luu_thai_tue`) is deliberately absent from `time.capabilities` and from `research`. Exposure is a policy change (E-A9-04) that needs the owner; see FRONTEND_API_HANDOFF.md G13. `luu_nien` stays `blocked` / `BLOCKED_SOURCE`. A guard test pins the absence. The contract is unchanged (no version bump).

`research` keeps **status enums only**: `dai_han tieu_han luu_nien luu_tinh tu_hoa_han luu_loc tang_mon thien_duc nguyet_duc` (uppercase tokens such as `BLOCKED_SOURCE`, `BRANCH_PLACEMENT_ONLY`), `blockReason`, `annualStarReasons`, `missingParameters`. The repository excerpt paths (`reviewedExcerpt`, `annualStarExcerpt`) are removed from the public projection because file paths are internal source locators; no public string may contain a repository path (pinned by a value scan in the test). It is diagnostic, not a UI contract.

**`wholeChart`**: `{score: null, topics[8]}`, topic ids in order `ban_than cong_viec tai_chinh gia_dinh hon_nhan quan_he tai_san suc_khoe`; topic keys `topicId`, `statementIds[]` (ids that exist in `statements`), `availabilityStatus: "insufficient_evidence"`, `limitations[]`, `prose: null`.

## 6. `POST /api/interpretations/ask`

Request: the analyze request (no `analysis` key, which is rejected as `client_analysis_rejected`) plus `questionId` and optional `topic` (default `menh`). The answer is computed from the public-projected analysis only. An unknown `topic` silently falls back to `menh`.

| `questionId` | Response 200 keys (all have `ok: true`, `statementId`, `prose: null`) |
| --- | --- |
| `why_menh`, `why_topic` | `availabilityStatus`, `ruleIds` (always `[]`) |
| `which_stars` | `starIds[]` |
| `breaking_checked` | `breakingConditions` (`not_implemented`) |
| `why_contradiction` | `contradictoryEvidence` (always `[]`) |
| `where_is_source` | `sourceReferences` (always `[]`), `missingSource` (always `true`) |
| `why_no_conclusion` | `availabilityStatus`, `limitations` |

Failures are E5 with 400 (`unknown_question` for missing/unknown/non-string `questionId`; `analysis_failed` when the birth input is invalid). Note E5 does not carry E3's `details`.

## 7. Combinations

`GET /api/combinations?type=<cat_cach|dac_biet_cach|hung_bai_cach>&sourceProfile=<string>` returns an **array** (not wrapped). Unknown `type` returns `[]`. `sourceProfile` that a formation lacks yields `sourceProfile: null` for it.

Catalog item keys: `name`, `type`, `catalogId` (string/null), `sourceProfile` (string/null), `formulaVersion` (`s9-v1`), `engineeringState` (`ACTIVE VARIANT DISABLED INTERNAL_ONLY`/null), `identityStatus` (e.g. `SOURCE_SCOPED`, `MODERN_VARIANT`, `NAME_MISMATCH`, ...), `structuralMatchAllowed` bool, `publicInterpretationAllowed` (mirror of the previous; a legacy name that means structural display permission, not prose release), `interpretationReleased: false`, `expertVerified: false`, `verification_status` (`matching_ok` `provisional` `disabled`), the four fixed strings, `tags: []`; optional `_id` only if the catalog row has one.

`POST /api/combinations/match` body `{boxes, menhIndex, menhChi?, sourceProfile?}`: `boxes` is the `tuviInfo.boxes` object from `/charts/generate`, `menhIndex` 1..12. Response `{count, combinations[]}`; each item is the catalog item plus `formationStatus: "matched"`, `gradeStatus`, `certainty` (`rule_match_only` or `unverified`), `placements [{star, starId, palaces[1..12]}]`, `evidence {ruleId, palaceId|null, stars[{starId, palaces}]}`. Only items with `structuralMatchAllowed: true` are returned. `sourceRef`, free text and internal evidence are never exposed.

Leniency (by design, pinned): missing/invalid `boxes`, `menhIndex` outside 1..12 or an unknown `sourceProfile` return **200 `{count:0, combinations:[]}`**, never 400. The client chart is untrusted input; a match only describes that supplied chart.

Formation names and profiles are **source-scoped conventions** (`sourceProfile` says which source's wording and conditions were evaluated); a match is structural, never a prediction.

## 8. Health and numerology

`GET /api/health` returns `{status:"server is running", database:"sqlite"|"disconnected", v3Release}`; `v3Release` reports runtime readiness independently of SQLite and falls back to `"unavailable"` when the runtime lacks a readiness method. Health shares the non-numerology budget, so it is not a robust probe under load ([PUBLIC_API_COMPATIBILITY.md](PUBLIC_API_COMPATIBILITY.md)). `HEAD` works.

`/api/numerology/*` (`GET profiles`, `GET meanings/:metricId/:value`, `POST calculate`) is a separate product with its own limiter and E4 errors (`INVALID_JSON`, `PAYLOAD_TOO_LARGE`, `NOT_FOUND`, validation codes with `fields[]`). The contract test only smoke-checks its envelope and `no-store`; its profile status field is its own domain metadata and is outside this document's "no experimental metadata" guarantee for Tử Vi routes.

## 9. Compatibility rules

1. **Additive only within V1:** new optional keys on objects whose exact key sets are not pinned (`tuviInfo`, box, numerology) and new enum values documented here. Pinned exact-key objects (chart root, `normalizedChart`, palace, star, statement, formulaEvaluation, `time`, `capabilities`, capability stubs, topics, answers, combination items) change only together with this document and `publicApiContract.test.mjs`.
2. **Never relaxed without owner decision:** any withheld field in section 3. Consumers may rely on them being constant; a future release of interpretation must arrive as a new, explicitly versioned field or route rather than by changing these meanings.
3. **Convention labels are part of the value:** changing the brightness table, Tứ Hóa table, school defaults or calendar conventions is a behaviour change that must update the convention notes in section 4 even if keys are unchanged.
4. **Error `code` values and statuses** in section 1 are stable; message text is not. New statuses must keep one of the five envelopes.
5. **Bounds** (year 1960..2199, `nominalAge` ranges, 100-char name, 256 KB body, quota) may only widen after tests are updated; narrowing is breaking.
6. **Deprecation:** keep the old field one release alongside its replacement and list both here.

## 10. Test coverage map

`backend/test/publicApiContract.test.mjs` (26 tests, including the `/api/stars` shapes of section 12, whose full matrix is `backend/test/starRoutes.integration.test.mjs`, and the `/api/supporting-stars` shapes of section 13, whose full matrix is `backend/test/supportingStarRoutes.integration.test.mjs`; 5 cohort inputs including leap month, 23:00 and both date bounds): chart shape and bounds; analysis exact shape, withheld constants and absence of claim ids/locators/approval/experimental metadata (deep key scan plus every claim id from the claim catalog); time-option shapes, ages and typed errors; seven answers; catalog and match DTOs and leniency; meanings 403 across methods and `test-direct` 404; headers, CORS, preflight, request id; privacy (no name echo or logging); 429 envelope and spoof resistance; error-envelope inventory (E1..E5, no request data, no HTML); numerology envelope smoke; hardening headers and terminal JSON 404; `time.research` enum-only block; a value scan for repository locators. Values are never pinned.

## 11. Calendar V4 (versioned contract)

**Status:** contract for the sprint "Calendar V4 + Classical Đại hạn V1". It is implemented on the PR branch (#164). When that PR merges, this section **supersedes** the date bounds and the calendar-convention row in sections 1, 4 and 5; until then, those sections describe `main`.

The basis is:
- the owner decisions OD-CAL-01 to OD-CAL-04 ([OD_CALENDAR_V4_DECISION_RECORD](../planning/OD_CALENDAR_V4_DECISION_RECORD.md));
- the convention specification [B3_CALENDAR_CONVENTION_V1](calendar/B3_CALENDAR_CONVENTION_V1.md);
- the expected-date list [b3-calendar-v1-expected.json](calendar/b3-calendar-v1-expected.json).

### 11.1 Supported range and convention

| Item | Contract |
| --- | --- |
| Supported birth dates | **1960-01-01 to 2199-12-31** inclusive: a Gregorian civil date in Vietnam time (`Asia/Ho_Chi_Minh`, UTC+7). The range is whole years, so a date is out of range exactly when `year` is outside 1960..2199. |
| Convention label | `b3-vietnamese-utc7/v1`. This is the modern Vietnamese lunisolar calendar computed at UTC+7 over the whole range. It is a B3 product convention, not a statement that every region of Vietnam used UTC+7 in every year. |
| Routes | `POST /api/charts/generate` and `POST /api/interpretations/analyze` (both use the shared birth-input validation). `/ask` reuses the analyze validation (section 11.3). |
| Birth hour | Not part of the conversion. A 23:00 birth keeps the entered civil date (late Tí rule, unchanged). The calendar block refers to the entered civil date. |

### 11.2 Error: date outside the supported range

```
400 { "error": "Ngày sinh dương lịch phải từ 01/01/1960 đến 31/12/2199", "code": "DATE_OUT_OF_SUPPORTED_RANGE", "details": [ "Ngày sinh dương lịch phải từ 01/01/1960 đến 31/12/2199" ] }
```

- **When.** `code` is present **if and only if** day, month and year are safe integers, the month is 1–12, the day exists in that month under the proleptic Gregorian leap rule (years 0 and negative included), and the date lies outside 1960-01-01..2199-12-31. Examples: 1959-12-31, 2200-01-01, year 0, year 99999. Anything else is a plain validation error with no `code`: 30 February, non-integers, values beyond 2^53, 1e308. It applies on `/charts/generate` and `/analyze`; `/ask` returns the same code in its E5 failure.
- **Envelope.** This is the E3 envelope with an additive `code`, in line with proposal P3 of the frontend handoff. `error` and `details` keep their E3 meaning.
  - `details` stays a `string[]` of advisory display text, which the current chart page joins.
  - It may also contain messages for other invalid fields in the same request.
  - Wording is not contractual. Branch on status and `code`.
- **Not this code.**
  - A non-existent date inside 1960..2199 (for example 31/02/1990), a non-integer field, or any other validation failure stays plain E3 **without** `code`, unchanged.
  - Dates are never echoed.
- **Supersedes.** The old bound 1200-01-31..2199-12-31 and its messages (`Năm phải từ 1200 đến 2199`, `Ngày dương lịch phải từ 31/01/1200 đến 31/12/2199`) are replaced. This is an owner-approved narrowing (OD-CAL-01; compatibility rule 5).

### 11.3 Success: the `calendar` block

Both success responses gain one root key:

```
"calendar": { "convention": "b3-vietnamese-utc7/v1", "certainty": "COMPUTED" | "BOUNDARY_UNCERTAIN", "reason": null | "NEW_MOON_NEAR_LOCAL_MIDNIGHT" | "PRINCIPAL_TERM_NEAR_LOCAL_MIDNIGHT" }
```

| Field | Contract |
| --- | --- |
| `convention` | Always `b3-vietnamese-utc7/v1` in this version. A different value is a new convention version. |
| `certainty` | `COMPUTED`: the lunar date follows from the convention with every deciding astronomical event outside its error margin. `BOUNDARY_UNCERTAIN`: a new moon or principal term that decides this date lies inside the B3 safety margin around UTC+7 midnight (1 min up to 2025; 10 min after, because ΔT is extrapolated). The returned value is the best astronomical estimate. In the uncertain case the date can shift by a day, and in some spans the leap month or the lunar year changes too (e.g. 2183; Tết 2117/2175/2179/2199). For events close to the margin edge this is a conservative flag, not a likelihood. The chart is still produced under the convention. |
| `reason` | `null` when `COMPUTED`. Otherwise one of the two codes, describing the computation only, not history or interpretation. `PRINCIPAL_TERM_NEAR_LOCAL_MIDNIGHT` applies to no date in V1 but is a valid enum value. |
| Exact key set | Exactly these three keys. |

Where the block appears:
- **`/charts/generate`.** The chart root goes from the original three keys to exactly four (section 4): `lunarInfo`, `tuviInfo`, `normalizedChart`, `calendar`. `lunarInfo`, `normalizedChart.lunar` and everything derived from the lunar date (`tuviInfo`, palaces, stars) follow the convention.
- **`/analyze`.** The root gains the same `calendar` key next to the keys of section 5.
- **`/ask`.** It has no `calendar` block, because its success DTO has no clean slot. An out-of-range date gives the E5 failure `{ ok: false, error: 'analysis_failed', prose: null, code: 'DATE_OUT_OF_SUPPORTED_RANGE' }`, so every public chart entry point refuses the range with the same code.

Every pinned-key change here lands together with `publicApiContract.test.mjs` (compatibility rule 1). No research locator, margin, ephemeris name or internal note appears in public output.

**Dates flagged `BOUNDARY_UNCERTAIN`.** There are 1,139 civil dates in 37 month-long spans:
- one span in 1967 (1967-07-07..08-05);
- 17 spans in 2031–2099;
- 19 spans in 2110–2199.

The full list is in the expected JSON. On these dates the lunar value is the best astronomical estimate (DE441 nominal). It equals the previous converter's value on every flagged date except 2054-05-07..06-05. Only on 4 of them can the lunar year itself differ: 2117-02-01, 2175-01-22, 2179-02-06 and 2199-01-26.

### 11.4 Dates whose lunar value changed against the previous converter

The previous converter (`solarToLunar`) followed UTC+8 before 1968. Under the convention, **4 decided spans (120 civil dates)** change, all before 1968. One further span changes as a flagged best estimate: 2054-05-07..06-05 (30 dates, `BOUNDARY_UNCERTAIN`). There are none in 2101–2199.

| Civil dates | Previous lunar value (first → last day) | Calendar V4 value (first → last day) |
| --- | --- | --- |
| 1961-05-14 to 1961-06-12 | 30/3 → 29/4 Tân Sửu | 1/4 → 30/4 Tân Sửu |
| 1964-10-05 to 1964-11-03 | 30/8 → 29/9 Giáp Thìn | 1/9 → 30/9 Giáp Thìn |
| 1965-02-01 to 1965-03-02 | 30/12 Giáp Thìn → 29/1 Ất Tị | 1/1 → 30/1 Ất Tị (Tết 1965 is 1965-02-01; the lunar year changes on 1965-02-01) |
| 1967-12-01 to 1967-12-30 | 30/10 → 29/11 Đinh Mùi | 1/11 → 30/11 Đinh Mùi |
| 2054-05-07 to 2054-06-05 | 1/4 → 30/4 Giáp Tuất | 30/3 → 29/4 Giáp Tuất (best estimate, flagged `BOUNDARY_UNCERTAIN`: the new moon is 28 s after UTC+7 midnight under predicted ΔT) |

On each of these dates the lunar day shifts by one, and the month (and on 1965-02-01 the year) can change. Charts for these dates can therefore change their Mệnh, Thân, Cục and star placements. The 120 dates before 1968 are `COMPUTED`; the 30 dates in 2054 are `BOUNDARY_UNCERTAIN`.

### 11.5 Backward-compatibility impact

| Change | Who is affected |
| --- | --- |
| Dates 1200-01-31..1959-12-31 are now refused with 400 `DATE_OUT_OF_SUPPORTED_RANGE` (previously 200) | Any client that sent pre-1960 dates. The frontend also enforces the Calendar V4 range in `frontend/src/tuvi/birthInput.js`. |
| 120 dates (section 11.4) return different lunar dates and charts | Stored or cached charts for those dates. The API stores nothing. |
| 1,139 dates carry `certainty: "BOUNDARY_UNCERTAIN"` | Values equal the previous converter's except 2054-05-07..06-05 (best estimate). The original unversioned overlay placed periods on flagged birth dates. **Superseded by `b3.time-overlay/2` below:** requested modern Đại/Tiểu hạn placements now close on these dates; the natal chart remains the convention's best estimate. |
| Root key `calendar` on `/charts/generate` and `/analyze` | Consumers that assert exact root keys. The current frontend validators ignore unknown root keys (`validAnalysisBody` reads `statements` and `time.capabilities` only; the chart page reads `lunarInfo`/`tuviInfo`). |
| Numerology (`/api/numerology/*`) | Not affected. It keeps its own range. |

## 12. Star knowledge (`/api/stars`)

**Status:** mounted (Star Knowledge V2; owner route decision of 2026-10-23). Full contract: [STAR_KNOWLEDGE_V2.md](../tuvi/STAR_KNOWLEDGE_V2.md). Release follows [RELEASE_GOVERNANCE_V2.md](../tuvi/RELEASE_GOVERNANCE_V2.md) (`b3-release-policy/3`): a star is `withheld` until its exact content digest passes AI editorial verification and regression validation. Check `publication.state` per star.

| Request | Response |
| --- | --- |
| `GET /api/stars` | 200 `{ schema: "b3.public-star-index/1", stars: [14 compact metadata envelopes] }`, canonical order `tu_vi thien_co thai_duong vu_khuc thien_dong liem_trinh thien_phu thai_am tham_lang cu_mon thien_tuong thien_luong that_sat pha_quan` |
| `GET /api/stars/:starId` (one of the 14) | 200 envelope `b3.public-star-knowledge/1` (full released payload or withheld summary) |
| Any other id (unknown, upper-case, percent-encoded, dot segment, over 32 characters, extra segment) | 404 E2 `{ error, code: "STAR_NOT_FOUND" }`, constant body, id never echoed |
| Other methods | 404 E2 `NOT_FOUND` (the `/api` convention; no 405) |
| Query string and headers | Ignored |
| A `GET` that carries a malformed JSON body (`Content-Type: application/json`) | 400 E1 `JSON không hợp lệ`, from the shared `/api` JSON parser, before the route runs |

**Index and Envelope.** The compact list at `GET /api/stars` carries only the metadata fields (`schema`, `starId`, `displayName`, `scope`, `publication { state, audience: "public" }`) so the 14-star index stays bounded under 8 KiB as stars release. On `GET /api/stars/:starId`, exact base keys are the same metadata (`schema`, `starId`, `displayName` from the engine catalog, `scope: "general"`, `publication { state, audience: "public" }`) with `state` `withheld` or `released`. A released detail envelope adds exactly `content { paragraphs, facts }`, `contentVersion: "star-library-v2"` and `provenance` (additive, release policy V2): `{ sourceAuthentication: "unverified", noteVi: "Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc." }` or `{ sourceAuthentication: "authenticated" }`; no other provenance shape is served, and the internal rights status never appears. A withheld detail envelope adds no `content`, `contentVersion` or `provenance`. `paragraphs`: 1–24 plain-text strings, each ≤ 4000 characters, ≤ 24000 in total, no `<>` or control characters. `facts`: `element {valuesVi, disputed}`, `dipper {value, disputed}`, `transformation {termVi|null, disputed}`, `governs {palaceIds, otherVi|null, disputed}`, `themes [{key, labelVi, polarity, disputed}]`.

**Withheld fields.** No locator, path, record id, digest, review decision, reviewer id, confidence, claim id, draft text of a withheld star, birth data or legacy-meanings fallback appears in any response. The routes share the headers, `no-store`, CORS and rate budget of section 1. Tests: `publicApiContract.test.mjs` (shapes) and `starRoutes.integration.test.mjs` (status matrix, headers, bounded bodies, leak scan, frontend adapter).

## 13. Supporting star knowledge (`/api/supporting-stars`)

**Status:** mounted (Supporting Star Knowledge V1). Full contract: [SUPPORTING_STAR_KNOWLEDGE_V1.md](../tuvi/SUPPORTING_STAR_KNOWLEDGE_V1.md). Same release policy V2 and route rules as section 12; its own packet, AI release ledger (`docs/knowledge/releases/supporting-stars-v1/ai-release-ledger.json`) and artifact (`backend/src/knowledge/stars/supporting-star-release.v1.json`, schema `b3.star-release/2`). Read `publication.state` for each supporting star.

| Request | Response |
| --- | --- |
| `GET /api/supporting-stars` | 200 `{ schema: "b3.public-supporting-star-index/1", stars: [79 entries] }` in runtime cohort order |
| `GET /api/supporting-stars/:starId` (a cohort id) | 200 envelope `b3.public-supporting-star-knowledge/1` |
| Any other id (a main-star id, unknown, upper-case, percent-encoded, dot segment, over 32 characters, extra segment) | 404 E2 `{ error, code: "STAR_NOT_FOUND" }`, the same constant body as section 12. A supporting id on `/api/stars` is likewise 404 |
| Other methods | 404 E2 `NOT_FOUND` |
| Query string and headers | Ignored |

**Envelope.** Exact keys `schema`, `starId`, `displayName` (engine catalog), `scope` (`general`), `publication { state, audience: "public" }`. A released envelope adds exactly `content { sections, facts }`, `contentVersion: "supporting-stars-v1"` and the additive `provenance` of section 12. `sections`: in the fixed order `overview`, `favourable`, `unfavourable`, `conditions`, `disputes` (only when the record has disputes), `limitations`, each `{ key, titleVi, paragraphs }` with 1–8 plain-text paragraphs (each ≤ 4000 characters, ≤ 24000 in total, no `<>` or control characters). `facts`: `classification { value: cat_tinh|sat_tinh|trung_tinh|unclassified, groupVi|null, disputed }`, `aliases [string]` (0–8), `attributes` with only the keys the source records (`element { valuesVi, disputed }`, `dipper { value, disputed }`, `transformation { termVi, disputed }`), `themes [{ key, labelVi, polarity: favourable|unfavourable|neutral, conditional, disputed }]` (1–16).

**Withheld fields.** As in section 12: no locator, path, record id, digest, review data, reviewer id, confidence, Han source text, draft text of a withheld star, birth data or legacy-meanings fallback. Shared headers, `no-store`, CORS and rate budget of section 1.

## 14. Contextual interpretations (`POST /api/contextual-interpretations`)

**Status:** mounted (Contextual publication V1). Full contract and policy: [CONTEXTUAL_PUBLICATION_V1.md](../tuvi/CONTEXTUAL_PUBLICATION_V1.md). Release follows [RELEASE_GOVERNANCE_V2.md](../tuvi/RELEASE_GOVERNANCE_V2.md) (`b3-release-policy/3`), library `contextual-stars-v2`, artifact `backend/src/knowledge/contextualRelease/contextual-release.v1.json` (schema `b3.contextual-release/1`). A candidate is served only once its exact unit digest has passed AI editorial verification and regression validation. This route uses a separate artifact from V3.

| Request | Response |
| --- | --- |
| `POST` with a valid birth input `{ name, day, month, year, hour, gender }` (the validator of `POST /api/charts/generate`) | 200 `{ schema: "b3.public-contextual/1", availability, interpretations }` |
| Invalid birth input | 400 with the same body as `POST /api/charts/generate`; nothing is echoed |
| `GET`, `PUT`, `DELETE`, any sub-path | 404 E2 `NOT_FOUND` (the `/api` convention) |
| Query string, headers, extra body keys, a client-supplied chart | Ignored; the server casts the chart from the birth input |
| Malformed JSON body | 400 E1 from the shared `/api` JSON parser |
| Evaluation failure | 500 `{ error, code: "CONTEXTUAL_EVALUATION_FAILED" }` (safe log line, no input) |

**Body.**
- `availability` is `none_released` (nothing is released: `interpretations` is `[]` and no chart is cast) or `released`.
- `interpretations` lists the released candidates that MATCH the chart and have no related candidate of the same palace and star that MATCHES or is UNRESOLVED (spec §4.3). They are ordered by function-palace order, then star id.
- Each item has exactly these keys:
  - `starId`: a catalog id;
  - `palace`: a function-palace id;
  - `polarity`: `favourable`, `unfavourable`, `mixed` or `neutral`;
  - `paragraphs`: 1–8 plain-text strings, each ≤ 4096 characters, no `<>` or control characters;
  - `conditionVi`: a string;
  - `cautionVi`: a string or `null`;
  - `provenance`: as in section 12.

**Withheld fields.** No trace, reason code, candidate, entry or claim id, locator, source or edition id, attribution, conflict note, digest, reviewer, model, rights status, unreleased text or birth data appears in any response. The route shares the headers, `no-store`, CORS, JSON body limit and rate budget of section 1. Tests: `contextualRoutes.integration.test.mjs` (status matrix, headers, exact keys, leak scan of responses and logs, request-channel isolation) and `contextualRelease.test.mjs` (runtime, artifact, differential check against the internal resolver).

## 15. Released V3 interpretations (`POST /api/released-interpretations/v3`)

The additive `b3.v3-public-interpretations/2` contract accepts validated natal
`input` (keys subset of `name`, `day`, `month`, `year`, `hour`, `gender`) plus
canonical selected `{starId, palaceId}`. The server casts the chart, checks
current policy/3 release permission for the exact V3 family/digest and executes
existing source-pinned V3 applicability/Rule E independently. Only records whose
AI editorial verification is recorded for their exact digest are served; every
other record stays WITHHELD. A selection may carry several released items plus a
boolean `undetermined` ([INTERPRETATION_F_PUBLIC_GATEWAY](INTERPRETATION_F_PUBLIC_GATEWAY.md),
version 2). A general-star release grants no placement permission.

Served items may carry an additive `regime` (`derived_rule`, `derived_fallback`,
or `formation_peer`). Each `formation_peer` item carries non-netting `peerPolicy`
(`{precedence: "NONE", netting: false, suppression: false, polarityRead: false}`),
optional canonical `formationId` and optional four-axis `lifecycle`
(`{thanhCach, phaCach, bienCach, cuuGiai}`). On a Vô Chính Diệu (chính-tinh-less)
`menh` palace, only canonical anchor stars of authorized flanking Mệnh
formations (`ta_phu`, `van_xuong`, `thien_khoi`, `hoa_tinh`) may evaluate their
authorized `formation_peer` reading without occupying `menh`; all other
selections require star occupancy.

Public payloads carry only approved Vietnamese presentation and public identities;
no private unit/digest/path/reviewer, research batch or unpublished peer is exposed.
Unknown fields, client chart boxes and unsupported selections fail closed with
400 `INVALID_V3_REQUEST` (or birth validation E3). Existing API rate limits,
no-store, safe logging and error handling apply. Request/response caps are
8/64 KiB; response overflow degrades to `not_evaluable`. Full shapes, permitted
statuses, disclosure limitations and release/deployment behavior:
[V3 public gateway](INTERPRETATION_F_PUBLIC_GATEWAY.md). The authenticated local
research preview remains separate and unavailable here.

### 15.1. Chart readings (`POST /api/released-interpretations/v3/chart`)

Send only `{input: {day, month, year, hour, gender}}`. The handler rejects extra
keys (including `name`) or a serialized body over 8 KiB with 400
`INVALID_V3_REQUEST`. The server computes the chart. The
`b3.v3-public-chart-readings/2` response groups `readings` and
`supportingSummary` (`{releasedCount, explicitCount, derivedCount, favourableCount, unfavourableCount, mixedOrNeutralCount, notEvaluableCount, stars}`)
across all 12 palaces. `readings` evaluates occupied chính tinh, occupied
authorized formation-peer stars, and (on Vô Chính Diệu `menh`) authorized
flanking Mệnh anchor stars (`formation_peer` only when absent from `menh`).
`supportingSummary` summarizes individual supporting-star readings without
duplicating `formation_peer` items. Its top-level `formations` and `synthesis`
fields stay `{availability: "withheld", interpretation: null, method: "NONE"}`
on this route.

Check `availability` for `released`, `none_released`, `no_applicable` or
`not_evaluable`. An uncertain calendar, cardinality cap overflow (> 64 readings
per palace/total, > 16 items per reading, > 64 supporting stars per palace or
> 128 total, > 16 items per supporting star), or a serialized result exceeding
256 KiB yields `not_evaluable`. The server never truncates paragraphs to fit.

## 16. Structural synthesis (`POST /api/v3/structural-synthesis`)

Send `birth` with exact integer keys `day`, `month`, `year`, `hour` and `gender`
(no `name` or extra/prototype keys). Optional `view` requires an integer `year`
(1960–2199) and accepts integer `nominalAge` (1–160) and a paired `month` and
`day`. The route enforces a route-local 8 KiB wire-body limit (413) and rejects
malformed or unknown fields with 400 `INVALID_STRUCTURAL_SYNTHESIS_REQUEST` (or
birth validation E3).

A 200 response uses `b3.public.structural-synthesis/1` with top-level
`{schema, ok, held, availability, holdReasons, scoring: "NONE", netting: false, winner: null, publication: "WITHHELD", d4Summary, d5Menh, d7Temporal}`
(total serialized response ≤ 256 KiB). Check `held`, `holdReasons` and
`availability` (`"evaluated"` or `"not_evaluable"`) before displaying results.
Uncertain natal or view calendars, `hour === 23`, leap-month day ≤ 15 / day 15,
Tết vs Lập Xuân windows, 1984 UTC+7/UTC+8 divergence spans, or temporal holds
(such as `VIEW_PRECEDES_BIRTH_DATE`) return `held: true` and
`availability: "not_evaluable"` over HTTP 200. The top-level `publication` stays
`WITHHELD`. Each projection has its own limits:

- `d4Summary` uses reviewed static Vietnamese templates verified by exact digest
  (`templateSha256`, `templateReviewPassed`) under `b3-release-policy/3` and
  subject to active `MDC-D4-SUMMARY/1#D4-SUMMARY-V1` authority. When
  `availability: "released"`, it returns compact `summary` and `sevenThemes`
  (omitting redundant `publicSummary`, keeping `method: "NONE"`,
  `scoring: "NONE"`, `netting: false`, `winner: null`,
  `freeFormProseAllowed: false`, `interpretation: null`,
  `publication: "WITHHELD"`), and maintains Vô Chính Diệu `menh` flanking
  formation parity with §15 and §15.1 without mutating palace occupancy.
- `d5Menh` (`b3.d5-menh-structural-geometry/1`) describes geometry only, without
  borrowing stars (`borrowedStarsMutateOccupancy: false`,
  `oppositeStemBorrowed: false`, `brightnessAtEmptyBranch: "NOT_EVALUATED"`,
  `borrowedStarIds: []`, `borrowedUnitIds: []`, `proseAllowed: false`,
  `publication: "WITHHELD"`).
- `d7Temporal` (`b3.public.temporal-surface/1`, ≤ 128 KiB) exposes the bounded
  time projection with `generalTuHoaLibrary` stripped and `decadeStem: null` on
  parallel Đại hạn candidates.

The recursive public-response guard rejects forbidden private/scoring/dated-event
keys, private schema strings, raw Han characters or byte-cap overflows with 500
`PUBLIC_RESPONSE_GUARD_FAILED`. Cross-route HTTP parity across §15, §15.1 and
§16 is covered by `publicApiContract.test.mjs` and
`phase8dPublicApiParity.test.mjs`.

## M4 — Natal calendar safety and time overlay /2

`POST /api/interpretations/analyze` now returns `time.schemaVersion: "b3.time-overlay/2"` and `time.natalCalendar`, a copy of the existing server-derived three-field `calendar` block. This versions the behavioral change described in §11.5; the request format and calendar convention/formulas do not change.

For a `BOUNDARY_UNCERTAIN` birth date, a valid explicit `majorPeriod` or `minorPeriod` request returns its existing profile-shaped closed capability with:

- `status: "blocked"`, `reason: "natal_calendar_uncertain"`;
- `branch`, `palaceId`, `functionId`, `functionLabel` set to `null`;
- `branchPlacement` and `palaceMapping` set to `"not_applied"`;
- for Đại hạn, null decade indexes/ages; for stem profiles, null stem and no stem placement; for mutagen profiles, an empty mutagen array and no mutagen placement;
- `publicFortune: false`, `interpretation: null`, `interpretationStatus: "blocked"`.

No profile or age is inferred. Omitted requests retain `not_applied`; certain dates retain their existing capability results. Raw natal decade labels remain annotations on the nominal chart, not evaluated periods. The UI shows an uncertainty notice and offers no period-focus action for blocked placements. Clients must validate both calendar blocks and the version before accepting the new closed reason; a placed modern period on an uncertain natal date is invalid.

`POST /api/released-interpretations/v3` uses `b3.v3-public-interpretations/2` (section 15). With no authorized records it returns `none_released`. Otherwise the server checks calendar certainty before looking up the selection. An uncertain conversion returns `not_evaluable` with an empty list. On a certain chart, a selection without authorized records returns `no_applicable`. Multiple applicable readings may be returned together. Check `undetermined` for unresolved evaluations alongside released readings.

Private T01 readiness and canonical binding also require a certain natal calendar before exposing evaluable natal operands. An uncertain natal date gives blocked readiness, `NOT_EVALUABLE` binding, no operands, and reason `NATAL_CALENDAR_BOUNDARY_UNCERTAIN`. The independent viewing-year pointer capability is unchanged. T01 remains an unadopted proposal with execution denied and publication withheld; this safety check grants no domain, contract or release authorization.

Engineering regression fixtures: [calendarSafetyFixtures.mjs](../../backend/test/fixtures/calendarSafetyFixtures.mjs), [unit tests](../../backend/test/calendarSafety.test.mjs), [HTTP tests](../../backend/test/calendarSafety.integration.test.mjs). They recast actual engine inputs for 1967-07-20, 2031-05-01, 2054-05-20, and the certain 2024-02-09/10 Tết transition. These are engineering regressions against existing calendar evidence, not new astronomical or expert verification.
