# Formation and catalog engineering remediation

Baseline `12f12d9f1717a5768fbafc50c63b8c71e374676e`; independent of the CI-hardening
branch. PR84 is already in main. No research source was reread or reinterpreted.
The additive [comparison artifact](../../knowledge/formation-engineering-integration.json)
tracks all 63 stable identities, the 39 source supplements and 24 later locator notes.
It is test/read-only documentation, not a runtime catalog or a new source registry.

## Findings and decisions

| Finding | Severity | Evidence / decision | Correction or blocker |
| --- | --- | --- | --- |
| H-02 | Medium | VERIFIED_AND_FIXED (additive metadata); all 39 compared against actual FormulaV1, not frozen runtime summaries | 33 located, six no-direct remain unresolved; COMPLETE_NOW is locating only. Preserve historical decisions/source status/conditions. |
| H-03 | Medium | VERIFIED_NO_CHANGE_NEEDED for current predicates; ambiguous historical terminology NEEDS_SOURCE_REVIEW | All63 legacy position labels retained with explicit current runtime predicates; no renaming of Hội tụ/Toàn cục or reinterpretation of unions. |
| H-04 | Medium | VERIFIED_AND_FIXED for combo56/62 catalog descriptions; structural behavior VERIFIED_NO_CHANGE_NEEDED | Correct descriptions only; preserve oriented-opposite predicate62 and disabled56. Structural regressions cover24 pairs, ring derivation and reachable charts. |
| H-05 | Medium | VERIFIED_AND_FIXED for unambiguous spelling alias | Tả Phụ normalizes to existing ta_phu / Tả Phù without changing source quotations or IDs. Five null rules and nine name questions remain historical/source-scoped. |
| H-09 | Low | VERIFIED_AND_FIXED through 24 additive later-locator annotations | Attribute the later PDF text-layer check; retain original passage_hash_only check and all decisions. No new PDF/image/human verification claimed. |
| H-01 | Medium | NEEDS_HUMAN_APPROVAL | Separate edition migration specification below; no registry write or override. |
| H-06 | Medium | NEEDS_SOURCE_REVIEW | T034 remains incomplete/unapproved; proposal remediation below, no temporal implementation. |

## Current code versus source terminology

Legacy `combinationMatch.js` consumes catalog position labels when explicitly called
with legacy matching. Default matching resolves FormulaV1 first; labels do not select
its predicate. Therefore even a harmless-looking rename can change a compatibility path.

| Existing label | Actual legacy software zone, not an authenticated historical definition |
| --- | --- |
| Tọa thủ / Đồng cung | Required stars at Mệnh |
| Tam hợp | Mệnh and ±4 |
| Xung chiếu | Union of Mệnh and opposite, not all stars required opposite |
| Hội chiếu / Hội tụ | Tam phương tứ chính |
| Giáp | Required stars distributed across the adjacent flanks; host/flank details remain implementation-specific |
| Toàn cục | All12 palaces |
| Multiple labels | Current union/OR behavior |
| Nhị hợp / Ám hợp | Not supported by the legacy matcher; separate accepted FormulaV1 predicates exist |

No universal historical definition is assigned to these labels. Exact default
predicates/profiles and all 63 legacy label sets are in the comparison artifact.

## Structural verification scope

Independent ring arithmetic defines Tử Vi-system offsets 0,-1,-3,-4,-5,-8 and
Thiên Phủ-system offsets 0,1,2,3,4,5,6,10 with anchor `4 - Tử Vi` modulo12 (0-based).
Enumerating 12 anchors yields 24 possible major-star same-palace pairs. Valid natal
charts cross-check those expectations against engine output; this is an engineering
placement reference, not expert/source authentication.

- combo04: Sát/Phá/Tham share the trine class; requiring all 3 is redundant once one
  is in the selected Mệnh trine, but is not always true (36/144 anchor×Mệnh cases).
  No condition is removed.
- combo24: Kình/Đà flanking equals Lộc Tồn at the target, but the whole formula also
  includes Hóa Kỵ / opposite-palace/no-major conditions. It is not equivalent to
  Lộc Tồn-Mệnh alone. A reachable counterexample is1984-06-15, hour7, male.
- combo58: its current flank-only predicate equals Lộc Tồn-Mệnh on valid natal inputs;
  no operand substitution is made for malformed/synthetic inputs.
- combo56: Tiểu Hao/Đại Hao differ by 6 in either ring direction. The formula remains
  disabled with unresolved star identity; no replacement definition is chosen.
- combo62: default is Thiên Đồng sole major at Mệnh Tị/Hợi, Thiên Lương opposite;
  it is oriented, not symmetric, and imposes no added brightness requirement.

## Historical IDs, names and permissions

