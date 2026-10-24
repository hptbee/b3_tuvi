# Proposal: public-safe contextual interpretation DTO (not implemented)

> **Successor (2026-10-24).** A narrower public shape is now implemented: [CONTEXTUAL_PUBLICATION_V1](../../tuvi/CONTEXTUAL_PUBLICATION_V1.md), `POST /api/contextual-interpretations`. It returns only released candidates that MATCH a server-cast chart, under release policy V2. It keeps this proposal's principles: no internals, a separate release gate, REPORT_BOTH conflicts never resolved in public, and an isolated serializer. It does not implement the `evaluation` / `knowledge.unresolvedFactors` layers, which remain this proposal's follow-up. The text below is kept as the original proposal.

**Status:** PROPOSAL ONLY. No endpoint, route, serializer or response field is added, and nothing here changes [PUBLIC_API_CONTRACT_V1](../PUBLIC_API_CONTRACT_V1.md), `/api/stars` or `/analyze`. AI engineering draft (Worker C, model `claude-opus-5-5`), for review by the Lead, the owner and the release reviewers.

**Purpose.** This proposal describes the shape a *future* public response could take when contextual star knowledge is released. It is built so that the internal resolver ([L_CONTEXTUAL_RESOLVER](L_CONTEXTUAL_RESOLVER.md)) can never leak through it. The resolver output is internal: it carries traces, entry ids, locator ids, reason codes and withheld candidates. This DTO carries none of them.

## 1. Principles

1. **Five separate layers.** Each layer has its own block, so a client can never mistake one for another:
   - structural chart facts;
   - contextual rule evaluation;
   - available versus unresolved knowledge;
   - publication eligibility;
   - released content.
2. **No internals.** It carries no trace, leaf path, operator name, entry or claim id, candidate id, locator, source id, edition id, sha, board verdict, confidence label, precedence number or reviewer.
3. **A separate gate decides release.** Content appears only for a context whose eligibility is `RELEASED`. That state is set by a future release gate, never by the resolver; today the resolver only ever says `WITHHELD`.
4. **Absence is explicit.** "Not evaluable" and "not released" are distinct states. Neither is shown as "does not apply".
5. **Deterministic, versioned, closed.** It has an exact key set and a schema version. An unknown value is a contract error, never a pass-through.

## 2. Shape

```json
{
  "schema": "b3.public-contextual/0-proposal",
  "chart": {
    "palaces": [ { "palace": "menh", "branch": "Ngọ", "stars": ["tu_vi"] } ],
    "natalStemKnown": true
  },
  "contexts": [
    {
      "palace": "menh",
      "star": "tu_vi",
      "evaluation": "MATCH | NO_MATCH | NOT_EVALUABLE",
      "knowledge": {
        "available": true,
        "unresolvedFactors": ["BRIGHTNESS", "TU_HOA_SCHOOL_VARIANT"]
      },
      "publication": { "status": "RELEASED | WITHHELD | NOT_APPLICABLE", "reason": "NOT_REVIEWED | POLICY_BLOCKED | UNRESOLVED | null" },
      "content": null
    }
  ]
}
```

