# Tài Bạch batch 1: P2 co-host units (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). AI domain research by Claude (`claude-opus-5-5`). It records no human, expert or owner decision and no release. Frozen Ref001 packets are not edited.

**Source.** Juan 2 財帛宮, `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (LF sha256 `b824c61e…`). Every clause and the J2:648 tail are re-read from the pinned file by `build-units.mjs`; nothing is retyped.

| Unit | J2 | Clause | Host + cohost | Branches (engine) | Exclusion |
| --- | --- | --- | --- | --- | --- |
| `P2:tu_vi:tai_bach:1` | 635 | 天府同富足終身保守 | Tử Vi + Thiên Phủ | Dần/Thân | none stated |
| `P2:thien_phu:tai_bach:1` | 643 | 紫微同巨積 | Thiên Phủ + Tử Vi | Dần/Thân | none stated |
| `P2:tu_vi:tai_bach:2` | 634 | 天相同財帛蓄積 | Tử Vi + Thiên Tướng | Thìn/Tuất | J2:648 tail through CO-1 |
| `P2:thien_tuong:tai_bach:1` | 648 | 紫微同財氣橫進 | Thiên Tướng + Tử Vi | Thìn/Tuất | J2:648 tail through EX-1 |

All four are FAVOURABLE, domain WEALTH, timing NATAL.

## Attachment

- **Own entry.** A `X同…` clause belongs to the entry it is written in. The host is the entry star; the cohost is X. This follows P2:vu_khuc:thien_di:2 and P2:that_sat:thien_di:2 (R-P2-1, `v3-domain-rulings-p1/P2_RULINGS.md`).
- **Same direction.** Each pair is read from both entries, and both readings are favourable (天府同富足終身保守 / 紫微同巨積; 天相同財帛蓄積 / 紫微同財氣橫進). The readings are shown per selected star and never netted.
- **Mid-entry qualifiers.** 加羊陀火鈴空劫不旺 (J2:634) and 見羊陀火鈴空劫有成敗 (J2:643) follow the entry openings 紫微豐足倉箱 and 天府富足 directly, so they qualify those openings. Under CO-1 a pair sub-clause governs its pair, so neither qualifier is an exclusion of a pair unit here.

## The J2:648 tail (fail-closed)

The tail is 加羊陀火鈴空劫耗忌，成敗無積聚. It is encoded as one tree for units 3 and 4:

- **Named malefics.** Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không or Địa Kiếp in Tài Bạch exclude.
- **忌.** 忌 is Hóa Kỵ (J2:664 化忌; as P2S:ta_phu:tai_bach:2). Hóa Kỵ in Tài Bạch excludes.
- **耗 has no fixed referent.** It may be 大耗, 小耗 or 破軍化耗 (see the Ref001 README). When any candidate referent (Đại Hao, Tiểu Hao, Phá Quân) is in Tài Bạch, the arm is UNRESOLVED. It is never dropped and never guessed. With none of them present, 耗 is absent under every reading.
- **Alternatives.** The recorded alternatives are B3-ADJ-v1-016 HOST_PLUS_OPPOSITE (an opposite-palace malefic is UNRESOLVED) and EX-1 NO_TAIL (unit 4) or CO-1 REPORT_BOTH (unit 3). Where an alternative changes the result, the unit is convention-dependent, and the public runtime serves nothing.

**Why unit 3 takes the tail.** Thiên Tướng's tail is a co-hosting star's clause whose trigger is met and whose verdict (成敗無積聚) runs against 財帛蓄積. CO-1 is the retained convention, so the tail withholds unit 3.

## Not authored

Thất Sát has no entry in J2:633-662. A Thất Sát selection in Tài Bạch therefore shows the neutral unavailable message. The other Tài Bạch clauses stay WITHHELD; see the independent audit matrix, which is not part of this packet.

## Files

- **`units.src.mjs`** is the authored input.
- **`build-units.mjs`** (`--write` / `--check`) builds `tai-bach-units.json`.
- **`tools/search-witnesses.mjs`** finds real engine-cast witnesses. It records `witness-inputs.json`: each case has a role, the input, the observed facts and the observed result.
