# AI board V3: synthesis for the domain candidates (2026-10-22)

**Authority:** AI board (Claude models only). Internal editorial recommendation. Not human, classical-expert or owner approval. Not a publication grant. No entry is activated: every entry in `b3-domain-candidates/v1` stays `enabled: false`.

**Members:** E1, primary source analyst ([E1.md](E1.md)), and E2, edition critic and adversarial reviewer ([E2.md](E2.md)). Both are `claude-opus-5-5`, working in separate contexts with no access to each other's file. They are not independent model families. The Lead synthesised.

**Synthesis rule.**
- Where the members agree, the verdict stands.
- Where they disagree, the lower verdict is recorded. The order, from highest to lowest:
  1. PROVISIONAL_SUPPORTED
  2. PROVISIONAL_SUPPORTED_WITH_LIMITATIONS
  3. CONTESTED
  4. ABSTAIN_INSUFFICIENT_EVIDENCE
  5. REJECTED
- A change to an entry is implemented only if it can only withhold more (fail-closed). Then one member's recommendation is enough. Any change that could add matches needs both members.

## Verdicts

| Entry | Candidate | E1 | E2 | Board | Confidence | Implementation scope (reversible) |
| --- | --- | --- | --- | --- | --- | --- |
| B3-DC-v1-001 | DE-P2-01 | SWL, LOW | SWL, LOW | **SWL** | LOW | None to the tree. Record that the Thiên Không leaf is fail-closed only. Both members confirm that Hao is the Bác Sĩ ring the engine computes (J2 L96–106 and the engine; E2's Ming reading covered only the L642 tail). |
| B3-DC-v1-002 | DE-P2-02 | SWL, LOW-MEDIUM | SWL, LOW-MEDIUM | **SWL** | LOW-MEDIUM | None. Wording risk: an image of guaranteed wealth. |
| B3-DC-v1-003 | DE-P2-03 | SWL, LOW | SWL, LOW | **SWL** | LOW | None. Open zone question: 6 of the 10 net charts have Kình or Đà in the opposite palace (E2). |
| B3-DC-v1-004 | DE-P2-04 | SWL, LOW-MEDIUM; move Không/Kiếp from intensifier to exclusion | SWL, LOW; HIGH sensitivity; depends on CO-1's "restates the verdict" rule | **SWL** | LOW | **Fail-closed change adopted from E1:** Địa Không and Địa Kiếp become a host exclusion, not an intensifier (expected net 5 → 3). J2:652's harsher Không/Kiếp outcome, at least at Hợi, should never sit under a favourable-shaped match. |
| B3-DC-v1-006 | DE-P2-07 | SWL, LOW-MEDIUM | SWL, LOW-MEDIUM | **SWL** | LOW-MEDIUM | None. E2's single-pass AI read of the Ming print matches L768 and L776 (not human-verified). |
| B3-DC-v1-007 | DE-P2-05 | **CONTESTED**, LOW | SWL, LOW | **CONTESTED** | LOW | No tree change. All 7 net charts have no main star in Tài Bạch. Under the common borrowing convention, where an empty palace takes the opposite palace's stars (not stated in J2), net would be 0. Gain is 0 either way. Stays disabled. |

SWL = PROVISIONAL_SUPPORTED_WITH_LIMITATIONS.

### CO-1

**Board verdict:** PROVISIONAL_SUPPORTED_WITH_LIMITATIONS as an evaluation-level, fail-closed withholding policy for disabled internal entries. REJECTED as a statement of what the source means. Both members agree.

Conditions before any entry is enabled:
1. CO-1 is ratified once, as a named policy. It must not be ratified indirectly through per-entry ratifications.
2. It is split into strong triggers, which are reciprocal clauses naming the candidate's configuration, and weak triggers, which are a co-host's generic opening (E1).
3. Its double standard with the 14 claims, which keep c10 reciprocal conflicts, is resolved.
4. The "restates the verdict" compatibility rule is recognised as an evaluation rule. DE-P2-04's status depends on it (E2).

### The two abstained candidates

**DE-P2-06: ABSTAIN_INSUFFICIENT_EVIDENCE (unanimous).**

New evidence this round:
- E2 read the Ming print (NAJ 子060-0001, frames 0022–0023). This is a single-pass AI read of downscaled images, not human-verified. L768 and L776 read as in the Qing text, and L776's pair clause has no branch key.
- E1 found that 5 of the 12 star pairs described in both entries of this Điền Trạch section disagree. Any precedence ruling here would therefore govern the whole section.

Still missing, any one of:
- a precedence ruling, by the board or Source Review c6/c10, made knowingly for the section;
- a Ming recension with a branch key on L776's pair clause;
- a human reading of the Ming frames.

**DE-P2-09: ABSTAIN_INSUFFICIENT_EVIDENCE.** E1 gave SWL and E2 ABSTAIN, so the lower verdict stands.
- **Consensus: the flank reading of the 羊陀 tail is REJECTED.** Both members agree. Confidence was lowered to **LOW-MEDIUM** after review; see [ERRATA_E4.md](ERRATA_E4.md) E-5, because J2:439 and J2:436 cut against the rejection.
  - The edition has its own word for flanking (J2:477), and J2:783 does not use it.
  - Kình and Đà are never in the tam phương (0 of 90 charts) and always flank (90 of 90). E-2's "flank or tam phương" equivalence is wrong.
  - The Lộc Tồn essays (J2:436, 442, 447) leave Kình and Đà out of what Lộc Tồn fears.
  - The same tail recurs as a stock formula in 8 of the 11 Lộc Tồn entries and in the Ming L656.
- **Zone: host plus opposite palace is the better-supported reading** for Hỏa, Linh, Không and Kiếp (J2 L436 沖照; Ming W1E:185). Applied fail-closed, this gives net 34 and gain 20, before CO-1.
- **Still missing:** a CO-1 coding of the Điền Trạch co-host clauses by two independent coders. E1's provisional single-coder figure (net 20, gain 12 indicative) is not enough. No entry is added this round.
- The erratum to ERRATA E-2 is recorded as [ERRATA_E4.md](ERRATA_E4.md). The historical packet cannot be extended in place.

## Implemented this round

- B3-DC-v1-004: Địa Không and Địa Kiếp move from intensifier to host exclusion. This is fail-closed. The figures and cross-check pins are regenerated.
- Every entry carries `boardVerdict`, with the codes above. It is a reason code only: it never enables an entry or changes a result.
- Erratum E-4 ([ERRATA_E4.md](ERRATA_E4.md)) records the rejected flank reading and the zone finding.

**Condition on any future DE-P2-09 entry (E-5):** it must carry a fail-closed flank co-factor placeholder. Where Đà La or Kình Dương flanks the host together with Hỏa Tinh or Linh Tinh, the result is UNRESOLVED (J2:439).

## Not implemented

- No DE-P2-09 or DE-P2-06 entry.
- No empty-palace (borrowing) operand: its convention is not sourced in J2 and remains a board item.
- No CO-1 two-level split. That waits for its ratification as a policy.
