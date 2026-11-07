#!/usr/bin/env node
// Re-casts every successor witness on the production engine and evaluates the successor with the real per-entry tree evaluator
// (through the frozen packets' libraries, on the effective documents: successor substituted in place, relations appended).
// Compares with the hand-written expectations: result, decisive set, the peers that must be live, and (for the Phá Quân
// successors) the result with the open-bearing arms removed. Also checks the facts recorded at search time.
//   node tools/verify-witnesses.mjs            verify and print (exit 1 on any failure)
//   node tools/verify-witnesses.mjs --write    also write witness-verification.json
//   node tools/verify-witnesses.mjs --check    additionally require the committed witness-verification.json to be identical
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { HERE, UNITS_JSON, effectiveDocs, evaluateSuccessor, cast, factProblems, observedFacts } from './lib.mjs';

const OUT = join(HERE, 'witness-verification.json');
const lf = (t) => t.replace(/\r\n/g, '\n');
const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
export function verify() {
    const text = lf(readFileSync(UNITS_JSON, 'utf8')), packet = JSON.parse(text);
    const docs = effectiveDocs(packet.units);
    const failures = [], observations = [];
    const bad = (id, code, detail) => failures.push({ id, code, ...(detail ? { detail } : {}) });
    for (const u of packet.units) {
        for (const w of u.witnesses) {
            const id = `${u.unitId}#${w.id}`;
            const c = cast(w.cast);
            if (c.certainty !== 'COMPUTED') bad(id, 'CALENDAR_NOT_COMPUTED', c.certainty);
            if (w.requiredFacts) { const p = factProblems(c.chart, w.requiredFacts); if (p.length) bad(id, 'FACTS', p); }
            if (JSON.stringify(observedFacts(c.chart, c.calendar)) !== JSON.stringify(w.observed)) bad(id, 'OBSERVED_FACTS_DRIFT');
            const r = evaluateSuccessor(docs, u, c.chart);
            if (r.result !== w.expected) bad(id, 'RESULT_MISMATCH', { expected: w.expected, actual: r.result });
            if (!same(r.decisive, w.decisive)) bad(id, 'DECISIVE_MISMATCH', { expected: w.decisive, actual: r.decisive });
            const missing = w.livePeersRequired.filter((p) => !r.livePeers.includes(p));
            if (missing.length) bad(id, 'REQUIRED_PEER_NOT_LIVE', missing);
            if (w.expectedWithoutArms && r.withoutArms !== w.expectedWithoutArms) bad(id, 'WITHOUT_ARMS_MISMATCH', { expected: w.expectedWithoutArms, actual: r.withoutArms });
            // Never served: the public runtime serves only a convention-free APPLIES.
            if (r.result === 'APPLIES' || r.withoutArms === 'APPLIES') bad(id, 'SERVABLE_RESULT', r);
            observations.push({ id, role: w.role, expected: w.expected, actual: r.result, decisive: r.decisive, condition: r.condition, exclusion: r.exclusion,
                livePeers: r.livePeers, ...(r.withoutArms ? { withoutArms: r.withoutArms } : {}) });
        }
    }
    return { failures, doc: { schema: 'b3.v3-m3-menh-pp1-witness-verification/1', publication: 'WITHHELD', releasePermission: 'NONE',
        evidenceClass: 'ENGINE_CAST_SOURCE_COMPARISON_NOT_INDEPENDENT_GOLDEN',
        evaluatedWith: 'wave 1a lib.mjs evaluateOnChart (Phá Quân) and wave 2b tools/eval-lib.mjs evaluateAll (Thất Sát): evaluateContextualEntry per tree, contract §7.1 incl. LIVE_PEER rows, §7.2 decisive set, on the effective documents',
        unitsSha256: createHash('sha256').update(text).digest('hex'),
        counts: { cases: observations.length, failures: failures.length, byActual: Object.fromEntries([...observations.reduce((m, o) => m.set(o.actual, (m.get(o.actual) || 0) + 1), new Map())].sort()) },
        observations,
        limitation: 'Engine casts (F-01 open), not independent goldens. Expectations are hand-written from the encoding; the engine reproduced them. Not source authentication, editorial approval or release.' } };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const mode = process.argv[2] ?? '';
    if (!['', '--write', '--check'].includes(mode)) { console.error('Use no flag, --write or --check'); process.exit(2); }
    const { failures, doc } = verify(), text = JSON.stringify(doc, null, 1) + '\n';
    if (mode === '--write' && !failures.length) writeFileSync(OUT, text);
    if (mode === '--check' && (!existsSync(OUT) || lf(readFileSync(OUT, 'utf8')) !== text)) failures.push({ id: '*', code: 'WITNESS_VERIFICATION_STALE' });
    console.log(`witness verification: ${doc.counts.cases} cases, failures ${failures.length}`);
    for (const f of failures) console.log('  FAIL', JSON.stringify(f));
    process.exit(failures.length ? 1 : 0);
}
