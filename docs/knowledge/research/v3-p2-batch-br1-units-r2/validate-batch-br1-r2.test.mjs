// node:test for the batch-BR1 r2 successor packets. It checks:
//  - exact regeneration and the validator;
//  - that every notComputable head is a convention p2ExecutionPlan accepts;
//  - that every unit compiles and prepares through compileP2Placement / prepareV3P2Unit, via the dry-run tool (in-memory registration, the
//    production loaders);
//  - that the CLEAN packets also pass the published dispute closure and the DISPUTED ones fail it;
//  - rejection of a tampered packet split.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build } from './build-units.mjs';
import { PACKETS, DISPUTED } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const json = p => JSON.parse(readFileSync(ROOT + p, 'utf8'));
const dry = files => { try { return execFileSync(process.execPath, [here('tools/dry-compile.mjs'), ...files], { encoding: 'utf8', maxBuffer: 64 << 20 }); } catch (e) { return e.stdout; } };

test('committed packets regenerate exactly and the validator passes', () => {
    for (const [f, p] of Object.entries(build())) assert.equal(readFileSync(here(f), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(p, null, 2) + '\n', f);
    assert.match(execFileSync(process.execPath, [here('validate-batch-br1-r2.mjs')], { encoding: 'utf8' }), /OK/);
});
test('every notComputable head is a registered convention (the UNKNOWN_CONVENTION registry)', () => {
    const reg = new Set([...json('docs/knowledge/research/v3-domain-rulings-p1/conventions.json').conventions, ...json('docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json').conventions].map(c => c.id));
    for (const p of Object.values(build())) for (const u of p.units) for (const d of u.notComputable) assert.ok(reg.has(d.split(/[ /]/)[0]), `${u.unitId}: ${d.slice(0, 40)}`);
});
test('clean packets compile, prepare and pass the published closure; disputed packets compile but fail the published closure', () => {
    const files = Object.keys(PACKETS), rows = dry(files).trim().split('\n').map(l => JSON.parse(l));
    assert.equal(rows.length, files.length);
    for (const r of rows) {
        assert.equal(r.outcome, 'LOADED', r.file);
        assert.ok(r.units.every(u => u.prepared && u.compiled && u.encodeStatus === 'READY_PENDING_DECISION' && u.publication === 'WITHHELD'), r.file);
        if (PACKETS[r.file].clean) assert.equal(r.published.outcome, 'LOADED', r.file);
        else assert.equal(r.published.error, 'PALACE_PUBLISHED_DISPUTE_CLOSURE_REQUIRED', r.file);
    }
});
test('a disputed unit moved into a clean packet is rejected', () => {
    const saved = PACKETS['huynh-de-units-br1r2.json'].ids;
    DISPUTED['P2:thien_co:huynh_de:1'] = 'CSI-TEST';
    try { assert.throws(() => build(), /BR1R2_PACKET_SPLIT/); } finally { delete DISPUTED['P2:thien_co:huynh_de:1']; PACKETS['huynh-de-units-br1r2.json'].ids = saved; }
});
