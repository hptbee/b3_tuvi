# Wave G2: Liêm Trinh, Thiên Phủ, Thái Âm, Tham Lang, Cự Môn (workstream A / agent 2)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). AI domain research and editorial drafting by Claude (`claude-opus-5-5`). No human, expert or owner decision. Nothing here is registered, reviewed, adopted, released or served. The generated release artifact, the ledgers, the registries and the authority pins are not touched.

**Baseline.** `origin/main` `e267b36a` (2026-11-15). Inputs:

- [COVERAGE_MATRIX](../../../planning/chinhtinh-campaign/COVERAGE_MATRIX.md), generated at a base before AUTHORITY_V2, so its D-3 and H5 classes are stale.
- The W2_FOLD_P2 analysis in [P2_IMPACT.md](../d1-d6-brightness-decision/P2_IMPACT.md), which is the owner-decided P2 rule OD-D1D6-P2-01 with clarification OD-D1D6-P2-01a.
- The inactive contract `MDC-P2BR/1` (`backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_BRIGHTNESS.md`).
- The pinned J2 text `derived-juan2.txt` (sha256 `b824c61e…d4a7`).

## Files

| File | What it is |
| --- | --- |
| `units.src.mjs` | The source of the 12 units and the 11 clauses left out on purpose (`NOT_AUTHORED`). |
| `build-units.mjs` | `--write` or `--check`. Builds one packet per function palace: `*-units-g2.json`, 8 packets in all. Every unit is `READY_PENDING_DECISION`, and its blockers are checked against the production `palacePendingDecisions`. |
| `validate-wave-g2.mjs` | Research CI validator. It checks: exact regeneration of the packets, cohort drafts and bundles; the decision gate; that no brightness leaf is decided while no MDC-P2BR/1 record exists (default hook `PALACE_BRIGHTNESS_NOT_DECIDED`, `p2PendingOutcome` `P2_DECISION_NOT_ACTIVE`, servedUnder slot null); that the Q-G2-KQ and Q-G2-ORDER operands stay UNRESOLVED with their recorded alternatives; that the malefic and CO-1 arms are kept; that the bundles keep null digests; and the public-text lint plus the absence of serving-status wording. |
| `validate-wave-g2.test.mjs` | node:test for the same properties, plus tamper rejection. |
| `../../../engineering/release-preparation/wave-g2-br-cohorts/` | Vietnamese editorial drafts (`<palace>.candidates.authored.json`, `editorials.mjs`) and 12 pre-registration review bundles (`review-bundles/*.prebundle.json`). These files are not reviews. |

The brightness leaves take the form `{op:'brightness', star, target:<function palace>, grades:[M|V|H]}`. Only the palace hook of `MDC-P2BR/1#P2-BR` answers them. A 廟旺 word is encoded as `or(M, V)`. While no adoption record for `MDC-P2BR/1` is pinned on the trusted base, every brightness unit evaluates to `UNRESOLVED` (`P2_DECISION_NOT_ACTIVE`).

## Per-cell status (all unreleased cells of the five stars)

The class comes from the committed matrix. "Seat result" uses the W2_FOLD_P2 rule and counts solo seats only. The pre-AUTHORITY_V2 D-3 and H5 labels are stale.

