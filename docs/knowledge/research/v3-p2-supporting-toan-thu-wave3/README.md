# Toàn Thư wave 3 supporting source units (host-only, J2)

Three supporting-star × function-palace clauses from Tử Vi Đẩu Số Toàn Thư, quyển 2 (the pinned iztro J2 transcription), registered under the new `SUPPORTING_TOAN_THU` source family. They come from the wave 3 authoring packet ([`contextual-wave-3`](../../../engineering/supporting-campaign/contextual-wave-3/README.md), DRAFT #653). They use the existing `/3` compiler, preparation, Rule E and cross-wave evaluator. Registration is not editorial review, source authentication, rights clearance or publication. All three are `WITHHELD`, source fidelity `NOT_REVIEWED`.

| Unit | Exact condition | J2 line | Context (palace section) |
|---|---|---:|---|
| `P2:da_la:phu_mau:1` | `da_la` occupies functional `phu_mau` | 842 | 817–850 (父母宮) |
| `P2:da_la:tat_ach:1` | `da_la` occupies functional `tat_ach` | 683 | 663–686 (疾厄宮) |
| `P2:linh_tinh:phu_mau:1` | `linh_tinh` occupies functional `phu_mau` | 844 | 817–850 (父母宮) |

`toan-thu-wave3-units.json` starts from `contextual-wave-3/p2-units.proposed/j2-wave3-units.json`. The only changes are `scope`, `encodeStatus: READY`, `blockers: []` and the `notes`.

## Selection

Only proposals whose definition is host occupation (`star_present`) with no exclusion and no unresolved operand were considered: the five `WOULD_APPLY` proposals of the wave 3 packet. For each one, every limb of the source line had to be rendered in the editorial (OD-INTERP-02), and the palace section was scanned for a co-occurring major-star verdict that runs against the reading (CO-1 check, PROPOSED_PATCHES §0).

| Proposal | Result |
|---|---|
| Đà La × Phụ Mẫu (L842) | Registered. Limbs b (會日月重重退祖，二姓安居) and c (加吉星入贅過房，或重拜二姓延生) are VARIANT limbs with unresolved operands. They are rendered in the editorial and never condition the unit. The Phụ Mẫu major-star tails that name 羊陀火鈴 all read adversely, the same direction. |
| Đà La × Tật Ách (L683) | Registered. One BASE limb. The Tật Ách tails that name 羊陀 all read adversely, the same direction. |
| Linh Tinh × Phụ Mẫu (L844) | Registered. One BASE limb. The Phụ Mẫu tails that name 火鈴 all read adversely, the same direction. |
| Hỏa Tinh × Phúc Đức (L813) | **Held.** CO-1: in the Vũ Khúc entry of the same section, J2 L795 reads 七殺同欠安康，貪狼同晚年享福，見火鈴星安逸 (“seeing Hỏa, Linh: at ease”). That verdict can co-occur with Hỏa Tinh in Phúc Đức and runs against 火星欠安勞力辛勤. The proposal's editorial does not disclose it, and `relations.json` has no edge for it. It needs a relation or dispute record, or a disclosure revision, before registration. |
| Địa Kiếp × Mệnh, female (L500) | Not registered (coordinator instruction): a Fable adjudication held it because the L499 有吉禍輕 mitigation scope is unruled. |

## Source family

- Witness: `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt`, full LF SHA-256 `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`, `sourceId` `ziwei-quanshu-iztro-transcription`, `editionId` `iztro-juan2-2f00e2ab0c80`. The path, edition and file hash are fixed in code (`p2Encoding.js` `TOAN_THU_J2_SOURCE`, `v3Inputs.js` `V3_TOAN_THU_J2_SOURCE`), not taken from the packet.
- Locator: `source: 'J2'`, `endLine === line` (one whole LF line), `lfSpanSha256` of that line, `clause` equal to the whole line.
- The family descriptor (`supporting-toan-thu-wave3-context-registry-pins.v1.json`) carries `sourceKind: 'TOAN_THU_J2'` and an exact `cells` list. A T1 family never accepts a J2 locator, and this family never accepts a T1 or J3 locator. The compiled family is `SUPPORTING_TOAN_THU`; `SUPPORTING_T1` is unchanged.
- Authentication and rights stay `UNRESOLVED`. J3 support (Thiên Mã × Phu Thê) is not added.

## Verification

```sh
node docs/knowledge/research/v3-p2-supporting-toan-thu-wave3/build-pins.mjs --check
node docs/knowledge/research/v3-p2-supporting-toan-thu-wave3/validate.mjs
node --test docs/knowledge/research/v3-p2-supporting-toan-thu-wave3/validate.test.mjs   # not run in this round
```
