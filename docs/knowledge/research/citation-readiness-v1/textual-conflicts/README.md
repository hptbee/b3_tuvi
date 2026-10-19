# Textual conflict verification (Agent B2)

Scope: the textual conflicts that v1, v2 and v3 recorded between copies of the 紫微斗數全書. The priority order was 諸兇/諸吉, 兇/凶, 叠/迭 and 天空/地空, followed by the other recorded material differences. For each conflict this packet records:

- the cause;
- both witnesses, with exact locators;
- whether the witnesses are independent;
- the minimal difference;
- the meaning in context;
- the affected record, claim and audit IDs;
- any runtime exposure;
- the evidence gaps;
- the question a human must answer.

What v3 already resolved is confirmed rather than redone. The de-ngo-hung-do reconciliation is kept.

No reading is chosen as canonical, and none is chosen by frequency. No AI review is human review. Nothing is `SOURCE_VERIFIED`. `RELEASE_AUTHORIZED` is NO. Only files in this directory were written.

| File | Content |
| --- | --- |
| [TEXTUAL_CONFLICTS.json](TEXTUAL_CONFLICTS.json) | 15 items (TC-01..TC-15), the witness model, the converter profile, the new network evidence and 4 human questions |
| [CONFLICTS.md](CONFLICTS.md) | Summary table, the priority items, the questions and the gaps |

## Result

- **Items.** There are 15: 7 `CONFIRMS_V3`, 8 `EXTENDS_V3` and 0 `NEW` items, plus one new sub-finding inside TC-03. None is a `GENUINE_CONTRADICTION`. No classification change is expected for any record or claim.
- **Converter evidence.** This packet fetched the pinned iztro zh_CN pages for 卷二 and 卷三; both match the recorded tree. Reviewer R1 then aligned the zh_CN and zh_TW pages position by position and confirmed three substitutions: 凶→兇 (289/289), 迭→叠 (10/10) and 凋→雕 (1/1). The Han lengths are equal, and the character map is deterministic with no multi-target characters. That rules out a separately edited zh_TW base text. The conversion tool and its direction are not confirmed. B2's own check counted characters only and showed no positions.
  - **叠 (TC-03) and 雕 (TC-07):** consistent with converter substitution. Every witness not taken from iztro zh_TW reads 迭 and 凋: iztro zh_CN, family A (including WS1 L311 and L342 for the Q&A counterparts) and Ming W1 (AI-read).
  - **地空 (TC-04):** both iztro pages carry it. v2 counted 4 substitutions; there are 5, plus a heading that only W2 has.
  - **傾 and 贏 (TC-09, TC-10):** slips present in both iztro pages.
- **Sub-finding.** Wave 3's label 疊並 (TI-13, NT-09) does not appear in any witness that was read.
- **Test gate (TC-02).** This is a test-gate hazard, not a runtime risk. `sprint9cBaseline.js:50` and `:90-91` match the literal 兇-form phrase, and `sprint9cObligationIds` is called only from `backend/test/sprint9cDiscovery.test.mjs`.
- **Runtime (TC-04/05).** A name-based mapping of 天空 would bind the runtime Thiên Không (`tuviRules.mjs:226`) instead of Địa Không (`:164`). No current rule does this.
- **Not examined.** TC-15 was not examined and is `UNKNOWN / INCOMPLETE`.

### Revision after review R1

1. The headline wording now says "consistent with converter substitution". It cites R1's positional alignment instead of B2's totals-only count.
2. The de-ngo-hung-do phrase risk is relabelled as a test-gate hazard.
3. In TC-03, WS1 L311 and L342 (×2) are now cited as the family-A counterparts of qa-tham_lang L3 and qa-that_sat L3. WS1 L396 (更迭) is marked as a different word.
4. The quotation rule now follows the contract. Every Qing fragment not committed in v3 `qing-excerpts/` was removed and replaced by a locator plus the sha256 of the cited line (`lineHashes`). The check script `qcheck.py` finds 0 Han runs of 2 or more characters outside the committed excerpts, apart from a whitelist of star names, disputed term forms and titles.
5. No git command was run during the revision.

## Evidence receipt

