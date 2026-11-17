# External source and computational comparison — v1

**RESEARCH ONLY.** This package neither authenticates an edition nor adds an interpretation, authority decision, review or release. It contains no dataset interpretations or lecture transcripts. The upstream repository is [Renhuai123/ziwei-doushu](https://github.com/Renhuai123/ziwei-doushu) at commit `d4ae2ac231a47146d9e2801fc9a017d712cb3289`, inspected on 2026-11-17. The upstream publisher's claims are not proof that it holds third-party rights or that a transcription is faithful.

## License and source boundaries

- Upstream [LICENSE](https://github.com/Renhuai123/ziwei-doushu/blob/d4ae2ac231a47146d9e2801fc9a017d712cb3289/LICENSE) states MIT for code; preserve its attribution if code is copied. The comparison tools here independently parse data and do not execute or copy upstream code.
- [DATASET-LICENSE](https://github.com/Renhuai123/ziwei-doushu/blob/d4ae2ac231a47146d9e2801fc9a017d712cb3289/DATASET-LICENSE) states CC BY 4.0 for the named v3/v4 release datasets, with attribution, but excludes lecture quotations from that grant. Underlying lecture rights are not established by this inspection. `docs/tianji-ziwei/` states CC BY-NC-SA 4.0 and is not imported into the commercial/public pipeline. Review each other research-directory file's own terms before reuse.
- Upstream labels its classic selections public domain. Their edition, transcription and any modern contributions have not been authenticated. In particular [quanshu.ts `qs-1-2`](https://github.com/Renhuai123/ziwei-doushu/blob/d4ae2ac231a47146d9e2801fc9a017d712cb3289/lib/classics/data/quanshu.ts#L28-L30) uses modern-sounding language under a Ming-classic heading, while [`qs-2-1`](https://github.com/Renhuai123/ziwei-doushu/blob/d4ae2ac231a47146d9e2801fc9a017d712cb3289/lib/classics/data/quanshu.ts#L44-L46) presents a modern financial classification without an edition or passage locator. This is evidence for checking provenance, not proof of authorship or copyright status. Do not treat these entries as verbatim or independent classical witnesses without comparison to a named edition.
- The [quanji.ts `qj-1-2`](https://github.com/Renhuai123/ziwei-doushu/blob/d4ae2ac231a47146d9e2801fc9a017d712cb3289/lib/classics/data/quanji.ts#L29-L31) description of star placement warrants separate verification against B3's [engine](../../../../backend/src/engine/tuviRules.mjs); a software assertion does not resolve either tradition's authority.
- B3 already catalogs Thái Thứ Lang, Vũ Tài Lục, Nguyễn Phát Lộc and Thiên Lương in [sources.json](../../../knowledge/sources.json). A different website or scan is not automatically a new edition or licensed text. Their bibliographic and redistribution uncertainties remain as recorded there.

## Reproducible Tứ Hóa comparison

Clone the upstream repository separately and check out the commit above. Run:

```sh
node scripts/research/compare-external-tuhoa.mjs <upstream-checkout>
node --test scripts/research/compare-external-tuhoa.test.mjs
```

The tool requires the pinned HEAD and LF-normalized SHA-256 `02f190b8e2718c202de239d57a7e26e0b7b8e1f5155ddce1dbfe92ca1d6eec4e` of `lib/ziwei/constants.ts`. It parses the table as text and compares all 10 stems × 4 slots against both B3's `RUNTIME_ENGINE` profile and actual `tuHoaMap.json`. At this baseline **40/40 slots match**. This is a software-table comparison, not independent classical evidence or adoption of any school. The external generated school variants require separate source attribution and are not merged into a consensus.

## Pinned v4 chart metadata sample

The upstream [v4.0-13d release](https://github.com/Renhuai123/ziwei-doushu/releases/tag/v4.0-13d) identifies `year-1960.jsonl.zst` (1,919,875 bytes, SHA-256 `a3d98a20e63dd170a3b0c5d2ef3b3c59af2fbcf80e14c78d7f254c718801e332`). Its manifest states engine commit `c25dd495` in the site repository, not the source checkout above; this abbreviated, third-party provenance is not independently verified. The tool requires Node with zstd decompression, checks the full compressed-asset hash and reads only the first 24 records, the first day across 12 double-hour indices and both genders:

Dataset attribution: 紫微斗数开源解读数据集 v4.0, credited author 王多鱼AI, [source repository](https://github.com/Renhuai123/ziwei-doushu), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), subject to the lecture-quotation exclusion above. The sample comparison changes and interprets only selected metadata; it does not reproduce interpretation text.

```sh
node scripts/research/compare-external-chart-sample.mjs <year-1960.jsonl.zst>
node --test scripts/research/compare-external-chart-sample.test.mjs
```

The upstream README describes `ms` as the first Mệnh major star, or null. All **24/24 first-star values match** the B3 engine for 1960-01-01 under the stated hour and gender mapping. This narrow deterministic sample does not verify every star, palace, calendar convention, brightness, formation or Tứ Hóa output. The asset is secondary computational evidence, not proof of a classical passage. Neither generated interpretation text nor lecture material is emitted or committed. A first-year 1950 sample cannot be cast by B3's supported calendar range (1960–2199); it is not counted as a discrepancy.

The v3 split archives are roughly 5.9 GB compressed in total and were not downloaded. No exhaustive dataset audit or licensing clearance is claimed. Further work requires separately licensed, attributed source passages and explicit school-specific scope, followed by the existing source, domain and editorial gates.
