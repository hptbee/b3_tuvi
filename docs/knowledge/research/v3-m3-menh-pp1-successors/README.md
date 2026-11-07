# PP1 successor packet: six Mệnh records withheld under OD-PP-1

**Author:** Claude (claude-opus-5-5), AI domain research and engineering. Not a human, expert or owner decision, not a review and not a release.
- `method: NONE`, `releaseAuthority: NONE`, `scope: RESEARCH_ONLY`. Every successor is `publication: WITHHELD`.
- No public Vietnamese text is written here. A separate author writes the text and fresh registered reviewers review it.
- Source authentication and rights stay UNRESOLVED.
- Nothing here edits a frozen file: the packets [`v3-m3-menh-wave1a-units`](../v3-m3-menh-wave1a-units/README.md) and [`v3-m3-menh-wave2b-units`](../v3-m3-menh-wave2b-units/README.md), the registry pins, the release artifact, the AI ledger and the reviews are only read.

## Why

Under [OD-PP-1](../../../planning/adoption/OD-PP-1.decision.md) six commissioned post-publication reviews were recorded as rejections (`ai-reviews/*-pp1.json`), and the six records are WITHHELD (AI_REJECTED):
- `P2M3:pha_quan:menh:04a`, `:05`, `:07`, `:12`, `:14`;
- `M3:menh:that_sat:19`.

Each rejection names a **condition-level** defect: on charts where the reading was served, a contrary or overriding clause of the same star section applies or may apply, and it was neither an encoded peer nor an exclusion ([dossier](../../../engineering/release-preparation/menh-post-publication-audit/README.md)). Rewording cannot fix that; this packet re-encodes the records.

## Design

**Successor under the same id** (the Quan Lộc r2 precedent, [`v3-p2-quan-loc-units-r2`](../v3-p2-quan-loc-units-r2/README.md)):
- Each successor copies every field of the frozen unit verbatim: clause, condition, conventions and alternatives of the condition side, gloss, valence, domains, locator.
- It records `supersedes.unitDigest`, the exact digest the wave 1 / wave 2 registry pins hold for the frozen unit.
- It changes only the exclusion side (Phá Quân only), the Rule E relations, the witnesses, `notes`, `encodeStatus`/`blockers` (when an arm is added), and adds the `successor` block.
- The validator enforces that list field by field.

**How each contrary clause is closed.** Rule R-PP1 (`units.src.mjs`, PROPOSED_PP1, not ruled by R-P1-2):
- A clause P of the same star's Mệnh section is **contrary** to a successor S when they carry opposite polarity on a shared domain, or when either verdict is general (the FORTUNE domain, or a bare 兇 / 不宜 / 難當 verdict that judges the whole placement). MIXED units carry a hand polarity map with their source words.
- Every contrary P that is live (MATCH or UNRESOLVED) on at least one sweep chart where S's condition MATCHes is encoded in one of two ways:
  - **(a) a `LIVE_PEER` relation:** S is CONTESTED wherever P is live (contract §7.1 row 6);
  - **(b) an open-bearing exclusion arm** `and(native_sex, unresolved)` or a bare `unresolved` (RU.READING_OPEN), which leaves S UNRESOLVED wherever the clause applies. It is used:
    - when P is a trigger-less opening judged against a specific line. Whether such an opening bears on a specific line is SCOPE-1 territory (owner D-8). Under REPLACE or DIRECTIONAL it does not; under ADD both apply and conflict;
    - when P is a released record (`:24a`, `:03`). A relation is symmetric in the engine, so it would change the released record's lineage digest and its served result. This packet must not do that.
- Every arm contains an unresolved conjunct, so it can never MATCH. It withholds a reading (UNRESOLVED) and never asserts that the reading is EXCLUDED.
- The validator checks the rule both ways against the committed sweep:
  - every contrary, co-live clause is related or armed;
  - every new LIVE_PEER is co-live (no dead relation) and is contrary, or is a declared qualifier.

**Body palace and year branch.** `normalizeChart` marks the body palace (`palace.isThan`) and carries the year branch (`lunar.chiName`), but the evaluator has no leaf for either. `body_palace` (J2:379) and `birth_year_branch` stay `PREDICATE_UNSUPPORTED` placeholders, so they are UNRESOLVED. Nothing is guessed.

## Per-record table

