# Wikisource revisions and WS1 rows (Agent D)

This packet re-fetches the Wikisource revisions behind WS1, WS2 and WS3 and the 全覽 pin. It checks the 6 WS1 rows that V1 left as `SCRATCH_ONLY_HASHED` and settles SC-07 / HWSR-02. No frozen file was edited.

A text match here is not authenticity, corroboration, interpretation, expert approval, runtime authorization or release permission. Nothing is `SOURCE_VERIFIED`.

## Results

**1. Revisions (REVISION_EVIDENCE.json).** All 4 revisions were fetched as stored wikitext through the MediaWiki API. For each one:

- the MediaWiki sha1 matches the fetched content;
- the content is byte-identical to the scratch copy;
- it is still the current revision of its page.

| Page | oldid | Timestamp | Bytes | sha256 (wikitext = scratch) |
| --- | --- | --- | --- | --- |
| 紫微斗數全書/卷一 | 7913704 | 2026-08-07T05:47:26Z | 67698 | `9beb8038…594818a` |
| 紫微斗數全書/卷二 | 1963110 | 2020-09-04T14:06:27Z | 106736 | `1e255c6a…72cbb72` |
| 紫微斗數全書/卷三 | 2268626 | 2023-03-15T10:18:42Z | 36720 | `ed327a68…f389b03b` |
| 紫微斗數全書/全覽 | 850734 | 2017-04-05T15:06:58Z | 41 | `6eb372ff…a040eb` |

These bindings are now re-observed. Before this fetch they were only `ASSERTED_IN_REPO_NOT_REOBSERVED`. This is the first time the WS2 hash has been bound to oldid 1963110.

**2. WS1 rows (WS1_ROW_VERIFICATION.json).**

- The 6 target rows are all `EXACT`, literally at their cited lines (L47, L50 ×2, L53, L166, L590).
- Counts for every other class are 0: `SCRIPT_VARIANT`, `MATERIAL_TEXT_DIFFERENCE`, `SOURCE_REVISION_MISMATCH`, `MISSING_SOURCE` and `LOCATOR_ERROR`.
- The other 12 WS1 rows also hold at their cited lines, so 18 of 18 WS1 rows hold.
- `menh:vu_khuc#ev7` is in the simplified-script part of the chapter. The zh-hant render shows it as 武曲閒宮多手藝, so it should be cited from the wikitext.

**3. Derivative copies (in REVISION_EVIDENCE.json → derivativeCopyComparison).** IZ3, W2 and the iztro Q&A excerpts belong to the same Qing family and are not independent witnesses. Apart from script pairs, the textual differences are:

- **IZ3 vs 卷三:**
  - 狼/狠 ×3 (EC-01);
  - 雕/凋 ×1.
- **W2 vs 卷二:** 地空/天空 ×4. This needs human review.
- **iztro Q&A vs 卷一:**
  - **諸兇 (iztro) vs 諸吉 (WS1 L222)**, in qa-ziwei. The two readings have opposite meanings.
  - 鉞/鉺 (L267, a WS1 slip);
  - 傾/頃 (L301, an iztro slip);
  - 贏/羸 (L352, an iztro slip).

**4. 全覽 oldid 850734 (TRANSCLUSION_850734.json). SC-07 is confirmed.**

- The revision is the page creation (parentid 0). Its whole wikitext is `{{../卷一}}{{../卷二}}{{../卷三}}`. It pins the transclusion list, not any text.
- The five Sprint 9C decisions all resolve to 卷一 7913704: de-ngo-hung-do, lo-bang-mai-thi, cat-xu-tang-hung, chung-thuy-trieu-dong and thuy-trung-que-ngac.
  - Four spans are `EXACT`, at L22, L40, L41 and L44.
  - **de-ngo-hung-do is a `SCRIPT_VARIANT`.** The span reads 帝遇**兇**徒 but the wikitext at L45 reads 帝遇**凶**徒. The zh-hant converter produced 兇, so the stored `sourceDigest 06ebecaf…` reproduces only from a live render.
- The cited pin is classified `SOURCE_REVISION_MISMATCH` for all 5 decisions.
- The pin is cited in 136 places across 60 files, including 11 records in B3_S9_ADJUDICATION_EVIDENCE_21.json. The list is in `affectedCitations`.

