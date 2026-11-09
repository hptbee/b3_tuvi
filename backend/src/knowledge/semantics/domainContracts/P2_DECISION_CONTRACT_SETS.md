# P2 decision contract MDC-P2SETS/1: operand sets for P2 palace units

| Field | Value |
| --- | --- |
| **Contract id / version** | `MDC-P2SETS/1` |
| **Decision spec** | `P2-DFR/1` (`backend/src/knowledge/semantics/domainContracts/p2-domain-decisions.v1.json`) |
| **Status** | **AI_DECISION_PENDING_OWNER_ADOPTION.** This text activates nothing. It records no owner decision, approval, reviewer or authorization. |
| Evaluates | [RECOMMENDED_DECISIONS](../../../../../docs/knowledge/research/chinhtinh-decisions-2/RECOMMENDED_DECISIONS.md) (AI recommendations, not activated) and the packets beside it |

This contract is separate from the M3 decision spec `M3-DFR/1` (`docs/planning/m3-domain-decisions.v1.json`). That spec and its pinned sha256 are unchanged, so the M3-D8 and M3-D8A records keep binding the same bytes.

A decision below becomes active only through the existing authority path (`authority.js`): an owner adoption record or an `AI_DELEGATED_DOMAIN_DECISION` record for `MDC-P2SETS/1`, pinned in `adoptionPins.json` and present, with its pin, on the trusted base (`origin/main`). On any other branch it stays inactive.

An active decision reaches only P2 palace-family units (wave 5) whose source unit is `READY_PENDING_DECISION` and lists the decision key in `blockers`. Such a unit's positive result is withheld (`UNRESOLVED`, `P2_DECISION_PENDING`) until every listed key is active. The unit encodes the members explicitly; the decision only authorises that encoding. A decision never turns `UNRESOLVED` into a negative.

## Statements

Each statement adopts one recommendation exactly as written in RECOMMENDED_DECISIONS, including every UNRESOLVED arm and every disclosure it lists.

| Statement | Decision id | Recommendation |
| --- | --- | --- |
| S1 | `P2-JI` | JI-B′: 吉 / 吉星 members 左輔, 右弼, 文昌, 文曲, 天魁, 天鉞, 天馬. 祿存 and listed main stars are the disclosed UNRESOLVED wider arm. The host and co-hosts never count. 化祿/化權/化科 stay under D-3. 無吉 follows the three-way rule. Requires `P2-KIAN`. GUI (貴) is not adopted. |
| S2 | `P2-SISHA` | SISHA-A with presence scope: 擎羊, 陀羅, 火星, 鈴星 in the palace itself. Opposite-palace or 三方 presence is UNRESOLVED. 空劫, 忌 and 諸殺 are not members. The J2:506 gradation is not collapsed. |
| S3 | `P2-SHA` | SHA-A narrowed: bare 殺 after 加/見/無/有/逢 = the 四殺 members; 七殺, 地空, 地劫, 劫殺 UNRESOLVED; inside a star list 殺 = 七殺; 兇殺, 惡殺, 諸殺, 耗殺 stay UNRESOLVED. Requires `P2-SISHA`. |
| S4 | `P2-XIANGSHENG-ZHI` | SZ-A′ + SZ-C′: 相生 decidable only at 寅 (木) for single-element stars; 有製 at J2:622 = 紫微/天府/天梁 present; 無製 UNRESOLVED; 少子 stays encoded. |
| S5 | `P2-HAO` | HAO-A: bare 耗 in a malefic list = 大耗 or 小耗, disjunctive, with the matched member and the HAO-B alternative disclosed. 破軍 is not 耗. |
| S6 | `P2-KONG` | KONG-A narrowed: bare 空 in a 羊陀火鈴 list = 地空; 空亡 = 地空 only at J2:639; 天空 at J2:642 with the alternative disclosed; 截路空亡/旬空 refused; J2:349, J2:671, J2:714 UNRESOLVED; KONG-B disclosed. |
| S7 | `P2-KIAN` | KIAN-A modified: bare tail 見 = presence in the host palace; result 見 excluded; named zones keep their scope; an adverse star only in the opposite palace or 三方 is disclosed or UNRESOLVED, never dropped. |
| S8 | `P2-J2-604` | H5-A modified: the J2:604 notice (必然絕祀, verbatim, attributed) on every Tử Tức reading, conditions UNRESOLVED, never excluding or dropped; luminary arms only for tu_tuc:thai_am and tu_tuc:thai_duong. |
| S9 | `P2-RECIPROCAL` | RC-B: the five listed reciprocal pair conflicts are shown together, attributed, CONTESTED, never netted, counts as stated; RC-C rejected. |

Tứ Hóa operands (D3) are not part of this contract; a P2 unit that needs them lists `MDC-D3/1#L-10`. Brightness lists `MDC-D1-D6/1#D1`.

No source is authenticated and no rights are cleared by this contract.
