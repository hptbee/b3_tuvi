# Textual conflicts (Agent B2)

Machine-readable source: [TEXTUAL_CONFLICTS.json](TEXTUAL_CONFLICTS.json). This page summarises it.

This is AI research. No reading is chosen as canonical, and none is chosen by frequency. A text match or a derivation argument is not authenticity, corroboration, interpretation, expert approval, runtime authorization or release permission. Nothing is `SOURCE_VERIFIED`. `RELEASE_AUTHORIZED` is NO for every item.

## Witness model

| Family | What it is | Independent of |
| --- | --- | --- |
| A | zh.wikisource stored wikitext: 卷一 7913704, 卷二 1963110, 卷三 2268626. The zh-hant render is derived from it. | Partly of B: v2 found a shared slip (幅德, EC-02) |
| B | iztro commit `2f00e2ab`. zh_CN pages are the base text and zh_TW pages are converted from them. The repo copies IZ3, W2 and the 14 `qa-*-excerpt.txt` files are extractions of zh_TW. | Not of each other: zh_CN, zh_TW and the repo copies count as one witness |
| Ming W1 | NAJ 子060-0001 print, read only through single-pass AI transcriptions | A and B, at edition level. No human has checked these readings |

**The new evidence.** Two pinned iztro zh_CN pages were fetched: 卷二 (blob `7b528cd7…`) and 卷三 (blob `c367d53e…`). Both match the recorded upstream tree. Comparing them with the zh_TW copies shows that the zh_TW converter maps three characters one-to-one, with no exceptions:

- 凶 → 兇: 289 of 289 occurrences;
- 迭 → 叠: 10 of 10;
- 凋 → 雕: 1 of 1.

None of the zh_TW forms (兇, 叠, 雕) appears in any zh_CN page or in any Wikisource revision.

## Items

| ID | Subject | Cause | Label | Status |
| --- | --- | --- | --- | --- |
| TC-01 | 諸兇 vs 諸吉 (WS1 L222) | DIFFERENT_COPY_FAMILY | CONFIRMS_V3 | HUMAN_REVIEW_NEEDED (HQ-B-01) |
| TC-02 | 兇 vs 凶, including de-ngo-hung-do | SIMPLIFIED_TRADITIONAL_CONVERSION | EXTENDS_V3 | OWNER_DECISION_NEEDED (HQ-B2-02) |
| TC-03 | 叠 vs 迭 (羊陀迭并) | SIMPLIFIED_TRADITIONAL_CONVERSION | EXTENDS_V3 | HUMAN_REVIEW_NEEDED (HQ-B2-03) |
| TC-04 | 地空 (W2) vs 天空 (WS2) | DIFFERENT_COPY_FAMILY (term: DIFFERENT_TECHNICAL_TERM) | EXTENDS_V3 | HUMAN_REVIEW_NEEDED (HQ-B2-04) |
| TC-05 | 天空: `tiankong_hour` vs `tiankong_year` | DIFFERENT_TECHNICAL_TERM | CONFIRMS_V3 | HUMAN_REVIEW_NEEDED (HW3-B-02/09) |
| TC-06 | 狼 vs 狠 (WS3 ×3) | TYPOGRAPHICAL_ERROR (family A) | EXTENDS_V3 | EVIDENCE_AVAILABLE |
| TC-07 | 雕 vs 凋 (IZ3 L541) | SIMPLIFIED_TRADITIONAL_CONVERSION | EXTENDS_V3 | EVIDENCE_AVAILABLE |
| TC-08 | 鉞 vs 鉺 (WS1 L267) | TYPOGRAPHICAL_ERROR (family A) | CONFIRMS_V3 | EVIDENCE_AVAILABLE |
| TC-09 | 傾 vs 頃 (WS1 L301) | TYPOGRAPHICAL_ERROR (family B base) | EXTENDS_V3 | EVIDENCE_AVAILABLE |
| TC-10 | 贏 vs 羸 (WS1 L352) | TYPOGRAPHICAL_ERROR (family B base) | EXTENDS_V3 | EVIDENCE_AVAILABLE |
| TC-11 | 內 omitted (WS1 L218) | DIFFERENT_COPY_FAMILY | EXTENDS_V3 | EVIDENCE_AVAILABLE |
| TC-12 | 吉 vs 言 (WS1 L858 vs W1 C:55) | UNKNOWN_PROVENANCE | CONFIRMS_V3 | HUMAN_REVIEW_NEEDED |
| TC-13 | 逆向 vs 逆回 (WS2 L88 vs W1 K:61) | DIFFERENT_EDITION | CONFIRMS_V3 | EVIDENCE_AVAILABLE |
| TC-14 | 答曰 vs 曰 (WS1:385) | DIFFERENT_COPY_FAMILY | CONFIRMS_V3 | EVIDENCE_AVAILABLE |
| TC-15 | 18 Ming-vs-Qing rows (v2 supporting-scratch) | UNKNOWN_PROVENANCE | CONFIRMS_V3 | UNKNOWN / INCOMPLETE (not examined) |

