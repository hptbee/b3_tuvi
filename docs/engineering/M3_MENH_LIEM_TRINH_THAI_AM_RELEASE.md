# Liêm Trinh and Thái Âm × Mệnh release record (cohorts `menh-liem-trinh-1`, `menh-thai-am-1`)

**Status:** release record for branch `claude/menh-v3-cohort-liem-trinh-thai-am`, stacked on the Cự Môn / Thiên Tướng release (merge after it).

**Merging the pull request publishes** the four records below. This is the automatic release of OD-REL-02. The record is not an owner decision, adopts no domain decision (D-8 / D-8a stay open) and claims no source authentication or rights clearance.

The two stars share one change because both come from Wave 2, and the executor gained Wave 2 loading for them. Each star has its own editorial packet.

## Released records (after merge)

These are the whole verified, gate-closed sets of both cells ([MENH_14_STAR_COVERAGE_2026-11](../planning/MENH_14_STAR_COVERAGE_2026-11.md) §3).

| Unit | J2 | Clause | Polarity |
| --- | ---: | --- | --- |
| `M3:menh:liem_trinh:08a` | 219 | 六甲生人命坐寅申者上格 | favourable |
| `M3:menh:liem_trinh:09` | 219 | 六丙生人命坐子午卯酉，橫發橫破不耐久 | mixed |
| `M3:menh:thai_am:05a` | 254 | 最喜六壬戊生人，在亥卯未宮立命合局 | favourable |
| `M3:menh:thai_am:05b` | 254 | 乙庚戊生人居亥宮立命上格 | favourable |

