// Re-casts every r2 witness on the production engine and runs the REAL cross-wave evaluator (evaluateP2CrossWaveCells) over the
// complete registry (Ref001 + legacy corpus + the Quan Lộc packet with the r2 successor substituted in place, plus the reviewed
// relation successor). Compares with the literal expected results.
//   node tools/verify-witnesses.mjs            verify and print (exit 1 on any failure)
//   node tools/verify-witnesses.mjs --write    also write witness-verification.json
//   node tools/verify-witnesses.mjs --check    additionally require the committed witness-verification.json to be identical
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { castLocalChart, LOCAL_PROFILE } from '../../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { prepareV3Chart } from '../../../../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import { evaluateP2CrossWaveCells } from '../../../../../backend/src/knowledge/semantics/interpretationV3/crossWave.js';
import { loadP2QuanLoc } from '../../../../../backend/src/knowledge/semantics/interpretationV3/p2QuanLoc.js';
import { hourBranchIndex } from '../../../../../backend/src/engine/hourBranch.js';
import { factsOf, literalExpected } from './search-witnesses.mjs';
import { SUCCESSORS, PALACE } from '../units.src.mjs';

const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
const OUT = fileURLToPath(new URL('../witness-verification.json', import.meta.url));
const INPUTS = fileURLToPath(new URL('../witness-inputs.json', import.meta.url));
const UNITS_JSON = fileURLToPath(new URL('../quan-loc-units-r2.json', import.meta.url));
const canon = x => JSON.stringify(x);
export const REQUIRED_ROLES = ['positive_a', 'positive_b', 'excluded_hoa_tinh', 'excluded_minor_malefic', 'unresolved_kinh_duong', 'unresolved_linh_tinh', 'unresolved_da_la',
    'unresolved_huu_bat', 'under_convention_opposite', 'former_positive_b', 'negative_host_only', 'negative_cohost_opposite', 'negative_host_absent', 'uncertain'];

export function verify(root = ROOT) {
    const loaded = loadP2QuanLoc(root, { relationSuccessors: true, unitSuccessors: true });
    const evaluate = (input, cells) => {
        const cast = castLocalChart(input), prepared = prepareV3Chart(cast.normalizedChart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(input.hour) });
        if (!prepared.valid) throw Error('CHART_PREPARATION');
        return { cast, result: evaluateP2CrossWaveCells([loaded.registry], prepared.handle, cells, { calendarCertainty: cast.calendar.certainty }) };
    };
    const inputsText = readFileSync(INPUTS, 'utf8').replaceAll('\r\n', '\n'), packet = JSON.parse(readFileSync(UNITS_JSON, 'utf8'));
    const byId = new Map(SUCCESSORS.map(u => [u.id, u])), failures = [], observations = [];
    const bad = (id, code, detail) => failures.push({ id, code, detail });
    for (const unit of packet.units) {
        const src = byId.get(unit.unitId), cell = { starId: unit.starId, palaceId: PALACE };
        const row = loaded.inventory.find(i => i.unitId === unit.unitId);
        if (!row || row.supersedes !== unit.supersedes.unitDigest) bad(unit.unitId, 'SUCCESSOR_NOT_REGISTERED');
        for (const w of unit.witnesses) {
            const id = `${unit.unitId}#${w.role}`;
            const { cast, result } = evaluate(w.cast, [cell]);
            if (w.role === 'uncertain') {
                if (cast.calendar.certainty !== 'BOUNDARY_UNCERTAIN' || result.state !== 'not_evaluable') bad(id, 'UNCERTAIN_GUARD', { certainty: cast.calendar.certainty, state: result.state });
                observations.push({ id, expected: w.expected, calendarCertainty: cast.calendar.certainty, state: result.state });
                continue;
            }
            const facts = factsOf(cast);
            if (cast.calendar.certainty !== 'COMPUTED') bad(id, 'CALENDAR_NOT_COMPUTED');
            if (canon(facts) !== canon(w.facts)) bad(id, 'FACTS_DRIFT');
            const literal = literalExpected(w.facts, src.host, src.cohost);
            if (literal !== w.expected) bad(id, 'EXPECTED_NOT_LITERAL', { literal, committed: w.expected });
            if (!result.valid || result.state !== 'evaluated') { bad(id, 'EVALUATION_STATE', { valid: result.valid, state: result.state }); continue; }
            const found = result.cells[0].units.find(u => u.unitId === unit.unitId)?.applicability;
            if (!found) { bad(id, 'UNIT_NOT_IN_CELL'); continue; }
            if (found.result !== w.expected) bad(id, 'RESULT_MISMATCH', { expected: w.expected, actual: found.result });
            // Served only as convention-free APPLIES; every other outcome must be withheld by the runtime.
            if (found.result === 'APPLIES' && found.conventions.length) bad(id, 'APPLIES_NOT_CONVENTION_FREE', found.conventions);
            if (found.result === 'APPLIES_UNDER_CONVENTION' && !found.conventions.includes('B3-ADJ-v1-016')) bad(id, 'UNDER_CONVENTION_REASON', found.conventions);
            observations.push({ id, expected: w.expected, actual: found.result, conventions: found.conventions, nonDecisiveConventions: found.nonDecisiveConventions,
                unresolved: found.unresolved.map(r => `${r.side}:${r.path}`),
                peers: found.peers.map(p => ({ unitId: p.unitId, peerEffect: p.peerEffect, live: p.live, result: p.result })),
                cellDisputes: (found.cellDisputes ?? []).map(d => d.id) });
        }
        const roles = unit.witnesses.map(w => w.role);
        for (const need of REQUIRED_ROLES) if (!roles.includes(need)) bad(unit.unitId, 'WITNESS_ROLE_MISSING', need);
    }
    return { failures, doc: { schema: 'b3.p2-quan-loc-r2-witness-verification/1', publication: 'WITHHELD', releasePermission: 'NONE',
        evidenceClass: 'ENGINE_CAST_SOURCE_COMPARISON_NOT_INDEPENDENT_GOLDEN',
        witnessInputsSha256: createHash('sha256').update(inputsText).digest('hex'),
        registryUnits: loaded.inventory.map(i => i.supersedes ? `${i.unitId} (successor of ${i.supersedes.slice(0, 12)})` : i.unitId),
        counts: { cases: observations.length, failures: failures.length }, observations,
        limitation: 'Verified against the existing execution contract on engine casts: not source authentication, an independent golden placement table, editorial approval or release.' } };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2] ?? '';
    if (!['', '--write', '--check'].includes(mode)) { console.error('Use no flag, --write or --check'); process.exit(2); }
    const { failures, doc } = verify(), text = JSON.stringify(doc, null, 2) + '\n';
    if (mode === '--write' && !failures.length) writeFileSync(OUT, text);
    if (mode === '--check' && readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') !== text) failures.push({ id: '*', code: 'WITNESS_VERIFICATION_STALE' });
    console.log(`witness verification: ${doc.counts.cases} cases, failures ${failures.length}`);
    for (const f of failures) console.log('  FAIL', JSON.stringify(f));
    process.exit(failures.length ? 1 : 0);
}
