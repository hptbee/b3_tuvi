// Deterministic engineering registration only for Phá Quân Mệnh r2 clean-slate successors (:25..:29).
// Keeps frozen wave1-registry-pins.v1.json and WAVE_UNIT_IDS completely untouched.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { reviewedDigest } from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import { wave1Relations } from '../src/knowledge/semantics/interpretationV3/wave1Sources.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = p => fs.readFileSync(resolve(root, p), 'utf8').replaceAll('\r\n', '\n');
const json = p => JSON.parse(read(p));

const p1Ref = 'docs/knowledge/research/v3-domain-rulings-p1/conventions.json';
const p2Ref = 'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json';
const specsRef = 'docs/knowledge/research/contextual-stars-v2/SPECS.json';
const source = json(specsRef).sources.J2;

const refs = [
    {
        packetRef: 'docs/engineering/release-preparation/menh-pha-quan-r2-units/menh-pha-quan-r2-units.json',
        conventionsRef: 'docs/knowledge/research/v3-m3-menh-wave1a-units/m3w1a-conventions.json',
        includePositive: true
    },
    {
        packetRef: 'docs/knowledge/research/v3-m3-menh-wave1a-units/menh-wave1a-units.json',
        conventionsRef: 'docs/knowledge/research/v3-m3-menh-wave1a-units/m3w1a-conventions.json',
        includePositive: false
    }
];

const families = refs.map(({ packetRef, conventionsRef, includePositive }) => {
    const packet = json(packetRef);
    const p2 = { ...json(p2Ref), conventions: [...json(p2Ref).conventions, ...json(conventionsRef).conventions] };
    return {
        packetRef,
        conventionsRef,
        packet: reviewedDigest(packet),
        source: reviewedDigest(source),
        p1Conventions: reviewedDigest(json(p1Ref)),
        p2Conventions: reviewedDigest(p2),
        units: Object.fromEntries(packet.units.map(u => [u.unitId, reviewedDigest(u)])),
        positiveUnitIds: includePositive ? packet.units.filter(u => u.encodeStatus === 'READY').map(u => u.unitId) : []
    };
});

const files = [...new Set([p1Ref, p2Ref, specsRef, source.path, ...families.flatMap(f => [f.packetRef, f.conventionsRef])])];
const pins = {
    schema: 'b3.wave1-r2-registration/1',
    p1Ref,
    p2Ref,
    specsRef,
    files: Object.fromEntries(files.map(p => [p, createHash('sha256').update(read(p)).digest('hex')])),
    families,
    relations: reviewedDigest(wave1Relations(families.map(f => json(f.packetRef))))
};

const out = resolve(root, 'backend/src/knowledge/semantics/interpretationV3/wave1-r2-registry-pins.v1.json');
const text = JSON.stringify(pins, null, 2) + '\n';
if (process.argv.slice(2).length !== 1 || !['--write', '--check'].includes(process.argv[2])) throw Error('Use --check or --write');
if (process.argv[2] === '--write') fs.writeFileSync(out, text);
else if (fs.readFileSync(out, 'utf8') !== text) throw Error('WAVE1_R2_REGISTRATION_DRIFT');
console.log(`Wave1 R2 exact source registrations verified: ${Object.keys(families[0].units).length} successor units (${families[0].positiveUnitIds.length} READY); publication WITHHELD.`);
