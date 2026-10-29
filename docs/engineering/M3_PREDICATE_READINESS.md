# M3 P2 predicate readiness and applicability safety

Baseline: `40e1f19fd1749b7e5bfff5b10f385da170287b14`, after merged PRs #264–#275. This engineering successor preserves Claude's research and Codex P's placement/cell evaluator. It adopts no new domain convention, predicate meaning, source rule or release.

## Existing support and remaining boundaries

| Requested predicate | Existing executable support | Remaining gate |
| --- | --- | --- |
| `solo_host` | `host_stars` with `mode: exact` compares the main-star roster. A main host uses `[host]`; a supporting subject additionally requires its presence and an empty main roster. Existing leaf implementation and tests are retained. | A universal `solo_host` definition is not approved. `SOLO-DEF` remains a project convention; its `NO_OTHER_STAR` reading is still explicitly uncomputable. Main-star solitude is not absence of supporting stars. |
| `vo_chinh_dieu` | `host_stars` exact `[]` already detects a known empty main-star roster. It does not borrow opposite-palace interpretations. | No newly adopted named interpretation operator or automatic VCD borrowing. The scope of 無星曜 and the borrowing reading remain source/contract/owner dependent; D-5 is not resolved here. |
| `day_night_birth` | Known clock/hour-branch input exists; no reviewed day/night interpretation boundary exists. Raw unadopted operator names are rejected. | `AM-DAY-NIGHT` remains `PROPOSED_NOT_ADOPTED`: source-defined boundary or explicit authorized convention, definition identity, and boundary/non-boundary witnesses. No default 06–18, Mão/Dậu or sunrise rule. |
| `brightness_any_palace` | Existing `brightness` returns `UNRESOLVED` / `BRIGHTNESS_UNAPPROVED`, even when the chart displays a grade. | D-1 and reviewed actual-star-location/source-grade binding. `AM-BRIGHTNESS-LOCATION` is not adopted. Do not reuse the Ref001 Sun/Moon function-palace locations on arbitrary charts or infer a parent star occupies Phụ Mẫu. |

No new named predicate is enabled by this change. Structural support that is already correct is reused rather than reimplemented. Open source semantics are blockers, not an invitation to add a guessed operator.

Evidence and exact locators:

- [Domain contract §5.1](../tuvi/INTERPRETATION_DOMAIN_CONTRACT.md): new predicates require a source-defined meaning and a counterexample fixture; [engineering handoff H-P2-1](INTERPRETATION_V3_CODEX_HANDOFF.md) requires Claude's definition.
- [P2 convention registry](../knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json), entry `SOLO-DEF`: analogy to J2:467, not a definition for every entry; `NO_OTHER_STAR` / `NOT_COMPUTABLE_YET` remains open. The Liêm Trinh clause is J2:797 `廉貞獨守忙中生福`; its [P2 record](../knowledge/research/v3-p2-ref001-star-specs/star-specs.json) and alternatives are unchanged.
- [Unblocking rulings](../knowledge/research/v3-p2-domain-unblocking/rulings.authored.json), amendments `AM-DAY-NIGHT` and `AM-BRIGHTNESS-LOCATION`; [adoption prerequisites](../knowledge/research/v3-p2-domain-unblocking/CONTRACT_PROPOSALS.md). Day/night passages are J2:604/818; neither supplies a clock, branch or sunrise definition. The proposed amendments authorize no execution.
- [Mệnh batch-1 plan §4](../knowledge/research/v3-m3-menh-batch-1/AUTHORING_PLAN.md): day/night and SOLO-DEF remain needs; brightness depends on D-1; VCD is not needed for its occupied-main-star cells. The plan does not adopt predicate semantics.

Compact baseline pins (SHA-256 of LF-normalized UTF-8 text; historical files are not changed):

| Input | SHA-256 |
| --- | --- |
| P2 convention registry | `57157f09ce3b0bac15ed7284660f4360adfdb143a92a6d16e2e27e30c6f2354e` |
| Unblocking rulings | `9ac6503a02ded58ff264679519433bfb6db89b90db559682a3b0239f17b08ce9` |
| Domain contract | `c8540e79e0c6cdb46bad742505e974bf50bcadcb43b54de2960215daf1c2d3c1` |

## Fixed: missing inventory is not an empty or solo palace

Previously `prepareV3Chart` accepted an incomplete main-star roster. Starting with the actual Ref001 engine cast and deleting Tham Lang without relocating it made a main-star exact-host diagnostic flip from `NO_MATCH` to `MATCH`; the Liêm Trinh unit changed from `DOES_NOT_APPLY` to `APPLIES_UNDER_CONVENTION`. The chart had only 13 major stars. A separate applicable Vũ Khúc unit could still report `APPLIES` despite missing data elsewhere.

The V3 preparation boundary now requires every main-star identity from the existing catalog to occur in the canonical validated facts. Duplicate/unknown identity checks remain in the existing facts adapter. Caller `byStarId` caches are not trusted. An incomplete roster returns the existing `INVALID_CHART_FACTS`, no prepared handle, and cannot yield an applicability result other than `NOT_EVALUABLE`. Invalid/unprepared condition diagnostics stay `UNRESOLVED`.

This is a data-completeness check, not a new placement formula, a source ruling on which supporting stars break 獨守, or proof that an arbitrary complete roster is a reachable natal chart. The existing lower-level structural diagnostics are unchanged. Complete real casts retain their existing results and full peer-batch evaluation; source and section blockers stay explicit.

## Regression evidence

The [fixture module](../../backend/test/fixtures/m3PredicateCases.mjs) and [tests](../../backend/test/interpretationV3M3Predicates.test.mjs) use the actual production engine:

| Case | Constructed Gregorian input / hour / gender | Actual target roster |
| --- | --- | --- |
| Solo main host | 1993-03-10 / 18 / 1 | Phúc Đức at Thân: Liêm Trinh, with supporting stars present |
| Non-solo main host | 1993-03-10 / 12 / 1 | Phúc Đức at Hợi: Liêm Trinh + Tham Lang |
| Empty main-star palace | 1993-03-01 / 08 / 1 | Tử Tức at Thân: no main stars, supporting stars present |
| Nonempty main-star palace | 1993-03-10 / 12 / 1 | Tử Tức at Ngọ: Thiên Cơ |

These are **ENGINE_CAST** engineering witnesses, not independent placement or expert goldens. No star movement creates a natal witness. Separate synthetic corruption controls delete each of the 14 major identities, retain stale caller indexes, or empty all major lists; they are not presented as actual natal charts. Missing-birth-hour controls are also explicitly synthetic.

The suite checks all nine AND/OR truth-state pairs, NOT of unknown, unapproved brightness on a real chart, required-input `NOT_EVALUABLE`, unsupported names behind a true OR arm, exact source identity, and the five still-blocked `NEEDS_PREDICATE` section records across different real charts. It preserves full peer evaluation, known-false masking and disclosed unknown operands. It never promotes a structural VCD/solo recognition to an applicable source interpretation or release.

```sh
node --test backend/test/interpretationV3M3Predicates.test.mjs backend/test/interpretationV3Applicability.test.mjs backend/test/interpretationV3P2Cells.test.mjs backend/test/semanticCondition.test.mjs
```

Use local validation while hosted CI quota is exhausted. Hosted CI remains **PENDING**; no workflow dispatch or hosted PASS is claimed. A green local test does not grant source approval or publication. Future predicate activation must arrive with reviewed source semantics, an adopted versioned contract where needed, identity-bound positive/negative/unknown fixtures and a focused engineering change. No blocked source questions are resolved here.
