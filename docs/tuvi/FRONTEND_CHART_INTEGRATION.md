# Tử Vi frontend chart integration

## Current frontend behavior

The `/la-so` journey starts with a Gregorian birth form. A new form has empty required fields; incomplete older links retain their existing defaults only for explicit confirmation. The submitted birth data and server-cast chart stay associated while edits remain a draft. The frontend does not calculate a replacement chart. For a valid submitted link, a compact summary of the committed birth input is available during loading, error and success; the same form retains a user-opened draft. Invalid or incomplete input remains in the form for correction. The chart URL can contain birth details, so sharing it can disclose them.

`TuViWorkspace` presents the chart before chart-wide readings. Its skip link moves keyboard focus to the print and export actions immediately after the chart, followed by chart-wide readings. The canonical twelve-palace board and its focused and continuous-reading modes use the same chart data. The focused and continuous modes show a compact twelve-palace overview without opening the mode menu. Board, overview and navigation share one presentation order; calculations remain server-owned. Palace and star selections open a contextual inspector: on screens below 1200px it uses a bottom sheet, and at 1200px and above a side panel. Escape closes the inspector and returns focus to the originating control when available. Tứ Hóa source-star markers also have an accessible description. When the inspector is open, the layout reserves space so sampled keyboard targets can remain visible, and print hides the inspector. A direct `#birth-details` link opens the form; a direct `#chart-results` link scrolls to the result region. Route titles identify the page without embedding birth input. These features do not by themselves establish complete accessibility or screen-reader coverage.

`useChartReadings` requests the public V3 chart-reading projection from `POST /api/released-interpretations/v3/chart` for the committed birth input; the selection client uses `POST /api/released-interpretations/v3`. Normalizers validate the returned public contracts. The chart-wide view lists released major-star readings matching the function palace being read; supporting-star contextual readings appear on star selection. The star inspector shows released readings matching both the selected star and its function palace. Missing content has a neutral state; uncertainty and source loading or failure remain visible even when another source returns a reading. It is not replaced with general star knowledge. General star knowledge remains optional and collapsed. Internal preview components retain their build and mode guards. Structural formation or time placement does not itself authorize interpretation prose.

Public reading clients share `readBoundedJson` to limit response bytes before parsing. The contextual client retains its `readPublicJson` wrapper and 16 MiB default; chart-wide readings use 256 KiB, the public V3 selection and main-star knowledge use 64 KiB, and supporting-star knowledge uses 128 KiB. The reader checks declared and received lengths, cancels an oversized stream and releases its reader lock. Normalization and release checks remain separate from the size limit. When chart-wide readings fail, the retry control uses the shared secondary-button style and indicates when retry is unavailable during loading.

The frontend uses shared tokens and controls where suitable, including `--text-label` for explanatory numerology text and the shared secondary button for chart-reading retry. Chart-specific density and numerology diagrams retain their own styles; this description is not a claim that every component has been consolidated into a single design system. Numerology focus, print and name-selection behavior is documented in [Thần Số Học implementation status](../numerology/IMPLEMENTATION_STATUS.md). Browser, keyboard and automated accessibility checks are sampled; they do not establish full WCAG conformance, screen-reader behavior or authorization for private previews.

## Historical handoff

The material below is an earlier handoff snapshot, retained for context rather than as a current feature inventory or API roadmap. In particular, its statements that no interpretation text is displayed and that a future release contract is needed predate the V3 public reading flow described above. Historical proposals do not authorize backend, domain or release changes.

## Data flow

| Public endpoint | Mapped by | Shown in |
| --- | --- | --- |
| `POST /api/charts/generate` | `frontend/src/tuvi/chartModel.js` (`mapChart`) | Chart grid (`PalaceBox`), centre (`CenterInfo`), palace details (`PalaceDetails`) |
| `POST /api/combinations/match` | `frontend/src/tuvi/formationModel.js` (`mapFormations`) | Formation panel (`CachCucPanel`), chart highlight, palace details |
| `POST /api/interpretations/analyze` | `structuredAnalysisContract.js` (validation), `chartModel.js` (`mapAnalysis`) | Evidence panel (`StructuredAnalysis`), chart relations and time overlays, palace details |
| `GET /api/meanings/*` | — | **Not called.** Every route returns 403 `INTERPRETATION_WITHHELD` since #120. The palace dialog shows a fixed "interpretation not released" state. |

`TuViWorkspace` holds the cross-panel state: the validated analysis body, the mapped formations and the highlighted formation. Each panel still works on its own if another request fails.

`mapChart` prefers `normalizedChart`. It falls back to `tuviInfo.boxes` per palace when `normalizedChart` is missing, failed, or lists different stars from the box. In that case, category, element and Tứ Hóa links stay empty; they are never guessed.

## Feature inventory

