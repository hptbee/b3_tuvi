# Codex handoff: contextual interpretations UI

**For:** Codex, which owns `frontend/`. **From:** the backend Contextual publication V1 work ([spec](../tuvi/CONTEXTUAL_PUBLICATION_V1.md), [plan](../planning/CONTEXTUAL_PUBLICATION_V1_PLAN.md), [contract §14](PUBLIC_API_CONTRACT_V1.md)). The backend did not edit `frontend/`.

**State today.** The endpoint is mounted, and nothing is released. Every valid request returns:

```json
{ "schema": "b3.public-contextual/1", "availability": "none_released", "interpretations": [] }
```

The UI can ship before any release and show nothing. The first release must not merge before the adapter below is merged (§5).

## 1. Endpoint

`POST /api/contextual-interpretations`, `Content-Type: application/json`. The body is exactly the birth input of `POST /api/charts/generate`: `{ name, day, month, year, hour, gender }`. Validation is the same, and so is the 400 body.

- Send the same validated input the chart page already sends. Do not send the chart, a candidate id or any flag; the server ignores them.
- Call it after the chart is generated, or in parallel. It shares the public `/api` rate budget, so call it once per chart view and never per palace or hover.

| Status | Meaning | UI |
| --- | --- | --- |
| 200 `availability: "none_released"` | Nothing is published yet | Render nothing. Showing "no interpretation" is not required. |
| 200 `availability: "released"` with `interpretations: []` | Content exists, but none applies to this chart | Render nothing, or a neutral "Chưa có diễn giải theo ngữ cảnh cho lá số này." |
| 200 `availability: "released"` with items | Show them (§3) | |
| 400 | Invalid birth input (should not happen after a successful chart) | Hide the section |
| 404, 429, 5xx, network or parse failure | Unavailable | Hide the section. Never fall back to other content. |

## 2. Adapter (exact keys, fail closed)

Add `normalizeContextualInterpretations(payload)`, for example in `frontend/src/tuvi/contextualInterpretations.js`. Mirror the strictness of `normalizeSupportingStarKnowledge`:

- **Root.** Exactly `schema`, `availability`, `interpretations`. `schema === "b3.public-contextual/1"`, and `availability` is `"none_released"` or `"released"`. `none_released` requires an empty list. `interpretations` is an array of at most 200 items.
- **Item.** Exactly `starId`, `palace`, `polarity`, `paragraphs`, `conditionVi`, `cautionVi`, `provenance`.
  - `starId`: one of the catalog ids. Resolve the display name through the existing star identity mapping; never show the raw id.
  - `palace`: a function-palace id, mapped through the existing palace vocabulary.
  - `polarity`: one of `favourable`, `unfavourable`, `mixed`, `neutral`.
  - `paragraphs`: 1 to 8 non-blank strings, each at most 4096 characters, with no `<`, `>` or control characters.
  - `conditionVi`: the same string rules. `cautionVi`: `null`, or the same string rules.
  - `provenance`: exactly `{ sourceAuthentication: "unverified", noteVi }`, where `noteVi` is the fixed sentence "Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.", or exactly `{ sourceAuthentication: "authenticated" }`.
- **Invalid payloads.** Any unknown key, wrong type or unknown value makes the whole payload `invalid_response`, and the UI hides the section. Do not drop items one by one.
- **Text.** Render the strings as plain text, never as HTML or Markdown.

## 3. Display

- Group the items under their palace in the existing palace exploration view. Within a palace, keep the server order, which is the canonical order.
- For each item:
  - the star name;
  - a polarity label: Cát (`favourable`), Hung (`unfavourable`), Cát hung lẫn lộn (`mixed`), Trung tính (`neutral`);
  - the paragraphs;
  - `conditionVi` under a label such as "Điều kiện áp dụng";
  - `cautionVi`, when not null, under a label such as "Lưu ý theo sách cổ".
- **Show `cautionVi` with the same weight as the paragraphs.** It holds the unfavourable counter-readings (editorial Rule E). Do not hide it behind a collapsed control that the paragraphs do not have.
- When `provenance.sourceAuthentication` is `unverified`, show `noteVi` verbatim, **once** per section, near the content. Do not repeat it per item.
- Show nothing about reviewers, models, rights, release state, digests or ids. Make no certainty claim. Do not add advice text, scores or icons that change the polarity.
- A general disclaimer already used for star knowledge may be reused. Do not reword the content.

## 4. Privacy

- The request carries the same birth data as the chart request. Do not log it, put it in a URL or query, or store it beyond what the chart page already does.
- Cache the response only in memory for the current chart, as the chart itself is.

## 5. Tests and first-release blocker

- **Contract fixtures.** Cover `none_released`, `released` with an empty list, and `released` with items, including one item with `cautionVi: null` and one with an `authenticated` provenance.
- **Rejection cases.** An extra root key, an extra item key (for example `candidateId`, `trace`, `rights`), a wrong schema, a `none_released` payload with items, an over-long paragraph, `<` in the text, an unknown polarity, and provenance with a changed `noteVi`.
- **Backend fixture.** `backend/test/contextualRoutes.integration.test.mjs` builds an in-memory released runtime (fixture approvals only) and asserts the exact item keys. The frontend fixtures must match those keys.
- **Blocker.** No contextual candidate may be released until this adapter and its contract tests are merged. Release is automatic once a review is recorded (OD-REL-02), so the owner checks this in the PR that records the first contextual review.
