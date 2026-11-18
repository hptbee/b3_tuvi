# Wave-4 integration dependency map

> **Documentation only.** No decision, adoption or code change is recorded or implied. This map describes existing code dependencies and the optimal sequence for maximum incremental progress.

Base: `eca5bb2` (origin/main). Generated 2026-11-18.

---

## 1. Decision → capability dependency graph

```mermaid
flowchart TD
    subgraph Adopted["Already adopted on main"]
        D1["D-1 Brightness<br/>MDC-D1-D6/1#D1"]
        DN["DN-COMBINED<br/>MDC-D1-D6/1#DN-COMBINED"]
        D6["D-6 Display Labels<br/>MDC-D1-D6/1#D6"]
        L10["D-3 L-10 Natal<br/>MDC-D3/1#L-10"]
        HUA["D-3 HUA-AGREE<br/>MDC-D3/1#D3-HUA-AGREE"]
        D8R["D-8 Registry<br/>MDC-D8/1#D8-REG"]
        D8L["D-8 L-AGREE/2<br/>MDC-D8/1#D8-L-AGREE/2"]
        D8A["D-8A Solo<br/>MDC-D8A/1#D8A-SOLO"]
        P2["P2 sets + brightness<br/>MDC-P2SETS/1, MDC-P2BR/1"]
    end

    subgraph Pending_Independent["Pending — no dependencies"]
        D2S["D2-STRUCT<br/>Formation structural authority"]
        D4A["D4-A<br/>Synthesis method NONE"]
        D7L["D7-LN1<br/>Thái Tuế year-branch"]
        SP01["SP-01<br/>Marker reading policy"]
    end

    subgraph Pending_Chain["Pending — requires predecessor"]
        D2D["D2-DIGEST<br/>Definition digest"]
        D2U["D2-UNIT<br/>Formation interpretation unit"]
        D5S1["D5-S1<br/>Tử Tức VCD borrowing"]
        D3NL["D-3 Non-natal<br/>Decadal Hóa leaves"]
    end

    subgraph Blocked["Blocked — multiple prerequisites"]
        D5S2["D5-S2 Mệnh VCD"]
        D5S3["D5-S3 All palaces VCD"]
        SYNTH["Synthesis text<br/>M5/M6/M7"]
    end

    D2S --> D2D
    D2D --> D2U
    D2S --> D2U

    SP01 --> D5S1
    D5S1 --> D5S2
    D5S1 --> D5S3

    D7L --> D3NL
    L10 --> D3NL

    D2U --> SYNTH
    D1 --> SYNTH
    L10 --> SYNTH
    D4A --> SYNTH
    D5S1 --> SYNTH

    DN --> P2

    style D1 fill:#4CAF50,color:white
    style DN fill:#4CAF50,color:white
    style D6 fill:#4CAF50,color:white
    style L10 fill:#4CAF50,color:white
    style HUA fill:#4CAF50,color:white
    style D8R fill:#4CAF50,color:white
    style D8L fill:#4CAF50,color:white
    style D8A fill:#4CAF50,color:white
    style P2 fill:#4CAF50,color:white

    style D2S fill:#FFC107,color:black
    style D4A fill:#FFC107,color:black
    style D7L fill:#FFC107,color:black
    style SP01 fill:#FFC107,color:black

    style D2D fill:#FF9800,color:black
    style D2U fill:#FF9800,color:black
    style D5S1 fill:#FF9800,color:black
    style D3NL fill:#FF9800,color:black

    style D5S2 fill:#F44336,color:white
    style D5S3 fill:#F44336,color:white
    style SYNTH fill:#F44336,color:white
```

**Legend:** 🟢 Adopted | 🟡 Independent (can be adopted now) | 🟠 Chained (requires predecessor) | 🔴 Blocked (multiple prerequisites)

---

## 2. Capabilities ready NOW (no decision needed)

These capabilities work today on main with existing adopted decisions:

