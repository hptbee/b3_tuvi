# Supporting Stars Wave 14 Source Exhaustion & Classical Sweep Packet

- **Schema:** `b3.phutinh-sources-wave14/1`
- **Baseline:** `473/948 SOURCE_RESEARCHED` (Wave 13 `#727`) -> **+0 net new `SOURCE_RESEARCHED` (`473/948`), `475/948` verified `NO_SOURCE` (`EXHAUSTED_ZERO_LEGITIMATE_HITS`)**
- **Governance:** `sourceAuthentication: "UNRESOLVED"` · `rights: "UNRESOLVED"` · `editorialRelease: "WITHHELD"` · `expertVerified: false` · `odSrcTb01AsciiOnly: true`

## Why Wave 14 Records Corpus Exhaustion at `473/948`

Instead of forcing ungrounded or homonymous claims to manufacture a nominal `500/948` score, Wave 14 executes an exhaustive, independently verified sweep across all remaining **`475` `NO_SOURCE` cells**:

1. ***Tân Biên* Ch 3, 11, 16–23 (`pp. 33–51, 181–189, 225–247`):** Verified via `pypdf` (`27` near-misses pinned by page, line range, and SHA-256 hash). Zero unresearched valid hits; remaining mentions are group definitions lacking palace anchors (`3.36`, `3.44`, `3.63`), generic `phúc tinh / cứu tinh` framing (`p. 181`), birth-hour taboos (`Ch 21.1.2–3`), Nạp Âm tables (`Ch 22`), or temporal `vận hạn` symbolism (`Ch 23.1`).
2. ***Tân Biên* Ch 4–15 & Part III Ch 1–6 (`pp. 52–224, 248–277`):** Full `277`-page sweep accounts for all **`475/475` `NO_SOURCE` cells** with zero duplication vs `473` `SOURCE_RESEARCHED` cells, preserving the `-2` P0 retractions (`hoa_cai:no_boc`, `hong_loan:no_boc`) and logging `12` trap disproofs (`S2_W14_TRAP_01..09`, `S2_W14_PART3_01..03`, `48` PDF locator hashes verified): e.g. `11.2.1` bare `Tướng` = `Thiên Tướng`, `4.2.10` `Đẩu Ngưu` constellation != `Đẩu Quân`, `4.2.1` `Tử, Phủ` = `Tử Vi + Thiên Phủ`, `Pt3.5.2` funeral symbolism at death `Hạn`.
3. **Committed Classical *Toàn Thư* / `W1` (`v1_f0074–0083`, `v2_f0064L–0068L`, `v2_f0100R–0118L`, `J2`, `J3`, `WS1/2`, `QA`, `Fāwēi`) & PR `#722–#726` Cross-Corpus:** `0` unconditional new `NO_SOURCE` closures beyond Wave 13. Proves all **`20` remaining `NO_SOURCE` tuples in `RF-P3-non31-w1-untapped-minor-stars` (`HANDOFF_ANTI_2_WAVE2.md`) are invalid** because `w1_tongyuan_H.txt#L78` (`四殺遷移父母宮身危祖蕩`) names solely **`四殺`** (`Kình/Đà/Hỏa/Linh`), confirms `0` hits for `恩光天貴`, `天廚`, `地空`, and `9` extra *Jielan* TOC stars on `v1_f0074–0083`, classifies `v2_f0064L–0068L` / `v2_f0100R–0118L` as decadal `大限` transits, and preserves all homonym & `CC BY-NC-SA 4.0` / `2016` / `VII-3-157` quarantines.

## Files

- [sources.authored.json](./sources.authored.json) — Strictly ASCII (`OD-SRC-TB-01`) exhaustion & verification manifest (`475` cells, `27` S1 near-misses, `12` S2 trap disproofs, `27` S3 classical LF-SHA-256 spans)
- [build.mjs](./build.mjs) & [cells.generated.json](./cells.generated.json) — Deterministic cell builder/verifier (`--check` / `--write`)
- [verify-from-pdf.py](./verify-from-pdf.py) — Metadata, classical LF-SHA-256, and PDF span SHA-256 verifier
- [validate.mjs](./validate.mjs) & [validate.test.mjs](./validate.test.mjs) — Research CI validators

## Verification

```sh
node docs/knowledge/research/phutinh-sources-wave14/build.mjs --check
node docs/knowledge/research/phutinh-sources-wave14/validate.mjs
node --test docs/knowledge/research/phutinh-sources-wave14/validate.test.mjs
python docs/knowledge/research/phutinh-sources-wave14/verify-from-pdf.py --metadata-check
```
