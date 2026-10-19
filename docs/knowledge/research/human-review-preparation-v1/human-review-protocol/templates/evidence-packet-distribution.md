# TPL-DIST — Evidence packet distribution record

| Field | Value |
| --- | --- |
| Template ID / version | TPL-DIST / 1 |
| Layer | Process control |
| Filled by | LEAD; each recipient acknowledges receipt |
| JSON skeleton | [evidence-packet-distribution.template.json](evidence-packet-distribution.template.json) |
| Process step | P0, see [PROCESS.md](../PROCESS.md) |

This form is blank. It fixes **which bytes** each human saw, so every later record can cite one packet by commit and hash.

## 1. Record header

Fill the common header in [PROCESS.md](../PROCESS.md) §8. `author.role` is LEAD.

## 2. Packet

| Field | Instruction | Value |
| --- | --- | --- |
| packet.purpose | Which questions / candidates the packet serves. | |
| packet.files[] | For each: path, sha256 of LF content, length in bytes, containsProtectedText (YES / NO). | |
| evidencePacket.commitSha | Full 40-character commit SHA chosen by the operator, never a branch name or `HEAD`. | |
| evidencePacket.manifestSha256 | sha256 of the LF manifest listing every file and hash. | |
| packet.protectedTextHandling | T1/V1/H1 only as source ID, edition ID, locator, hash, length; ≤4 differing characters per item. | |

## 3. Recipients (one row per recipient and role)

| reviewerIdentifier | role | filesIncluded | filesWithheld | withholdingReason | receivedAt | receiptAcknowledgement |
| --- | --- | --- | --- | --- | --- | --- |
| | | | | | | |

Default withholding (PROCESS.md §5): a DESIGNER does not receive researcher example proposals or candidate code before submitting TPL-C9; a REACHABILITY_CHECKER does not receive the designer's expected results until the observation is recorded (PROPOSED).
