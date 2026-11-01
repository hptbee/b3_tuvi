# Cự Môn and Thiên Tướng × Mệnh release record (cohorts `menh-cu-mon-1`, `menh-thien-tuong-1`)

**Status:** release record for branch `claude/menh-v3-cohort-cu-mon-thien-tuong`, stacked on the Vũ Khúc × Mệnh release (merge after it). **Merging the pull request publishes** the four records below (automatic release, OD-REL-02). It is not an owner decision, adopts no domain decision (D-8 / D-8a stay open) and claims no source authentication or rights clearance.

The two stars share one change because both cells come from the same Wave 1b source family, which the executor already loads. Each star has its own editorial packet.

## Released records (after merge)

The whole verified, gate-closed sets of both cells ([MENH_14_STAR_COVERAGE_2026-11](../planning/MENH_14_STAR_COVERAGE_2026-11.md) §3):

| Unit | J2 | Clause | Polarity |
| --- | ---: | --- | --- |
| `M3:menh:cu_mon:04` | 292 | 六庚六丁生人，辰戌安命卻不富貴 | unfavourable |
| `M3:menh:cu_mon:05` | 292 | 子午宮安命，丙戊生人孤寡夭折 | unfavourable |
| `M3:menh:cu_mon:06` | 292 | 六甲生人居卯宮雖入廟，與擎羊同度破局平常論 | unfavourable |
| `M3:menh:thien_tuong:04c` | 312 | 天相又能化廉貞之惡 | favourable (a mitigation) |

`cu_mon:05` is served at full strength ("cô quả … yểu chiết (mất sớm)"), attributed to the book. Its caution says it is a traditional image and not a prediction about the reader's family, health or longevity. Where the book gives a reading that runs the other way on the same charts with no precedence, the notice says so: 石中隱玉格 when Thân is also at Tý/Ngọ, and, for female charts with Tả Phù or Hữu Bật, the female verse's 壽更長.

Texts:
- [cu-mon](../knowledge/research/v3-m3-menh-cu-mon-editorial/candidates.authored.json)
- [thien-tuong](../knowledge/research/v3-m3-menh-thien-tuong-editorial/candidates.authored.json)

[REVISIONS-5](../knowledge/releases/v3-interpretation-units/revisions/REVISIONS-5.json) revises `cu_mon:06` once and `thien_tuong:04c` twice, on the normal rejection-motivated path. No correction entry is used or added.

## Reviews

Profile `claude-opus-editorial` (`claude-opus-5-5`, tier default). Each review was done by a fresh Claude Code subagent.

**What each reviewer saw.** The setup was the same as for the Vũ Khúc release. Each reviewer worked in one directory holding only two files:
- `bundle.json`: the canonical `prepare-ai-review.mjs --library v3` bundle. For a revised record, `editorialDefinition.revision.rationale` is replaced by its sha256.
- `policy.md`: the editorial policy, sha256 `cf165d06…5624`.

Each brief:
- named those two files and their sha256;
- included the rubric rules and the report template;
- did not include the author's verdict, any rationale, or any earlier verdict or findings.

The briefs of the three later sessions (`a0db6bedcbb0e35d6`, `a6f72d6add4c8b257`, `aa08e0730512f48a0`) also stated the finding key shape (`severity`, `text`, optional `locator`).

The host transcripts confirm that each reviewer read only the files in its directory. Besides reading and writing its report, each ran the UTC-time command and, in some sessions, hashing or JSON-validation commands on those files. The two sessions below also rewrote their own report once.

**Format-only fix, disclosed.** The first `cu_mon:05` and `cu_mon:06` reports used other key names for findings, and `record-ai-review.mjs` refused them (`AI_REPORT_MALFORMED`). The same reviewer sessions were resumed with one instruction: rename the finding keys and change nothing else. Each renamed its own keys with one `sed` substitution, recorded in its transcript (`location`/`description` and `field`/`note` became `locator`/`text`).

The bytes each session first wrote are recoverable from its transcript's `Write` call:
- `cu_mon:05` pre-rename sha256: `727106b82851deae51ab60ddd70261065e5da54e80959d0960b01a7fadccd1d5`.
- `cu_mon:06` pre-rename sha256: `f750f07f61afee640420d2ffd7aa592b8110c756964a4060452ad4b56551fcdd`.

Applying the same key substitution to those bytes reproduces exactly the recorded report sha256 (`6565cc95…8374` and `076bd087…75c4`), so nothing else changed. Two things in those reports are inexact as a result:
- Their `reviewedAt` is the original review time, earlier than the rename.
- Their `provenanceEvidence` predates the rename and does not mention it.

