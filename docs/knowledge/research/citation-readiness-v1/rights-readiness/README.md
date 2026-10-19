# rights-readiness (Agent C2)

This directory sets out how ready each source is in terms of rights, licensing and attribution. It covers T1, V1, H1, the Chinese Wikisource excerpts, iztro and the NAJ 子060-0001 images (W1). **This is not legal advice.** Rights that could not be established are `UNKNOWN`. No rights holder was contacted, and no NAJ image was copied. No git command was run. No T1, V1 or H1 passage text appears here.

| File | Content |
| --- | --- |
| [RIGHTS_MATRIX.json](RIGHTS_MATRIX.json) | 17 entries, one per source and layer. Each entry has the rights holder, primary evidence (URL, retrieval time, sha256, and a quoted term of at most 25 words), what is clearly permitted, what is uncertain, where permission may be needed, attribution and share-alike requirements, private reading versus distribution, the recommended handling, and the remaining owner or legal decisions. `releaseAuthorized` is `"NO"` throughout. |
| [RIGHTS.md](RIGHTS.md) | A concise assessment. |

Every status uses the contract vocabulary only. No row is `ENGINEERING_READY` or `RELEASE_AUTHORIZED`.

## Evidence receipt

`$S` = `C:\Users\NCPC\AppData\Local\Temp\claude\D--Project-b3-tuvi\291a8a8d-767b-4a38-b536-843048b9d2f3\scratchpad\cr\C2`. Commands ran in Git Bash.

### Commands

```bash
# Read-only GETs, https only, one attempt each; saved to $S/fetch/
curl -sL --proto =https --max-time 60 -A "Mozilla/5.0 (research; read-only)" -o <file> <url>
curl -s --max-time 30 -o $S/fetch/gh_repo.json https://api.github.com/repos/hptbee/b3_tuvi
python -I $S/txt.py <html>            # tag-stripped text, used for reading only
python -I $S/build_matrix.py docs/knowledge/research/citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json   # prints 17
python -I $S/runcheck.py <T1 layer> <V1 layer> <H1 layer> RIGHTS_MATRIX.json RIGHTS.md   # 16-char protected-run check
```

The tool was curl 8.10.1 (Schannel) with Python 3.10.0. Fetched content was treated as data only.

### Web evidence

The sha256 is taken over the raw bytes as served, without LF normalisation. Dynamic pages may hash differently if fetched again. All times are UTC on 2026-10-19.

