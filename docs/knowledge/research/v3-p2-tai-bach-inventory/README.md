# Tài Bạch host-pattern inventory and coverage matrix

**Date:** 2026-11-06. **Base:** `main` `5c30b488` (includes `a21bd621`).
**Author:** Claude (claude-opus-5-5), AI research. This is not a human, expert or owner decision, and it is not a release.
- `scope: RESEARCH_ONLY`, `method: NONE`, `releaseAuthority: NONE`. No adoption record, no pin, no allowlist entry.
- No backend file, release artifact, registry pin or frozen packet is changed.
- **0 units are authored, compiled, registered, approved or released by this packet. Public Tài Bạch J2 main-star units: 0.**

**Question.** Which main-star host patterns occur in the Tài Bạch function palace, what does the Quanshu 財帛宮 text say about each, and which of its clauses could be authored under existing gates?

## Source

- `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:633-662` (財帛宮). It is the Quanshu 紫微斗數全書 Juan 2 text as transcribed in the iztro mirror.
- The transcription is **not authenticated** and no rights are cleared.
- "Located" means the verbatim string is found on the cited line; `validate-inventory.mjs` re-checks every one. Located is not verified: `sourceVerified` is `false` for every unit.

## Files

| File | Kind |
| --- | --- |
| [enumerate-host-patterns.mjs](enumerate-host-patterns.mjs) | Engine enumeration (`castLocalChart`); writes `host-patterns.json`, `--check` re-runs and compares |
| [host-patterns.json](host-patterns.json) | Generated: 14 single-star patterns with branches, 24 pairs with branches, 24 VCD configurations; each has a real witness chart |
| [units-triage.json](units-triage.json) | The 75 deduplicated clause units, 4 rejected quotes, pair rulings and the first-batch candidates (research triage only) |
| [build-matrix.mjs](build-matrix.mjs) | Derives `matrix.json` from the two files above; `--check` mode |
| [matrix.json](matrix.json) | Generated coverage matrix per star, per pair and per VCD configuration |
| [validate-inventory.mjs](validate-inventory.mjs) | Research CI: both `--check` runs, verbatim location, no release claims |

```sh
node docs/knowledge/research/v3-p2-tai-bach-inventory/enumerate-host-patterns.mjs --check
node docs/knowledge/research/v3-p2-tai-bach-inventory/build-matrix.mjs --check
node docs/knowledge/research/v3-p2-tai-bach-inventory/validate-inventory.mjs
```

The enumeration casts every day of 1960-01-01..1961-12-31 at 12 hour branches for both sexes (17,544 charts). A witness is the first chart in that order that produces the configuration; nothing is hardcoded.

## Provenance of the triage

Four research agents (A-D) proposed clause units independently. Agent E enumerated pairs, F did the Vô Chính Diệu (VCD) analysis, and an independent audit (H) deduplicated the units and ruled on conflicts. H is authoritative where the agents disagree. These are research inputs, not editorial verification. The agents' working files are outside the repository; the deduplicated result is in `units-triage.json` (`claimedBy` keeps each agent's original ID and readiness).

## Rulings applied (audit H)

- **R1 Attachment.** A `X同…` clause belongs to the entry it is written in: the host is the entry star and the cohost is X.
  - Precedent: `P2:vu_khuc:thien_di:2` and `P2:that_sat:thien_di:2` (`docs/knowledge/research/v3-domain-rulings-p1/P2_RULINGS.md:120-135`); scope rule R-P2-1 (`P2_RULINGS.md:19-21`).
  - CO-1 (`conventions.json:392-412`, chosen SPECS EX-3, verdict Retain) is decisive only where it fires. Same-direction reciprocals are executable; opposite-direction reciprocals are BLOCKED pending a relation/CO-1 ruling.
  - The ratification condition in `docs/engineering/quality/adjudication-board/candidates-v3/DECISIONS.md:30-39` gates the disabled B3-DC-* entries, not P2 units.
- **R2 D-8a and predicates.** The D-8a adoption is worded for Mệnh (`docs/planning/M3_DECISION_CONTRACT_D8A.md:17-18,40`) and is not adopted for Tài Bạch.
  - R-P2-1 (`P2_RULINGS.md:46-49`) withholds only where readings differ, which cannot happen on a solo-host chart. Solo openings are therefore executable; co-hosted openings are UNRESOLVED.
  - Solo hosting is encoded as `host_stars {mode: exact}` (`backend/src/knowledge/semantics/interpretationV3/validate.js:150`, `alternatives.js:114`). There is no `solo_host` op.