| Unit | Decision | Reviewed digest | Report sha256 | reviewedAt |
| --- | --- | --- | --- | --- |
| `cu_mon:04` | approved | `a7323a3fff85e1c48bac0f24064d35c481b4c248e6b25e99920491f7c24eeac4` | `e51cd39b111d2187d0fe57ea2cda44bd56ccf3dce213c9f906ab786a18cb8f02` | 2026-11-01T17:02:05Z |
| `cu_mon:05` | approved | `afbd6af1fc2863f8cd6be938cd04a3e97357592a739e9dd46738893e39d173e6` | `6565cc95a940bca231b43d237e859b11752ae44b28069fe464b11e075bf78374` | 2026-11-01T17:01:47Z |
| `cu_mon:06` | rejected | `9d916677f808f9ed757b767d24b025d2608ca1634cf914c1e334af360ce027e3` | `076bd0875adcaec860733da290962c99ce6927a64095407cf2bdc191c46775c4` | 2026-11-01T17:02:30Z |
| `cu_mon:06` | approved | `723710776b0994cc96a361b1b5e1bce24410202f671a350e9d296fa7d6427fa3` | `14f717437038d3950f17c6ae7bd12a01f34605991f171490c4822b7b9140b1ee` | 2026-11-01T17:05:50Z |
| `thien_tuong:04c` | rejected | `6a7db96462786afb1d273bcdb7ff824d1e305da622d5ebe72c8ad85b24a38b28` | `537d0bdd26e12c9b5a5c61d2bcd4f6b0e53e171b409712dc77f9c1fbf973c79d` | 2026-11-01T17:02:14Z |
| `thien_tuong:04c` | rejected | `48bbe1ada3be7515fa3718ce4429f698faa1d529987cffdae9dafa598f368b3e` | `04641f11723bdbe11f3093112e63b4439ad0422c9c705733486f4143011910a9` | 2026-11-01T17:05:52Z |
| `thien_tuong:04c` | approved | `95db07a828f5e4122c03866859be125500d7bcb44b1ac668d229fefe2f211b1d` | `5c6c7344fc8ad22379fbc7edfcf24693beada6d534afa67208fc51615ab4c813` | 2026-11-01T17:08:37Z |

**Rejections.**
- `cu_mon:06` (MEDIUM, conditional_applicability and disputes_and_gaps): the record applied the male verse J2:303 to every chart of this kind and dropped 火鈴逢之. It then treated that open reading as settled and called it heavier.
- `thien_tuong:04c`, first review (MEDIUM, polarity_preservation): the female verse of the Liêm Trinh entry was truncated (定主…只好偏房娼婢容), and the seat-free 性硬浮蕩，好忿爭 was missing.
- `thien_tuong:04c`, second review (MEDIUM, polarity_preservation): the Liêm Trinh readings were one-sided. The favourable male verse J2:227 and the female mitigation 雖惡殺沖破不為下局 were missing.

## Provenance (host-recorded claims, not confirmed with the provider)

Parent session `7fdb6650-b369-44a2-b154-7f054e713775`. Transcripts are at `subagents/agent-<id>.jsonl`, and the host-recorded model is `claude-opus-5-5` throughout. Request ids are read from the host transcripts. The Owner should check them.

