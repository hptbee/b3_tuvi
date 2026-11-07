# Thiên Di batch 1: release record

**Merging this PR publishes** the four units below (OD-REL-02). This record adopts no owner or domain decision. It claims neither source authentication nor rights clearance.

| Unit | Token | Clause | Polarity | Outcome | Digest |
| --- | --- | --- | --- | --- | --- |
| `P2:tu_vi:thien_di:1` | `v3u-UDI6dHVfdmk6dGhpZW5fZGk6MQ` | J2:688 天府同出入通達 | favourable | **RELEASED** | `294803bfd13edb632ab4c8438fdd90152e5a280171a55d460a513c0542f0d97a` |
| `P2:tu_vi:thien_di:2` | `v3u-UDI6dHVfdmk6dGhpZW5fZGk6Mg` | J2:688 天相同在外發財 | favourable | **RELEASED** | `4d7817605715525cb32f751bedddbf653cdd3aef6bc7be085807276eee8becbd` |
| `P2:thai_duong:thien_di:1` | `v3u-UDI6dGhhaV9kdW9uZzp0aGllbl9kaTox` | J2:690 太陽宜出外發福不耐靜守 | favourable | **RELEASED** | `9ed1eecd59c6252080086f6be0b706d67a6322f51edc0cd4d9d89126a23d4daa` |
| `P2:thien_dong:thien_di:1` | `v3u-UDI6dGhpZW5fZG9uZzp0aGllbl9kaTox` | J2:692 天同出外遇貴人扶持 | favourable | **RELEASED** | `c6aaf61bec4ecfd763da8133d93265c5b85737ad5bd116140355b04346986ff9` |

The V3 artifact goes from 59 candidates to 63, and from 45 RELEASED to 49. Every earlier RELEASED digest and review is unchanged.

The encoding is described in `docs/knowledge/research/v3-p2-thien-di-units/README.md`. It covers the six-malefic exclusion (EX-1 end tails, host-gated by B3-ADJ-v1-016) and the H4 supporting-star lines J2:702-710. Only the J2:706 Lộc Tồn 會 arm is not subsumed; it is UNRESOLVED.

**Registration.** The packet is registered as family `thiendi1` of the existing Tài Bạch-family registry. `registerTaiBach.mjs` now accepts an explicit `palace` on a family (default `tai_bach`), and the compiler anchor check reads it. Existing family pins are byte-identical.

## Review history

Each review ran in a fresh Claude Code subagent (profile `claude-opus-editorial`, model `claude-opus-5-5`). Each reviewer read only `bundle.json` (from `prepare-ai-review.mjs --library v3`) and `policy.md` (a copy of `INTERPRETATION_EDITORIAL_POLICY.md`) in its own scratchpad directory. There was one round per record and none was rejected.

| Record | Decision | Findings | Reviewer agent |
| --- | --- | --- | --- |
| Tử Vi :1 | approved | 1 LOW, 7 INFO | `a94ee783fd6d96a32` |
| Tử Vi :2 | approved | 1 LOW, 8 INFO | `ad8dd91f238228fe9` |
| Thái Dương :1 | approved | 1 LOW, 5 INFO | `a325e579ffd6fdd93` |
| Thiên Đồng :1 | approved | 0 LOW, 6 INFO | `a3b0c83e00c273a54` |

**Format correction (disclosed).** The first reports of Tử Vi :1, Tử Vi :2 and Thái Dương :1 used the finding key `note` instead of `text`. The recorder refused them as `AI_REPORT_MALFORMED`, so nothing was recorded. Each of these three reviewers was asked to rename that key in its own `report.json` and change nothing else, and each did. The decisions, wording and `reviewedAt` are the reviewers' own.

**Independence.** A fresh subagent of the authoring session is not a separate, non-authoring session. The owner decides at merge whether it counts under RELEASE_GOVERNANCE_V2 §3.

**Open LOW findings.** None was revised.

1. Tử Vi :1 and Thái Dương :1: `exclusionVi` says the reading is withheld when malefics are only opposite. That comes from the B3-ADJ-v1-016 alternative (APPLIES_UNDER_CONVENTION is never served), not from the base tree. The behaviour is accurate, but the wording is compressed.
2. Tử Vi :2: the note "only share a palace at Thìn/Tuất" is chart-structure knowledge, not source text. It is accurate.

## Real-chart behaviour (engine casts, not expert goldens)

`witness-inputs.json` holds 26 casts covering these roles:

- positive: APPLIES, convention-free;
- malefic in Thiên Di: EXCLUDED;
- opposite-only malefic: APPLIES_UNDER_CONVENTION;
- Lộc Tồn arm: UNRESOLVED;
- wrong host, wrong co-host and solo host: DOES_NOT_APPLY;
- Thái Dương + Thiên Lương: UNRESOLVED;
- VCD.

Tử Vi :2 has no Lộc Tồn witness, because Lộc Tồn is never at Thìn/Tuất. `scripts/release/prepare-thien-di-batch1.test.mjs` replays every case through the canonical executor and the public HTTP surface.
