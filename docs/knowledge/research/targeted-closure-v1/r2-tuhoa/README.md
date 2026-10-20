# R2: Tứ Hóa critical cells (targeted closure)

R2 asked whether there is any new, reproducible evidence on 辛權, 壬科 and 庚科 / 庚忌 beyond the inherited A2 packet, and whether that evidence changes the outcome.

- [R2_TUHOA.md](R2_TUHOA.md): narrative and the challenge to `P-VN-EDITORIAL`.
- [FINDINGS.json](FINDINGS.json): for each cell, the inherited outcome, the new evidence, the challenge result and the state.

## Outcome

| Cell | Pass outcome | VN selection | Confidence |
| --- | --- | --- | --- |
| 辛權 | `NO_NEW_EVIDENCE` (rationale correction: premise P3 retracted) | 太陽 (unchanged) | MEDIUM (strengthened). HIGH would apply only in VN-convention scope and is left to the Lead. |
| 壬科 | `NO_NEW_EVIDENCE` (corroboration only) | 左輔 (unchanged) | MEDIUM |
| 庚科 / 庚忌 | `NEW_EVIDENCE_CHANGES_OUTCOME` (confidence, states, new alternative `P-VN-THIEN-LUONG-CANH`) | 太陰 / 天同 (unchanged) | HIGH → MEDIUM |

**Review revision.** The Lead's review (V1-M1, V1-M2, minor) changed the packet in four ways:
- **One lineage, not three.** The three new manuals now count as one Thiên Lương lineage: TL itself, plus HTHC and LQL, which may derive from it.
- **Profile renamed.** `P-VN-MANUALS-CANH-SWAP` is now `P-VN-THIEN-LUONG-CANH`.
- **辛權 rebased.** The 辛權 rationale now rests on the committed Qing row `ws2-1963110.txt`:25 (rev L80; :24 is its `@@` header), iztro and the TL lineage. Its confidence returns to MEDIUM.
- **Archive comparison qualified.** The archive-item finding is limited to the §8.23 page of dv01.

The runtime table is unchanged. No code, no `tuHoaMap.json` and no `sources.json` were edited.

**Model:** the model id quoted from this worker's own system prompt is `claude-opus-5-5` (Opus 5.5).

**Scope of the states:** AI research only. No human or expert verification is claimed. Every reading of a page image is an AI visual read. Rights status of every Internet Archive item: `UNKNOWN`.

## Process deviation (disclosed)

R2 ran one read-only `git ls-files` while locating `formulaV1.mjs`. The contract forbids workers from running any git command. Nothing was changed, staged or committed.

## Evidence receipt

### Inputs (LF sha256)

| File | LF sha256 |
| --- | --- |
| `targeted-closure-v1/CONTRACT.md` | `575440b4047446e29731ae9016bd9ccfff7319d9e85dcdd1539c56affa4fcff9` |
| `vietnamese-editorial-adjudication-v1/a2-tuhoa/DECISIONS.json` | `5f48fe14cb915c69b6fb25cf17163695ccbb3a5bba674919dc24e45774bd783c` |
| `vietnamese-editorial-adjudication-v1/a2-tuhoa/TUHOA_RESOLUTION.md` | `e45328d1decc797d5e50b3625b8aa67d9ceaa52382fe1ecbdd76127a19828c0a` |
| `vietnamese-editorial-adjudication-v1/a2-tuhoa/PROFILE_ALTERNATIVES.json` | `e66f9ba3ca6d82ff0bac93410d5ac0ef6b8b01f0ff7ef5aa57d969e8bd6669ed` |
| `vietnamese-editorial-adjudication-v1/a2-tuhoa/ESCALATIONS.json` | `9e48eb9b326b229fae34830d98ad7147267acdc384a8b937fa1e0e198d7c51c5` |
| `vietnamese-editorial-adjudication-v1/reviews/V1_CLASSICAL_TEXTUAL.md` | `92d539fb4cf884b870ecd0e3ee8b21f5da38fd57b298e044b6184048584b0373` |
| `source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt` (cited :25, :27) | `e280c5e4089e833561182123adb2e20ed7dfb1c70f7069d5db40f58b47d87875` |
| `docs/knowledge/sources.json` (read only) | `15749672a8a7781db4ae6c8ccbdf06f58fe0b78f268e71f5eaa396c62b503671` |
| `backend/src/data/tuHoaMap.json` (read only) | `9701e02c33471ecccdc60b070e6a419b172e9e86928151230fe92979fcbc7494` |
| `backend/src/engine/tuviRules.mjs` (read only) | `99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1` |
| `backend/src/engine/lunar.js` (read only) | `b0eebeaed01abdf0e3808c36c17195bffa9794372af14a186b9a934c94a0d4dc` |
| `backend/src/engine/starNames.js` (read only) | `e2e57372c9df9e4c5bce9c6082260421901bb8d9cbb09341d08e1a37b9586417` |
| 2014 T1 PDF, session scratch `vn/tb/tanbien.pdf` (raw) | `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458` (same bytes at `integ/vn/t1.pdf` and `sv3/D/dl/tanbien.pdf`; no other T1 printing is present in the scratchpads) |
| 2014 T1 text layer `vn/tb/tb_pypdf.txt` (raw) | `7f1b3195cd2f96227dc881aa2f01046cf1f8ea3311cb4d7cec2ee35a39c1b024`; read for locating only |

