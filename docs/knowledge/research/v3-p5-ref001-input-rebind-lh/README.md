# P5 Reference Chart 001: input re-binding for OD-CALC-LH-01

Successor of the frozen [P5 whole-chart packet](../v3-p5-ref001-whole-chart/README.md). It was prepared with decision [OD-CALC-LH-01](../../../planning/OD_CALC_LH_01_DECISION_RECORD.md) (issue #236, Lưu Hà birth-stem table).

## Why it exists

P5's `chart-synthesis.json` pins the exact LF-normalized contents of 26 input files. The runtime rejects a stale pin with `P5_INPUT_PIN_MISMATCH`. OD-CALC-LH-01 changed three of those files:
- `backend/src/engine/schoolProfile.js`;
- `backend/src/engine/tuviRules.mjs`;
- `docs/tuvi/TU_VI_SCHOOL_VARIANTS.md`.

The frozen packet cannot be edited, so this successor carries the re-bound artifact.

## What changes

[`chart-synthesis.json`](chart-synthesis.json) is the predecessor artifact (sha256 `ca546f24…04dd`). [`build.mjs`](build.mjs) regenerates it from that artifact. The only changes are:
- the `sha256` of each file listed in [`rebind.json`](rebind.json), in `inputs`;
- the `sha256` of the same files in `calculationAudit`.

Everything else is byte-identical after the same serialization, including:
- facts, sources and gaps;
- sections, units, palaces and lineage;
- status fields.

The runtime ([`wholeChartDossier.js`](../../../../backend/src/knowledge/semantics/interpretationV3/wholeChartDossier.js)) and the private preview binding now point at this artifact.

## Why the P5 evidence still holds

- Reference Chart 001 is a Quý year. Its Lưu Hà cell is Dần in both tables, so no Ref001 fact derived from the re-bound files changes.
- The validator reads this from the frozen [source-authority contract](../v3-luu-ha-source-authority/contract.json) and the Ref001 baseline. It does not read engine output.
- The backend Ref001 baseline replay is unchanged except for the added `luuHaTable` descriptor.

## Checks

[`validate.mjs`](validate.mjs) requires all of these:
- the predecessor hash;
- each declared previous pin;
- that every re-bound file actually changed;
- the exact set of differing fields;
- that every input pin matches its current file;
- the Ref001 invariance above.

[`validate.test.mjs`](validate.test.mjs) checks that the validator rejects these mutations:
- an edited predecessor or successor;
- wrong or duplicate pins;
- an unpinned path;
- widened fields;
- another decision;
- a stale unrelated input;
- a Ref001 stem in a disputed cell.

## Limits

This packet re-binds pins only. It adds no source, review, approval or publication. P5 statuses stay as frozen:
- `sourceFidelity` is `NOT_REVIEWED`;
- editorial release is `WITHHELD`;
- traditional validation is `NONE`.

A later change to any pinned input needs its own successor.