All six successors are **BLOCKED**. Every named condition-level defect is closed, but no chart yet gives a convention-free APPLIES: each successor is UNRESOLVED or CONTESTED wherever its condition holds (sweep: 0 servable charts). It can be served only after the decisions named below.

| Record | Defect named by the rejection | How it is closed | Status, and what blocks service |
| --- | --- | --- | --- |
| `pha_quan:04a` 喜紫微有威權 | HIGH: J2:367 與文曲同度一生貧士 (+ 更入水鄉殘疾…夭折) not linked (DSP-61) | LIVE_PEER 04a↔04c (DSP-61 extended to the status verdict). :04d always co-occurs with :04c | BLOCKED |
| | HIGH: J2:379 身宮 verse (:22) | LIVE_PEER 04a↔22: live on every male Tử Phá chart (Liêm Trinh always in the tam hợp) | H-P2-1 body_palace |
| | HIGH: J2:382 破軍女命不宜逢 (:24a, released) | Arm J2_382 (female), one-directional | OPENING-BEARING (D-8) |
| | (sweep) J2:378 一曜最難當 (:21a); J2:368 陷地加殺 (:10b); J2:382 擎羊加陷 (:24b); J2:370 不耐久 (:14, Tử Vi in a trine at Mão/Dậu) | Arm J2_378 (male); LIVE_PEERs 10b, 24b, 14 | D-1 + 殺; DSP-64; R-P1-2 |
| `pha_quan:05` 位至三公 | J2:379 (:22; Liêm Trinh always opposite) | LIVE_PEER 05↔22 | BLOCKED: body_palace |
| | J2:382 (:24a), J2:378 (:21a) | Arms J2_382 / J2_378 | OPENING-BEARING |
| | Văn Khúc content | Frozen 04c↔05 peer kept | R-P1-2 (DSP-61) |
| | (sweep) J2:368 :10b | LIVE_PEER 05↔10b. :24b is never co-live: Kình Dương is never at Tí/Ngọ for Quý/Giáp | D-1 + 殺 |
| `pha_quan:07` 富貴不小 | HIGH: J2:379 (:22) | LIVE_PEER 07↔22 | BLOCKED: body_palace |
| | J2:378 / J2:382 openings | Arms J2_378 / J2_382 | OPENING-BEARING |
| | Văn Khúc content | Frozen 04c↔07 kept; LIVE_PEER 07↔04d (雖富不久) | R-P1-2; 水鄉 / ATT-CONT |
| | J2:367 遇廉貞羊陀火鈴於陷宮 (:08): open attachment, D-1 | LIVE_PEER 07↔08 (qualifies) | D-1 |
| | (sweep) :10b | LIVE_PEER 07↔10b. :24b is never co-live (Kình Dương at Ngọ for Bính/Mậu) | D-1 + 殺 |
| `pha_quan:12` 丙戊生人主困 | J2:381 女命 福壽昌 (:23) | LIVE_PEER 12↔23: CONTESTED on every female chart | BLOCKED: R-P1-2 (source conflict) |
| | J2:376 (:19), J2:377 (:20), 男命 | LIVE_PEERs 12↔19 (D-1 open, every male chart), 12↔20 | D-1; R-P1-2 |
| | :06 content; other Tí/Ngọ readings only named | Frozen 06↔12 kept; SHOWN_TOGETHER 22, 24b, 21c, 04c, 04d | text item |
| | (sweep) J2:367 棄祖發福 (:03, released opening); 能製其惡 (:04b); 僧道宜之 (:09) | Arm J2_367_OPEN; LIVE_PEERs 04b, 09 | OPENING-BEARING; RB-W1A-01 |
| `pha_quan:14` 甲庚丙生人不耐久 | J2:378 化祿科權喜異常 (:21b, Giáp gives Hóa Quyền) | LIVE_PEER 14↔21b | BLOCKED: D-3; R-P1-2 |
| | J2:367 喜紫微 (:04a, Tử Vi in a trine on every chart) | LIVE_PEER 04a↔14 | DSP-64 |
| | :21c, :22, :24b not related | SHOWN_TOGETHER (qualifies) 14↔21c/22/24b | — |
| | LOW: co-host Liêm Trinh J2:219/221 | Recorded finding; cross-entry governance is open (D-8). No cross-packet relation | — |
| | (sweep) :19, :09, :04b, :03 | LIVE_PEERs 19, 09, 04b; arm J2_367_OPEN | D-1; RB-W1A-01; OPENING-BEARING |
| `that_sat:19` 女命愁逢七殺星 | HIGH/MEDIUM: J2:349 女人入廟加權祿，旺夫益子 (:09a) | LIVE_PEER 19↔09a. It is live on every female chart: 入廟 is D-1, 權祿 are Tứ Hóa slots (D-3 guard), DSP-65 | BLOCKED: D-1; D-3/DSP-65 |
| | LOW: 陷地遇羊火 (:09b) | SHOWN_TOGETHER 19↔09b | — |
| | (sweep) J2:349 作事進退沈吟 (:02), 落空亡無威力 (:05), 合局 (:07a), 不喜壬癸午戌 (:07b), 吉利 (:08a) | LIVE_PEERs 02, 05, 07a, 07b, 08a | R-P1-2; RU.MARKER; birth_year_branch |

