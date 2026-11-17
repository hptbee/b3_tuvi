// Metadata validation only. Never execute or import upstream code or emit source passages.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const PACKET = 'docs/engineering/release-preparation/external-classics-screening-v1/sources.json';
const COMMIT = 'd4ae2ac231a47146d9e2801fc9a017d712cb3289';
const lf = (text) => text.replaceAll('\r\n', '\n');
const hash = (text) => createHash('sha256').update(text, 'utf8').digest('hex');

export function validateEntry(entry, text) {
    if (!/^lib\/classics\/data\/[a-z]+\.ts$/.test(entry.file) || !/^[a-z0-9-]+$/.test(entry.id) || !Number.isInteger(entry.idLine) || entry.idLine < 1) throw new Error('Unsafe or invalid entry');
    const content = lf(text);
    if (hash(content) !== entry.lfSha256) throw new Error(`File hash mismatch: ${entry.file}`);
    if (content.split('\n')[entry.idLine - 1]?.trim() !== `id: '${entry.id}',`) throw new Error(`Identifier mismatch: ${entry.id}`);
    return true;
}

export function validatePacket(packet, upstreamRoot, localRoot = ROOT) {
    if (packet.schema !== 'b3.external-classics-screening/1' || packet.upstream?.commit !== COMMIT || packet.upstream?.sourceAuthentication !== 'UNRESOLVED' || packet.upstream?.rights !== 'UNRESOLVED' || packet.eligibility !== 'RESEARCH_SCREENING_ONLY_NOT_SOURCE_READY') throw new Error('Packet scope or upstream identity invalid');
    const dir = resolve(upstreamRoot);
    const head = execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    if (head !== COMMIT) throw new Error('Wrong upstream commit');
    if (!Array.isArray(packet.entries) || packet.entries.length !== 4 || new Set(packet.entries.map((entry) => entry.id)).size !== 4) throw new Error('Expected four distinct screening entries');
    for (const entry of packet.entries) {
        if (!/^lib\/classics\/data\/[a-z]+\.ts$/.test(entry.file)) throw new Error('Unsafe upstream path');
        validateEntry(entry, readFileSync(join(dir, entry.file), 'utf8'));
    }
    const local = packet.localComparison;
    if (local?.path !== 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt' || local.startLine !== 634 || local.endLine !== 644) throw new Error('Unexpected local scope');
    const text = lf(readFileSync(join(localRoot, local.path), 'utf8'));
    if (hash(text) !== local.fullLfSha256 || hash(text.split('\n').slice(local.startLine - 1, local.endLine).join('\n')) !== local.spanLfSha256NoTerminalNewline) throw new Error('Local source hash mismatch');
    return { upstreamCommit: head, entries: packet.entries.length, localScope: `${local.startLine}-${local.endLine}`, sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED', eligibility: packet.eligibility };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    try {
        if (process.argv.length !== 3) throw new Error('Usage: node scripts/research/validate-external-classics-screening.mjs <pinned-upstream-checkout>');
        console.log(JSON.stringify(validatePacket(JSON.parse(readFileSync(join(ROOT, PACKET), 'utf8')), process.argv[2]), null, 2));
    } catch (error) { console.error(error.message); process.exitCode = 1; }
}
