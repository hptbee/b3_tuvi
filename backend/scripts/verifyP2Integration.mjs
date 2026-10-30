// Read-only engineering report. No ledger, review, release or research writes.
import {fileURLToPath} from 'node:url';
import {loadP2ExecutionCorpus} from '../src/knowledge/semantics/interpretationV3/p2Corpus.js';
import {createP2IntegrationFromCorpus} from '../src/knowledge/semantics/interpretationV3/p2Integration.js';
import {verifyP2Witnesses} from '../src/knowledge/semantics/interpretationV3/p2Verification.js';
import {p2IntegrationWitnesses} from '../test/fixtures/p2IntegrationWitnesses.mjs';
const corpus = loadP2ExecutionCorpus(fileURLToPath(new URL('../../',import.meta.url)));
const registry = createP2IntegrationFromCorpus(corpus);
const report = verifyP2Witnesses(registry,p2IntegrationWitnesses(corpus));
console.log(JSON.stringify(report,null,2));
if (!report.passed) process.exitCode=1;
