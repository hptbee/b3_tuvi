# Evidence intake ledger (Checkpoint 2)

Each of the ten proposals in [PR #81 HANDOFF_TO_CODEX.md](../vietnamese-source-verification/HANDOFF_TO_CODEX.md) §B was re-checked against the Checkpoint 1 verification. Decision labels follow the [Batch 33 checklist](../knowledge-first-batch-33/CLAUDE_INTEGRATION_CHECKLIST.md).

| # | Target | Evidence verified (CP1) | Genuinely new? | Decision | Where integrated |
| --- | --- | --- | --- | --- | --- |
| B1 | `docs/knowledge/sources.json` edition records | Catalogue and custody verified; V1 hash; T1 already registered | Custody: yes. Same copy as Batch 6: no. | **DEFER_TO_REVIEW_ONLY.** The registry is read at runtime and pinned by the Batch 36 validator; registration needs separate authorization. | [edition-metadata-proposal.json](edition-metadata-proposal.json) |
| B2 | B19D20 / KRB19-QL-DONG | W1 image re-acquired; three AI passes agree on 梁/吏; structural proof; V1 p.79 | New transcription of an already-held leaf | **ACCEPT_AS_PARTIAL_COMPARISON** (AI-only reading; disposition stays open) | `batch37Observation` on B19D20; supplement EI37-S01 |
| B3 | B4D09 / KRB4-QL-CO, KRB5-QL-CO-COLLATION, KRB6-QL-CO-SCAN | W1 = Batch 6 S147 (B6C07); V1 p.78 | W1: no (count once). V1: yes, as a dependent witness. | **DEPENDENT_WITNESS_ONLY** | `batch37Observation` on B4D09; EI37-S02 (source reference: V1) |
| B4 | KRB19-PT-PHU | W1 R09–R10 (folio 4a); V1 p.82 (mislabelled); T1 p.208/210 | New transcription | **ACCEPT_AS_PARTIAL_COMPARISON** | EI37-S03 (no disposition exists for this cell) |
| B5 | B19D19 / KRB19-M-DONG | W1 prose and Q&A (folios 15, 23); V1 p.28; T1 p.62 | New transcription | **ACCEPT_AS_PARTIAL_COMPARISON** | `batch37Observation` on B19D19; EI37-S04 |
| B6 | KRB14-DT-THAM | W1 R20 and blind n151; V1 p.89; T1 pp.151/153 | New transcription | **ACCEPT_AS_NEW_RESEARCH_EVIDENCE** (attestation of the terminal exception; AI-only) | EI37-S05 |
| B7 | V2179 lineage: B5D13 (Tật), B4D10 (Điền/Phúc) | H1 excerpt text; T1 p.183/184 (p.150 reported by PR #81, not re-verified); structural proof | Chain and proof: yes | **ACCEPT_AS_PARTIAL_COMPARISON.** For B5D13 it explains the likely source. B4D10 is structurally constrained only. Neither resolves the printed-Hàm-Số question. | `batch37Observation` on B5D13 and B4D10; EI37-S06 |
| B8 | Approved claims (six with variant notes) | Pins re-verified; variants mapped to clauses | Variant notes: yes | **REQUIRES_MORE_EVIDENCE** for any claim change. Notes are research-only; no claim edited. | [claim-impact-check.json](claim-impact-check.json), [CLAIM_IMPACT_CHECK.md](CLAIM_IMPACT_CHECK.md) |
| B9 | KRB8-PD-ZIWEI / B8D17 | W1 R28 and blind n152 (天府同; six-name list with 火) | New transcription | **ACCEPT_AS_PARTIAL_COMPARISON** | `batch37Observation` on B8D17; EI37-S07 |
| B10 | Source roles | CP1 re-verification | — | **ACCEPTED as a research policy** (no registry or profile change) | [SOURCE_SELECTION_POLICY.md](SOURCE_SELECTION_POLICY.md) |

Also integrated: EI37-S08 (KRB6-PT-ZIWEI). V1 renders 天相同 as "Thiên Đồng", which cannot be a same-palace relation; this is DEPENDENT and a note only.

**Not integrated:** human authentication of any glyph (none exists); the new uncertain points from the second blind pass (〻〻; 左右〔星魁?〕會), which are recorded only as uncertain flags (matrix, B19D19 observation, claim note), not as variants; and any edit to retained W2 or H1 text.
