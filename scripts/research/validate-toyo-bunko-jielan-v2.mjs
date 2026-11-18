// Metadata, dependency-chain, and local-witness hash verification only.
// Never emits copyrighted transcriptions or promotes sourceAuthentication / rights.
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync } from 'node:fs';
import { join, normalize, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const PACKET_PATH = 'docs/engineering/release-preparation/toyo-bunko-jielan-research-v2/sources.json';
export const EXPECTED_SCHEMA = 'b3.toyo-bunko-jielan-research/2';
export const EXPECTED_ELIGIBILITY = 'BIBLIOGRAPHIC_RESEARCH_ONLY_NOT_SOURCE_READY';

const lf = (text) => text.replaceAll('\r\n', '\n');
const sha256Lf = (text) => createHash('sha256').update(lf(text), 'utf8').digest('hex');

function assertSafeRelativePath(relPath, localRoot = ROOT) {
    if (typeof relPath !== 'string' || relPath.length === 0 || isAbsolute(relPath) || relPath.includes('\\') || relPath.split('/').includes('..')) {
        throw new Error(`Unsafe relative path: ${String(relPath)}`);
    }
    const base = resolve(localRoot);
    const target = resolve(base, normalize(relPath));
    const rel = relative(base, target);
    if (!rel || rel.startsWith('..') || isAbsolute(rel)) {
        throw new Error(`Path escapes repository root: ${relPath}`);
    }
    return target;
}

function assertUnresolvedGovernance(record, label) {
    if (!record || typeof record !== 'object') throw new Error(`Missing record: ${label}`);
    if (record.sourceAuthentication !== 'UNRESOLVED') throw new Error(`${label}: sourceAuthentication must remain UNRESOLVED`);
    if (record.rights !== 'UNRESOLVED') throw new Error(`${label}: rights must remain UNRESOLVED`);
}

export function validateLocalWitnessHashes(entries, localRoot = ROOT, readText = null) {
    if (!Array.isArray(entries) || entries.length === 0) throw new Error('Missing local witness references');
    const seenPaths = new Set();
    for (const entry of entries) {
        const target = assertSafeRelativePath(entry.path, localRoot);
        if (seenPaths.has(entry.path)) throw new Error(`Duplicate local path: ${entry.path}`);
        seenPaths.add(entry.path);
        let content;
        if (readText) {
            content = readText(entry.path);
        } else {
            const stat = lstatSync(target);
            if (!stat.isFile() || stat.isSymbolicLink()) throw new Error(`Unsafe file type: ${entry.path}`);
            content = readFileSync(target, 'utf8');
        }
        const normalized = lf(content);
        if (normalized.split('\n').length !== entry.lines) throw new Error(`Line count mismatch: ${entry.path}`);
        if (sha256Lf(normalized) !== entry.lfSha256) throw new Error(`LF SHA-256 mismatch: ${entry.path}`);
    }
    return entries.length;
}

export function validateToyoBunkoRecord(record) {
    assertUnresolvedGovernance(record, 'toyoBunkoQuanji');
    if (record.id !== 'toyo-bunko-ziwei-doushu-quanji' || record.title !== '新刊希夷陳先生紫微斗數全集') {
        throw new Error('Toyo Bunko record identity mismatch');
    }
    if (record.scholarlyLead?.pinnedByPr712Sha256 !== '17d0089c3328253230cb2f110ac40527abe41fbb97183483215a5e633e5b2e2e') {
        throw new Error('PR #712 PDF SHA-256 pin mismatch');
    }
    if (record.luoHongxianPrefaceStatus !== 'ABSENT_IN_CHEN_2021_TABLE_ROWS_3_4') {
        throw new Error(`Toyo Bunko luoHongxianPrefaceStatus must be ABSENT_IN_CHEN_2021_TABLE_ROWS_3_4 (got ${record.luoHongxianPrefaceStatus})`);
    }
    const obs = record.catalogRecordObserved;
    if (!obs || obs.itemId !== '106001887' || obs.callNumber !== 'VII-3-157' || !String(obs.editionType).includes('鈔本') || obs.hasImage !== false) {
        throw new Error('Toyo Bunko catalogRecordObserved must keep resolved VII-3-157 鈔本 manuscript metadata with hasImage: false');
    }
    const requiredUnverified = [
        'chen2021Row3VsVii3157IdentityLink',
        'physicalDimensionsAndColumns',
        'tagawa1970MicrofilmReelId',
        'internalFolioTextOfVii3157',
    ];
    if (!Array.isArray(record.unverifiedFields) || !requiredUnverified.every((field) => record.unverifiedFields.includes(field))) {
        throw new Error('Toyo Bunko record must keep unverified catalog fields explicit');
    }
    if (!Array.isArray(record.catalogSearchCoverage) || record.catalogSearchCoverage.length < 5) {
        throw new Error('Toyo Bunko record missing catalog search coverage');
    }
    return true;
}

export function validateTransmissionDependencies(chain) {
    if (!Array.isArray(chain) || chain.length < 4) throw new Error('Expected full Jielan transmission chain');
    const byId = new Map();
    for (const node of chain) {
        assertUnresolvedGovernance(node, `transmissionChain[${node?.id}]`);
        if (typeof node.id !== 'string' || !node.id || byId.has(node.id)) throw new Error(`Duplicate or invalid chain id: ${node?.id}`);
        if (!Number.isInteger(node.tier) || node.tier < 0) throw new Error(`Invalid tier on ${node.id}`);
        if (node.independentCorroboration !== false) throw new Error(`${node.id}: dependent/unverified witness cannot claim independentCorroboration`);
        if (!Array.isArray(node.dependsOn)) throw new Error(`${node.id}: dependsOn must be an array`);
        for (const upstreamId of node.dependsOn) {
            const upstream = byId.get(upstreamId);
            if (!upstream) throw new Error(`${node.id}: upstream ${upstreamId} missing or out of order`);
            if (upstream.tier >= node.tier) throw new Error(`${node.id}: tier must strictly exceed upstream ${upstreamId}`);
        }
        byId.set(node.id, node);
    }
    const shixingji = byId.get('jielan-shixingji-online');
    const qiankun = byId.get('jielan-qiankunyoushu-online');
    if (!shixingji?.dependsOn.includes('jielan-xinyitang-2016') || !Array.isArray(shixingji.supplementedSectionsNotOriginal) || shixingji.supplementedSectionsNotOriginal.length < 1) {
        throw new Error('shixingji.club node must record dependency on 心一堂 2016 and supplemented sections');
    }
    if (!qiankun?.dependsOn.includes('jielan-shixingji-online') || !qiankun?.dependsOn.includes('jielan-xinyitang-2016')) {
        throw new Error('qiankunyoushu.com node must record dependencies on shixingji.club and 心一堂 2016');
    }
    return byId.size;
}

export function validateJielanRecord(jielan) {
    if (!jielan || typeof jielan !== 'object') throw new Error('Missing jielan record');
    assertUnresolvedGovernance(jielan.wanli9Claim, 'jielan.wanli9Claim');
    assertUnresolvedGovernance(jielan.xinyitang2016, 'jielan.xinyitang2016');
    if (jielan.xinyitang2016.isbn13 !== '9789888317127' || jielan.xinyitang2016.pages !== 462 || jielan.xinyitang2016.volumes !== 2) {
        throw new Error('心一堂 2016 edition metadata mismatch');
    }
    if (!Array.isArray(jielan.xinyitang2016.externalCollationSourcesUsed) || jielan.xinyitang2016.externalCollationSourcesUsed.length < 3) {
        throw new Error('心一堂 2016 external collation sources must stay explicit');
    }
    const nodes = validateTransmissionDependencies(jielan.transmissionChain);
    return { nodes, isbn13: jielan.xinyitang2016.isbn13 };
}

export function validateSourcesPacket(packet, localRoot = ROOT, readText = null) {
    if (!packet || packet.schema !== EXPECTED_SCHEMA || packet.eligibility !== EXPECTED_ELIGIBILITY) {
        throw new Error('Packet schema or eligibility invalid');
    }
    assertUnresolvedGovernance(packet, 'packet');
    const preservedCount = validateLocalWitnessHashes(packet.preservesHistoricalVersions, localRoot, readText);
    const witnessCount = validateLocalWitnessHashes(packet.localWitnessReferences, localRoot, readText);
    validateToyoBunkoRecord(packet.toyoBunkoQuanji);
    const jielanSummary = validateJielanRecord(packet.jielan);
    if (!packet.structuralComparison?.W1 || !packet.structuralComparison?.J2 || !packet.structuralComparison?.J3) {
        throw new Error('Missing W1/J2/J3 structural comparison entries');
    }
    if (!Array.isArray(packet.errata) || !['REC-TB-01', 'REC-TB-02', 'REC-TB-03'].every((id) => packet.errata.some((e) => e.erratumId === id))) {
        throw new Error('Missing required REC-TB-01..03 errata reconciliation entries');
    }
    if (!String(packet.structuralComparison?.ToyoBunkoQuanji?.luoPreface ?? '').startsWith('ABSENT_IN_CHEN_2021_TABLE_ROWS_3_4')) {
        throw new Error('structuralComparison.ToyoBunkoQuanji.luoPreface must keep ABSENT_IN_CHEN_2021_TABLE_ROWS_3_4');
    }
    if (packet.structuralComparison.J2.independentOfQingFamily !== false || packet.structuralComparison.J3.independentOfQingFamily !== false) {
        throw new Error('J2 and J3 must remain marked non-independent of Qing Quanshu family');
    }
    return {
        schema: packet.schema,
        eligibility: packet.eligibility,
        sourceAuthentication: packet.sourceAuthentication,
        rights: packet.rights,
        preservedHistoricalFiles: preservedCount,
        localWitnessFiles: witnessCount,
        jielanChainNodes: jielanSummary.nodes
    };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    try {
        if (process.argv.length > 3) throw new Error('Usage: node scripts/research/validate-toyo-bunko-jielan-v2.mjs [sources.json]');
        const packetPath = process.argv[2] ? resolve(process.argv[2]) : join(ROOT, PACKET_PATH);
        const packet = JSON.parse(readFileSync(packetPath, 'utf8'));
        console.log(JSON.stringify(validateSourcesPacket(packet, ROOT), null, 2));
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}
