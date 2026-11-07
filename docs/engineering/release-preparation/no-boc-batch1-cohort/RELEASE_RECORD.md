# Nô Bộc batch 1: release record

**Merging this PR publishes** the four units below (OD-REL-02). This record adopts no owner or domain decision. It claims neither source authentication nor rights clearance.

| Unit | Token | Clause | Polarity | Outcome | Digest |
| --- | --- | --- | --- | --- | --- |
| `P2:tu_vi:no_boc:1` | `v3u-UDI6dHVfdmk6bm9fYm9jOjE` | J2:713 天相同得力 | favourable | **RELEASED** | `776f40edc610827891e1335cc8ae4f5b51977c413090990480756df14e9f7a67` |
| `P2:thien_phu:no_boc:1` | `v3u-UDI6dGhpZW5fcGh1Om5vX2JvYzox` | J2:719 天府得力一呼百諾 | favourable | **RELEASED** | `4e5914344a999f2bee88dd4288e4196aaf8b1c352c1525968b03498b7d9a53db` |
| `P2:thien_phu:no_boc:2` | `v3u-UDI6dGhpZW5fcGh1Om5vX2JvYzoy` | J2:719 紫微同助主天家 | favourable | **RELEASED** | `9a02aa1e1a9c03ec9afb61bd280e9a12c9721f4edc4b9c48aa3149c5f9eb98a2` |
| `P2:thien_tuong:no_boc:1` | `v3u-UDI6dGhpZW5fdHVvbmc6bm9fYm9jOjE` | J2:723 紫微同多奴多婢 | favourable | **RELEASED** | `0e45b323bad1cccbfdf9bc17f8ec2ff07f764dee570bcee5fe2fd06f3656fff3` |

The V3 artifact goes from 64 candidates to 68, and from 50 RELEASED to 54. Every earlier RELEASED digest and review is unchanged, including `P2:thien_luong:no_boc:2`.

The encoding is described in `docs/knowledge/research/v3-p2-no-boc-units/README.md`. It covers the six-malefic exclusion (EX-1, host-gated by B3-ADJ-v1-016) and the H4 supporting-star lines J2:727-736. Each of the following arms is UNRESOLVED (fail closed) when its star is in Nô Bộc:

- J2:728 Văn Khúc 陷宮 (grade-keyed; D-1);
- J2:729-730 Tả Phù / Hữu Bật 耗忌;
- J2:731 Lộc Tồn 耗忌.

**Registration.** The packet is registered as family `noboc1` (`palace: no_boc`) of the Tài Bạch-family registry. This reuses the explicit `palace` support from #440. Existing family pins are byte-identical.

## Review history

Each review ran in a fresh Claude Code subagent (profile `claude-opus-editorial`, model `claude-opus-5-5`). Each reviewer read only `bundle.json` (from `prepare-ai-review.mjs --library v3`) and `policy.md` (a copy of `INTERPRETATION_EDITORIAL_POLICY.md`) in its own scratchpad directory. There was one round per record, and none was rejected or reformatted.

| Record | Decision | Findings | Reviewer agent |
| --- | --- | --- | --- |
| Tử Vi :1 | approved | 1 LOW, 6 INFO | `acc9e0e856c7f5d49` |
| Thiên Phủ :1 | approved | 1 LOW, 7 INFO | `a06194ea1e5a43b1e` |
| Thiên Phủ :2 | approved | 1 LOW, 7 INFO | `a50f7456d3811e866` |
| Thiên Tướng :1 | approved | 0 LOW, 9 INFO | `a7506a7a069066931` |

**Independence.** A fresh subagent of the authoring session is not a separate, non-authoring session. The owner decides at merge whether it counts under RELEASE_GOVERNANCE_V2 §3.

**Open LOW findings.** None was revised.

1. Tử Vi :1: "giúp sức thực sự" is a slightly loose gloss of 得力.
2. Thiên Phủ :1: the supporting-star and opposite-only withholding is narrower than the source requires. It is disclosed, and it only withholds the reading.
3. Thiên Phủ :2: the note that the two stars share a palace only at Dần/Thân is chart-structure knowledge, not source text.

## Real-chart behaviour (engine casts, not expert goldens)

`witness-inputs.json` holds 28 casts covering these roles:

- positive: APPLIES, convention-free;
- malefic in Nô Bộc: EXCLUDED;
- opposite-only malefic: APPLIES_UNDER_CONVENTION;
- supporting-star arm: UNRESOLVED;
- wrong host, wrong co-host and solo host: DOES_NOT_APPLY;
- Thiên Phủ + Liêm Trinh: UNRESOLVED;
- VCD.

`scripts/release/prepare-no-boc-batch1.test.mjs` replays every case through the canonical executor and the public HTTP surface.
