# Contextual stars v1: coverage, qualifiers and pilot specs

Research packet for Contextual Star Interpretation V1 ([plan](../../../planning/CONTEXTUAL_STAR_V1_PLAN.md)). It records which of the 14 main stars have source support in which of the 12 palaces, the qualifiers the sources attach (brightness, Tứ Hóa, birth-year stem, co-host stars, malefic counter-conditions, tam hợp and opposite palace), and the pilot specs (Tử Vi, Thiên Phủ) from which the internal profile `b3-contextual-stars/v1` is built.

**What it is not.** It is research data only. Nothing in it is `SOURCE_VERIFIED`, `HUMAN_VERIFIED`, `EXPERT_APPROVED` or releasable. A cell status describes what the committed sources say, never what B3 may show. A pilot spec describes a condition the engine can evaluate, never an approved interpretation. Every candidate built from it stays disabled and WITHHELD, and nothing reaches a public response. The policy-blocked palaces (Tử Tức, Tật Ách, Phụ Mẫu) are classified but never implemented.

## Contents

| File | Content |
| --- | --- |
| `COVERAGE_MATRIX.json` | 14 × 12 cells, `b3.contextual-coverage/1` (Worker A). The shape is in its `about` array. |
| `QUALIFIERS.json` | Qualifier catalog, kept separate from the matrix, `b3.contextual-qualifiers/1` (Worker A) |
| `MATRIX.md` | Readable matrix, counts, method and limits |
| `PILOT_SPECS.json`, `PILOT.md` | Pilot specs for Tử Vi and Thiên Phủ, `b3.contextual-pilot-specs/1` (Worker B): 147 atomic candidates (revision 3), 88 `PILOT_READY` with disabled engine entry drafts and 59 `EXCLUDED` with reasons; mutual-exclusion and agreement groups; disputes |
| `inputs/editorial-vi.json`, `EDITORIAL.md` | Clean-room Vietnamese text for the `PILOT_READY` candidates, `b3.contextual-editorial-vi/1` (Worker E), AI draft, `secondReview: pending` |
| `validate-contextual-stars.mjs`, `.test.mjs` | Read-only integrity checks and their tests |

## Status vocabulary

Each cell takes one of five statuses:

- `SOURCE_SUPPORTED`: an unconditioned clause about the star in that palace.
- `CONDITIONAL_SUPPORT`: explicit only under stated conditions.
- `SOURCE_CONFLICT`: a hard dispute touches the cell. A hard dispute always surfaces as a conflict; the matrix never picks a side.
- `INSUFFICIENT_EVIDENCE`
- `NOT_APPLICABLE`

Two further rules apply:

- A Mệnh or Thân statement is never generalised to another palace.
- A generic star description is not contextual support.

## Locators

A locator is `{source, startLine, endLine, lfSha256}`: the sha256 of the UTF-8 source lines, joined by LF with no trailing newline, one-based and inclusive (the star-library-v2 convention). A clause-level item uses `{source, line, clauseIndex, lfSha256}`.

The validator recomputes every locator and every `lineHashes` entry, plus the engine-form entry-draft locators (single line plus LF). It also checks:
- each source file digest;
- that 168 unique cells exist;
- the policy-blocked palaces;
- dispute references;
- that hard disputes and conflict statuses agree;
- the status counts;
- that there are no granting values;
- that no Han run exceeds 4 characters;
- pilot candidate ids, classes, disabled drafts, exclusion reasons and group references;
- that the editorial covers exactly the `PILOT_READY` ids, contains no markup and stays pending review.

## Sources and limits

The sources are juan 2 (J2) and juan 3 (J3), both from the Qing / iztro transcription family, and the Ming W1 AI transcription, which is not human-verified. Every palace-section clause rests on a single Qing transcription. A Ming W1 line counts as corroboration only for juan-3 formation verses, and only provisionally, until a human checks it against the image.
