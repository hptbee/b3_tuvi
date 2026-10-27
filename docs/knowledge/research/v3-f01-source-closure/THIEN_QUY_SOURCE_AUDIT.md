# Thiên Quý: final-retreat source audit

**Outcome C — SOURCE_AMBIGUOUS_NOT_VERIFIED.** Ref001 remains **96/97** named-profile placement support. The additional Archive witness repeats T1's unresolved sentence; same-edition worked diagrams supply useful directional context but do not define the final retreat after a reverse birthday count. No engine correction or source-profile selection is justified by this audit.

Baseline: `152576b00b804730fa014783183081bd768598a6`. Scope: Q1 source research only. The author does not claim a model switch, historical authentication, rights clearance or a new engine execution. [Source manifest](q1-sources.json) records exact artifact hashes, locators, acquisition timestamps and source-family overlap; [hand controls](q1-controls.json) contain arithmetic and fail-closed expectations independently derived from the passages. Executable validation and independent review belong to the packet reviewer; negative requirements listed here are not claims that software tests were already run.

## New witness and authentication limit

Internet Archive item [`TuViDdauSoTanBien-VDThaiThuLang-DV`](https://archive.org/details/TuViDdauSoTanBien-VDThaiThuLang-DV) contains a 30-page `dv01.pdf`, acquired 2026-10-27T16:17:17Z, 597465 bytes, SHA256 `4293562c32502e5b0295897e19b3a212a787e019456a104bd8dd50eed7228c82`. Its [metadata snapshot](evidence/q1-archive-dv-metadata.json) gives upload `publicdate=2017-07-31 20:51:39`, not a printing date; publisher and edition year are not supplied. Page 12 was rendered and visually checked against its extracted text.

The [p12 image](evidence/q1-archive-p12.png) repeats the working T1 retype's wording, section numbers, pagination and typography. This is an additional distribution witness within **T1_TANBIEN**, not an independent textual authority or an authenticated 1956 original. Differences in PDF bytes, page count, upload host or upload year do not establish a different authorial edition. The 277-page working T1 container remains SHA256 `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`.

A second Archive item uploaded 2021-02-14 is only a one-page table of links, 19056-byte PDF SHA256 `bb77bf2e08e0faa42d6b500294a2c3a9375db963ef9a6072bfa11aded8d51ab2`. Its text attributes “Nguồn: xemtuong.net / Thanks -dv”. That footer is a distribution clue, not proof of the provenance of DV01 or an original print. It contains no Thiên Quý calculation. See [index transcript](evidence/q1-archive-index.txt). No original Vietnamese printing was authenticated.

## Exact paired-star passage and counting convention

T1 and Archive DV01, PDF/printed p12 §8.13, “Bộ sao Quang Qúy (Ân Quang, Thiên Qúy)”:

> Ân Quang: Xem Văn Xương ở cung nào kể cung ấy là mồng một, bắt đầu đếm theo chiều thuận đến ngày sinh, lùi lại một cung an Ân Quang.
>
> Thiên Qúy: Xem Văn Khúc ở cung nào kể cung ấy là mồng một, bắt đầu đếm theo chiều nghịch đến ngày sinh, lùi lại một cung an Thiên Qúy.

Original spelling is preserved. [Bounded context](evidence/q1-archive-p12.txt) retains preceding Tam Thai/Bát Tọa day-count rules and following Thiên/Nguyệt Đức rules. The nearby Bát Tọa paragraph stops at the reverse-count endpoint, without a retreat. The Quang/Quý pair explicitly adds a retreat after their respective forward/reverse counts. This establishes an operation beyond inclusive counting, but not whether Quý's retreat retraces the immediately preceding reverse traversal.

Same edition p11 §8.8 explicitly starts Văn Xương at Tuất, birth hour Tý, and counts backward to the birth hour; Văn Khúc starts at Thìn and counts forward. [Anchor text](evidence/q1-t1-p11-anchors.txt) was checked against a newly rendered p11. p12 says the anchor palace is **day one**; therefore birthday `d` requires `d−1` transitions. There is no evidence here for counting the anchor as day zero.

Research normalization uses zero-based ordered branches `Tý0,Sửu1,Dần2,Mão3,Thìn4,Tỵ5,Ngọ6,Mùi7,Thân8,Dậu9,Tuất10,Hợi11`. This numerical convention is ours; T1 names branches rather than declaring zero-based indices. It preserves source order: thuận adds one, nghịch subtracts one, modulo12. `h` is the resolved branch-hour index0..11, not a foreign API's late-Tý index12.

Literal source-bound operands:

- `X=(10−h) mod12`: Văn Xương.
- `K=(4+h) mod12`: Văn Khúc.
- Ân Quang: `(X+(d−1)−1) mod12`; retreat after forward traversal is unambiguous under both candidate meanings.
- Thiên Quý reverse endpoint: `E=(K−(d−1)) mod12`.
- **Candidate A, retrace**: `(E+1) mod12`.
- **Candidate B, absolute backward**: `(E−1) mod12`.

A and B are **candidate readings**, not two verified source profiles. The missing operand is not birth sex or brightness: it is the source's operational meaning of the final retreat. Supplying a guessed default would erase that missing authority.

## New same-edition operational context

T1 p21 §10.2 Lưu đại hạn says:

> Dương nam, âm nữ, lùi lại một cung, rồi trở lại cung xung chiếu, tiến lên theo chiều thuận, mỗi cung một năm.

The accompanying [p21 diagram](evidence/q1-t1-p21.png) places age24 at Tuất10 and age25 at Dậu9. Thus **“lùi lại một cung” means absolute branch decrement in this worked example**. The source later says “tiến lên một cung theo chiều thuận”; the diagram ends age27 at Hợi11.

On [p22](evidence/q1-t1-p22.png), the opposite-sex-group example says:

> lùi xuống một cung theo chiều nghịch là 38. Vậy lưu đại hạn năm 38 tuổi ở cung Dần.

Its diagram moves age37 at Mão3 to age38 at Dần2, again absolute decrement. p22 §10.3's branch-labelled diagram confirms the physical orientation of the same page geometry; orientation is not inferred from an engine chart.

This evidence makes the absolute-decrement reading of p12 **plausible and explicitly supported elsewhere in the edition**. It remains insufficient for verification because §10.2 concerns movements following opposition jumps, not retreat after a reverse birthday count; no sentence defines a universal meaning of “lùi lại” across those contexts. T1 p12 supplies neither a Quý worked example nor a branch-labelled result for that operation.

The retype also contains demonstrable internal slips in this very context: p21 prose labels the final forward step “26” although its diagram and conclusion use27; p22 prose repeats the35→36 segment, while the prose identifies Kim tứ cục and the centre diagram says Mộc tam cục. These errors are preserved in the extracts. They do not disprove every rule, but prevent silently treating cross-section terminology as a textual correction or a globally defined operator. A usable earlier printing or explicit Quý example is still needed.

## Chinese and modern source checks

The fixed modern Wikisource transcription `紫微斗數全書/卷二`, revision1963110, was reacquired at 2026-10-27T16:16:30Z. Its bytes match the earlier source pin SHA256 `1e255c6ae99e6f89ae124ab342554ef1347fc8e68fb8908cba7290d1a38cbb72`. Under 安文昌文曲星诀 it says:

> 文曲星从辰上起子时，如人生子时就在辰宫安，若丑时顺去巳宫安之，余宫仿此。

This independently documents forward branch order as 辰→巳, compatible with Thìn4→Tỵ5. It is a modern transcription of a classical tradition, without a verified original page image. Bounded searches of this text and the previously acquired fixed juan1/3 texts for `恩光`, `天貴`, and `天贵` did not recover the exact paired-star placement rule. The juan1 `恩光` occurrence is unrelated prose. This is a negative result for those accessible texts, not a claim that the stars never occur in classical literature. Generic 進/退 language in unrelated major-star songs cannot settle the missing exact rule.

The already captured modern §38 安恩光天貴訣 remains:

> 由文昌之宮位起初一，順行至生日再退一步起恩光。
>
> 由文曲之宮位起初一，順行至生日再退一步起天貴。

Locator: existing `fortune/modern-minor/review-context.txt` lines2606–2610, bound by N-M-QUY, family **QING_IZTRO**, revision `2f00e2ab0c80b1632e55bc362f2ae26e121245cb`. Both clauses explicitly say **forward**. Its source formula for Quý is `(K+(d−1)−1) mod12`. This was already documented in #235. It is not new independent historical evidence, not a proof of T1 intent and not an instruction to rewrite T1's nghịch as thuận. The modern prose and implementation belong to the same family; agreement between them adds no separate tradition.

## Source-only hand controls

The following were written into q1-controls.json before inspecting the reused engine row for this audit. Prior packet conclusions were already known, so this is independent arithmetic rather than a claimed blinded experiment. No newly generated engine output was used as an expectation.

| Control | Hour `h` | Day `d` | Khúc `K` | Reverse endpoint `E` | Retrace A | Absolute B | Existing modern forward profile |
|---|---:|---:|---:|---:|---:|---:|---:|
| Reused real REF001,1993-03-10 12:00 UTC+7 | 6 | 18 | 10 | 5 | 6 | 4 | 2 |
| Synthetic day1 | 0 | 1 | 4 | 4 | 5 | 3 | 3 |
| Synthetic day3 | 0 | 3 | 4 | 2 | 3 | 1 | 5 |
| Synthetic wrap,day30 | 11 | 30 | 3 | 10 | 11 | 9 | 7 |

REF001 reuses the established regular-month lunar day18; no new calendar conversion is claimed. Count Tuất10 as day1, reverse17 transitions to Tỵ5, then preserve both Ngọ6 and Thìn4. The paired Ân Quang control uses Xương4, forward17, retreat1 to Thân8. Synthetic rows assert arithmetic operands only; they are not invented reachable births or new full-chart goldens. At day1, B and the modern profile coincide, which is a useful negative control against authenticating a profile from one match.

Negative requirements cover missing or out-of-range operands, wrong source/calendar profile, branch-direction inversion, source span alteration, altered hash and incompatible natal/chart revision. In particular, replacing nghịch by thuận changes the source; preserving the same hash cannot validate that mutation. Reversing the branch convention produces Ref001 endpoint3 rather than5. A late-Tý or leap-month input requires independently authorized day/month/hour semantics before this placement can be evaluated. None of these controls supplies the missing T1 retreat authority. Automated checks must label retained ambiguity as a successful fail-closed contract, never a verified Quý placement.

## Explicit comparison with inherited observations

Only after writing the source controls, the frozen SprintN Ref001 observation was inspected: `v3-f01-final-placement-and-boundary-audit/evidence/engine-observed.json`, SHA256 `41cf1f0873a439b4bb3a4adffe6f4d532038c80f3bec9e0922c467922657f61e`, contains **Thiên Quý Ngọ6**. That equals candidate A. It does not resolve the source ambiguity or authenticate the runtime convention. Candidate B would give Thìn4. The inherited external source/profile observation is Dần2; that is the already explicit modern forward profile, not a match to T1 reverse counting.

No new engine run, new runtime revision comparison or impact survey was performed by this source-only task. Existing #235 engineering findings remain the implementation starting point. This audit provides no new authority to change a calculation, school selector, D-1/D-3 decision, interpretation predicate or release state.

## Bounded-search disposition and handoff

The search stopped after acquiring the useful Archive split, examining its p12 and the working edition's p11/p21/p22, checking the accessible classical fixed texts, and testing a small set of discovery endpoints. Google supplied a JS retry/interstitial; an attempted library URL returned empty bytes; Kabala's search API returned401. Bing/duckduckgo attempts yielded no usable exact-edition witness. These access/discovery failures are not evidence that an edition does not exist. Only useful bounded evidence and metadata are retained; no full corpus or noisy search HTML is duplicated.

For outcome A, obtain an authenticated or responsibly attributable edition/page with an explicit Quý result or an operational definition that applies after the reverse count. For B, obtain exact independent passages defining each claimed profile; candidate readings of one ambiguous sentence are insufficient. The additional DV01 distribution witness and §10.2 diagrams improve traceability, but neither gate passes. Retain **C**, **96/97**, and the existing independent modern profile without merging it into T1.

Engineering disposition: **C — source ambiguity requiring more research; E — no engine change justified by this delta**. A future source conflict would also require profile and chart-revision decisions, source-only real-input controls, and a fresh enumeration of exact structured P2/P3/P4/P5/P7 consumers, aliases, named sets and narrative dependencies. No engineering action is authorized by a branch coincidence. Historical authentication and rights remain unresolved for every working T1 witness.

The reused engine record declares historical baseline `7f5da6802fa8d1602e6006d824ef8b02e644fe45` and capture commit `2e6c5801e6eeef5ca7dd218f2ed0cdaf920614d9`; its per-file engine pins remain in that frozen record. The SprintQ research baseline is not substituted for those historical pins. No claim that a fresh SprintQ engine capture was performed follows from reuse.
