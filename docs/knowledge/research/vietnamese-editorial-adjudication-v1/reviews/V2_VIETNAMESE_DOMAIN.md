# V2 — Vietnamese domain consistency (independent review)

| Item | Value |
| --- | --- |
| Reviewer | V2 |
| Model | `claude-opus-5-5`, effort high (requested and configured; the effort actually used is UNKNOWN). The model id is self-reported. |
| Scope | A1, A4, A5, A9, A10 and A11, and the E1 rulings. Ruling on ESC-A8-02. |
| Mode | Read-only, no git |

The Lead wrote this summary of the reviewer's final report.

**Result: BLOCKER 0, MAJOR 2, MINOR 7.**

## MAJOR (all fixed)

| Id | Finding | Fix |
| --- | --- | --- |
| V2-01 | ESC-A1-03(b) was inverted. V1 independently found the same (V1-01). | E1 corrected the ruling. |
| V2-02 | The Tý-hour default (candidate A) pairs T1's branch with the 全書's date, and no witness states that pair. On the engine, 1992-05-10 at 23:30 gives a chart byte-identical to 00:30 the same day. The Lead's module also labelled it too confidently. | E1 and A9 relabelled A as an engine / VN-practice convention that combines two witnesses. It stays the default for continuity, with UNRESOLVED_CONFLICT and MULTIPLE_VALID_PROFILES. Alternative C (亥, same date) now sits beside B. The Lead's module copies A9's states exactly, and a test cross-checks them. |

## MINOR (all fixed)

- **V2-03:** A10 BND-4 adds partition C, labelled "family text exists, AI-unverified".
- **V2-04:** a tuổi mụ helper would require view.date or an explicit lunar year. The viewing-year pointer is a new profile-scoped capability.
- **V2-05:** yearChi is now worded as "engine convention, web-attested as one of two theories".
- **V2-06:** A1 reclassifies the Hỏa/Linh start, Tuần/Triệt and Khôi Việt for Canh as TEXTUALLY_SUPPORTED (全書).
- **V2-07:** A11's S-B is now worded as "the widest scope stated without invented values".
- **V2-08:** A5's guard was re-scoped, and the T1 label is limited to the 14 major-star rows.
- **V2-09:** A4 adds a paragraph on how R1 and R3 rank.

## Ruling on ESC-A8-02 (天空 link vs `KNOWLEDGE_PROJECTION_CONTRACT.md:291`)

A7's recommendation is coherent with the contract **once it is framed as "use the frozen `tiankong_hour` record's recorded runtimeName"**.
- No alias is added to runtime `dia_khong`.
- 天空/地空 stay profile-scoped entries in the record's aliases.

Resolving the record to the runtime catalog id inside an evaluator would be a new binding. That needs a reviewed code change: SEPARATE_PR_REQUIRED. State: AI_RECOMMENDED_FOR_VN_PROFILE for the framing only.

## Independently reproduced

- All 26 A11 cases (26/26).
- A10's 壬 counts and its POS, NEG and BND placements.
- A1's 7 inert profile keys.
- E1's Thương/Sứ ruling.

All AI-designed cases are labelled AI_DESIGNED_NOT_C9, and none claims c9 status.
