# Knowledge standardization

These rules govern how research in this packet records evidence, and are proposed for later packets. They restate rules already in force (Batch 7 status contract, Batch 33 integration checklist, PR #81 source roles) together with what this audit added. They change no existing file.

## S1. Evidence levels

Each statement in a research document carries exactly one of these levels.

| Level | Meaning | Example in this packet |
| --- | --- | --- |
| SOURCE_TEXT | Wording read in an identified witness, with locator | T1 p.230 §19.2.9 "Tham Hỏa Tương phùng" |
| AI_READING | Wording read by AI from an image; not yet human-verified | W1 冊2 frame 11 entry order |
| DEPENDENT_TEXT | Wording in a translation or relay of another witness | V1, V2, H1 |
| DERIVED | Arithmetic from placement rules; not a source claim | TERMINOLOGY_STANDARD §4 |
| ABSENCE | A searched section has no entry. Always states the section searched. | 七殺 in 財帛 |
| RUNTIME_OBSERVATION | Read from runtime data, read-only | `combinations.json` formula text |

## S2. Coverage is not correctness

| Dimension | What it measures | What it never implies |
| --- | --- | --- |
| Document coverage | that a located, attributed passage exists for a target | that the passage is the original wording |
| Semantic completeness | that conditions, exclusions and scope are collated across witnesses | that the tradition agrees |
| Prediction validity | not measured by any B3 research | — |

Historical sentences about health, marriage, wealth, death or character (for example "chết đường", "đa dâm", "yểu") are **historical text claims**. They are recorded as what a book says, never as facts about people. The approved claim wording already carries the sentence "Đây là lời sách truyền thống, không phải sự kiện đời đã kiểm chứng."

## S3. Formation evidence

1. A formation is **located** only when a passage names it, or states its defining condition, in an identified witness with a locator.
2. A runtime name alone does not establish formation identity. Under `UNVERIFIED_FORMATION_IDENTITY`:
   - a name not found in any source stays unattested, even when a similar condition exists under another name;
   - two names are not merged without a source that equates them.
3. The audit class (`FORMATION_AUDIT.md`) describes the evidence. The gap classification (`KNOWLEDGE_GAP_REGISTER.json`) describes what to do next.
4. Research never changes `combination-research.json`, `decisions/` or runtime formulas. Located evidence goes into this packet's [formation-evidence-supplement.json](formation-evidence-supplement.json) for Codex to review.

## S4. Cells and own entries

1. A cell is filled only by an own entry of the bound profile. It is never filled by:
   - a cohost mention (七殺同, 貪狼同);
   - another profile's own entry (T1);
   - a dependent translation (V1).
2. When every available witness of the profile lacks an own entry, the cell stays `LOCATOR_ONLY`. The absence is recorded as evidence at level ABSENCE, with the sections searched.

## S5. Disputes

1. A disposition changes only through the established authorization and decision process.
2. This packet records observations only. It never moves a disposition from OPEN to RESOLVED, and never treats AI agreement as a correction of historical text.

## S6. Quotation

1. Source wording is quoted only as a short identifying phrase (incipit) with a locator. Glosses are paraphrased.
2. No book body or image is stored in B3. Local reading copies stay outside the repository and are identified by hash.

## S7. Spelling

Use [TERMINOLOGY_STANDARD.md](TERMINOLOGY_STANDARD.md) canonical forms in prose. Inside quotations keep the source's own spelling: Tị/Tí in V1, OCR errors included, marked with "(sic)" where useful.
