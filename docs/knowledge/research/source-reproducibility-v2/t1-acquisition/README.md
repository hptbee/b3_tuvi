# T1 acquisition and provenance (Agent A)

## Outcome

- **State:** `LOCAL_COPY_HASH_MATCH` + `URL_REACHABLE_NOT_REDOWNLOADED`.
- **This is not an independent re-acquisition.** The PDF was not downloaded because the owner has not given permission, so the bytes the server sends today were never hashed.
- **Edition:** `tan-bien-retypeset-277-cover-1956`, *Tử Vi Đẩu Số Tân Biên* (Vân Đằng Thái Thứ Lang).
  - It is a retypeset digital file with 277 pages.
  - The PDF metadata shows Adobe InDesign CC 2014 and a creation date of 2014-11-03.
  - The cover says "SÀI GÒN - 1956". No print edition has been authenticated or collated against it.
- **URL:** `https://tuvithuchanh.com/wp-content/uploads/2022/11/Tu-vi-dau-so.pdf` (third-party host).
  - It answers HTTP 200 with no redirects, `application/pdf`, Content-Length **2202452**.
  - That length equals the local file and the registry `byteLength`.
  - Last-Modified is Mon, 14 Nov 2022 13:52:46 GMT. The server sent **no ETag**.
  - A request for byte 0 only returned 206 with `bytes 0-0/2202452`.
  - A matching length is consistent with the same file, but it is not a hash match.
- **Local hashes:** both match their pins.
  - PDF: `941b1045…b4458`
  - Text layer: `7f1b3195…b024`
  - Re-run with pypdf 6.20.0 and Python 3.10.0; exit code 0.
- **Page model:** the marker `=====PAGE n=====` gives the 1-based PDF page, which is the pypdf index + 1.
  - The printed folio `-N-` equals n on all 272 pages that have one (pages 4–275).
  - Pages 1–3 and 276–277 have no folio. No page has a different folio or more than one folio.
  - The PDF has no `/PageLabels`.
  - Sprint 9 wrote "PDF index 229" for printed page 230. That is the 0-based index, so it agrees with this model.
- **Rights:** this is a copyrighted modern book (`copyrightNotes`: "Không chép nguyên văn"). The host's right to distribute it is unknown. This folder holds no T1 passage text, only hashes, line and page numbers and bibliographic metadata (title, author, cover statement).

## Files

| File | sha256 | Contents |
| --- | --- | --- |
| `T1_ACQUISITION.json` | see receipt | Edition identity, URL, header evidence, local hashes, extraction method, page model summary, rights, limitations, state |
| `PAGE_MODEL.json` | `84222c430fed421a6ccaceecbd74e797a5ddfaeebef688a29126127025507a22` | One entry per page (277): `markerLine`, `contentLineStart..lineEnd`, `printedFolio`, `folioLine`, `folioRelation`, `pageTextSha256` |

**How B and C use it.** For a cited line L (1-based, CRLF-split), find the entry where `contentLineStart ≤ L ≤ lineEnd`. `wc -l` reports 10413 lines, but the last line number is 10414 because the file has no trailing newline.

## Evidence receipt (2026-10-19)

The commands were run in `D:\Project\b3_tuvi`. `<scratch>` is `C:\Users\NCPC\AppData\Local\Temp\claude\D--Project-b3-tuvi\291a8a8d-767b-4a38-b536-843048b9d2f3\scratchpad`. No git commands were run.

1. `python --version` returned `Python 3.10.0`.
2. `python -I docs/knowledge/research/source-reproducibility-v1/regenerate-t1-text-layer.py <scratch>/vn/tb/tanbien.pdf` (no output path) printed:
   ```
   pypdf 6.20.0 pages 277
   pdf  941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458 OK
   text 7f1b3195cd2f96227dc881aa2f01046cf1f8ea3311cb4d7cec2ee35a39c1b024 OK
   ```
   The exit code was 0. The script's sha256 is `246e58a6e62d5786836f810290df55c0c96ad642c745f36ae9fdf3dfc42625e9`.
3. `sha256sum` gave:
   - `<scratch>/vn/tb/tanbien.pdf`: `941b1045…b4458`
   - `<scratch>/sv2/t1/tb_pypdf_regenerated.txt`: `7f1b3195…b024`
4. `curl -sI -L --max-time 30 -A "Mozilla/5.0" <url>` was run at 2026-10-19T04:57:02Z. It returned 200, Content-Length 2202452, the Last-Modified above, no ETag, `Server: LiteSpeed` and `Accept-Ranges: bytes`.
5. `curl -s -o /dev/null -D - -r 0-0 <url>` returned 206 with `Content-Range: bytes 0-0/2202452`. One byte was received and discarded. There were no redirects, and the remote IP was 172.104.53.200.
6. The PDF metadata was read with pypdf: Creator, Producer, Creation and Mod dates, no encryption, `%PDF-1.4`, no `/PageLabels`, and an A4 MediaBox.
7. Page model:
   - `python -I <scratch>/sv2/A/pagemodel.py <text layer> <scratch>/sv2/A/pages.json`. The script's sha256 is `e3cec878…f14d`. It found the markers and the lines matching `^\s*-\s*(\d+)\s*-`.
   - `python -I <scratch>/sv2/A/emit.py <pages.json> PAGE_MODEL.json`. The script's sha256 is `d79a615a…f314`.
   - Result: 277 pages, 272 with folio equal to the PDF page, 5 with no folio, 0 that differ. Spot check: page 137 has its marker on L5120 and the folio on L5121.
8. Input records, with the sha256 they had when read:
   - `docs/knowledge/sources.json`: `15749672a8a7781db4ae6c8ccbdf06f58fe0b78f268e71f5eaa396c62b503671`. This is the sha256 of the LF-normalized content (CRLF to LF), which is the committed blob form. The CRLF working-tree bytes hash to `8cd06939ff006bb8945df4c26a101df275b7187eb459bfd0ecbf7b6283a79237`.
   - `source-reproducibility-v1/SOURCE_REFERENCE_REGISTRY.json`: `bacf26d893ffe361d43102cb4fc3482f53870bbd29a524899cc492285942d658`. The working-tree file is already LF, so its bytes and LF-normalized content hash the same.

## Limitations

The full list is in `T1_ACQUISITION.json` → `limitations`. The main ones:

- Nothing in this folder proves that the served file equals the local copy.
- The headers were observed once, from one network location.
- The source is a third-party host that could change at any time.
- The retypeset file is not evidence of the 1956 print.
- The pypdf text layer can differ from the rendered glyphs: it contains 26 Cyrillic look-alike letters (L3949-L9655); per R1 only row 54 has one in its quote. EXACT means a match against the text layer.
- The server Last-Modified date is not compared with the local PDF metadata, because the served file was not shown to be the same file.
- If the scratch area is lost, the PDF cannot be recovered without the owner's permission to download it again.
