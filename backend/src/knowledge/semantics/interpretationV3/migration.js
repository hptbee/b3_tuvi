// Offline migration only. Nothing imports this module from a runtime resolver or public route.
import { readFileSync, statSync, realpathSync } from 'node:fs';
import { resolve, relative, isAbsolute, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';

const PACKET = 'docs/knowledge/research/v3-domain-rulings-p1/';
export const MIGRATION_INPUTS = Object.freeze({
    rulings: `${PACKET}migration-rulings.json`, register: `${PACKET}migration-register.json`,
    nodeOrigins: `${PACKET}node-origins.json`, conventions: `${PACKET}conventions.json`,
    relations: `${PACKET}relations.json`, relationRulings: `${PACKET}relation-rulings.json`,
    ruleClasses: `${PACKET}rule-classes.json`,
    ref001: `${PACKET}ref001-decisiveness.json`,
    specs: 'docs/knowledge/research/contextual-stars-v2/SPECS.json',
    claims: 'docs/knowledge/interpretation-claims.json',
    mainStars: 'docs/knowledge/research/star-library-v2/STAR_LIBRARY.json',
    supportingStars: 'docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json',
    formations: 'docs/knowledge/combination-research.json',
});
export const MIGRATION_SCHEMA = 'b3.interpretation-v3-migration/1';
export const digest = value => createHash('sha256').update(typeof value === 'string' ? value : JSON.stringify(value)).digest('hex');
const clone = value => JSON.parse(JSON.stringify(value));
const invariant = (ok, code, detail = '') => { if (!ok) throw Error(`${code}${detail ? `: ${detail}` : ''}`); };
const count = (values, by) => values.reduce((out, value) => { const key = by(value); out[key] = (out[key] || 0) + 1; return out; }, {});
const key = row => `${row.family}:${row.unit}`;

function safeFile(root, path) {
    invariant(typeof path === 'string' && path.startsWith('docs/knowledge/') && !path.split(/[\\/]/).some(x => !x || x === '.' || x === '..'), 'UNSAFE_SOURCE_PATH', String(path));
    const file = realpathSync(resolve(root, path));
    const rel = relative(realpathSync(root), file);
    invariant(rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel), 'UNSAFE_SOURCE_PATH', path);
    invariant(statSync(file).isFile() && statSync(file).size <= 16 * 1024 * 1024, 'SOURCE_RESOURCE_LIMIT', path);
    return file;
}

/** Read explicitly named local inputs. File bytes are hashed; source text hashes follow the packet's LF convention. */
export function loadMigrationInputs(root) {
    const documents = {}, manifest = [];
    for (const [name, path] of Object.entries(MIGRATION_INPUTS)) {
        const text = readFileSync(safeFile(root, path), 'utf8').replace(/\r\n/g, '\n');
        documents[name] = JSON.parse(text);
        manifest.push({ name, path, hashMethod: 'UTF8_LF_SHA256', sha256: digest(text), bytes: Buffer.byteLength(text, 'utf8') });
    }
    const materials = Object.entries(documents.specs.sources).map(([source, description]) => {
        const text = readFileSync(safeFile(root, description.path), 'utf8').replace(/\r\n/g, '\n');
        return { source, path: description.path, text };
    });
    return { documents, manifest, materials };
}

function sourceIndex(d) {
    const families = [
        ['contextual', d.specs.candidates, 'id', 'specs'], ['duplicate', d.specs.duplicates, 'id', 'specs'],
        ['claim', d.claims.claims, 'claimId', 'claims'], ['star-library-v2', d.mainStars.records, 'recordId', 'mainStars'],
        ['supporting-stars-v1', d.supportingStars.records, 'recordId', 'supportingStars'],
        ['formation', d.formations.entries, 'combinationId', 'formations'],
    ];
    const index = new Map();
    for (const [family, records, identity, document] of families) {
        invariant(Array.isArray(records), 'MISSING_SOURCE_FAMILY', family);
        records.forEach((record, position) => {
            const id = record[identity];
            invariant(typeof id === 'string' && id, 'MISSING_SOURCE_IDENTITY', family);
            const idKey = `${family}:${id}`;
            invariant(!index.has(idKey), 'DUPLICATE_SOURCE_IDENTITY', idKey);
            index.set(idKey, { record, document, position });
        });
    }
    return index;
}

