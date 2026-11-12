// Engineering regression: the generated, dependency-free interpretation-unit:3 validator used by p2Encoding.js
// (backend/scripts/buildP2UnitValidator.mjs) is fresh, imports nothing but ./ajvRuntime.js, and decides exactly as the reference
// Ajv compilation it replaced (same schemas, same options), including its error objects. Mutations below are SYNTHETIC.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import ucs2Ref from 'ajv/dist/runtime/ucs2length.js';
import equalRuntime from 'ajv/dist/runtime/equal.js';
const equalRef = equalRuntime.default;
import { generateP2UnitValidator, referenceAjv, P2_UNIT_VALIDATOR_PATH, P2_UNIT_SCHEMA_ID } from '../scripts/buildP2UnitValidator.mjs';
import generated from '../src/knowledge/semantics/interpretationV3/p2UnitValidator.generated.js';
import { ucs2length, equal } from '../src/knowledge/semantics/interpretationV3/ajvRuntime.js';
import { loadP2EncodingInputs, compileP2Placement } from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const reference = referenceAjv().getSchema(P2_UNIT_SCHEMA_ID);
const decide = (v, x) => { const ok = v(x); return { ok, errors: ok ? null : JSON.parse(JSON.stringify(v.errors)) }; };

test('generated validator is fresh and dependency-free', () => {
    assert.equal(fs.readFileSync(P2_UNIT_VALIDATOR_PATH, 'utf8').replaceAll('\r\n', '\n'), generateP2UnitValidator(), 'run node backend/scripts/buildP2UnitValidator.mjs');
    const src = fs.readFileSync(P2_UNIT_VALIDATOR_PATH, 'utf8');
    assert.deepEqual([...src.matchAll(/\bfrom\s*['"]([^'"]+)['"]/g)].map((m) => m[1]), ['./ajvRuntime.js']);
    assert.ok(!/\brequire\s*\(|\bimport\s*\(/.test(src));
    assert.ok(!/\bfrom\s*['"]/.test(fs.readFileSync(new URL('../src/knowledge/semantics/interpretationV3/ajvRuntime.js', import.meta.url), 'utf8')));
    const p2 = fs.readFileSync(new URL('../src/knowledge/semantics/interpretationV3/p2Encoding.js', import.meta.url), 'utf8');
    assert.ok(!/from\s*['"]ajv['"]/.test(p2), 'p2Encoding.js takes no bare ajv import');
});

test('runtime helpers match Ajv ucs2length and fast-deep-equal', () => {
    for (const s of ['', 'abc', 'Tử Vi', '\u{1F600}x', '\ud800', '\ud800a', 'a\udc00', '😀\ud83d']) assert.equal(ucs2length(s), ucs2Ref.default(s), JSON.stringify(s));
    const xs = [null, 0, NaN, '1', [], [1, [2]], [1, [3]], {}, { a: 1 }, { a: 1, b: undefined }, { b: 1 }, /x/g, /x/i, new Date(0), new Date(1), Object.create(null)];
    xs.forEach((a, i) => xs.forEach((b, j) => assert.equal(equal(a, b), equalRef(a, b), `${i} ${j}`)));
});

test('generated validator decides every compiled P2 unit, and synthetic mutations of them, exactly as the reference Ajv', () => {
    const { packet, ...context } = loadP2EncodingInputs(root);
    const units = packet.units.map((raw) => compileP2Placement({ ...context, raw })).filter((r) => r.valid).map((r) => r.unit);
    assert.ok(units.length >= 10, `compiled ${units.length} units`);
    const clone = (x) => JSON.parse(JSON.stringify(x));
    let rejected = 0;
    for (const unit of units) {
        assert.deepEqual(decide(generated, unit), decide(reference, unit));
        assert.equal(generated(unit), true, unit.unitId);
        const mutations = [
            (u) => { u.schemaVersion = 'b3.interpretation-v3/2'; },
            (u) => { u.extra = 1; },
            (u) => { delete u.unitId; },
            (u) => { u.unitId = ''; },
            (u) => { u.statement.clause = 'x'.repeat(100000); },
            (u) => { u.statement.domains = [...(u.statement.domains ?? []), ...(u.statement.domains ?? [])]; },
            (u) => { u.status.editorialRelease = { state: 'RELEASED' }; },
            (u) => { u.provenance.unitDigest = 'not-a-digest'; },
            (u) => { u.condition = null; },
            (u) => { Object.defineProperty(u, 'inherited', { value: 1, enumerable: false }); },
        ];
        for (const m of mutations) {
            const u = clone(unit);
            try { m(u); } catch { continue; }
            const g = decide(generated, u), r = decide(reference, u);
            assert.deepEqual(g, r, unit.unitId);
            if (!g.ok) rejected++;
        }
        const proto = Object.assign(Object.create({ unitId: unit.unitId }), clone(unit));
        delete proto.unitId;
        assert.deepEqual(decide(generated, proto), decide(reference, proto), 'ownProperties: an inherited key does not satisfy required');
        assert.equal(generated(proto), false);
    }
    assert.ok(rejected > units.length * 5, `synthetic mutations rejected: ${rejected}`);
});
