# Reading conflicts and status consistency (Agent B, P0)

Scope comes from [CONTRACT.md](../CONTRACT.md): 諸兇 vs 諸吉, the de-ngo-hung-do status, and a scan for similar status inconsistencies. No frozen file was edited. Corrections are proposed as addendum entries only, each with the old value, the new value, the evidence and the file:line.

A text match is not authenticity, corroboration, interpretation, expert approval, runtime authorization or release permission. Nothing here is `SOURCE_VERIFIED`.

## Findings

| # | Subject | Result | File |
| --- | --- | --- | --- |
| 1 | 諸兇 vs 諸吉 at WS1 L222 | `MATERIAL_TEXT_DIFFERENCE` between two digital copy families. WS1 rev 7913704 (and its zh-hant render) read **吉**. The pinned iztro Q&A reads **兇** in zh_TW (blob `a0f07762…`) and **凶** in zh_CN (blob `2687e546…`). The repo excerpt is a faithful extraction of the zh_TW page. **This is a copy-family divergence, not a B3 transcription error.** TV-06 depends on the reading directly. TV-09 has the same completeness effect. Neither classification is expected to change. Which reading is correct is undecided (HQ-B-01). | [ZHU_XIONG_ZHU_JI.json](ZHU_XIONG_ZHU_JI.json) |
| 2 | de-ngo-hung-do AI_ACCEPTED vs reviewers CONFLICT | `CONSISTENT_WITH_DOCUMENTED_RULE`. The reviewer `verdict` is the formula-comparison label (crossReview.js:101-103). The two reviews agree on every field, so the comparator returns AI_ACCEPTED with `formulaComparison` CONFLICT (:129-140). Replay reproduces the record. v2 OD-04 mixed up the two vocabularies. | [STATUS_CONSISTENCY_AUDIT.json](STATUS_CONSISTENCY_AUDIT.json) |
| 3 | Scan for favourable status without override | **0 cases.** 63/63 Sprint 9/9C comparator decisions replay to their stored status. No record is AI_ACCEPTED while its reviewers disagree. Two documented cases (B-SC-03 re-serialisation, B-SC-04 scope narrowing) and one labelling hazard (B-SC-05: 12 records read AI_ACCEPTED next to formula CONFLICT) are recorded. | [STATUS_CONSISTENCY_AUDIT.json](STATUS_CONSISTENCY_AUDIT.json) |
| — | Questions for the owner or a human reader | HQ-B-01 (reading), HQ-B-02 (close OD-04), HQ-B-03 (re-serialisation procedure) | [HUMAN_QUESTIONS.json](HUMAN_QUESTIONS.json) |

Grammar and parallel structure lean toward 凶 (`更與諸殺同宮，或…` with an adverse consequence). That is **researcher inference, not a decision**. Concessive uses of 諸吉 elsewhere (WS1 L311) and a Ming 君子在野 gloss that combines 殺 and 吉 (W1 冊1 frame 72 L; WS1 L858 reads 而言临陷地 instead) keep the question open.

## Proposed addendum entries

| Id | File:line | Change |
| --- | --- | --- |
| B-ZX-01 | v2 `WIKISOURCE_REVISION_REPORT.md:50` | `LOCATOR_ERROR`: affectedCitations is in `REVISION_EVIDENCE.json:634`, not in `WS1_ROW_VERIFICATION.json` (which has no such key) |
| B-ZX-02 | v2 `FINAL_ASSESSMENT.md:51` | Attribute the reversed reading to the iztro copy family, not to the repo excerpt |
| B-ZX-03 | v2 `HUMAN_VERIFICATION_QUEUE.md:26` | Same as B-ZX-02. HV-04 is superseded by HQ-B-01 |
| B-ZX-04 | v2 `REVISION_EVIDENCE.json:634` | Add the missed citations: `LEGACY_MEANING_AUDIT.md` :80/:84/:88/:103, `SELF_CRITIQUE.md:21`, `HUMAN_REVIEW_REQUESTS.md:8`, `SUPPORTING_SCRATCH_ROWS.json:354-358` |
| B-SC-01 | v2 `HUMAN_VERIFICATION_QUEUE.md:17` | OD-04: not an inconsistency (owner to confirm, HQ-B-02) |
| B-SC-02 | v2 `WIKISOURCE_REVISION_REPORT.md:42` | Same as B-SC-01 |

## Evidence receipt

