# Điền Trạch batch 4: release record

Branch `chinhtinh/remaining-dien-trach`, base `feature/chinhtinh`. **Merging this PR publishes** `P2:thien_co:dien_trach:1` and `P2:thien_phu:dien_trach:1`. It adopts no owner or domain decision and claims neither source authentication nor rights clearance.

| Unit | Token | Clause | Polarity | Outcome | Digest |
| --- | --- | --- | --- | --- | --- |
| `P2:thien_co:dien_trach:1` | `v3u-UDI6dGhpZW5fY286ZGllbl90cmFjaDox` | J2:767 天機退祖新創置 (solo) | mixed | RELEASED | `f30b62de1bf329a2cab94f76ac27e7e877443bb97e7d6917a851d91329234d34` |
| `P2:thien_phu:dien_trach:1` | `v3u-UDI6dGhpZW5fcGh1OmRpZW5fdHJhY2g6MQ` | J2:773 天府田園茂盛，守祖自置旺相 (solo) | favourable | RELEASED | `b0fcd0e5591ff142b8a1985df08a14ee995c51a5ddc72d208f56af22a479494c` |
| `P2:tu_vi:dien_trach:1` | `v3u-UDI6dHVfdmk6ZGllbl90cmFjaDox` | J2:766 紫微茂盛自置旺相 (solo) | favourable | WITHHELD (approval not recorded; defect) | `5aa671119646d2f398b2354b5508a1f67b333976329eb87d5ede80d6f07d0360` |
| `P2:thien_luong:dien_trach:1` | `v3u-UDI6dGhpZW5fbHVvbmc6ZGllbl90cmFjaDox` | J2:778 天機同不見羊陀火鈴空劫，終有田宅 (pair) | favourable | WITHHELD (approval not recorded; defect) | `36fbf4f1ec5bd1a9b4724d404a4220854442d0cb0a528bd5d7513e75a332caf0` |

Encoding: `docs/knowledge/research/v3-p2-dien-trach-units-4` (family `dientrach4`). Release precondition H4 is met: J2:780-787 are CO-1 arms.

## Reviews (all rounds disclosed)

Each review was done by a fresh Claude Code subagent (profile `claude-opus-editorial`, model `claude-opus-5-5`) given only `bundle.json` and `policy.md`. The owner decides at merge whether this counts as an independent review (RELEASE_GOVERNANCE_V2 §3).

| Record | Digest | Decision | Reviewer agent | reviewedAt | Recorded |
| --- | --- | --- | --- | --- | --- |
| Thiên Cơ :1 | `f30b62de…` | approved (0 LOW) | `ac2bbcca368f90e38` | 2026-11-08T10:05:59Z | ledger |
| Thiên Phủ :1 | `b0fcd0e5…` | approved (1 LOW) | `ac500d1c932676874` | 2026-11-08T10:06:46Z | ledger |
| Tử Vi :1 | `5aa67111…` | approved (1 LOW) | `acb181ccc35e8fe63` | 2026-11-08T10:05:40Z | `unrecorded-reviews/` |
| Thiên Lương :1 | `36fbf4f1…` | approved | `a1784cd6fcab34089` | 2026-11-08T10:06:08Z | `unrecorded-reviews/` |

- **Re-emitted reports.** The Thiên Cơ and Thiên Phủ reports were first refused as `AI_REPORT_MALFORMED`: findings used `note` in place of `text`/`locator`. Each reviewer re-emitted its own report with the decision and content unchanged. The authoring agent did not reformat either one.
- **Why Tử Vi :1 and Thiên Lương :1 are withheld.** The bundle's serving rules say a relation disclosure must not quote an unreleased peer. The Thiên Lương reviewer flagged this. Thiên Lương :1's `relationNoticeVi` quotes J2:767 天梁同有置晚年富, and Tử Vi :1's quotes the unreleased pair clauses 破軍同退祖 and 天相同有見成家業. Both records break that rule, so their approvals are not recorded; the reports are kept verbatim in `unrecorded-reviews/`. Each record stays at its current content with no decision: WITHHELD. The fix is a REVISIONS-n successor that names the peer without quoting it, with a fresh review. Thiên Cơ :1 and Thiên Phủ :1 name co-host stars only and quote no unreleased clause in `relationNoticeVi`.
- **Precedent noted.** The released batch-3 `P2:thien_tuong:dien_trach:1` quotes the unreleased co-host clause 天相同有見成家業，得左右昌曲 in its relation notice. It is not demoted here; the Lead should decide whether it needs a REVISIONS successor.

## Not authored

See the packet README: Thái Dương, Vũ Khúc, Thái Âm, Tham Lang and Cự Môn are blocked by D-1; Thiên Đồng by D-3 (空忌); Phá Quân by 耗忌; Thất Sát has no entry.
