# Handoff to Codex — verify independently, apply nothing automatically

Use the [Batch 33 integration checklist](../knowledge-first-batch-33/CLAUDE_INTEGRATION_CHECKLIST.md) classifications. The proposed classification for each item is shown; Codex decides.

## A. Corrections to the earlier Claude packet (verify first)

| Item | Correction | Proposed class |
| --- | --- | --- |
| "W1 is new to B3" | **Incorrect.** Batch 6 already collated the same physical copy through an archive.org re-upload (`quanshu-naikaku-ia-20260506-1217`, cover 子60–1 / 15856, same credits). W1's gain is the **official custody chain** (National Archives IIIF) plus collation of passages Batch 6 did not transcribe. | ACCEPT_AS_NEW_RESEARCH_EVIDENCE (provenance), DEPENDENT_WITNESS_ONLY (same copy) |
| "C02 為良不見 is new" | **Incorrect.** Already recorded from Batch 6 S147. W1 is a re-read of the same leaf through the official route. | DEPENDENT_WITNESS_ONLY |
| "更使羊陀鈴忌" (earlier DONG_BRANCH_VARIANT) | The glyph is **使/便, unresolved**: the blind re-read prefers 便. Both exclude 遇. | — |
| "First identified printed witness" | It is the first witness with *verified institutional custody*. Batch 6 had already identified the title leaf and credits. | — |

## B. Proposed research additions (none applied)

| # | Target (existing) | Proposal | Evidence to re-verify | Proposed class |
| --- | --- | --- | --- | --- |
| B1 | `sources.json` | Add edition record(s): W1 (官方 IIIF, 內閣文庫 子060-0001, linking Batch 6's provisional witness as the same copy); V1 Vũ Tài Lục PDF (hash; "dịch và bình chú"; publisher Ngân Hà Thư Xã on the title page; stated base a 竹林 Taiwan printing; year unverified). Note that V2 Đan Long contains V1's text in the sampled passages. | Manifest hashes; V1 p.1–2; V2 snippets | ACCEPT_AS_NEW_RESEARCH_EVIDENCE |
| B2 | B19D20 / KRB19-QL-DONG | Add an observation: W1 wording; blind re-read agreement on 天梁 and 吏 ([VALIDATION.md](VALIDATION.md)); V1 supports **only** 天梁 (its Thái Âm hãm clause matches the 太陰同陷宮 clause both witnesses share); structurally, 太陽 is never in 天同's palace or 三方四正. T1's Tý/Ngọ split is mirrored under Thái Âm and is **not** specific evidence. Keep the disposition **unresolved** (加, the second 太陰同, 陷宮 scope). | R13–R15, R18; V1 p.79; T1 p.159; script | ACCEPT_AS_PARTIAL_COMPARISON |
| B3 | KRB4-QL-CO / KRB5 / KRB6-QL-CO-SCAN | Add V1 p.78 as a **downstream** Vietnamese witness of the W2-type positive polarity. It is not independent support. | V1 p.78 | DEPENDENT_WITNESS_ONLY |
| B4 | KRB19-PT-PHU | Add the W1 variant 紫微同諧老. V1 p.82 has the entry mislabelled "Thái Dương" and renders only "gặp Dương Đà, Linh Hỏa phải lấy muộn mới tốt" (compatible with either witness). T1 p.210 mirrors its Tử entry and cannot choose. | R09–R10; V1 p.82; T1 p.208, 210 | ACCEPT_AS_PARTIAL_COMPARISON |
| B5 | B19D19 / KRB19-M-DONG | Add: W1 has both 亥 and 酉. V1 p.28 omits the 六庚/終身不守 condition, gives Nhâm, Ất (weak evidence), and lists Dậu among Đồng's hãm branches in its brightness list. T1 p.62 is an authored Tỵ/Hợi + Đinh, Canh rule. Cite the W2 Q&A from the iztro `ancientBook-qa.html` (Batch 10 excerpt), not Wikisource 卷二. | 冊1 f.19–20, 96; V1 p.28; T1 p.62 | ACCEPT_AS_PARTIAL_COMPARISON |
| B6 | KRB14-DT-THAM | Note: V1 keeps the fire caution; **T1 omits it** | V1 p.89; T1 p.151, 153 | ACCEPT_AS_NEW_RESEARCH_EVIDENCE |
| B7 | Hàm Số V2179 dispositions (Batch 10–14 lineage) | Add: the likely source is T1 p.183 "Lương đồng cung: bệnh ở hạ bộ" under Thiên Cơ (H1 credits Thái Thứ Lang, as Batch 5 noted), which descends from Quanshu 天梁同下部疾. H1's "Cự Lương" is impossible as a co-location. There are two explanations: a Cơ→Cự slip (H1 has two more impossible items in the same section) or contamination from T1 p.184 Cự Môn "Bệnh ở hạ bộ". **The printed-Hàm-Số question stays open**: the web text is a "bản trích lọc". Keep the H1 wording unemended. | H1 locators; T1 p.183–184, p.150; V1 p.90; script | ACCEPT_AS_PARTIAL_COMPARISON (explains the likely source; does not resolve the print question) |
| B8 | Approved claims (4) | Attach review-only variant notes; **no change** to approval, binding or release | [CLAIM_IMPACT_REPORT.md](CLAIM_IMPACT_REPORT.md) | REQUIRES_MORE_EVIDENCE (human glyph re-read) before any use |
| B9 | KRB8-PD-ZIWEI | Note: W2/V1 天機同享福終身 is structurally impossible as 同宮; W1 has 天府同 | R28; script | ACCEPT_AS_PARTIAL_COMPARISON |
| B10 | Source roles | Record [SOURCE_SELECTION.md](SOURCE_SELECTION.md) as a recommendation: W1 is the parallel wording reference (W2 stays the binding edition); V1 is a PROVISIONAL translation, not independent; T1 is a separate authored profile; defer V2, H1 and Thiên Lương | — | REQUIRES_MORE_EVIDENCE for any PREFERRED promotion beyond W1 wording |

## C. Independent verification steps

1. Re-read the W1 regions R02–R10, R13–R21, R27, R28, R32 and R33 **by a human** reader of classical Chinese. In particular: 使/便 (R07), 太/大 (R13), 繈/襁 (R32). Two AI passes (the earlier packet and a blind subagent pass) are not a human expert check.
2. Obtain V1 from an independent copy (another scan or physical book) and confirm p.78–90 wording. Record the edition year from a colophon (the publisher, Ngân Hà Thư Xã, is on the title page).
3. Re-run `node docs/knowledge/research/vietnamese-source-verification/structural-colocation.mjs` and confirm the NEVER results with the B3 engine at that commit.
4. Confirm the T1 hash against registry edition `tan-bien-retypeset-277-cover-1956` and re-read p.62, 150–160, 183, 210–213.
5. For H1, find a paginated print of Hàm Số. The web text has no edition statement.

## D. Do not

Do not emend W2 or H1 text. Do not count V1/V2 as independent Chinese evidence. Do not merge T1 statements into Quanshu-profile records. Do not alter the 14 claims. Do not start Source Review or engineering.
