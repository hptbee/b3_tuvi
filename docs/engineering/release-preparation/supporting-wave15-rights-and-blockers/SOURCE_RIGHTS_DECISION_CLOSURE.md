# Wave 15 Workstream A — Source & Rights Decision Closure (`GATE-RIGHTS-IZTRO-01`, `GATE-RIGHTS-WIKISOURCE-02`, `GATE-PLATE-NAJ-03`)

> **Governance Lock (`DRAFT — NOT YET AUTHORIZED BY OWNER`):**
> - Machine-verified backing artifact: [`source-rights-decision-closure.v1.json`](source-rights-decision-closure.v1.json) (`packageSha256 = 3c49bb062789d67cd80f90ce8a46053a6f3f725a04ea4e42b37097cea052980a`).
> - Builds directly on merged Wave 14 PR `#917` ([`source-rights-authentication-closure.v1.json`](../supporting-wave14-rights-and-tier1-closure/source-rights-authentication-closure.v1.json)) and PR `#918` ([`supporting-241-cell-release-readiness-queue.v1.json`](../supporting-wave14-remediation-and-queue/supporting-241-cell-release-readiness-queue.v1.json)) on baseline `9c8bb9b14b79d2c9b988870e53ffe298eb4a8def`.
> - **Five-Way Status Separation:** (1) Reproducible Transcription (`54` distinct repo files hashed), (2) Verified Textual Evidence (cross-collated across editions), (3) Historical Source Authentication (**`UNRESOLVED`**, `0` physical exemplars human-authenticated), (4) License / Rights Clearance (**`UNRESOLVED`**, `0` legal clearances claimed), (5) Editorial Approval (**`0`** claimed).

---

## 1. Verified Post-PR-#924 Baseline & 8-Edition Provenance Matrix

- **`v3-release.v1.json`** (`ffb83a08...`): `248` registered (`237` released = `203` major [`155` cells] + `34` supporting [`33` cells]; `11` withheld). Exact attribution breakdown across `237` released units: **`226`** `Toàn Thư J2` lineage (`202` major + `24` supporting) + **`1`** `Toàn Thư + NAJ W1 AI check` (`thien_dong:menh`) + **`10`** `T1 Tân Biên` (`9` supporting cells).
- **`ai-release-ledger.json`** (`ccc9b58f...`): `248/248` entries carry `sourceAuthentication: "UNRESOLVED"` and `rights: "UNRESOLVED"`.
- **`208` Unreleased Supporting Cells by Rights Posture:** `131` `IZ_J2_PRECEDENT_222_UNITS` + `30` `WS_CONTRIB_GATE_02` (`4` Batch K1 + `26` downstream) + `37` NAJ W1 plate-gated (`36` `NAJ_W1_PLATE_GATE_03` + `1` `MIXED_EDITION_VARIANT` `thien_hy:phu_the` citing `NAJ_W1`) + `10` other `MIXED_EDITION_VARIANT` = `208` (`+ 33` released = `241/948`).
- **Edition Disambiguation (`8` top-level lineages, `9` sub-lineages):**
  - `NAJ W1 子060-0001` (`14` committed `w1_*.txt` files; CC0 metadata + free NAJ secondary use with credit `「国立公文書館所蔵」`; never cite IA re-upload `IA-20260506_20260506_1217`).
  - `WS1 rev=7913704` (`ws1-7913704.txt` + `11` committed QA/excerpt files), `WS2 rev=1963110` (`ws2-1963110.txt` + Wave 13 excerpts), `WS3 rev=2268626` (no verbatim excerpt; `R1C` polarity-split + `DC-IZ3-WS3`).
  - `iztro derived-juan2/3` (`b824c61e...` across 5 byte-identical copies & `bc1a8d8f...`).
  - **`T1 Tân Biên`** = **Vân Đằng Thái Thứ Lang** (*Tử Vi Đẩu Số Tân Biên*, `10` released V3 units across `9` cells, external PDF `941b1045...` not committed) vs **`V1 Vũ Tài Lục`** (*Tử Vi Đẩu Số Toàn Thư* VN translation, external PDF `38ca2325...`, `0` V3/supporting cells).
  - `W2` / `DZ1485` (1607 *萬曆續道藏*, `0` B3 cells; explicitly excluded by `OD-SUP-PAIR-01` & `MDC-SUPGRP/1`).

---

