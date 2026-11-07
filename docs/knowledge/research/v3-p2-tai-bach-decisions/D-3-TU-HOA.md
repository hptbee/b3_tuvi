# D-3: Tứ Hóa binding (忌 / 權祿 / 化吉) in 財帛宮

> **Status: AWAITING OWNER.** AI-prepared research packet (Claude, claude-opus-5-5). This is not an owner decision, adoption, editorial verification or release. Any option marked "AI-preferred" is a research preference only and must not be read or cited as a decision. Source: Quanshu 紫微斗數全書 Juan 2 財帛宮, `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:633-662` (J2). The transcription is not authenticated and no rights are cleared. Inputs: AI blocker investigation H, audit J and VCD research G (working files outside the repository, base main `3e543071`, not independently re-verified here); inventory [`../v3-p2-tai-bach-inventory/`](../v3-p2-tai-bach-inventory/README.md).

## Question
Which Tứ Hóa table, if any, binds the operands 忌, 權祿 and 化吉 where they occur in Tài Bạch conditions and exclusion arms?

## Source lines (J2 財帛宮)
- J2:648 天相…廉貞同商賈生財，加羊陀火鈴空劫耗忌，成敗無積聚
- J2:638 化吉有巨萬家資
- J2:643 廉貞武曲同加權祿為富奢翁
- Supporting-star tails J2:654 (家忌; the Ming print reads 耗忌), J2:655 and J2:656 (耗忌)

## Options and consequences
| Option | Consequence for Tài Bạch |
| --- | --- |
| A. Status quo (OD-D3-TUHOA/v1: NO ADOPTION) | About 10 units are never served |
| B. Adopt the M3-D3 agreement table (a Hóa leaf holds only where every registered table agrees; disputed cells 庚 Khoa, 庚 Kỵ, 辛 Quyền, 壬 Khoa per `M3_DECISION_CONTRACT_D3.md:32`) | Thiên Tướng L648-1/-2/-4 execute on non-庚 charts with no tail star present, and Hóa Kỵ in Tài Bạch excludes. L637-4 and L644-6 still need [D-8](D-8-STAR-GROUPS.md); L643-4 also needs DSP-65 and the 廉貞武曲 reading; L638-2 化吉 still needs a set reading and stays blocked |
| C. Runtime table only (TABLE_RUNTIME) | All Hóa leaves determinate under one disclosed table |

Units dependent on D-3 (investigation H, C-1 and C-3): L648-1/-2/-4 (exclusion disjunct 忌); L635-2, L637-3, L637-4 and L644-6 (CO-1 supporting-star arms naming 耗忌); L638-2 and L643-4 (positive condition). Audit J H1 adds Tử Vi L634 天相同 (Tử Vi + Thiên Tướng pair), because the CO-1 Thiên Tướng tail contains 忌 and 耗.

## Current fail-closed behaviour
`schoolGuard` returns UNRESOLVED (TU_HOA_BINDING_UNRESOLVED) on every chart (`backend/src/knowledge/semantics/interpretationV3/applicability.js:138-145`). An OR containing 忌 is never NO_MATCH, so the exclusion withholds the unit on every chart.

## Notes for the owner
D-3 must not be inferred from the Mệnh scope. AI-preferred (research preference, not a decision): B, scoped explicitly to Tài Bạch exclusion arms, keeping 庚 fail-closed.