| Capability | Decisions used | Status |
| --- | --- | --- |
| Source-bound brightness for J2 Mệnh clauses | D1, DN-COMBINED | ✅ Active |
| Brightness display labels (theo Tân Biên) | D6 | ✅ Active |
| P2 palace brightness (non-Mệnh) | P2-BR, P2-BR-DN | ✅ Active |
| P2 operand sets (JI, SISHA, SHA, etc.) | P2 sets | ✅ Active |
| D-8 registry entries (11 p1 entries) | D8-REG | ✅ Active |
| D-8 local agreement (cap 64) | D8-L-AGREE/2 | ✅ Active |
| D-8A solo agreement (SCOPE-1) | D8A-SOLO | ✅ Active |
| D-3 natal Hóa unanimity evaluation | L-10, D3-HUA-AGREE | ✅ Active |

---

## 3. Capabilities unlocked by each pending decision

### Tier 1 — Independent decisions (can adopt any time, any order)

| Decision | Unlocks | Impact | Risk |
| --- | --- | --- | --- |
| **D2-STRUCT** | Formation structural authority. `applyD2Policy()` returns positive statuses. Opens path to D2-DIGEST → D2-UNIT. | No served output change (structural only, no prose). | Low — no meaning, polarity, or sentence produced. |
| **D4-A** | Synthesis claim ordering, contradiction tracking. `synthesize()` removes D4_NOT_ADOPTED hold. | No served output change (method NONE, text ineligible). | Minimal — purely structural metadata. |
| **D7-LN1** | Thái Tuế year-branch pointer convention. `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH` becomes `OWNER_ADOPTED`. | Calculation only, no interpretation. Opens gate for D-3 non-natal extension. | Low — single calculation convention. |
| **SP-01 (marker reading)** | Resolves `D5_MARKER_READING_OPEN`. Determines whether marker-only palaces trigger VCD. Opens gate for D5-S1. | Cross-cutting: affects D-5, D-8, formations. | Medium — impacts multiple engines. |

### Tier 2 — Chained decisions

| Decision | Prerequisite | Unlocks | Impact |
| --- | --- | --- | --- |
| **D2-DIGEST** | D2-STRUCT | Definition digest computation. `d2UnitEligibility()` returns real digests. | Pre-requisite for D2-UNIT. |
| **D2-UNIT** | D2-STRUCT + D2-DIGEST | Formation interpretation units bound to definition/digest/passage. Releasable under governance V2. | Enables formation-level interpretation release. |
| **D5-S1** | SP-01 | VCD borrowing at Tử Tức. Opposite-palace stars become borrowed context. | First real D-5 capability. Requires roster review. |
| **D-3 non-natal** | D7-LN1 + L-10 (adopted) | Decadal/annual Hóa leaf evaluation. Extends D-3 beyond natal layer. | Enables temporal Hóa, significant scope expansion. |

### Tier 3 — Blocked capabilities

| Capability | Prerequisites | Status |
| --- | --- | --- |
| D5-S2 (Mệnh VCD) | SP-01 + D5-S1 + school-binding decision | WITHHELD — 4 schools disagree fundamentally. |
| D5-S3 (all palaces VCD) | SP-01 + D5-S1 | WITHHELD — depends on D5-S2 resolution. |
| Synthesis text (M5/M6/M7) | D4-A + D2-UNIT + D1 + L-10 + D5 + entailment | All prerequisites pending or partially met. |

---

## 4. Optimal decision sequence for maximum incremental progress

```mermaid
flowchart LR
    subgraph Wave_A["Wave A — Zero-impact structural"]
        A1["D4-A<br/>Synthesis NONE"]
        A2["D2-STRUCT<br/>Formation auth"]
        A3["D7-LN1<br/>Thái Tuế calc"]
    end

    subgraph Wave_B["Wave B — D-2 chain + SP-01"]
        B1["D2-DIGEST"]
        B2["SP-01<br/>Marker reading"]
    end

    subgraph Wave_C["Wave C — Units + VCD"]
        C1["D2-UNIT"]
        C2["D5-S1<br/>Tử Tức VCD"]
    end

    subgraph Wave_D["Wave D — Extension"]
        D1a["D-3 non-natal"]
        D2a["D5-S2 Mệnh"]
    end

    A2 --> B1
    A3 --> D1a
    B1 --> C1
    B2 --> C2
    C2 --> D2a
```

