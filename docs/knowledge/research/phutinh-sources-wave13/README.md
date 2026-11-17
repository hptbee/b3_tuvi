# Phutinh Sources Wave 13 — PR #722 Integration & Remaining Group Discovery

Wave 13 adds **9** verified `SOURCE_RESEARCHED` supporting-star × functional-palace cells (`BLOCKED_WITH_EVIDENCE`), advancing operational coverage from `464/948` (Wave 12) to **`473/948`**.

## Breakdown by Provenance Stream

| Stream | Cells | Description |
| --- | ---: | --- |
| `B_CLASSICAL_PR722_INTEGRATION` | 5 | Unindexed Ming `W1` primary passages from [PR #722](../../../engineering/classical-source-research/evidence-candidates-and-handoffs-v1/README.md): [`w1_juan3_f79_C.txt`](../knowledge-wave-3/temporal/w1_juan3_f79_C.txt#L8-L9) (`thien_hy:phu_the`) and [`w1_juan5a_I.txt`](../knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt#L72-L75) `〈論小兒命〉` (`bac_si:menh`, `thanh_long:menh`, `tu_phu:menh` — first contextual witness for `tu_phu`, and `quan_phu_1ee7:menh` via unambiguous Han `官府`). |
| `C_TAN_BIEN_GROUP_SCAN` | 4 | Author-defined `Lục Bại` / `Bại tinh` group avoidance (`Ch 19.5 -> Ch 19.1` `Phú cục` governing `Mệnh` and `Điền, Tài`, bound by explicit `Ch 1.8.11`, `Ch 3.27–3.29`, `Ch 4.2.24` 6-star enumerations): `tieu_hao:dien_trach`, `bach_ho:tai_bach`, `thien_khoc:tai_bach`, `thien_hu:tai_bach`. |
| **Total** | **9** | Strictly ASCII manifest (`OD-SRC-TB-01` compliant); **0** P0-retracted overrides; **0** overlaps with Waves 1–12; **0** homonym or quarantine violations. |

## Enrichments, Restorations & Guardrails Tracked Outside New-Cell Count

- **NAJ `W1 卷之四` primary restorations:** [`w1_juan4_restorations_wave13.txt`](../knowledge-wave-13/w1_juan4_restorations_wave13.txt) preserves `van_khuc:phuc_duc` (`v2_f0025 L`, omitted in `WS2`/`DJ2:806-807`) and `thien_ma:phu_the` (`v2_f0006 L5-6`, disentangled from `DJ2:598` fusion with `Thiên Khôi/Việt`).
- **PR #722 existing-cell enrichments (`48` blocked + `31` ready/withheld/released):** Recorded in [PR #722 and semantic audit Wave 13](../../../engineering/supporting-campaign/contextual-wave-13/pr722-and-semantic-audit-wave13.json) without double-counting `SOURCE_RESEARCHED`.
- **19 Quarantined / Rejected entries:** Preserves `-2` P0 retractions (`hoa_cai:no_boc`, `hong_loan:no_boc`), all `7` PR #722 homonym/IP guardrails (`天空` = `dia_khong`, `兩重華蓋`, `武曲寡宿`, `台輔/三台/八座`, `an_quang/thien_quy` Toàn Thư silence, `Renhuai123` `CC BY-NC-SA 4.0` IP quarantine, `tieu_hao` absent / noun `官府`), and `12` Tân Biên adversarial rejections/quarantines (`3.84`, `8.37`, `11.2.14`, `11.2.22-23`, `13.3.46`, `18.2`, `Pt3.3.2.29-30`, etc.).

## Verification

```bash
node docs/knowledge/research/phutinh-sources-wave13/build.mjs --check
node docs/knowledge/research/phutinh-sources-wave13/validate.mjs
python docs/knowledge/research/phutinh-sources-wave13/verify-from-pdf.py --pdf /path/to/Tu-vi-dau-so.pdf
```
