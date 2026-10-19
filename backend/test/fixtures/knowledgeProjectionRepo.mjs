// Synthetic research-repository fixture for projection tests. Not research data.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const sha = (text) => crypto.createHash('sha256').update(text).digest('hex');

export function fixtureRecord(recordId, overrides = {}) {
    return {
        recordId,
        claimType: 'interpretation',
        subject: { starId: 'tu_vi', palaceId: 'menh' },
        schoolId: null,
        schoolScope: 'Fixture source only',
        researchStorage: 'accepted_for_bounded_research_with_uncertainty',
        status: {
            collection: 'COLLECTED', contextMapping: 'CONTEXT_MAPPED', comparison: 'not_performed', research: 'CONTEXT_MAPPED',
            sourceReview: 'not_executed', runtimeApproval: 'not_requested', publicRelease: 'withheld_closed'
        },
        verificationStatus: {
            implementationStatus: 'not_executable', formulaStatus: 'undocumented', bibliographicStatus: 'secondary', interpretationStatus: 'unreviewed'
        },
        sourceReferences: [{
            sourceId: 'src-a', editionId: 'ed-a', section: 'S1', page: null, language: 'zh-Hant',
            location: { path: 'docs/knowledge/passages/span.txt', startLine: 1, endLine: 2, sha256: 'f'.repeat(64), hashMethod: 'fixture' },
            originalQuotation: null
        }],
        sourceFamilyDependencies: ['fixture family'],
        dossierRef: 'docs/knowledge/research/batch-1/DOSSIER.md#x',
        meaningVi: 'PROSE-MUST-NOT-LEAK meaning',
        conditions: ['PROSE-MUST-NOT-LEAK condition'],
        modifiers: ['m1', 'm2'],
        exceptions: [],
        exclusions: ['e1'],
        uncertainties: ['u1'],
        positiveBranches: ['PROSE-MUST-NOT-LEAK branch'],
        contradicts: [],
        comparisonIds: ['C2', 'C1'],
        ...overrides
    };
}

export function buildIndex(files) {
    const records = [];
    for (const [file, doc] of Object.entries(files)) {
        for (const r of doc.records) records.push({ recordId: r.recordId, file, subject: r.subject, researchStatus: r.status?.research });
    }
    const cellMap = new Map();
    for (const r of records) {
        if (!r.subject?.starId || !r.subject?.palaceId) continue;
        const id = `${r.subject.palaceId}:${r.subject.starId}`;
        if (!cellMap.has(id)) cellMap.set(id, { cellId: id, recordIds: [], researchStatesObserved: [] });
        cellMap.get(id).recordIds.push(r.recordId);
    }
    return {
        purpose: 'fixture',
        recordFiles: Object.keys(files),
        metrics: { indexedCells: 168, persistedRecords: records.length, contextualCells: cellMap.size },
        records,
        cells: [...cellMap.values()]
    };
}

/**
 * Writes a minimal repository. `files` maps record-file path → { batchId, records }.
 * Every record file, sources.json and the claims registry are frozen in the manifest unless listed in `unfrozen`.
 */
export function makeRepo({ files, claims = [], index, unfrozen = [], sources, metricFloors } = {}) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'tuvi-projection-'));
    const write = (rel, text) => {
        const abs = path.join(root, ...rel.split('/'));
        fs.mkdirSync(path.dirname(abs), { recursive: true });
        fs.writeFileSync(abs, text);
        return text;
    };
    const manifest = {};
    const freeze = (rel, text) => { if (!unfrozen.includes(rel)) manifest[rel] = sha(text); };
    freeze('docs/knowledge/sources.json', write('docs/knowledge/sources.json', JSON.stringify(sources || {
        sources: [{ sourceId: 'src-a' }, { sourceId: 'src-b' }],
        editions: [{ editionId: 'ed-a', sourceId: 'src-a' }, { editionId: 'ed-b', sourceId: 'src-b' }]
    })));
    const claimsText = write('docs/knowledge/interpretation-claims.json', JSON.stringify({ version: 3, claims }));
    freeze('docs/knowledge/interpretation-claims.json', claimsText);
    write('scripts/research/research-ci.config.json', JSON.stringify({
        researchRoot: 'docs/knowledge/research',
        sourceRegistry: 'docs/knowledge/sources.json',
        mutablePaths: ['docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json'],
        frozenManifest: 'scripts/research/frozen-research-manifest.json',
        claimPins: { registry: { file: 'docs/knowledge/interpretation-claims.json', sha256LF: sha(claimsText) } },
        ...(metricFloors ? { metricFloors } : {})
    }));
    write('docs/knowledge/passages/span.txt', 'line 1\nline 2\n');
    write('docs/knowledge/research/batch-1/DOSSIER.md', '# fixture\n');
    for (const [file, doc] of Object.entries(files)) freeze(file, write(file, JSON.stringify(doc, null, 1)));
    write('docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json', JSON.stringify(index || buildIndex(files), null, 1));
    write('scripts/research/frozen-research-manifest.json', JSON.stringify({ files: manifest }));
    return {
        root,
        write,
        repin() {
            const cfgPath = path.join(root, 'scripts/research/research-ci.config.json');
            const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
            cfg.claimPins.registry.sha256LF = sha(fs.readFileSync(path.join(root, 'docs/knowledge/interpretation-claims.json')));
            fs.writeFileSync(cfgPath, JSON.stringify(cfg));
        },
        refreeze(rel) {
            const m = JSON.parse(fs.readFileSync(path.join(root, 'scripts/research/frozen-research-manifest.json'), 'utf8'));
            m.files[rel] = sha(fs.readFileSync(path.join(root, ...rel.split('/'))));
            write('scripts/research/frozen-research-manifest.json', JSON.stringify(m));
        },
        cleanup() {
            fs.rmSync(root, { recursive: true, force: true });
        }
    };
}
