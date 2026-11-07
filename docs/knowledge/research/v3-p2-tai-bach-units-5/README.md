# Tài Bạch batch 5: the Thiên Phủ solo opening (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`); AI domain research by Claude (`claude-opus-5-5`); no human, expert or owner decision and no release. Earlier packets are not edited; helpers come unchanged from `../v3-p2-tai-bach-units-2/lib.mjs`.

| Unit | J2 | Clause | Solo branches | Exclusion |
| --- | --- | --- | --- | --- |
| `P2:thien_phu:tai_bach:2` | 643 | 天府富足 | Sửu Mão Tỵ Mùi Dậu Hợi | mid-line qualifier 見羊陀火鈴空劫有成敗 (six malefics, host-gated B3-ADJ-v1-016) and the CO-1 supporting-star arms J2:653-656 |

- **What changed.** Audit J (finding M3) rejected this unit only because the zone of the bare 見 was unresolved. That zone is B3-ADJ-v1-016, one of the 11 D8-REG ids the owner adopted in M3-DFR-D8/1 S1 (`docs/planning/adoption/M3-D8.adoption.json`). Its registered alternative HOST_PLUS_OPPOSITE is generated: an opposite-only malefic gives APPLIES_UNDER_CONVENTION (not served). No tam phương alternative is registered (D8-AM2), so none is evaluated. S3 (D8-L-AGREE/2) is not used: the unit carries no packet-local ruling.
- **Condition.** SCOPE-1 REPLACE: Thiên Phủ can co-host only Tử Vi, Vũ Khúc and Liêm Trinh, and the entry has its own clause for each, so the opening is solo-scoped with no UNRESOLVED pair arm.
- **No grade key.** The Thiên Phủ entry has no 廟 / 陷 clause; R-GRADE / D-1 do not reach the unit (only the CO-1 Văn Xương arm, which is UNRESOLVED).
- **Not authored** (`notAuthored`): the adverse qualifier as its own served unit (it is kept as the exclusion), and 廉貞武曲同加權祿為富奢翁 (D-3).

Files: `units.src.mjs`, `build-units.mjs`, `tai-bach-units-5.json`, `witness-inputs.json` (from `../v3-p2-tai-bach-units-2/tools/search-witnesses.mjs <this dir> --write`), `validate-tai-bach-5.mjs` and its test.
