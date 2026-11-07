# D-5 S3: Vô Chính Diệu main-star borrowing in Tài Bạch

> **Status: AWAITING OWNER.** AI-prepared research packet (Claude, claude-opus-5-5). This is not an owner decision, adoption, editorial verification or release. Any option marked "AI-preferred" is a research preference only and must not be read or cited as a decision. Source: Quanshu 紫微斗數全書 Juan 2 財帛宮, `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:633-662` (J2). The transcription is not authenticated and no rights are cleared. Inputs: AI blocker investigation H, audit J and VCD research G (working files outside the repository, base main `3e543071`, not independently re-verified here); inventory [`../v3-p2-tai-bach-inventory/`](../v3-p2-tai-bach-inventory/README.md).

## Question
When Tài Bạch has no main star, may the main stars of the opposite palace (Phúc Đức) be read into Tài Bạch?

## Source lines
J2:633-662 (財帛宮) has no 無正曜 / 無星 / 空宮 / 借 statement. The only borrowing text found in J2 is J2:602, which concerns Tử Tức child count, not Tài Bạch. V1 p.18 is a general rule quoted second-hand and is not adopted. Details: [VCD.md](VCD.md).

## Options and consequences
| Option | Consequence |
| --- | --- |
| A. Adopt D-5 S3 for Tài Bạch | Borrowed Phúc Đức main-star readings could be authored for the 24 VCD configurations, attributed to the adopted rule and not to J2 |
| B. Status quo (S3 WITHHELD) | No borrowing; main-star selection on a VCD chart shows the neutral unavailable message |

## Current fail-closed behaviour
D5-S3 is WITHHELD. `d5VoChinhDieu.js:18` and `:23` place tai_bach under D5-S3, asserted by `domainContractsD245.test.mjs:487`; `docs/planning/adoption/` has no D-5 record. The public chart readings loop only over chính tinh and expose no VCD field.
