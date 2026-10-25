# Tử Vi interpretation and editorial policy

**Status:** canonical, product-specific, binding on every research, rule, editorial and review task in this repository (Claude, Codex, Cursor and human contributors).
**Owner decisions:** OD-INTERP-01, recorded 2026-10-24 by the product owner in the Contextual Interpretation V2 sprint instruction; OD-INTERP-02 and OD-REL-01..04, recorded 2026-10-24 in the classical-fidelity and AI-review instruction (see §4 and [RELEASE_GOVERNANCE_V2](RELEASE_GOVERNANCE_V2.md)); OD-UX-01, recorded 2026-10-25 in the Context-Aware Star Reading UX instruction (see §7).
**Scope:** this repository only. It is astrology-domain policy and does not belong in the portable B3 rules.

**What it supersedes:**
- The Contextual Star V1 editorial ruling that moral, character and fate imagery may only serve as counter-conditions and never as standalone readings. That ruling is **revoked** (V1 report §11, "Lead rulings"; the reason code `SENSITIVITY_CHARACTER_OR_FATE_JUDGEMENT`).
- Every use of topic sensitivity alone (health, death, fertility, kin, character, fate, wealth) as a **research or candidacy** exclusion reason.
- **OD-INTERP-02:** every use of topic sensitivity alone as a **publication** restriction. Kinship, family, health, longevity, fertility, children, morality, wealth, poverty and fate readings are published at their exact traditional strength, polarity, conditions, attribution and disputes. They are never hidden, weakened or euphemised because of their subject.
- The mandatory human review gates of [STAR_KNOWLEDGE_V2](STAR_KNOWLEDGE_V2.md) §5–7. These are replaced by AI-verified publication under [RELEASE_GOVERNANCE_V2](RELEASE_GOVERNANCE_V2.md).

**What it does not supersede:**
- The release controls of [RELEASE_GOVERNANCE_V2](RELEASE_GOVERNANCE_V2.md): digest binding, AI editorial verification, regression validation and fail-closed behaviour (§4).
- The rule that B3 never makes a certain personal, medical or mortality prediction (Rule G).

## 1. Principle

B3 Tử Vi preserves the full interpretive depth of classical Tử Vi. Strong favourable and unfavourable readings are legitimate subjects of historical interpretation. So are character and moral assessments, and traditional claims about fortune, status, wealth, relationships, longevity and fate.

Six questions are kept apart and answered separately for every statement:

1. What does the classical source actually claim?
2. Under which astrological conditions does it claim it?
3. Is the claim disputed between sources or schools?
4. Does B3 have enough evidence to encode it deterministically?
5. Is the content authorized for public release?
6. Is the claim scientifically established? Traditional fidelity never implies that it is.

## 2. Rules

**Rule A: preserve classical meaning.** Keep the substantive meaning, the polarity (cát / hung) and the traditional terminology of a source-supported statement. Do not suppress, dilute or systematically soften a favourable or unfavourable reading because of modern editorial preference.

**Rule B: no topic-based blanket exclusion.** Statements about personality, morality, virtue or vice, ambition, wealth or poverty, rank and status, fortune, longevity or short-life symbolism, marriage, family or fate are not automatically ineligible for research, deterministic evaluation or candidacy. Each one is judged on its evidence and conditions.

**Rule C: conditional applicability.**
- A statement may be a standalone candidate when its source supports a standalone reading under explicitly identified conditions. It does not need an artificial counter-condition to become eligible.
- Encode only the conditions the source supports: star, palace, branch, brightness, Tứ Hóa, co-located stars, tam hợp, xung chiếu, auspicious or malefic combinations, natal stem, school or edition scope, and explicit exclusions.
- Never fabricate a missing predicate. If a required operand cannot be evaluated, the result is UNRESOLVED, not a guess and not an exclusion by topic.

**Rule D: historical attribution.** Attribute every traditional statement to its source or school, and keep apart:
- a traditional interpretation ("Toàn Thư chép…", "sách cổ xếp…");
- a B3 editorial paraphrase;
- an unresolved scholarly dispute ("các nguồn ghi khác nhau");
- a modern factual or scientific claim.

A classical statement can remain strong without becoming a claim of certainty about a living person.

**Rule E: preserve positive and negative readings alike.** Never remove unfavourable clauses while keeping favourable ones, or the reverse. When a source gives both auspicious and inauspicious outcomes, keep both, each with the conditions that decide it. This holds for cát/hung, phú/quý/thọ, giàu/nghèo, vinh/nhục, thiện/ác and ổn định/bất ổn.

