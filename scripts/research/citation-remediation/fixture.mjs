// Synthetic engineering fixtures only. No T1/V1/H1 quotations are copied.
import fs from 'node:fs';
import path from 'node:path';
import { makeSupportingRepo } from '../../../backend/test/fixtures/wave3SupportingRepo.mjs';
import { SRC, sha } from '../../../docs/knowledge/research/source-reproducibility-v3/quotation-rights/counts.mjs';
import { INVENTORY } from './planner.mjs';

export function fixture() {
    const repo = makeSupportingRepo();
    const file = 'docs/knowledge/research/full-knowledge-audit/formation-evidence-supplement.json';
    const text = 'SYNTHETIC evidence for planner boundaries only';
    const doc = { excerpt: text, repeated: text };
    const raw = JSON.stringify(doc, null, 2);
    repo.write(file, raw); repo.refreeze(file);
    const registry = JSON.parse(fs.readFileSync(path.join(repo.root, 'docs/knowledge/sources.json')));
    registry.sources.push({ sourceId: SRC.T1.sourceId });
    repo.write('docs/knowledge/sources.json', JSON.stringify(registry)); repo.refreeze('docs/knowledge/sources.json');
    repo.write('docs/knowledge/formation-engineering-integration.json', JSON.stringify({ bindings: { supplement: { file, sha256: sha(raw) } } }));
    repo.write('docs/knowledge/research/source-reproducibility-v1/SCRATCH_ROW_INVENTORY.json', JSON.stringify({ rows: [{ rowId: 'SYNTHETIC-1', witness: 'T1', matrixRef: { file }, quoteSha256: sha(text) }] }));
    repo.write('docs/knowledge/research/source-reproducibility-v2/supporting-scratch/SUPPORTING_SCRATCH_ROWS.json', '{"rows":[]}');
    repo.write('backend/test/synthetic.test.mjs', `// A synthetic pinned-file dependency: ${sha(raw)}\n`);
    repo.write('.gitignore', '.b3/\n');
    const digest = sha(text.toLowerCase().replace(/[^a-z0-9]/g, ''));
    const row = { file, packet: 'full-knowledge-audit', loc: '$.excerpt', line: 2, range: [0, text.length], source: 'T1',
        sha256: sha(text), coreSha256: digest, nfcCodePoints: text.length, sourceLocator: { scratchLine: 1, pdfPage: 1, contiguousInSource: true, exactMatchesInSource: 1, basis: 'FIRST_EXACT_MATCH_OF_WHOLE_CORE' },
        purpose: 'COMPARISON', textKind: 'PROSE_OR_VERSE', necessity: 'SHORTEN_OR_LOCATOR_PLUS_HASH', attribution: 'STRUCTURED_FIELD',
        dependents: ['source-reproducibility-v1/SCRATCH_ROW_INVENTORY.json#SYNTHETIC-1'], alsoMatches: [], duplicates: { sameTextElsewhere: 0, inOtherFiles: 0, otherIds: [] } };
    row.id = 'QR-' + sha(`${file}|${row.loc}|0|${text.length}|T1`).slice(0, 12);
    const inventory = { sources: { T1: { sourceId: SRC.T1.sourceId, sha256: SRC.T1.sha256 } },
        vocabulary: Object.fromEntries(['purpose', 'textKind', 'necessity', 'attribution'].map(k => [k, { [row[k]]: 'Synthetic classification' }])),
        totals: { occurrences: 1, files: 1 }, byFile: { [file]: { fileSha256Lf: sha(raw), occurrences: 1 } }, occurrences: [row] };
    const save = () => repo.write(INVENTORY, JSON.stringify(inventory));
    save();
    return { ...repo, file, row, inventory, save };
}
