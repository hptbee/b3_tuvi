# Tài Bạch batch 2: P2 solo entry openings (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). This is AI domain research by Claude (`claude-opus-5-5`). It records no human, expert or owner decision and no release. Earlier packets, including `v3-p2-tai-bach-units`, are not edited.

**Source.** The source is Juan 2 財帛宮, `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (LF sha256 `b824c61e…`). `build-units.mjs` re-reads every clause from the pinned file, and a clause that is not verbatim and unique in its line fails the build.

| Unit | J2 | Clause | Solo branches | Own exclusion |
| --- | --- | --- | --- | --- |
| `P2:tu_vi:tai_bach:2` | 634 | 紫微豐足倉箱 | Tý/Ngọ | mid-line 加羊陀火鈴空劫不旺 (source-stated) |
| `P2:thien_co:tai_bach:1` | 636 | 天機勞心費力生財 | Tý Sửu Tỵ Ngọ Mùi Hợi | end tail 加羊陀火鈴空劫一生有成有敗 (EX-1) |
| `P2:thien_dong:tai_bach:1` | 640 | 天同白手生財晚發 | Mão Thìn Tỵ Dậu Tuất Hợi | end tail 加四殺空劫或九流人生財成家 (EX-1; 四殺 = 羊陀火鈴, J2:580) |
| `P2:cu_mon:tai_bach:1` | 646 | 巨門白手生財成家，宜鬧中取，氣高之人橫破 (whole, adverse limb kept) | Tý Thìn Tỵ Ngọ Tuất Hợi | end tail 加羊陀火鈴空劫破財多端 (J2:647, EX-1) |

## Encoding

- **Condition (SCOPE-1, REPLACE).**
  - The host must be the only main star in Tài Bạch (`host_stars` exact).
  - A co-host for which the host entry has its own pair clause is governed by that clause, so the opening does not apply.
  - A co-host for which the entry has no clause stays UNRESOLVED: Tử Vi + Tham Lang, and Thiên Đồng + Thái Âm.
  - The ADD alternative is computable. DIRECTIONAL is disclosed as not computable.
- **Exclusion, own part.** The six malefics Kình, Đà, Hỏa, Linh, Địa Không and Địa Kiếp in the host palace, host-gated by B3-ADJ-v1-016. The HOST_PLUS_OPPOSITE alternative makes an opposite-only malefic APPLIES_UNDER_CONVENTION, which is never served.
- **Exclusion, CO-1 supporting-star arms of J2:653-656 (`lib.mjs`).** Each arm withholds only when its star is in Tài Bạch.
  - Văn Xương 陷地: a brightness leaf (D-1), UNRESOLVED.
  - Văn Khúc 家忌: UNRESOLVED.
  - Tả Phù / Hữu Bật 耗忌: UNRESOLVED.
  - Lộc Tồn 耗忌: UNRESOLVED.
  - The malefic halves of these arms and J2:657-660 are subsumed by the six-malefic exclusion.

## Files

- `lib.mjs`: shared tree helpers, the CO-1 arms and the packet builder. Later Tài Bạch packets import it unchanged.
- `units.src.mjs`: the authored input.
- `build-units.mjs`: regenerates the packet with `--write`, or verifies it with `--check`.
- `tai-bach-units-2.json`: the generated packet.
- `tools/search-witnesses.mjs <packet-dir> [--write]`: finds real engine-cast witnesses, one per role, with expected results fixed in advance. It writes `witness-inputs.json`.
- `validate-tai-bach-2.mjs` and `validate-tai-bach-2.test.mjs`: the research-CI validator and its test.
