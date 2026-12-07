// Read-only accounting for the Supporting-Star 150 handoff.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PALACE_FUNCTION_ORDER } from '../../backend/src/engine/palaceCatalog.js';
import { canonicalJson } from '../../backend/src/knowledge/stars/starContent.js';
import { SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS, SUPPORTING_LEVELC_UNIT_IDS, unitIdOf } from '../../backend/src/knowledge/v3Release/v3Content.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const prep = 'docs/engineering/release-preparation';
const campaign = `${prep}/supporting-150-expansion-anti3`;
const canonical = 'backend/src/knowledge/v3Release/v3-release.v1.json';
const batchNames = ['khong-kiep-j2-cohost', 'j2-j3-palace-clauses', 'naj-w1-classical', 'j1-fawei-w1-fixed'];
const sha = value => createHash('sha256').update(value).digest('hex');
const union = values => new Set(values);
const sorted = values => [...values].sort();

function hasUnresolvedOperand(predicate) {
    return predicate?.op === 'unresolved' || predicate?.items?.some(hasUnresolvedOperand) === true;
}

function sourceLocator(provenance, queueLocator) {
    const startLine = provenance?.lineSpan?.startLine ?? provenance?.line ?? provenance?.clauseLine ?? queueLocator?.line ?? null;
    return {
        sourceId: provenance?.sourceId ?? queueLocator?.sourceId ?? null,
        file: provenance?.filePath ?? provenance?.path ?? queueLocator?.path ?? null,
        startLine,
        endLine: provenance?.lineSpan?.endLine ?? provenance?.endLine ?? queueLocator?.endLine ?? startLine,
    };
}

