# Thiên Di batch 2: release record

**Merging this PR publishes** the four units below (OD-REL-02). This record adopts no owner or domain decision. It claims neither source authentication nor rights clearance.

| Unit | Token | Clause | Polarity | Outcome | Digest |
| --- | --- | --- | --- | --- | --- |
| `P2:thien_co:thien_di:1` | `v3u-UDI6dGhpZW5fY286dGhpZW5fZGk6MQ` | J2:689 天機出外遇貴居家有是非 | mixed | **RELEASED** | `4110461c304f2eab7f336ef1a5010f1748b7ffc0549f4ea36209c9f4bc069693` |
| `P2:cu_mon:thien_di:1` | `v3u-UDI6Y3VfbW9uOnRoaWVuX2RpOjE` | J2:697 巨門出外勞心不安，與人不足多是非 | unfavourable | **RELEASED** | `111fd141f7af72788aebd4e1315244534cac009e47c4b6e27e30426aba6fbe7a` |
| `P2:thien_tuong:thien_di:1` | `v3u-UDI6dGhpZW5fdHVvbmc6dGhpZW5fZGk6MQ` | J2:698 天相出外貴人提撕 | favourable | **RELEASED** | `fd7eccfa45ac14e429ed1fcdf8ff140e32412d7e7a40c0b9fd166d3487b21565` |
| `P2:thien_luong:thien_di:1` | `v3u-UDI6dGhpZW5fbHVvbmc6dGhpZW5fZGk6MQ` | J2:699 天梁出外近貴貴人成就 | favourable | **RELEASED** | `afceaa4c2e5dcac5d644e22625f2e8265b4ff96008b3c6c5fb4a73686a93e5da` |

The artifact goes from 72 candidates to 76 and from 60 RELEASED to 64. Every earlier RELEASED digest is unchanged. The encoding (EX4 and OPEN modes, CO-1 arms) and the cells not taken are described in `docs/knowledge/research/v3-p2-thien-di-units-2/README.md`.

## Review history

Each review ran in a fresh Claude Code subagent (profile `claude-opus-editorial`, model `claude-opus-5-5`). Each reviewer read only `bundle.json` (from `prepare-ai-review.mjs --library v3`) and `policy.md` (a copy of `INTERPRETATION_EDITORIAL_POLICY.md`). There was one round per record, and none was rejected or reformatted.

| Record | Decision | Findings | Reviewer agent |
| --- | --- | --- | --- |
| Thiên Cơ :1 | approved | 2 LOW, 9 INFO | `a29bb61a28e09ec3a` |
| Cự Môn :1 | approved | 2 LOW, 6 INFO | `a0e2c27b0631f6067` |
| Thiên Tướng :1 | approved | 3 LOW, 7 INFO | `adda6d5711637ee48` |
| Thiên Lương :1 | approved | 0 LOW, 8 INFO | `ae79cd9552d53b5f7` |

**Independence.** A fresh subagent of the authoring session is not a separate, non-authoring session. The owner decides at merge whether it counts under RELEASE_GOVERNANCE_V2 §3.

**Open LOW findings (none revised).**

- Thiên Cơ and Thiên Tướng: the opposite-only withholding sentence rests on the B3-ADJ-v1-016 alternative, not on the primary tree. Runtime check: the opposite-only witnesses evaluate APPLIES_UNDER_CONVENTION and are not served (`prepare-thien-di-batch2.test.mjs`), so the text is accurate.
- Thiên Cơ and Thiên Tướng: the exclusion paragraph is long and dense.
- Thiên Tướng: the J2:706 arm node carries the convention tag `EX-2`. This is inherited unchanged from the batch-1 lib, and it is bookkeeping only.
- Cự Môn: 與人不足 is glossed two slightly different ways (paragraph vs detail).
- Cự Môn: the scope of the malefic tail (host palace only) is a project convention.
