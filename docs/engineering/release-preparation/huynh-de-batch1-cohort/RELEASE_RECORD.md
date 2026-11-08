# Huynh Đệ batch 1: release record

Branch `chinhtinh/huynh-de`, base `feature/chinhtinh`. **Merging this PR publishes** `P2:thien_phu:huynh_de:1`. It adopts no owner or domain decision and claims neither source authentication nor rights clearance.

| Unit | Token | Clause | Polarity | Outcome | Digest |
| --- | --- | --- | --- | --- | --- |
| `P2:thien_phu:huynh_de:1` | `v3u-UDI6dGhpZW5fcGh1Omh1eW5oX2RlOjE` | J2:560 天府有五人 (solo) | neutral | RELEASED | `deccd03e55e81ed67ff3e1f018535451630d3180fcacfdc94bd3f06929fec150` |
| `P2:tu_vi:huynh_de:1` | `v3u-UDI6dHVfdmk6aHV5bmhfZGU6MQ` | J2:554 紫微有倚靠年長之兄 (solo) | favourable | WITHHELD (no recorded decision) | `e975b5e9f96d8a56612149ece115ccc7faca972f9bc3cedde23c0043729c994b` |

Encoding: `docs/knowledge/research/v3-p2-huynh-de-units`. Release precondition H4 is met: the supporting-star lines J2:568-572 are CO-1 arms. Both units are solo openings under SCOPE-1 (D-8a S1). The packet is registered as family `huynhde1`.

## Reviews (all rounds disclosed)

Each review was done by a fresh Claude Code subagent:
- profile `claude-opus-editorial`, model `claude-opus-5-5`;
- given only `bundle.json` and `policy.md`.

The owner decides at merge whether this counts as an independent review (RELEASE_GOVERNANCE_V2 §3).

| Record | Digest | Decision | Reviewer agent | reviewedAt | Recorded |
| --- | --- | --- | --- | --- | --- |
| Thiên Phủ :1 | `deccd03e…` | approved (1 LOW) | `ab9988a59058d0f79` | 2026-11-08T03:07:16Z | ledger |
| Tử Vi :1 | `e975b5e9…` | approved (1 LOW) | `a35a78a4ef7d1513e` | 2026-11-08T03:07:19Z | `unrecorded-reviews/` |
| Tử Vi :1 (revision adding a DSP-05 note) | `d8ae062a…` | **rejected** (MEDIUM, unsupported_assertions: unregistered, unnamed source) | `afcbb19991e0b0248` | 2026-11-08T03:10:26Z | `unrecorded-reviews/` |

- **Re-emitted reports.** Both first-round reports were refused as `AI_REPORT_MALFORMED`: the findings used `note` in place of `text`/`locator`. My prompt caused this. Each reviewer re-emitted its own report, and I did not reformat either one.
- **Why Tử Vi :1 is withheld.** After its approval, I revised Tử Vi :1 to disclose the open CROSS_TEXT dispute DSP-05. That dispute says the J2 image must not be presented as the only reading (IZQA counts Huynh Đệ among Tử Vi's weak palaces). The revised digest was rejected. The ledger cannot hold an approval and a rejection on two digests without a REVISIONS lineage, so I took both reports out of the ledger. They are kept verbatim in `unrecorded-reviews/`. The record is served at its original content with no decision: WITHHELD.
- **Next step for Tử Vi :1.** The Lead must decide how DSP-05 is disclosed for this cell, for example by registering IZQA. The Nô Bộc release `P2:tu_vi:no_boc:1` is under the same DSP-05 and does not disclose it.

## Not authored

- **Tật Ách (whole palace).** J2:664 tells the reader to judge Tật Ách by Mệnh 落陷 / 化忌 and by the 廟旺落陷 of the Tật Ách stars. That makes every Tật Ách unit depend on D-1 and D-3, so it is SECTION_SCOPE and no unit was authored. The Lead or owner must decide.
- **Other Huynh Đệ entries.** Every other host entry carries a grade clause, except Thiên Tướng (bare 見殺) and Thất Sát (主孤克 against its branch clause). The pair clauses fail on a co-host grade clause or a contradictory reciprocal count. See the packet README.