export function auditSupporting150Inventory({ read = file => readFileSync(path.join(root, file), 'utf8') } = {}) {
    const errors = [];
    const check = (ok, code, identity) => { if (!ok) errors.push({ code, identity }); };
    const text = file => read(file).replaceAll('\r\n', '\n');
    const json = file => JSON.parse(text(file));
    const openPinned = file => {
        const { packageSha256, ...content } = json(file);
        check(sha(canonicalJson(content)) === packageSha256, 'PACKAGE_DIGEST_MISMATCH', file);
        return content;
    };
    const checkUnique = (rows, key, code) => {
        const seen = new Set();
        for (const row of rows) {
            const id = key(row);
            check(!seen.has(id), code, id);
            seen.add(id);
        }
        return seen;
    };
    const equalSet = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
    const stars = checkUnique(json('backend/src/knowledge/stars/supporting-star-release.v1.json').stars,
        star => star.starId, 'DUPLICATE_STAR');
    const matrix = union([...stars].flatMap(star => PALACE_FUNCTION_ORDER.map(palace => `${star}:${palace}`)));
    const release = json(canonical).candidates;
    checkUnique(release, row => row.candidateId, 'DUPLICATE_REGISTRY_TOKEN');
    const registry = new Map();
    for (const row of release) {
        const id = unitIdOf(row.candidateId);
        const [, star, palace] = id.split(':');
        const cell = `${star}:${palace}`;
        if (!id.startsWith('P2:') || !matrix.has(cell)) continue;
        if (row.publication === 'released') {
            check(row.publicContent?.starId === star && row.publicContent?.palace === palace, 'REGISTRY_CONTENT_IDENTITY_MISMATCH', id);
        }
        registry.set(id, { cell, publication: row.publication });
    }
    const released = union([...registry.values()].filter(row => row.publication === 'released').map(row => row.cell));
    const wave8 = openPinned(`${prep}/supporting-wave8-handoff/anti1-wave8-supporting-handoff.v1.json`);
    const wave9 = openPinned(`${prep}/supporting-wave9-supctx-evidence/wave9-supctx-evidence.v1.json`);
    for (const [suffix, publication] of [['1', 'withheld'], ['2', 'released']]) {
        const id = `P2:loc_ton:dien_trach:${suffix}`;
        check(registry.get(id)?.publication === publication, 'LOC_TON_ALTERNATIVE_STATUS_MISMATCH', id);
    }
    const excludedId = wave9.corpusVerification.v3ReleaseSummary.excludedMutuallyExclusiveAlternativeUnitId;
    check(excludedId === 'P2:loc_ton:dien_trach:3' && !registry.has(excludedId), 'EXCLUDED_SUCCESSOR_IN_REGISTRY', excludedId);
    const frozen = [];
    for (const input of [...wave8.inputs.batchManifests, wave8.inputs.batchO]) {
        const source = text(input.path);
        check(sha(source) === input.lfSha256, 'BATCH_DIGEST_MISMATCH', input.path);
        const doc = JSON.parse(source);
        frozen.push(...(doc.candidates ?? doc.group1AuthoredToanThuQaQ1bCandidates));
    }
    const frozenIds = checkUnique(frozen, row => row.unitId, 'DUPLICATE_WAVE8_CANDIDATE');
    const rawUnits = new Map(frozen.map(row => [row.unitId, row]));
    check(equalSet(frozenIds, checkUnique(wave8.units, row => row.unitId, 'DUPLICATE_HANDOFF_UNIT')), 'WAVE8_INVENTORY_MISMATCH', 'Wave 8');
    const prepared = new Map();
    for (const unit of wave8.units) {
        const [, star, palace] = unit.unitId.split(':');
        check(unit.cell === `${star}:${palace}` && matrix.has(unit.cell), 'WAVE8_CELL_IDENTITY_MISMATCH', unit.unitId);
        const raw = rawUnits.get(unit.unitId);
        check(raw?.starId === star && raw?.palace === palace, 'WAVE8_RAW_IDENTITY_MISMATCH', unit.unitId);
        check(raw && sha(canonicalJson(raw.editorial)) === unit.editorialDigestSha256, 'WAVE8_EDITORIAL_DIGEST_MISMATCH', unit.unitId);
        check(raw && sha(canonicalJson(raw.conditionsAndExceptions?.p2Unit ?? raw.p2Unit)) === unit.p2UnitDigestSha256, 'WAVE8_PREDICATE_DIGEST_MISMATCH', unit.unitId);
        const digestPayload = unit.sourceLayer === 'BATCH_O_Q1B_SPEC' ? raw : {
            unitId: unit.unitId, starId: star, palace, sourceProvenance: unit.sourceProvenance,
            editorialDigestSha256: unit.editorialDigestSha256, p2UnitDigestSha256: unit.p2UnitDigestSha256,
        };
        check(raw && sha(canonicalJson(digestPayload)) === unit.candidateDigestSha256, 'WAVE8_CANDIDATE_DIGEST_MISMATCH', unit.unitId);
        check(unit.publication === 'WITHHELD' && !unit.registeredInV3Release && !unit.interpretationAllowed,
            'WAVE8_HANDOFF_NOT_INERT', unit.unitId);
        if (unit.unitId !== excludedId && !released.has(unit.cell)) {
            const rows = prepared.get(unit.cell) ?? [];
            rows.push(unit);
            prepared.set(unit.cell, rows);
        }
    }
    const qBatches = batchNames.map((name, i) => {
        const file = `${campaign}/batches/batch-q${i + 1}-${name}/batch.v1.json`;
        return { ...openPinned(file), packageSha256: json(file).packageSha256 };
    });
    const qRows = qBatches.flatMap(batch => batch.candidates);
    checkUnique([...wave8.units, ...qRows], row => row.unitId, 'DUPLICATE_PIPELINE_UNIT');
    const qCells = checkUnique(qRows, row => row.cell, 'DUPLICATE_Q_CELL');
    for (const row of qRows) {
        check(row.cell === `${row.starId}:${row.palace}` && row.unitId.startsWith(`P2:${row.cell}:`) && matrix.has(row.cell),
            'Q_IDENTITY_MISMATCH', row.unitId);
        check(row.publication === 'WITHHELD' && !row.registeredInV3Release && !row.interpretationAllowed,
            'Q_NOT_INERT', row.unitId);
        check(!prepared.has(row.cell), 'Q_NOT_NET_NEW', row.unitId);
    }
    const partition = openPinned(`${campaign}/ownership-and-948-cell-partition.v1.json`);
    check(equalSet(matrix, checkUnique(partition.cells, row => row.cell, 'DUPLICATE_PARTITION_CELL')), 'PARTITION_MATRIX_MISMATCH', 'partition');
    const wave8AllCells = union(wave8.units.filter(u => u.unitId !== excludedId).map(u => u.cell));
    const partitionBaselineReleased = union(partition.cells.filter(r => r.owner === 'anti1' && r.pipelineStage === 'RELEASED').map(r => r.cell));
    for (const row of qRows) {
        check(!partitionBaselineReleased.has(row.cell) && !wave8AllCells.has(row.cell), 'Q_NOT_NET_NEW', row.unitId);
    }
    check([...partitionBaselineReleased].every(c => released.has(c)), 'RELEASED_CELL_REGRESSION', 'partition');
    const explicitS004Cells = union(SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS.map(id => id.split(':').slice(1, 3).join(':')));
    const levelCCells = union(SUPPORTING_LEVELC_UNIT_IDS.map(id => id.split(':').slice(1, 3).join(':')));
    check([...released].every(c => partitionBaselineReleased.has(c) || wave8AllCells.has(c) || qCells.has(c) || explicitS004Cells.has(c) || levelCCells.has(c)), 'UNEXPECTED_RELEASED_CELL', 'partition');
    const baselinePreparedCells = union([...wave8AllCells].filter(c => !partitionBaselineReleased.has(c)));
    for (const row of partition.cells) {
        check(row.cell === `${row.starId}:${row.palaceId}`, 'PARTITION_CELL_IDENTITY_MISMATCH', row.cell);
        const expected = partitionBaselineReleased.has(row.cell) ? ['anti1', 'RELEASED']
            : baselinePreparedCells.has(row.cell) ? ['anti2', 'PREPARED'] : qCells.has(row.cell) ? ['anti3', 'PLANNED_AUTHORING_INERT'] : null;
        if (expected) check(row.owner === expected[0] && row.pipelineStage === expected[1], 'PIPELINE_PARTITION_MISMATCH', row.cell);
        else check(!['RELEASED', 'PREPARED', 'PLANNED_AUTHORING_INERT'].includes(row.pipelineStage), 'UNSUPPORTED_PIPELINE_CELL', row.cell);
    }

    const queue = json(`${prep}/supporting-wave7-release-queue/wave7-release-queue.generated.json`);
    const remediation = openPinned(`${campaign}/remaining-110-canonical-witnesses-and-remediation.v1.json`);
    const remedialPatches = new Map(remediation.j2_655ConflictRemediation.patches.map(patch => [patch.unitId, patch]));
    const queueByUnit = new Map(queue.preparedCandidates.map(row => [row.unitId, row]));
    const taken = new Set(released);
    const stageCells = ['WAVE_7_2_SUPBR_CLEAN_J2', 'WAVE_7_5_NON_J2_LOCATOR_GATED', 'WAVE_7_3_SUPSET_CLEAN_J2', 'WAVE_7_4_SUPGRP_CLEAN_J1_J2']
        .map(bucket => queue.preparedCandidates.filter(row => row.phaseABucket === bucket && prepared.has(row.cellKey)).map(row => row.cellKey));
    const temporal = [...prepared].filter(([, units]) => units.some(row => row.tier === 'TIER_3_TEMPORAL_D7_GATED')).map(([cell]) => cell);
    stageCells.push([...prepared.keys()].filter(cell => !stageCells.flat().includes(cell) && !temporal.includes(cell)), temporal);
    stageCells.push(...qBatches.map(batch => batch.candidates.map(row => row.cell)));
    const optimizer = openPinned(`${campaign}/owner-decision-efficiency-150.v1.json`);
    check(optimizer.stages.length === stageCells.length, 'OPTIMIZER_STAGE_COUNT_MISMATCH', 'optimizer');
    for (const [i, batch] of qBatches.entries()) {
        check(optimizer.stages[i + 6]?.batchSha256 === batch.packageSha256, 'OPTIMIZER_BATCH_PIN_MISMATCH', batch.batchId);
    }
    const baselineStageCells = ['WAVE_7_2_SUPBR_CLEAN_J2', 'WAVE_7_5_NON_J2_LOCATOR_GATED', 'WAVE_7_3_SUPSET_CLEAN_J2', 'WAVE_7_4_SUPGRP_CLEAN_J1_J2']
        .map(bucket => queue.preparedCandidates.filter(row => row.phaseABucket === bucket && baselinePreparedCells.has(row.cellKey)).map(row => row.cellKey));
    const baselinePreparedByCell = new Map();
    for (const u of wave8.units) {
        if (u.unitId !== excludedId && baselinePreparedCells.has(u.cell)) {
            const list = baselinePreparedByCell.get(u.cell) ?? [];
            list.push(u);
            baselinePreparedByCell.set(u.cell, list);
        }
    }
    const baselineTemporal = [...baselinePreparedByCell].filter(([, units]) => units.some(row => row.tier === 'TIER_3_TEMPORAL_D7_GATED')).map(([cell]) => cell);
    baselineStageCells.push([...baselinePreparedCells].filter(cell => !baselineStageCells.flat().includes(cell) && !baselineTemporal.includes(cell)), baselineTemporal);
    baselineStageCells.push(...qBatches.map(batch => batch.candidates.map(row => row.cell)));
    const baselineTaken = new Set(partitionBaselineReleased);
    baselineStageCells.forEach((bCells, i) => {
        const bAdded = sorted(union(bCells.filter(c => !baselineTaken.has(c))));
        for (const c of bAdded) baselineTaken.add(c);
        const stage = optimizer.stages[i];
        check(stage?.netNewCellsUnlocked === bAdded.length && stage.cumulativeProjectedCells === baselineTaken.size, 'OPTIMIZER_COUNT_MISMATCH', i + 1);
    });
    const byCell = new Map([...prepared, ...qRows.map(row => [row.cell, [row]])]);
    const activeAtBaseline = new Set(optimizer.originMainBaseline.activeSupportingDecisionKeys);
    const projection = stageCells.map((cells, i) => {
        const stage = optimizer.stages[i];
        const added = sorted(union(cells.filter(cell => !taken.has(cell))));
        for (const cell of added) taken.add(cell);
        return {
            stage: i + 1, decisionBundle: stage?.decisionBundle ?? null,
            pendingPackagePath: stage?.pendingPackagePath ?? null,
            netNewCells: added.length, cumulativeCells: taken.size, cells: added,
            units: added.flatMap(cell => byCell.get(cell).map(row => ({
                unitId: row.unitId,
                cell,
                provenanceLane: row.sourceLayer ?? 'ANTI3_Q',
                registryPublication: registry.get(row.unitId)?.publication ?? null,
                recordedUnresolvedPredicate: row.hasUnresolvedLeaf ?? hasUnresolvedOperand(row.conditionsAndExceptions?.p2Unit?.predicate),
                recordedConflictFlags: row.conflictFlags ?? [],
                proposedPredicateRemediation: remedialPatches.has(row.unitId) ? {
                    additionalDecision: remedialPatches.get(row.unitId).addedRequiredDecision,
                    predicateSha256: remedialPatches.get(row.unitId).afterPredicateSha256,
                } : null,
                requiredDecisions: row.effectiveRequiredDecisions ?? row.conditionsAndExceptions?.p2Unit?.requiredDecisions ?? null,
                missingDecisionsAtRecordedBaseline: (row.effectiveRequiredDecisions ?? row.conditionsAndExceptions?.p2Unit?.requiredDecisions ?? [])
                    .filter(key => !activeAtBaseline.has(key)),
                extendedBlockers: row.extendedBlockers ?? row.conditionsAndExceptions?.extraBlockedOperands ?? null,
                recordedQueueLocatorGate: queueByUnit.get(row.unitId)?.locatorOrPlateGated ?? null,
                recordedQueueSourcePolicyEligible: queueByUnit.get(row.unitId)?.policyEligibleUnderB3ReleasePolicy3 ?? null,
                sourceLocator: sourceLocator(row.sourceLayer === 'BATCH_O_Q1B_SPEC'
                    ? rawUnits.get(row.unitId)?.sourceProvenance : row.sourceProvenance, queueByUnit.get(row.unitId)?.sourceLocator),
                sourceAuthentication: row.sourceAuthentication ?? row.releaseEligibility?.sourceAuthentication ?? null,
                rights: row.rights ?? row.releaseEligibility?.rights ?? null,
                recordedOfflineControls: row.witnessStatusesOffline ?? row.witnesses?.expectedStatuses ?? null,
            }))),
        };
    });
    return {
        ok: errors.length === 0, errors, inventoryCells: matrix.size, registryUnits: release.length,
        releasedRegistryUnits: release.filter(row => row.publication === 'released').length,
        registeredSupportingUnits: registry.size,
        registeredSupportingCells: union([...registry.values()].map(row => row.cell)).size,
        releasedSupportingUnits: [...registry.values()].filter(row => row.publication === 'released').length,
        releasedCells: released.size, anti2PreparedUnits: [...prepared.values()].flat().length,
        anti2NetNewCells: prepared.size, anti3NetNewCells: qCells.size, pipelineCells: taken.size,
        alternatives: ['1', '2', '3', '4'].map(suffix => {
            const unitId = `P2:loc_ton:dien_trach:${suffix}`;
            return {
                unitId, status: registry.get(unitId)?.publication
                    ?? (unitId === excludedId ? 'excluded' : frozenIds.has(unitId) ? 'prepared_sibling' : 'absent'),
                netNewCells: Number(!released.has('loc_ton:dien_trach') && prepared.get('loc_ton:dien_trach')?.some(row => row.unitId === unitId) === true),
            };
        }),
        projectionScope: 'Inventory ceilings only. Editorial, rights, authority, runtime, and serving require separate checks.',
        projection,
    };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
    try {
        const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
        const dirty = Boolean(execFileSync('git', ['status', '--porcelain', '--untracked-files=normal'], { cwd: root, encoding: 'utf8' }).trim());
        const report = auditSupporting150Inventory();
        console.log(JSON.stringify({ head, dirty, ...report }, null, 2));
        process.exitCode = report.ok ? 0 : 1;
    } catch (error) {
        console.error(JSON.stringify({ ok: false, errors: [{ code: 'INVENTORY_READ_FAILED', detail: error.message }] }));
        process.exitCode = 1;
    }
}