"(sweep)" rows are contrary clauses that rule R-PP1 found on the same charts but the rejection did not name. They are encoded fail-closed and flagged for the reviewer.

Decision keys (full text in `pp1-successor-units.json` → `decisions`):
- **OPENING-BEARING:** owner D-8, SCOPE-1 territory.
- **D-1:** brightness. **RU.UNDEFINED_SET 殺:** the 殺 set is undefined.
- **H-P2-1 body_palace / birth_year_branch:** engineering predicates.
- **DSP-64:** zone. **D-3:** Tứ Hóa binding. **DSP-65:** 權祿.
- **RB-W1A-01:** research blocker.
- **R-P1-2:** Rule E precedence. Source conflicts stay CONTESTED by design until the owner rules.

## Found, not fixed here

- **The released record `:24a` (破軍女命不宜逢) has the symmetric gap.** It is served on female solo Thìn/Tuất charts, including Bính/Mậu charts facing Tử Vi where the favourable :07 verdict also applies. The :07 successor withholds itself there, but :24a carries no relation to :07. Fixing it changes :24a's digest, so it needs its own revision and review.

## Witnesses

There are 46 ENGINE_CAST witnesses (`witness-inputs.json`, ENGINE_DISCOVERED_ENGINE_CAST_NOT_INDEPENDENT_GOLDEN):
- They come from a deterministic grid: 1960–2019, days 3/10/17/24, every 2 hours, both sexes. The first COMPUTED chart meeting each slot's facts is recorded, never one chosen by result.
- Each successor has:
  - its positives;
  - its frozen record's former positive, which was served APPLIES before the rejection and is now withheld;
  - one witness per contrary clause, on which that clause must be live;
  - two or more negatives.
- Expectations are hand-written: the result, the decisive set, the peers that must be live, and the result with the arms removed (Phá Quân). `tools/verify-witnesses.mjs` reproduced all 46 on the real evaluator.

## Commands

```sh
node docs/knowledge/research/v3-m3-menh-pp1-successors/tools/search-witnesses.mjs --check
node docs/knowledge/research/v3-m3-menh-pp1-successors/build-units.mjs --check
node docs/knowledge/research/v3-m3-menh-pp1-successors/tools/verify-witnesses.mjs --check
node docs/knowledge/research/v3-m3-menh-pp1-successors/tools/sweep.mjs --check        # slow: full grid sweep
node docs/knowledge/research/v3-m3-menh-pp1-successors/validate-pp1-successors.mjs
node --test docs/knowledge/research/v3-m3-menh-pp1-successors/validate-pp1-successors.test.mjs
```

## Not done here (next steps)

- **Engine registration.** This would need successor pins and an id+digest compiler lookup, as for Quan Lộc r2, plus a wave 1 / wave 2 relation-successor file for the new relations. Registering is pointless while every successor is BLOCKED. Done later, it must leave every released record's digest unchanged. The relations here touch no released record.
- **Public text and review.** These belong to other roles.

## Limitations

- **One witness family.** All text is J2 (the iztro transcription), which is not print-authenticated.
- **Engine casts are not goldens** (F-01 open). The sweep counts show reachability, not frequency.
- **R-PP1 and every relation here are proposed, not ruled.** The domain tags come from the frozen packets, and the general-verdict list is hand-written.
- **The validator is checkpoint-bound.** A change to the engine or to the release artifact makes it fail by design.