| ID | URL | Time | Bytes | sha256 |
| --- | --- | --- | --- | --- |
| EV-WMF-TOU (raw) | https://foundation.wikimedia.org/w/index.php?title=Policy:Terms_of_Use&action=raw | 09:14:37Z | 54,570 | `c96ef93b439ff9b8242dc3233f41ede57c0984ef9153fafa51aa5f8cf0678832` |
| EV-WMF-TOU (rendered) | https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use | 09:14:36Z | 152,858 | `0890946307917e9b9aa85d196dbd8fabecdaf572370e313b3de85fcd821fc817` |
| EV-WS1-RENDER | https://zh.wikisource.org/w/index.php?oldid=7913704 | 09:14:39Z | 184,408 | `77f249936290ee265615ec5ebb1352b49f7c03bb9875f5bb87e7d0702504b7ec` |
| EV-WS2-RENDER | https://zh.wikisource.org/w/index.php?oldid=1963110 | 09:14:40Z | 194,101 | `747e6f43a6cd689dbf4ded77aa563e772f3d8671094baf5e50b5cb284fced45f` |
| EV-WS3-RENDER | https://zh.wikisource.org/w/index.php?oldid=2268626 | 09:14:42Z | 119,014 | `4aef15d2629d7f6d2d290e50fd15e9f8bc2582aa933ee170caf220edcc3ff5f4` |
| EV-WS-COPYRIGHT | https://zh.wikisource.org/w/index.php?title=Wikisource:%E7%89%88%E6%9D%83%E4%BF%A1%E6%81%AF&action=raw | 09:15:36Z | 1,610 | `03342144387ce14752b2801c643ce56c7d7a3b1a72ba312623f02528c46affd0` |
| EV-NAJ-SECONDARY-USE | https://www.digital.archives.go.jp/secondary-use | 09:15:34Z | 49,157 | `ad98ef4acd3ed228d2832547bad76df9215c135c601e50fa151136a84ffcdd1e` |
| EV-NAJ-ITEM-1078787 | https://www.digital.archives.go.jp/file/1078787 | 09:15:36Z | 99,153 | `794451434560fca7a7287c93db4274a5b3ac0e9daff074f9ceb0fbb03e1eba3b` |
| (NAJ top page, used to find links) | https://www.digital.archives.go.jp/ | 09:14:45Z | 90,706 | `477912640d61a6a21234be4ee795acbf32571188287744472210de6b7f377dd1` |
| (NAJ FAQ, no rights terms found) | https://www.digital.archives.go.jp/faq | 09:15:34Z | 88,738 | `b337f82fa194e1e89524abbe75a1770cc8184daca4f269db61ad99590ed12baa` |
| EV-IZTRO-LICENSE | https://raw.githubusercontent.com/SylarLong/iztro/2f00e2ab0c80b1632e55bc362f2ae26e121245cb/LICENSE | 09:14:42Z | 1,073 | `e6c7b6e313cbda3135b41bccc66c98be132cb8319d0d465903d17e669e748b36` |
| EV-IZTRO-README | …/2f00e2ab0c80b1632e55bc362f2ae26e121245cb/README.md | 09:16:33Z | 19,266 | `fca14c33efc7209278c1abf18bd47a73027007fd04b23b06f9cdc21a64a6c522` |
| EV-IZTRO-ANCIENTBOOK2 | …/2f00e2ab0c80b1632e55bc362f2ae26e121245cb/docs/zh_TW/learn/ancientBook-2.html | 09:16:34Z | 131,129 | `438d8a20c62e9e27168f5b7e2f969d6ea196ce2b83732b8679ab14644118443a` (equals the sources.json pin) |
| EV-IA-METADATA | https://archive.org/metadata/TuViDdauSoTanBien-VDThaiThuLang-DV | 09:14:45Z | 21,741 | `74612188f4cae1a5efa3bab0a55e13f698058c886543b9584e88fe8863fe52ae` |
| EV-IA-TERMS (not observed) | https://archive.org/about/terms.php, which redirected to /about/terms, a JS-only shell | 09:14:46Z | 1,951 | `45451882281e3ec67645164f517d1b430bc008c58f87d3ae80a49d6c87d6dc21` |
| (IA help, 404) | https://help.archive.org/help/terms-of-use/ | 09:16:33Z | 21,031 | `2c98e532b83a1b3ddc8e1056c8f80c3ce6eac6614b0a9243015aac16b75e5945` |
| EV-TVTH-HOME | https://tuvithuchanh.com/ | 09:14:47Z | 222,643 | `da7e4875d0d90626f51e0f2b7a7376b5171a1a82a271990056645465ec3b6528` |
| EV-XT-H1-PAGE | https://tuvi.xemtuong.net/show.php?id=tu_vi_ham_so | 09:14:49Z | 515,119 | `ccc6ef5b4193d88e483761d8f5df0249e9dd408470523ba9a7af089bb4ef77ab` (differs from v2 scratch `341752de…8a85`) |
| EV-XT-QUYDINH | https://tuvi.xemtuong.net/quydinh.php | 09:16:31Z | 72,026 | `bb92a9f3032b6b3ae0ef93da9950ee2b6988327fceef28e7af50e5785f27b983` |
| EV-DOCSACH-HOME | https://docsach.edu.vn/ | 09:14:50Z | 285,229 | `2bae6360d22542d6629cdc66abeb6ccc70c897c564c9bde583d27d5f061053e9` |
| EV-GH-REPO | https://api.github.com/repos/hptbee/b3_tuvi | 09:18:25Z | n/a | `cd43d70c4b04602ca15cc039a3de98e7e60ddfcc6f29a1c607bbe380c342cf9f` |