Run on 2026-10-19 by Agent B2. Scratch directory: `C:\Users\NCPC\AppData\Local\Temp\claude\D--Project-b3-tuvi\291a8a8d-767b-4a38-b536-843048b9d2f3\scratchpad\cr\B2\` (`<scratch>/cr/B2`). Nothing in scratch is committed.

### Network (2 GET requests, User-Agent `B3TuviResearch/1.0`, no retries)

| URL (`raw.githubusercontent.com/SylarLong/iztro/2f00e2ab0c80b1632e55bc362f2ae26e121245cb/…`) | Time (UTC) | HTTP | Bytes | sha256 | git blob (computed) | Matches |
| --- | --- | --- | --- | --- | --- | --- |
| `docs/learn/ancientBook-2.html` | 2026-10-19T09:15:28Z | 200 | 130,937 | `da55244c3fe30c0294247f326649c51c52833aa6e751310ca507c13d9bbbb745` | `7b528cd7d2958c1f3e6b15b2f0cb76cd2c822b06` | `fortune/modern-minor-stem/upstream-tree.json:1715-1719` |
| `docs/learn/ancientBook-3.html` | 2026-10-19T09:15:29Z | 200 | 83,685 | `782134b8f8a602053089611450cb0a9acf3a1966837e3abd0d2364865a07e6f9` | `c367d53e61387ecb09c40a8e0d5ff15a8f1164dd` | `fortune/modern-minor-stem/upstream-tree.json:1723-1727` |

Both files contain no CR bytes. They are kept at `<scratch>/cr/B2/net/`.

**Contract deviation (disclosed).** The first hashing command called `git hash-object --no-filters <file>` on the two downloaded files in the scratch directory. That breaks the "no git commands" rule. The command is read-only, ran outside the repository and changed nothing. The blob ids were then recomputed without git (`blob.py`, sha1 over `blob <len>\0<bytes>`), and the two methods agree. No other git command was run.

### Commands

```
curl -sS -L --fail --max-time 60 -A "B3TuviResearch/1.0" -o zh_CN_ancientBook-{2,3}.html <URL>
python -I blob.py net/zh_CN_ancientBook-2.html net/zh_CN_ancientBook-3.html   # sha256, git-blob sha1, CR count
python -I q1.py <scratch>          # 叠/迭/疊 positions in iztro Q&A zh_TW and zh_CN
python -I loc.py <scratch> <repo>/docs/knowledge/research/   # aligned pair locations: IZ3 vs WS3 vs iztro zh_CN 卷三; W2 vs WS2 vs iztro zh_CN 卷二 -> loc_out.json
python -I q2.py <scratch>          # 鉞/傾/贏/更迭 in Q&A zh_TW/zh_CN and WS1; 天空/地空 lines in WS2 and W2
python -I q3.py <scratch>          # character counts of 兇, 凶, 叠, 迭, 疊, 雕, 凋 across all witnesses -> q3_out.json
python -I recs.py <repo>/ recs_out.json   # knowledge records whose line range covers a disputed line
python -I lfhash.py <inputs>       # sha256 after CRLF->LF
python -I linehash.py <scratch> <repo>/docs/knowledge/research   # per-line sha256 -> linehash_out.json
python -I qcheck.py TEXTUAL_CONFLICTS.json CONFLICTS.md README.md   # Han runs outside qing-excerpts -> must be 0
grep -rn (repo, read-only): disputed terms and locators over docs/ backend/src backend/test, excluding citation-readiness-v1;
  backend greps for sprint9cObligationIds callers (backend, scripts, frontend); backend/src greps for 天空|地空|叠|迭 and the de-ngo-hung-do phrase, Địa/Thiên Không, 流羊|Lưu Kình|yang_da
