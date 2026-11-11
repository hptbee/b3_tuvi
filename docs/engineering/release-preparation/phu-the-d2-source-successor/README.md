# Proposed forward-only Phu Thê D2 source successor

**PRIVATE / RESEARCH_ONLY / NOT_REGISTERED / WITHHELD.** This is an offline successor proposal using the existing `b3.p2-palace-units/1` shape and same-ID `supersedes.unitDigest` precedent. It adds no source authentication, rights clearance, owner selection, review decision or runtime authority. It does not adopt PR #506.

## Exact defect and historical separation

The predecessor is accepted main `5bd73fd9deff2c33ec8e1e59680786f94ed4c44d`. PR #506 head `83ff3b1d648b9961e762f1e0491f78afe72c2bab` edits three frozen paths under `docs/knowledge/research/v3-p2-phu-the-units-d2/`. Those historical bytes remain unchanged here, including their existing freeze entries.

| Frozen path | Intended change in #506 | Classification |
| --- | --- | --- |
| `units.src.mjs` | Adds Văn Xương plus any of six malefics in Phu Thê, with an unresolved conjunct, at any grade | Semantic exclusion correction proposal; explanatory CO-1 text changes with it |
| `phu-the-units-d2.json` | Adds that exclusion arm plus corresponding conventions, alternative, nodes and exclusion-arm description | Semantic encoding and generated source-origin metadata; not formatting-only |
| `tools/search-witnesses.mjs` | Adds optional `vx_khong_kiep` search role and description | Witness-tool change; it supplies no new recorded witness by itself |

The compact provenance file pins both historical and proposed bytes for all three paths. Only the proposed unit is captured in the new packet; no frozen generator or tool is copied over its original. Fields outside `exclusion`, `conventions`, `alternatives`, `nodes`, `exclusionArms`, and the new predecessor binding must equal the historical unit. Source, condition, host identity, blockers and every recorded witness are preserved. The validator also checks the exact new arm and exact captured proposal, not merely a permissive field allowlist.

## Source-bound predicate proposal

J2:592, exact retained source:

> 文昌妻少內助聰明，天機太陰同主美容，不宜陷地，加羊陀火鈴空劫深忌。

The earlier arm reaches Văn Xương only through a grade dependency. The proposed additional limb preserves `加羊陀火鈴空劫深忌` as a distinct same-palace conjunction at any grade: Văn Xương AND one of Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không or Địa Kiếp AND an **unresolved** operand. No `brightness` requirement is added to this limb. Its unresolved conjunct never creates a determinate exclusion or an applicable reading. It can withhold a result when reached; interpreting the strength and grade interplay remains unadopted here.

This is a conservative proposal, not a new source ruling. The existing four-malefic tail, other CO-1 arms and all alternative readings remain exact. In particular, Không/Kiếp do not silently become members of 四殺.

## Integration contract and blockers

1. Preserve the three predecessor files byte for byte. A PR repairing #506 must restore those original bytes, not edit the old freeze hashes.
2. Review this successor's semantic scope independently. A source span and passing tests do not establish its authentication, rights or school adoption.
3. Add real ENGINE_CAST coverage for Văn Xương with Không/Kiếp outside the already decisive 四殺 tail. The optional search role is not a witness and no new reachable natal input is claimed here. Existing recorded witnesses are inherited comparative evidence only; they do not prove the added limb.
4. Follow the existing same-ID, predecessor-digest-pinned successor loader/registration precedent. This proposal intentionally changes no registry, loader, source manifest, cohort, content record or AI ledger. The canonical registrar currently still selects the predecessor.
5. Derive the full affected definition/content digest after any authorized registration change. New source path and `supersedes` lineage invalidate an assumption that #506's existing approval can simply be reused; obtain a genuine eligible exact-digest review before publication. No canonical content digest is claimed by this packet's unit digest.
6. Resolve the separately documented authority-history rejection. A source successor does not repair `ADOPTION_HISTORY_INVALID`.
7. Then run builder, trusted ledger, freeze, source and real-chart HTTP/React acceptance. The private unit is not executable or released merely because its structural validator passes.

## Deterministic verification

Requires the full historical commits in this research checkout; this is not a public or Git-less runtime path.

```sh
node docs/engineering/release-preparation/phu-the-d2-source-successor/verify.mjs
node --test docs/engineering/release-preparation/phu-the-d2-source-successor/verify.test.mjs
```

The verifier uses exact historical bytes, current unchanged predecessor bytes, the established `reviewedDigest` algorithm, original J2 source bytes and exact source text. The tests reject altered source successor identity, wrong predecessor, changed condition/witnesses, arm widening and publication/authority promotion. They perform no chart execution or editorial review. The packet and provenance are intentionally held outside the frozen research directories until an accepted registration amendment is ready; they do not amend any existing frozen entry.

## Witness search result (2026-11-11): the Không/Kiếp limb is unreachable in this engine

Blocker 3 above asked for real ENGINE_CAST coverage of Văn Xương with Địa Không or Địa Kiếp outside the 四殺 tail. **No such chart exists in this engine.** All three stars depend only on the birth hour branch h (1..12), in `backend/src/engine/tuviRules.mjs`:

- Văn Xương = fixChi(12 − h)
- Địa Không = fixChi(13 − h), so it is always one palace from Văn Xương.
- Địa Kiếp = fixChi(11 + h). Sharing a palace with Văn Xương would need 2h ≡ 1 (mod 12), and that has no solution.

So Văn Xương never shares any palace with Không or Kiếp, Phu Thê included. [`vx-khong-kiep-reachability.test.mjs`](vx-khong-kiep-reachability.test.mjs) pins this two ways:

- It checks the exact placement source lines.
- It runs 72 real `castLocalChart` casts covering every hour branch, both sexes, and charts with Văn Xương in Phu Thê.

If the placement rule ever changes, the test fails, and the witness search must be re-run.

**Consequences.** This is engineering evidence, not a source ruling.

- The proposed limb can never be reached on a cast chart. It can neither exclude nor withhold any real result.
- Adding it changes no runtime outcome. It still changes the unit definition, and with it the digest that a review is bound to.
- Whether to keep it as a faithful encoding of 空劫 in J2:592, or drop it as unreachable, is a source-encoding choice. That choice belongs to the successor's editorial review and does not justify reusing #506's approvals.