## 2. Decision-Ready Gate Closure Packages (`DRAFT — NOT YET AUTHORIZED BY OWNER`)

### 2.1 `GATE-RIGHTS-IZTRO-01` (`IZ-TRANSCRIPTION` -> `131` Unreleased J2 Cells + `226` Released Precedent)
- **Copy-Paste Owner Decision Template (`OD-RIGHTS-IZTRO-01`):** Covers `IZTRO-OPT-A` (document 226-unit J2 precedent with dual MIT + conflict disclosure), `B1` (upstream `SylarLong/iztro` inquiry), `B2-WS2` / `B2-NAJ` (long-term migration tradeoffs), and `C` (forward-only locator+hash).
- **Upstream Inquiry & Attribution Drafts:** 6-item checklist + ready draft GitHub Issue for `SylarLong/iztro@2f00e2ab0c80` (`LICENSE` `e6c7b6e3...` MIT vs `ancientBook-2.html` `438d8a20...` `"© 2025 iztro.com All rights reserved."`) and draft `IZTRO_ATTRIBUTION_ADDENDUM.md` block.

### 2.2 `GATE-RIGHTS-WIKISOURCE-02` (`WS-CONTRIB` -> `30` Cells: `4` Batch K1 + `26` Downstream)
- **`docs/knowledge/sources.json` Line 21 Amendment Spec (`15749672...`):** Exact inert JSON patch reconciling line 21 (`"Không chép nguyên văn."` on `ziwei-quanshu-tradition`) to distinguish bounded pinned Wikisource excerpts from public Vietnamese paraphrases, while preserving strict `"Không chép nguyên văn."` on modern Vietnamese works (`T1/V1/H1`).
- **Segregated CC BY-SA 3.0/4.0 + GFDL Attribution Block:** Ready-to-copy block with exact MediaWiki revision URLs, history links, SHA-1 pins (`7913704`, `1963110`, `2268626`), and 5 legal review questions (`WS-LEG-01..05`) on share-alike scope vs original Vietnamese prose.
- **Verified `30`-Cell WS Cohort Checklist:** Every file LF SHA-256 and line-span SHA-256 checked on disk across `4` Batch K1 + `26` downstream WS cells (plus cross-reference of `10` other `MIXED_EDITION_VARIANT` cells).

### 2.3 `GATE-PLATE-NAJ-03` (`NAJ 子060-0001` -> `37` Plate-Gated Cells / `38` Units / `22` Unique Loci)
- **Human Paleographer Verification Worksheet:** Covers all `22` unique NAJ `子060-0001` loci (`2` Stage 4 Tier-1D loci `HW-02` `v2_f0025.jpg` `63a473e8...` & `HW-06` `v2_f0006.jpg` `470fa0eb...` in `w1_juan4_restorations_wave13.txt` + `20` P4 loci across `Q3[10]/Q4[3]/R1B[8]/R1C[8]/R2A[6]`), all verified against disk with `expertVerified: false`.
- **Frozen `source-identity.json` Addendum Spec:** Additive inert spec (`source-identity.naj-terms-addendum.v1.json`) addressing line 30 (`imageReuseTermsChecked: false`) via pinned `EV-NAJ-SECONDARY-USE` (`ad98ef4a...`) and `EV-NAJ-ITEM-1078787` (`79445143...`) without mutating frozen `f5e64b48...`.

---

## 3. Historical Source Authentication Prerequisites (`AUTH-PREREQ-01..05`)

Five mandatory specialist gates required before any witness could ever transition from `sourceAuthentication: "UNRESOLVED"` to `AUTHENTICATED`:
1. **`AUTH-PREREQ-01`:** Physical exemplar shelfmark & anti-double-counting (distinguishing independent archival copies from digital re-uploads).
2. **`AUTH-PREREQ-02`:** Print-block / colophon bibliographic dating.
3. **`AUTH-PREREQ-03`:** Mandatory Luo Hongxian (`1550`) pseudepigraphy disclosure per [`luo-attribution-scholarship-v1/source.json`](../luo-attribution-scholarship-v1/source.json) (Chen Chao-Yin 2021 `7502.pdf` `17d0089c...`).
4. **`AUTH-PREREQ-04`:** Multi-witness archival collation recording textual variants/lacunae.
5. **`AUTH-PREREQ-05`:** Signed human paleographer / bibliographic specialist attestation (never AI-synthesized).
