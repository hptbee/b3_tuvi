// Read-only report; no source, review, ledger or release writes.
import {fileURLToPath}from'node:url';
import {loadP2Wave1}from'../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import {verifyP2Wave1}from'../src/knowledge/semantics/interpretationV3/p2Wave1Verification.js';
const wave=loadP2Wave1(fileURLToPath(new URL('../../',import.meta.url)));
const report=verifyP2Wave1(wave);
console.log(JSON.stringify(report,null,2));if(!report.passed)process.exitCode=1;