### Recommended order

1. **Wave A** (independent, zero-impact): Adopt D4-A, D2-STRUCT, and D7-LN1 in any order. All are zero-impact on served results. Each unlocks a downstream chain.

2. **Wave B** (chained + cross-cutting): Adopt D2-DIGEST (requires D2-STRUCT from Wave A). Decide SP-01 marker reading policy. Both can proceed in parallel.

3. **Wave C** (units + first VCD): Adopt D2-UNIT (requires D2-STRUCT + D2-DIGEST). Adopt D5-S1 for Tử Tức VCD (requires SP-01). These unlock formation interpretation units and the first VCD borrowing capability.

4. **Wave D** (extensions): Extend D-3 to non-natal layers (requires D7-LN1). Extend D-5 to Mệnh VCD (requires D5-S1 + school-binding decision).

---

## 5. Cross-cutting dependency matrix

| Decision | D-1 | D-2 | D-3 | D-4 | D-5 | D-7 | SP-01 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **D-1 (Brightness)** | — | | Brightness leaves in D3 guards | Prerequisite for synth text | Brightness at empty branch | | |
| **D-2 (Formation)** | | — | | Prerequisite for synth text | VCD formation bindings | | |
| **D-3 (Tứ Hóa)** | Brightness leaf evaluation | | — | Prerequisite for synth text | | D-7 gates non-natal | |
| **D-4 (Synthesis)** | | | | — | | | |
| **D-5 (VCD)** | | | | Prerequisite for synth text | — | | SP-01 gates trigger |
| **D-7 (Temporal)** | | | Gates non-natal D-3 | | | — | |
| **SP-01 (Markers)** | | | | | Gates D-5 trigger | | — |

---

## 6. Brightness decisions (Q-BR) relationship

```mermaid
flowchart TD
    QBR01["Q-BR-01<br/>C-LABELLED vs C-STRICT<br/>(pre-existing, status quo C-STRICT)"]
    QBR02["Q-BR-02<br/>Register runtime as Tân Biên?<br/>(metadata only)"]
    QBR03["Q-BR-03<br/>Register Qing chart?<br/>(own edition or substitute)"]
    QBR04["Q-BR-04<br/>Use partial W2 table?<br/>(159/168 cells)"]
    QBR05["Q-BR-05 = D-13<br/>入廟 qualifies L, T, or U?<br/>(reader required)"]

    QBR01 --> QBR02
    QBR01 --> QBR03
    QBR01 --> QBR04
    QBR04 --> QBR05
    QBR03 -.-> |"03-C needs C-LABELLED"| QBR01

    style QBR01 fill:#9E9E9E,color:white
    style QBR02 fill:#FFC107,color:black
    style QBR03 fill:#FFC107,color:black
    style QBR04 fill:#FFC107,color:black
    style QBR05 fill:#FF5722,color:white
```

> Q-BR-02 and Q-BR-04 are zero-impact on served results. Q-BR-05 requires a qualified classical-Chinese reader and is the only brightness decision that changes claim fire counts.

---

## 7. What exists in private modules (research only, never served)

| Private module | Lines | Domain | Status |
| --- | --- | --- | --- |
| `formationsV3Ext/schemaAndAuthority.js` | 2331 | D-2 integration | Schema validator + authority gate. WITHHELD. |
| `phiTinh/flyingAndGraph.js` | 1999 | D-3 integration | Comparative Tứ Hóa tables, Phi Tinh graph. WITHHELD. |
| `trungChau60/vcdVirtualComparator.js` | 997 | D-5 integration | 4-school VCD comparison. WITHHELD. |
| `phiTinh/temporalAndThreePlate.js` | 1490 | D-7 integration | DV-1/DV-4, Tràng Sinh, 60 star-system. WITHHELD. |

All private modules carry: `publication: 'WITHHELD'`, `interpretationAllowed: false`. None are imported by any public backend/src module.
