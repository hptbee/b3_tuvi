# B19D19 — original-image verification and closed successor preparation

PR [#360](https://github.com/hptbee/b3_tuvi/pull/360), starting head `a59f2a676ead52e736d8df5f5be37d2205168a71`; main base `a8817dac02ff61bddfecbedaacdedd09b434c88e`. **Source-image access is resolved; adoption/release is not.** The conditional owner direction remains conditional, not a final ADOPT instruction. `04a` stays `ENCODABLE_PENDING_RESEARCH`, not READY/VERIFIED, and Thiên Đồng/Mệnh is not newly released.

## Original W1 evidence actually inspected

The National Archives of Japan catalog identifies Ming `新鋟希夷陳先生紫微斗數全書`, `子060-0001`, two冊/seven卷, with first-volume viewer [4468520](https://www.digital.archives.go.jp/img/4468520). Ordinary HTTP retrieved the [catalog](https://www.digital.archives.go.jp/file/1078787) and institutional IIIF images with status200. The web tool's catalog403 is a route-specific failure, not evidence that the original images are unavailable.

[image-observation.json](image-observation.json) records exact retrieval URLs, successful-response byte counts/SHA-256, timing, the seven previously pinned regions, four newly acquired context frames and four page-edge crops. All seven old regions reproduced their existing hashes exactly. The available IIIF service supplies context images at 3000×2262 (native metadata6300×4750; service size cap3000); these are not claimed to be unscaled native-resolution files. One initial edge request timed out and succeeded on a longer ordinary retry. No authentication or access-control bypass was used. Images remain local working evidence, not committed or asserted rights-cleared assets.

- **Q&A:** frame0019 contains `不宜六庚生人`; its continuation `居酉地終身不守` is on **frame0020, right page**. Page-edge AI readings show printed十五/十六. Region R02 and [R04](https://www.digital.archives.go.jp/content/item/da12/C102812180300/iiif/M2019050811103249305_0020.jp2/5320,700,300,1300/full/0/default.jpg) pin the text.
- **Prose:** the section begins frame0095; the exact `若在亥地庚生人下 / 局` continues onto **frame0096, right page**. Printed-label AI readings show二十三/二十四. Regions [R06](https://www.digital.archives.go.jp/content/item/da12/C102812187900/iiif/M2019050811103249305_0096.jp2/5220,780,540,3300/full/0/default.jpg) and R07 pin the target clause.
- The older “f.20/f.95” references are viewer-frame shorthand, **not printed folio numbers**; neither is a complete locator for the prose target without frame0096.

Two separate agents directly inspected the original institutional images. Both reviews were **non-blind AI reviews** (the earlier reports and owner direction were already available), not human readings, independent physical witnesses, source authentication or registered editorial approval. Region/full-context/crop views are dependent views of one W1 digitization. Wikisource, iztro/J2 transcriptions, archive.org copies and Vietnamese translations do not become additional independent print witnesses by agreeing.

## Evidence-backed disposition and Vietnamese gloss

The viewed print supports preserving the two **literal source statements**, with distinct seats and outcomes. It does not prove whether the compiler intended two compatible rules, inherited variant readings or a transmission error; it supplies no cross-reference equating them.

W1 is unpunctuated. Modern commas, normalized line breaks and bracketed “[Thiên Đồng]” are editorial transcription/gloss aids, not printed punctuation or additional source conditions.

- Prose: “Nếu [Thiên Đồng] ở Hợi, người sinh năm Canh: **hạ cục**.” `下局` is an outcome classification, not the brightness grade hãm. Keep the unfavourable polarity; do not turn it into a modern personal prediction.
- Q&A: “Không hợp với người sinh năm Canh khi [Thiên Đồng] ở Dậu; **trọn đời không giữ được [đối tượng không được văn bản nêu rõ]**.” `六庚` denotes Canh-born years in the sexagenary cycle, not six extra stem conditions. Do not supply wealth, office, marriage or family as the omitted object.
- Do not emend Hợi to Dậu, merge predicates, call them equivalent, or import the subsequent Q&A `會四殺居巳亥為陷` into the Dậu clause. Keep the Q&A statement context-only until its source/scope is registered.
- W1's adjacent prose shows `羊陀鈴忌` **without 火**; the `更使/便` glyph is less certain. J2's frozen `04b` says `更遇羊陀火鈴忌`. This evidence verifies the target 04a clause, not verbatim equality of the entire J2 paragraph. `04b` remains unresolved with its own source/attachment/Tứ-Hóa/convention dependencies.

## Implementation delivered without activating authority

[successor.proposed.json](successor.proposed.json) is an explicitly **non-registered, non-executable draft**, retaining the frozen 04a clause, AST, disputes, blockers and status. It pins the complete image observation, original packet/unit, conditional direction and 04b/13b identities/relations. It is not a new active Wave2 family or an adoption record. Frozen research, source registry, positive allowlist, successor overlays, registry pins, releases and approved digests are unchanged.

The checker is read-only. Offline success means these preparation records match their pins and preserve closed gates; it does not mean images were re-downloaded, authenticated or approved. The optional local-image check verifies actual acquired bytes. Metadata mutations attempting READY/RESOLVED, human/owner approval, changed source scope/gloss/image hashes, QA activation or loss of 04b/13b fail. Independent engineering review's MEDIUM R-E01 (observation/gloss/review metadata was initially insufficiently pinned) was fixed by binding the whole observation and tightening its fields; mutation regressions cover it.

Real-chart tests use empty names, the default school/calendar and [four versioned engine inputs](../../../../backend/test/fixtures/b19d19-real-casts.json):

- 2000-02-23 h5 **female**: Mệnh Hợi, Thiên Đồng, Canh. Prose necessary facts match; active 04a/04b stay UNRESOLVED. Male-only 13b is correctly DOES_NOT_APPLY here.
- The same input **male**: same major-star/seat facts; 04a/04b/13b all UNRESOLVED. 13b is retained as EVALUATED/SHOWN_TOGETHER; `live:false` is not treated as absence or as a negative verdict. This is the favourable-peer counterexample the female witness alone cannot cover.
- 2016-09-11 h20 female: Hợi but Bính; prose DOES_NOT_APPLY.
- 2020-09-14 h21 male: Dậu/Canh; prose DOES_NOT_APPLY while the separate Q&A necessary context matches. That context check is **not** Q&A execution or proof that no other reading applies.

Raw stem/host/branch comparisons are independent of the semantic evaluator. Runtime status literals are engineering regression observations, not independent natal goldens or publication authority. Tests check current registry single-identity projection and actual HTTP→strict client→React withholding, with no source/peer details escaping publicly.

## Exact remaining action

**Missing now: explicit final DR-B19D19-LAYER adoption of the two-clause encoding disposition after review of these image/gloss pins.** The existing owner-direction document and the present task explicitly do not provide that adoption. No human verification is claimed. The historical human-reading+gloss alternative remains unavailable; it is not invented as a universal prerequisite to all preparation.

After legitimate final authority: author/review the active READY successor in a new packet, register its source family and retire only frozen04a from cell projection, preserve 04b/13b and all unresolved disclosures, repin the registry, verify witnesses and the other13 stars, then obtain genuine digest-bound registered editorial/release approval. A direction, image hash, draft, test PASS or AI domain opinion cannot perform those steps automatically.

Coverage therefore does not increase; existing frozen ledgers are historical snapshots and are not rewritten to force READY/VERIFIED. No new adoption file, source registration, public prose or release claim is made.

```sh
node backend/scripts/checkB19D19Preparation.mjs --check
node backend/scripts/checkB19D19Preparation.mjs --check --images-dir=.b3/autodev/b19-source
node --test backend/test/b19d19Preparation.test.mjs backend/test/b19d19Preparation.integration.test.mjs
npm run test --prefix frontend -- src/components/B19D19Preparation.http.integration.test.jsx --maxWorkers=1 --minWorkers=1
```

Actual validation results and exact tested commit are reported on PR #360. Docker/packaging, infrastructure, hosted CI, M0/M1 and deployment remain deferred. No merge is performed.
