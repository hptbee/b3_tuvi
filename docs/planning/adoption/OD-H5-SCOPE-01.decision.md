# OD-H5-SCOPE-01: scope of the Tử Tức J2:601 and Phụ Mẫu J2:818(b)/(c) section clauses (owner decision)

## How this decision was given and recorded

- The repository owner (GitHub user `skypdong`) gave this ruling in a chat session with the campaign Lead agent on 2026-11-08.
- An AI agent (Claude) wrote this record from the Lead's relay of that chat ruling. The agent did not make the decision.
- There is no owner signature, no owner-authored commit and no approval or request id. None is claimed. A merge or account name is an audit trail; it does not prove which human acted.
- The options are defined in `docs/knowledge/research/chinhtinh-h5-section-scope/README.md` (merged in #453).

## Ruling

1. **Tử Tức J2:601 → option T-D.** The L601 section warning (若加羊陀火玲空劫殺忌主生子女有刑克，次看對宮有沖刑否) is shown as an attributed, UNRESOLVED-style companion notice beside each affected Tử Tức reading.
2. **Phụ Mẫu J2:818(b)/(c) → option P-D.** The L818 (b)/(c) significator warning (太陽/太陰在陷宮主先克父/母; both 陷 → day/night birth qualification) is shown as an attributed, UNRESOLVED-style companion notice beside each affected Phụ Mẫu reading.
3. In both cases the warning is **never dropped**, and it does **not by itself exclude** the reading.

## What it does not decide

- **J2:604** (專看刑殺守本宮…日生最怕太陰臨，夜生最怕太陽照…) was flagged as needing the same kind of ruling. **It was not ruled.** Units that depend on J2:604 stay blocked.
- D-1 (brightness), D-3 (Hóa Kỵ), the identity of bare 殺, and the day/night boundary stay NOT adopted. The notices therefore state that their conditions are unresolved; they never present the warning as a certain prediction.
- No predicate is weakened. Every other blocker (D-1, CO-1, UNDEFINED_OPERAND, FAIL_CLOSED_TAIL, adverse tails) stays in force.
- Release gates (AI editorial verification, digest binding, regression validation) are unchanged. No source authentication or rights clearance is claimed.

## Adoption pin

Not pinned. The adoption-pin procedure (`docs/engineering/M3_DOMAIN_CONTRACT_RUNTIME.md`, "ownerStatement") accepts only GitHub evidence or an owner-written decision whose text is exactly `ADOPT <decisionId> at <commit>: <statements>.` supplied by the owner, and it applies to M3 domain-contract decisions. This ruling was relayed from a chat session and is not in that form, so no entry is added to `adoptionPins.json`. Like OD-PP-1, this record is enforced by code that cites it (`backend/src/knowledge/v3Release/sectionScopeNotices.js`).

## Enforcement

`sectionScopeNotices.js` holds the two notice texts. A V3 record whose function palace is Tử Tức or Phụ Mẫu is malformed (and so withheld) unless its `relationNoticeVi` contains the palace's notice text exactly.