The five null `ruleId` values belong to historical rulesV2 coverage, not missing
current IDs: combo18/33 have active separate FormulaV1 IDs; combo47 has a modern
variant; combo52/53 are disabled. Filling nulls would rewrite historical mapping.
The nine unattested-name cases (17,20,31,35,40,42,43,52,60) keep their exact names,
profiles and disabled/active states. An absent passage in searched witnesses does
not disprove a separately scoped modern profile. No new alias for a formation is added.

`combination-research.json` is not directly in current frozenScope, but its24
reviewed rows are historically bound by decisions, provenance and regression tests.
It is retained byte-for-byte. FormulaV1, rulesV2, rankings, required stars/palaces,
legacy positions, brightness, natal/fortune calculations and all source claims
remain unchanged. FormulaV1's legacy display flag is not approval of the 14 internal
interpretation claims; all 14 remain withheld and narration remains gated.

## H-01 separate migration specification (not executed)

Use the existing review-only
[edition proposal](../../knowledge/research/evidence-integration/edition-metadata-proposal.json)
as provenance input; no new publication or authenticity facts are inferred here.

| Witness | Proposed edition / source | Identity and dependencies |
| --- | --- | --- |
| W1 | quanshu-naikaku-bohetang-ming-ko060-0001 / ziwei-quanshu-tradition | NAJ 子060-0001,2冊, IIIF institutional images; existing Batch6 reupload is a derivative of this same digitization, not another author. Publication year null; personal publisher name partly unread. |
| V1 | vu-tai-luc-toan-thu-docsach-pdf / vu-tai-luc-toan-thu | 170-page VNI PDF, SHA25638ca2325340ff7cf55e1165edc07d1fc1d64c83f69bd0c89a27d08f6e122641b; Ngân Hà Thư Xã on title page, year null. Taiwan base not read; dependent translation, provisional edition. |

Entry criteria: explicit owner authorization for runtime-visible `sources.json`,
reviewed provenance and rights metadata, appropriate source/edition review for the
exact binding. Keep authenticated=false and unknown fields null unless separately
substantiated. Institutional custody and AI glyph readings do not establish human
edition authentication. Rights remain as recorded in intake; registration does not
grant permission to redistribute full books.

Migration steps: verify unique IDs and source dependency links; review the exact
registry diff and required frozen override; run provenance/source-binding and coverage
regressions before/after; assess editionCount/authenticatedEditionIds and all binding
consumers. Do not migrate existing claim bindings automatically. All14 existing claims,
source decisions, provisional statuses and public withholding must remain unchanged.
Rollback is a reviewed reversal of that registry change, not a rewrite of historical
manifest hashes. No override or registry modification is included in this workstream.

## H-06 T034 remediation plan (not executed)

[Existing status](../../knowledge/research/fortune/modern-minor-stem/STATUS.md) confirms
no completed pair of reviewer judgments and no approval/runtime activation. The
packet says birthYearBranch is0..11 while actual server/fixtures use1..12. This is
an unapproved proposal defect, not authorization to alter the temporal engine.

After separate authorization: archive the original packet/review attempts; prepare
an additive corrected index-contract revision; recompute its complete identity;
obtain two actual distinct-model source judgments and replay the existing comparator.
Only an accepted exact profile may then pass implementation readiness, engineering
review and regression tests. Prior usage-limit errors are not review PASS and
arithmetic fixtures are not expert astronomical verification. No T034 file changes here.

## Verification

Focused engineering, metadata, unit/integration and backend CI results are recorded
in the PR description after execution. Browser E2E is not justified by these
normalizer/description changes. Independent code review covers the final diff,
including compatibility and all protected history. Remote CI is not assumed passed.

### Executed review and checks

Independent reviewer examined the final alias, description and additive metadata
diff and reran structural, integration-artifact, normalization and HTTP catalog
checks. No blocking finding remained. An initial June-grid coverage assumption
for the two Hóa Kỵ branches was corrected: two additional valid solar witnesses now
exercise those branches explicitly; no predicate or negative assertion was removed.

The historical `buildCombinationsCatalog.mjs` utility is not an authoritative
current rebuild: its seed parser already fails to locate the current seed array.
No working regeneration regression was demonstrated, so this change does not add
an override mechanism or repair that unrelated historical utility. Catalog edits
remain the exact two reviewed description replacements.

Final backend `npm run test:ci`, including the explicit Hóa Kỵ witnesses, passed
with line coverage 89.27% and branch coverage 90.08%. Research CI regression tests, current-state integrity,
frozen-history check, docs-link tests/scan and whitespace checks passed.

No existing frozen research file, source registry, review decision, FormulaV1 or
rulesV2 byte changed. Source authentication, expert verification and prediction
accuracy are outside these engineering test results. New interpretations remain
unapproved; all 14 approved internal claims retain public withholding.
