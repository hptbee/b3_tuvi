# Vietnamese source verification and selection (Claude track)

Status: **proposed research evidence only.** No canonical record, registry, disposition, claim, formula, runtime or approval was changed. Baseline `origin/main` `f587914478388950638c21e6bb1b20e2161d7244` (PRs #77–#79). Verified state: 171 records, 151/168 contextual cells, 17 locator-only.

## Question

Which Vietnamese Tử Vi sources should B3 use, for what, and with what limits, judged against the Ming print W1 and B3's digital Quanshu W2?

## What was actually read

- **V1:** Vũ Tài Lục, *Tử Vi Đẩu Số Toàn Thư*, translation with commentary. PDF, 170 pp., hashed.
- **V2:** the Đan Long / NXB Thời Đại book with the same title, via Google Books TOC and six snippets.
- **T1:** Thái Thứ Lang, *Tử Vi Đẩu Số Tân Biên*. The B3-registered 1956 re-typeset edition, hash-matched.
- **H1:** Nguyễn Phát Lộc, *Tử Vi Hàm Số*, a partial web text.
- **W1 and W2:** re-checked. W1 had a blind AI re-read.
- **Leads only:** Thiên Lương's *Tử Vi Nghiệm Lý* and *Nghiệm Lý Toàn Thư*, and *Tử Vi Tổng Hợp*.

Details: [ACTUALLY_READ_SOURCES.md](ACTUALLY_READ_SOURCES.md).

## Main findings

1. **V2 contains V1's text.** In six sampled passages V2 matches V1 verbatim, including V1's "(?)" query marks and typos. "Lâm Canh Phàm" is unverified. V2's extra length is unexplained.
2. **V1 translates a later, 竹林-family Taiwan text.** This comes from the translator's own preface, and the publisher (Ngân Hà Thư Xã) is on the title page.
   - It supports W1 only on 天梁 in C01, and weakly on Nhâm–Ất without Bính.
   - It follows the W2-type text on C02 polarity and on X1 紫微…天機同.
   - It mislabels the Phủ/Phu Thê entry as "Thái Dương", omits several clauses, and renders 天相 as "Thiên Đồng" once.
   - It is never independent support for a Chinese reading.
3. **T1 is a genuinely authored system.** It shares Quanshu cohost items in places (e.g. Tật Cơ) and mirrors reciprocal items across stars.
   - It omits the Tham + Hỏa/Linh fire caution in C05.
   - Its Tướng+Liêm Phu Thê clause diverges from the 天相 entry's conditional 入廟免刑.
   - It adds numeric ages.
4. **Hàm Số V2179: the likely source is identified; the print question stays open.**
   - Its item matches T1's "Lương đồng cung: bệnh ở hạ bộ" under Thiên Cơ, which descends from Quanshu 天梁同下部疾.
   - H1's "Cự Lương" cannot be a co-location. It is either a Cơ→Cự slip (H1 has two more impossible items in the same section) or contamination from T1's Cự Môn "Bệnh ở hạ bộ".
   - Whether the slip is in the printed book or only in the web extract is unknown.
5. **Structural checks** (B3 engine, 74,064 charts):
   - 太陽 is never in 天同's palace or 三方四正, so W2's C01 太陽 has no possible relation to 天同.
   - 天機 is never in 紫微's, so W2/V1's X1 天機同 is impossible.
   - Tử+Đồng never co-locate, so V1's X2 is impossible.
   - The matching W1 readings (太陰同, 天梁同, 天府同) are possible.
6. **Blind second pass** on twelve disputed W1 glyphs agrees on every decisive glyph. 使/便 and 太/大 remain unresolved.
7. **Corrections to the earlier Claude packet:**
   - W1 is the same physical copy that Batch 6 already used via archive.org.
   - C02's 為良不見 was already recorded from it.
   - The 若在亥地 prose verb, given there as 使, is 使/便 (unresolved; the blind pass prefers 便).

## Selection

Summarised from [SOURCE_SELECTION.md](SOURCE_SELECTION.md):
- **W1** is PREFERRED for provenance and identity as the parallel wording reference, and PROVISIONAL for individual readings until a human re-read. W2 stays the binding edition for claims.
- **V1** is the PROVISIONAL translation.
- **T1** is the PROVISIONAL authored reference, as its own profile only.
- **V2 and H1** are deferred.
- **Thiên Lương:** not read (NO_QUALIFIED_SELECTION).
- **Formations and temporal methods:** NO_QUALIFIED_SELECTION.

## Files

- [ACTUALLY_READ_SOURCES.md](ACTUALLY_READ_SOURCES.md) — bibliography, sources read, edition and dependency matrix, leads
- [CHINESE_VIETNAMESE_COLLATION.md](CHINESE_VIETNAMESE_COLLATION.md) — C01–C06, S1–S2 and X1–X2 side by side, plus structural checks
- [CONFIGURATION_DECISIONS.md](CONFIGURATION_DECISIONS.md) — per-case preferred and alternate wording, plus unresolved conditions
- [SEMANTIC_FIDELITY_AUDIT.md](SEMANTIC_FIDELITY_AUDIT.md) — criteria A–L and the five evaluation classes
- [SOURCE_SELECTION.md](SOURCE_SELECTION.md) — role-level decisions
- [CLAIM_IMPACT_REPORT.md](CLAIM_IMPACT_REPORT.md) — read-only impact on claims and records
- [EVIDENCE_MANIFEST.json](EVIDENCE_MANIFEST.json), [structural-colocation.mjs](structural-colocation.mjs) — reproducibility
- [HANDOFF_TO_CODEX.md](HANDOFF_TO_CODEX.md) — corrections, proposals, verification steps
- [VALIDATION.md](VALIDATION.md) — blind re-read results, review, checks

## Final evidence gain

**MATERIAL_TEXTUAL_OR_SEMANTIC_FINDING.**
- *What is new:* the V1/V2 dependency; V1's base and its specific fidelity pattern; the T1→H1 chain identifying the likely V2179 source; T1's omission of the Tham + Hỏa/Linh exception and its Tướng+Liêm divergence; structural impossibility of several W2/V1 same-palace readings; a blind second AI pass confirming twelve disputed W1 glyphs (not a human check).
- *Why not the higher labels:* no Vietnamese source qualifies as a VERIFIED translation comparison. V1's year is unverified, and its Chinese base is not reproduced. No independently authored commentary on the six disputes was read either: T1 is authored but does not address C02, C06 or the Chinese wording.
