# Sprint C2: executable P2 and local preview

Baseline: `e9a7e6fd6d280b79294e832fbbf184d3a4036da6` (main, 2026-10-26).
Discovery reconciled merged #204, #205/#207, #209, #212, #213, #206 and #210.
P5 research #214 had also merged. No P3/P4/P5 runtime synthesis is introduced.

## Execution boundary

`p2Preparation.js` accepts only the strict `/3` staging schema and recomputes its
pinned encoding from original source bytes, unit and convention registries. The
relation registry is independently pinned. It creates an opaque private handle;
staging objects and fabricated handle copies do not execute. `/1` and `/2`
validation and `/2` preparation remain strict. Original clauses, node identity,
condition/exclusion trees, blockers, timing, kin roles and provenance stay intact.
A prepared handle authorizes internal calculation, never public publication.

C001 is derived from every original and replacement AST leaf through the canonical
star catalog. A structural Tứ Hóa identity yields `TU_HOA_BINDING_UNRESOLVED`, with
original operator/identity, unit, side, path, alternative ordinal, category and
null carrier. Runtime presence/absence cannot satisfy it. The original AST is not
rewritten. Hỏa Tinh is an ordinary star. Normal Kleene composition retains guarded
unknowns even when a sibling masks them; no brightness profile, day/night boundary
or carrier is guessed.

Whole-tree alternatives execute once per pinned experiment. Their bindings retain
exact scopes and ordinal, including the joint Thiên Lương condition/exclusion
experiment and two distinct Tả Phụ DSP-12 paths. J2:797 successor EX-1 experiments
bind the explicit entry-level exclusion alternatives to the three other clauses;
the chosen Liêm Trinh tail remains pair-level. No stale P1 ATT-04 is reused.
Uncomputable experiments are disclosed, never counted as successful computation.
Decisive conventions are computed from actual alternative outcomes; stored
research decisive sets enter only the acceptance comparison.

The existing two-pass batch resolver evaluates the combined 242 `/2` +65 `/3`
corpus before Rule E. Only explicit pinned relationships supply peers; polarity
and adjectives supply none. Unknown/missing encodings remain unknown peers.

## Ref001 acceptance

The reproducible [status-only acceptance artifact](quality/V3_P2_EXECUTION_REF001.json)
accounts for all119 P2 records and all78 witness definitions without copying
unpublished meanings or source transcriptions.

| Implementation disposition | Units |
| --- | ---: |
| EXECUTABLE | 41 |
| EXECUTABLE_WITH_UNRESOLVED_OPERANDS | 52 |
| BLOCKED_SOURCE (RB-607) | 2 |
| BLOCKED_DOMAIN (section anchor undefined) | 13 |
| BLOCKED_MIGRATION (original SPECS blockers) | 11 |
| NOT_YET_SUPPORTED / staged-only | 0 |

There are93 executable records, not119:65 authored/claim placements and28 existing
SPECS links. The other26 remain blocked. An executable unit need not apply.
Dispositions describe operand support, not source authenticity or release readiness.

Ref001 actual results:8 APPLIES,6 APPLIES_UNDER_CONVENTION,2 CONTESTED,
19 UNRESOLVED,4 EXCLUDED,54 DOES_NOT_APPLY and26 NOT_EVALUABLE.
92/119 agree with both frozen result and decisive set. The27 differences are the26
preserved blockers and one C001 correction: `P2:thai_duong:tat_ach:3`, J2:667,
condition `$.items[2].items[0]` is UNRESOLVED instead of DOES_NOT_APPLY.
No frozen expectation changes.

| Witness evidence class | Definitions | Executed | Exact parity | Intentional guard difference | Blocked |
| --- | ---: | ---: | ---: | ---: | ---: |
| SYNTHETIC_MUTATION | 72 | 66 | 65 | 1 | 6 |
| ENGINE_CAST | 6 | 6 | 6 | 0 | 0 |