## Evidence receipt

**Network requests.** There were 3 GET requests, each with User-Agent `B3TuviResearch/1.0`. All returned HTTP 200. Nothing was blocked and nothing was retried.

1. `https://zh.wikisource.org/w/api.php?action=query&prop=revisions&revids=7913704|2268626|1963110|850734&rvslots=main&rvprop=content|sha1|timestamp|ids|size&format=json&formatversion=2`
   - Retrieved 2026-10-19T04:57:10Z.
   - Response sha256 `be2493b81c980b37702f8cdf718dedef2724525419a97fd845a8bd21d479c1db`.
2. `https://zh.wikisource.org/w/api.php?action=query&prop=revisions&titles=紫微斗數全書/卷一|紫微斗數全書/卷二|紫微斗數全書/卷三|紫微斗數全書/全覽&rvprop=ids|timestamp|sha1|size&format=json&formatversion=2`
   - The titles were percent-encoded in the actual request.
   - Retrieved 2026-10-19T04:57:42Z.
   - Response sha256 `9be3e743d9ecb31c3a3053732f95f8bfdae06b4b3f3322ff773d131c1722109b`.
3. `https://zh.wikisource.org/zh-hant/紫微斗數全書/全覽?oldid=850734`
   - The path was percent-encoded in the actual request.
   - Retrieved 2026-10-19T05:00:50Z.
   - Rendered HTML, sha256 `0f7bed43db5c8f16eebd306ae88be05b9762c213a3c5a492bca77799c1d66d1c`.

**Inputs (sha256).**

- `source-reproducibility-v1/SCRATCH_ROW_INVENTORY.json`: `72a795a9478a345675af0901d350977224e25b50024e101c1b37414baa37b5f7`
- `source-reproducibility-v1/SOURCE_REFERENCE_REGISTRY.json`: `bacf26d893ffe361d43102cb4fc3482f53870bbd29a524899cc492285942d658`
- `source-reproducibility-v2/CONTRACT.md`: `6fff0f5ef924d50a3e38e82d7983bb1c53d31066c7f26d56c35efb8be35f8467`
- `sprint-9c-url-verification.json`: `a33da6b403f63c091b87fa57fe79b8efe0eab1052bea5da5a81f5b93e633e55b`
- `sprint-9c/review-manifest.json`: `455d06a3fc61cb0480124e322744e1c4b35164dc0a22ec2c82849277eaa705a0`
- `B3_S9_ADJUDICATION_EVIDENCE_21.json`: `8e4d064523562caaef9bad28c430bcb50e85c68c033128f4a83afb07f8147ee6`
- The scratch copies are as listed in the table above.

**Commands.** All were run from `<scratch>/sv2/D/` with `python -I`:

- `extract.py`: split the API response into wikitext files and compare them with the scratch copies.
- `rows.py`: check the 6 rows.
- `cmp.py` and `pairs.py`: compare the derivative copies.
- `ctx.py`: show the Q&A textual pairs in context.
- `spans.py` and `rend.py`: check the Sprint 9C spans against the wikitext and the render.
- `aff.py`: scan for `850734`.
- `build.py`: write the JSON files.

The fetched wikitext and HTML stay in `<scratch>/sv2/D/net/` and are not committed.

**Outputs (sha256).**

- `REVISION_EVIDENCE.json`: `6c260d503222fa850dd8a79b108a0c2bc1fab920f1b094e71bc001b44eae1646`
- `WS1_ROW_VERIFICATION.json`: `19897bb13e091b4ccbe880439b3fd06c65cad6de054abaf7cbd1ea47491d0b4f`
- `TRANSCLUSION_850734.json`: `54b39c23c25d93ddfcc545efc2487d513436afd69edb78d669fa1907ddd86f5a`

## Limits

- The script/textual split is an AI heuristic and has not been checked by a human.
- That Sprint 9C read 卷一 7913704 on 2026-10-13 is inferred from revision timestamps. No archived copy of that render exists.
- The render's sha256 is not a stable pin, because the zh-hant conversion tables and the transcluded pages can change.
