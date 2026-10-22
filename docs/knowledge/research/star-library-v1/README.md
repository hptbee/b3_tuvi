# Star library v1: general entries for the 14 main stars

Append-only research packet. It changes no claim, binding, decision, `RECORD_GRANTS`, source registration or frozen file. Nothing here is `SOURCE_VERIFIED`, `HUMAN_VERIFIED`, `EXPERT_APPROVED`, rights-cleared or `RELEASE_AUTHORIZED`. Every record is withheld under the repository release policy. The contract proposal and UI handoff are in [STAR_KNOWLEDGE_LIBRARY.md](../../../tuvi/STAR_KNOWLEDGE_LIBRARY.md).

## Contents

| File | Content |
| --- | --- |
| `STAR_LIBRARY.json` | 14 records (`b3.star-library/1`), one per main star, in the order of the Juan2 per-star blocks |
| `validate-star-library.mjs` | Structure, line-range hashes, rights and release guards |
| `validate-star-library.test.mjs` | Validator tests |

Counts: 14 records, 76 themes, 21 disputed readings, 173 excluded scopes. 440 evidence locators (208 for attributes and themes, 59 for disputes, 173 for exclusions; 124 distinct line ranges) over 13 source files.

## Scope

General educational knowledge only (`entryScope: star_general`, `personalized: false`): what each star symbolises, its classical attributes and how cautionary themes are framed. Palace-specific readings, birth-year-stem conditions, gender verses (男命/女命), period verses (限) and formations are out of scope. Where a cited line contains such content, it is listed under `excludedScopes` with a locator and not used.

**Formation boundary.** A formation here means a named pattern (cách cục) or a multi-condition pattern with palace, brightness or birth-stem conditions; those are excluded. A single star-interaction statement (for example, a star said to be moderated by one other star) is kept as a theme, because it describes the star's general nature; such themes are LOW confidence when the sources disagree.

## Sources

All inputs were already committed; nothing was downloaded.

- **W2**: the registered Juan2 transcription (`ziwei-quanshu-iztro-transcription`, edition `iztro-juan2-2f00e2ab0c80`). Line 66–80 is the per-star table of element, dipper, hóa khí and governed palace; lines 126–386 are the per-star blocks.
- **IZQA**: Chư tinh vấn đáp luận excerpts from batches 9–12 (same source id, `editionId: null`, the convention used by the canonical records). There is no excerpt for Thiên Cơ or Thiên Lương; their themes rest on W2 alone and are LOW confidence.

W2 and IZQA come from the same iztro transcription family, so they do not corroborate each other independently. No witness is print-authenticated. Confidence is therefore `MEDIUM` at most, and `LOW` for every ambiguous parse.

## Method

1. **Source research** (AI agent): per-star attributes, themes, disputes and exclusions with exact line ranges. Each citation was checked against short verbatim anchors in the cited lines. Han in the records is limited to short terms (at most 4 characters); the locator points at the full line.
2. **Clean-room editorial** (separate AI agent): original Vietnamese written only from a Han-free summary of the structured facts and the project terminology file. The author did not see any source text or the legacy meaning seed (`sourceTextVisibleToAuthor: false`). Close paraphrase of a source counts as copying under the project rights rules; this method avoids it. A second human reviewer is still required (`secondReview: pending`).
3. **Review and correction**: an AI domain/safety review found no HIGH issue and 8 MEDIUM issues (softened or mistranslated cautionary content, one invented attribution, one missing dispute, element slips, one clause-by-clause paraphrase, the formation boundary). All were corrected; touched records carry `editorial.revision`, because the corrections were made by an editor who had the source lines in view. Trait lists that followed the source order were reordered or merged.
4. **Assembly**: hashes computed from the files. The validator recomputes every line-range hash, rejects any 8-word overlap with the legacy seed, Han in Vietnamese text, granting status values and personalized entries.

## Decisions

- **Framing.** The W2 per-star prose sits under the Mệnh heading, and several IZQA statements concern the star "guarding the person's Mệnh". Every entry says that classical descriptions mainly concern the star in cung Mệnh or Thân and that a real reading depends on the whole chart.
- **Withheld themes.** Thái Dương's and Thái Âm's gender-specific kinship symbolism and Thái Dương's eye-health caution are excluded from the general entries (recorded under `gaps`).
- **Thất Sát.** The table gives no hóa khí term (only that it becomes authority on meeting Tử Vi), so `transformation` is `null`; the conflicting readings are recorded as a dispute.
- **Elements.** Dual elements are kept as recorded (Thiên Đồng Thủy+Kim, Tham Lang Thủy+Mộc, Thất Sát Hỏa+Kim) and compared with the engine's legacy element. Disagreements are `MULTIPLE_VALID_PROFILES`; the engine is not changed.

## Main disputes

Tham Lang's hóa khí parse (four readings); Liêm Trinh's hóa khí and conditional Quan Lộc role; Thiên Phủ's hóa khí term and governed palaces (Tài Bạch and Điền Trạch, or Tài Bạch only); Thái Âm's governed palaces and its alternative hóa khí in a commentary layer; two direct contradictions between W2 and IZQA for Phá Quân; Cự Môn's second element in IZQA.

## What a pass does not establish

Passing `validate-star-library.mjs` is not source verification, expert review, rights clearance or permission to publish. The Vietnamese text is AI-written. Release needs the existing owner process; no status value in this packet grants anything.

Run from the repository root:

```sh
node docs/knowledge/research/star-library-v1/validate-star-library.mjs
node --test docs/knowledge/research/star-library-v1/validate-star-library.test.mjs
```