The synthetic `pair_no_trigger` witness for the same Thái Dương unit becomes
UNRESOLVED under C001. The six blocked definitions are the two RB-607 witnesses
and four section-wide witnesses (malefics/opposite, no_descendants/host,
bad_stars/host, day_night_birth/moon_in). They are attempted/accounted, **not
successfully executed**. Synthetic moves are not reachable natal charts. All six
engine-cast witnesses pass their declared structural fact checks; no expert golden
or independently audited engine correctness is claimed.

Run from the repository root:

```sh
node backend/scripts/p2ExecutionAcceptance.mjs --check
node backend/test/interpretationV3P2Preparation.test.mjs
node backend/test/interpretationV3P2Execution.test.mjs
```

## Selected-star cases and real preview

The existing inspector/provider contract is preserved. See the updated
[local preview handoff](frontend/V3_PREVIEW_HANDOFF.md) for the authorized command,
authentication, chart identity and resource limits. A local preview never grants
publication and never replaces public unavailable readings with general knowledge.

| Ref001 selection | Representative actual result |
| --- | --- |
| Thiên Phủ / Mệnh | `CSI-v1-thien_phu-menh-12`: APPLIES_UNDER_CONVENTION (DSP-59); `CSI-v2-thien_phu-menh-01`: APPLIES_UNDER_CONVENTION (DSP-59, DSP-64). Original migration blockers remain NOT_EVALUABLE. |
| Tử Vi + Phá Quân / Phu Thê | `CSI-v1-tu_vi-phu_the-05` and `-06`: CONTESTED through unresolved CSI-D-027 relationship. `P2:pha_quan:phu_the:1`: UNRESOLVED. |
| Vũ Khúc + Thất Sát / Thiên Di | `P2:vu_khuc:thien_di:2`: APPLIES; `P2:that_sat:thien_di:2`: APPLIES_UNDER_CONVENTION (B3-ADJ-v1-016). R-P2-4 compatible readings are retained together. |
| Thiên Đồng + Thiên Lương / Nô Bộc | `CSI-v2-thien_dong-no_boc-04`: APPLIES; `interp-quanshu-no-boc-thien-luong-host`: APPLIES_UNDER_CONVENTION (SCOPE-1); no invented contradiction. |
| Liêm Trinh + Tham Lang / Phúc Đức | `P2:tham_lang:phuc_duc:2`: APPLIES; Liêm Trinh solo clauses fail; `P2:liem_trinh:phuc_duc:2`: DOES_NOT_APPLY with decisive EX-1 pair-vs-entry alternative. |

## Review and verification evidence

Preparation independent review C2-R01 found an aggregate serialization gap at the
new relation boundary. Reused the staging4MiB values-and-keys bound before hashing;
repeated-value/key regressions pass. Independent review closed it before executor
integration. Executor review C2-R02 requested nested list/NOT/exclusion guard
execution coverage; same-walker synthetic regressions and exact introduced
counterfactual identity/ordinal checks now cover it. Both findings closed; no
remaining confirmed HIGH/MEDIUM preparation or executor findings.

Transport independent review C2-S01 reproduced initialization timeouts while
heavy suites ran together. Initialization now has a separate30-second bound;
request execution remains5seconds, and the backend transport test runs in the
canonical runner's serial phase. Final verification evidence is recorded below.

No classical content, Chart Engine rule, frozen research packet, AI review,
reviewer registry, publication ledger or release artifact is changed. The sole
workflow change installs locked backend dependencies in the frontend job for the
real evaluator component regression.
Source authentication, rights, traditional truth and release permission remain
unresolved/separate. No model review is represented as a human decision.

The final DTO reconciliation also fixes a provisional UI-contract mismatch:
Rule E may contest an applicable unit beside an UNRESOLVED peer, without contesting
the peer. The adapter now preserves that asymmetric pair with reciprocal links.
Missing encodings appear as explicit NOT_EVALUABLE administrative diagnostics,
not invented source statements or evaluated matches; their Rule E availability
remains unknown. Missing-input and excluded/inapplicable counterparts cannot
satisfy the contested-link check. Focused adapter and real HTTP regressions cover
this distinction, including the pinned missing Tử Vi/Tài Bạch peer.

