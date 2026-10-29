# Roadmap rebaseline audit (2026-10-29)

**Baseline:** `main` `26a849335ac2d038a6280c6c444f980f4c376a4d`. At the time of this audit:
- `origin/main` had no newer commits;
- the only open PR was #259, which is docs-only and changes no release status.

**Author:** Claude Opus 5.5 (`claude-opus-5-5`), acting as lead with independent review sub-agents (§6).

**Nature:** an engineering and planning audit. It is not an owner decision, an editorial approval, expert verification or a release permission.

**Outputs:**
- [MASTER_ROADMAP](../../planning/MASTER_ROADMAP.md) (plan);
- [CURRENT_STATUS](../../planning/CURRENT_STATUS.md) (status);
- [DOCUMENTATION_CLEANUP_REPORT](DOCUMENTATION_CLEANUP_REPORT.md) (docs).

## 1. Inputs and how they were weighed

| Input | Weight |
| --- | --- |
| Code, tests, release artifacts and ledgers at the baseline | **Primary.** Every status in CURRENT_STATUS cites one of them. |
| Tests run on 2026-10-29: backend unit 1375/1375; frontend Vitest 1149/1149; release tests 71/71; V3 runtime 56/56; 30 calendar, engine and time files | Primary. These are new runs, recorded in the [feature audit §2](B3_TUVI_FEATURE_AUDIT_CLAUDE_2026-10-29.md#2-frozen-baseline-and-methodology). |
| GitHub: `gh run list`, `gh pr list`, PR #253 comment `6489809739`, PR #257 | Primary for CI and owner-decision facts |
| [Claude feature audit](B3_TUVI_FEATURE_AUDIT_CLAUDE_2026-10-29.md) | Evidence. Key claims were re-checked by the lead (that audit's §12.3). |
| [Owner-supplied audit comparison V4](B3_TUVI_AUDIT_COMPARISON_V4_2026-10-29.md) | Proposal. Adopted where it is consistent with the code (§4). |
| Earlier roadmaps, handoffs and audits | Evidence of intent only. They are never treated as status on their own. |

## 2. Why the roadmap had to change

1. **Status ownership had drifted.** `docs/planning/TUVI_ACTIVE_ROADMAP.md` §0 was last updated on 2026-10-26 (`f6303b6f`). It still says that V3-P3 engineering is pending, P4/P5 runtime is pending, P6 is unmerged and P7 is "not started". Code at the baseline contradicts each of these:
   - `interpretationV3/p3Runtime.js`, `palaceDossiers.js`, `wholeChartDossier.js`;
   - the gateway mounted at `backend/src/app.js:59`;
   - the P7 modules `temporalCanonicalProposal.js` and `annualMa.js`.
2. **There was no operational milestone.** No plan covered the fact that hosted CI has been stalled since 2026-10-25, which is the main current risk: 22 queued `workflow_dispatch` runs, and the last completed `main` push run at 2026-10-25T13:46Z.
3. **Governance defects found by audits were not on the plan:**
   - The provenance rule is stronger than its validator: `docs/tuvi/RELEASE_GOVERNANCE_V2.md:185` vs `backend/src/knowledge/stars/aiReleasePolicy.js:452,512`. This affects the live `tu_vi` release.
   - `scripts/release/check-star-ledger.mjs:386` binds superseded digests to `starIds[0]` only.
   - The gateway serves only `matches[0]` (`backend/src/knowledge/v3Release/v3Runtime.js:30`).
   - There is no correction path for approved-but-flawed text.
4. **Scope was over-read.** "P2 merged" was easy to read as coverage. In fact:
   - the units cover 14 of 168 cells, all on Reference Chart 001;
   - `palaceDossiers.js:26` requires exactly 119 units;
   - only 39 of 119 units have both a positive and a negative witness.
5. **Calendar and time correctness gaps had no owner:**
   - T01 stays READY on boundary-uncertain natal dates (`backend/src/time/timeContext.js:338`);
   - the public overlay ignores calendar certainty;
   - annual Nguyệt Đức always equals Thái Tuế.

## 3. Decisions taken in the rebaseline

| Decision | Rationale |
| --- | --- |
| Keep OD-IR-01 and the V3 phase acceptance criteria unchanged | They are owner decisions; this audit has no authority to change them. MASTER_ROADMAP orders milestones *across* phases instead. |
| Put CI (M0) and governance integrity (M1) first | Every other claim depends on enforced gates. |
| Release **one** V3 unit first (M2), not two | Agrees with V4's stricter position. The release path is unproven, and one unit is enough to prove it. |
| Treat per-cell P2 (M3) as the critical path for user value | Ref001-per-chart authoring cannot generalize (finding 4). |
| Give calendar and time correctness a separate milestone (M4) | These are fixable without any owner decision, and T01 depends on them. |
| Make synthesis (M6) wait on D-4/D-5 and M3 | Dossiers already stay at `method: NONE`; building more before the decisions adds no user value. |
| Use priority classes **PRI-0..3** rather than P0..P3 | Avoids a collision with the V3-P0..P7 phase names. |
| No completion percentage | Measures have different denominators (CURRENT_STATUS §4). |

## 4. Reconciling the Claude audit with the V4 comparison

| Topic | Claude audit | V4 comparison | Adopted |
| --- | --- | --- | --- |
| First release size | at most 2 units | 1 pilot, a 2nd only after success | **V4** (one) |
| CI wording | "48 merges unvalidated" | "hosted protection evidence is absent; root cause undiagnosed" | **V4 wording**. The count is kept as an observation. |
| CRLF fix | `.gitattributes eol=lf` or normalize | Investigate the bytes first; never rewrite frozen bytes | **V4** |
| Gateway `matches[0]` | Fix before the 2nd release in a cell | Fail closed for >1; multi-result needs a versioned contract | **V4** |
| T01 uncertainty | Confirmed by probe | Strongly supported; needs fixtures | Both: fixtures are required in M4 |
| Missing predicates | Absent from `backend/src` | Do not infer that no equivalent guard exists | **V4 caution.** M3 adds predicates only where located clauses require them. |
| Separate calendar/time milestone | Raised as risks only | Folded into M6 (T01) | **New M4.** The overlay gating also affects modern Đại/Tiểu hạn, not only T01. |
| Root-cause owner for CI | — | Codex and repo admin | Lane `ENG + admin` |

## 5. Facts re-verified at the baseline by the lead

| Fact | How it was checked |
| --- | --- |
| Release counts 1/14, 0/12, 0/161, 0/4 | `grep '"publication": "released"'` on the four artifacts |
| `docs/knowledge/releases/authorized-reviewers.json` is empty | read directly |
| Formation research decisions: 14 / 39 / 9 / 1; 0 expert-verified | `docs/knowledge/combination-research.json` |
| `KNOWLEDGE_RECORD_INDEX.json`: 168 indexed, 167 contextual cells | read directly |
| `tu_vi` approval provenance text: "request id is not exposed to the session and is not recorded" | read directly |
| `v3Runtime.js:30` `matches[0]`; `palaceDossiers.js:26` 119-unit lock | read directly |
| `thienDuc.js` (annual from Tí) vs `tuviRules.mjs:235-236` (natal from Tị); transcription line 13 | read directly |
| `timeContext.js:338` closes `luu_thai_tue` only on CONFLICTING | read directly |
| CI run state | `gh run list --repo hptbee/b3_tuvi --limit 40` |
| T01 scope record and owner comment | `gh api …/issues/comments/6489809739`; `docs/planning/OD_P7_T01_SCOPE_DECISION.md` |

## 6. Independent review

Four review sub-agents challenged the drafts:
- **A:** domain completeness;
- **B:** architecture and technical debt;
- **C:** roadmap and dependencies;
- **D:** documentation quality.

Their findings and how they were resolved are recorded in [DOCUMENTATION_CLEANUP_REPORT §6](DOCUMENTATION_CLEANUP_REPORT.md#6-independent-review-and-reconciliation). No reviewer was the author of the reviewed text, but all are AI sessions of the same model family. This is not human review.

## 7. Limitations

- Classical correctness of placements, brightness and Tứ Hóa is not established. There is no expert or authenticated page-image access.
- Not run:
  - the backend integration suite;
  - browser E2E;
  - the mutation suites;
  - the 1,152-chart P1 parity cohort;
  - a Linux `check-star-ledger` run (expected to pass on LF; not demonstrated).
- The CI root cause is not diagnosed.
- Provider request ids reported to exist in host logs were not accessed.
