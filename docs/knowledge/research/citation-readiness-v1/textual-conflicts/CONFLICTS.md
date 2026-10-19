# Textual conflicts (Agent B2)

Machine-readable source: [TEXTUAL_CONFLICTS.json](TEXTUAL_CONFLICTS.json). This page summarises it. Fixes from review R1 are applied: headline wording, test-gate relabel, TC-03 locators and the quotation rule.

This is AI research. No reading is chosen as canonical, and none is chosen by frequency. A text match or a derivation argument is not authenticity, corroboration, interpretation, expert approval, runtime authorization or release permission. Nothing is `SOURCE_VERIFIED`. `RELEASE_AUTHORIZED` is NO for every item.

**Quotation.** Per the contract, Qing text appears only as already committed in `source-reproducibility-v3/qing-excerpts/`. Every other Qing passage is cited by locator, and the sha256 of each cited line is in `TEXTUAL_CONFLICTS.json` → `lineHashes`. Outside the committed excerpts, the only Han text is single disputed characters, two-character star names or term forms, and book titles.

## Witness model

| Family | What it is | Independent of |
| --- | --- | --- |
| A | zh.wikisource stored wikitext: 卷一 7913704, 卷二 1963110, 卷三 2268626. The zh-hant render is derived from it. | Partly of B: v2 found a shared slip, EC-02 |
| B | iztro commit `2f00e2ab`, both its zh_CN and its zh_TW pages, plus the repo copies taken from zh_TW: IZ3, W2 and the 14 `qa-*-excerpt.txt` files. | Not of each other: they count as one witness |
| Ming W1 | NAJ 子060-0001 print, read only through single-pass AI transcriptions | A and B, at edition level. No human has checked these readings |

**Converter evidence.** This packet fetched the pinned iztro zh_CN pages for 卷二 and 卷三, and both match the recorded upstream tree. Reviewer R1 then aligned the zh_CN and zh_TW pages position by position. The alignment confirms three substitutions:

- 凶→兇 at 289 of 289 positions;
- 迭→叠 at 10 of 10;
- 凋→雕 at 1 of 1.

Han lengths are equal, and the character map is deterministic with no multi-target characters. That rules out a separately edited zh_TW base text. **The 叠 and 雕 readings are therefore consistent with converter substitution.** The tool and the direction of conversion are not confirmed. B2's own check was a per-page character count only.

## Items

| ID | Subject | Cause | Label | Status |
| --- | --- | --- | --- | --- |
| TC-01 | 諸兇 vs 諸吉 (WS1 L222) | DIFFERENT_COPY_FAMILY | CONFIRMS_V3 | HUMAN_REVIEW_NEEDED (HQ-B-01) |
| TC-02 | 兇 vs 凶, including de-ngo-hung-do | SIMPLIFIED_TRADITIONAL_CONVERSION | EXTENDS_V3 | OWNER_DECISION_NEEDED (HQ-B2-02) |
| TC-03 | 叠 vs 迭 in the 羊陀 doubling term | SIMPLIFIED_TRADITIONAL_CONVERSION | EXTENDS_V3 | HUMAN_REVIEW_NEEDED (HQ-B2-03) |
| TC-04 | 地空 (W2) vs 天空 (WS2) | DIFFERENT_COPY_FAMILY (the term: DIFFERENT_TECHNICAL_TERM) | EXTENDS_V3 | HUMAN_REVIEW_NEEDED (HQ-B2-04) |
| TC-05 | 天空: `tiankong_hour` vs `tiankong_year` | DIFFERENT_TECHNICAL_TERM | CONFIRMS_V3 | HUMAN_REVIEW_NEEDED (HW3-B-02/09) |
| TC-06 | 狼 vs 狠 (WS3 L453, L458, L460) | TYPOGRAPHICAL_ERROR (family A) | EXTENDS_V3 | EVIDENCE_AVAILABLE |
| TC-07 | 雕 vs 凋 (IZ3 L541 vs WS3 L633) | SIMPLIFIED_TRADITIONAL_CONVERSION | EXTENDS_V3 | EVIDENCE_AVAILABLE |
| TC-08 | 鉞 vs 鉺 (WS1 L267) | TYPOGRAPHICAL_ERROR (family A) | CONFIRMS_V3 | EVIDENCE_AVAILABLE |
| TC-09 | 傾 vs 頃 (WS1 L301) | TYPOGRAPHICAL_ERROR (family B) | EXTENDS_V3 | EVIDENCE_AVAILABLE |
| TC-10 | 贏 vs 羸 (WS1 L352) | TYPOGRAPHICAL_ERROR (family B) | EXTENDS_V3 | EVIDENCE_AVAILABLE |
| TC-11 | 內 omitted (WS1 L218) | DIFFERENT_COPY_FAMILY | EXTENDS_V3 | EVIDENCE_AVAILABLE |
| TC-12 | 吉 vs 言 (WS1 L858 vs W1-C L55) | UNKNOWN_PROVENANCE | CONFIRMS_V3 | HUMAN_REVIEW_NEEDED |
| TC-13 | 向 vs 回 (WS2 L88 vs W1-K L61) | DIFFERENT_EDITION | CONFIRMS_V3 | EVIDENCE_AVAILABLE |
| TC-14 | 答 present or absent (WS1:385) | DIFFERENT_COPY_FAMILY | CONFIRMS_V3 | EVIDENCE_AVAILABLE |
| TC-15 | 18 Ming-vs-Qing rows (v2 supporting-scratch) | UNKNOWN_PROVENANCE | CONFIRMS_V3 | UNKNOWN / INCOMPLETE (not examined) |