- **H1** 35 clauses were claimed by more than one agent; each is kept once, under its entry host. **H2** Three quotes lie outside 財帛宮 (J2:556, 560, 561) and are rejected. **H3** Thất Sát has no entry in L633-662: selecting it shows the neutral unavailable message. **H4** Three opposite-direction reciprocals (L636/L650, L637/L647, L644/L636) are BLOCKED.
- **M1-M4.** Mid-line 加羊陀… qualifiers attach to the preceding opening; standalone end-of-entry tails are EX-1 entry-level exclusions (`conventions.json:324-360`) and are BLOCKED. Brightness clauses wait on Q-BR-01 (`docs/engineering/BRIGHTNESS_ADJUDICATION.md:43`). Adverse polarity is kept (for example 巨門同早年成敗 and 加空劫極貧).
- **L1** L637 玫大富 (probably a corruption of 致) is preserved as written and flagged as a variant.

## Metrics

| Layer | Count | EXECUTABLE_NOW | SOURCE_LIMITED | BLOCKED | Released |
| --- | ---: | ---: | ---: | ---: | ---: |
| 14-star cells (star × Tài Bạch, any entry unit) | 14 (13 with source) | 12 | 1 | 1 | 0 |
| Single-star patterns (solo host; 72 branch cells) | 14 | 9 | 3 | 2 | 0 |
| Pair patterns (48 branch cells) | 24 | 13 (10 fully A, 3 partial) | 7 | 4 | 0 |
| VCD configurations | 24 | status reading only | | borrowing: 24 | 0 |
| Clause units | 75 (+4 rejected) | 29 | 12 | 34 | 0 |
| Public units | 0 | | | | 0 |

Every row has `sourceVerified: false`, `realChartVerified: false` and 0 authored, compiled, registered, approved and released. The witness charts only show that a configuration occurs; they do not verify any unit.

VCD: Tài Bạch is VCD in 24 (Tử Vi branch, Tài Bạch branch) configurations; Phúc Đức always holds two main stars and Tài Bạch is never literally empty. The VCD status statement and the auxiliary-star clauses (L653-661, separate supporting-star units) are executable under existing gates. Main-star borrowing through Phúc Đức is BLOCKED by D-5 S3 (`docs/planning/D5_VO_CHINH_DIEU_CONTRACT.md`, WITHHELD, no adoption record).

First-batch candidates (all favourable, own-entry, same-direction reciprocal): Tử Vi L635 天府同, Thiên Phủ L643 紫微同, Tử Vi L634 天相同, Thiên Tướng L648 紫微同 (with the EX-1 tail exclusion fail-closed). They still need authoring, AI editorial verification and regression validation under Release governance V2.

## Unresolved decisions

None of these is decided by this packet.

| Key | Decision | Effect here |
| --- | --- | --- |
| D-1 / Q-BR-01 | Brightness table for 入廟/陷宮/廟旺/陷地 | Most BLOCKED units, and the brightness side of the opposite reciprocals |
| D-3 | Tứ Hóa reading of 化吉 and 權祿 | Vũ Khúc L638; Thiên Phủ L643 pair clause |
| D-8 | Source-scoped conventions: undefined 吉/貴 sets, 左右 (DSP-12) | Tử Vi L635 七殺同加吉, Thái Dương L637, Vũ Khúc L638 |
| D-04 | Identity of 空劫 | Every tail that names 空劫 or 空亡 |
| D-05 | Co-host scope of 不旺 | Tử Vi L634 qualifier |
| D-5 S3 | VCD borrowing for Tài Bạch | All 24 VCD configurations |
| 耗/天空 alias mapping | No mapping for 耗, 天空 or 空亡 | Liêm Trinh L642 and Thiên Tướng L648 tails |
| Entry-tail attachment | EX-1 ENTRY_LEVEL is NOT_COMPUTABLE_YET | All standalone end-of-entry tails |
| CO-1 relation ruling | Opposite-direction reciprocals | cu_mon+thai_duong, thai_am+thien_co, thien_co+thien_luong |

`NOT_CHART_FACT` (personality or occupation conditions) and `SOURCE_TEXT_LIMITED` are source limitations, not decisions.
