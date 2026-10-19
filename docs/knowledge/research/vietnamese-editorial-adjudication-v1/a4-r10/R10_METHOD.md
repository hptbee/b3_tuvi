# R10: classification methodology for Vietnamese interpretation quality control

**Question kind:** METHODOLOGY. **Recommendation (AI, provisional):** position **P**, with a tightened definition. **States:** `AI_SELECTED_PROVISIONAL`, `REQUIRES_POLICY_CHANGE`. The inherited workflow states `HUMAN_REVIEW_PENDING` and `OWNER_DECISION_PENDING` stay. Nothing is activated and no status is rewritten. Records: [DECISIONS.json](DECISIONS.json); per-statement impact: [IMPACT.json](IMPACT.json).

## What is chosen

1. **Keep the attribute class** as the support finding (rule R3, `LEGACY_MEANING_AUDIT.json:12`). Describe it as "attested without a condition in at least one retained layer". It does not mean "safe to show as is".
2. **Add an entry flag** `ENTRY_OMITS_ADVERSE_BRANCH` with three values: `FLAGGED`, `ASSESSED_NOT_FLAGGED`, `NOT_ASSESSED`. `FLAGGED` means a retained witness attaches an adverse or reversing branch (陷, 反背, or a co-host condition) in the same passage as a cited attribute, and the served entry carries neither the branch nor a qualifier.
3. **Reporting rule.** A "source-supported" count is never given alone. It is given with the number inside `FLAGGED` entries and the number inside `NOT_ASSESSED` entries.
4. The flag never changes an attribute class and is never a predicate or gate on served text.

## Why the weak point is R3, not the unit

R3 is existential: one unconditioned layer is enough for `SOURCE_SUPPORTED`. The audit record shows the consequence. TD-09 is `SOURCE_SUPPORTED`, its `missingConditions` array is empty, yet its own note lists the omitted 陷 branch of W2:164 (line sha256 7f3d57cd…cdde) (`LEGACY_MEANING_AUDIT.json:1925` area). Under C alone that information is only in prose, so no count can see it. Track C itself says the flattening "is real for the entry" and A "is right about the entry" (TD-08 and TD-09 notes). Both tracks agree on the texts; they differ on which error to guard against.

## Risk table

False approval (FA): an entry shown as source-supported while it omits an adverse condition that the source attaches. False rejection (FR): a correct attribute rejected because the entry is incomplete.

| | A: whole entry | C: each attribute (status quo) | P: both, flag added |
| --- | --- | --- | --- |
| **FA, judged entries** | Lowest. All 5 flattening entries are caught. | Highest. TD-08, TD-09, TA-07, TA-08 stay `SOURCE_SUPPORTED` while the entries drop the 陷 branches (W2:164, W2:254, W2:256-257). | Low. Same 5 entries carry the flag; the class is unchanged but cannot be reported alone. |
| **FA, unjudged entries** | Not controlled. 49 of 69 SS statements are in entries with no Track A entry-level reading (8 palace, 41 basicMeaning or rule). A cannot give them a class until read. | Not controlled, and nothing marks them as unread. | Marked `NOT_ASSESSED`, so the gap is visible. This is the main gain over C. |
| **FR** | Highest. TA-08 (trait stated at W2:254, line sha256 e5131187…70c8, and QA:am:3), TD-09 (QA:duong:5) and TD-08 (QA:duong:7) are each stated without a condition in a retained layer, yet would lose support. The label `LEGACY_FLATTENS_CONDITIONS` also folds "attribute is wrong" into "entry is incomplete". | None. | None. The attribute class is kept. |
| **Matches what the user sees** | Yes (one paragraph). | No (the user never sees a per-attribute class). | Yes, through the flag and the reporting rule. |
| **Cost** | Needs entry-level reading of 32 more entries (13 palace, 14 basicMeaning, 5 rule) before any total is complete. | None. | Same reading, but it can be done gradually; unread entries stay `NOT_ASSESSED`. |
| **Weakness** | Cannot yet give a complete total. | Existing blind spot persists. | Advisory only; if nobody reads the flag it behaves like C. |

Concrete examples (store lines in `backend/src/data/meanings/legacy-stars.v1.json`):

- **:91 Thái Âm Mệnh.** TA-08 (nhu hòa) is attested without a condition (W2:254, QA:am:3). The entry omits the 陷 branch in the same W2:254 line. A rejects a correct trait (FR). C shows the entry as supported (FA). P keeps TA-08 and flags the entry.
- **:68 Thái Dương Mệnh.** TD-07, TD-08 and TD-09 are `SOURCE_SUPPORTED`; TD-09b is `LEGACY_UNATTRIBUTED`. The entry omits the W2:164 陷 branch. Under P the three SS statements are reported as "in a flagged entry".
- **:69 Quan Lộc Thái Dương, :93 Tài Bạch Thái Âm, :106 Tài Bạch Vũ Khúc.** Already carry `SOURCE_SUPPORTED_WITH_CONDITIONS` statements (TD-10, TA-15, VK-12) beside unconditioned symbolism (TA-14, VK-11). The audit has already expressed conditions per attribute here; only the entry-level omission is not recorded.

