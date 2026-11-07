# D-1 / Q-BR-01: brightness operands in 財帛宮

> **Status: AWAITING OWNER.** AI-prepared research packet (Claude, claude-opus-5-5). This is not an owner decision, adoption, editorial verification or release. Any option marked "AI-preferred" is a research preference only and must not be read or cited as a decision. Source: Quanshu 紫微斗數全書 Juan 2 財帛宮, `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:633-662` (J2). The transcription is not authenticated and no rights are cleared. Inputs: AI blocker investigation H, audit J and VCD research G (working files outside the repository, base main `3e543071`, not independently re-verified here); inventory [`../v3-p2-tai-bach-inventory/`](../v3-p2-tai-bach-inventory/README.md).

## Question
Which brightness profile, if any, evaluates the grade words 入廟 / 廟旺 / 旺宮 / 陷宮 / 陷地 in the Tài Bạch section? Narrow sub-question for J2:651: is the seat label in 辰戌旺宮 appositive (branch-only) or restrictive?

## Source lines (J2 財帛宮)
- J2:637 太陽入廟豐足 / 陷宮勞碌不遂
- J2:641 陷宮先難後易
- J2:644 太陰入廟富足倉箱 / 陷宮成敗不聚
- J2:645 貪狼廟旺橫發 / 陷地貧窮
- J2:649 天梁…入廟上等富貴 / 陷宮辛勤
- J2:651 辰戌旺宮亦財盛 / 陷宮破不祖聚
- Grade-gated pair clauses: J2:636 太陰同陷宮成敗; J2:647 太陽同入廟守見成家計

Existing packets for the same operand: `OD_D1_D6_BRIGHTNESS_DECISION.md`, `M3-D1-D6.adoption.proposed.json` (PROPOSED, not adopted) and PR #387 `OWNER_DECISION_PACKET_D1_BRIGHTNESS.md`.

## Options and consequences
| Option | Consequence for Tài Bạch |
| --- | --- |
| A. Adopt one approved profile (W2, T1 or RT) | Every grade leaf becomes determinate under the disclosed profile; the units below can proceed to authoring and AI editorial verification |
| B. Agreement-only mode (a leaf holds only where all registered profiles agree) | Determinate at agreed seats, UNRESOLVED at disputed seats. Investigation H reports that every witness grades Phá Quân 廟 at Tý/Ngọ and the Chinese witnesses grade it 旺 at Thìn/Tuất (not re-verified here) |
| C. Status quo (no profile) | Every brightness leaf stays UNRESOLVED; nothing below is served |

Units blocked by D-1. Their grade-keyed adverse clauses are encoded as exclusion or CO-1 arms, for example 陷宮破不祖聚 (J2:651):
- `P2:pha_quan:tai_bach:1` (solo Phá Quân), `P2:pha_quan:tai_bach:2` and `P2:tu_vi:tai_bach:3` (Phá Quân + Tử Vi pair). These were proposed in PR #416, which was closed (withdrawn) without merge.
- `P2:thai_am:tai_bach:1`, `P2:thai_am:tai_bach:2`, `P2:thien_luong:tai_bach:1` and `P2:tham_lang:tai_bach:1`. These ids appear in no file on main or in PRs #413, #416 and #418, so their host configuration is UNKNOWN in [STATUS.md](STATUS.md).
- Inventory clause units with a brightness dependence (investigation H and `matrix.json`): L637-1/-2/-4/-5, L644-1/-2/-4, L645-1/-2, L647-1, L649-1/-2, L651-2 and L636-4. The brightness-gated opposite reciprocals also need [CO-1](CO-1-OPPOSITE-RECIPROCALS.md).

## Current fail-closed behaviour
No approved profile exists. Every brightness leaf evaluates UNRESOLVED, so a unit whose condition or exclusion contains one is withheld on every chart. Selecting the star shows the neutral unavailable message unless another released unit for that star in Tài Bạch applies.

## Notes for the owner
The ruling should be one cross-palace adoption consistent with the Mệnh and Quan Lộc D-1 rulings, not a per-palace one. AI-preferred (research preference, not a decision): option B, with 辰戌旺宮 read as appositive and disclosed.