The fetched pages stay in `$S/fetch/` and are not committed. The IA metadata includes a personal uploader identifier, which is deliberately not recorded.

### Repository inputs

The sha256 below is taken over LF content.

| Input | sha256 |
| --- | --- |
| citation-readiness-v1/CONTRACT.md | `22b5296c16707b61b8cca33c986058f0ff00716cf95d5d5a6b0e3f7edbe2d1df` |
| docs/knowledge/sources.json | `15749672a8a7781db4ae6c8ccbdf06f58fe0b78f268e71f5eaa396c62b503671` (the working copy is CRLF, with raw sha256 `8cd06939…3a79237`; the LF value equals the v3 record) |
| source-reproducibility-v3/quotation-rights/OPTIONS.md | `fb9aa0c11d89fa5bfdecf816329e20933a9eaac4b5f553c78e798623ea99ba6f` |
| source-reproducibility-v3/qing-excerpts/LICENSE_AND_ATTRIBUTION.md | `6456a01482f38b4d846476cd5da90b22899bd55c3981e8542358679bccfe0aff` |
| source-reproducibility-v3/t1-reacquisition/README.md | `80a617cbc1e366f8d4bc065f582ea508e052e243faaa0b892be1d52371697a03` |
| source-reproducibility-v3/t1-reacquisition/REACQUISITION.json | `eff7455790e6dce4175af6769285b3afdc706460b7be4995f10a04c1f78a2805` |
| source-reproducibility-v3/source-review-update/README.md | `518a41380744045a76eee4e24fbdea86fa10bd38ecca9bad2a3c9e6e860b59ea` |
| source-reproducibility-v3/source-review-update/CANDIDATE_REASSESSMENT.json | `b7e2c87cb6780ffb0106cf5270e2877b28a5750e0d9096473daa5c451d97181c` |
| evidence-integration/source-identity.json | `f5e64b486427b8342ea404f808b242af8020ee478f09b57b514cd3b501cfe666` |
| evidence-integration/VIETNAMESE_SOURCE_VERIFICATION.md | `e6602569bbe198ca1b31c0bb0330aa5c2e6a1a782dd3ae0e09d772d938a61da7` |
| visual-collation/page-230-collation.json | `b1fa5cf82b04c58c780e8a9ab1b2139f7624d24d707758ed43377e1ee7286b29` |
| knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md | `3b41774558a25c5a9091efeb6e9939433aa4711a675f9c8f629f88e1b54f27ca` |

The scratch text layers used only for the protected-run check are T1 `sv2/t1/tb_pypdf_regenerated.txt`, V1 `vn/vtl/vtl.u.txt` and H1 `vn/hs.nfc.txt`. Their pinned identities are in the v3 source-review-update README.

### Protected-text check

`runcheck.py` NFC-normalises the text, lower-cases it and keeps letters and digits only. It then looks for 16-character runs shared with the three layers. Every match is a title or author name already in `sources.json` (T1: the title and the pen name) or the xemtuong.net site footer quoted as a rights term (H1 layer capture). There are no matches against V1 and no passage text.

### Outputs

| File | sha256 (LF) |
| --- | --- |
| RIGHTS_MATRIX.json | `84fcc270e8222215fc0e20d669453f26c6265c978686f94149192c6f33a194d8` |
| RIGHTS.md | `515babf3ec7a1652f8ff3eeabfbb03e1e28b624b57efa146b1fffa8c5a185320` |
| README.md | not recorded (a file cannot contain its own hash) |
| scratch `build_matrix.py` (not committed) | `834739b4cab0da9ff87ca9a9bf1d77b4122dd956a3483c7f4f159bf4fd7d766f` |
| scratch `txt.py` / `runcheck.py` (not committed) | `077545de…f040e` / `d6d52390…62d` |
