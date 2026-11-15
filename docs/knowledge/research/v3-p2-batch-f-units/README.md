# Batch F: pair and solo units for five unreleased major-star cells (research packets)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). AI domain research by Claude (`claude-opus-5-5`). It records no human, expert or owner decision and makes no release. Five new immutable packets, one per function palace; no earlier packet is edited. Basis: the non-D1 sweep of the unreleased cells, with every clause re-read against the pinned J2 text, and the lessons of the batch-E reviews.

**Operands.** Presence, co-host, branch and the recorded AUTHORITY_V2 decisions of MDC-P2SETS/1 only (`docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json`): P2-KIAN, P2-SISHA, P2-KONG (空亡 = 地空 at J2:639) and P2-J2-604. No brightness leaf; no 耗, 忌, bare 殺, 化吉, 吉 or 相生 operand.

**Exclusion layout (every unit).** `or([ $.items[0]` in-palace adverse tails (EX-1, EXCLUDED), `$.items[1]` any of the six malefics only in the opposite palace (UNRESOLVED), `$.items[2]` CO-1 supporting-star and own-entry malefic arms of the same section (UNRESOLVED), `$.items[3]` (two units) a grade-keyed arm gated by branch (R-GRADE, UNRESOLVED) `])`.

**Batch-E lessons applied.**
- EX-1 PAIR_LEVEL alternative: unchanged when a tail directly follows the clause in the host entry or in the co-host's clause for the pair (`adjacent`, hand-checked and tested); otherwise only the tail arm is dropped and the own-entry malefic arms stay.
- Grade-keyed arms that could change the reading are gated at the seats where a registered brightness profile gives their grade (Thiên Lương 陷地 at Thân; Tham Lang 入廟 at Thìn / Tuất); the seat choice is a disclosed project convention.
- Every project convention (EX-1 attachment, opposite-palace HOST_ONLY, CO-1 REPORT_BOTH, SCOPE-1, list reading of 若貪狼破軍七殺同, abbreviated 火陀) is named in the public text with its alternative and listed in the closing sentence.

| Unit | J2 | Clause | Seat | Status / keys |
| --- | --- | --- | --- | --- |
| `P2:thien_dong:phu_mau:1` | 825 | 太陰同父母雙全 (favourable) | with Thái Âm (Tý/Ngọ) | pending: P2-SISHA |
| `P2:thien_dong:phu_mau:2` | 825 | 天梁同無刑或退祖業 (mixed) | with Thiên Lương (Dần; Thân UNRESOLVED, R-GRADE) | pending: P2-SISHA |
| `P2:vu_khuc:phuc_duc:1` | 794 | 破軍同東走西行，不寧靜 (unfavourable) | with Phá Quân (Tỵ/Hợi) | pending: P2-KIAN |
| `P2:vu_khuc:phuc_duc:2` | 794 | 天相同老境安康 (favourable) | with Thiên Tướng (Dần/Thân) | pending: P2-KIAN |
| `P2:vu_khuc:tai_bach:1` | 639 | 七殺同白手生財成家 (favourable) | with Thất Sát (Mão/Dậu) | pending: P2-KONG |
| `P2:vu_khuc:tai_bach:2` | 639 | 貪狼同三十年後方發財 (mixed) | with Tham Lang (Sửu/Mùi) | pending: P2-KONG |
| `P2:tham_lang:phu_the:1` | 586 | 貪狼男女不得美，三次作新郎 (unfavourable) | Tham Lang alone (Tý, Dần, Ngọ, Thân; Thìn/Tuất UNRESOLVED, R-GRADE); Liêm Trinh / Tử Vi seats DOES_NOT_APPLY; Vũ Khúc seat UNRESOLVED | READY |
| `P2:tham_lang:phu_the:2` | 586 | 廉貞同主克 (unfavourable) | with Liêm Trinh (Tỵ/Hợi) | READY |
| `P2:pha_quan:tu_tuc:1` | 622 | 紫微同三人 (neutral) | with Tử Vi (Sửu/Mùi) | pending: P2-J2-604, P2-KIAN |
| `P2:pha_quan:tu_tuc:2` | 622 | 廉貞同一人 (neutral) | with Liêm Trinh (Mão/Dậu) | pending: P2-J2-604, P2-KIAN |

Clauses of the same cells not authored, with reasons, are listed in each packet's `notAuthored` (for example 巨門同欠和 J2:825, 七殺同欠安康 and 貪狼同晚年享福 J2:795, the Tài Bạch solo opening with 化吉 J2:638, 破軍同 and 天相同 J2:638, 紫微同年長方可對 J2:586, 武曲同加昌曲左右有三人 J2:622).

## Witnesses

`tools/search-witnesses.mjs --write` produced 67 engine casts (`castLocalChart`, gender 1 / -1, COMPUTED calendars). `expected` is the intrinsic result of the encoded trees; `registeredToday` is the registered path with no capability (pending units UNRESOLVED by design; READY units their intrinsic result), re-checked with `--registered`. `backend/test/p2BatchFServed.integration.test.mjs` replays every witness through the real runtime under a simulated main base.

Files: `units.src.mjs`, `build-units.mjs`, the five `*-units-f.json` packets, `witness-inputs.json`, `tools/search-witnesses.mjs`, `validate-batch-f.mjs` (+ test). Cohort drafts: `docs/engineering/release-preparation/{phu-mau,phuc-duc,tai-bach,phu-the,tu-tuc}-f-cohort/` (builder `docs/engineering/release-preparation/batch-f-cohorts/build-candidates.mjs`). Registered by `backend/scripts/registerPalaceUnits.mjs` (families `phumauf`, `phucducf`, `taibachf`, `phuthef`, `tutucf`, wave 5).