| Block | Meaning | Allowed values / rules |
| --- | --- | --- |
| `chart` | **Structural facts only**: palace, branch and the catalog star ids already public through `/api/stars`. `natalStemKnown` is a boolean; the stem itself is not repeated. | No birth input, no lunar date, no brightness grade (unapproved), no Tứ Hóa carrier from a disputed cell |
| `contexts[].evaluation` | **Rule evaluation**, folded to three public states. `MATCH` only when at least one candidate matched; `NOT_EVALUABLE` when the deciding candidates were UNRESOLVED. | Never derived from a disabled, REJECTED or ABSTAIN entry. EXCLUDED and NO_MATCH both fold to `NO_MATCH`. |
| `contexts[].knowledge` | **Available versus unresolved knowledge.** `available` says whether any released or releasable knowledge exists for this star × palace. `unresolvedFactors` names the *kind* of missing input. | Factor enum: `BRIGHTNESS`, `TU_HOA_SCHOOL_VARIANT`, `NATAL_STEM`, `CHART_FACTS`, `SOURCE_CONFLICT`. These are coarse categories, never the internal requirement code, path or operand. |
| `contexts[].publication` | **Publication eligibility**, set by the release gate. | `RELEASED` only through a recorded grant. Otherwise `WITHHELD` with a coarse reason. `NOT_APPLICABLE` for the policy-blocked palaces (health, fertility, harm; #131). |
| `contexts[].content` | **Released content**: `null` unless `publication.status` is `RELEASED`. When released, it is `{ "text": "...", "caveat": "...", "school": "vn-tam-hop-default" }`. The text is the reviewed editorial text and the caveat is the mandatory tradition disclaimer. | Never the internal preview, never a source quotation, never text that failed the quality linter. Certainty markers and sensitive outcome terms are BLOCKER findings. |

## 3. Mapping from the internal resolver

| Internal | Public | Rule |
| --- | --- | --- |
| `contexts[].starPresent` | Implicit in `chart.palaces[].stars` | Structural fact only |
| `matched` / `noMatch` / `unresolved` | `evaluation` | Any released-scope MATCH gives `MATCH`. Otherwise, any UNRESOLVED gives `NOT_EVALUABLE`. Otherwise `NO_MATCH`. |
| `unresolvedRequirements[].code` | `knowledge.unresolvedFactors` | `BRIGHTNESS_*` → `BRIGHTNESS`. `TU_HOA_SCHOOL_VARIANT` → `TU_HOA_SCHOOL_VARIANT`. `BIRTH_STEM_*` → `NATAL_STEM`. `CHART_*` / `STAR_MISSING` → `CHART_FACTS`. Everything else is dropped. |
| `conflicts[]` with `REPORT_BOTH_WITH_CONFLICT` | `knowledge.unresolvedFactors += SOURCE_CONFLICT`, and no content | A conflict is never resolved in public by picking one side |
| `conflicts[]` with `EXPLICIT_PRECEDENCE` | Only the winner may be released, and only with its own grant | The suppressed candidate is never mentioned |
| `eligibility` (always `WITHHELD` today) | `publication` | Only a future release ledger can say `RELEASED` |
| `trace`, `evidence`, `reasons`, `disputes`, ids, `preview` | (not mapped) | Internal only |
| Profile `boardVerdict`, `confidence`, `verdictProvenance` | (not mapped) | Today these are AI proposals with no board ruling (`verdictProvenance.boardRuling: null`). Even a future ruling is a release-gate input, never a public field. |
| Editorial `paragraphs` (`inputs/editorial-vi.json`) | `content.text`, only when released | Only the reviewed version, after the second review that is still pending |
| Editorial `conditionNote`, `cautionNote`, `conflictNote` | (not mapped yet) | These are candidates for a future `content.notes` block. They need the same review and linter gates as the text. `conflictNote` must never resolve a REPORT_BOTH conflict in public. |

## 4. Required gates before any implementation

1. An owner decision on the public schema, and a contract test that pins the exact key set. It must also reject every internal key name: `trace`, `evidence`, `entryId`, `claimId`, `locator`, `reasons` and `preview`.
2. A release ledger for contextual content, separate from the claim ledgers. It needs a per-context grant and two reviewers.
3. The quality linter has no BLOCKER on the released texts and notes. Generic repetition is reviewed. The internal report already runs the linter on the AI-authored pilot editorial (0 findings); a human second review is still required.
4. A Tứ Hóa table decision, or the permanent `TU_HOA_SCHOOL_VARIANT` abstention.
5. Isolation tests: the serializer imports only the public DTO builder, never the resolver internals.

No step of this list is started by this document.