**Totals.** 15 items: 0 NEW, 7 CONFIRMS_V3 and 8 EXTENDS_V3, plus 1 new sub-finding inside TC-03. No item is a GENUINE_CONTRADICTION. No classification change is expected for any record or claim. There are no runtime risks; there is 1 test-gate hazard (TC-02).

## Priority items

**TC-01: 諸兇 vs 諸吉.** v3's finding stands: this is a divergence between copy families. Both iztro pages carry the 凶-type character. The repo's W1 transcriptions do not include this answer. HQ-B-01 is unchanged.

| Effect | IDs |
| --- | --- |
| Direct | TV-06 |
| Indirect | TV-09 |
| Locator only | TV-01, TV-05, TV-24, KRB9-METHOD-VI-PHA-SCOPE |

**TC-02: 兇 vs 凶.** The difference is script only, and the de-ngo-hung-do reconciliation is kept. W1-G L217 (an AI transcription) reads 凶, which agrees with the stored wikitext WS1 L45.

This is a **test-gate hazard, not a runtime risk.** `backend/src/knowledge/sprint9cBaseline.js:50` keys the `aphorism_only` obligation on the literal 兇-form phrase, and `:90-91` matches by substring. `sprint9cObligationIds` is called only from `backend/test/sprint9cDiscovery.test.mjs`. If the span text were ever changed to the 凶 form, that test's derived obligations and the span's `sourceDigest` would change. Nothing is replaced here. Decision needed: HQ-B2-02.

**TC-03: 叠 vs 迭.** The Lead's ruling stands: these are different words. Every witness not taken from iztro zh_TW reads 迭:

| Witness | Locators |
| --- | --- |
| iztro zh_CN | all 10 aligned positions |
| WS3 | L123, L124, L128, L429, L546 (×2) |
| WS1 | L311, L342 (×2); these are the family-A counterparts of qa-tham_lang L3 and qa-that_sat L3 |
| W1 (AI) | I L166/169/178, E L136-137, D L173, F L168, shisi A L17, shisi B L14 |

WS1 L396 has 迭 inside 更迭, a different word, so it is not a counterpart of the doubling term. Only the zh_TW-derived copies read 叠: IZ3 L154, L155, L161, L365, L475 (×2), qa-tham_lang L3 and qa-that_sat L3.

The text defines the term in its own words, so the conditions do not depend on which character is used. Quotation fidelity does, in two places:

- TI-13 quotes IZ3 L155;
- KRB37-TAT-ACH-THAM-LANG's boundary note names the qa-tham_lang L3 clause, whose counterpart is WS1 L311.

The sibling record KRB37-DIEN-TRACH-THAT-SAT cites qa-that_sat L3, whose counterpart is WS1 L342.

**Sub-finding: Wave 3's label 疊並 (TI-13, NT-09) is attested in no witness.** Decision needed: HQ-B2-03.

**TC-04: 地空 vs 天空.** v2 counted 4 substitutions. There are 5, plus a heading:

| W2 | WS2 |
| --- | --- |
| L506 | L1199 |
| L508 | L1205 |
| L509 | L1207 |
| L510 | L1209 |
| L512 | L1213 |
| L505 (heading) | none; no WS2 line contains 地空 |

Both iztro pages read 地空 here, while W2 keeps 天空 at L506, L511, L536, L642 and L92. The identity finding stands: the 全書 天空 is the runtime Địa Không (X-02, T08). What changes is attribution. Wave 3's W2:505 alias, its W2:509 adverse condition (family A reads 天空 at WS2 L1207) and PROFILE_COMPATIBILITY knob 9 all give iztro's wording as the 全書's.

On the runtime side, Địa Không is placed at `tuviRules.mjs:164` and Thiên Không at `:226`. Any future mapping must use the identity IDs, not the string 天空. Decision needed: HQ-B2-04.

## Questions for a human or the owner

| ID | Items | Question |
| --- | --- | --- |
| HQ-B-01 (v3) | TC-01, TC-12 | Which character, 吉 or 凶, does a print or image witness show in the TC-01 clause? |
| HQ-B2-02 | TC-02 | For any de-ngo-hung-do re-pin, should the 兇-form span be kept, with the wikitext 凶 recorded as a script variant? Or should the sprint9cDiscovery test gate first accept a folded match? |
| HQ-B2-03 | TC-03, TC-07 | (a) Should 叠 and 雕 in the iztro zh_TW copies be accepted as consistent with converter substitution, so that quotes from those copies carry a note? (b) Should labels use the witnessed forms 迭並/迭并 (WS1 L311, L342; WS3) or 迭併 (W1) instead of 疊並? |
| HQ-B2-04 | TC-04 | Should a 全書-profile quote of the 卷二 hour-star entry cite WS2 L1199-1213, or note that W2 reads 地空? |

## Evidence gaps

- Ming readings exist only as AI transcriptions. Neither the Ming 卷二 entry (TC-04) nor the TC-01 answer is transcribed.
- WS2 L1199-1213 exists only in scratch.
- The conversion tool and its direction are not confirmed.
- TC-15 was not examined.
