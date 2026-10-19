# Re-pin adjudication of the 850734 citations (B1)

This is an AI review. **No human review has taken place.** A locator match is not approval to rewrite a frozen record. It is not authenticity, corroboration, interpretation or release permission, and nothing is SOURCE_VERIFIED. `RELEASE_AUTHORIZED` is NO for every entry. No passage text is reproduced here. Spans are named by occurrenceId, sha256 and locator; the full record is in `REPIN_ADJUDICATION.json`.

## Result

**Unit:** occurrences of `850734` in REPIN_MAP, which are 136 citations plus 1 manifest key.

| Triage label | Flagged (37) | Not flagged (100) | All (137) |
| --- | --- | --- | --- |
| LOCATOR_REPRODUCIBLE | 7 | 66 | 73 |
| LOCATOR_VARIANT_REPRODUCIBLE | 18 | 0 | 18 |
| CONTEXT_REVIEW_REQUIRED | 8 | 0 | 8 |
| SOURCE_ATTRIBUTION_UNCERTAIN | 2 | 0 | 2 |
| MULTIPLE_POSSIBLE_LOCATORS | 1 | 0 | 1 |
| HUMAN_DECISION_REQUIRED | 1 | 0 | 1 |
| NO_CITED_TEXT | 0 | 34 | 34 |

Each entry gets one triage label: its most restrictive open issue. The locator verdict is kept separately in `locatorFinding`.

For the 37 flagged entries:

- **Textual-match confidence:** 33 HIGH and 4 MEDIUM. The MEDIUM ones are the 4-character spans in Nhật Lệ and Thủy Trừng.
- **Uniquely determined:** 36 of 37. The exception is 文曲.
- **Human adjudication still necessary:** 12. On the other 25, `false` is scoped by `humanAdjudicationScope`: it holds only beyond OD-1, means no open textual, attribution or claim question, and is not approval.
- **Claim support:** 25 SUPPORTED, 10 PARTIALLY_SUPPORTED and 2 NOT_ASSESSABLE.

Separately, applying any locator to a frozen record is an owner decision, OD-1, for every entry.

## Mechanical re-check (all 137)

The check re-hashed the four revisions and the zh-hant render; all match v2 `REVISION_EVIDENCE.json`. It then re-searched all 111 span instances independently. The results:

- **REPIN_MAP figures.** Literal and folded hit counts, matched lines, `matchedSha256` and the char-level script pairs all equal REPIN_MAP. Every matched line is the unique hit.
- **Decision digests.** All 12 decision-bound spans reproduce `sourceDigest`.
- **Citation positions.** `850734` sits at every recorded line and column.
- **REPIN_MAP's 136 citation-entry classes are confirmed.** The one discrepancy is file drift: `scripts/research/frozen-research-manifest.json` no longer has the sha256LF recorded in REPIN_MAP `files[]`. Line 304 still holds the manifest key, so it is a hash drift and not a locator problem.

## Findings beyond REPIN_MAP

1. **4-character spans are not unique in the witness the citer read.**
   - R850734-013/-029 and -014/-030 each have a single literal match in the stored wikitext, but appear twice in the zh-hant render (卷一 plus converted 卷三 L380/L386).
   - Both are resolved by proof:
     - P1: the record's 太微賦 attribution (卷一 L10–L62) alone excludes 卷三 L380; independently, only 卷一 L39 holds both the span and the Nhật Lệ pattern name.
     - P2: the Thủy Trừng pattern name occurs only on 卷一 L40.
2. **Same-book formulations bear on claims; the locators stand.** These three groups are marked CONTEXT_REVIEW_REQUIRED for semantic adjudication:
   - **Thạch Trung.** Its "two-tier" claim rests on 卷一 L661/L663. Proof P3 finds three more formulations:
     - 卷一 L594 supports it (Lộc as enhancement);
     - 卷二 L843 supports the upgrade tier (Khoa/Quyền/Lộc), widens the seat to Thân/Mệnh, and adds a conflicting negative outcome;
     - 卷三 L495 conflicts with the split by putting Khoa/Quyền/Lộc inside the pattern statement, and adds stem grades.
   - **Thủy Trừng.** It says "only requires" and "two source-level definitions", but 卷三 L386 adds stem and night-birth conditions.
   - **Nhật Lệ.** Its base/grade split leaves out the stem conditions at 卷三 L380.
3. **Lộ Bàng and Mã Lạc are resolved.**
   - The cited comma forms occur only in 卷一 (render count 1).
   - The 卷三 L515/L603 parallels are unpunctuated and sit in another section.
   - The 卷三 L515 note agrees with Lộ Bàng's "commentary/strengthening" tagging.
4. **Script variants (Thạch Trung, Văn Tinh, Cự Nhật, de-ngo-hung-do).**
   - Every cited traditional form appears exactly once in the zh-hant render of the stored simplified/凶 line.
   - A near-match search that does not depend on the pair table finds no other window.
   - For de-ngo-hung-do, REPIN_MAP `matchedText` drops the final 。 in 15 spans. The full counterpart hashes to v2 `wikitextSentenceSha256` `12343640…`.
5. **Cự Nhật (R850734-009/-025).** The phrase is uniquely at 卷一 L557. The record attributes it to the 108s finding, though, and names Wikisource only as additionalUrl. This is SOURCE_ATTRIBUTION_UNCERTAIN.
6. **url-verification:406 (R850734-054).** The note is true of the render and false of the stored wikitext. Which witness layer it describes is a HUMAN_DECISION_REQUIRED item, linked to HQ-B-02 and OD-3. The phrase also ends mid-clause.
7. **文曲 (R850734-052).** It occurs on 64 lines: 27 in 卷一, 29 in 卷二 and 8 in 卷三. Five lines also contain 巨門 (P4): 卷一 L102, L306, L352, L365 and 卷二 L187. P4 misses abbreviations (昌曲; 巨 or 暗, e.g. 卷二 L1522). Widened, over-inclusive searches give 54 lines for 曲 with 巨 (P4b) and 10 for 曲 with 暗 (P4c).
   - The presence claim holds.
   - "That occurrence" cannot be identified.
   - Recommendation: cite the three chapter revisions without a line.
8. **Boundaries.** In Thạch Trung, span 2 (R850734-004/-020) starts mid-clause: it omits the adverb that opens the clause. This is not a misquotation.
9. **Clause-level parallels.** 60 unflagged EXACT entries have a clause with a folded parallel in 卷三 (L308, L386, L515, L595 or L603). Their full spans are unique, so no locator changes.
10. **Gap in the script-pair table: 並/并 is missing.** It affects only R850734-008/-024, which are NO_TEXT. That record's terms are present in 卷一 (L587 literally; L558 and L832 via 並/并).

## Open questions for a human (none answered here)

- **Thạch Trung, Thủy Trừng, Nhật Lệ.** Do the 卷一/卷二/卷三 formulations change the records' scope claims? This is semantic, for worker B3.
- **Cự Nhật.** Was the phrase read from Wikisource or from 108s?
- **Witness layer.** Should identity notes and digests describe the stored wikitext or the zh-hant render?
- **文曲.** Which line was examined, and does any P4 line, or any widened P4b/P4c candidate, state Khúc Ám?
- **OD-1.** Should the re-pin be applied as an addendum or as overrides to the frozen records?
