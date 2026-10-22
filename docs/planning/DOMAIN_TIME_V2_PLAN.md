# Integration plan: Tử Vi domain expansion and time analysis V2 (2026-10-22)

**Base:** `main` at `314d334` (#156 and #157 merged). Delivery is a Draft PR from `claude/domain-time-v2`; nothing here is on `main` until it merges. Workflow: B3 `workflows/feature-implementation.md` (understand → plan → implement → verify → review → fix → re-verify) and this repo's [test strategy](../engineering/quality/TEST_STRATEGY.md).

## 1. What exists (read from code, not labels)

| Area | Current state | Where |
| --- | --- | --- |
| Default interpretation | 14 claims, all withheld; 647 charts / 770 hits on the 1,152-chart cohort (applicability sha `f6ba17c8…`) | `docs/knowledge/interpretation-claims.json`, `backend/scripts/interpretationApplicability.mjs` |
| Provisional profile | `b3-provisional-editorial/v1`: board readings that only **modify the 14 claims** (EXCLUDES/WIDENS/QUARANTINES). It cannot hold a new claim. | `backend/src/knowledge/semantics/provisionalProfile.js`, [J_PROVISIONAL_PROFILE](../engineering/semantic-engine/J_PROVISIONAL_PROFILE.md) |
| Semantic Engine V1 | condition, qualifiers, contradiction, brightness, diagnostics, shadow, adapter | `backend/src/knowledge/semantics/` |
| Domain-expansion research | 55 candidates. 8 are SAFE_TO_PREPARE (DE-P2-01…07, DE-P2-09; Tài Bạch and Điền Trạch). Errata: E-1 (DE-P2-07 tail is opposite-direction), E-2 (DE-P2-09 flank reading open), E-3 (8 is a lower bound). | `docs/knowledge/research/domain-expansion-v1/` (frozen) |
| Annual Thái Tuế | `luuThaiTuePosition`: opt-in palace pointer, profile `quanshu-ming-qing-year-branch-palace-v1`. It rests on one worked example plus 12 year-branch headings. It is not wired into `createFortuneTimeContext`. | `backend/src/time/temporalStructure.js`, [TEMPORAL_STRUCTURE_V1](../engineering/TEMPORAL_STRUCTURE_V1.md) |
| Time context | Internal `createFortuneTimeContext` (`b3.fortune-time-context/1`) with 10 capabilities. `luu_nien` and `luu_tinh` are blocked. | `backend/src/time/timeContext.js`, [TIME_ANALYSIS_STATUS](../engineering/TIME_ANALYSIS_STATUS.md) |
| Public time data | `/analyze` `time` = `timeOverlay`: natal decade labels, modern Đại hạn/Tiểu hạn, and Thiên Đức/Nguyệt Đức branch placements. `time.research` is enum-only since #156. | `backend/src/time/timeEngine.js`, [PUBLIC_API_CONTRACT_V1](../engineering/PUBLIC_API_CONTRACT_V1.md) |
| Calendar oracles | AstroPixels new-moon instants for 2007 and 2023, and a 9-row Tết table | `backend/test/fixtures/calendarUtc7.mjs`, `backend/src/data/placementReference.json` |

**Gaps this sprint closes:**
- No container for new internal candidate claims.
- No independent predicate oracle for the 8 candidates.
- No calendar oracle that spans years.
- The Thái Tuế pointer is not part of the shared time context.

## 2. Design decisions

1. **Candidate profile, separate from the 14 claims.** A new opt-in module `semantics/candidateProfile.js` plus `profiles/b3-domain-candidates.v1.json`:
   - gate `internal-domain-candidates/v1`, active only on an own data property `enabled === true`;
   - every entry `enabled: false` by default;
   - evaluation through the existing `condition.js` (`evaluateSemanticCondition`, `factsForChart`), so there is no second engine;
   - exclusions are expressed as Semantic Engine qualifiers or conditions, never with new operators;
   - output holds entry ids and reason codes only;
   - not imported by the pipeline, eligibility, `publicAnalysis`, routes, `app.js` or `server.js` (the existing import-graph guard is extended).

   Each entry carries:
   - a stable id `B3-DC-v1-NNN` and its research id;
   - locator, edition and source profile;
   - palace scope;
   - condition and exclusion trees;
   - unresolved behaviour;
   - errata references;
   - cohort delta;
   - a rollback note: flip `enabled` or delete the entry, with no other dependency.
2. **Candidates are evaluated, not promoted.** SAFE_TO_PREPARE is not source approval. A candidate becomes an entry only if Worker A's evaluation finds its predicate bounded and source-supported. Every other candidate is ABSTAIN with an exact blocker. Expected per the errata:
   - DE-P2-09 is blocked unless the flank reading is settled;
   - DE-P2-07 must exclude on the six stars, fail-closed.
3. **Time Context V2 is additive.** The `luu_thai_tue` capability is added to `createFortuneTimeContext` by delegating to `luuThaiTuePosition`, so no calculation is duplicated. Explicit sections separate:
   - natal context;
   - viewing-year context;
   - age convention;
   - temporal profile;
   - structural position;
   - provenance;
   - capability status.

   It stays internal and opt-in. `timeOverlay` (public) is not changed by this workstream.
4. **Independent oracles are written without reading the implementation under test:**
   - candidates: a literal reading of raw chart boxes, from the source line and the research record;
   - calendar: an independent astronomical new-moon and solar-term computation (Meeus) for lunar New Year and leap months across years, plus the published AstroPixels instants.
5. **Public API:** decided only after the temporal source validation. The default is to keep it internal and write a precise handoff. Exposure needs a source-safe structural position, an existing public analogue and a backward-compatible additive field with a profile id and capability status.

## 3. Ownership (exclusive file sets; separate worktrees)

| Agent | Model / effort | Owns | Must not touch |
| --- | --- | --- | --- |
| A Candidate evaluation | Opus, high | `docs/engineering/semantic-engine/domain-candidates/EVALUATION.md`, `candidate-specs.json` | code, frozen research |
| B Candidate implementation | Sonnet, medium | `semantics/candidateProfile.js`, `profiles/b3-domain-candidates.v1.json`, `backend/scripts/domainCandidateReport.mjs`, its report JSON, `backend/test/candidateProfile*.test.mjs`, `semanticShadowIsolation` guard list | `provisionalProfile.js`, the 14 claims, public files |
| C Temporal source validation and calendar oracle | Opus, high | `docs/engineering/TEMPORAL_SOURCE_VALIDATION_V2.md`, `backend/test/fixtures/independentLunisolar.mjs`, `backend/test/lunisolarOracle.test.mjs` | `backend/src/**` |
| D Time Context V2 | Sonnet, medium | `backend/src/time/timeContext.js`, `temporalStructure.js`, `backend/test/timeContextV2.test.mjs`, `docs/engineering/TIME_CONTEXT_V2.md` | `timeEngine.js`, `lunar.js`, public files |
| E Candidate oracle and golden fixtures | Opus, high | `backend/test/fixtures/domainCandidateGolden.json`, `backend/test/domainCandidateOracle.test.mjs`, `backend/scripts/domainCandidateOracle.mjs` | B's module (no import or read before its own oracle is committed) |
| F Public API boundary | Sonnet, medium (after C) | `timeEngine.js`, `publicAnalysis.js` (only if justified), `PUBLIC_API_CONTRACT_V1.md`, `FRONTEND_API_HANDOFF.md`, `publicApiContract.test.mjs` | `backend/src/time/timeContext.js`, frontend |
| G Domain and source review | Opus, high | review notes only | anything it reviews |
| H Engineering, security and integration review | Opus, high | review notes only | anything it reviews |

The Lead owns:
- `backend/scripts/runTests.mjs` and `docs/engineering/TEST_FIXTURES.md`; workers list their new tests and the Lead registers them;
- the integration merges and the agreement test between B's registry and E's oracle;
- the roadmap and the progress report.

No agent edits frontend files.

## 4. Order

1. A, B (infrastructure with synthetic entries), C, D and E run in parallel.
2. B adds entries from A's specs. The Lead adds the B↔E agreement test. F runs on C's result.
3. G reviews A, B and E. H reviews B, D and F, plus the integration. Neither reviews its own work.
4. Fix confirmed CRITICAL/HIGH/MEDIUM findings, revalidate and update the Draft PR.

## 5. Invariants checked at every merge

- 14 claims withheld; 647 / 770; applicability sha `f6ba17c8…` unchanged.
- Provisional profile report and audit `--check` unchanged.
- No public interpretation grant.
- `RECORD_GRANTS`, `owner_released`, Tứ Hóa and calendar conventions unchanged.
- Frozen research append-only; freeze `--check` shows 0 changes to existing files.
- Backend `test:ci`, every `--check` script, research CI and doc links pass.
- Classical Đại hạn, Tiểu hạn, lưu Tứ Hóa, lưu Lộc, lưu tinh and Nguyệt hạn stay blocked unless C finds adequate evidence; no fortune text.
