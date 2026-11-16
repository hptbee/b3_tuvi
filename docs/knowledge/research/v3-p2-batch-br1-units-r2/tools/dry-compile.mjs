// Compile / prepare DRY RUN for the batch-BR1 r2 packets (research tooling; it writes nothing and registers nothing). Like
// backend/scripts/registerPalaceUnits.mjs, it builds one wave-5 family entry per packet (same digests), but only IN MEMORY. It overlays
// palace-registry-pins.v1.json and the packet bytes through fs.readFileSync, then runs the production loader loadP2Palaces, which compiles
// and prepares every registered palace family, and the published loader loadPublishedP2Palaces (with the published dispute closure). Output: per packet, the loader outcome (the families on main plus this one) and, when it
// loads, each unit's preparation status.
//   node docs/knowledge/research/v3-p2-batch-br1-units-r2/tools/dry-compile.mjs [packet.json ...]   (default: every CLEAN packet)
// Each packet runs in its own child process, so the overlays never mix.
import fs, { readFileSync } from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
const DIR = 'docs/knowledge/research/v3-p2-batch-br1-units-r2/';
const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');
async function child(file) {
    const ref = DIR + file, text = readFileSync(ROOT + ref, 'utf8').replaceAll('\r\n', '\n'), packet = JSON.parse(text);
    const { reviewedDigest } = await import(pathToFileURL(ROOT + 'backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js').href);
    const pins = JSON.parse(readFileSync(ROOT + 'backend/src/knowledge/semantics/interpretationV3/palace-registry-pins.v1.json', 'utf8'));
    const base = pins.families[0];
    if (!pins.families.some(f => f.packetRef === ref)) {
        pins.files[ref] = sha(text);
        pins.families.push({ id: 'br1r2' + file.replace(/[^a-z]/g, '').slice(0, 12), palace: packet.units[0].palace, packetRef: ref, stars: [...new Set(packet.units.map(u => u.starId))].sort(),
            packet: reviewedDigest(packet), source: base.source, p1Conventions: base.p1Conventions, p2Conventions: base.p2Conventions,
            units: Object.fromEntries(packet.units.map(u => [u.unitId, reviewedDigest(u)])) });
    }
    const orig = fs.readFileSync, norm = p => String(p instanceof URL ? fileURLToPath(p) : p).replaceAll('\\', '/');
    fs.readFileSync = function (p, ...a) {
        if (norm(p).endsWith('interpretationV3/palace-registry-pins.v1.json')) { const s = JSON.stringify(pins); return a.length ? s : Buffer.from(s); }
        return orig.call(this, p, ...a);
    };
    syncBuiltinESMExports();
    const { loadP2Palaces, loadPublishedP2Palaces } = await import(pathToFileURL(ROOT + 'backend/src/knowledge/semantics/interpretationV3/p2Palaces.js').href);
    const ids = packet.units.map(u => u.unitId);
    try {
        const loaded = loadP2Palaces(ROOT), inv = loaded.inventory.filter(x => ids.includes(x.unitId));
        let published;
        try { const p = loadPublishedP2Palaces(ROOT); published = { outcome: 'LOADED', units: p.inventory.filter(x => ids.includes(x.unitId)).length }; }
        catch (e) { published = { outcome: 'FAILED', error: e.message }; }
        return { file, outcome: 'LOADED', published, units: ids.map(id => { const u = inv.find(x => x.unitId === id);
            return { unitId: id, prepared: !!u, compiled: u?.compiled ?? false, encodeStatus: u?.encodeStatus ?? null, blockers: u?.blockers ?? null, publication: u?.publication ?? null }; }) };
    } catch (e) { return { file, outcome: 'FAILED', error: e.message }; }
}
if (process.argv[2] === '--child') process.stdout.write(JSON.stringify(await child(process.argv[3])));
else if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const files = process.argv.slice(2).length ? process.argv.slice(2) : ['huynh-de-units-br1r2.json', 'no-boc-units-br1r2.json', 'tat-ach-units-br1r2.json'];
    let bad = 0;
    for (const f of files) {
        const r = JSON.parse(execFileSync(process.execPath, [fileURLToPath(import.meta.url), '--child', f], { encoding: 'utf8', maxBuffer: 64 << 20 }));
        console.log(JSON.stringify(r));
        if (r.outcome !== 'LOADED' || r.published?.outcome !== 'LOADED' || r.units.some(u => !u.prepared)) bad++;
    }
    process.exit(bad ? 1 : 0);
}