- **cu_mon:04**: `a4e6c70ceaacc4a27`, sha256 `e82b29ff534bfa1dba40c6b322b4d4f530faf2b825b3fa3a8d474bc945c6fa28`, 17:01:09.636Z–17:02:51.478Z. Request ids: `req_011CgcZq3MRiJag1rCdwcGGA`, `req_011CgcZqcAPMvf5vTEjn9z3P`, `req_011CgcZqwJp11DopWMLHyuLA`, `req_011CgcZu7Jfo18v1pTFMviSL`, `req_011CgcZwTkHMuFtHUK5FHYFG`, `req_011CgcZwpqJHNxKpv5fyR8X8`.
- **cu_mon:05** (including the key rename): `a45aa0ff035510656`, sha256 `bedc1885adf1f6636b869db5933b42b2250fd3ebc4599ebd31fbc634a0aaa3dd`, 17:01:09.646Z–17:04:19.004Z. Request ids: `req_011CgcZq3hGM9PbkPxkeaPv3`, `req_011CgcZqNZpfahHv3cDBPv9R`, `req_011CgcZsqKxbm5PY6oLa3V5m`, `req_011CgcZuoQBKyivoEyjS8rDW`, `req_011Cgca2G1VjQCrvJ6uEKQve`, `req_011Cgca314boa5Mtqwcx8Pj8`, `req_011Cgca3ThjaTJ26X1jfGJnx`, `req_011Cgca3fTAV2XjWLTPiT5MB`, `req_011Cgca3xxNJxG6QVVQXSPeD`, `req_011Cgca4KRgPgAntd7gWMaUt`.
- **cu_mon:06, first review, rejected** (including the key rename): `a547ca1176ff02baa`, sha256 `922a77753e2c9b9c70e849e55704e31ede4585b7c47fbebcf15cb20a17982d33`, 17:01:09.654Z–17:04:09.222Z. Request ids: `req_011CgcZq3rgyLY5sgcfsvrK2`, `req_011CgcZqM7X5gqcLTiHVagbN`, `req_011CgcZsryRb53xvac6xE5qt`, `req_011CgcZv7qwWzPq2D3fTZstL`, `req_011Cgca2GmdX5MjxziTgjLCp`, `req_011Cgca34ZC2KYx3vAEeKKz8`, `req_011Cgca3UBzyEnL7Byghi9aQ`, `req_011Cgca3dKvcFPYHPUq8Ycyj`, `req_011Cgca3rE4Un4KsG8uCw5PQ`.
- **cu_mon:06, second review, approved**: `a0db6bedcbb0e35d6`, sha256 `80736c904c465befc0e59fa7ac5735e3917ee0f4a7535da9f94fbb123c2d6c73`, 17:05:12.893Z–17:06:33.294Z. Request ids: `req_011Cgca8xbvpcSWZz9VK5WW5`, `req_011Cgca9EhJPcwvuNH6pndKh`, `req_011CgcaBkZTcLZt1LimLhdFW`, `req_011CgcaEFQcF4DcznX1qY2Mi`.
- **thien_tuong:04c, first review, rejected**: `a461f1a741cdf735e`, sha256 `cb456b42c34ca4872667611172bfbbd0fa22396782fa535734597df407588de6`, 17:01:09.663Z–17:02:58.661Z. Request ids: `req_011CgcZq3oxqz6iG6r9QkzHG`, `req_011CgcZqPa6f8W3x6jzRSnQD`, `req_011CgcZumzLuVVM9B35HX1X8`, `req_011CgcZxAFr9QsBpWEij9rKC`.
- **thien_tuong:04c, second review, rejected**: `a6f72d6add4c8b257`, sha256 `0d1453e9176b7d6c9aa234c4eb9089a46764f8aa2136a8c4494493eeeda3f4df`, 17:05:12.901Z–17:06:37.654Z. Request ids: `req_011Cgca8xgPxSAyQaef5w6qm`, `req_011Cgca9KF9tH7qPz2ZerFi6`, `req_011CgcaBtp3ySFMUZKKUmBHo`, `req_011CgcaER8zp8bMh9BJNWgnT`.
- **thien_tuong:04c, third review, approved**: `aa08e0730512f48a0`, sha256 `a41451f083926aaffa5c829dd2543fe8d4d57dbbb6dea0deadad9916a37cb49c`, 17:07:46.497Z–17:09:27.873Z. Request ids: `req_011CgcaLHFANikBrBEDiKpRd`, `req_011CgcaLcZW3DGmLg25ZCnKA`, `req_011CgcaQ14SS1aW7AX3WiN4t`, `req_011CgcaSn5uVTLL3qhJkqCMH`.

Independence: each reviewer is a fresh subagent of the authoring session. The Owner decides at merge whether that counts as a separate session under RELEASE_GOVERNANCE_V2 §3, as for #345, #348 and the Vũ Khúc release.

## Builder

Dry run before any review was recorded: 16 candidates, 9 released, and the 4 new records `WITHHELD` / `AI_NO_DECISION`. After recording: 13 released, and 3 withheld (the remaining Ref001 records). `buildV3Release.mjs --check` and `check-star-ledger.mjs` pass.

## Engineering

- `v3Content.js`: the id pattern accepts the later wave ids `M3:<palace>:<star>:<nn>[a-z]`, palace first. The cell of a unit is always read from its source unit.
- `v3Content.js`, `v3Inputs.js` and `v3Policy.js` hold the four ids, their identities, both cohorts (pinned with the Wave 1b units file) and their definition digests.
- The executor needed no change, because it already loads both Wave 1 families with the full relation closure.

## Real charts (live HTTP, `backend/test/v3WaveRelease.integration.test.mjs`)

| Selection | Birth input | Result |
| --- | --- | --- |
| Cự Môn / Mệnh | 1987-05-14 h2 male | released: `04` |
| Cự Môn / Mệnh | 1978-12-13 h0 male | released: `05` |
| Cự Môn / Mệnh | 2024-12-23 h18 female | released: `06` |
| Cự Môn / Mệnh | 1974-03-24 h12 male | no_applicable |
| Cự Môn / Mệnh | 1978-02-03 h16 female | no_applicable (Cự Môn not in Mệnh) |
| Thiên Tướng / Mệnh | 1987-06-18 h12 female | released: `04c` |
| Thiên Tướng / Mệnh | 1997-02-10 h20 female | no_applicable (Thiên Tướng with Tử Vi) |
| both | 1967-07-07 h18 male | not_evaluable (uncertain calendar) |

None of these four records carries a convention or a live contradicting peer, so no CONTESTED or convention-dependent case exists for them.

## Research packets

- Two new cohort packets, each with its own validator and tests.
- [Ledger v5](../knowledge/research/v3-p2-cell-coverage-ledger-v5/README.md) records 5 released cells. Ledger v4 is left as committed.
- `freeze-research.mjs` added manifest entries only.