Run on 2026-10-19 by Agent B. No git commands were run. Scratch: `C:\Users\NCPC\AppData\Local\Temp\claude\D--Project-b3-tuvi\291a8a8d-767b-4a38-b536-843048b9d2f3\scratchpad\sv3\B\` (not committed).

### Network (2 GET requests, both to pinned copies)

The iztro pin had recorded hashes, so the fetches could be checked against them. Each was fetched once, with no retry.

| URL (raw.githubusercontent.com/SylarLong/iztro/2f00e2ab0c80b1632e55bc362f2ae26e121245cb/…) | Time (UTC) | HTTP | Bytes | sha256 | git blob (computed) | Matches pin |
| --- | --- | --- | --- | --- | --- | --- |
| `docs/zh_TW/learn/ancientBook-qa.html` | 2026-10-19T06:24:22Z | 200 | 84,542 | `4dd127acf974b07c4c74c7fe6720575ed046a9fd24e5c163f0fc74ecf2d2846a` | `a0f07762f10dd291aa6f049f841a1c0c937e1adb` | yes (batch-9 source-observations.json:40-41) |
| `docs/learn/ancientBook-qa.html` | 2026-10-19T06:24:47Z | 200 | 84,356 | `b9529c509121c754053e442d63f1ced2ac82107f02ca01f7feb329c0be45cbba` | `2687e546502926578864662a04a3a4672a2150bb` | yes (blob in fortune/modern-minor-stem/upstream-tree.json:1731-1736) |

### Commands

```
curl -sS -L --fail --max-time 60 -o net/ancientBook-qa.html <zh_TW URL>
curl -sS -L --fail --max-time 60 -o net/ancientBook-qa.zh_CN.html <zh_CN URL>
python -I ctx.py          # WS1 L219-226 from the scratch copy and the v2 API fetch; render counts
python -I iz.py           # git blob, clause offset and counts in iztro zh_TW; excerpt line 3 ⊂ stripped HTML
python -I scan1.py        # verdicts vs decisions, Tân Biên + 9C
python -I scan2.py        # verdicts vs decisions, interpretation + fortune
node replay.mjs           # repo comparator replay of 39 9C + 24 Tân Biên decisions (read-only)
python -I lfhash.py <inputs>   # sha256 after CRLF→LF
node backend/test/{sprint9cDiscovery,storedDecision,combinationBatch,sprint9Adjudication,sprint9Closure,decisionIntegrity}.test.mjs   # all exit 0
grep -rn "ziwei:3|ziwei-excerpt.txt:3|ziwei excerpt" docs backend/src backend/test   # citation inventory
grep -rl "合照，君子在野" (repo) ; grep -rl "君子在野" (scratch)                         # other copies
```

### Inputs (sha256 of LF content, which equals the committed blob)

| File | sha256 |
| --- | --- |
| docs/knowledge/research/knowledge-first-batch-9/qa-ziwei-excerpt.txt | `a527e1ee5669a11444a2ea11b3cf9f4e1913de3a8b961ab98d422195e6d03867` |
| docs/knowledge/research/knowledge-first-batch-9/source-observations.json | `d6fc5e1d4d1bf22854275c72f9bb7b5caad57505b03ed0ef835658bb9c28e00c` |
| docs/knowledge/research/knowledge-first-batch-9/knowledge-records.json | `14bf1c8ecc8cfc3e68d5da477ceeb78f0c3137d20f1e583a81da1432cc5e37f4` |
| docs/knowledge/research/knowledge-wave-3-1/source-review/LEGACY_MEANING_AUDIT.json | `538df7abb4058f441efb2058f3d5a0c679c3c96fc2fb2291720babc7b827319c` |
| docs/knowledge/research/knowledge-wave-3-1/source-review/LEGACY_MEANING_AUDIT.md | `f6a8f77cc23e812b7c5d3cc11d17c5eb0e7ad120ecdbc1a20341e9d150d24991` |
| docs/knowledge/research/knowledge-wave-3-1/source-review/HUMAN_REVIEW_REQUESTS.md | `7e0b9f498837ac8f12b83337124d582fe034ec6623e4a55f27bd7c488ae7e770` |
| docs/knowledge/research/source-reproducibility-v2/wikisource-revisions/REVISION_EVIDENCE.json | `82475f7d7e0a2cf6c40dad3122e90a6da9adb502fafc99e76204305ffb113f26` |
| docs/knowledge/research/source-reproducibility-v2/wikisource-revisions/WS1_ROW_VERIFICATION.json | `38d6b069d8c274b65f6a53e3fdaa9a28705a03c09686aa00d75dddbd9123628a` |
| docs/knowledge/research/source-reproducibility-v2/WIKISOURCE_REVISION_REPORT.md | `e5f7c358b0ae83df3288026aa2f5e3017bc6918d91dd9fc99b897a3a0c939fc0` |
| docs/knowledge/research/source-reproducibility-v2/HUMAN_VERIFICATION_QUEUE.md | `0eee7a9c49cf3f75cb26960bf9ce1b076322adc318b3086e3a13609120e4f3c5` |
| docs/knowledge/research/source-reproducibility-v2/supporting-scratch/SUPPORTING_SCRATCH_ROWS.json | `311db7ab354eb070aa2066ddcdb55fecd33cd942d883dc1f09663e0f333e3478` |
| docs/knowledge/research/sprint-9c/decisions/de-ngo-hung-do.json | `8080d30e9e5b57ed7ac2b3650567f57674e3ab4abc0b0ba77d1eea4672d023c0` |
| docs/knowledge/research/sprint-9c/reviews/de-ngo-hung-do/review-a.json | `6712a314eb4ce9fc66487b96bb794f68e41b786cc6e5479778776a6060760518` |
| docs/knowledge/research/sprint-9c/reviews/de-ngo-hung-do/review-b.json | `8bf42ae0e21c4b14809274725073732a88cfe1b6c10ce76049d39a2a0dc26ee7` |
| docs/knowledge/research/sprint-9c/review-manifest.json | `f5520e51dd3a8b427e4cf0880343cfd87186bbf53c3af76b81da06525c06d0de` |
| docs/knowledge/research/sprint-9c/passages/de-ngo-hung-do.txt | `24a290ef380d7018b6f817bf46164f201d2fd4181110628adde124524addc4e0` |
| backend/src/knowledge/crossReview.js | `1ad3c4a131cdbf46aa85c943c9b09d12abdc073aff3d609806894885851b4796` |
| backend/src/knowledge/decisionIntegrity.js | `112cdd2c357d5ea805e2f7c22e8fb7817289bc02be1ed4aacfaa3b6e61336efd` |
| backend/test/sprint9cDiscovery.test.mjs | `a804dea145c45daa3d084a98300104f43364bdb4f26c6861a5976c7035ba14e8` |
| docs/archive/sprints/tuvi/sprint-9/SPRINT_9C_SOURCE_DISCOVERY_REPORT.md | `5f9b65f3c59d442342245e5ac827083ddd885fb1e22bc3ed7ab10f21b5cbc139` |
| docs/knowledge/research/sprint-9-adjudication-matrix.json | `655b0ffd5ffb91f5b67b13ce446b3fd5aec2f7b96cf36c9d167d0e9f8c9ee10a` |
| docs/archive/prompts/B3_S9_CURSOR_EVIDENCE_ADJUDICATION_PROMPT.md | `ca3af99b720cb4ad8535aff56f9a998c9fabe2841c828363685e959900eaff48` |
| docs/knowledge/research/fortune/modern-decadal-stem/STATUS.md | `4f0e47b14aaeff6fbff28809dd1e9d9c7c7258a189f5c1eb7b63d384c84fac61` |
| docs/knowledge/research/fortune/modern-decadal-stem/independent-review/compared-initial.json | `e88babf480de899347dbd5d166f703472a0a59cf5dd96ba81c47845adea5407d` |
| docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/STATUS.md | `a60cd230ea769a250df447a391ee12665298c304a1bc0bdf8e8154e0cee8bbd2` |
| docs/knowledge/interpretation-decisions/tu-phu-dong-cung.json | `0eb63c851dde5aae142a521d477c5f519500f5e7cd0206db5a49857c63fd1c62` |
| docs/knowledge/DECISION_REVALIDATION.md | `c52f007435e48b206c731483e329553634294bdcc0e35cb68b70bfb4530d39fd` |
| docs/engineering/AGENT_ENGINEERING.md | `3a10a0ab80a4eea49a5473dcbfa43ad3e5e851130c968c17afdcbfd49f62d1e2` |
| scratch w2src/ws1/紫微斗數全書_卷一.txt and sv2/D/net/rev7913704.wikitext (WS1 rev 7913704) | `9beb8038a8b82154d15d81c8ff822423d4f0c7c006f536a86552adeaa594818a` (no CR) |
| docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt (line 55, W1 冊1 frame 72 L) | `c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a` |
| scratch dl/w1_dingju_C.txt (line 50, same text) | `55c96e2ba27209012ed992cd05f82f8d64c6df42da4511a402324f0e6cd04123` (no CR) |
| scratch sv2/D/net/rendered_850734_zh-hant.html | `0f7bed43db5c8f16eebd306ae88be05b9762c213a3c5a492bca77799c1d66d1c` |

The B-SC-01, B-SC-02 and B-ZX-01..03 oldValues are exact quotations, checked as substrings of the source files. B-ZX-04 is labelled as a paraphrase.

### Outputs

| File | sha256 |
| --- | --- |
| ZHU_XIONG_ZHU_JI.json | `0bfdcbae3d1e1beb4a350c22e2ca922e3fdc12820a4d761a004ab12957af79c8` |
| STATUS_CONSISTENCY_AUDIT.json | `490d52e943baed1b84e40ab8667a9ac665de5a4982b666c622792165bae860ae` |
| HUMAN_QUESTIONS.json | `73e15fd71044f1bb3edb3e1af530e27f034e35459ef63ec0325e2f7424030a29` |
| scratch replay_out.json (63 replays) | `5329400ccbe45347f954a6f4c861c2915f3f669af1bac9f88211ff76b8039094` |
| scratch scan2_out.json | `f3eb061a9c5c482aacf9461a9ef21b9a023306066fb3a4dcb262d7426285a36a` |
| scratch lfhash_out.json | `80533d7f53425c7f447274dedc9e616b1dace64cbaddaee4defea1e91804db32` |

All outputs are UTF-8 with LF line endings and a trailing newline. The two fetched HTML files stay in scratch and are not committed.

### Limits

- No print or image witness of 問紫微所主若何 was read. The W1 frame for it is an estimate.
- The iztro-docs pin `c409841b…` (`zh_TW/learn/ancientBook-qa.md`, batch 21) has no local copy and was not fetched.
- The W1 定貧賤局 gloss cited in the inference is a single-pass AI visual transcription in scratch and has not been checked by a human.
