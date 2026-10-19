# Tử Vi visual design audit and design system

Baseline: `e76c252` (PR #90 merged). Scope: shared header/navigation, landing, birth form, `/la-so` results, twelve-palace chart, centre panel, star/palace dialog, Cách cục panel, structured analysis, mobile/tablet and print. Numerology styling, backend APIs, the natal engine, research knowledge, source profiles, SQLite, formation predicates and interpretation permissions are out of scope and unchanged. This document complements the usability audit in [TUVI_UI_UX_AUDIT](TUVI_UI_UX_AUDIT.md); it records visual design, typography and CSS architecture.

## Method

The baseline and the result were rendered with the real backend and Vite dev server, then captured with Playwright (Chromium, Windows 11) at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 px: landing, full results page, chart close-up, focused palace, dialog, formation panel, analysis panel, form validation, print emulation and the Numerology route as a regression check. Computed styles (font family, size, line height, weight) and layout metrics (chart width, cell overflow, wrapped star labels, page horizontal overflow) were read from the rendered DOM, not from source. Five birth inputs were used for density checks, including a densely populated palace (seven supporting stars plus Tuần).

## Findings

| ID | Priority | Area | What was wrong | Root cause |
| --- | --- | --- | --- | --- |
| VD01 | P0 | Typography | Headings rendered broken Vietnamese: "Lá sô´ của bạn", "Sô´ng theo cách bạn", "Thiên Đô`ng", "Địa Kiê´p". | Georgia/Times New Roman on Windows lack precomposed glyphs for stacked diacritics (ố, ồ, ế), so the browser composes a detached combining mark. Every page heading used Georgia. |
| VD02 | P1 | Typography | Four families mixed: Times New Roman (legacy body), Arial (legacy palace/centre), system-ui (body override) and Georgia (headings). UI text depended on the OS font. | Successive layers in `App.css` redefined `body` three times; no type tokens existed. |
| VD03 | P1 | Typography | 81 distinct hardcoded font sizes; important text at 8–12px (palace names 11.4px, chart footer 10.6px, labels 10–12px, landing body 11–13px). | Density solved by shrinking text; no scale. |
| VD04 | P1 | CSS architecture | `App.css` (875 lines) held four generations of styling: a red/gold "tuvivietnam" theme, a sidebar layout later overridden into a top bar via `@media (min-width: 901px)`, a third override block, and Numerology pages. 39 selectors had no JSX consumer (`.app-header`, `.app-sidebar`, `.domain-link`, `.footer-*`, `.watermark`, `.text-blue`, `.tuvi-illustration`, …). | Fixes were appended at the bottom of `App.css` instead of replacing the original rule, so chart, dialog and panel styles were split between `App.css` and component files and won by specificity (`.tuvi-chart .x` beating `.x`). |
| VD05 | P1 | Chart layout | The chart was 876px wide at every desktop width up to 1920px; cells were ~219px. | A fixed 300px birth-form column sat beside the chart even after the chart was ready. |
| VD06 | P1 | Chart | Doubled 2px lines between palaces made the board read as twelve separate cards; selected state, Tuần/Triệt badges and brightness markers all competed at the same weight. | Each `.palace-box` drew its own full border; brightness "(M)" was typeset identically to the star name. |
| VD07 | P1 | Colour | 203 raw hex values across the Tử Vi CSS, including bright legacy badge colours (`#ffd700`, `#d48aff`) on formation cards and three different greens for the same accent role. | Tokens covered only five values (`--ink`, `--muted`, `--accent`, `--surface`, `--line`) and `--surface` meant "page background" in one file and "card" in another. |
| VD08 | P2 | Result flow | "Lá số đã sẵn sàng" was rendered as a large serif heading with a permanent 3px outline after load. | Programmatic focus target styled with `:focus` instead of `:focus-visible`. |
| VD09 | P2 | Components | Formation and evidence panels used different header bands, radii (3–16px), border weights and shadows from the form and chart. | Each panel was styled independently. |
| VD10 | P2 | Mobile | Header nav wrapped into a cramped second row; landing body copy at 11–13px; chart toolbar and legend unstyled disclosure markers. | Desktop rules compressed per breakpoint rather than designed for small screens. |
| VD11 | P2 | Print | Fixed 764px chart width in one rule, overridden by a later A4 rule; inner lines doubled in print. | Same append-override pattern as VD04. |

## Design direction: Modern Vietnamese Tử Vi Editorial

A calm reading surface with the hierarchy of an editorial page and the restraint of paper and ink. The chart is treated as a specialised data visualisation: one board, hairline rules, a framed centre, and type doing the hierarchy work instead of boxes and badges. Ornament is limited to existing motifs (yin-yang mark, stars, a faint concentric ring behind the centre panel) and a single cinnabar seal colour used sparingly (brand mark, chart eyebrow, Triệt, errors).

## Design system

All tokens live in `frontend/src/index.css`. Component CSS consumes tokens and does not introduce new families, palette values or ad-hoc type sizes.

### Typefaces

| Role | Family | Why |
| --- | --- | --- |
| UI and body (`--font-sans`) | **Be Vietnam Pro** 400/500/600/700 | Designed for Vietnamese; correct stacked diacritics at small sizes, clear digits, good weight range for dense chart text. |
| Editorial headings (`--font-serif`) | **Lora** (variable, with italic) | Verified Vietnamese subset; calm scholarly character; readable italic for the hero and philosophy lines. |

Both are OFL-1.1, self-hosted through `@fontsource/be-vietnam-pro` and `@fontsource-variable/lora` (no third-party font requests; the site states that birth data is not stored, so avoiding external requests matters). Only the `latin` and `vietnamese` Be Vietnam Pro files are imported; Lora uses `unicode-range`, so other subsets are emitted but never fetched. Measured font transfer for landing plus one chart: ~284 KB. A side-by-side specimen of Georgia, Noto Serif, Lora, Newsreader and Be Vietnam Pro confirmed Georgia's broken marks and the other four's correct rendering; Lora was chosen over Noto Serif for character and over Newsreader for mid-size legibility.

### Type scale

| Token | Size | Use |
| --- | --- | --- |
| `--text-display` | clamp(2.5rem → 4rem) | Landing hero (Lora 500) |
| `--text-h1` | clamp(2rem → 2.75rem) | Page headings (Lora 500) |
| `--text-h2` | clamp(1.5rem → 2rem) | Section and panel headings, dialog title (Lora 500) |
| `--text-h3` | 1.25rem | Card/sub-section headings (Be Vietnam Pro 600) |
| `--text-lead` | 1.0625rem | Intro paragraphs |
| `--text-body` | 1rem / 1.65 | Body, inputs (16px avoids iOS zoom) |
| `--text-small` | .9375rem | Supporting body |
| `--text-meta` | .875rem | Metadata, labels, nav |
| `--text-label` | .8125rem | Hints, notes |
| `--text-micro` | .75rem | Uppercase kickers only |
| Chart (container-scaled) | major .875 / .9375 / 1.0625rem; minor .75 / .8125 / .875rem; palace name .75–.875rem; meta .6875–.8125rem | Chosen by the chart's own width via `@container` (≤820px, default, ≥900px), not the viewport. |

Kickers use one tracking value (`--tracking-kicker: .12em`) instead of the previous 1.8–2.5px spreads.

### Colour

| Token | Value | Purpose |
| --- | --- | --- |
| `--bg` | `#f6f2e9` | Rice-paper page background |
| `--surface` / `--surface-sunken` | `#fffdf8` / `#f3efe4` | Cards, chart paper / centre panel, insets |
| `--ink` / `--ink-soft` / `--muted` | `#1d2a24` / `#3f4c45` / `#5b6660` | Primary, secondary, metadata text (muted ≥ 5.3:1 on `--bg`) |
| `--line` / `--line-strong` | `#e0d8c7` / `#958870` | Hairlines / control and tag borders (`--line-strong` ≥ 3:1 on `--surface`, WCAG 1.4.11) |
| `--accent` / `--accent-strong` / `--accent-soft` | `#2c5a46` / `#1f4535` / `#e3ebe1` | Pine-jade identity: primary actions, selection, links |
| `--seal` | `#9b3426` | Cinnabar seal: brand mark, chart eyebrow, Triệt, errors |
| `--brass` / `--brass-soft` | `#7a5a14` / `#f5edd8` | Đại hạn numbers, reference notes, Cát Cách tone |
| `--plum` / `--plum-soft` | `#6a3f78` / `#f2eaf5` | Numerology card on the landing, Đặc Biệt Cách tone |
| `--focus` | `#1f4535` | Single focus-ring colour |
| `--hover` / `--selected` | 8% accent / `#e7eee4` | Interactive states |

Star colours are unchanged: `PalaceBox` still maps Ngũ Hành classifications through the existing `chartPalette`, and the component test checks ≥4.5:1 contrast against `--surface` and `--selected`. Colour never carries meaning alone: brightness stays as text "(M)", Tuần/Triệt are labelled words, formation types are labelled headings.

### Spacing, shape, depth

Spacing tokens `--space-1…9` (4, 8, 12, 16, 24, 32, 48, 64, 96px). Radius: `--radius-sm` 6px (controls, tags, chart frame), `--radius-md` 10px (summary bar, sub-panels), `--radius-lg` 16px (panels, dialog), `--radius-pill` (nav CTA, segmented control). Shadows: `--shadow-sm` for resting surfaces, `--shadow-md` for the chart and the landing form, `--shadow-lg` for the dialog only. Layout: `--content-max` 1240px, `--gutter` fluid 16–40px, `--control-height` 48px, `--target-min` 44px.

### Component conventions

- **Buttons:** `.primary-button` (filled accent) and `.secondary-button` (outlined, used by chart actions and retry). Chart-internal buttons follow the same metrics.
- **Panels:** `.panel` + `.panel-header` shared by Cách cục and Trạng thái chứng cứ; content cards inside use a 3px tone rule on the left (`--tone`, set per formation type) instead of tinted boxes.
- **Forms:** 48px controls, 16px text, `--line-strong` borders, accent focus halo plus a visible outline for keyboard focus; validation uses `--danger` with a 4px left rule.
- **Disclosures:** FAQ, chart legend and the birth summary use custom +/− or ▾ markers with ≥44px targets.
- **Dialog:** centred 640px sheet with an accent top rule on desktop; bottom sheet (88dvh, safe-area padding) at ≤600px.

## CSS architecture

| Layer | File | Owns |
| --- | --- | --- |
| 1–2 Tokens, reset, base type | `index.css` | Fonts, tokens, reset, element defaults, reduced motion |
| 3–4 Shell and shared UI | `App.css` | App shell, site nav, footer, kicker/page intro, buttons, forms, panels, status messages, Numerology theme tokens and its unchanged legacy page rules, print shell |
| Route | `Landing.css`, `TuViExperience.css` | Landing sections; results heading, layout, birth summary, chart frame, results print |
| 5–6 Components | `components/Chart.css`, `CachCucPanel.css`, `StructuredAnalysis.css` | Chart (toolbar, board, palace, centre, focused mode, dialog, chart print); each analysis panel |

Every legacy chart, dialog and panel rule was removed from `App.css` after confirming its owner file now defines it, so there is no cross-file override chain. Responsive rules sit at the end of their owner file; print rules for the chart live only in `Chart.css`. Measured on the seven files: hardcoded hex values 203 → 50 (mostly token definitions), distinct raw font sizes 81 → 26 (remaining: print points, decorative glyph sizes, untouched Numerology rules), `!important` 13 → 6 (print and reduced motion only), Georgia/Times/Arial references 27 → 4 (Numerology legacy rules and the serif fallback stack).

## Improvements completed

| ID | What changed | Verified by |
| --- | --- | --- |
| VD01–03 | Be Vietnam Pro + Lora, token type scale, no text below 12px except print | Computed styles at all nine widths: body 16px, palace name 12–14px, minor stars 12–14px, major stars 14–17px; diacritics visually checked in landing, results, dialog and chart captures |
| VD04 | `App.css` 875 → ~180 lines; dead selectors removed; ownership per table above | Consumer grep before deletion; 340 component tests; build |
| VD05 | Ready chart gets the full content width; birth info becomes a summary bar above it | Chart width 876 → 1150px at 1280–1920; 947px at 1024 |
| VD06 | One board with shared 1px hairlines, framed centre with a faint ring, brightness typeset smaller, quieter Tuần/Triệt, dotted footer rule | Chart captures; new `PalaceBox` test keeps every star and marker text intact |
| VD07 | Palette tokens; formation tones via CSS variables | Visual comparison; contrast test |
| VD08 | Ready status is a small status line; outline only on `:focus-visible` | Results captures |
| VD09 | Shared `.panel` primitive and tone-rule cards | Panel captures |
| VD10 | Scrollable single-row nav on small screens; 15–16px landing copy; segmented chart switch; mobile bottom-sheet dialog; chart bleeds to the viewport edge on ≤820px | Captures 320–768; no page horizontal overflow at any width |
| VD11 | Print uses shared hairlines and token-driven point sizes; full board even from focused mode | Print emulation capture and A4 PDF |

Tablet/phone density: with the chart at its 736px minimum (horizontal scroll on phones, fits 768px tablets), five sample charts show no mid-word breaks, no overflowing cell and no footer wrapping; one long pair ("Hóa Quyền (M)" beside "Thiên Thương") wraps at a word boundary in one chart. At ≥1024px no star label wraps.

## Before and after

Captured with Playwright/Chromium at the stated width against the same birth input (15/8/1990, 10:00, Nữ). Images are downscaled; tall pages are cropped to the top.

| View | Before | After |
| --- | --- | --- |
| Chart, 1440px | [Twelve boxed cells, 876px](assets/tuvi-visual/before-chart-1440.png) | [One board, 1150px](assets/tuvi-visual/after-chart-1440.png) |
| Results page, 1440px | [Chart beside a form column](assets/tuvi-visual/before-results-1440.png) | [Summary bar above a full-width chart](assets/tuvi-visual/after-results-1440.png) |
| Landing, 1440px | [Georgia with split diacritics](assets/tuvi-visual/before-landing-1440.png) | [Lora and Be Vietnam Pro](assets/tuvi-visual/after-landing-1440.png) |
| Chart, 768px | [Before](assets/tuvi-visual/before-chart-768.png) | [Compact chart tier](assets/tuvi-visual/after-chart-768.png) |
| Focused palace, 390px | [Before](assets/tuvi-visual/before-focused-palace-390.png) | [After](assets/tuvi-visual/after-focused-palace-390.png) |
| Dialog, 390px | [Centred modal](assets/tuvi-visual/before-dialog-390.png) | [Bottom sheet](assets/tuvi-visual/after-dialog-390.png) |
| Cách cục, 1440px | [Yellow cards, bright badge](assets/tuvi-visual/before-cachcuc-1440.png) | [Shared panel, tone rule](assets/tuvi-visual/after-cachcuc-1440.png) |
| Results, 390px | [Before](assets/tuvi-visual/before-results-390.png) | [After](assets/tuvi-visual/after-results-390.png) |

The "Lá số đã sẵn sàng" status shows a focus ring in these captures because the page was opened directly by URL and the status receives programmatic focus without prior pointer input, so `:focus-visible` matches. After a mouse submit no ring is drawn.

## Independent reviews

Three reviewers that did not make the implementation decisions critiqued the rendered result (screenshots plus a live server) and the CSS.

| Reviewer | Fixed | Left, with reason |
| --- | --- | --- |
| A — Visual design | Centre panel read as a second card (inset frame removed, ring softened); sparse palaces had large gaps (major-star area 3.25 → 2.75rem); brightness markers too faint (opacity removed); gradient panel headers flattened; Triệt chip louder than Tuần (shared neutral fill, colour kept in text); analysis H3s now Lora; chart actions use pill shape to match the mode switch; landing card decorations moved away from headings | English formation text comes from the API (content layer). The plum "9" in the hero deliberately references Numerology. Evidence-pick tiles keep their single-string labels (splitting them is a component change). |
| B — CSS architecture | Tablet bleed margin leaked into print (reset); a global `@page` in `numerology.css` overrides the chart's 9mm margin (a named chart page was tried, but Chrome then split the grid over 20 pages, so it was reverted; the board fits one A4 page at 14mm too); `--line-strong` raised to ≥3:1 for control borders; placeholder opacity removed; focused-mode screen rules leaking into print; shared `.panel-header` mobile rule moved to `App.css`; print `.form-container` hiding scoped to the results layout; unused tokens removed; `break-inside: avoid` on the printed board | Numerology legacy rules stay in `App.css` and Numerology's own muted colour on tinted panels is unchanged (Numerology styling is out of scope; moving rules across files would change cascade order). Inert hook classes in JSX (`cach-cuc-header`, `pos-*`, …) are kept as test/semantic hooks. |
| C — UX/accessibility | Brightness markers floor at 11px; header nav fits at 320px; text links ≥24px tall | ~100 keyboard stops through the full chart and a focusable chart scroller that does not scroll on desktop: both pre-date this change and need a behavioural change (skip link or roving focus), proposed as follow-up. Verified passing: muted-text contrast (≥5.2:1), visible focus on every chart control, dialog focus trap/Escape/focus return, reduced motion, print showing all 12 palaces and the centre on one A4 page. |

## Remaining limitations

- Numerology headings still use Georgia (Numerology styling is out of scope) and show the same detached diacritics on Windows; the fix is to switch `numerology.css` to `var(--font-serif)`.
- Formation cards display API text that is partly English ("Formation identity; catalog interpretation is withheld."); changing it belongs to the API/content layer.
- Verified in Chromium on Windows only; Safari/Firefox rendering and real-device touch were not tested. `color-mix()`, container queries and `text-wrap` require 2023+ browsers; older browsers fall back to slightly less refined colours and wrapping but keep the layout.
- `numerology.css` sets a global `@page` margin of 14mm that also applies to the Tử Vi print; the chart fits one A4 page regardless, and scoping that rule belongs to Numerology.
- Keyboard users tab through every star in the full chart; a skip link or roving focus is a separate behavioural change.
- Visual QA is screenshot review plus DOM measurements, not a WCAG certification.