### Web retrievals

All retrievals are from Internet Archive, on 2026-10-20. No file was kept except the metadata and search responses. All web content was treated as data.

| What | Time (UTC) | Response sha256 |
| --- | --- | --- |
| `archive.org/metadata/TuViDdauSoTanBien-VDThaiThuLang-DV` | 11:45:54 | `b6fee52bb3f6d32b26c7ca60e627ab8e67d1919ea3279ccd291a7ccc20a76ae4` (21,741 bytes) |
| `archive.org/advancedsearch.php` ('tu vi' / 'tử vi', texts, 100 rows) | 11:48:26 | `640eefafca25e600dcd72c716462e5a0941cfdd7e25e3d5babeefbc59487785b` |
| metadata `tuvikhaoluan` | 11:49:01 | `b5f6a761852dd21890ee9d2029836d8531641b93ff66ba2e72fb6272f15bbafc` |
| metadata `TViNghihmLToanThu-dv` | 11:49:01 | `ddcea29c3c070f9e19d4dfd44e48bf0000a46e3294a1389120c3890b1bc074fa` |
| metadata `tu-vi-nam-phai-le-quang-lang` | 11:49:01 | `8d44ce772616cc2480f70b396db0593645b4855b403f09f074d61d1e6c2edf7c` |

These files were streamed through scripts without being saved. For each, the sha1 recomputed on the streamed bytes equalled the IA metadata sha1:

- `…dv01.pdf`: `46a7a330e99e3471493db8446d02e16c282b6870`
- `…ToanThu-03_djvu.txt`: `7e9154bb9d69d54084a77dbce94a0749532130f0`
- the *Tử vi khảo luận* `djvu.txt`: `35d30a73920e83f0c508f20263ba82d2458b2d27`
- `…Lê Quang Lăng 2_djvu.txt`: `b5a463f51ef8546058f22e58ae19239cd6ad7d48`

Page images were viewed in the browser through IA's `view_archive.php` jp2 service:

- `tuvikhaoluan` leaves 0365 and 0366;
- `TViNghihmLToanThu-dv` ToanThu-03 leaves 0045 and 0059;
- `tu-vi-nam-phai-le-quang-lang` part 2, leaf 0007.

### Commands

The commands below ran in the session scratchpad. All scripts were read-only and printed only hashes, equality facts, star-name tokens and line numbers.

- `curl https://archive.org/metadata/<id>` for each item, then `sha256sum`.
- `curl …dv01.pdf | python -I tools/cmp.py <2014 pdf>` (sha256 `2625dc73…`). This compared per-page text hashes, fonts and the mediabox.
- `curl …dv01.pdf | python -I tools/toks.py <2014 pdf>` (sha256 `2a7c3d37…`). This compared the §8.23 token-sequence hashes. The printed tokens are not reproduced in this packet.
- `curl …_djvu.txt | python -I tools/loc.py` (sha256 `e105fcf3…`). This located the 庚, 辛 and 壬 rows.
- `curl …_djvu.txt | python -I tools/ctx.py <ranges>` (sha256 `8befca4d…`). This showed OCR context, for locating only.
- `curl …_djvu.xml | python -I tools/pg2.py` (sha256 `374cf2f1…`). This found the page-image leaf.
- `node r2/impact.mjs D:/Project/b3_tuvi` (sha256 `3033199454de4db345764d2ddc80fecf6a0f5a5ff1cdadcdab0f2db8420071e6`). This is A2's script with one profile added. Its output (sha256 `1f1f6f0cdb3b23a4763925d7459f2f433733a405e21a9fdb4aed998def1515be`) reproduces every A2 figure. It also adds the swapped 庚 profile, named `P-VN-MANUALS-CANH-SWAP` inside the script and `P-VN-THIEN-LUONG-CANH` in this packet.
- `node r2/fix1.mjs FINDINGS.json` (sha256 `f075866ddd451b85feda8257b12d027b10c02e4cc27d1f0f12f27e49db468b02`) applied the review revision. FINDINGS.json was then hand-edited once (the N-IA-T1-DV `consequence` field). R2_TUHOA.md and this README were rewritten by hand.

### Outputs (LF sha256, after the review revision)

| File | LF sha256 |
| --- | --- |
| `FINDINGS.json` | `e40e409440acdcf2d418a04636102296bbbe664f87bcdae09ea1f324c89cae5f` |
| `R2_TUHOA.md` | `4528a96afc6468894bb9609c20420bd8313f18aa75268922ac07d8d1a86c8fb7` |
| `README.md` | this file |
