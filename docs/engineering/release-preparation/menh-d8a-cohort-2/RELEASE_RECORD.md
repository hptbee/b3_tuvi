# Release record: Mệnh D-8a cohort 2

These are seven Mệnh records served only under the owner-adopted decision `MDC-D8A/1#D8A-SOLO`. The decision is recorded in `docs/planning/adoption/M3-D8A.adoption.json`, which is pinned in `adoptionPins.json`. Each record is shown only when its star is the only main star in Mệnh. The serving rule is the one in `docs/engineering/INTERPRETATION_F_PUBLIC_GATEWAY.md`, section "Served under an owner-adopted decision", introduced with cohort 1 (`../menh-d8a-cohort-1/RELEASE_RECORD.md`).

## Records

| Unit | J2 clause | Polarity | Released digest |
| --- | --- | --- | --- |
| P2M3:pha_quan:menh:02 | 體型五短背厚眉寬腰斜，性剛寡合，好爭強 | neutral | `26c74a6664f4…` (REVISIONS-11 r1) |
| P2M3:pha_quan:menh:03 | 棄祖發福，好博禽捕獵 | mixed | `602d475c90c6…` (REVISIONS-11 r1) |
| P2M3:pha_quan:menh:24a | 破軍女命不宜逢 | unfavourable | `60594cc024a3…` |
| P2M3:vu_khuc:menh:02 | opening prose of the Vũ Khúc section | neutral | `c73a79fae162…` |
| M3:menh:cu_mon:08d | 此星在女命多有瑕玷 | unfavourable | `e299e23e7ccf…` (REVISIONS-11 r1) |
| M3:menh:thien_tuong:02 | 為人相貌敦厚持重，清白好酒食，衣祿豐足 | favourable | `ecf6e26cde07…` (REVISIONS-11 r1) |
| M3:menh:thai_am:02 | opening clause of the Thái Âm section | mixed | `6ddc3f77d4a3…` |

## Editorial review

Each review ran in a fresh Claude Code subagent session under the registered profile `claude-opus-editorial` (model `claude-opus-5-5`). The reviewer read only an isolated directory containing:
- the bundle;
- the cited files, taken as Git blobs with LF line endings;
- the full J2 transcription;
- the gateway contract;
- a sha256 manifest.

No reviewer had authoring context. The Vietnamese text was authored by separate Opus author sessions.

**Round 1** (7 reviews): three approved and four rejected. The rejections were:
- **Phá Quân 02:** the male and female verses were not disclosed (MEDIUM, Rule E).
- **Phá Quân 03:** the adverse rest of the section and the female verses were not disclosed (HIGH, Rule E). The text also attributed B3's grading to the book (MEDIUM).
- **Cự Môn 08d:** a J2:292 clause was detached from its sentence and other clauses were dropped. The J2:294–299 seat table and the J2:305–306 female verses were not disclosed (MEDIUM).
- **Thiên Tướng 02:** 僧道屯吉 was rendered as plainly favourable, dropping 屯 (MEDIUM).

**Revision.** `revisions/REVISIONS-11.json` is a text-only revision on the rejection path. Each entry is `motivatedBy` the committed rejection report for the exact rejected digest. Conditions, encoding and polarity are unchanged.

**Round 2** (4 fresh reviews): all four revised digests were approved. Each fresh reviewer saw only the new digest; no unchanged digest was reviewed twice.

### Provenance

The request ids and time windows below come from the host subagent transcripts. The provider has not confirmed them.

