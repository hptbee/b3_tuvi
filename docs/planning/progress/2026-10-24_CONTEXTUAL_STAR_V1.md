# Progress report: Contextual Star Interpretation V1 (2026-10-24)

**Base and branch.** `main` at `f85426b`, re-merged with `3d29405` (#175, #176). Branch `claude/contextual-star-v1`, Draft PR to `main`. Plan: [CONTEXTUAL_STAR_V1_PLAN](../CONTEXTUAL_STAR_V1_PLAN.md).

**Release state: internal only, everything WITHHELD.**
- The 88 contextual entries are disabled, and every resolver candidate reports eligibility `WITHHELD`.
- No route, public response, `/api/stars` or `/analyze` field changes.
- Unchanged: the 14 claims (still withheld), `RECORD_GRANTS`, the star release ledger and reviewers, Calendar V4, star placement and the frontend.
- A structural MATCH is engineering evidence, not an approved interpretation.
- All reviews in this sprint are AI reviews, not human or expert approval.

## 1. Existing-engine discovery

- **Semantic Engine V1** (`semantics/condition.js`) already had:
  - the placement leaves;
  - Kleene `and`/`or`/`not`;
  - blocked placeholders: `brightness`, `tu_hoa` and `marker` always evaluate UNRESOLVED;
  - pluggable `ctx.resolvers`.
- **Contextual assets that already existed:**
  - the 14 withheld claims, which are palace-specific;
  - the domain candidate profile (6 disabled entries, CO-1 rule);
  - the provisional profile;
  - contradiction diagnostics;
  - brightness profiles, none approved (v1-018).
- **The gap:** no birth-stem or school-aware Tứ Hóa operand, no per-star × palace candidate catalogue, no conflict or duplicate handling across candidates, and no quality linter.

## 2. Coverage matrix (14 × 12)

The matrix is `docs/knowledge/research/contextual-stars-v1/COVERAGE_MATRIX.json` (revision 2, after domain review F2). The readable version is [MATRIX.md](../../knowledge/research/contextual-stars-v1/MATRIX.md).

| Status | Cells |
| --- | ---: |
| SOURCE_SUPPORTED | 46 |
| CONDITIONAL_SUPPORT | 78 |
| SOURCE_CONFLICT | 43 |
| INSUFFICIENT_EVIDENCE | 1 (Thất Sát × Điền Trạch) |
| NOT_APPLICABLE | 0 |

- **Policy-blocked:** Tử Tức, Tật Ách and Phụ Mẫu (42 cells) are classified but never implemented.
- **Mệnh/Thân stays in Mệnh:** those statements are never generalised to other palaces, and generic star descriptions do not count as support.
- **Hard disputes** always surface as SOURCE_CONFLICT.
- **Branch coverage.** "Almost no insufficient cells" holds only at cell level. Each cell carries `branchCoverage`. Of the 126 non-blocked cells:
  - 63 can address all 12 branches;
  - 16 can address 7–11;
  - 43 rest only on co-host clauses and cover 4–6 branches;
  - 4 cover 1–3.
- **Qualifier catalogue** (`QUALIFIERS.json`): brightness, Tứ Hóa, birth stem, co-host, malefic and tam hợp / opposite, kept separate from the cell statuses.
- **Witnesses.** Every palace-section clause rests on one Qing / iztro transcription (J2). Ming W1 corroborates only juan-3 formation verses, and it is an AI transcription that a human has not verified.

## 3. Pilot: Tử Vi and Thiên Phủ

- **Thiên Phủ** has the cleanest row: 6 of 9 non-blocked cells supported, one hard Mệnh slice.
- **Tử Vi** has the densest evidence, with 3 existing claims and the top-scored cell (Tài Bạch), but it has 5 hard disputes in non-blocked cells. The worst are the Tử Phá and Tử Sát pairs, which contradict themselves.
- Tử Vi was kept because the resolver can report conflicts without choosing a side.
- **Alternatives.** Thiên Đồng ranks higher on evidence quality and is recommended for V2. Thái Âm, Phá Quân and Thái Dương are the weakest stars.

## 4. Source evidence and pilot specs

[PILOT_SPECS.json](../../knowledge/research/contextual-stars-v1/PILOT_SPECS.json) (revision 3) and [PILOT.md](../../knowledge/research/contextual-stars-v1/PILOT.md).

- **147 atomic candidates: 88 PILOT_READY and 59 EXCLUDED.**
- **Every condition node carries a J2 locator.** The packet validator recomputes all locator hashes and the engine-form draft hashes.

**Exclusion reasons (59):**

| Reason | Count |
| --- | ---: |
| Brightness-blocked | 16 |
| Kin count | 11 |
| Kin harm | 8 |
| Character or fate judgement | 4 (by Lead ruling: moral, monastic and "crafty" images are counter-conditions only) |
| Health, death, harm | 3 |
| Duplicate of a claim | 3 |
| Formation, undefined set, referent, operand or text gaps | 9 |
| Kin or fertility with no sex operand | 2 |
| Undefined zone | 1 |
| No reachable match | 1 |
| Structurally unsatisfiable | 1 |

**Ready entries per palace:**

| Palace | Tử Vi | Thiên Phủ |
| --- | ---: | ---: |
| Mệnh | 15 | 10 |
| Huynh Đệ | 0 | 0 |
| Phu Thê | 3 | 1 |
| Tài Bạch | 5 | 4 |
| Thiên Di | 6 | 4 |
| Nô Bộc | 5 | 5 |
| Quan Lộc | 4 | 3 |
| Điền Trạch | 5 | 6 |
| Phúc Đức | 7 | 5 |

## 5. Implemented conditions

The leaves come from Semantic Engine V1, plus two resolver leaves passed through `ctx.resolvers`; `condition.js` itself is unchanged.

| Leaf | Entries using it (ready set) |
| --- | ---: |
| `star_present` | 87 |
| `branch` | 81 (including the SI-1 structurally implied branches) |
| `same_palace` | 60 |
| `brightness` (always UNRESOLVED) | 30 |
| `tu_hoa` | 25 |
| `birth_stem` | 21 |
| `tam_phuong_tu_chinh` | 17 |
| `host_stars` | 11 |
| `opposite` | 11 |
| `tam_hop` | 10 |
| `unresolved` formation placeholder | 36 |

- **`birth_stem`** reads the natal year stem. A missing or inconsistent stem gives UNRESOLVED.
- **`tu_hoa`** compares five tables: the runtime `tuHoaMap.json`, plus Ming W1, Qing WS2, Tân Biên and iztro, from [TU_HOA_VARIANT_MATRIX](../../knowledge/research/knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.json).
  - Where they disagree it returns UNRESOLVED (`TU_HOA_SCHOOL_VARIANT`): Canh Khoa, Canh Kỵ, Tân Quyền and Nhâm Khoa.
  - Tân Quyền is a probable typo in the Tân Biên text, with the page image unchecked.
  - These disagreements are now listed in [TU_VI_SCHOOL_VARIANTS](../../tuvi/TU_VI_SCHOOL_VARIANTS.md).
- **Tứ Hóa stars** cannot be used as plain placement operands.
- **Brightness** stays blocked, because no brightness profile is approved.

## 6. Resolver architecture

See [L_CONTEXTUAL_RESOLVER](../../engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md).

**Shared core, not a second engine.** `candidateProfile.js` was refactored into a kind-parameterised core (`CANDIDATE_CORE`).
- The domain profile's 3,456 outputs are byte-identical to `main`.
- The contextual kind is a second user of the same core, with its own bounds (160 entries, 24,576 nodes; the per-tree bound is unchanged).
- The profile `b3-contextual-stars/v1` is generated from PILOT_SPECS by `buildContextualProfile.mjs` (with `--check`) and is pinned to the specs digest.
- `boardVerdict` and `confidence` are recorded as AI proposals, with `boardRuling: null`.

**`resolveContextualInterpretation(chart, { enabled: true, asIfEnabled?, profiles?, preview?, editorial? })`:**
- **Gate.** It runs only on an own data property `enabled === true`.
- **Sources.** It includes the 88 contextual entries, the 14 claims (through the unchanged pipeline) and the 6 domain candidates.
- **Output per palace × star:** matched, noMatch, excluded, unresolved and disabled ids; per-leaf traces; evidence ids; fired exclusions; conflicts; duplicates; unresolved requirements; eligibility (always WITHHELD); and preview text only with `preview: true` on a MATCH.
- **Fail-closed rules:**
  - an anchor whose star is absent gives UNRESOLVED;
  - UNRESOLVED is never MATCH;
  - output is deep-frozen and byte-deterministic;
  - no LLM is called.
- **Overrides.** A caller-supplied profile is marked `overridden`, with its sha.
- **Dev preview CLI.** `backend/scripts/contextualPreview.mjs` is internal: no server, no network. Isolation tests prove that no runtime entry can reach any contextual module or script.

## 7. Golden scenarios

`backend/test/fixtures/contextualGolden.json` holds 145 cases, AI-derived by hand from the J2 lines and the spec independently of the engine code; they are not expert-verified. Each case re-derivation was checked after every spec revision.

**Case groups:**
- positive cases;
- negative cases: wrong branch, wrong stem, star absent, palace change Mệnh ↔ Tài Bạch;
- malefic exclusions in the host palace and in the tam phương;
- contradictions (every REPORT_BOTH group, source-tail pairs that never co-fire, a declared dispute);
- brightness transitions;
- Tứ Hóa variant transitions (Canh Thiên Tướng Kỵ gives UNRESOLVED, Giáp gives MATCH);
- 10-stem sweeps;
- gating;
- determinism (permuted keys, reversed entries);
- 7 engine-built charts.

**Withdrawn entries.** Cases whose entry was withdrawn assert its absence and the counter-condition role it keeps.

**Defects found by the golden worker, all fixed in the spec:**
- F-1: Thiên Tướng Kỵ missing.
- F-2: agreeing tables placed in MX groups.
- F-6: MIXED declared disputes not surfacing; fixed in the engine as `DECLARED_DISPUTE`.

## 8. Contradiction handling

- **No precedence is invented.** Opposing clauses with no source precedence are reported together (`REPORT_BOTH_WITH_CONFLICT`).
- **Groups:** 6 such groups, plus 2 source-tail exclusions that never co-fire.
- **Agreement groups:** 20 keep agreeing tables out of conflict.
- **Conflict kinds:** MUTUAL_EXCLUSION, OPPOSITE_VALENCE and DECLARED_DISPUTE.
- **Explanations.** Every reported conflict is explained; unexplained conflicts are a linter BLOCKER.
- **The linter proves non-co-matchability** structurally, from branches, stems, host and exclusion coverage. 22 declared disputes between an opening and its own tail are proven never to co-match and are annotated `NEVER_BY_EXCLUSION`. Dropping them is a later spec cleanup.

## 9. Measurements (knowledge coverage, kept separate from code coverage)

**Knowledge coverage** (`contextual-report.json`, the fixed 1,152-chart engineering cohort, as if enabled; these are not prevalence figures):

| Measure | Value |
| --- | --- |
| Matrix cells with at least one ready entry | 16 / 168 |
| Pilot stars' non-blocked supported or conditional cells covered | 12 / 13 (missing: Thiên Phủ × Huynh Đệ, kin-count policy) |
| Evaluations | 101,376 |
| MATCH / NO_MATCH / EXCLUDED / UNRESOLVED | 607 / 99,914 / 610 / 245 (UNRESOLVED 0.24%) |
| UNRESOLVED reasons | BRIGHTNESS_UNAPPROVED 209, FORMATION_PLACEHOLDER 165, TU_HOA_SCHOOL_VARIANT 4 |
| Charts with any contextual MATCH | 424 (any match including claims and domain: 824) |
| Conflicts | 37 (27 mutual exclusion, 8 opposite valence, 2 declared dispute), 0 unexplained |
| Duplicates | 0 |
| Entries with no cohort match | 13 (covered by golden charts) |
| Lint | 7 MISSING_QUALIFIER warnings, all classified; 0 blockers; 0 text findings |
| Default invariant | 647 / 770, applicability sha `f6ba17c8…` unchanged |

**Code coverage** (`npm run test:ci`):
- contextualLeaves: 100% lines, 93.5% branches.
- contextualProfile: 100% lines, 90.8% branches.
- contextualQuality: 100% lines, 94.3% branches.
- contextualResolver: 98.4% lines, 91.0% branches.
- The repository floor holds.

## 10. Unit and integration results

See the PR body for the final command list. On the branch head:
- `npm run test:ci` passes, with the coverage floor holding.
- The contextual suites pass: resolver, leaves, quality, golden, and the packet validator.
- These `--check` scripts pass: buildContextualProfile, contextualReport, domainCandidateReport, provisionalProfileReport, buildStarRelease (0 released, 14 withheld) and the calendar checks.
- Research CI, the frozen-packet check, the star-ledger check, the doc links and the `.github` script tests all pass.

## 11. Review findings

All reviews were AI reviews (Opus), not human approval.

- **F1, engineering and release safety** ([note](reviews/CSI_V1_F1_ENGINEERING.md)): no CRITICAL or HIGH findings.
  - Verified: isolation by import trace; gate bypass attempts (getter, Proxy, inherited, `__proto__`); a Tứ Hóa oracle over 1,360 cases; a byte-identical domain refactor; determinism; 18 of 20 mutants killed.
  - Two MEDIUM latent defects, fixed: a Tứ Hóa star usable as a placement operand, and an anchor nestable under `or`.
  - Four LOW items, fixed: a mislabelled overridden profile, two surviving mutants and validator gaps.
- **F2, domain, source fidelity and Vietnamese** ([note](reviews/CSI_V1_F2_DOMAIN.md)): verdict FAIL on the draft, with 2 HIGH and about 10 MEDIUM findings. All were fixed in spec revision 3, matrix revision 2 and editorial rounds 2–3.
  - **HIGH:** `thien_phu-menh-12` over-matched (61 of 92 Thiên Phủ-in-Mệnh charts), and the Tham Lang hãm clauses were dropped.
  - **MEDIUM:**
    - false declared conflicts;
    - moral and fate images;
    - overstated matrix cells;
    - a dispute citing the wrong lines;
    - engine withholding attributed to the source;
    - "không giữ" used where the engine only holds back;
    - embellishments;
    - the missing school-variant documentation.
- **Lead rulings:**
  - Moral, character and fate images are counter-conditions only in V1.
  - Five brightness withdrawals are kept. Worker D's F-7 argues the source's own seat grade (旺地/得地) makes the hãm clause impossible. Using a single transcription's seat grade to resolve brightness is not approved under v1-018, so V1 fails closed. This is recorded as a V2 proposal.
  - F-9: L138 is compatible with L274 and is documented, not encoded.

## 12. Remaining source gaps

- **Single transcription.** Every palace-section clause rests on one Qing / iztro transcription. Ming W1 lines are AI-transcribed and their images unchecked (including HW-09 for Tân Quyền).
- **No approved brightness profile.** This blocks 16 candidates and 209 cohort evaluations. The favourable Hỏa reading for Tham Lang (J2:274, J2:747) is no longer reported anywhere (F-3).
- **Undefined sets and formations:** the "auspicious set", meeting zones, Tuần/Triệt and 二殺 (36 placeholder uses).
- **No sex operand** for female-chart clauses.
- **Huynh Đệ** is entirely kin-count or kin-harm text, so no candidate is ready there.
- **Editorial review.** The Vietnamese text (88 entries, 21 conflict notes) is an AI clean-room draft; a human Vietnamese editor must review it.

## 13. Future UI contract

[CONTEXTUAL_DTO_PROPOSAL](../../engineering/semantic-engine/CONTEXTUAL_DTO_PROPOSAL.md) is a proposal only. It describes five separate blocks:

1. structural chart facts;
2. contextual rule evaluation (states only);
3. available versus unresolved knowledge;
4. publication eligibility, set by a future release gate and never by the resolver;
5. released content.

It contains no traces, ids, locators, sources, shas, verdicts or reviewers. Absence and non-release are explicit states. No endpoint is added in this sprint.

## 14. Recommended V2

1. **Release gate and review.** Per-candidate human gates, like Star Knowledge V2, bound to an entry-plus-editorial digest. Then a human editor reviews the 88 texts and a human checks the cited J2 lines.
2. **Brightness.** An owner decision on a brightness basis. Candidates: an approved table, or the source-stated seat grade as implied (F-7). That would unlock 16 candidates and most UNRESOLVED results.
3. **Coverage.** Extend to Thiên Đồng (the best evidence) and Vũ Khúc (strong Tài Bạch and Thiên Di cells).
4. **Spec cleanup.** Drop the 22 `NEVER_BY_EXCLUSION` disputes; the linter now proves them.
5. **Formations.** Define the auspicious set and meeting zones, so the formation placeholders can be evaluated.
6. **UI contract.** Implement the DTO only after the release gate exists.

## Owner and human dependencies

- **Human:**
  - Vietnamese editorial review;
  - checking the cited J2 lines against a second witness;
  - W1 image checks (HW-09).
- **Owner:**
  - a brightness basis (V2);
  - whether moral and fate images may ever be standalone readings;
  - the release-gate design.
- **Branch ruleset:** still pending from the Star Knowledge V2 sprint.
