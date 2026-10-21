# Source Review evidence packages (14 withheld claims)

**AI preparation, not human review.** These packages are evidence inventories prepared so that a future c7 panel and a future independent c9 designer can start from located, hashed material. Nothing here is a Source Review score, a panel decision, a c9 case, a reachability confirmation, human or expert verification, a rights or legal conclusion, or a release grant. No criterion is given a result and nothing is recorded as satisfied. The status words below describe whether an evidence file exists or a human decision is still needed; they are not outcomes of any criterion. All 14 claims stay `releasePermission: withheld`, and `RECORD_GRANTS` is untouched.

Status: AI preparation on branch `claude/source-review-packages` from `main` `681fcdb`, 2026-10-21. Built on [Source Review evidence preparation](../SOURCE_REVIEW_PREP.md), the [claim quality audit](../CLAIM_QUALITY_AUDIT.md) (§5 checklist) and [interpretation readiness](../INTERPRETATION_READINESS.md). Protected text is described by locator, sha256 and length only; Han runs written here are at most 4 characters; no T1, V1 or H1 text appears. Hashes are of the LF-normalised file text; length is in Unicode characters, with bytes also given.

## How to use

- **Panel chair or LEAD (c7).** Open the claim file. Section 2 (c1 to c8, c10) lists the files to distribute, the candidate operand list for TPL-C7 §4 and the open items the panel must bound. The c7 subsection contains pre-filled TPL-C7 scope fields marked DRAFT: confirm or replace them. They are not a record. Distribution to panel members still needs a TPL-DIST record assembled at an explicit commit (see [SOURCE_REVIEW_PREP.md](../SOURCE_REVIEW_PREP.md) §2).
- **Independent c9 designer.** Receives only the c2 locators and hashes and the "Designer-safe material" bullets of the c9 subsection, after the panel has accepted the operands. These files contain no cases. A designer must not receive the researcher packets' example proposals, the model-derived fixtures, the cohort counts or the audit notes (IND-05). Everything outside the designer-safe bullets is for LEAD and the panel.
- **Owner.** The shared blockers (no owner scope decision admitting interpretation claims; HW3-C-08, HRP-01, PANEL-APPOINT undecided; no rights record) apply to every claim and are not resolved by these files.

## Status vocabulary

| Word | Meaning |
| --- | --- |
| EVIDENCE_AVAILABLE | A file or record exists that can be put before the human. It says nothing about whether the human would accept it. |
| EVIDENCE_PARTIAL | Some evidence exists; the file names what is missing. |
| EVIDENCE_MISSING | No evidence exists. |
| HUMAN_DECISION_REQUIRED | Only a qualified human or the owner can supply the item; evidence is context only. |

Per-claim status codes are an AI assignment from the cited files and are themselves open to correction by the panel. c5 statuses were re-checked against the parallel semantic audits (`claude/claim-semantics-01-07`, `claude/claim-semantics-08-14`): only #3 is counted available, because no further clause was found in its span; that absence is an AI reading the panel must confirm. Tail counts for #10, #12, #13 and #14 are the exact host-palace-reading counts from those audits (assumption stated in each file), not the earlier upper-bound proxy.

## Packages and counts

| # | Claim | AVAILABLE | PARTIAL | MISSING | HUMAN_DECISION |
| --- | --- | --- | --- | --- | --- |
| #1 | [`interp-tu-phu-dong-cung-giap-menh`](CLAIM_01_tu-phu-giap-menh.md) | 0 | 6 | 1 | 3 |
| #2 | [`interp-quanshu-tai-bach-tu-vi-four-adverse-host`](CLAIM_02_tai-bach-tu-vi.md) | 3 | 3 | 1 | 3 |
| #3 | [`interp-quanshu-phuc-duc-dong-luong-host`](CLAIM_03_phuc-duc-dong-luong.md) | 5 | 2 | 1 | 2 |
| #4 | [`interp-quanshu-quan-loc-co-cu-dau-host`](CLAIM_04_quan-loc-co-cu-dau.md) | 4 | 2 | 1 | 3 |
| #5 | [`interp-quanshu-phuc-co-cu-host`](CLAIM_05_phuc-duc-co-cu.md) | 4 | 2 | 1 | 3 |
| #6 | [`interp-quanshu-tai-tuvi-pha-quan-host`](CLAIM_06_tai-bach-tu-vi-pha-quan.md) | 4 | 2 | 1 | 3 |
| #7 | [`interp-quanshu-quan-co-cu-mao-host`](CLAIM_07_quan-loc-co-cu-mao.md) | 4 | 2 | 1 | 3 |
| #8 | [`interp-quanshu-thien-di-thien-luong-host`](CLAIM_08_thien-di-thien-luong.md) | 4 | 2 | 1 | 3 |
| #9 | [`interp-quanshu-no-boc-thien-luong-host`](CLAIM_09_no-boc-thien-luong.md) | 4 | 2 | 1 | 3 |
| #10 | [`interp-quanshu-thien-di-cu-mon-host`](CLAIM_10_thien-di-cu-mon.md) | 4 | 2 | 1 | 3 |
| #11 | [`interp-quanshu-dien-trach-thien-co-host`](CLAIM_11_dien-trach-thien-co.md) | 4 | 2 | 1 | 3 |
| #12 | [`interp-quanshu-huynh-de-tu-vi-host`](CLAIM_12_huynh-de-tu-vi.md) | 4 | 2 | 1 | 3 |
| #13 | [`interp-quanshu-phu-the-thien-luong-host`](CLAIM_13_phu-the-thien-luong.md) | 4 | 2 | 1 | 3 |
| #14 | [`interp-quanshu-phu-the-thien-tuong-host`](CLAIM_14_phu-the-thien-tuong.md) | 4 | 2 | 1 | 3 |
| Total | 14 claims, 140 items | 52 | 33 | 14 | 41 |

## Shared facts and limits

- None of the 14 claims is among the 19 Source Review candidates; scope admission needs an owner decision that does not exist.
- Rights state is reported as recorded: T1 rights holder UNKNOWN; for the iztro page the licence-notice and footer conflict is unresolved. UNKNOWN stays UNKNOWN. No legal conclusion is drawn.
- Cohort figures (1152-chart grid) are engineering context for the panel, not prevalence.
- Line numbers cite the repository at `681fcdb`. Lines in the quality documents were located by pattern at build time and will drift if those documents are edited.
