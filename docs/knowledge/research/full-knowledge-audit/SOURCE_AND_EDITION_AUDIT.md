# Source and edition audit

The registry is `docs/knowledge/sources.json`: 14 sources and 5 editions. Nothing in it changes here. Proposals that would alter runtime-visible registry data are review-only (see [CODEX_ENGINEERING_HANDOFF.md](CODEX_ENGINEERING_HANDOFF.md) H-01).

## 1. Witness roles (standardized)

| ID | Witness | Registry | Identity evidence | Independence | Allowed use |
| --- | --- | --- | --- | --- | --- |
| W2 | iztro juan 2 transcription | `ziwei-quanshu-iztro-transcription` / `iztro-juan2-2f00e2ab0c80` | pinned Git object; `derived-juan2.txt` in B3 | Chinese witness (a transcription) | **binding edition** for 13 approved claims and for juan-2 records |
| W1 | Ming print, 內閣文庫 子060-0001 (NAJ IIIF; the same copy as Batch 6 archive.org `20260506_20260506_1217`) | **not registered** | institutional custody; hashed regions | independent of W2's transcription chain | parallel wording; absence checks; **AI readings only** |
| T1 | Tân Biên (Thái Thứ Lang) | `thai-thu-lang-tan-bien` / `tan-bien-retypeset-277-cover-1956` | **local PDF sha256 `941b1045…` = registry `contentSha256`** (re-confirmed in this audit) | separate authored profile; **not** a Quanshu witness | its own profile's records and supplements; binding for 1 claim |
| V1 | Vũ Tài Lục, "dịch và bình chú" (Ngân Hà Thư Xã title page) | source `vu-tai-luc-toan-thu`, **no edition** | sha256 `38ca2325…`, 170 pages, VNI text (PR #81 manifest) | **downstream** of the Quanshu (竹林 lineage); not an independent Chinese witness | dependent corroboration; Vietnamese phú lists; PROVISIONAL |
| V2 | Đan Long translation (NXB Thời Đại) | not registered | Google Books preview only | contains V1's text in 6 sampled passages | none beyond V1 |
| H1 | Hàm Số web excerpt | `nguyen-phat-loc-ham-so`, no edition | self-described "bản trích lọc"; no pagination | relays T1 (credits Thái Thứ Lang) | locator hints only |

Rules carried from PR #81 and kept:
- a translation is never an independent Chinese witness;
- T1 statements are never merged into Quanshu-profile records;
- W2 text is never emended from W1 or H1.

## 2. Edition findings in this audit

| # | Finding | Evidence | Effect |
| --- | --- | --- | --- |
| E1 | The full T1 edition is readable locally and hash-identical to the registry edition | sha256 match: `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458` | 39 formation searches were re-run against the full text. 24 existing T1 locators were resolved to PDF pages (text layer). |
| E2 | W1 confirms the absence of three own entries | 冊2 frames 11 (財帛), 13 (疾厄), 22–23 (田宅), AI read | No own entry in W2 or the W1 print (AI read; the 財帛 and 疾厄 section starts on frames 10 and 12 were not read). Human confirmation is required. Other Quanshu chapters and editions were not checked. |
| E3 | W1 財帛 order differs from W2 | frame 11: 天梁 before 天相; 發財不少 vs W2 不多 | New variant (FKA-MAJ-006); human read required |
| E4 | V1 contains a whole "Cách Cục" list (p.141–143) parallel to T1 §19 (p.229–233) | the same eight bần tiện items appear in both, in a different order (the T1 item 19.3.4 "Tàng Hung" corresponds to V1 "tàng huy") | Two Vietnamese formation catalogues can be compared item by item. Disagreements are in FORMATION_AUDIT §3. |
| E5 | V1 is internally inconsistent on a Liêm Trinh phú branch | V1 p.29 heading "Thân Dần", but its own gloss says "Thân … Mùi"; T1 p.61 "Thân, Mùi" | The V1 gloss agrees with T1; only the V1 heading supports the runtime's Dần (combo_20). A Chinese witness is needed. |
| E6 | T1 p.88 has a structurally impossible placement | "Cự, Cơ đồng cung" glossed at Dần (twice) | Recorded only; compare with T1 2012 / 2017 editions (registered but not read here) |
| E7 | Quanshu juan 1 is absent from B3 | only juan 2 is transcribed | Most Chinese formation definitions are unreachable. This is the main blocker for "NO_DIRECT_PASSAGE" formations. |

## 3. Registry gaps (no change made)

| Gap | Why no change here | Route |
| --- | --- | --- |
| W1 edition record | `sources.json` is runtime-visible and frozen. A new edition needs separate authorization (task rule). | CODEX_ENGINEERING_HANDOFF H-01 (restates PR #81 proposal B1) |
| V1 edition record and publication year | Same. The year also needs an independent copy with a colophon. | H-01; human task HQ-06 |
| T1 2012 / 2017 editions: registered, not read | Access | NEXT_RESEARCH_PRIORITIES R6 |
| Tổng Hợp, Nghiệm Lý, Wang Tingzhi (title `null`), Kabala and others: no readable text | Access; Nghiệm Lý has `unverified_attribution` | HUMAN_EXPERT_REVIEW_QUEUE HQ-07 |

## 4. What source completeness can and cannot be claimed

This audit **cannot** claim complete source coverage, for these reasons:
- Quanshu juan 1 and 3 are not in the corpus;
- W1 is read only by AI;
- V1's edition year is unknown;
- the H1, Tổng Hợp and Nghiệm Lý prints are unavailable.

Coverage figures in this packet are counts of located, documented passages in the witnesses listed in §1. They are not a statement that the tradition is fully represented.