**`liem_trinh:09` and the co-live 能化其惡 (PR #350 research note, rated HIGH by its reviewer).** At Tý/Ngọ, Thiên Tướng always shares the palace with Liêm Trinh. So `liem_trinh:15b` (此星最喜天相同宮能化其惡) is live on every Tý/Ngọ Bính chart where `09` applies, and no relation records this. The unit encoding is not changed (it is frozen research).

The served `relationNoticeVi` of `09` discloses the conflict in reader terms:
- the book says Thiên Tướng in the same palace transforms Liêm Trinh's "ác";
- it does not say whether 橫發橫破不耐久 is covered;
- the sentence may be limited to the preceding 僧道 clause;
- the question is therefore unsettled, and the reading is shown as the book records it, without a conclusion either way.

The reviewer of `09` saw this text in the bundle. Before release, its own review found no HIGH or MEDIUM issue on this point.

The reviewed relation successor that research recommends (LIVE_PEER, UNRESOLVED, in the J2:219 sweep) is still the way to make it machine-visible. If such a relation is adopted later, `09` would evaluate CONTESTED at Tý/Ngọ and stop being served there, which fails closed.

Texts:
- [liem-trinh](../knowledge/research/v3-m3-menh-liem-trinh-editorial/candidates.authored.json)
- [thai-am](../knowledge/research/v3-m3-menh-thai-am-editorial/candidates.authored.json)

No revision was needed.

## Reviews

Profile `claude-opus-editorial` (`claude-opus-5-5`, tier default). Each reviewer was a fresh subagent.

Each reviewer saw only two files: the canonical bundle (nothing redacted, since none of these records is revised) and the editorial policy, `cf165d06…5624`. The brief stated the rubric rules, the report template and the finding key shape. It did not include any author verdict.

The host transcripts confirm that each reviewer did only the following:
- read those two files;
- ran the UTC-time command;
- wrote its own report.

| Unit | Decision | Reviewed digest | Report sha256 | reviewedAt |
| --- | --- | --- | --- | --- |
| `liem_trinh:08a` | approved | `384751e9ee74d712eb522406e1ba543977cca8128bd64b948b83c85f0e761a48` | `20602d7c6b197b19db321e69626a8d9d1107cf12e29722ab986969b772324ada` | 2026-11-01T18:09:28Z |
| `liem_trinh:09` | approved | `792a04043ea3cf59afd818dd092f414ce9314a3b957fe0412daa3c368a89d890` | `157959eb2b4f40b3f14f2c28877b1c8dfb946454083a0df09c973969208a5c3c` | 2026-11-01T18:09:18Z |
| `thai_am:05a` | approved | `672855511358e0bc01f33021f5ada3b75e1888d3a7ace039030852e8704b411a` | `525cf2de9273ff89c2e1513b69b2fc53957ba1dce73867b5a1e0ad7030452795` | 2026-11-01T18:09:13Z |
| `thai_am:05b` | approved | `10078ba5e4c703cc97c2d8c43627fed924593f2ca8106f579ae7d2ab545eb922` | `f0925edfa8a695681e471f393b12d5394d8356b3151f7875f8c84c6a35e042c1` | 2026-11-01T18:08:57Z |

## Provenance (host-recorded claims, not confirmed with the provider)

These come from the parent session `7fdb6650-b369-44a2-b154-7f054e713775`, transcripts `subagents/agent-<id>.jsonl`, host-recorded model `claude-opus-5-5`. The Owner should check them.

- **liem_trinh:08a**: agent `a9679d3e4be87339c`, transcript sha256 `b5c6ad5f891ff747b5f22bb9acaaad398f208f95fc4705b39f89181e4e05d436`, 18:08:21.577Z–18:10:27.279Z. Request ids: `req_011CgcexGmbMZF4DKNqGYLds`, `req_011CgceySXkWRhVo1zG8YSgN`, `req_011Cgcf39BapoWzVEEZf8ixd`, `req_011Cgcf6T1UQGPxfffNBQeMZ`.
- **liem_trinh:09**: agent `a5281807bf3c8a81d`, transcript sha256 `d76e6bae084bd09be86ec932ce282c541fc0b3612d7a6ab0a67e4ebebe451beb`, 18:08:21.594Z–18:10:14.971Z. Request ids: `req_011CgcexHBeQ6CXT2KuVa8gg`, `req_011CgcexyyqRowMjN9qq44hZ`, `req_011Cgcf2T3r3zHMBXbKdXafo`, `req_011Cgcf5e4DBJJEvxd1JjKnZ`.
- **thai_am:05a**: agent `a201fe403f64f8f9a`, transcript sha256 `8006a35379b657f8e3a872550d3e3525aa18dee7980b356e4cbed8860d6f6a00`, 18:08:21.607Z–18:10:09.461Z. Request ids: `req_011CgcexHK6UxkDxjNTm3JfT`, `req_011Cgcey3JFkPmVt135dKGok`, `req_011Cgcf23CPPHD8w3siWU8Vc`, `req_011Cgcf549mzpF5qw4Ak1ehv`.
- **thai_am:05b**: agent `a4681d70e8b20f651`, transcript sha256 `3baadca7b05e5bee7dcdb9bee046ae10f228b2461af51cd30043edde2cd48ced`, 18:08:21.624Z–18:09:45.775Z. Request ids: `req_011CgcexHRYQoBj6SwvNzNhj`, `req_011Cgcexk1wg8JKcykDe2oR4`, `req_011CgceztZi1ZE7NMBEwmknX`, `req_011Cgcf3GoUKJ5L532AvoLhv`.

Independence: each reviewer is a fresh subagent of the authoring session. Whether that is the "separate review session" of RELEASE_GOVERNANCE_V2 §3 is for the Owner to accept at merge, as for the earlier releases.

## Builder

- Dry run before any review was recorded: 20 candidates, 13 released, and the 4 new records `WITHHELD` / `AI_NO_DECISION`.
- After recording: 17 released and 3 withheld (the remaining Ref001 records).
- `buildV3Release.mjs --check` and `check-star-ledger.mjs` pass.

## Engineering

- `v3Execution.js`: the executor builds one closure registry per pinned wave family, Wave 1 and Wave 2. Each covers the family's released units plus their full relation closure, including blocked peers as literal absence guards and `W1-`/`W2-EXTERNAL-` guards.
  - Both registries are evaluated together through `evaluateP2CrossWaveCells`.
  - Wave 1 and Wave 2 relations never name a unit of the other family, so each closure is complete.
  - A differential check of the executor against the full Wave 1 + Wave 2 cross-wave cell matched on all 202 witness rows. `v3WaveRelease.integration` pins the same check.
- Cost: the first V3 request in a process now loads and compiles the pinned Wave 2 sources (about 2.6 s locally, once). Later requests are unaffected. The frontend test hosts warm the executor once before reporting ready.
- `v3Content.js`, `v3Inputs.js` and `v3Policy.js`: the four ids, their identities, both cohorts pinned with their Wave 2 units files, and the definition digests.
- `deploy/backend.Dockerfile`: copies every file pinned in `wave2-registry-pins.v1.json`, plus the two cohort files and the wave 2b/2c `SOURCE_EVIDENCE.md`.

## Real charts (live HTTP, `backend/test/v3WaveRelease.integration.test.mjs`)

| Selection | Birth input | Result |
| --- | --- | --- |
| Liêm Trinh / Mệnh | 1964-09-12 h14 male | released: `08a` |
| Liêm Trinh / Mệnh | 1966-02-12 h3 male (Tý, Bính) | released: `09`, with the 能化其惡 disclosure |
| Liêm Trinh / Mệnh | 1986-12-04 h8 male | no_applicable |
| Thái Âm / Mệnh | 1992-12-12 h10 female | released: `05a` |
| Thái Âm / Mệnh | 2005-05-08 h12 female | released: `05b` |
| Thái Âm / Mệnh | 1969-01-27 h4 male (Hợi, Mậu) | released: `05a`, `05b` |
| Thái Âm / Mệnh | 1988-04-13 h0 male (Mão) | not_evaluable (`05a` CONTESTED by J2:256) |
| Thái Âm / Mệnh | 1991-09-10 h12 female; 2002-03-12 h14 female | no_applicable |
| both | 1967-07-07 h18 male | not_evaluable (uncertain calendar) |

## Research packets

- Two new cohort packets, each with its own validator and tests.
- [Ledger v6](../knowledge/research/v3-p2-cell-coverage-ledger-v6/README.md) records 7 released cells and 0 VERIFIED-only.
- Additive freeze entries only.
