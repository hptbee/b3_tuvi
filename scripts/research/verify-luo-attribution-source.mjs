// Hash-only verification of a locally obtained scholarly PDF; never redistribute or execute it.
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const EXPECTED_SHA256 = '17d0089c3328253230cb2f110ac40527abe41fbb97183483215a5e633e5b2e2e';
export const EXPECTED_BYTES = 2105566;
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export function validateMetadata(meta) {
    if (meta?.schema !== 'b3.source-lead/1' || meta.sourceId !== 'chen-chaoyin-luo-attribution-2021' || meta.sourceType !== 'SECONDARY_SCHOLARSHIP' || meta.publisherUrl !== 'https://chinese.ncku.edu.tw/var/file/142/1142/img/4253/7502.pdf' || meta.observedPdfSha256 !== EXPECTED_SHA256 || meta.observedPdfBytes !== EXPECTED_BYTES || meta.historicalEditionAuthentication !== 'UNRESOLVED' || meta.redistributionRights !== 'UNRESOLVED' || meta.publicationEligibility !== 'BIBLIOGRAPHIC_RESEARCH_ONLY') throw new Error('Source metadata mismatch');
    return true;
}
export function verify(bytes) {
    return bytes.length === EXPECTED_BYTES && createHash('sha256').update(bytes).digest('hex') === EXPECTED_SHA256;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    try {
        if (process.argv.length !== 3) throw new Error('Usage: node scripts/research/verify-luo-attribution-source.mjs <pdf-path>');
        validateMetadata(JSON.parse(readFileSync(join(ROOT, 'docs/engineering/release-preparation/luo-attribution-scholarship-v1/source.json'), 'utf8')));
        const file = resolve(process.argv[2]), stat = lstatSync(file);
        if (!stat.isFile() || stat.isSymbolicLink() || stat.size !== EXPECTED_BYTES || !verify(readFileSync(file))) throw new Error('Observed PDF bytes do not match');
        console.log(JSON.stringify({ sha256: EXPECTED_SHA256, bytes: EXPECTED_BYTES, status: 'BYTE_IDENTITY_ONLY_NOT_HISTORICAL_AUTHENTICATION' }));
    } catch (error) { console.error(error.message); process.exitCode = 1; }
}