| Cell | Matrix class | Actual blocker (re-checked) | This PR |
| --- | --- | --- | --- |
| quan_loc:thai_am | BD1 | Only D-1 for J2:746 陷地氣高橫破難顯達. Applies at Mão, Thìn and Tỵ; no match at Dậu, Tuất and Hợi; decided at every seat. | Authored `P2:thai_am:quan_loc:2`. Registration blocker: CSI-D-052. |
| no_boc:thai_am | BD1 | D-1 for J2:720 陷地全無, decided at every seat, **plus the open clause-order question Q-G2-ORDER** (see the decision-ready items below). | Authored `P2:thai_am:no_boc:1`. The condition carries an UNRESOLVED leaf, so the unit never APPLIES until Q-G2-ORDER is decided. |
| thien_di:thai_am | BD1 | Only D-1 for J2:695 陷宮招是非. Decided at every seat. | Authored `P2:thai_am:thien_di:1`. Registration blockers: CSI-D-043 and CSI-D-045, and Thiên Di has no palace-family route. |
| tat_ach:thai_am | BD1 | Only D-1 for J2:672 陷地災多主勞傷之癥. Decided at every seat. | Authored `P2:thai_am:tat_ach:1`. |
| tai_bach:thai_am | BD1 | Only D-1 for J2:644 陷宮成敗不聚. Decided at every seat. | Authored `P2:thai_am:tai_bach:3`. |
| dien_trach:thai_am | BD1 | D-1 plus D-3 (加忌 in J2:774). D-3 L-10 is now active, but the 加…及… reading of J2:774 is still open, and the 入廟 opening is pair-only or contested. | Not authored. |
| tu_tuc:thai_am | BH5 | H5 is stale because J2:604 is now active as S8. J2:614 廟旺有貴子 and 陷地減半 still need D-1; under W2 the solo 廟旺 seats are contested and 陷 is not ruled in this analysis. | Not authored. W2_FOLD_P2 does not cover J2:614 in P2_IMPACT, so it needs its own seat analysis. |
| phu_the:thai_am | BD3 | D-1 for J2:585 太陰入廟. The D-3 tail (耗忌) is now partly active (L-10, P2-HAO), but the 入廟 opening is pair-only or contested under W2. | Not authored. |
| huynh_de:thai_am | BD3 (stale) | J2:561 科權同四五人: L-10 and P2-KIAN are both active (AUTHORITY_V2), but the reading of 科權同 is open: **Q-G2-KQ** (see below). | Authored `P2:thai_am:huynh_de:1` on the coordinator's request. The 科權同 operand is UNRESOLVED and the four readings are recorded as alternatives, so the unit never APPLIES. Blockers are [P2-KIAN] only; L-10 is not listed because the main tree has no Hóa leaf. |
| dien_trach:cu_mon | BD1 | Only D-1 for J2:776 巨門廟旺橫發置買. Applies at Tý, Ngọ, Tỵ and Hợi; no match at Thìn and Tuất; decided at every seat. | Authored `P2:cu_mon:dien_trach:5`, re-encoding the REF001 `:1`. Registration blocker: CSI-D-061. |
| huynh_de:cu_mon | BD1 | Only D-1 for J2:563 巨門廟旺二人. Decided at every seat. | Authored `P2:cu_mon:huynh_de:1`. |
| phu_mau:cu_mon | BD1 | Not really D-1 alone. J2:830 陷 has no referent in W2. | Not authored. The Q&A states 在父母則遭棄擲 (see the findings). |
| quan_loc:cu_mon | BD1 | Not D-1 alone. The 入廟 seats are pair-only, the occupation qualifier is open, and 陷 has no referent. | Not authored. |
| no_boc:cu_mon | BD1 | Not D-1 alone. 入廟 is pair-only (pair scope). | Not authored. |
| dien_trach:tham_lang | BD1 | Only D-1 for J2:775 廟旺有祖業，也去中未自有置. Applies at Tý and Ngọ; no match at Thân; unresolved at Dần (閑), Thìn and Tuất. | Authored `P2:tham_lang:dien_trach:1`. Escalation: the 未 / 末 reading. |
| tai_bach:tham_lang | BD1 | Only D-1 for J2:645 貪狼廟旺橫發, with the same seat pattern. | Authored `P2:tham_lang:tai_bach:2`. |
| tu_tuc:tham_lang | BD1 | D-1 for J2:616, plus S8 J2:604, which is active. Same seat pattern. | Authored `P2:tham_lang:tu_tuc:1`. |
| huynh_de:tham_lang | BD1 | Only D-1 for J2:562 貪狼廟旺二人, with the same seat pattern. | Authored `P2:tham_lang:huynh_de:1`. |
| quan_loc:tham_lang | BD1 | Not D-1 alone. 遇火鈴 needs a geometry ruling, the 入廟 seats are BR-CONTEST, and 陷 is pair-only. | Not authored. |
| no_boc:tham_lang | BD1 | Not D-1 alone. 陷 is pair-only (Liêm Trinh). | Not authored. The Q&A states 奴仆居於廟旺，必因奴仆所破 (see the findings). |
| phu_mau:tham_lang | BOD | D-1 plus an undefined set (無殺). | Not authored. |
| thien_di:tham_lang | BOD | SOLO-DEF is active as D8A-SOLO. 耗殺 needs P2-HAO and P2-SHA (active). Still open: the 流年 tail and 遭兵劫掠. | Not authored. This needs a fresh check by the domain owner. |
| tat_ach:tham_lang | NS | J2 has no Tham Lang entry (confirmed for J2:663-686). | See the findings. |
| no_boc:liem_trinh | BOD | D-1 plus FABRICATED_PAIR (天同同 cannot share a palace with Liêm Trinh). | Not authored. |
| thien_di:liem_trinh | BOD | Undefined 三方有兇殺 plus a fail-closed tail. | Not authored. |
| tat_ach:liem_trinh | BOD | D-1 plus a reciprocal contradiction (J2:676) plus the 劫殺空亡 identity. | Not authored. |
| tai_bach:liem_trinh | BOD | D-1 plus the 耗 / 空 identity (J2:642). P2-HAO and P2-KONG are now active, so a recheck is due; 陷宮先難後易 still needs D-1. | Not authored. |
| thien_di:thien_phu | SL | J2:694 clause boundary: the comma splits 扶持. | See the findings. |
| phu_the:thien_phu | BOD | 相生 (P2-XIANGSHENG-ZHI is now active) and the 見 zone (P2-KIAN is now active). | Not authored. The decisions may now be active, so the coordinator should re-check this cell. |