Totals: 15 items, 0 NEW, 7 CONFIRMS_V3 and 8 EXTENDS_V3, plus 1 new sub-finding inside TC-03. No item is a GENUINE_CONTRADICTION. No classification change is expected for any record or claim.

## Priority items

**TC-01: 諸兇 vs 諸吉.** v3 already settled where this comes from: a copy-family divergence that is already in iztro's zh_CN base text. The repo's W1 transcriptions were searched for this answer and do not contain it. HQ-B-01 is unchanged.

- Affected directly: TV-06.
- Affected indirectly: TV-09.
- Locator only: TV-01, TV-05, TV-24 and KRB9-METHOD-VI-PHA-SCOPE.

**TC-02: 兇 vs 凶.** This is script only, and the de-ngo-hung-do reconciliation is kept. The new evidence supports it: the Ming AI transcription `w1_gusui_G.txt:217` reads 帝遇凶, which agrees with the stored wikitext 卷一 L45.

There is a runtime hazard for any future citation replacement. `backend/src/knowledge/sprint9cBaseline.js:50` keys the `aphorism_only` obligation on the literal phrase 帝遇兇徒, and `:90-91` matches by plain substring. Changing the span text to 凶 would therefore:

- drop that obligation;
- change the span's `sourceDigest`.

Nothing is replaced here. This is HQ-B2-02.

**TC-03: 叠 vs 迭.** The Lead's ruling stands: these are different words. The new evidence shows where 叠 comes from. 迭 is the reading in:

- iztro zh_CN at all 10 positions;
- WS3, at L123, L124, L128, L429 and L546 (×2);
- WS1 L396;
- every W1 AI instance (I:166/169/178, E:136-137, D:173, F:168, shisi A:17 and B:14).

Only iztro zh_TW, and the repo copies made from it, read 叠. Those copies are IZ3 L154, L155, L161, L365 and L475 (×2), qa-tham_lang:3 and qa-that_sat:3. This argument rests on how the copies were derived, not on how many witnesses read 迭.

In context the text defines the term itself, so either character gives the same conditions. Quotation fidelity is what is affected:

- TI-13 quotes IZ3 with 叠;
- KRB37-TAT-ACH-THAM-LANG's boundary note names the 叠 clause.

**New sub-finding.** Wave 3 labels the term 疊並 (TI-13 rule, NT-09). No witness that was read contains 疊. This is HQ-B2-03.

**TC-04: 地空 vs 天空.** v2 counted 4 substitutions. There are 5 (W2 L506, L508, L509, L510 and L512 against WS2 L1199, L1205, L1207, L1209 and L1213), plus a W2-only heading 地空 at L505. No WS2 line contains 地空.

iztro zh_CN reads 地空 at all six places, so the change is in iztro's base text, not in its converter. W2 itself still uses 天空 at L506, L511, L536, L642 and L92, so iztro's renaming is partial.

The identity finding is not affected: in the 全書, 天空 is the hour star, which the runtime calls Địa Không (X-02, T08). What is affected is attribution. Wave 3 attributes iztro's wording to the 全書 in three places:

- the W2:505 heading alias;
- the adverse condition 命坐地空 (W2:509; family A reads 天空 at WS2 L1207);
- PROFILE_COMPATIBILITY knob 9.

The finding also answers the question at wave-2 `OPERAND_TERMINOLOGY_COLLATION.md:106`: the base texts do differ.

The runtime places Địa Không at `tuviRules.mjs:164` and Thiên Không, at Thái Tuế + 1, at `:226`. Mapping by the name 天空 would therefore bind the wrong star; mapping must use the identity IDs. This is HQ-B2-04.

**TC-05: 天空 identity.** Confirmed. TC-04 adds five family-A uses of the name 天空 for the hour star. HW3-B-02 and HW3-B-09 still govern.

## Questions for a human or the owner

| ID | Items | Question |
| --- | --- | --- |
| HQ-B-01 (v3) | TC-01, TC-12 | Which character, 吉 or 凶, does a print or image witness show at 或諸□合照? |
| HQ-B2-02 | TC-02 | For any de-ngo-hung-do re-pin, keep the 兇 span and record wikitext 凶 as a script variant, or require a folded phrase match first? |
| HQ-B2-03 | TC-03, TC-07 | (a) Accept 叠 and 雕 in the iztro zh_TW copies as converter substitutions that need a note when quoted? (b) Label the term with the witnessed 迭 forms rather than 疊並? |
| HQ-B2-04 | TC-04 | Should a 全書-profile quote of the 卷二 hour-star entry cite WS2 L1199-1213 (天空), or note that W2 reads 地空? |

## Evidence gaps

- Ming readings are AI transcriptions only. The Ming 卷二 entry (TC-04) and the 問紫微所主若何 answer (TC-01) are not transcribed at all.
- WS2 L1199-1213 exists only in scratch. These lines are not in v3 `qing-excerpts/`, because those rows had a repo copy.
- TC-15 was not examined.
- The script/textual split and the converter explanation are AI judgements that no human has checked.
