# Thái Dương × Mệnh 20a: source-bound private candidate

Prepared against main `5bd73fd9deff2c33ec8e1e59680786f94ed4c44d` for the major-star continuation. **PRIVATE / UNREGISTERED / NOT_RELEASED.** No editorial decision, canonical content digest, rights clearance or source authentication is claimed.

This is one source-bound Mệnh proposal outside PR #506's nine P2 palace units, rather than four fabricated independent readings. The unchanged frozen unit `M3:menh:thai_duong:20a` supplies the clause, AST, source-node origins, alternatives and relations. The authored Vietnamese text uses the existing `b3.v3-wave-editorial-candidates/2` shape; every field is source-bound. The recorded D3 semantics and the current runtime authority are separate questions.

## Exact source and scope

- J2:173: `日月丑未命中逢，三方無化福難豐` — the Sun and Moon at Mệnh in Sửu/Mùi, no Hóa in the three-palace tam hợp, then blessings are hard to be abundant.
- J2:171 is explicitly the male-mệnh verse heading. J2:163–175 are retained as full-line source references and exact hashes, including the complete opening, all seat rows, male verses and the following female-verse heading. No female reading is borrowed.
- The same J2:173 line continues `更有吉星終不美，若逢殺湊一生窮`. Both favourable-star and adverse-star continuations remain visible in the Vietnamese relation notice; their separate operands are not silently assumed satisfied.
- Three-palace tam hợp means Mệnh/Tài Bạch/Quan Lộc, not the Thiên Di opposition. Source-bound Hóa retains all four Hóa under the reviewed D3 interpretation and profile comparison. Brightness is not added as a condition to this clause.
- Rule E peers remain: Thái Âm `05a` is UNREACHABLE/NONE, `07` is SHOWN_TOGETHER, and Thái Dương `19a` is ENCODED_AS_EXCLUSION/NONE. No polarity netting or new relations were invented.

## Actual engineering observations

The deterministic simulator uses the existing chart engine, frozen Wave 1/2 source loaders and existing **simulation-only** domain-contract evaluator with **only `MDC-D3/1#L-10` selected**, without a simulated brightness approval. It neither issues a real authority capability nor changes source packets. `simulation.observed.json` binds the full frozen source unit digest and all four frozen casts.

- Positive source cast: 1986-12-27, hour22, male — Sun/Moon at Mệnh Sửu; exact-L-10 simulated outcome **`UNRESOLVED`**, because the lexical HUA-agreement decision is not selected.
- The three existing negative casts produce `DOES_NOT_APPLY`.
- A separate diagnostic removes calendar certainty from the real positive cast and must never produce an applicable result. It is explicitly a modified-input diagnostic, not an independently established uncertain natal golden chart.

The related Thất Sát `17a` was separately probed on its four frozen casts. Its positive remains `UNRESOLVED` with `OVERLAY_PENDING_QBR01A`; the three negatives are `DOES_NOT_APPLY`. No Thất Sát proposal is registered or implied ready by this work.

## Domain and canonical-integration blockers

**First, the recorded `M3-D3.ai-delegated.json` explicitly leaves S3 / `D3-HUA-AGREE` unselected.** This unit retains the `HUA_AUSPICIOUS_ONLY` alternative (three auspicious Hóa versus all four Hóa). The exact recorded L-10 scope alone does not produce an applicable positive. An earlier exploratory all-decisions simulation did produce `APPLIES_UNDER_CONVENTION`, but that borrowed the unselected HUA-agreement decision and is **not readiness or release evidence**. The proposal’s L-10 declaration is therefore insufficient; it is intentionally not a complete or accepted publication declaration. Do not add a new mapping alone and call the candidate source/domain-ready.

Separately, the current `servedUnderOf` wave-cohort validator maps only the existing D8A/D8-REG source-blocker spellings. It refuses the exact `D-3 (SCH.TU_HOA)` blocker of this unit, even when the candidate cites the recorded `M3-D3.ai-delegated.json` bytes. Merely adding this JSON to the canonical allowlist would fail derivation. The refusal is an executable regression in `verify.test.mjs`.

Future engineering must extend the existing **wave** publication declaration mechanism to the exact reviewed D3 decision scope, use the correct delegated-record/pin-history validation, and independently review that change. This packet does not bypass it with a new adapter or strip the source blocker. The trusted-base/history problem found during PR #506 acceptance must also be resolved before actual runtime adoption; existence of a decision file is not a valid capability. A source-bound proposal and a simulated positive are not an approval, authority, public interpretation or released cell.

Only after the lexical scope is legitimately resolved and all needed declaration engineering is reviewed, canonical additive registration may pin this cohort and obtain its actual derived digest. Run the existing exact-digest eligible editorial workflow; keep the record WITHHELD until that review and all publication gates pass. No unavailable reviewer is impersonated here.

## Reproduction

```sh
node --test docs/engineering/release-preparation/menh-thai-duong-20a/verify.test.mjs
node docs/engineering/release-preparation/menh-thai-duong-20a/simulate.mjs --check
```

Node v22.23.4 with lock-matching backend dependencies. `--write` deterministically refreshes only the observed simulation file and grants no authority. Source, anchor, wording, declaration and cross-identity mutation tests reject corruption. No canonical registry, public artifact, review report, ledger, authority pin, backend runtime or frontend component is changed by this proposal.
