# Decision packets for the 7 disputed claims (#1, #2, #7, #9, #12, #13, #14)

**AI-prepared. This folder contains no decision, no approval and no scoring. Nothing is MET.** It is not an owner decision, a c7 panel outcome, a Source Review score, a c9 case set, human or expert verification, a rights conclusion or a release. Every "AI recommendation" is labelled and is an input, not a ruling. All seven claims stay `releasePermission: withheld`; no claim, predicate, wording, binding, `RECORD_GRANTS`, runtime file or test was changed.

Status: AI preparation by Worker E (runtime model id `claude-sonnet-5-5`), branch `claude/decision-packets` from `main` `1e82fb9`, 2026-10-21. Protected text is described, never quoted. Han runs are at most 4 characters. No T1, V1 or H1 text appears. Every number is copied from the adjudication JSON or the cited documents; none was recomputed here.

## What is here

| File | Use |
| --- | --- |
| [OWNER_DECISION_REGISTER.md](OWNER_DECISION_REGISTER.md) | One table of every open owner decision (26 decisions): 14 claim decisions, 3 brightness decisions (Q-BR-02 to 04; Q-BR-05 is D-13), 9 cross-cutting. Start here. |
| [PACKET_01.md](PACKET_01.md) | Claim #1 `interp-tu-phu-dong-cung-giap-menh` (Tân Biên) |
| [PACKET_02.md](PACKET_02.md) | Claim #2 `interp-quanshu-tai-bach-tu-vi-four-adverse-host` |
| [PACKET_07.md](PACKET_07.md) | Claim #7 `interp-quanshu-quan-co-cu-mao-host` (decide together with #4) |
| [PACKET_09.md](PACKET_09.md) | Claim #9 `interp-quanshu-no-boc-thien-luong-host` |
| [PACKET_12.md](PACKET_12.md) | Claim #12 `interp-quanshu-huynh-de-tu-vi-host` |
| [PACKET_13.md](PACKET_13.md) | Claim #13 `interp-quanshu-phu-the-thien-luong-host` |
| [PACKET_14.md](PACKET_14.md) | Claim #14 `interp-quanshu-phu-the-thien-tuong-host` |

## How to use

1. **Owner.** Read the register once, then the packet of the claim you are deciding. Each packet states the exact questions (section 3), the options with the predicate change and the cohort delta (section 4), and four checkable chart cases for the current and the recommended reading (section 5). You can check a case by casting the chart and looking at the stated palace, stars and adverse stars. Record your answer through the owner-decision template ([owner-decision.md](../../../knowledge/research/human-review-preparation-v1/human-review-protocol/templates/owner-decision.md)); this folder is not that record.
2. **Cross-cutting rules first.** X-01 to X-05 in the register answer several claims at once. Deciding them first shortens every packet.
3. **c7 panel chair.** Section 7 of each packet lists what the panel must record after the owner decides (operands, `scopedOut`, c10 bounding). It does not replace the package `CLAIM_nn` file, which holds the full TPL-C7 draft fields.
4. **Classical reader.** Questions marked "reader" (D-13, and the Han-reading parts of D-01, D-04) need a person who reads classical Chinese. Evidence is located by hash and line, not quoted.
5. **c9 designer.** **Do not give any packet, case, count or recommendation in this folder to a c9 designer (IND-05).** The cases here are AI-derived engineering witnesses from the same engine. A designer receives only the c2 locators and the "designer-safe" bullets of the Source Review package, after the panel has accepted the operands.

## Conventions

- **Cohort.** The fixed engineering grid of 1152 charts `{year, month, day 15, hour 0/6/12/18, gender}` (`solar-1984-1995-monthly15-hours0-6-12-18-sex-v1`). It is not a population, so counts are not prevalence. "Fires" means eligible for internal evaluation. #1 also shows a labelled outside-cohort scan (120 charts), used for counts and examples only.
- **Case tuples.** `YYYY-MM-DD hH gG`: solar date, hour 0-23, gender 1 male or -1 female. The adjudication documents write some of them as arrays; they were rewritten in this one form without changing values.
- **Six adverse stars.** Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp. "Four" omits Địa Không and Địa Kiếp. Thiên Không is a separate catalog star.
- **Status words in section 6** are copied unchanged from the Source Review packages and are not criterion results: EVIDENCE_AVAILABLE, EVIDENCE_PARTIAL, EVIDENCE_MISSING, HUMAN_DECISION_REQUIRED.
- **Delivery.** Any adopted predicate change needs a new reviewed claim version, a decision record and new binding pins, never an in-place edit. A sex gate also needs a runtime contract change in its own PR.
- **Links.** Files under `../adjudication/` and `../../BRIGHTNESS_ADJUDICATION.md` exist on the unmerged branches `claude/adjudication-01-02-07`, `claude/adjudication-09-12-13-14` and `claude/brightness-adjudication`; the links point to their future paths and resolve once those branches are merged together with this one.

## Where the full evidence lives

[Adjudication #1, #2, #7](../adjudication/CLAIMS_01_02_07.md) · [Adjudication #9, #12, #13, #14](../adjudication/CLAIMS_09_12_13_14.md) · [Brightness adjudication](../../BRIGHTNESS_ADJUDICATION.md) · [Source Review packages](../source-review-packages/README.md) · [Claim semantics #1-#7](../claim-semantics/CLAIMS_01_07.md), [#8-#14](../claim-semantics/CLAIMS_08_14.md) · [Claim quality audit](../CLAIM_QUALITY_AUDIT.md) · [Human review protocol](../../../knowledge/research/human-review-preparation-v1/human-review-protocol/PROCESS.md)

## Shared rules

The updated adjudication documents apply two AI framing rules, not owner decisions: **R-CO** (an opposite-valence co-host clause overrides the opening; an adverse tail overrides a favourable co-host clause) maps onto register rows X-01 and X-04, and **R-ZONE** (host palace unless a specific convention is cited; wider zones as alternatives) maps onto X-02.