## Decision-ready items (open readings encoded as UNRESOLVED)

Neither question is decided by the source or by any adopted record. Each unit keeps the open operand as an `unresolved` node (origin `RESEARCH_UNRESOLVED`, convention `RU.READING_OPEN`) and records every candidate reading as a full-condition `alternatives[]` entry, so it cannot APPLY on any single reading.

Choosing a reading needs one of two things: an owner or AI-delegated decision, or a registered, reviewed node record. A PROJECT_CONVENTION origin requires matching `alternativeRefs` (`backend/src/knowledge/semantics/interpretationV3/validate.js`). Neither exists, so neither unit can apply yet.

### Q-G2-KQ: what J2:561 科權同 means

- **Locator:** `derived-juan2.txt:561` (Huynh Đệ, Thái Âm entry 太陰入廟兄弟五人，太陽同亦五六人，天機同二人，科權同四五人，見羊陀火鈴空劫減半，且克宜分居相背).
- **Unit:** `P2:thai_am:huynh_de:1`, open operand at `condition $.items[1]`.

| Option | Reading | Effect at a solo Thái Âm seat |
| --- | --- | --- |
| KQ-OR-HOST-IN | Hóa Khoa **or** Hóa Quyền on any star in the palace, Thái Âm itself included | Can APPLY when Thái Âm carries natal Hóa Khoa or Hóa Quyền and all five registered Tứ Hóa profiles agree. Other carriers (Xương, Khúc, Tả, Hữu) hit the CO-1 arm. |
| KQ-OR-HOST-OUT | Khoa **or** Quyền on a star other than Thái Âm | In practice never APPLIES at solo seats, because the only other carriers are CO-1 stars. |
| KQ-AND-HOST-IN | **Both** Khoa and Quyền in the palace, Thái Âm counted | Practically never APPLIES: it needs Thái Âm plus a CO-1 carrier. |
| KQ-AND-HOST-OUT | Both, on stars other than Thái Âm | Never APPLIES at solo seats (CO-1). |

