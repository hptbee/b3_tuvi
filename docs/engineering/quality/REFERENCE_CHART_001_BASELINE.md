# Reference Chart 001 — engineering baseline

This is an engineering audit for Interpretation-First V3, not a domain roadmap or an interpretation contract. Production engine sources at capture: `d7bffb59b5d81c719a8e7d72b66e1f686494412c`. Integration base: `4f43d6bcf1f19de6b02f189869fed79b11423bce` (PR #198); its backend sources are identical to the capture revision. The new runner and tests are added by this PR. No research, meanings, reviewer reports, ledgers, release artifacts or chart rules are changed.

## Reproduction and fixture classification

Reference input for `POST /api/charts/generate`:

```json
{"name":"","day":10,"month":3,"year":1993,"hour":12,"gender":1}
```

The [versioned fixture](../../../backend/test/fixtures/reference-chart-001.baseline.json) is explicitly **BASELINE**, not a source-verified or expert-verified golden chart. It stores the calendar result, complete default school configuration, twelve function/branch identities, all 97 star instances (14 major and 83 supporting instances), brightness/status, Tứ Hóa associations, structural markers and relationships, two public structural formation matches, and availability counts. It omits the duplicate raw boxes/index, general meaning content and internal interpretation prose. The name remains empty.

From the PR revision containing the runner, with Node 22:

```sh
cd backend
npm ci --ignore-scripts
node test/fixtures/referenceChart001.mjs --check
node --test test/referenceChart001.test.mjs test/referenceChart001.integration.test.mjs
```

The [runner](../../../backend/test/fixtures/referenceChart001.mjs) mounts the actual `createApp` on an ephemeral `127.0.0.1` port. It calls the chart, formation, contextual, analysis and both general-knowledge directory routes over real HTTP, using committed defaults. It closes the server in `finally`; requests have a 30-second abort bound. It does not initialize SQLite, persist births, start a public service, or enable any release. Internal evaluation runs only in the local script, through the existing modules; there is no new HTTP diagnostic route.

`--check` compares calculation and structural formation snapshots and prints **current** availability. It deliberately does not require current publication counts to equal the historical observation: a legitimate release must remain possible. To capture a deliberately reviewed new baseline, `node test/fixtures/referenceChart001.mjs --write` replaces the fixture and records the current checkout SHA. Inspect that diff; refreshing a snapshot never establishes correctness or publication permission. To replay this historical fixture later, use this PR's revision; `capturedFromSha` identifies its unchanged production engine parent, where the new runner did not yet exist.

## Observed reference chart

Calendar: `b3-vietnamese-utc7/v1`, UTC+7 Vietnamese civil-day convention, `COMPUTED`, no uncertainty reason. Lunar date: **18/2/1993, non-leap, Quý Dậu**. School: `vn-tam-hop-default`; the full configured variants are in the fixture, including late Tí retaining the civil date and leap months switching an-sao month at day 15. Whole-hour 11 and 12 both map to Ngọ (branch index 7).

Mệnh and Thân both overlay **Dậu (10)**. Cục: **Mộc tam cục (3)**. Bản mệnh: **Kiếm Phong Kim**. Below, brightness suffixes are engine observations, not approved semantic brightness operands. All supporting instances are enumerated in the fixture rather than duplicated here.

- Điền Trạch — Tí (1): Cự Môn V; Hóa Quyền attached to Cự Môn.
- Quan Lộc — Sửu (2): Thiên Tướng Đ.
- Nô Bộc — Dần (3): Thiên Đồng M, Thiên Lương V.
- Thiên Di — Mão (4): Vũ Khúc Đ, Thất Sát H.
- Tật Ách — Thìn (5): Thái Dương V.
- Tài Bạch — Tị (6): no major star.
- Tử Tức (`tu_tuc`) — Ngọ (7): Thiên Cơ Đ.
- Phu Thê — Mùi (8): Tử Vi Đ, Phá Quân V; Hóa Lộc attached to Phá Quân.
- Huynh Đệ — Thân (9): no major star.
- Mệnh / Thân — Dậu (10): Thiên Phủ B.
- Phụ Mẫu — Tuất (11): Thái Âm M; Hóa Khoa attached to Thái Âm.
- Phúc Đức — Hợi (12): Tham Lang H, Liêm Trinh H; Hóa Kỵ attached to Tham Lang.

Geometry follows the twelve-position circle: tam hợp at offsets ±4, opposition at +6, adjacent at ±1; the fixture includes all twelve relation records and nhị hợp. Example Mệnh/Dậu: tam hợp Sửu/Tị, opposition Mão, adjacent Thân/Tuất. Thân is an overlay, never a thirteenth function palace.

The actual public matcher returns **Thiên Ất Củng Mệnh** (`modern-108s`, Khôi at Mão and Việt at Tị) and **Phủ Tướng Triều Viên** (`tan-bien`, Phủ at Dậu and Tướng at Sửu). Both are structural matches with `gradeStatus: not_applicable` and `interpretationReleased: false`. These are engine/profile observations; no source formula or classical formation identity is newly certified.

At capture, the general directory has **Tử Vi released**, 13 major stars withheld; all 12 supporting library records are withheld. Tử Vi's 11 paragraphs have `scope: general`, independently of its placement. Public contextual output is `none_released` with zero readings. Public analysis has 13 statements (twelve palaces plus Thân overlay), zero prose, and zero whole-chart topic prose. Default time output has no interpretation: natal decade labels are structural, optional modern periods are not applied without options, and other fortune capabilities are blocked/not applied.

Internal pipeline with `includeInternal: true`: 12 insufficient-evidence statements, one eligible statement and one internal prose result. The resolver with its existing explicit local enable flag reports 44 contexts, 181 candidates, one MATCH, 13 NO_MATCH and 167 DISABLED. `asIfEnabled: true` reports seven MATCH, 174 NO_MATCH, no exclusions, unresolved entries or conflicts for this chart. Both modes retain `WITHHELD` eligibility. The seven diagnostic matches are two Thiên Phủ/Mệnh contextual entries, two Thiên Đồng/Nô Bộc entries, two Tử Vi/Phu Thê entries and one Thiên Lương/Nô Bộc claim. A diagnostic MATCH is neither release nor synthesis readiness.

## Independent expectations and limits

- **Source-comparative calendar:** all seven reachable cohort inputs (four distinct civil dates) agree with the existing independently assembled [DE441 UTC+7 comparator](../../../backend/test/fixtures/b3Utc7References.mjs), which imports no engine code. Its published astronomy and civil-calendar rules, uncertainty treatment and source pins are documented in [ORACLE_V4](../calendar/ORACLE_V4.md). Reference 001 is DECIDED in that comparator. This shares the astronomy/convention used to establish Calendar V4; it is an independent implementation comparison, not independent empirical authentication of the entire chart. No new external source was fetched for this task.
- **Literal engineering contracts:** twelve branch/function identities; exactly fourteen distinct named major stars; catalog-resolved supporting identities; one Mệnh and one Thân overlay; explicit reciprocal twelve-position geometry; 11/12 as Ngọ with 10/13 as Tị/Mùi. These do not certify historical astrological meaning.
- **Configuration conformance:** literal Quý targets Lộc→Phá Quân, Quyền→Cự Môn, Khoa→Thái Âm, Kỵ→Tham Lang, exactly once and co-located with their targets. The [existing variant matrix](../../knowledge/research/knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.json) records these targets; the test does not derive them by importing the runtime Tứ Hóa table. That transcription has its own authentication limitations; it is not expert verification.
- **Engine-derived only:** all exact placements, Cục, an-sao/brightness values, formation names/hits and candidate counts in the snapshot. Determinism and JSON round-trip checks establish self-consistency only. No independent source-verified full natal chart, brightness oracle or expert-signed result for this birth is available in the inspected fixtures.

## Capability gaps and confirmed integration defects

**Individual star readings.** The general Star Knowledge API provides strict per-record release, scope and provenance boundaries. Contextual publication already casts the chart server-side, checks star/function-palace anchors, conditions/exclusions and blocking peers, and preserves ordered reviewed paragraphs. It is currently empty. The internal contextual resolver provides diagnostic candidate grouping but is not itself a public reading service.

**Historical F001 — resolved upstream during this audit.** At the capture revision, selecting Reference 001's Tử Vi in Mùi/Phu Thê opened general prose as the primary reading: the inspector had no contextual input. [PR #198](https://github.com/hptbee/b3_tuvi/pull/198), merged in the integration base, fixes this path. [TuViChart](../../../frontend/src/components/TuViChart.jsx) now supplies validated chart-scoped contextual data to [StarQuickView](../../../frontend/src/components/StarQuickView.jsx); `contextualForStar` matches both star identity and function palace while retaining order. Missing content has a neutral state, and general knowledge is a collapsed optional “Kiến thức chung về sao” section fetched on demand. OD-UX-01 is also recorded upstream in AGENTS.md and the editorial policy. Code review confirms those integration changes; this backend-only PR does not claim an independent browser run or duplicate their implementation.

**Star interactions.** Formation matching, co-location, source profiles and Tứ Hóa associations exist; public formation DTOs intentionally withhold interpretation. The semantic engine has exclusions, dispute/peer handling and school-aware leaves. A structural hit alone does not supply a released interaction explanation, adverse-condition completeness or contradiction resolution for a synthesized narrative. Brightness-dependent contextual leaves remain `UNRESOLVED / BRIGHTNESS_UNAPPROVED` despite displayable engine grades.

**Palace synthesis.** [PalaceDetails](../../../frontend/src/components/PalaceDetails.jsx) can render released contextual entries grouped by function palace using the shared chart-scoped hook. It displays entries, not a reconciled synthesis. Its `starKey` filters formation links while `ContextualReadings` remains palace-wide; the separate selected-star inspector introduced by PR #198 performs the star filter. Treat these as distinct presentation scopes. Do not reuse the whole palace array as a selected-star reading or mistake a collection of applicable entries for a synthesized palace conclusion. This is an integration constraint, not a confirmed remaining defect in the new inspector.

**Whole-chart synthesis.** The internal pipeline has eligible source-bound statements, relationships and limited stored wording; [wholeChart](../../../backend/src/interpretation/wholeChart.js) only rolls up topic availability and statement IDs with `prose: null` and `score: null`. Public analysis explicitly strips private claim evidence and internal prose. There is no released whole-chart narrative composer or agreed aggregation/precedence contract to integrate yet.

**Temporal synthesis.** Existing optional source-scoped modern structural period capabilities are separate from fortune interpretation. Default Reference 001 requests no view year or age and cannot demonstrate their opt-in paths. No current whole-life, annual or temporal narrative may be inferred from decade labels. The new domain contract must specify inputs, natal/period separation, school/age conventions and release boundaries before narrative implementation.

No calculation defect was confirmed by the new invariant or source-comparative tests. The historical inspector defect is resolved in the integration base; no remaining HIGH/MEDIUM production defect is established by this audit. The missing synthesis capabilities require domain decisions, not guessed rules. This baseline PR does not implement V3 or overlap Claude's domain documentation.

## Bounded next-phase test design

The reusable [cohort module](../../../backend/test/fixtures/reference-chart-001.cohort.mjs) contains six real civil inputs plus Reference 001. Each is engine-cast and must pass the twelve-palace/fourteen-major-star contract before interpretation testing. Observed diagnostic differences, not independent domain goldens:

- Same date 11:00: identical Ngọ chart and seven as-if-enabled matches.
- Same date 13:00: Mệnh moves to Thân (9), Tử Vi to Huynh Đệ; five diagnostic matches. Tests alternate function-palace identities without rearranging stars manually.
- Same date, `gender: -1`: unchanged Tử Vi/Phu Thê placement but six diagnostic matches; suitable for reviewed sex-dependent conditions.
- 15/6/1990 08:00, male: Mệnh Dần, Tử Vi Thiên Di, three diagnostic matches; alternate star hosts and Canh profile disputes.
- 5/4/2023 00:00, male: leap lunar 15/2, Mệnh Thìn, Tử Vi Mệnh, zero diagnostic matches and four unresolved entries; useful for leap/school/blocked-operand behavior.
- 10/2/2024 12:00, female: lunar New Year boundary, Tử Vi Điền Trạch, zero diagnostic matches; negative/reference separation.

This set does **not** establish coverage of exclusions or conflicts: Reference 001 has neither. After Claude's reviewed contract merges, add a small witness manifest per accepted condition: one real positive, adverse/qualified positive, exclusion, alternate palace, source dispute and unresolved operand where each is reachable. Reuse existing source-comparative witnesses in `sourcePalace*` tests and the fixed 1,152-chart cohort; cap any discovery at that existing cohort, retain the smallest witness per condition, and explicitly report an absent witness. Do not create “counterexamples” by moving/removing stars. Malformed metadata tests, if needed, are invalid-input diagnostics and must never be presented as natal charts.

For each selected witness, derive the expected applicability from the reviewed literal source conditions/profile independently of the evaluator. Retain source/decision IDs and evidence class outside public DTOs; keep complete favourable/adverse paragraphs, conditions, exclusions, cautions and authentication disclosures. Test switching star/palace, empty/withheld states and shared chart requests with component tests. Use unit tests for matching/conflict rules and integration tests for the actual HTTP release boundary. UI/browser E2E requires a specific browser-only risk under [TEST_STRATEGY](TEST_STRATEGY.md).

Claude handoff prerequisites: merged versioned domain contract; accepted scope/unit for star, interaction, palace, whole-chart and temporal readings; explicit AND/OR/exclusion and unknown/conflict/precedence behavior; school and brightness operand decisions; reviewed source-bound positive/adverse/counterexample witnesses; public provenance/release DTO and ordering rules. These are requests for contract decisions, not a proposed new interpretation schema. Until then, preserve existing evaluators and gates.

## Validation record

New focused unit and actual-HTTP tests: **9/9 passed** locally on Windows, Node 22.23.2. The baseline CLI also ran against the actual mounted app. The broader backend coverage suite and repository documentation checks are reported in the PR with their actual outcomes. Frontend code is unchanged; no browser E2E is added or run. Local results do not certify hosted CI, domain authentication or release readiness.
