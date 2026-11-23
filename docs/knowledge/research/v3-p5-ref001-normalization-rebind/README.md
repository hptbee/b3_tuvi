# Private P5 Reference Chart 001 normalization rebind

The frozen [Lưu Hà successor](../v3-p5-ref001-input-rebind-lh/README.md) pins the earlier `normalizeChart.js`. Commit `2fc086fc` changed the normalizer to treat non-string palace labels as unknown without coercion. The chart engine supplies string labels, so this change leaves its palace functions and Thân placement intact.

This successor updates the single input digest in `inputs` and `calculationAudit`. All Reference Chart 001 facts, unit assertions, citations and interpretation boundaries are inherited. The runtime and its private frontend adapter bind the same successor digest. Source fidelity remains `NOT_REVIEWED`, editorial release remains `WITHHELD`, and the synthesis method remains `NONE`.

Run `node docs/knowledge/research/v3-p5-ref001-normalization-rebind/build.mjs --check` to reproduce the artifact from the frozen predecessor and verify all current input pins. The Reference Chart 001, whole-chart dossier and authenticated chart preview suites exercise the rebind.