| Unit | Round | Decision | Reviewed digest | Window (UTC) | Model | Request ids |
| --- | --- | --- | --- | --- | --- | --- |
| M3:menh:cu_mon:08d | 1 | rejected | decdee21e4c4 | 2026-11-06T14:27:10.633Z → 2026-11-06T14:30:20.366Z | claude-opus-5-5 | req_011Cgmq8gLRNcGu2tSPDUNAs, req_011Cgmq9D2dYs6zvmEKX5LFC, req_011Cgmq9bcBYLRsDDv4EDUbs, req_011Cgmq9sfaJ5U6uvdqmMCTW, req_011CgmqCxPus2rEQvSjt9hhG, req_011CgmqDm3LFzJAS9p1ao77Q, req_011CgmqFE9mVJXGvwDe5UGBg, req_011CgmqHMbJRPox3x2YtPBCj, req_011CgmqLkwK4NgJDa9vsRttk, req_011CgmqMWLFzpkCSwgcngG35 |
| M3:menh:cu_mon:08d | 2 | approved | e299e23e7ccf | 2026-11-06T14:40:18.118Z → 2026-11-06T14:43:51.134Z | claude-opus-5-5 | req_011Cgmr8gxzLnNh8q7HY4FuQ, req_011Cgmr9AwjB5Tc3uxngGHFf, req_011Cgmr9cHiinqLZDY46Kw49, req_011CgmrCAaV46RhLrfdipDah, req_011CgmrD9mPqueahT62oaGcb, req_011CgmrDscaoLtUwKL7kGREM, req_011CgmrELohBfv4H87LGt2qZ, req_011CgmrExJ8x1FkTgNcrEff8, req_011CgmrJWnLpvt2CL1xnyhd8, req_011CgmrMnZT8fMs8uXiscvXK, req_011CgmrNaxEDAk2txsyRKGsG, req_011CgmrPG7vhcoBiSn328dga |
| M3:menh:thai_am:02 | 1 | approved | 6ddc3f77d4a3 | 2026-11-06T14:27:10.660Z → 2026-11-06T14:31:41.245Z | claude-opus-5-5 | req_011Cgmq8gN9vPKeiaesjme5f, req_011Cgmq9HL62CCuDsRT6ddvC, req_011Cgmq9oEg9J2QFRgrLj4wC, req_011CgmqCzEJFBb1jKy35M9vw, req_011CgmqDTHVCKsZsqgnkXha3, req_011CgmqE3vLGNKzkUvKoayby, req_011CgmqGQdKoAhfgFPXMzhXy, req_011CgmqHwHLZPNkNxUBJhkbZ, req_011CgmqJP3sioVJ9hBdMWb5R, req_011CgmqJr5ppTTHHTLJhngqY, req_011CgmqNEtcZmMUzDyXMdnYF, req_011CgmqNqC7cyout2ALo4Wxf, req_011CgmqPGPBRzKHxPnc3gtJZ, req_011CgmqStA5Gh6V4TbBzECyA, req_011CgmqTViURVueRSeXnKxG5 |
| M3:menh:thien_tuong:02 | 1 | rejected | eee40df0607c | 2026-11-06T14:27:10.645Z → 2026-11-06T14:30:50.392Z | claude-opus-5-5 | req_011Cgmq8gLuuxgpEMFkCTNRa, req_011Cgmq9BNubmEM6aNvgdtH7, req_011Cgmq9h2cZc2SehouKbsA3, req_011CgmqCJcooueUvXzWYR3wc, req_011CgmqCy9JvzNdsTQeNRTMp, req_011CgmqDXmrvz5SNLDUhxsK7, req_011CgmqECQ4PVr7ot9Ebir1h, req_011CgmqEgNpTVmzQ21NYc8MJ, req_011CgmqFAmch5w1WMdk6XBhV, req_011CgmqHMWLUMgqTqbkgrUDa, req_011CgmqKXuy6UrQhSb1wAgTY, req_011CgmqNwAXQRkm4hBhcvjsG, req_011CgmqPkfnTrKjWC6i28TCE |
| M3:menh:thien_tuong:02 | 2 | approved | ecf6e26cde07 | 2026-11-06T14:40:18.128Z → 2026-11-06T14:43:11.000Z | claude-opus-5-5 | req_011Cgmr8h4gZ56ozCmeCSTKL, req_011Cgmr9BL452HsJMzU9abmH, req_011Cgmr9aezc9Jx14QC84Czb, req_011CgmrCAQ5TfzbEDXmQMfyM, req_011CgmrCffDWXzCnbYGDPmL2, req_011CgmrDAqeRm5a5u7pZmWp3, req_011CgmrFzEzxkREB79jw3BTD, req_011CgmrGguEE3yLAxqywmoiL, req_011CgmrKo9rde3w7hUiiYAWf, req_011CgmrLNFBCjuJi4rhEVRXX |
| P2M3:pha_quan:menh:02 | 1 | rejected | ed6a5fa3c232 | 2026-11-06T14:27:10.575Z → 2026-11-06T14:30:31.904Z | claude-opus-5-5 | req_011Cgmq8gLATG5F7MnQqay2k, req_011Cgmq9BtBBjuvFEqgzgyQX, req_011Cgmq9jMGiUvzWrpjuFyhi, req_011CgmqCJNBV4FRvXKTcYhou, req_011CgmqD15uJfb9wXJvWQRHJ, req_011CgmqDX1UY64fKTdAKrV7R, req_011CgmqEFHhfQenYcPRb7abM, req_011CgmqEjXpnLpSSFjbFKtHP, req_011CgmqFDSrDktjLy7oZ3mzZ, req_011CgmqJbcw2AiZ3rbEqXYDD, req_011CgmqMtE9g4R531W43SHLA, req_011CgmqNY8wQn6BAV3LhBX7C |
| P2M3:pha_quan:menh:02 | 2 | approved | 26c74a6664f4 | 2026-11-06T14:40:18.100Z → 2026-11-06T14:43:41.945Z | claude-opus-5-5 | req_011Cgmr8h7RQCjjFrzPRUQLL, req_011Cgmr9Bmaiay91Wm3hpsH2, req_011Cgmr9au8kxnSPjhyDqDZH, req_011CgmrCAjuaboXPFzYfxnZR, req_011CgmrCimzQkFAvH9N2GVva, req_011CgmrDKwKuBS6Cbq3DZAFy, req_011CgmrH16csr24m8ckD5xPV, req_011CgmrHURRwpuvD9mBh6Htq, req_011CgmrJ3saE56pjgnjoiG2p, req_011CgmrJxKF8B3rrj7aiAHtS, req_011CgmrMwVDLCFVWa2gdmd8y, req_011CgmrNd2ys6aVVcs2Bf88d |
| P2M3:pha_quan:menh:03 | 1 | rejected | a679f81a9f0a | 2026-11-06T14:27:10.588Z → 2026-11-06T14:31:25.415Z | claude-opus-5-5 | req_011Cgmq8gpgWHTfAV21Abc9o, req_011Cgmq9CYbo7rZamgtTTo1L, req_011Cgmq9kUEbWZkGw3T7bH5q, req_011CgmqCxMBj2iy8ct9CML6x, req_011CgmqDhbhxr5GKDYi44XqP, req_011CgmqEGCktGf2Wwt4eUmJc, req_011CgmqGKSY5XhcQbNxLZpM2, req_011CgmqHaLkX9y28wF2KBvhd, req_011CgmqJ68dy2Z3b13cYZ4mC, req_011CgmqJbZhXbtsUsgWiPm6u, req_011CgmqNGR8dDgwyPFWJQyPB, req_011CgmqRh6nJhDfAY2LZfKkC, req_011CgmqSLdzVEPwad6M9nXse |
| P2M3:pha_quan:menh:03 | 2 | approved | 602d475c90c6 | 2026-11-06T14:40:18.109Z → 2026-11-06T14:44:17.143Z | claude-opus-5-5 | req_011Cgmr8gjMJFJrqyy6QMzD5, req_011Cgmr9PT4MFgFsBto5zdvU, req_011Cgmr9ivLKdhTp1XseQPvC, req_011CgmrA6g2xc7odigR8Wqce, req_011CgmrCAbjDVUxT9wwNo8TT, req_011CgmrCaFmW7eXiiky3Y5x6, req_011CgmrCwGZfw9ipGv5VRwey, req_011CgmrDMHC4X983YZLoc71C, req_011CgmrDr9GiXTubsrQquXTz, req_011CgmrEf6HKTL16GrKhnuw8, req_011CgmrLHBatTyBvKZp99oAj, req_011CgmrLsqfWF9Shz8VcFwmf, req_011CgmrQX19rjdgiuickLJQj, req_011CgmrRENJjjezQuGxsKmDi |
| P2M3:pha_quan:menh:24a | 1 | approved | 60594cc024a3 | 2026-11-06T14:27:10.604Z → 2026-11-06T14:30:23.292Z | claude-opus-5-5 | req_011Cgmq8gGguRJgNzGV1z6jk, req_011Cgmq9AkToDBUYxzc3sngM, req_011Cgmq9ZD4pcQUJiwnfUNZ4, req_011Cgmq9tTT8FthEaaKuZS2R, req_011CgmqCxNRrAJE3enXCvQty, req_011CgmqEH3NGG2x6v8vYBD3S, req_011CgmqEnxCepoyJV2tjU3Uh, req_011CgmqFoNXB252GQwcbakbE, req_011CgmqJ5jqUhsWEYyYfoDQb, req_011CgmqMMm5RxCHEmoHdH75i, req_011CgmqN1PkAmvykGpFYeHby |
| P2M3:vu_khuc:menh:02 | 1 | approved | c73a79fae162 | 2026-11-06T14:27:10.620Z → 2026-11-06T14:30:38.385Z | claude-opus-5-5 | req_011Cgmq8gRcygqFXHMBFE15i, req_011Cgmq9Db7AWS3yN1J5iT22, req_011CgmqByB2PJgtVxXXyFgnE, req_011CgmqCdx9auWTKi2LN1sm7, req_011CgmqEDXHDrBMudXgXd7DF, req_011CgmqEmHVfJjUE8fZ5E9Ft, req_011CgmqFMZFtQxW4TxQpheep, req_011CgmqJMyPp1jpAA9TQvPrB, req_011CgmqMz96ifwBMnhZRfyKP, req_011CgmqNoKzQKuqCp732mQgo |

