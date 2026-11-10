// Witness search for the decision-gated Tử Tức packet (research tooling; no release authority). Same grid and engine oracle as
// ../../v3-p2-dien-trach-units-4/tools/search-witnesses.mjs. This packet is not registered (palace-registry-pins.v1.json is a shared file
// this packet may not touch), so the tool overlays, in this process only, a registration computed exactly as
// backend/scripts/registerPalaceUnits.mjs would (reviewedDigest of the in-memory packet), and serves the in-memory packet bytes. Nothing is
// written outside this directory. Results are what the repository computes today: no MDC-P2SETS/1 decision is active, so the unit's
// positive result is withheld (UNRESOLVED, P2_DECISION_PENDING); each role also records the encoded-tree result.
//   node docs/knowledge/research/v3-p2-tu-tuc-units-d2/tools/search-witnesses.mjs [--write]
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
const DIR = fileURLToPath(new URL('../', import.meta.url));
const REL = 'docs/knowledge/research/v3-p2-tu-tuc-units-d2/tu-tuc-units.json';
const norm = p => String(p instanceof URL ? fileURLToPath(p) : p).replaceAll(String.fromCharCode(92), '/');
const { build } = await import(pathToFileURL(resolve(DIR, 'build-units.mjs')).href);
const { reviewedDigest } = await import(pathToFileURL(resolve(ROOT, 'backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js')).href);
const ENCODED = process.argv[2] === '--encoded';
const packet = build();
// --encoded: the same packet with the decision gate removed (READY, no blockers), to verify the encoded-tree result of each witness.
if (ENCODED) for (const u of packet.units) { u.encodeStatus = 'READY'; u.blockers = []; }
const packetText = JSON.stringify(packet, null, 2) + '\n';
const pinsPath = resolve(ROOT, 'backend/src/knowledge/semantics/interpretationV3/palace-registry-pins.v1.json');
const realRead = fs.readFileSync;
const pins = JSON.parse(realRead(pinsPath, 'utf8'));
const json = p => JSON.parse(realRead(resolve(ROOT, p), 'utf8'));
pins.files[REL] = createHash('sha256').update(packetText).digest('hex');
pins.families = pins.families.filter(f => f.packetRef !== REL);
pins.families.push({ id: 'tutucd2-overlay', palace: 'tu_tuc', packetRef: REL, stars: [...new Set(packet.units.map(u => u.starId))].sort(),
    packet: reviewedDigest(packet), source: reviewedDigest(json(pins.specsRef).sources.J2), p1Conventions: reviewedDigest(json(pins.p1Ref)), p2Conventions: reviewedDigest(json(pins.p2Ref)),
    units: Object.fromEntries(packet.units.map(u => [u.unitId, reviewedDigest(u)])) });
const pinsText = JSON.stringify(pins), pinsKey = norm(pinsPath), packetKey = norm(resolve(ROOT, REL));
fs.readFileSync = function (p, ...rest) {
    const k = typeof p === 'string' || p instanceof URL ? norm(p) : null;
    const enc = typeof rest[0] === 'string' ? rest[0] : rest[0]?.encoding;
    const serve = t => (enc ? t : Buffer.from(t, 'utf8'));
    if (k === pinsKey) return serve(pinsText);
    if (k === packetKey) return serve(packetText);
    return realRead.call(this, p, ...rest);
};
syncBuiltinESMExports();
const B = p => pathToFileURL(resolve(ROOT, 'backend/src', p)).href;
const { loadP2Palaces } = await import(B('knowledge/semantics/interpretationV3/p2Palaces.js'));
const { evaluateP2CrossWaveCells } = await import(B('knowledge/semantics/interpretationV3/crossWave.js'));
const { castLocalChart, LOCAL_PROFILE } = await import(B('knowledge/semantics/interpretationV3/natalCast.js'));
const { prepareV3Chart } = await import(B('knowledge/semantics/interpretationV3/applicability.js'));
const { hourBranchIndex } = await import(B('engine/hourBranch.js'));
const { MAIN } = await import(pathToFileURL(resolve(ROOT, 'docs/knowledge/research/v3-p2-palace-units-lib/lib.mjs')).href);
const { UNITS, PALACE, ROLE_WHY } = await import(pathToFileURL(resolve(DIR, 'units.src.mjs')).href);
const factsOf = (c, palace) => { const host = c.palaces.find(p => p.functionId === palace), opp = c.palaces.find(p => p.branchId === (host.branchId + 5) % 12 + 1);
    return { branchId: host.branchId, stars: host.stars.map(s => s.starId), oppositeBranchId: opp.branchId, oppositeStars: opp.stars.map(s => s.starId) }; };
