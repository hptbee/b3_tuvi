# Tài Bạch batch 3: the Phá Quân entry and its Tử Vi pair (research packet)

**Scope.** This packet is research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). It is AI domain research by Claude (`claude-opus-5-5`). It records no human, expert or owner decision and no release. The earlier packets are not edited. The helpers come unchanged from `../v3-p2-tai-bach-units-2/lib.mjs`.

**Source.** Juan 2 財帛宮, pinned at LF sha256 `b824c61e…`. `build-units.mjs` re-reads every clause from the pinned file and checks that it occurs exactly once, verbatim, in its line.

| Unit | J2 | Clause | Condition | Own exclusion |
| --- | --- | --- | --- | --- |
| `P2:pha_quan:tai_bach:1` | 651 | 破軍在子午宮，多有金銀寶貝蓄積 | Phá Quân in Tài Bạch at Tý/Ngọ (branch stated) | End tail 加空劫極貧 (J2:652, EX-1) |
| `P2:pha_quan:tai_bach:2` | 652 | 紫微同先去後生 | Phá Quân + Tử Vi (Sửu/Mùi) | Same tail (EX-1) |
| `P2:tu_vi:tai_bach:3` | 634 | 破軍同先難後易 | Tử Vi + Phá Quân (Sửu/Mùi) | Co-host Phá Quân tail (CO-1, runs against 後易) |

## Exclusion

- **Không Kiếp.** Địa Không or Địa Kiếp in the host palace excludes the unit (host-gated, B3-ADJ-v1-016). This follows the P2 corpus identity for 空劫. The HOST_PLUS_OPPOSITE alternative makes an opposite-only Không/Kiếp APPLIES_UNDER_CONVENTION, which is not served.
- **CO-1 supporting-star arms (J2:653-660).** The own tail names only 空劫, so the arms keep their malefic halves:
  - Văn Khúc, Tả Phù, Hữu Bật or Lộc Tồn together with any of the six malefics EXCLUDES.
  - Any of those four alone is UNRESOLVED (家忌 / 耗忌).
  - Văn Xương, Kình Dương, Đà La, Hỏa Tinh and Linh Tinh carry brightness leaves (陷地/陷宮, D-1). These are UNRESOLVED.
- **Tử Vi mid-line qualifier.** 加羊陀火鈴空劫不旺 qualifies the Tử Vi opening only, as in the released `P2:tu_vi:tai_bach:1`.

## Files

| File | Role |
| --- | --- |
| `units.src.mjs` | Authored source |
| `build-units.mjs` | Builds the packet |
| `tai-bach-units-3.json` | Built packet |
| `witness-inputs.json` | Witness inputs, from `../v3-p2-tai-bach-units-2/tools/search-witnesses.mjs <this dir> --write` |
| `validate-tai-bach-3.mjs`, `validate-tai-bach-3.test.mjs` | Validator and its test |
