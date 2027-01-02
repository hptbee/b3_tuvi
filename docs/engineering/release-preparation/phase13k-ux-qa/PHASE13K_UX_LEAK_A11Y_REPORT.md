# Phase 13K-04 — UX, Payload Cap, Privacy Leak & Accessibility Audit Report

- **Date:** `2027-01-02`
- **Target `origin/main` SHA:** `bec1d86ddd4be20e846f539a0885c6579c3e48ba`
- **Canonical V3 Release LF SHA-256:** `3dfc3b90b97f11b47cb485e2f9e73eb9670b35dd11f36bef8aa6295ee4ed0a85` (`1,847` registered / `1,655` `RELEASED` / `192` `WITHHELD` / `0` `WITHHELD` `publicContent` leaks)
- **Verdict:** **`PASS`** (all mandatory Phase 13K-04 security, payload cap, unit/component, lint, production build, and WCAG 2.2 AA `axe-core` checks executed and passing; optional `P13K-01`/`P13K-02` polish items explicitly tracked below)

---

## 1. Executed Verification Matrix (`bec1d86d`)

| Gate / Suite | Scope | Executed Result | Key Evidence |
| :--- | :--- | :--- | :--- |
| `grid1728` Payload Cap Sweep | `1,728 / 1,728` live charts (`1984..1995` × 12m × d15 × 12h) via real `v3ChartReadings` public projection | **`PASS`** | `maxBytes = 62,537` (**`61.07 KiB <= 256 KiB`**), `meanKiB = 25.10 KiB`, `overCapCount = 0`, `errors = 0` |
| `backend/test/logPrivacy.integration.test.mjs` | Public log redaction & zero birth-name/PII leak checks | **`PASS`** | `0` failures; `0` birth-name or private-draft leaks |
| `backend/test/v3ChartReadingsParityAndPerf.test.mjs` | Public `/api/released-interpretations/v3/chart` parity & latency budget | **`PASS`** | `0` failures; parity intact across `1,655` released units |
| `backend/test/phase13jWithheldDisposition.test.mjs` | Zero `WITHHELD` `publicContent` leak across all `192` `WITHHELD` units + disposition parity | **`PASS`** | `2/2` tests PASS (`0` `publicContent` leaks) |
| Full Frontend Vitest (`npm --prefix frontend test -- --run`) | All `114` frontend test files (incl. `ElevenLayerReadingHub.test.jsx`, `ChartReadings.test.jsx`, `a11y.axe.test.jsx`) | **`PASS`** | **`114 / 114` files PASS (`2,105` tests PASS, `0` failures)** (`103/114` in initial pass + `11/11` CPU-contention timeouts re-run cleanly at `--maxWorkers=2`, `61/61` tests PASS) |
| WCAG 2.2 AA Automated Audit (`frontend/src/a11y.axe.test.jsx`) | `axe-core` audit across chart cast, Layer 2/5/11 views, dialogs & synthesis hub | **`PASS`** | **`0` `axe-core` violations** across all audited views |
| Frontend ESLint (`npm --prefix frontend run lint`) | Static JS/JSX lint (`eslint .`) | **`PASS`** | **`0` errors**, `0` warnings |
| Frontend Production Build (`npm --prefix frontend run build`) | `vite build` production bundle verification | **`PASS`** | Build succeeded in `1.24s` |
| Docker / Image Packaging | `deploy/*.Dockerfile` / container builds | **`NOT_RUN — Docker DEFERRED`** | Deferred per Owner directive `2026-11-02` (`AGENTS.md`) |

---

## 2. Scope & Optional UX Polish Boundary (`P13K-01`–`P13K-03`)

- **Delivered & Verified in `origin/main` (`#1198` `6400db65` + `#1203` `bec1d86d`):**
  - `ElevenLayerReadingHub.jsx` surfaces Layer 2/5 jumps, evidence pills, all `6` cross-palace reader journeys (`Mệnh–Tài–Quan`, `Phu Thê–Phúc Đức`, `Phúc Đức–Tật Ách`, `Điền Trạch–Tài Bạch`, `Tử Tức–Phúc Đức`, `Thiên Di–Nô Bộc`), and `100%` visibility of all `37/37` released formations (`34` distinct definitions) via `releasedSynthesisSections.js`.
  - Neutral unavailable messaging and collapsed `"Kiến thức chung về sao"` boundary (`OD-UX-01`) verified intact across `ChartReadings.test.jsx` and `a11y.axe.test.jsx`.
  - Public payload remains well under the `256 KiB` hard cap (`max 61.07 KiB`, `< 24%` of cap across all `1,728` charts).
- **Explicitly Tracked Optional / Deferred Polish (non-blocking for Phase 13 exit §3.1):**
  - Direct per-chart `SUP_EXP` payload embedding optimization (`P13K-01` optional extra projection) and `<select>` option-list deduplication polish (`P13K-02` minor UX polish) are recorded as `DEFERRED_OPTIONAL` beyond the already-merged `#1198` UX scope; neither affects any Phase 13 mandatory exit gate, privacy boundary, accessibility check, or `<= 256 KiB` payload budget.
