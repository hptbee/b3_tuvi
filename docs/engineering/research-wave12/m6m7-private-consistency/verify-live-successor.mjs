/** Additive live verification; the Wave 12 v1 report and its exact-check contract remain unchanged. */
import crypto from 'node:crypto';
import fs from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { pathToFileURL } from 'node:url';
import { buildWave12ConsistencyReport, REPORT_PATH } from './build-and-verify.mjs';

export const HISTORICAL_DIGEST = 'b6fc74549cce9c4d0c1a8c4da593857d74ae8b30f9613555d01ba9bf4dd665f7';
const canonical = value => Array.isArray(value) ? value.map(canonical)
    : value !== null && typeof value === 'object'
        ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]))
        : value;

export function reportDigest(report) {
    const { reportDigest: ignored, ...body } = report;
    return crypto.createHash('sha256').update(JSON.stringify(canonical(body)), 'utf8').digest('hex');
}

// Comparison excludes only the live frontend file count and its enclosing digest.
// Neither object is modified, and no historical digest is attributed to the live report.
export function verifyLiveSuccessor(historical, live) {
    const historicalAuthentic = historical?.reportDigest === HISTORICAL_DIGEST
        && reportDigest(historical) === HISTORICAL_DIGEST;
    const liveDigestValid = typeof live?.reportDigest === 'string' && reportDigest(live) === live.reportDigest;
    const scan = live?.staticIsolation;
    const liveIsolationPassed = scan?.staticIsolationPassed === true
        && Array.isArray(scan.privateImportOrAuditorRefHits) && scan.privateImportOrAuditorRefHits.length === 0
        && Array.isArray(scan.auditorBannedPatternHits) && scan.auditorBannedPatternHits.length === 0
        && Number.isSafeInteger(scan.scannedFrontendSrcFileCount) && scan.scannedFrontendSrcFileCount > 0;
    const comparable = report => {
        const { reportDigest: ignored, staticIsolation, ...rest } = report;
        const { scannedFrontendSrcFileCount: count, ...isolation } = staticIsolation ?? {};
        return { ...rest, staticIsolation: isolation };
    };
    const substantiveParity = historicalAuthentic && liveDigestValid
        && isDeepStrictEqual(comparable(historical), comparable(live));
    return {
        schema: 'b3.wave12-live-successor-verification/1',
        historicalAuthentic, liveDigestValid, liveIsolationPassed, substantiveParity,
        historicalReportDigest: historical?.reportDigest ?? null,
        liveReportDigest: live?.reportDigest ?? null,
        historicalFrontendFileCount: historical?.staticIsolation?.scannedFrontendSrcFileCount ?? null,
        liveFrontendFileCount: scan?.scannedFrontendSrcFileCount ?? null,
        passed: historicalAuthentic && liveDigestValid && liveIsolationPassed && substantiveParity,
    };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const historical = JSON.parse(fs.readFileSync(REPORT_PATH, 'utf8'));
    const result = verifyLiveSuccessor(historical, buildWave12ConsistencyReport());
    console.log(JSON.stringify(result, null, 2));
    if (!result.passed) process.exitCode = 1;
}
