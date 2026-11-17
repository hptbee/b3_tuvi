# Phutinh Sources Wave 12 — Adversarial Audit & Gap Discovery

Wave 12 adds **46** verified `SOURCE_RESEARCHED` supporting-star × functional-palace cells (`BLOCKED_WITH_EVIDENCE` pending rights, edition authentication, group/conditional formalization, or temporal scope adjudication), advancing campaign coverage from `418/948` to **`464/948`**.

## Breakdown by Provenance Stream

| Stream | Cells | Description |
| --- | ---: | --- |
| `A1_CH4_15` | 30 | Chapters 4–15 subsections, Phu giai couplets, body co-star clauses, Chapter 15 preliminary bullets (excluding P0-retracted `hong_loan:no_boc`). |
| `A2_CH4_19_23_PT3` | 11 | Chapter 4 `Thân cư Quan Lộc` (`tang_mon:quan_loc`), Chapter 19 `19.2.1` flanking (`FLANKING_GIAP_CUNG_NOT_OCCUPATION`), Chapter 23.3 symbolic anatomy (`Mệnh/Tật Ách`), Part III `3.2.35` (`tang_mon:phu_mau`). |
| `A_CROSS_PALACE_SCAN` | 4 | Cross-palace & collective `Tam Không` disclosures (`thien_khong:phuc_duc` `6.1.44`, `co_than:menh` `14.37`, `thien_khong:huynh_de` `15.2.46`, `tang_mon:no_boc` `Pt3.3.2.30`). |
| `B_CLASSICAL_AUDIT` | 1 | Unindexed classical excerpt clause in [`qa-am-excerpt.txt`](../knowledge-first-batch-10/qa-am-excerpt.txt#L5) (`bach_ho:phu_mau`). |
| **Total** | **46** | Strictly ASCII manifest (`OD-SRC-TB-01` compliant); **0** P0-retracted overrides; **0** overlaps with Wave 11. |

## Adversarial Audit Quarantines & Rejections

Preserved explicitly in `sources.authored.json#quarantinedOrRejectedCandidates`:
- `hoa_cai:no_boc`, `hong_loan:no_boc`: P0 audit retractions preserved (`SOURCE_RESEARCHED: false`).
- `quan_phu_1ee7:menh` (`4.2.22`/`4.2.24`): ambiguous `Phủ` token rejected.
- `hi_than:dien_trach` (`7.50`), `hi_than:huynh_de` (`15.2.45`): bare `Hỉ` already attributed to `thien_hy` in Wave 11; double-counting rejected.
- `thien_dieu:no_boc` (`6.3` chart commentary p. 274): illustrative case-chart commentary quarantined.
- `quoc_an:dien_trach`, `quoc_an:tai_bach` (`19.1.1` p. 229): `Ấn` glossed explicitly by Tân Biên as `Thiên Tướng`, not `Quốc Ấn`.

## Verification

```bash
node docs/knowledge/research/phutinh-sources-wave12/build.mjs --check
node docs/knowledge/research/phutinh-sources-wave12/validate.mjs
python docs/knowledge/research/phutinh-sources-wave12/verify-from-pdf.py --pdf /path/to/Tu-vi-dau-so.pdf
```