| Backend data | API field | Frontend component | Before | Now |
| --- | --- | --- | --- | --- |
| 12 palaces, branch, can chi | `tuviInfo.boxes[n]` | `PalaceBox` | Shown | Unchanged |
| Main / good / bad stars, brightness marker | `boxes[n].majorStars/goodStars/badStars` | `PalaceBox` | Shown | Unchanged; formation stars marked |
| Star category, brightness label, element | `normalizedChart.palaces[].stars[].category/brightnessLabel/element` | `PalaceDetails` | Unused | Listed per star |
| Tứ Hóa source star | `normalizedChart…stars[].association` (`tu_hoa`) | `PalaceBox`, `PalaceDetails` | Unused (Hóa star shown as a plain minor star) | Badge (Lộc/Quyền/Khoa/Kỵ) on the source star; link listed in details |
| Mệnh and Thân position | `normalizedChart.menhPalaceId/thanPalaceId`, `isMenh/isThan` | `CenterInfo`, `PalaceBox`, `PalaceDetails` | Only inside palace names | "Cung Mệnh" / "Thân cư" rows; emphasised palace name |
| Tuần / Triệt | `boxes[n].isTuan/isTriet` | `PalaceBox`, `PalaceDetails` | Shown | Also in details |
| Cục, bản mệnh, âm dương, chủ Mệnh/Thân | `tuviInfo.*` | `CenterInfo` | Shown | Unchanged |
| Palace relations (tam hợp, xung chiếu, giáp) | `analyze.statements[].relations` | `PalaceDetails`, grid highlight | Only as ids in a technical expander | Named palaces in details; highlighted on the grid while a palace is selected |
| Formation placements | `combinations[].placements`, `evidence.palaceId` | `CachCucPanel`, grid | Unused; English placeholder prose shown | Stars with palace names, anchor palace, "Xem trên lá số" highlight, filter by palace |
| Formation grade / certainty / profile | `gradeStatus`, `certainty`, `sourceProfile`, `formulaVersion` | `CachCucPanel` | Unused | Neutral Vietnamese labels; profile in a technical expander |
| Modern Đại hạn / Tiểu hạn placement | `analyze.time.capabilities.dai_han_modern/tieu_han_modern` | `StructuredAnalysis`, grid | Text only, in the evidence panel | Also "ĐH" / "TH" markers on the grid and in details, labelled with the profile |
| Thiên Đức / Nguyệt Đức by viewing-year branch | `analyze.time.capabilities.thien_duc/nguyet_duc` | `StructuredAnalysis`, grid | Text only | Also "T.Đức" / "N.Đức" grid markers |

## Not displayed by design

- Backend prose placeholders in combination DTOs (`description`, `formula_text`, `summary`, `disclaimer`). They are English withheld-content strings.
- `catalogId`, `evidence.ruleId`, `tags`, `claimIds` and any other claim/evidence arrays.
- `analyze.time.research` (source-review state, excerpt paths, block reasons).
- Interpretation text of any kind. Grades and certainty are worded as structural states, never as good or bad fortune.

## Backend dependencies (for Claude)

Each item names the field, why the UI wants it, and a minimal backward-compatible contract. The frontend keeps the feature gated or degraded until the field exists.

1. **Relations in the chart response.** Today tam hợp / xung chiếu / giáp come only from `/api/interpretations/analyze`, a second and heavier request. If it fails or is rate-limited, the details show "Chưa có dữ liệu quan hệ cung". Proposal: add an optional `relations: { tamHop: number[], xungChieu: number, giap: number[] }` to each `normalizedChart.palaces[]` item. This is the same shape as the analyze statements; it is additive, so existing clients are unaffected.
2. **Server-side formation matching from birth input.** `/api/combinations/match` takes the chart `boxes` back from the client, so the client supplies the structure that the server matches. Proposal: accept `{ day, month, year, hour, gender }`, as `/analyze` does, and compute the chart on the server, keeping the `boxes` form for compatibility. Alternatively, return the matched formations inside `/api/charts/generate`.
3. **Localized or empty withheld fields in combination DTOs.** The four English placeholder strings are not suitable to show to Vietnamese users. The UI ignores them. Proposal: send `null`, or drop them under a new response version.
4. **`time.research` in the public analyze response.** It carries internal repository paths (`reviewedExcerpt`, `annualStarExcerpt`) and research block reasons. The UI never renders them. Please review whether they belong in the public projection (`backend/src/interpretation/publicAnalysis.js`), given the rule against exposing source-review metadata.
5. **Age from viewing year.** Đại hạn / Tiểu hạn placement needs a caller-supplied nominal age (`ageDerivation: not_applied`). A "choose a viewing year" control needs an approved age convention and calendar boundary on the server. Until then the UI keeps the manual age input.
6. **Lưu niên, lưu tinh, Tứ Hóa hạn, Vận hạn tháng nhuận.** These are `blocked` / `not_applied` with `no_approved_formula`. The UI only lists them as not applied. It needs an approved, server-placed capability with the same `branch_placed` / `palaceMapping: mapped` shape to add grid markers.
7. **Interpretation release.** If any meaning is released later, the frontend needs a new versioned contract (the V2 lookup was removed from the UI). The palace dialog already has the section where it would go.