function sourceIntegrity(inputs) {
    const { documents: d, materials } = inputs;
    invariant(Array.isArray(materials) && materials.length <= 32 && materials.every(m => m && typeof m.source === 'string' && typeof m.path === 'string' && typeof m.text === 'string' && m.text.length <= 16 * 1024 * 1024), 'INVALID_SOURCE_MATERIALS');
    const bySource = new Map(materials.map(m => [m.source, m]));
    invariant(bySource.size === materials.length, 'DUPLICATE_SOURCE_MATERIAL');
    for (const [source, expected] of Object.entries(d.specs.sources)) {
        const material = bySource.get(source);
        invariant(material && material.path === expected.path, 'MISSING_SOURCE_MATERIAL', source);
        invariant(digest(material.text) === expected.fileLfSha256, 'SOURCE_HASH_MISMATCH', source);
    }
    let checked = 0;
    for (const unit of d.nodeOrigins.units) for (const [id, evidence] of Object.entries(unit.evidence)) {
        const material = bySource.get(evidence.source);
        invariant(material, 'MISSING_SOURCE_MATERIAL', `${unit.unit}:${id}`);
        const lines = material.text.split('\n');
        const logicalLength = lines.at(-1) === '' ? lines.length - 1 : lines.length;
        invariant(Number.isInteger(evidence.startLine) && Number.isInteger(evidence.endLine) && evidence.startLine > 0 && evidence.endLine >= evidence.startLine && evidence.endLine <= logicalLength, 'INVALID_SOURCE_LOCATOR', `${unit.unit}:${id}`);
        invariant(digest(lines.slice(evidence.startLine - 1, evidence.endLine).join('\n')) === evidence.lfSha256, 'SOURCE_HASH_MISMATCH', `${unit.unit}:${id}`);
        checked++;
    }
    return { method: 'LF_SPAN_SHA256 (no implied authentication)', checkedEvidenceRecords: checked, checkedSourceFiles: bySource.size };
}

function contextualMapping(row, source, d) {
    const domains = d.rulings.valueMaps.domain[source.statement.domain];
    invariant(domains && isDeepStrictEqual(domains, row.domains), 'UNKNOWN_OR_MISMATCHED_DOMAIN', row.unit);
    invariant(d.rulings.valueMaps.valence[source.statement.valence] === row.valence, 'VALENCE_MAPPING_MISMATCH', row.unit);
    const polarity = d.rulings.valueMaps.polarityCrossCheck[source.polarity];
    invariant(!polarity || polarity === row.valence, 'POLARITY_MAPPING_MISMATCH', row.unit);
    invariant(source.palaceRole === row.anchors.functionPalaceId && source.starId === row.anchors.host, 'ANCHOR_MAPPING_MISMATCH', row.unit);
    invariant(isDeepStrictEqual(source.pairStars || [], row.anchors.coHosts), 'COHOST_MAPPING_MISMATCH', row.unit);
    invariant(row.v3Scope === 'STAR_PLACEMENT' && row.scopeRule === (source.pairStars ? 'S2' : 'S1'), 'SCOPE_MAPPING_MISMATCH', row.unit);
    invariant(['IMMEDIATE', 'DELAYED'].includes(source.statement.timing), 'UNKNOWN_TIMING', row.unit);
    const origin = d.nodeOrigins.units.find(u => u.unit === row.unit);
    invariant(origin, 'MISSING_NODE_MAPPING', row.unit);
    return {
        scope: row.v3Scope, anchors: clone(row.anchors), valence: row.valence, domains: clone(domains),
        timing: source.statement.timing === 'DELAYED' ? 'PERIOD_BOUND' : 'IMMEDIATE',
        onsetNote: source.statement.timing === 'DELAYED' ? source.statement.meaningSummary : null,
        ...(row.kinRole ? { kinRole: row.kinRole } : {}),
        condition: clone(source.condition), exclusion: clone(source.exclusion),
        reviewedOrigins: clone(origin), historicalRestriction: row.historicalRestriction,
        disputes: clone(row.disputes), ownerDecisions: clone(row.ownerDecisions),
    };
}