**Rule F: evidence, not sanitization.**
- **Permitted exclusion or blocking reasons:**
  - unverified source;
  - insufficient textual evidence;
  - ambiguous subject or scope;
  - an unresolved reading of the classical wording;
  - missing deterministic operands;
  - an unresolved school conflict;
  - unverified brightness rules;
  - an explicitly unsupported palace generalization;
  - an existing binding or release restriction.
- **Not permitted:** "sounds negative", "mentions fate", "contains a moral judgment" or "not positive enough".

**Rule G: safety and publication are separate gates.**
- Research inclusion, deterministic rule eligibility, editorial verification and public release are different gates; passing one never passes another.
- Research may preserve severe classical statements without exposing them as personalised predictions.
- Classical longevity, illness or fertility symbolism is rendered as what the source says. It is never turned into a certain medical, mortality or fertility prediction about the reader: no diagnosis, no age at death, no number of children as fact.
- Any publication follows the release policy in §4. Nothing here bypasses it, and no human approval, reviewer or authorization record is ever fabricated.

**Rule H: editorial fidelity.** A Vietnamese rewrite must preserve the source meaning, polarity, preconditions, exceptions, uncertainty, source disputes and meaningful traditional terms. An editorial change must not silently alter any of these. Where practical, fidelity is enforced by regression fixtures and validation rules (§5).

## 3. Classification vocabulary

For contextual candidates, the reason a candidate is not ready is always one of these. It is never a topic.

| Classification | Meaning |
| --- | --- |
| `ELIGIBLE_CONTEXTUAL_CANDIDATE` | Source-supported. Every required condition is encoded and every operand is evaluable. It may be a disabled internal entry. |
| `CONDITIONAL_CANDIDATE` | Source-supported, but some cases depend on an operand that is UNRESOLVED (brightness, an undefined set, a Tứ Hóa school variant). It is encoded with that operand left UNRESOLVED. |
| `SOURCE_DISPUTED` | Witnesses or clauses disagree, and no source precedence exists. Both sides are kept and reported together. |
| `OPERAND_BLOCKED` | Every positive case needs an operand the engine cannot evaluate, so nothing would ever MATCH. |
| `EVIDENCE_INSUFFICIENT` | The text is too thin, garbled, ambiguous in subject or scope, or its reading is unresolved. |
| `POLICY_RESTRICTED_FROM_PUBLICATION` | The research and the encoding may proceed, but a specific binding or release restriction applies to publication (§4). Since OD-INTERP-02 a topic is never such a restriction. The class remains for non-topic restrictions; existing kin, health, longevity and fertility entries carry it only as a historical label (§4). |

Publication eligibility is a separate field and is `WITHHELD` until §4 is satisfied.

## 4. Release policy

**Current policy:** [RELEASE_GOVERNANCE_V2](RELEASE_GOVERNANCE_V2.md) (`b3-release-policy/3`). A record is published automatically once it passes AI editorial verification and automated regression validation (OD-REL-01, OD-REL-02). The verification uses a registered AI reviewer (default Claude Opus; Fable on escalation, OD-P2-03), under rubric `b3-ai-editorial-rubric/1`, and is bound to the content digest. Classical fidelity is unchanged (OD-P2-04).

- **No mandatory human gate.** An AI review is recorded as an AI review, with its model, and never as a human approval. No human reviewer, signature or authorization record is ever fabricated.
- **Source authentication and rights are separate statuses, never claimed.** Both start `UNRESOLVED`, and only an authorized human product owner may set either, with a stated basis.
  - Unresolved source authentication is disclosed to users in one short sentence (OD-REL-04).
  - Unresolved rights are recorded internally (OD-REL-03).
- **Kin, health, longevity and fertility content (OD-INTERP-02).** It is published faithfully like any other reading, under Rule G: traditional symbolism, attributed, never a certain medical, mortality or fertility prediction about the reader. The `publicationRestriction` flag on existing contextual entries is now a historical label only. It restricts nothing, and new work does not add it for a topic.
- **Contextual interpretations.** Every contextual candidate is still a disabled internal entry, and every one is `WITHHELD`. Their publication path adopts this policy unchanged: [CONTEXTUAL_PUBLICATION_V1](CONTEXTUAL_PUBLICATION_V1.md). A candidate is served for a chart only once it is released and MATCHES. It is not served when a related reading of the same palace and star applies, or may apply (Rule E). Nothing is released.
- **Superseded process.** The earlier human-gate process ([STAR_KNOWLEDGE_V2](STAR_KNOWLEDGE_V2.md) §5–7) and its ledgers are kept as history and are no longer consulted.

## 5. Editorial examples