- **Sub-question (part 2):** is 科權同 bound to the opening 太陰入廟? If it is bound, the unit adds a MDC-P2BR/1 brightness leaf. Under W2 the solo 入廟 seats Dậu, Tuất and Hợi are BR-CONTEST, so the unit would stay UNRESOLVED there.
- **Cells affected:** 1 directly (huynh_de:thai_am).
  - The same 科權 vocabulary appears with other verbs (會 / 加 / 君) in Quan Lộc, at J2:740 太陽…君科祿權, J2:741 武曲…會科權祿, J2:743 天同…科權祿 and J2:755 文昌…加吉科權祿. A ruling here may be reused there, but those clauses are not authored here.

### Q-G2-ORDER: what J2:720 陷地全無 attaches to

- **Locator:** `derived-juan2.txt:720` (Nô Bộc, Thái Âm entry …加羊陀火鈴空劫，雖有而走，陷地全無。).
- **Unit:** `P2:thai_am:no_boc:1`, open operand at `condition $.items[2]`.

| Option | Reading | Effect |
| --- | --- | --- |
| ORDER-HOST-LEVEL | 陷地全無 is the host's own fallen-seat clause, and the preceding 加 tail excludes it. This is the reading of remaining-cells.json and P2_IMPACT, never adopted. | Would APPLY at solo Mão, Thìn and Tỵ with none of the six malefics present. |
| ORDER-TAIL-CONTINUATION | 陷地全無 continues the tail: malefics plus a fallen seat give "none". | Would APPLY only at solo Mão, Thìn and Tỵ **with** one of the six in the palace, the opposite of the first option at every quiet seat. |

- **Cells affected:** 1 (no_boc:thai_am).

### Convention audit of the other 10 units (re-checked for self-chosen readings)

- **Already adopted or registered:**
  - The solo gate is SCOPE-1 under owner D-8a (`MDC-D8A/1#D8A-SOLO`, active).
  - The in-palace tail exclusion (EX-1), the opposite-palace arm (B3-ADJ-v1-016) and the CO-1 arms are registered conventions in `v3-domain-rulings-p1/conventions.json`, each with a recorded alternative.
  - The 旺宮→旺 fold for Cự Môn Tỵ and Hợi is INF-W2-FOLD-01, part of owner decision S1 of OD-D1D6-P2-01.
  - The brightness seat rule is MDC-P2BR/1, which is inactive until adopted.
- **Kept fail-closed (UNRESOLVED, never APPLIES on a guess):**
  - The scope-open malefic limbs: J2:673 (Tật Ách), 見火鈴 (J2:775) and 見火星 (J2:645).
  - The unnamed pair seats.
  - J2:695 太陰同 (corrupt) and J2:746 會太陽.
  - None of these lets a unit APPLY on a chosen reading.
- **Kept as a disclosure only:**
  - **J2:775 也去中未自有置:** the transcription reads 未, and 末 is a possible reading. This changes the meaning of the shown text, not the applicability condition, and both readings are shown in the editorial.
  - **J2:672 女人主大傷殘:** shown as a source statement.
- **Result:** no other self-chosen applicability convention was found.

## Source re-check for the SOURCE_LIMITED and NO_SOURCE cells (task 3)

