# Huynh Đệ batch 1: two solo entry openings with the CO-1 supporting-star arms (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). This is AI domain research by Claude (`claude-opus-5-5`). It is not a human, expert or owner decision and it is not a release. Helpers come from `../v3-p2-palace-units-lib/lib.mjs`. Witnesses are produced by `tools/search-witnesses.mjs --write`, a solo-opening variant of the shared tool.

| Unit | J2 | Clause | Seat | Exclusion |
| --- | --- | --- | --- | --- |
| `P2:tu_vi:huynh_de:1` | 554 | 紫微有倚靠年長之兄 | Tử Vi alone (Tý/Ngọ) | own tail 加羊陀火鈴空劫克害有則欠和 (EX-1) + CO-1 arms |
| `P2:thien_phu:huynh_de:1` | 560 | 天府有五人 | Thiên Phủ alone (Sửu/Mão/Tỵ/Mùi/Dậu/Hợi) | own tail 見羊陀火鈴空劫只二人 (EX-1) + CO-1 arms |

## Seat conditions

Both openings are solo-scoped under D-8a S1 (SCOPE-1):
- When the host shares the palace with a co-host that its entry reads in its own pair clause, the opening does not apply.
- When the host shares it with a co-host that its entry does not read, the result is UNRESOLVED. For Tử Vi that is Tham Lang or Thất Sát; for Thiên Phủ it is Vũ Khúc.

## Release precondition H4

The supporting-star lines J2:568-572 are encoded as CO-1 arms:
- **Văn Xương / Văn Khúc (J2:568).** UNRESOLVED. The line gives its own sibling count and has grade leaves (R-GRADE, D-1).
- **Tả Phù / Hữu Bật (J2:569-570).** UNRESOLVED. Each line gives its own sibling count.
- **Lộc Tồn (J2:571).** UNRESOLVED. The line has a bare 殺 and the undefined 相生.
- **Kình Dương / Linh Tinh (J2:572).** Subsumed by the six-malefic end tail.

## Filter re-checks (shortlist batch 49 re-verified)

- **Grade clauses.** Neither host entry has a 廟/旺/陷 grade clause.
- **Tail operands.** Neither tail has a 耗, 忌 or 空亡 operand.
- **Pairs.** No pair is fabricated.

## Not taken

- **Other host entries.** Every other host entry of 兄弟宮 has a grade clause (D-1), except two:
  - Thiên Tướng: the bare 見殺 fails closed.
  - Thất Sát: the opening 主孤克 runs against its own branch clause.
- **Pair clauses of these two entries.** Each pair hits at least one of these:
  - a co-host grade clause (破軍入廟 or 廉貞入廟);
  - a bare 殺 (天相見殺全無);
  - a reciprocal count contradiction (天府同三人 against 紫微同加左右昌曲有六七人).

## Files

- `units.src.mjs`
- `build-units.mjs`
- `huynh-de-units.json`
- `witness-inputs.json` (14 engine casts)
- `tools/search-witnesses.mjs`
- `validate-huynh-de.mjs` and its test

The packet is registered by `backend/scripts/registerPalaceUnits.mjs` (family `huynhde1`, compiler wave 5).