const loaded = loadP2Palaces(ROOT), ids = UNITS.map(u => u.id);
if (!loaded.inventory.some(i => ids.includes(i.unitId))) throw Error('OVERLAY_NOT_REGISTERED');
const ev = input => {
    const cast = castLocalChart(input), prepared = prepareV3Chart(cast.normalizedChart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(input.hour) });
    if (!prepared.valid) return { cast, results: null };
    const out = evaluateP2CrossWaveCells([loaded.registry], prepared.handle, [{ starId: 'thien_tuong', palaceId: PALACE }], { calendarCertainty: cast.calendar.certainty });
    const results = {};
    if (out.valid && out.state === 'evaluated') for (const c of out.cells) for (const x of c.units) if (ids.includes(x.unitId)) results[x.unitId] = x.applicability;
    return { cast, results };
};
if (ENCODED) {
    const cases = JSON.parse(fs.readFileSync(0, 'utf8'));
    process.stdout.write(JSON.stringify(cases.map(c => ({ id: c.id, actual: ev(c.input).results[c.unitId]?.result ?? null }))));
    process.exit(0);
}
const want = new Map(), found = new Map();
for (const u of UNITS) for (const [role, [pred, expected, encoded]] of Object.entries(u.roles)) want.set(`${u.id}#${role}`, { u, role, pred: f => pred(f, f.stars.filter(s => MAIN.includes(s))), expected, encoded });
outer: for (let year = 1960; year <= 2010; year++) for (let month = 1; month <= 12; month++) for (let day = 1; day <= 28; day += 3) for (let hour = 0; hour < 24; hour += 2) for (const gender of [1, -1]) {
    if (found.size >= want.size) break outer;
    const input = { year, month, day, hour, gender }; let f;
    try { f = factsOf(castLocalChart(input).normalizedChart, PALACE); } catch (e) { if (e.message !== 'INVALID_CALENDAR_INPUT') throw e; continue; }
    const hits = [...want].filter(([k, w]) => !found.has(k) && w.pred(f)); if (!hits.length) continue;
    const r = ev(input); if (!r.results || r.cast.calendar.certainty !== 'COMPUTED') continue;
    for (const [k, w] of hits) { const a = r.results[w.u.id];
        found.set(k, { id: k, unitId: w.u.id, role: w.role, input, facts: f, expected: w.encoded, registeredToday: w.expected, encoded: w.encoded, actual: a ? a.result : null, conventions: a ? a.conventions : null,
            why: `${ROLE_WHY(w.u, w.role)} Encoded tree: ${w.encoded}; repository today (decisions not active): ${w.expected}.` }); }
}
const cases = [...want.keys()].map(k => found.get(k) ?? { id: k, status: 'NOT_FOUND' });
let bad = 0;
for (const c of cases) { console.log(c.id, c.status ?? '', JSON.stringify(c.input ?? null), c.actual, JSON.stringify(c.facts?.stars), JSON.stringify(c.facts?.oppositeStars));
    if (c.status || c.registeredToday !== c.actual) { bad++; console.error('MISMATCH', c.id, c.status ?? c.actual, 'registeredToday', c.registeredToday); } }
const enc = JSON.parse(execFileSync(process.execPath, [fileURLToPath(import.meta.url), '--encoded'], { input: JSON.stringify(cases), encoding: 'utf8', maxBuffer: 1 << 26 }));
for (const c of cases) { const e = enc.find(x => x.id === c.id); console.log('encoded', c.id, e?.actual);
    if (e?.actual !== c.encoded) { bad++; console.error('ENCODED_MISMATCH', c.id, e?.actual, 'expected', c.encoded); } }
if (bad) process.exit(1);
if (process.argv[2] === '--write') fs.writeFileSync(resolve(DIR, 'witness-inputs.json'), JSON.stringify({ schema: 'b3.p2-engine-cast-witnesses/1', evidenceClass: 'ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
    state: 'expected = intrinsic (decided-semantics) result of the encoded tree, verified with a READY overlay; registeredToday = what the registered path computes today with no MDC-P2SETS/1 key active (UNRESOLVED, P2_DECISION_PENDING, for every role by design)',
    cases: cases.map(c => ({ id: c.id, unitId: c.unitId, role: c.role, input: c.input, facts: c.facts, expected: c.expected, registeredToday: c.registeredToday, why: c.why })) }, null, 2) + '\n');