- **thien_di:thien_phu (SL).** All seven committed copies of J2:694 have the same punctuation: the family packet, the single-star packet, `thien-di-full-section.txt`, the context spans, and the phuc-co-cu, quan-co-cu-mao and tai-tuvi-pha packets. They all derive from one iztro transcription, so no independent witness resolves the 扶，持 boundary. The Quanshu Q&A for Thiên Phủ (`knowledge-first-batch-10/qa-phu-excerpt.txt`) has no Thiên Di clause. It has palace grades (以田宅財帛為廟樂，以奴仆相貌為陷弱，以兄弟為平常) and the general 此星不論諸宮皆吉. Neither is a Thiên Di reading. **No missed locator**, and the cell stays SOURCE_LIMITED.
- **tat_ach:tham_lang (NS).** J2 has no Tham Lang entry in its Tật Ách section, which is confirmed. Two kinds of material were found:
  - **Existing research record.** `knowledge-first-batch-37` record `KRB37-TAT-ACH-THAM-LANG` already holds a located clause from the Quanshu Q&A for Tham Lang (`knowledge-first-batch-11/qa-tham_lang-excerpt.txt:3`): 疾厄與羊陀暗殺交並，酒色之病. Its condition is not computable: 暗殺 is an undefined set, and the geometry of 交並 is not ruled. The locator exists, but the cell is SOURCE_LIMITED, not NO_SOURCE.
  - **Pair clauses in other stars' entries.** J2:668 in the Vũ Khúc entry reads 貪狼同廟旺無疾，陷地加四殺，眼手足疾痔疾瘋瘡. J2:670 in the Liêm Trinh entry reads 遇貪狼同，陷地眼疾災多. These live in the vu_khuc and liem_trinh cells, so cell identity follows the host of the entry. Proposed for the coordinator: reclassify tat_ach:tham_lang as SOURCE_LIMITED, citing KRB37.
- **Further Q&A palace clauses found for cells in this scope.** These are unconditional or need other operands. They are not authored, because the Q&A is general star description and its use as a palace reading is a domain question.
  - Cự Môn (`qa-cu_mon-excerpt.txt:3`): 在兄弟則骨肉參商, 在財帛有爭競之意, 在疾厄遇刑忌…, 在遷移則招是非, 在奴仆則多怨逆, 在官祿主招刑杖, 在田宅則破蕩祖業, 在父母則遭棄擲.
  - Tham Lang (`qa-tham_lang-excerpt.txt:3`): 在兄弟子息，俱為陷地, 在田宅則破蕩祖業，先富後貧, 奴仆居於廟旺，必因奴仆所破, 美在財帛與武曲太陰同, 遷移若坐火鄉….
  - Thái Âm (`qa-am-excerpt.txt:5`): 以卯辰巳午未為陷地，以酉戌亥子丑為得垣; 在疾厄遇陀暗為目疾，遇火鈴為災，值貪殺損目; 在父母…主母有災.
  - The authored texts disclose the Q&A counter-statements that bear on their own cells. Examples are Tham Lang 在兄弟子息，俱為陷地 and Cự Môn / Tham Lang 在田宅則破蕩祖業. They are shown as source statements and never netted. None of them is used as a grade referent, because Q2 was rejected.

## Witnesses

No new engine casts were produced. Per-clause leaf witnesses under W2_FOLD_P2 already exist in [witnesses.json](../d1-d6-brightness-decision/witnesses.json) for every authored brightness clause: positive, negative and uncertain cases per cell and `clauseId`. The pair below maps each unit to its clause:

| Unit | Cell and clause |
| --- | --- |
| `P2:thai_am:quan_loc:2` | quan_loc:thai_am J2:746#2 |
| `P2:thai_am:no_boc:1` | no_boc:thai_am J2:720#2 |
| `P2:thai_am:thien_di:1` | thien_di:thai_am J2:695#2 |
| `P2:thai_am:tat_ach:1` | tat_ach:thai_am J2:672#2 |
| `P2:thai_am:tai_bach:3` | tai_bach:thai_am J2:644#2 |
| `P2:cu_mon:dien_trach:5` | dien_trach:cu_mon J2:776#1 |
| `P2:cu_mon:huynh_de:1` | huynh_de:cu_mon J2:563#1 |
| `P2:tham_lang:dien_trach:1` | dien_trach:tham_lang J2:775#2 |
| `P2:tham_lang:tai_bach:2` | tai_bach:tham_lang J2:645#1 |
| `P2:tham_lang:tu_tuc:1` | tu_tuc:tham_lang J2:616#1 |
| `P2:tham_lang:huynh_de:1` | huynh_de:tham_lang J2:562#1 |

Full-unit witness replay needs registration first: the palace registry and a published closure. It was not done here. Tests were not run.
