# T1 re-acquisition (Agent D, v3 P1)

**State: `INDEPENDENTLY_REACQUIRED_HASH_MATCH`.** On 2026-10-19 at 06:20:58Z, one fresh GET of the URL registered in `docs/knowledge/sources.json:275` returned HTTP 200 with no redirect. It delivered 2,202,452 bytes with sha256 `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`. That equals the pin at `sources.json:285`. The pinned text layer `7f1b3195…b024` regenerates from those bytes. All 72 v2 T1 rows therefore hold **by identity**. The 5-row spot check and a 72-row quote sweep, both run against a fresh in-memory layer, agree.

Details are in [REACQUISITION.json](REACQUISITION.json). The PDF and text layer stay in session scratch and are not committed. This packet contains no T1 passage text.

## Result

| Check | Result |
| --- | --- |
| HTTP | 200, 0 redirects (`--max-redirs 0`), `application/pdf`, Content-Length 2202452, Last-Modified Mon, 14 Nov 2022 13:52:46 GMT, no ETag, Server LiteSpeed, IP 172.104.53.200 |
| PDF sha256 vs pin | match (`941b1045…b4458`) |
| Bytes / pages | 2,202,452 / 277 (pin: same) |
| Text layer (pypdf 6.20.0) | `7f1b3195cd2f96227dc881aa2f01046cf1f8ea3311cb4d7cec2ee35a39c1b024` OK (sha256 of **CRLF** bytes, see below) |
| 72 v2 T1 rows | hold by identity; no classification changes |
| Spot check rows 1, 18, 36, 54, 72 | 5/5 hold (line hash or quote hash, frozen-matrix quote literal in cited line, page) |
| Sweep, all 72 rows | 72/72: matrix quote is a literal substring of the cited line, and its hash equals the inventory `quoteSha256` |

Row 54 reproduces v2 anomaly SC-04. The cited p.136 is wrong: the layer and folio give p.137. The line locator is correct.

## Limits

- This was **one download** from **one network location**, the same machine as the v2 Lead. The host is a **third-party** WordPress uploads directory, not an author, publisher or library, and its distribution rights are unknown.
- **What "independently" means:** one fresh download of the served bytes, made from the **same machine and network** as the v2 Lead and Agent A. It is not an observation from another host, network or person.
- **Two authentication fields:** `authenticated: true` (`sources.json:280`) means only that the project owner accepted this digital file as working text (scope `digital_file_accepted_as_working_text`, :283). `originalEditionAuthenticated: false` (`sources.json:289`) means the print edition is not authenticated. "Edition unauthenticated" here refers to the second field. Neither field changes.
- The **edition is still unauthenticated** (`originalEditionAuthenticated=false`). The file is an InDesign CC 2014 retypeset rebuild (CreationDate 2014-11-03) with a "SÀI GÒN - 1956" cover. It has not been collated against any printed edition.
- **Re-acquiring a file does not authenticate its source.** A hash match shows the same bytes are served. It does not establish authorship, edition, accuracy or rights. `SOURCE_VERIFIED` is not used.
- **The text-layer pin is a CRLF hash.** `regenerate-t1-text-layer.py:28-30` normalises the pypdf text to LF, converts every LF to CRLF, UTF-8-encodes it and then hashes it. So `7f1b3195…b024` is the sha256 of CRLF bytes. The contract's LF-only convention covers committed files, not this out-of-repo layer.
- The text-layer hash depends on pypdf 6.20.0. EXACT means a match against the layer, not the rendered glyphs; for example, row 54 contains a Cyrillic U+0422.

## Evidence receipt

`$D` = `C:\Users\NCPC\AppData\Local\Temp\claude\D--Project-b3-tuvi\291a8a8d-767b-4a38-b536-843048b9d2f3\scratchpad\sv3\D`. Commands were run in Git Bash from the repository root.

