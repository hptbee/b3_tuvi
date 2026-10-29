# Codex B handoff: M2 prerequisite PR for Vũ Khúc / Thiên Di

Scope: the **0-release** prerequisite PR (MASTER_ROADMAP M2 step 1, §5 row 11). This handoff defines inputs and expectations only; it writes no test and changes no backend file. Fixture data: [scenarios.json](scenarios.json) (schema `b3.m2-first-release-candidate-scenarios/1`).

## 1. Unit under test

| Item | Value |
| --- | --- |
| Unit | `P2:vu_khuc:thien_di:2` |
| Token / record id | `v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy` / `v3-interpretation-units.v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy` |
| Selection | `{starId: 'vu_khuc', palaceId: 'thien_di'}` |
| Current digest | `8eb8605e1f5c60d61f2319ef2d59843fd557dd63281a641c34c82fde27e9f538` (must stay `WITHHELD` in this PR) |

## 2. Engine-cast fixtures

Cast every chart through the server path the gateway uses (`normalizedChartOf`), never from a client-supplied chart. Use the literal `input` objects of `scenarios.json`: civil hour, `gender` 1 = male, 0 = female.

For each scenario assert, in this order:

1. **Calendar:** `convertB3(input).calendar.certainty` equals `calendar.certainty` (or the conversion error for U6/U7).
2. **Chart facts:** the Thiên Di branch, its main stars and its malefics, and Vũ Khúc's function palace equal `observedFacts`. For U1–U5 also assert `BOUNDARY_UNCERTAIN`; for U5 assert that the legacy lunar value differs from the B3 value.
3. **Executor:** `createPublishedP2Executor(root)(chart, 'P2:vu_khuc:thien_di:2')` returns `observedExecutor.result` with `conventions` empty.
4. **Gateway:** with a **synthetic, test-only** authorized record for this token (the existing `createV3Interpreter` or `aiFixtureTexts` pattern of `backend/test/v3PublicGateway.test.mjs`), `interpret(input, selection).availability` equals `expectedGatewayAfterM2Prerequisite`.
5. **Canonical:** with the real inputs, `defaultV3Release.interpret(...)` is `none_released` for every scenario.

| Group | Ids | Expected |
| --- | --- | --- |
| Positive (both disjunct branches, both sexes, malefic present) | P1–P5 | `released`, exactly one item, `applicability: 'APPLIES'` |
| Negative geometry | N1–N5 | `no_applicable` |
| Negative selection | N6 (Vũ Khúc / Mệnh), N7 (Thất Sát / Thiên Di) | `no_applicable` |
| Uncertain calendar | U1–U5 | **`not_evaluable`**: U1 and U3 are positives on the B3 value; U5 flips on the alternative value |
| Invalid input | U6, U7 | HTTP 400 from the route; the interpreter alone returns `not_evaluable` |
| Certain control | C1 | `no_applicable` (the gate keys on certainty, not on year) |

**Expected red before the gate:** U1–U5 fail step 4 today (with a synthetic in-memory authorization, U1 and U3 return `released` and U2, U4, U5 return `no_applicable`; the canonical runtime returns `none_released` for all of them today). Every other scenario already passes.

## 3. Calendar-uncertainty gate (M4 task 5)

- **Where:** in the V3 interpreter path after `normalizedChartOf` succeeds and **before** the occupancy check, so the response never depends on the uncertain lunar value. The normalized chart carries no certainty; take it from `convertB3` of the same input.
- **What:** `BOUNDARY_UNCERTAIN` → `not_evaluable`, with no item and no reason disclosed in the body. Also apply it to the lunar-year uncertainty list if the owner wants it (`lunarYearUncertain` in the overrides file); not required by this packet.
- **Not here:** the public `/analyze` overlay disclosure (M4 task 1) is a separate, versioned contract change.
- Keep the existing order for selections with no released record (`no_applicable` without casting) and for ambiguous matches.

## 4. UI and privacy regression

- **Served DTO** for P1 (with a synthetic authorization) contains every field: `paragraphs`, `conditionVi`, `exclusionVi`, `cautionVi`, `sourceExplanationVi`, `relationNoticeVi`, `attributionVi`, `sourceDisclosureVi`, `polarity: 'unfavourable'`, `cohostStarIds: ['that_sat','pha_quan']`, `applicability`, `provenance`. Assert the disjunction and the adverse tail survive: `conditionVi` mentions both Thất Sát and Phá Quân; the DTO is under 64 KiB (observed 2,876 bytes with the proposed text).
- **Privacy:** no response body matches the existing `privatePattern` of `v3PublicGateway.test.mjs` (unit ids, tokens, `docs/`, reviewer, digests, rights, `QING_IZTRO`), and no birth input is logged.
- **Frontend:** the star inspector shows the released reading only for Vũ Khúc selected in Thiên Di; other selections show the neutral "no released reading" sentence. Browser E2E only for the uncertainty disclosure and the released display ([TEST_STRATEGY](../../../engineering/quality/TEST_STRATEGY.md)).
- **No release:** the canonical artifact `backend/src/knowledge/v3Release/v3-release.v1.json` is unchanged; builder `--check` stays clean.

## 5. Not in this PR

- Registering the revised text (needs the owner correction-path decision; see [CANDIDATE_REASSESSMENT §3](CANDIDATE_REASSESSMENT.md#3-the-blocker-this-reassessment-surfaces)). When it is registered, the builder must print the revised digest; with the record shape of `applyV3Revisions` and the inputs in [candidate.proposed.json](candidate.proposed.json) it is `8a5a0e82a7e9ed68cda42ed02e591b98068a4cfafb755c0e89f6ef01dd111ebb`. A different value means the inputs differ; do not adjust the text to hit a digest.
- Any review, ledger entry or report; any change to the three other V3 units.
