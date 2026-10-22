# Integration plan: calendar correctness and evidence-based domain V3 (2026-10-22)

**Base:** `main` at `54e159a` (#159 merged). Delivery is a Draft PR from `claude/calendar-v3`. Workflow: B3 `workflows/feature-implementation.md` and the [test strategy](../engineering/quality/TEST_STRATEGY.md).

## 1. What exists (from code)

| Area | State | Where |
| --- | --- | --- |
| Default converter | Hồ Ngọc Đức packed tables TK13–TK22, plus `jdn()`. `jdn()` switches to Julian below JD 2299161 (1582-10-15). Range 1200-01-31 to 2199-12-31. | `backend/src/engine/lunar.js` |
| Known converter behaviour | **H-MER:** before 1929 the converter follows Beijing local time, from 1929 to 1967 UTC+8, and from 1968 UTC+7. The change years are AI recall. **1925 Tết:** the converter gives 01-25, astronomy gives 01-24, cause unknown. **1800–1899:** 16 month and leap rows of unknown cause. **Before 1800:** 106 defective years (C-3). **Julian/Gregorian:** the converter and the input gate disagree (C-4). | [TEMPORAL_SOURCE_VALIDATION_V2](../engineering/TEMPORAL_SOURCE_VALIDATION_V2.md) §4, [CALCULATION_AUDIT](../engineering/quality/CALCULATION_AUDIT.md) |
| Independent oracle | Meeus new moons and solar terms; Delta T from Espenak & Meeus 2006. Covers 1800–2199 and three meridians. Anchors: AstroPixels 2007 and 2023, plus the 9-row Tết table. | `backend/test/fixtures/independentLunisolar.mjs`, `lunisolarOracle.test.mjs` |
| Evidence statuses | 12 window dates; range codes; 1800–1899 UNRESOLVED; before 1800 BLOCKED | `backend/src/time/calendarEvidence.js` |
| Time Context V2 / Thái Tuế | Internal; evidence-gated | `backend/src/time/timeContext.js`, `temporalStructure.js` |
| Domain candidates | 6 disabled entries (CO-1 union); DE-P2-06 and DE-P2-09 ABSTAIN | `semantics/candidateProfile.js`, [EVALUATION](../engineering/semantic-engine/domain-candidates/EVALUATION.md) |

## 2. Design decisions

1. **The default converter is never changed.** `solarToLunar` and the chart engine stay byte-identical. The applicability sha stays `f6ba17c8…` (647 charts / 770 hits).
2. **Calendar profiles are data, not a second engine.** A new internal module `backend/src/calendar/calendarProfiles.js` holds a registry of versioned profiles. Each has a stable id, date range, provenance, meridian or time convention, evidence status and unsupported-date handling.
   - The `legacy-hnd-tables` profile is the existing converter.
   - Comparison profiles (Vietnamese reference, Chinese meridian, experimental historical) are **month-start tables**: a sorted list of {Julian day of month 1st, lunar year, month, leap}. They are generated offline by a script from the existing astronomical model, and from published data where it exists. They are pinned with a sha and their provenance.
   - Conversion is a lookup in that table. There is no astronomy at runtime.
   - Dates outside a profile's evidence range return UNRESOLVED or BLOCKED, never a value.
   - The module is opt-in and not imported by the engine, the pipeline or any route; an isolation test guards this.
3. **Kinds of evidence are always distinguished:**

   | Code | Meaning |
   | --- | --- |
   | `PUBLISHED_REFERENCE` | A dated calendar published by an institution, with URL and access date |
   | `PUBLISHED_ASTRONOMY` | Published astronomical data, e.g. new-moon instants |
   | `COMPUTED_ASTRONOMY` | The Meeus model |
   | `ENGINE_CONVENTION` | A B3 engine convention |
   | `AI_RECALL` | Historical claims without a located source; never used as a rule |

   No AI-created fixture is labelled expert-verified. Expected values never come from the converter under test.
4. **The impact report compares profiles, never estimates.** Every reported difference is observed by running both profiles. Calendar-level differences (lunar date, year, leap, month start) are reported separately from chart-level ones (Mệnh/Thân, star placements, Tứ Hóa via the year stem, internal eligibility). No raw birth data: dates are reported as calendar facts, and chart rows by aggregate count.
5. **Board verdicts are internal editorial records.** The vocabulary is PROVISIONAL_SUPPORTED, PROVISIONAL_SUPPORTED_WITH_LIMITATIONS, CONTESTED, REJECTED and ABSTAIN_INSUFFICIENT_EVIDENCE. They never activate an entry or act as owner approval.

## 3. Ownership (separate worktrees; exclusive files)

| Agent | Model / effort | Owns |
| --- | --- | --- |
| A Vietnamese historical calendar research | Opus, high | `docs/engineering/calendar/VN_HISTORICAL_CALENDAR_V3.md`, `backend/test/fixtures/publishedCalendarReferences.mjs`, `backend/test/publishedCalendarReferences.test.mjs` |
| B Calendar algorithm and meridian audit | Opus, high | `docs/engineering/calendar/CONVERTER_AUDIT_V3.md`, `backend/scripts/calendarTableDecode.mjs` (read-only decoder of the TK tables) |
| C Independent astronomical oracle | Opus, high | `backend/test/fixtures/independentLunisolar.mjs`, `lunisolarOracle.test.mjs`, `backend/test/fixtures/publishedNewMoons.mjs`, `backend/test/publishedNewMoons.test.mjs` |
| D Calendar profiles and impact analysis | Sonnet, medium | `backend/src/calendar/**`, `backend/scripts/buildCalendarProfiles.mjs`, `backend/scripts/calendarImpactReport.mjs`, `docs/engineering/calendar/calendar-impact-report.json`, `docs/engineering/calendar/CALENDAR_PROFILES_V3.md`, `backend/test/calendarProfiles*.test.mjs` |
| E1 / E2 Board members (source analyst / edition critic) | Opus, high | `docs/engineering/quality/adjudication-board/candidates-v3/E1.md` and `E2.md` (independent; no access to each other's files) |
| F Annual Thái Tuế sources | Opus, high | `docs/engineering/THAI_TUE_VALIDATION_V3.md`, `backend/test/thaiTueSources.test.mjs`, and `temporalStructure.js` only when evidence supports a change |
| G Domain correctness reviewer | Opus, high | review notes only |
| H Engineering and security reviewer | Opus, high | review notes only |

**The Lead owns:**
- `runTests.mjs` and `TEST_FIXTURES.md`;
- `calendarEvidence.js` updates driven by findings;
- the board synthesis (`candidates-v3/DECISIONS.md`) and any candidate profile changes it implies;
- the roadmap and the progress report.

Nobody edits frontend files, `lunar.js` or `tuviRules.mjs`, existing files under `docs/knowledge/research`, or the 14 claims.

## 4. Order

1. Run A, B, C, D (profile infrastructure and the impact harness), E1, E2 and F in parallel.
2. D fills the profile tables from A, B and C's findings. The Lead updates the evidence statuses and synthesises the board.
3. G reviews A, C, E, F and the domain side of D. H reviews D, the calendar-evidence changes and isolation.
4. Fix CRITICAL, HIGH and MEDIUM findings, revalidate, then update the Draft PR.

## 5. Invariants at every merge

- `solarToLunar` and the chart output are unchanged; the applicability sha is `f6ba17c8…` (647 / 770).
- The 14 claims stay withheld. `RECORD_GRANTS` is empty. Tứ Hóa is unchanged. Every candidate entry is `enabled: false`. No public field is added.
- Backend `test:ci`, every `--check` script, research CI, the freeze check and doc links pass.
