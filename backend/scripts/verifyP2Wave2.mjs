// Read-only report; no source, review, ledger or release writes.
import {fileURLToPath}from'node:url';
import {loadP2Wave2}from'../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import {verifyP2Wave2}from'../src/knowledge/semantics/interpretationV3/p2Wave2Verification.js';
const wave=loadP2Wave2(fileURLToPath(new URL('../../',import.meta.url)));
const report=verifyP2Wave2(wave);
console.log(JSON.stringify(report,null,2));if(!report.passed)process.exitCode=1;