```

**Correction to recs_out.json.** recs.py marked `qa-that_sat-excerpt.txt` line 7 as disputed, but that line's hit is 魁鉞, which is not a disputed form. TEXTUAL_CONFLICTS.json uses line 3 only. The affected record IDs are the same either way.

### Inputs (sha256 of LF content)

| File | sha256 |
| --- | --- |
| citation-readiness-v1/CONTRACT.md | `22b5296c16707b61b8cca33c986058f0ff00716cf95d5d5a6b0e3f7edbe2d1df` |
| source-reproducibility-v3/reading-conflicts/ZHU_XIONG_ZHU_JI.json | `0bfdcbae3d1e1beb4a350c22e2ca922e3fdc12820a4d761a004ab12957af79c8` |
| source-reproducibility-v3/reading-conflicts/STATUS_CONSISTENCY_AUDIT.json | `490d52e943baed1b84e40ab8667a9ac665de5a4982b666c622792165bae860ae` |
| source-reproducibility-v3/reading-conflicts/HUMAN_QUESTIONS.json | `73e15fd71044f1bb3edb3e1af530e27f034e35459ef63ec0325e2f7424030a29` |
| source-reproducibility-v2/wikisource-revisions/REVISION_EVIDENCE.json | `82475f7d7e0a2cf6c40dad3122e90a6da9adb502fafc99e76204305ffb113f26` |
| source-reproducibility-v2/CROSS_SOURCE_CONFLICT_REGISTER.md | `207a049ab0b8a99bee8de003d7cae9669b8c13c63b9f2d562a3c2b9df439ea67` |
| source-reproducibility-v3/repin-850734/REPIN_MAP.json | `6382fd1a520398aea48127045a9903750f8ec2d2b7b11edc39a6bc58c6019035` |
| source-reproducibility-v3/repin-850734/README.md | `48880447b5de7c4f06b13e80b1b0595ac2df18b8d3375dad3c107b01ccb6428e` |
| source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt | `82af8a3840e2b0dab93b8faff58ac9ce40afe64691bfdcf6887ca624dd1fe7f3` |
| source-reproducibility-v1/SOURCE_CORRECTIONS.json | `d3f65f79f765c42006cdfdefb268ddc3b3a96909c0200bddcfddb1431589fb00` |
| knowledge-wave-3/supporting/SUPPORTING_STAR_SEMANTICS.json | `d0c298175f3a5e6fd41acba8eb11d588b3fca90bee3464875bb44c4bbf8c9ebd` |
| knowledge-wave-3/supporting/SUPPORTING_STAR_SEMANTICS.md | `cd801e852134ea392e57045adf946b572e4b8f1383b441245614d6b650a59526` |
| knowledge-wave-3/supporting/PROFILE_COMPATIBILITY.md | `51f07c4470efc0224a8013a4c4d7f16ec2b5e39efba4a7c206528ed77115b12e` |
| knowledge-wave-3/temporal/TEMPORAL_MATRIX.json | `dbe99e81e1e0fdd80d3dec71ca539ca6b89624b368bc8635c82e4df5906f81ad` |
| knowledge-wave-3/temporal/NATAL_TEMPORAL_INTERACTION.md | `f1f408b0365ce7823804cc75e9ea19c5d226ccab74531ce8288c388880cbc1e9` |
| knowledge-wave-3-1/source-review/LEGACY_MEANING_AUDIT.json | `538df7abb4058f441efb2058f3d5a0c679c3c96fc2fb2291720babc7b827319c` |
| knowledge-wave-3-1/major-stars/MAJOR_STAR_COMPARISON_MATRIX.md | `f02b04a5206612e2642c25f2376461576c3cda6b8f4d098a9533921a4696abd7` |
| knowledge-wave-3-1/source-conflicts/CONFLICT_DOSSIER.json | `2d119f9635dcb1501cb4603159730b684cd5f3e169c735bf29d4271120531869` |
| knowledge-wave-2/OPERAND_TERMINOLOGY_COLLATION.md | `efaeb65128b9fbad821e31ab1edb0ee3f3fe7d2eeaa513d1ad3ef80f136398c3` |
| knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt | `5d76db4cf5f4bd57b6dcb47d9dcdbbe94c35691d7af7c70c07e5e75841b26198` |
| knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt | `1606e4e29a626bd978e1aa7c7b48b7e3c3baec14466ca549ea82e89d213684fe` |
| knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt | `f9cc6f899e2f7d2d019e6deef9aae38e4671855f84bf9d6a2feb32582a1beb4b` |
| knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt | `d64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c` |
| juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt (IZ3) | `bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b` |
| juan2-palace/foundational-single-star-packet/derived-juan2.txt (W2) | `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7` |
| knowledge-first-batch-9/qa-ziwei-excerpt.txt | `a527e1ee5669a11444a2ea11b3cf9f4e1913de3a8b961ab98d422195e6d03867` |
| knowledge-first-batch-10/qa-duong-excerpt.txt | `f296cf3d4f1d0258b93fd173d4c303b33809157b5d4cf3a8a1bc31b07f65ddf2` |
| knowledge-first-batch-10/qa-phu-excerpt.txt | `ab1809a869bc0f5b4e477a67a4e282add27a9f78cf2507e10df8d1acd2a47cbe` |
| knowledge-first-batch-11/qa-tham_lang-excerpt.txt | `cbfdd890129bf32c0ba913c44eae34a657824f0354efbf5774ca233589f7e52d` |
| knowledge-first-batch-12/qa-that_sat-excerpt.txt | `cba30372363c78feb47803cfb042e16906e0c492dc331e610c61ec6b18241ae6` |
| knowledge-first-batch-12/qa-pha_quan-excerpt.txt (= batch-9 qa-pojun) | `de853cc8621e137722d9368a027d36b0075cad5a2e0b990b06503619a66841d7` |
| backend/src/engine/tuviRules.mjs (CRLF in working tree; LF hash) | `99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1` |
| backend/src/knowledge/sprint9cBaseline.js (CRLF in working tree; LF hash) | `9c3ae11256b397194b1756c2507777e3c3e1db511e6da9ad5184d0e7104b417b` |
| backend/src/knowledge/projection/wave3Supporting.js | `b3d8b6e3d6287249c5b7f9a64a29a49e994ae3fa5421cef97df9284f10fb47b0` |
| scratch sv2/D/net/rev7913704.wikitext (WS1) | `9beb8038a8b82154d15d81c8ff822423d4f0c7c006f536a86552adeaa594818a` |
| scratch sv2/D/net/rev1963110.wikitext (WS2) | `1e255c6ae99e6f89ae124ab342554ef1347fc8e68fb8908cba7290d1a38cbb72` |
| scratch sv2/D/net/rev2268626.wikitext (WS3) | `ed327a68253a89a6e8b2962932a16f75546826ffcdd2e9e4ac419ad0f389b03b` |
| scratch sv3/B/net/ancientBook-qa.html (iztro Q&A zh_TW) | `4dd127acf974b07c4c74c7fe6720575ed046a9fd24e5c163f0fc74ecf2d2846a` |
| scratch sv3/B/net/ancientBook-qa.zh_CN.html (iztro Q&A zh_CN) | `b9529c509121c754053e442d63f1ced2ac82107f02ca01f7feb329c0be45cbba` |

All paths are under `docs/knowledge/research/` unless they start with `backend/` or `scratch`. The three wikitext hashes equal the v2 values, so their MediaWiki sha1 bindings carry over.

The input list on the v2/v3 side has one gap. The brief named a "v2/v3 CROSS_SOURCE_CONFLICT_REGISTER", but only the v2 file exists, and that is the one used.

### Outputs

| File | sha256 |
| --- | --- |
| TEXTUAL_CONFLICTS.json | `5d7820a58294e0352dcd273fb0b87fdb005f469247d6eb11335fb31b995007cd` |
| CONFLICTS.md | `7e48e7cb6d78d0786678bbe2f43b647adfc3729bcddfa12f6fcfa5c935cf608b` |
| README.md | not self-hashed |
| scratch linehash.py / qcheck.py / linehash_out.json | `a974f926…` / `70023508…` / `2729655b…` |
| scratch loc.py / recs.py / q1.py / q2.py / q3.py / blob.py / lfhash.py | `cb5faf23…` / `0370457f…` / `2a179923…` / `57178c7c…` / `a76296f5…` / `210ae1fe…` / `50921341…` |
| scratch loc_out.json / recs_out.json / q3_out.json (LF hash; written with CRLF by Python on Windows) | `c6976952…` / `65f2bf67…` / `6a9ade1f…` |

All committed outputs are UTF-8 with LF line endings and a trailing newline.

### Quotation

Per the contract and the Lead ruling, Qing text appears only as already committed in `source-reproducibility-v3/qing-excerpts/`. Every other cited Qing line is given as a locator plus its line sha256, in `TEXTUAL_CONFLICTS.json` → `lineHashes`. That block is computed by `linehash.py`; the convention is stated in `lineHashConvention`.

Outside the committed excerpts, the only Han text is:

- the single disputed characters;
- two-character star names and term forms;
- titles.

`qcheck.py` verifies this for all three files. No T1, V1 or H1 text appears.

### Limits

- Every Ming W1 reading is a single-pass AI transcription. No human has checked any of them.
- The converter explanation is an AI inference from one-to-one character counts. It has not been confirmed against the converter's source or its tables.
- TC-15 was not examined.
- No print or image witness was read for TC-01 or TC-04.
