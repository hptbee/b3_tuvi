// Synthetic chart facts and predicates, not historical interpretations or expert-verified placements.
import { listFunctionPalaces } from '../../src/engine/palaceCatalog.js';
import { DIA_CHI } from '../../src/engine/constants.js';
export const profile = { sourceId: 'src-a', editionId: 'ed-a', schoolId: null };
export function syntheticChart() {
    const boxes = Object.fromEntries(listFunctionPalaces().map((p, i) => [i + 1, {
        cungName: p.chartLabel, chiName: DIA_CHI[i + 1], majorStars: [], goodStars: [], badStars: []
    }]));
    boxes[1].majorStars.push('Tử Vi'); boxes[1].goodStars.push('Thiên Không');
    boxes[7].badStars.push('Địa Không');
    return { tuviInfo: { boxes, menh: 1, than: 1 }, input: { name: 'PRIVATE-INPUT-MUST-NOT-LEAK' } };
}
export const condition = (expression = { op: 'star_present', target: 'menh', starId: 'tu_vi' }) => ({
    schemaVersion: 'b3.internal-condition/1', conditionId: 'synthetic-slice', profile: { ...profile }, evidenceRefs: ['R-1'], expression
});
