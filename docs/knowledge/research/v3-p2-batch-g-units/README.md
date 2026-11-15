# Batch G: pair units for three unreleased major-star cells (research packets)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). AI domain research by Claude (`claude-opus-5-5`). It records no human, expert or owner decision and makes no release. Two new immutable packets, one per function palace; no earlier packet is edited. Basis: the non-D1 sweep of the unreleased cells (Tier A / B1), every clause re-read against the pinned J2 text, and the lessons of the batch-E / batch-F reviews and their REVISIONS-20 / REVISIONS-21 text successors.

**Operands.** Presence, co-host and the recorded AUTHORITY_V2 decisions of MDC-P2SETS/1 only (`docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json`): P2-KIAN, P2-HAO (耗 = 大耗 or 小耗), P2-KONG (bare 空 in a 羊陀火鈴 list = 地空) and P2-J2-604. No brightness leaf; no 忌, 化, bare 殺, 吉 or 相生 operand.

**Exclusion layout (every unit).** `or([ $.items[0]` in-palace adverse tails (EX-1, EXCLUDED), `$.items[1]` any of the six malefics only in the opposite palace (UNRESOLVED), `$.items[2]` CO-1 supporting-star and own-entry malefic arms of the same section (UNRESOLVED), `$.items[3]` (one unit) the members of the mid-entry absence clause J2:745 無羊陀火鈴空耗全美 that no tail covers (Địa Không, Đại Hao, Tiểu Hao; UNRESOLVED) `])`.

| Unit | J2 | Clause | Seat | Status / keys |
| --- | --- | --- | --- | --- |
| `P2:thien_luong:quan_loc:1` | 752 | 天機同崢嶸貴顯 (favourable) | with Thiên Cơ (Thìn/Tuất); end tail 加羊陀火鈴空劫平 directly follows | READY |
| `P2:thien_luong:quan_loc:2` | 752 | 天同同權貴不小 (favourable) | with Thiên Đồng (Dần/Thân) | READY |
| `P2:thien_phu:quan_loc:1` | 745 | 紫微同文武聲名 (favourable) | with Tử Vi (Dần/Thân) | pending: P2-HAO, P2-KIAN, P2-KONG |
| `P2:tu_vi:tu_tuc:1` | 605 | 破軍同三人 (neutral) | with Phá Quân (Sửu/Mùi) | pending: P2-J2-604, P2-KIAN |

**Grade-keyed arms.** The co-host adverse limbs (Thiên Cơ 陷宮退官失職 J2:739, Thiên Đồng 陷宮胥更論 J2:743) cannot apply at any seat of their pair on any of the three registered brightness profiles, so no seat is gated; the Phá Quân opening 破軍入廟三人 cannot apply at Sửu/Mùi. That seat choice is disclosed as a project convention with its alternative. The host and co-host openings are favourable or count clauses and are read as not reaching a pair clause (SCOPE-1, alternative disclosed with the polarity of the opening).

Clauses of the same cells that were not authored are listed with reasons in each packet's `notAuthored`.

## Cells of the ready list not authored in this batch

| Cell | Reason |
| --- | --- |
| `phu_the:thien_phu` | Batch E: the opening 天府相生 can never apply (P2-XIANGSHENG-ZHI decides only 寅, and Thiên Phủ is never solo there); the other clause is a conditional tail. |
| `thien_di:pha_quan` | Its only ready clause 加文昌文曲武曲相會優伶之人 (J2:701) is a conditional clause: the prepared-cohort loader admits only a solo-gate root or a single co-host pair. |
| `quan_loc:thai_duong` | Its pair clause 太陰同貴顯 is the existing WITHHELD unit `P2:thai_duong:quan_loc:1` (rejected at `925e1bd9`; Thái Âm 陷地 J2:746); a new unit would duplicate it, and a revision is a separate path. |
| `phu_mau:thai_am`, `tu_tuc:thien_co` | Their pair clauses (天同同極美 J2:828; 太陰同二三人 J2:607) are already encoded as REF001 star-spec units (`P2:thai_am:phu_mau:5`, `P2:thien_co:tu_tuc:5`); the release path for those is a REF001 cohort of the existing ids, not a second encoding of the same clause. |
| `tu_tuc:tham_lang` | 紫微同二人: the co-host Tử Vi opening 紫微廟旺男三女二 (J2:605, another count) is graded 旺 at both Mão and Dậu by wqc-qing-ws2, so a gated unit would never apply. 廉貞同子少: it is directly followed by 如占星二人, a limb whose operand 占星 is undefined and which may change this pair's count. 武曲同三人，先難後易: the co-host Vũ Khúc entry reads the pair as 貪狼晚招二子 (J2:609), a count divergence outside the five RC-B pairs. |
| `huynh_de:thai_am` | The same entry's 科權同四五人 (J2:561) can co-fire on every pair seat with another count and needs Hóa operands (MDC-D3/1#L-10 with the disputed 庚 / 辛 / 壬 stems), which this batch does not use. |
| `phu_the:thai_am` | The entry tail 加羊陀火鈴空劫耗忌，不克主生離 (J2:585) contains 忌, which no operand of this batch can evaluate, and 夫同同內助 needs an emendation (夫 for 天). |
| `tat_ach:thien_dong` | The co-host Cự Môn entry tail 加忌有耳目之憂 (J2:674) needs a 忌 operand; the other pair clauses carry 加羊火 / 加四殺 conditions, and the section opening J2:664 has no recorded notice. |

## Witnesses

`tools/search-witnesses.mjs --write` produced 29 engine casts (`castLocalChart`, gender 1 / -1, COMPUTED calendars): a positive witness at each of the two seats of every pair, the tail, opposite-palace, supporting-star, wrong-host and other-seat roles, and for `P2:thien_phu:quan_loc:1` an absence-clause member (Đại Hao / Tiểu Hao). `expected` is the intrinsic result of the encoded trees; `registeredToday` is the registered path with no capability (pending units UNRESOLVED by design; READY units their intrinsic result), re-checked with `--registered`. `backend/test/p2BatchGServed.integration.test.mjs` replays every witness through the real runtime under a simulated main base.

Files: `units.src.mjs`, `build-units.mjs`, the two `*-units-g.json` packets, `witness-inputs.json`, `tools/search-witnesses.mjs`, `validate-batch-g.mjs` (+ test). Cohort drafts: `docs/engineering/release-preparation/{quan-loc,tu-tuc}-g-cohort/` (builder `docs/engineering/release-preparation/batch-g-cohorts/build-candidates.mjs`). Registered by `backend/scripts/registerPalaceUnits.mjs` (families `quanlocg`, `tutucg`, wave 5).
