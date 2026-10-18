# Twenty-disposition continuity check

[dispositions.json](dispositions.json) carries forward all 20 dispositions from [Batch 36](../knowledge-first-batch-36/dispositions.json). Every historical field is value-identical (deep-equal; the file is re-serialised); each gains an additive `batch37Observation` (packet sequence 37). It is validated with the existing `validateDispositions(current, prior, 37)` from the Batch 7 validator.

| Result | Count | IDs |
| --- | --- | --- |
| Open | **20** | all |
| Resolved | **0** | — |
| `resolutionClaim: true` | 0 | — |
| Observation with new evidence | 6 (5 narrowing, 1 dependent-witness) | B4D09 (dependent witness), B4D10, B5D13, B8D17, B19D19, B19D20 |
| Carried with no new evidence | 14 | B4D01–B4D08, B5D11, B5D12, B5D14, B8D15, B8D16, B10D18 |

The new evidence narrows questions without resolving any:
- **B19D20 and B19D19:** W1 readings plus structural constraints.
- **B5D13:** the likely T1 origin plus structural impossibility.
- **B4D10:** structural impossibility only (the T1 p.150 counterpart is reported by PR #81, not re-verified).
- **B4D09:** a dependent V1 witness.
- **B8D17:** the W1 six-name list and 天府同.

All W1 evidence is AI-read (`humanVerified: false`, `verifiedWitnessVariant: false`, `historicalTransmissionNarrowedThisRun: false`). Untouched dispositions keep their earlier analytical outcomes alongside `NO_NEW_EVIDENCE`.