/** Every row is archived; only a successful supplied V3 validator/adapter can create a unit. No publication grants are copied. */
export function buildMigration(inputs, { compileUnit } = {}) {
    const d = inputs?.documents;
    invariant(d && Object.keys(MIGRATION_INPUTS).every(name => d[name] && typeof d[name] === 'object'), 'MISSING_MIGRATION_INPUT');
    invariant(Array.isArray(inputs.manifest) && inputs.manifest.length === Object.keys(MIGRATION_INPUTS).length, 'MISSING_INPUT_MANIFEST');
    invariant(Array.isArray(d.register.rows), 'INVALID_MIGRATION_REGISTER');
    const index = sourceIndex(d);
    invariant(d.register.schema === 'b3.v3-migration-register/1' && d.register.rows.length === 348 && index.size === 348, 'REGISTER_COVERAGE_MISMATCH');
    const sourceAudit = sourceIntegrity(inputs), archives = [], units = [], rows = [], seen = new Set();
    for (const row of d.register.rows) {
        const identity = key(row), original = index.get(identity);
        invariant(original && !seen.has(identity), 'MISSING_OR_DUPLICATE_SOURCE_MAPPING', identity);
        seen.add(identity);
        const archiveId = `archive:${row.unit}`;
        const sourceDigest = digest(original.record);
        const archive = { archiveId, sourceId: row.unit, family: row.family, sourcePath: MIGRATION_INPUTS[original.document], sourcePosition: original.position,
            sourceDigest, sourceRecord: clone(original.record), registerRow: clone(row) };
        archives.push(archive);
        const mapped = row.family === 'contextual' ? contextualMapping(row, original.record, d) : null;
        let disposition = 'BLOCKED_SOURCE_OR_DOMAIN', blockers = ['NO_APPROVED_ATOMIC_UNIT_ADAPTER'], unresolvedFields = [], unit = null, validation = null;
        if (row.family === 'duplicate') { disposition = 'DUPLICATE_PROVENANCE'; blockers = []; }
        else if (compileUnit) {
            const result = compileUnit(clone(row), clone(original.record), inputs);
            invariant(result && Array.isArray(result.blockers) && result.blockers.every(x => typeof x === 'string') && Array.isArray(result.unresolvedFields) && result.unresolvedFields.every(x => typeof x === 'string'), 'INVALID_ADAPTER_RESULT', identity);
            ({ blockers, unresolvedFields } = result); validation = result.validation ?? null;
            if (result.unit) {
                invariant(result.unit.unitId === row.unit, 'OUTPUT_IDENTITY_MISMATCH', identity);
                invariant(result.unit.status?.editorialRelease?.state === 'WITHHELD', 'STATUS_PROMOTION', identity);
                invariant(validation?.valid === true && Array.isArray(validation.errors) && !validation.errors.length, 'OUTPUT_VALIDATION_FAILED', identity);
                invariant(result.unit.provenance?.migration?.sourceArchiveId === archiveId
                    && result.unit.provenance.migration.sourceDigest === sourceDigest
                    && result.unit.provenance.migration.registerId === row.unit, 'OUTPUT_PROVENANCE_MISMATCH', identity);
                invariant(!units.some(u => u.unitId === row.unit), 'DUPLICATE_EXECUTABLE_UNIT', identity);
                unit = clone(result.unit); units.push(unit);
                disposition = blockers.length ? 'BLOCKED_SOURCE_OR_DOMAIN' : unresolvedFields.length ? 'MIGRATED_UNRESOLVED' : 'MIGRATED_VALIDATED';
            }
        }
        rows.push({ sourceId: row.unit, outputId: unit?.unitId ?? null, archiveId, sourceDigest, family: row.family, scopeRule: row.scopeRule,
            disposition, blockers: clone(blockers), unresolvedFields: clone(unresolvedFields), mappingMismatch: [], informationLossRisk: [],
            mapped, validation: clone(validation) });
    }
    invariant(seen.size === index.size, 'UNACCOUNTED_SOURCE_RECORD');
    const known = new Set(d.register.rows.map(r => r.unit));
    const externalRelationEndpoints = [...new Set(d.relations.relations.flatMap(r => [r.left, r.right]).filter(id => !known.has(id)))].sort();
    return {
        schema: MIGRATION_SCHEMA, publication: 'INTERNAL_ONLY_WITHHELD', inputManifest: clone(inputs.manifest),
        // Preserve entire input documents as well as per-row records, including metadata, source maps and cell disputes.
        sourceDocuments: clone(d), archives, units,
        report: { rows, counts: { registerRows: rows.length, byFamily: count(rows, r => r.family), byDisposition: count(rows, r => r.disposition), interpretationUnits: units.length },
            // No migrated data is executable in this sprint: H-P1-4 and public activation are separate work.
            executableUnits: 0, stagedUnitRecords: units.length,
            sourceAudit, externalRelationEndpoints, relationCount: d.relations.relations.length,
            cellDisputes: clone(d.relations.cellDisputes), note: 'Legacy eligibility parity is a behavior baseline, never source verification. Archived records are not executable InterpretationUnits.' },
    };
}

/** Audit generated output against independently re-read original inputs; a digest alone is not a losslessness oracle. */
export function validateMigration(output, inputs, options = {}) {
    const errors = [];
    try {
        const expected = buildMigration(inputs, options);
        invariant(output?.schema === MIGRATION_SCHEMA, 'INVALID_MIGRATION_SCHEMA');
        invariant(isDeepStrictEqual(output, expected), 'INFORMATION_LOSS_OR_MAPPING_MISMATCH');
    } catch (e) { errors.push({ code: e.message.split(':')[0], message: e.message }); }
    return { valid: errors.length === 0, errors };
}
