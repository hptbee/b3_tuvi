# Tử Vi UI/UX audit and modernization

## Baseline and scope

Baseline: `30c439a` (PR #88 merged). Audited journeys: `/` birth entry → `/la-so`, twelve-palace exploration, star/palace reference lookup, formation matching, structured evidence, print and JSON export. Numerology and calculation/research contracts are excluded.

The design direction is a calm paper chart with restrained green accents, readable type and progressive disclosure. Typography, colour tokens, CSS ownership and the chart's visual system are defined in [TUVI_VISUAL_DESIGN_AUDIT](TUVI_VISUAL_DESIGN_AUDIT.md). Preserve the traditional arrangement and all returned chart data. Reference descriptions must be labeled as general historical material; structural matches never grant interpretation permission.

## Findings and implementation priorities

| ID | Area | Observed problem | Severity | User impact | Proposed fix |
| --- | --- | --- | --- | --- | --- |
| UX01 | Chart | Fixed 280px rows with unconstrained star lists | P1 | Dense lists can collide with footer/adjacent cells | Content-sized rows, wrapping and consistent hierarchy |
| UX02 | Mobile | Full chart requires horizontal navigation with no focused reading alternative | P1 | Small-screen exploration is cumbersome | One-palace reading mode reusing PalaceBox; retain traditional chart |
| UX03 | Chart markers | Absolute Tuần/Triệt labels extend outside the owning palace | P1 | Badges overlap neighboring content | Normal-flow badges within the correct palace |
| UX04 | Typography/color | Small supporting stars; orange foreground on cream is low contrast | P1 | Reading requires zoom; WCAG 1.4.3 risk | Larger controls/type and contrast-safe presentation palette without classification changes |
| UX05 | Detail lookup | General legacy meanings lack an explicit reference-only boundary | P1 | Reference text can look like personalized interpretation | Persistent reference-only explanation and clear selected context |
| UX06 | Result flow | Form precedes results on mobile without successful-generation focus | P1 | Users can miss newly generated content | Focus result heading once per committed result; explicit form/result navigation |
| UX07 | Birth form | Native number limits permit nonexistent calendar dates | P2 | Avoidable server round trip and confusing error | Validate Gregorian date before submission; preserve existing calendar/hour semantics |
| UX08 | Analysis | Technical profile controls dominate first view | P2 | Users confront internal terminology before basic results | Native progressive disclosure with visible structural/withheld explanation |
| UX09 | Print | Fixed pixel grid may exceed A4 printable width | P1 | Output clips or scales to unreadable size | A4-aware scoped print sizing; hide controls while always printing full chart |
| UX10 | Interaction | Hover scaling can collide with dense neighbors | P2 | Moving labels make selection difficult | Stable hover/focus treatment and clear selection |

## Verification

Implementation, actual test results, browser evidence, independent reviews and remaining limitations are recorded below after verification. A component test or build does not establish visual conformance or a complete WCAG certification.

## Implemented results

UX01–UX10 are addressed. No confirmed P0 was identified. Reviewed P1 findings have no outstanding blocker.

- The original twelve-palace order and center geometry remain. Flexible rows retain dense lists instead of imposing a fixed height; major stars are bold, supporting names wrap without truncation, and hover no longer scales text into neighbors.
- Phones initially show a focused Mệnh palace, including combined Mệnh/Thân charts. A select and previous/next controls navigate all twelve palaces. The same palace components supply both modes; the traditional chart remains available at every size. Current palace selection is local presentation state, never persisted.
- Tuần/Triệt markers sit inside their owning palace. Exact returned star strings and brightness codes remain unchanged; a disclosure explains existing labels without assigning missing values. The presentation palette preserves existing frontend classifications while improving contrast.
- Center information separates solar date, lunar date, lunar leap-month notation and placement month. No calendar conversion or placement is computed here.
- Detail dialogs label legacy text as general traditional reference material, not personalized verified interpretation. They retain request abort/race protections, retry, Escape, focus return and native modal behavior; add background scroll locking and readable bounded long-text layout.
- Birth input validates Gregorian dates and existing input ranges before a request. Errors are described and focused; date/hour hints are associated with inputs. Each committed result receives heading focus once. Collapsed birth editing and form/results links reduce mobile scrolling while unsaved inputs remain separate from the displayed chart.
- Formation panels visibly explain structural matching and public withholding. Category styling is calmer; empty matching results do not grade a chart. Palace evidence comes before optional temporal tools, and technical provenance is available through native disclosures. API payloads and eligibility checks are unchanged.
- Printing restores all twelve palaces even from focused mode, hides navigation/controls, and uses A4-aware sizing. JSON export still contains only the displayed chart and withheld prose flags.

## Before/after evidence

Screenshots use the same reproducible engineering sample: 15 June 1990, hour 8, gender 1, no name. These are UI examples, not expert-verified domain fixtures. Captured using real local API responses and system Chromium 154. Baseline images come from an archived `30c439a` frontend, not a modified research checkout.

| View | Before | After |
| --- | --- | --- |
| Desktop, 1440px | [Original chart](assets/tuvi-ui/before-1440.png) | [Modernized chart](assets/tuvi-ui/after-1440.png) |
| Phone, 390px | [Horizontal-only chart](assets/tuvi-ui/before-390.png) | [Focused reading](assets/tuvi-ui/after-390.png) |

Captured screenshots and measured layouts at 320, 375, 390, 430, 768, 1024 and 1440px; independently inspected representative phone, tablet, desktop and print images. None produced document-level horizontal overflow. At tablet widths the traditional chart deliberately scrolls inside its labeled region rather than shrinking the text. Screenshots and DOM measurements confirmed the focused mode renders one visible palace while preserving all twelve nodes and the original geometry for traditional mode and print.

A real PDF was generated and inspected: one A4 page, all twelve palaces and center retained, no form/actions. Extremely dense or unusually long custom data may need more than one printed page; this is not a universal one-page guarantee. A synthetic dense-palace browser test retains two major stars, 28 supporting names, both boundary markers and full brightness strings without footer collisions.

## Executed verification

| Check | Actual result |
| --- | --- |
| Node 22 `cd frontend && npm run test:ci` | PASS, 340 tests in 11 files; 96.21% lines, 90.90% branches |
| Frontend `npm run lint` | PASS |
| Frontend `npm run build` | PASS |
| Targeted Chromium browser flows | PASS, 36 distinct tests across the nine Tử Vi spec files listed below |
| `node scripts/research/validate-research.mjs` | PASS, 1,768 frozen files, 187 records, 182 comparisons, zero problems |
| `node scripts/research/freeze-research.mjs --check` | PASS, zero additions/changes to frozen artifacts |
| `npm run docs:links:test` / `npm run docs:links` | PASS |
| `git diff --check` | PASS |

Browser scope: `chart.spec.js`, `chart-errors.spec.js`, `meaning-dialog.spec.js`, `tuvi-responsive.spec.js`, `combination-details.spec.js`, `landing.spec.js`, `annual-placement.spec.js`, `modern-major-placement.spec.js`, `modern-minor-placement.spec.js`. Browser execution is justified here by real viewport geometry, native dialog focus, browser PDF/print and file download behavior that jsdom cannot establish. No numerology browser spec was edited or run. The standard frontend CI command includes unchanged numerology component tests; they passed.

The bundled Playwright browser was unavailable and its download was denied by the environment. A temporary configuration outside the repository used installed `/usr/bin/chromium`, two workers and the existing app servers. This is a different browser version from hosted CI; no hosted Actions result is claimed. Existing saved cloud setup already documents the installed-browser override and service startup; no reusable configuration changes were required.

Backend unit/CI suites were not run: backend code and contracts are unchanged. Live API requests were used for UI integration checks. No new packages, global testing policy changes or test-gate removals were needed.

## Accessibility and independent review

B3 React and accessibility skills guided implementation. Three separate read-only reviewers inspected product UX, accessibility and frontend engineering. One bounded fix/recheck cycle resolved:

- **UX-R1:** focused view failed to recognize the valid `MỆNH / THÂN` heading. It now uses returned natal Mệnh metadata with a label fallback. Independent browser rechecks at hours 0 and 12 and a component regression confirm the intended palace.
- **A11Y-R1 (WCAG 1.4.3):** formation gold text had approximately 3.14:1 contrast at small sizes. Darkened the presentation gold without changing categories.
- **A11Y-R2 (WCAG 1.4.3):** small section kicker text had approximately 4.26:1 contrast. Darkened only Tử Vi birth/result kickers.

Actual keyboard/browser checks covered native birth disclosures, dialog Tab/Shift+Tab containment, Escape, focus return, long content scrolling, result focus and background scroll locking. Focused star controls have 44px target height; traditional dense controls retain at least 28px/32px without changing chart geometry. Unit contrast assertions verify all six chart palette colors against paper and selected backgrounds at least 4.5:1. Reduced-motion browser emulation computes zero transition duration. No screen-reader software or automated axe scan was available; this is a focused accessibility assessment, not full WCAG certification. Cross-browser Safari/Firefox and physical touch-device checks remain unverified.

## Preserved boundaries and remaining issues

No backend, calculation, source profile, brightness table, claim registry, research packet, fortune, narration, database schema, dependency or numerology production/test file changes. Shared landing navigation and numerology links remain intact. No birth-data persistence or analytics was introduced; existing query-string sharing/privacy warnings remain. Existing fourteen internal claims and public withholding remain unchanged; no unreleased formation prose was restored.

Existing element metadata discrepancies are documented, not resolved by this UI change: frontend `constants.js` colors Tham Lang as Thủy and Thiên Lương as Mộc, while backend `starCatalog.js` seeded element metadata says Mộc and Thổ respectively. The palette retains frontend grouping and the UI says colors help distinguish stars. A future domain-authorized reconciliation needs an accepted source decision; visual contrast work grants no such decision.

Large legacy shared CSS remains in place to avoid affecting numerology. New rules are scoped to Tử Vi chart, birth/result and evidence surfaces. Future cleanup should be separately validated against shared routes. No new interpretation content or research evidence is displayed. Runtime and release readiness are not implied by this UI audit.