## Impact on existing records (unit: current audit statement; recomputed in IMPACT.json)

Baseline: 178 statements, 69 `SOURCE_SUPPORTED` (SS).

| Scope | Entries | Statements | SS in scope | A | C | P |
| --- | ---: | ---: | ---: | --- | --- | --- |
| Recorded R10 (:68, :91) | 2 | 7 | 5 (TD-07, TD-08, TD-09, TA-07, TA-08; R10 names 4) | 5 SS reclassed to the entry class, leaving 64 | 69 unchanged | 69 unchanged; 2 entries flagged, 5 SS marked "in flagged entry" |
| All Track A flattening entries (:68, :69, :91, :93, :106) | 5 | 14 | 7 (adds VK-11, TA-14) | 7 SS reclassed, leaving 62; total incomplete | 69 unchanged | 69 unchanged; 5 entries flagged, 7 SS marked |
| SS in judged entries not flagged | | | 13 | none | none | `ASSESSED_NOT_FLAGGED` |
| SS in entries with no A reading | | | 49 (8 palace, 41 other) | no class possible | none | `NOT_ASSESSED` |

The other 7 statements inside the 5 flagged entries (TD-09b, TA-09, TD-10, TD-11, VK-12, VK-13, TA-15) are not `SOURCE_SUPPORTED` today. Their attribute classes do not change under C or P. Under A they would take the entry class.

Separate from the unit: HW31-C-02 (most-restrictive layer) could move up to 3 of the 4 named statements to `SOURCE_SUPPORTED_WITH_CONDITIONS` under any of A, C or P. It is not decided here.

## How rules R1 and R3 rank under P

R1 (`LEGACY_MEANING_AUDIT.json:9`) already yields `SOURCE_SUPPORTED_WITH_CONDITIONS` when an unconditional favourable claim has its opposite only in a named conditional branch of the same entry. Under P the order is: R1 first, because a stated opposite branch is a condition on that very attribute; R3 applies only to attributes with no such branch. The flag covers what neither rule reaches: an adverse branch that does not oppose the attribute (an outcome clause in the same passage), so R1 does not fire and R3 would otherwise report plain `SOURCE_SUPPORTED`. R1 and the flag can both apply to one entry; R1 changes an attribute class, the flag never does.

## Runtime and compatibility

- **Served API output:** unchanged under all three. A grep for the class names across `backend/src` and `backend/tests` found 0 files. `legacy-stars.v1.json` matches the LF sha recorded by R2. HW31-C-01 governs serving and is not touched.
- **Chart output:** unchanged.
- **Compatibility:** additive, derived annotation only. No existing status rewritten.
- **Implementation:** `implementationPermittedNow: NONE`. A schema field in the audit builder needs a separate PR and an owner ruling.

## Strongest counterargument

P is advisory. If consumers read only the class, P degrades to C and the extra field has no effect. The audit builder has no field for it and no code consumes any class. If the owner wants the guard to bite, the honest alternative is A for served text, accepting that it needs 32 more entry-level readings first and rejects attributes that QA:duong:5, QA:duong:7 and QA:am:3 state without condition.

## Unresolved sub-question (escalated)

**SA-02 / HWF-03:** whether the 入廟 clause of W2:164 scopes TD-08's trait. This is a classical reading and belongs to an Opus reviewer ([ESCALATIONS.json](ESCALATIONS.json) E-A4-01, `UNRESOLVED_CONFLICT`). The Opus ruling on E-A4-01 (`escalations/ESCALATION_RULINGS.json`) is also unresolved, with a LOW-confidence lean to wide scope; under R3 TD-08 stays SOURCE_SUPPORTED either way because QA:duong:7 is an unconditioned layer. Only the most-restrictive-layer rule (HW31-C-02) would make W2:164 govern. The methodology choice does not depend on it; only TD-08's attribute class under C and P does, and only if HW31-C-02 is adopted.

## Limits

- Not human-verified. All governing witnesses are one Qing family under one iztro pin; their agreement is not corroboration.
- "Adverse branch" is applied from Track A's own wording (陷, 反背, and co-host 羊陀火鈴 or 空亡 for :69, :106). The boundary is a definition the owner would have to fix.
- Counts use the statement unit unless a row says entries.
