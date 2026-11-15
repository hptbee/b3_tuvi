# Batch E r2: same-ID source successors of five rejected batch-E units (research packets)

**Scope.** Research only (`RESEARCH_ONLY`, `releaseAuthority: NONE`). AI domain research by Claude (`claude-opus-5-5`). Not a review, approval or release. The frozen batch-E packets (`../v3-p2-batch-e-units`) are never edited. Each unit keeps its base unit's id, star, palace, clause, condition, polarity, encode status and decision keys, and carries `supersedes` (the base unit digest). Registration: `backend/scripts/registerPalaceSuccessors.mjs` (families `noboce2`, `dientrache2`, `huynhdee2`); records substituted in place by `V3_PALACE_SOURCE_SUCCESSORS` (baseDecisions = the recorded rejection).

| Unit | Rejection (2026-11-13) | Change |
| --- | --- | --- |
| `P2:liem_trinh:huynh_de:3`, `P2:vu_khuc:dien_trach:3`, `P2:thien_dong:no_boc:3` | EX-1 PAIR_LEVEL alternative said the tail does not reach the clause, although the tail directly follows it | The alternative keeps the host-malefic exclusion (EX-1 not decisive) |
| `P2:vu_khuc:no_boc:1` | Co-host Thiên Phủ tail attachment presented as settled | Alternative relabelled (the tail binds the Thiên Phủ clause only); the reader text discloses both readings |
| `P2:thien_dong:no_boc:2` | No arm for the co-host Thái Âm grade-keyed 陷地全無 | `$.items[3]`: Thái Âm + branch Ngọ + UNRESOLVED (R-GRADE). No brightness leaf: on every registered brightness profile Thái Âm is 旺/廟 at Tý and 陷/不得地 at Ngọ, the only two seats of this pair |
| `P2:vu_khuc:dien_trach:3` | J2:769 破軍大耗同 list reading not handled | `$.items[3]`: Đại Hao in Điền Trạch UNRESOLVED (RU.READING_OPEN). On the engine's placement Đại Hao never meets Vũ Khúc + Tham Lang in Điền Trạch (full grid), so no witness exists; the arm is kept for fidelity |

Witnesses: `tools/search-witnesses.mjs --write` (34 engine casts); `--registered` re-checks them on the registered path with `unitSuccessors`.
