// Shadow registration for witness search only (research tooling; no release authority; writes nothing in the repository).
// This packet is not registered in palace-registry-pins.v1.json (registration is a shared file outside this packet). To evaluate it with the
// real engine, a mirror root is built in a temp directory: every top-level entry of the repository is a junction, except backend/src, which
// is copied so that its palace-registry-pins.v1.json can carry one extra family for this packet. The engine code itself is unchanged.
// Variants: 'pending' = the packet as built (READY_PENDING_DECISION, decisions inactive: what the repository computes once registered);
// 'lifted' = the same trees with encodeStatus READY and blockers [] (the would-be result once every listed key is active, D-3 hook aside).
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync, symlinkSync, cpSync, lstatSync, unlinkSync, rmdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
const REL = 'docs/knowledge/research/v3-p2-phuc-duc-units-d2/phuc-duc-units-d2.json';
const PINS = 'backend/src/knowledge/semantics/interpretationV3/palace-registry-pins.v1.json';
const lf = p => readFileSync(p, 'utf8').replaceAll('\r\n', '\n');
const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');
export async function shadowRoot(variant) {
    const dir = resolve(process.env.B3_SHADOW_DIR ?? join(tmpdir(), 'b3-phuc-duc-d2-shadow'), variant);
    if (existsSync(dir)) {
        // Remove the junctions first (never recurse through them into the repository), then the copied files.
        for (const d of [join(dir, 'backend'), dir]) if (existsSync(d)) for (const e of readdirSync(d)) {
            const p = join(d, e); if (lstatSync(p).isSymbolicLink()) { try { unlinkSync(p); } catch { rmdirSync(p); } }
        }
        rmSync(dir, { recursive: true, force: true });
    }
    mkdirSync(join(dir, 'backend'), { recursive: true });
    // docs is copied, not linked: the engine's source loaders reject paths whose realpath leaves the root.
    for (const e of readdirSync(ROOT)) if (!['backend', '.git', 'docs'].includes(e)) { try { symlinkSync(join(ROOT, e), join(dir, e), 'junction'); } catch { cpSync(join(ROOT, e), join(dir, e)); } }
    cpSync(join(ROOT, 'docs'), join(dir, 'docs'), { recursive: true });
    for (const e of readdirSync(join(ROOT, 'backend'))) if (e !== 'src') {
        const p = join(ROOT, 'backend', e);
        try { symlinkSync(p, join(dir, 'backend', e), 'junction'); } catch { cpSync(p, join(dir, 'backend', e)); }
    }
    cpSync(join(ROOT, 'backend/src'), join(dir, 'backend/src'), { recursive: true });
    const packet = JSON.parse(lf(join(ROOT, REL)));
    let ref = REL;
    if (variant === 'lifted') {
        for (const u of packet.units) { u.encodeStatus = 'READY'; u.blockers = []; }
        ref = 'shadow/phuc-duc-units-d2.lifted.json'; mkdirSync(join(dir, 'shadow'));
        writeFileSync(join(dir, ref), JSON.stringify(packet, null, 2) + '\n');
    }
    const { reviewedDigest } = await import(pathToFileURL(join(dir, 'backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js')).href);
    const pins = JSON.parse(lf(join(ROOT, PINS))), f0 = pins.families[0];
    // The real registration (family phucducd2) may already list this packet: replace it with the shadow entry for the current bytes.
    pins.families = pins.families.filter(f => f.packetRef !== REL); delete pins.files[REL];
    pins.families.push({ id: 'phucducd2-shadow', palace: 'phuc_duc', packetRef: ref, stars: [...new Set(packet.units.map(u => u.starId))].sort(),
        packet: reviewedDigest(packet), source: f0.source, p1Conventions: f0.p1Conventions, p2Conventions: f0.p2Conventions,
        units: Object.fromEntries(packet.units.map(u => [u.unitId, reviewedDigest(u)])) });
    pins.files[ref] = sha(lf(join(dir, ref)));
    writeFileSync(join(dir, PINS), JSON.stringify(pins, null, 2) + '\n');
    return dir;
}
