# Wikisource revision report (Lead consolidation)

**Source:** [wikisource-revisions/](wikisource-revisions/README.md) (Agent D). Reviewer R1 spot-checked revision 1963110 with a live request, and reviewer R2 checked D's saved API responses.

## Revisions re-observed

D fetched each revision's stored wikitext through the MediaWiki API: 3 GET requests, all HTTP 200, none blocked and none retried.

| Revision | Page | Result |
| --- | --- | --- |
| 7913704 | 卷一 (WS1) | The MediaWiki sha1 matches, the content is byte-identical to the scratch copy, and this is still the current revision |
| 1963110 | 卷二 (WS2) | Same as 卷一. The 卷二 hash is now tied to this revision for the first time. R1 confirmed it live: sha1 `0e567caa…`, 106,736 bytes. |
| 2268626 | 卷三 (WS3) | Same as 卷一 |
| 850734 | 全覽 | A 41-byte page made only of transclusions (`{{../卷一}}{{../卷二}}{{../卷三}}`), with parentid 0 |

The revision-to-hash links are now **re-observed**, which means they no longer rest only on assertion. That is still not human verification of the text.

## The 6 WS1 rows

| Classification | Rows |
| --- | ---: |
| EXACT | 6 |
| SCRIPT_VARIANT | 0 |
| MATERIAL_TEXT_DIFFERENCE | 0 |
| SOURCE_REVISION_MISMATCH | 0 |
| MISSING_SOURCE | 0 |
| LOCATOR_ERROR | 0 |

All 18 WS1 rows are EXACT at their cited lines in revision 7913704. For `menh:vu_khuc#ev7`, which sits in the simplified-script part of the page, cite the wikitext.

## 全覽?oldid=850734 (V1 SC-07): confirmed

Revision 850734 holds no text, only transclusions. A citation to it therefore pins the page revision, not the text; under the contract that is **SOURCE_REVISION_MISMATCH**. The pin appears **136 times in 60 files**, 11 of them B3_S9 records.

Re-locating the five Sprint 9C spans in 卷一 7913704 gives:

- four are EXACT, at L22, L40, L41 and L44;
- `de-ngo-hung-do` is a SCRIPT_VARIANT. Its span reads 帝遇兇徒, while the wikitext at L45 reads 帝遇凶徒. Its digest `06ebecaf…` comes from no versioned Wikisource revision.

The frozen Sprint 9 files are **not** edited.

R1 also noted, outside its scope, that `de-ngo-hung-do.json` records AI_ACCEPTED even though both reviewers returned CONFLICT. That is recorded here for the owner.

## Repository copies

The repository holds copies of the same Qing family: IZ3, the iztro Q&A excerpts and W2. They are derivative copies, **not independent witnesses**. They differ from the revisions as follows:

| Difference | Where | Effect |
| --- | --- | --- |
| **諸兇 vs 諸吉** | WS1 L222. `qa-ziwei-excerpt.txt:3` reads 諸兇; the wikitext, the scratch copy and the zh-hant page all read 諸吉. | **Opposite meaning.** Affected citations: Wave 3.1 TV-06 (`LEGACY_MEANING_AUDIT.json:309`), TV-01/05/09/24, the audit .md mirror, and KRB9-METHOD-VI-PHA-SCOPE (see `wikisource-revisions/WS1_ROW_VERIFICATION.json` → affectedCitations). Human review (HV-04). |
| 狼/狠 ×3 | IZ3 vs 卷三 | Typo-level difference |
| 地空/天空 ×4 | W2 vs 卷二 | Identity-relevant: the 天空 question |
| 叠/迭 (IZ3 ×6, Q&A ×3) | IZ3 and Q&A copies vs revisions | **DISPUTED_PAIR**. 迭 and 叠 are different words, so the pair is neither script-only nor confirmed as a material difference. Human review (HV-05). |
| 鉞/鉺, 傾/頃, 贏/羸 | listed in D's evidence | Character-level differences |