**Disclosed deviations:**
- The round-2 Cự Môn 08d reviewer verified the hash of the editorial policy file but did not read its contents. It applied the policy summary from the project instructions loaded in its session instead.
- Some reviewers could not recompute `contentDigest` or the sentence-map hashes because the bundle does not state the hashing method. They verified the manifest hashes instead.
- Source authentication and rights stay UNRESOLVED and are not claimed anywhere.

## Runtime behaviour

The committed runtime was run with the real owner capability. The cases are in `backend/test/v3DomainServed.integration.test.mjs`, which reads each unit's committed ENGINE_CAST witnesses.

| Chart | Result |
| --- | --- |
| Solo-host positive | Served |
| Co-hosted chart (the scope question is UNRESOLVED) | `not_evaluable`, the record is not served |
| Sex or host negative | Not served |
| Without the capability | The declared records are dropped |

Effect on other readings: when a chart has a co-hosted Vũ Khúc, Thiên Tướng or Thái Âm in Mệnh, the selection may now report `undetermined` where it previously reported `no_applicable`. This is the existing fail-closed rule for a declared record whose scope is unresolved on that chart.

## Not covered

- Docker and hosted CI are DEFERRED and not claimed.
- The engineering and security review of the serving rule is in cohort 1's record. No gateway code changed in this cohort.