| Source meaning (paraphrased) | Acceptable | Unacceptable | Why |
| --- | --- | --- | --- |
| A star in Tài Bạch under stated conditions is graded wealthy (財富) | "Sách cổ mô tả cung Tài Bạch có Thiên Phủ ở thế này là cách giàu có, của cải dồi dào, khi không gặp sát tinh." | "Người này có khả năng quản lý tài chính." | The source makes a traditional claim about wealth, not about a skill. Rule A. |
| The same palace with malefics is graded poor or wasteful | "Theo sách cổ, nếu gặp Kình Dương, Đà La thì của cải hao tán, cách này bị phá." | Leaving out the malefic reading and keeping only the favourable one. | Rule E. |
| A temperament verse describes a crafty or unrighteous character | "Sách cổ mô tả người có cách này là người gian xảo, mưu mẹo (theo câu phú…)." | "Đây là cơ hội phát triển bản thân." | That rewrite inverts the polarity and invents advice. Rules A and H. |
| A verse calls a pattern monastic or solitary (只好空門) | "Sách cổ cho rằng cách này hợp với đường tu hành, cô độc, không hợp việc đời." | Excluding the reading because it "mentions fate". | Rule B and Rule F. |
| A short-life symbol (夭, 壽不長) | "Sách cổ xem đây là dấu hiệu thọ không dài theo quan niệm truyền thống." | "Bạn sẽ chết sớm." or "Tuổi thọ của bạn là…". | A certain mortality prediction. Rule G. |
| A noble grade valid only for listed birth stems | "Với người sinh năm Đinh, Kỷ, Canh, sách cổ xếp vào cách quý." | "Tử Vi ở Mệnh là cách quý." | Drops the stem condition, so it over-generalises. Rules C and H. |
| A mild source wording, e.g. 小可 "small prosperity" | "Sách cổ đánh giá mức độ khá, không lớn." | "Đại phú đại quý." | It is stronger than the source. Rule H. |
| Two sources disagree | "Các nguồn ghi khác nhau: một nguồn… , nguồn khác…" | Picking one side silently. | Rule D. |

## 6. Where it is enforced

- **Contextual pipeline.** The successor research packet `docs/knowledge/research/contextual-stars-v2/` records V1 exclusion reclassifications and V2 specs under this vocabulary.
- **Linter.** `backend/src/knowledge/semantics/contextualQuality.js` checks fidelity: polarity, preconditions, certainty and over-generalization. It no longer treats a traditional topic term as a blocker by itself. Certain personal medical, mortality or fertility predictions remain blockers.
- **Fixtures.** Editorial fidelity regression fixtures cover representative favourable and unfavourable cases.
- **Agents.** `AGENTS.md`, [docs/README.md](../README.md) and [CANONICAL_SOURCES](../engineering/meta/CANONICAL_SOURCES.md) point here.
- **Star inspector (§7).** `frontend/src/components/StarQuickView.jsx` with `contextualForStar` in `frontend/src/tuvi/contextualInterpretations.js`; tests in `StarQuickView.test.jsx` and `ContextualReadings.integration.test.jsx`.

## 7. Reading a star in a chart (OD-UX-01)

Selecting a star in a chart palace shows what the **released** knowledge says about **that star in that palace**. It is never an encyclopedia entry that covers unrelated situations.

- **Identity, not prose.** A reading applies when both its `starId` and its **function** palace (Mệnh, Quan Lộc and so on, not the physical branch position) match the selection.
  - Matching is by identity only. A legacy chart star with no `starId` is identified only by the exact-name rule for the 14 main stars; no other chart label is identity.
  - Free-form general prose is never searched or parsed to infer applicability.
  - The backend's applicability filtering and server order are kept.
- **Context first.** The star inspector shows, in this order:
  1. the star and its palace;
  2. the chart's own properties;
  3. the released contextual readings for this star and palace;
  4. their conditions and cautions.
  Prose specific to another palace or another star never appears.
- **No substitution.** When no released contextual reading matches, the inspector says so in one short, neutral sentence and keeps the chart properties. While the chart's contextual request is loading, or after it fails, the inspector says that instead; it never presents those states as "nothing exists".
  - It never fills the gap with general star knowledge.
  - It never fabricates a contextual conclusion.
  - It never exposes withheld candidates.
- **General knowledge is optional.** The full general star record stays available behind a clearly labelled, collapsed section "Kiến thức chung về sao".
  - It is not displayed, or requested, by default.
  - It is never presented as the reading of the selected placement.
- **Fidelity is unchanged.** A released contextual reading is shown whole:
  - every relevant paragraph, with its cát/hung polarity;
  - its conditions and exclusions;
  - its `cautionVi`, with equal prominence and not collapsed;
  - the source-authentication disclosure.
  Negative meanings are never summarised away (§2).
- **One request per chart.** The inspector reuses the chart-scoped contextual response. Selecting another star or palace in the same chart sends no new contextual request.
