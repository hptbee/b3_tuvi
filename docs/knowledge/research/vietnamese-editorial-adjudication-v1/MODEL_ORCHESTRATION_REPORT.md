# Model orchestration report

## How each value was established

**Runtime mechanism.** Subagents were launched with the Agent tool's per-agent `model` and `effort` parameters. That tool accepts only the aliases `opus` and `sonnet`, not exact model ids.

**Model (actual).** Each agent quoted the model id from its own system prompt, so these values are self-reported. All matched the request: `claude-opus-5-5` or `claude-sonnet-5-5`.

**Effort (actual).** The per-agent effort was set explicitly in the Agent call, so it is recorded as "configured". The runtime does not expose the effort actually used, so that is UNKNOWN.

**Lead.** `claude-opus-5-5`, as stated in the Lead's system prompt. The Lead's effort was set for the session by the host and was not configured per call, so it is UNKNOWN.

## Per agent

| Agent | Task | Requested model | Actual model (self-reported) | Requested effort | Actual effort | Wave | Escalations | Review outcome |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Lead | Coordination, integration, code, git | claude-opus-5-5 | claude-opus-5-5 | HIGH | UNKNOWN | — | Routed 11 to E1; 4 A8 escalations to V1/V2/V3 | V3: 2 MAJOR (fixed). V4 follow-up: see VALIDATION.md. |
| A1 | Vietnamese practice and profile baseline | claude-sonnet-5-5 | claude-sonnet-5-5 | MEDIUM | UNKNOWN (configured: medium) | 1 | 4 → E1 | V2: MINOR fixed. V1/V2 overturned E1's reading on one item. |
| A2 | Tứ Hóa resolution | claude-opus-5-5 | claude-opus-5-5 | HIGH | UNKNOWN (configured: high) | 1 | 0 (2 left open for READER_VN / owner) | V1: no finding. V4-11 caveat added in Lead code. |
| A3 | Brightness, 陷, 閑宮 | claude-opus-5-5 | claude-opus-5-5 | HIGH | UNKNOWN (configured: high) | 1 | 0 | V1: MINOR fixed |
| A4 | R10 classification | claude-sonnet-5-5 | claude-sonnet-5-5 | MEDIUM | UNKNOWN (configured: medium) | 1 | 1 → E1 | V2/V4: MINOR fixed |
| A5 | Vietnamese terminology | claude-sonnet-5-5 | claude-sonnet-5-5 | MEDIUM | UNKNOWN (configured: medium) | 1 (rolling) | 3 (1 resolved by A3, 2 → E1) | V4: self-check fixed; MINOR fixed |
| A6 | The 12 citation cases | claude-opus-5-5 | claude-opus-5-5 | HIGH | UNKNOWN (configured: high) | 1 | 1 → A8 / V1 | V1: MAJOR fixed. One read-only `git ls-files`, disclosed. |
| A7 | Textual variants | claude-opus-5-5 | claude-opus-5-5 | HIGH | UNKNOWN (configured: high) | 1 | 0 | V1: 2 MAJOR fixed |
| A8 | Engine compatibility | claude-sonnet-5-5 | claude-sonnet-5-5 | MEDIUM | UNKNOWN (configured: medium) | 2 | 4 → V1/V2/V3 | V4-01: rulings recorded |
| A9 | Fortune and calendar | claude-sonnet-5-5 | claude-sonnet-5-5 | MEDIUM | UNKNOWN (configured: medium) | 1 (rolling) | 4 → E1 | V2: MAJOR fixed |
| A10 | tuhoa_nham pilot | claude-opus-5-5 | claude-opus-5-5 | HIGH | UNKNOWN (configured: high) | 2 | 2 open (owner / engineering) | V2: MINOR fixed |
| A11 | NC-01 pilot | claude-opus-5-5 | claude-opus-5-5 | HIGH | UNKNOWN (configured: high) | 2 | 0 | V2/V4: MINOR fixed |
| A12 | Rights-aware integration | claude-sonnet-5-5 | claude-sonnet-5-5 | MEDIUM | UNKNOWN (configured: medium) | 1 (rolling) | 0 | V4: 2 MAJOR fixed |
| E1 | Opus adjudicator for Sonnet escalations | claude-opus-5-5 | claude-opus-5-5 | HIGH | UNKNOWN (configured: high) | 2 | — | V1 and V2 found one inverted ruling (ESC-A1-03b), now fixed |
| V1 | Classical textual accuracy | claude-opus-5-5 | claude-opus-5-5 | HIGH | UNKNOWN (configured: high) | Review | Ruled ESC-A8-01 | 4 MAJOR / 8 MINOR raised |
| V2 | Vietnamese domain consistency | claude-opus-5-5 | claude-opus-5-5 | HIGH | UNKNOWN (configured: high) | Review | Ruled ESC-A8-02 | 2 MAJOR / 7 MINOR raised |
| V3 | Engineering and regression | claude-opus-5-5 | claude-opus-5-5 | HIGH | UNKNOWN (configured: high) | Review | Ruled ESC-A8-03/04 | 2 MAJOR / 6 MINOR raised |
| V4 | Evidence, rights, integrity, plus follow-up | claude-opus-5-5 | claude-opus-5-5 | HIGH | UNKNOWN (configured: high) | Review + follow-up | — | 3 MAJOR / 9 MINOR raised |

## Execution

**Waves.** At most 6 research agents ran at once.
- **Wave 1 (rolling):** A1, A2, A3, A4, A6 and A7. A12 started when A4 finished, A9 when A12 finished, and A5 when A1 finished.
- **Wave 2:** dependent work. A10 after A2, A8 after A3, A11 after A9, and E1 after the Sonnet escalations had collected.
- **Reviews:** V1–V4 ran in parallel. Bounded fix rounds went to the owning workers. V4 then ran one follow-up.

**Escalation.** Escalation was selective. Only the specific disputed questions went to Opus HIGH, never a whole task:
- 11 Sonnet escalations went to E1;
- 4 A8 escalations went to the reviewer whose scope covered them.

**Unresolved disagreements.** Kept, not forced:
- Lưu Hà;
- the leap-month day-15 split;
- the Tý-hour pair;
- the meaning of 閑宮 (Q-BR-01.A);
- the source of the combo_15 grade;
- 6 textual variants.

The full list is in [UNRESOLVED_AND_WITHHELD.json](UNRESOLVED_AND_WITHHELD.json).

**Independence caveat.** Every worker and reviewer is the same model family (Opus 5.5 or Sonnet 5.5). Agreement between them is **not** independent historical corroboration and **not** expert certification.

## Contract deviations

All disclosed in the worker READMEs:
- A6 ran one read-only `git ls-files`.
- A5 overwrote a shared scratch generator.
- Earlier in this session's previous PR, R3 and R5 ran read-only git commands; noted for completeness.