## Validation on the committed implementation

Implementation commit: `bf151e4c5d6b1552453ce0d476f090086c3327dd`.
The final documentation commit does not alter runtime or tests. Node24.19.0 was
used locally; hosted Node22 and image checks are separate GitHub evidence.

| Check | Observed result |
| --- | --- |
| Backend `TEST_JOBS=auto npm run test:ci` | PASS208files (166unit/42integration),685.511s wall; coverage-floor lines97.26%, branches92.49% |
| Frontend `npm run test:ci -- --maxWorkers=1 --minWorkers=1` | PASS58files/1,126tests,263.331s wall; lines98.30%, branches94.65%, functions95.71% |
| Preparation / execution focused files | PASS5/5 and4/4; execution includes119record comparisons and78classified witness definitions |
| Actual HTTP evaluator + strict mapper | PASS9Ref001 stars, known missing-encoding diagnostic, malformed/auth/profile/digest/selection boundaries;13.4s focused run |
| Existing inspector with actual HTTP response | PASS all five requested selections, including contested and non-applicable sections;15.5s initial focused run; repeated in final component suite |
| Actual provider → Vite proxy → authenticated worker | PASS standalone `node --test scripts/v3-real-transport.mjs` from frontend,23.7s on the implementation commit; origin/header/body-budget denials included |
| Frontend lint | PASS `npm run lint --prefix frontend` |
| Production graph and local-source security | PASS6/6 `node --test scripts/v3-preview-security.mjs` from frontend,12.5s; both production and internal-preview build modes exclude preview/provider modules |
| Explicit evaluator option during build | PASS `B3_V3_EVALUATOR=1 npm run build -- --mode internal-preview` from frontend; no preview/provider/transport marker in output assets |
| Reproducible acceptance artifact | PASS `node backend/scripts/p2ExecutionAcceptance.mjs --check` |
| Research validators / release-tool regression | PASS103/103 across validate-research, audit-integrity, wave2-integrity, check-star-ledger and ai-review-tools tests |
| Research integrity / freeze | PASS base-anchored2,297frozen files,187records,182comparisons,zero problems; freeze would add0/change0 |
| Release ledger / release artifacts | PASS append-only ledger plus `buildStarRelease.mjs --check` and `buildContextualRelease.mjs --check`; no artifact changes |
| Existing calendar CI artifacts | PASS buildCalendarProfiles, calendarImpactReport, buildB3Calendar and calendarV4Compatibility with `--check` |
| CI routing/workflow checks | PASS45/45; frontend dependency-install amendment separately13/13 |
| Documentation and whitespace | PASS docs:links:test, docs:links (1,043Markdown files), git diff --check |

Earlier attempts exposed the new fixture's incorrect short-star selector, worker
initialization contention, the private-semantics import guard and accidental
Vitest collection of a standalone Node probe. Fixes changed the test selector,
startup/scheduling, service location and script filename respectively; no guard,
assertion, threshold or source expectation was removed. These failed attempts
are not counted as successful runs. Fresh checks above cover the corrected paths.
No browser E2E was added: component, actual NodeHTTP/Vite and build checks cover
the changed risks. A local pass is not a GitHub CI pass. Docker/image jobs are
left to hosted CI; no public server route, image whitelist or deployment changes.

Public isolation remains the baseline state: one existing general main-star
record released (Tử Vi),13main+12supporting general records withheld, all161
contextual readings withheld. No new P2 unit is publicly released by this change.

## Remaining domain decisions and next milestone

For Codex hptbee/domain research: define section-wide anchors; resolve RB-607
transmission/attachment; supply reviewed carrier/school binding for structural
Tứ Hóa operands; retain D-1 brightness, D-3 Tứ Hóa tables and D-8/D-8a conventions;
resolve CSI-D-027 and genuinely uncomputable alternatives. Do not use a runtime
match or this report as source or publication approval.

After the selected-star milestone is demonstrated, consider the next approved
engineering slice against P3/P4/P5 research contracts. None is synthesized here.