```bash
# 1. Download (single attempt, no redirects allowed, https only)
curl -s --proto =https --max-redirs 0 --max-time 120 -A "Mozilla/5.0" \
  -D $D/headers.txt -o $D/dl/tanbien.pdf \
  -w "http_code=%{http_code}\nnum_redirects=%{num_redirects}\nsize_download=%{size_download}\nurl_effective=%{url_effective}\nremote_ip=%{remote_ip}\n" \
  "https://tuvithuchanh.com/wp-content/uploads/2022/11/Tu-vi-dau-so.pdf"
# -> http_code=200 num_redirects=0 size_download=2202452 exit=0
wc -c $D/dl/tanbien.pdf      # 2202452
sha256sum $D/dl/tanbien.pdf  # 941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458

# 2. Text layer (no output path; nothing written)
python -I docs/knowledge/research/source-reproducibility-v1/regenerate-t1-text-layer.py $D/dl/tanbien.pdf
# pypdf 6.20.0 pages 277
# pdf  941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458 OK
# text 7f1b3195cd2f96227dc881aa2f01046cf1f8ea3311cb4d7cec2ee35a39c1b024 OK   (exit 0)

# 3. Spot check + 72-row sweep (scratch script, in-memory layer, prints hashes/booleans only)
python -I $D/scripts/spotcheck.py $D/dl/tanbien.pdf D:/Project/b3_tuvi 1,18,36,54,72
```

| Input / tool | sha256 (LF) |
| --- | --- |
| `docs/knowledge/sources.json` | `15749672a8a7781db4ae6c8ccbdf06f58fe0b78f268e71f5eaa396c62b503671` |
| `source-reproducibility-v1/regenerate-t1-text-layer.py` | `246e58a6e62d5786836f810290df55c0c96ad642c745f36ae9fdf3dfc42625e9` |
| `source-reproducibility-v1/SCRATCH_ROW_INVENTORY.json` | `72a795a9478a345675af0901d350977224e25b50024e101c1b37414baa37b5f7` |
| `source-reproducibility-v2/t1-acquisition/T1_ACQUISITION.json` | `798fdf6f0b1b55cb10bd3f86ca58eab2cb03ea3ffd2505f28472965c9a1150b5` |
| `source-reproducibility-v2/t1-batch-1/T1_BATCH_1_VERIFICATION.json` | `931e51f8dfa117540527542b7a1f0b430e4e89559fb65bdafe5248a64558f8f6` |
| `source-reproducibility-v2/t1-batch-2/T1_BATCH_2_VERIFICATION.json` | `0d633254840c9111353e348a79d80aec7cbdd4bfc5a5c375167193cd2ce01fb1` |
| `knowledge-wave-3-1/major-stars/MAJOR_STAR_COMPARISON_MATRIX.json` | `ab09e187796990ca0c5c3a12ab51ac1cfdd0aa20361dbea41bd76638188f1bee` |
| scratch `spotcheck.py` (not committed) | `71e6966332de5fc5972c1410a931dae3b095e2a28ae86596c9bb0327bb080630` |
| Tools | curl 8.10.1 (Schannel), Python 3.10.0, pypdf 6.20.0 |

Outputs: `REACQUISITION.json` and this README. A method note covers the first pass: rebuilding rows 18 and 36 from batch-1 `quoteSpan` with `line.strip()` gave a hash mismatch. The error was in that reconstruction, not in the source. The direct literal check passes for both rows. See `REACQUISITION.json` `spotCheck.methodNote`.

### Output hashes

| Output | sha256 | Notes |
| --- | --- | --- |
| `t1-reacquisition/REACQUISITION.json` | `eff7455790e6dce4175af6769285b3afdc706460b7be4995f10a04c1f78a2805` | LF, committed form |
| `t1-reacquisition/README.md` | not recorded | a file cannot contain its own hash; compute it from the committed blob |
| scratch `spotcheck_out.json` | `f5b5e1c1bc9c7a5a6b972fb95b34de69c877d37e33a29db44a0898909cb0d785` | 5,224 bytes, CRLF raw, hashes and booleans only, not committed |
| scratch `headers.txt` | `f504b24c4477837f274c7a551462f7e697e47302dc3f49c4775db5179292b706` | 513 bytes, raw HTTP headers |
| scratch `curlw.txt` | `93075f703439da5c15606fe9950da385cf18a03bf98bd1df25fd3d06ecaa0512` | 172 bytes, curl `-w` output plus exit code |
| scratch `dl/tanbien.pdf` | `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458` | 2,202,452 bytes, not committed |
