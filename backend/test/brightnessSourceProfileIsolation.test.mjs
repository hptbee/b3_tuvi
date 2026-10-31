// Isolation of the source-bound brightness evaluator (docs/engineering/D1_D6_IMPLEMENTATION_SPEC.md section 7.2):
// nothing imports it, it imports only what the spec allows, and chart output is unchanged by its presence.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { loadSourceProfiles } from '../src/knowledge/semantics/sourceBrightness/sourceBrightness.js';

const backend = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(backend, 'src');
const moduleDir = path.join(src, 'knowledge', 'semantics', 'sourceBrightness');

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));

// The authority-gated M3 domain-contract runtime (semantics/domainContracts/) is the one reviewed consumer of the evaluator (MDC-D1-D6/1).
const domainContractsDir = path.join(src, 'knowledge', 'semantics', 'domainContracts');
test('I1 no file outside the module directory refers to sourceBrightness/', () => {
    const offenders = walk(src).filter((f) => !f.startsWith(moduleDir + path.sep) && !f.startsWith(domainContractsDir + path.sep) && readFileSync(f, 'utf8').includes('sourceBrightness/'));
    assert.deepEqual(offenders.map((f) => path.relative(backend, f)), []);
});

test('I2 the module files import only what the spec allows and never touch engine tables', () => {
    const specifiers = (file) => [...readFileSync(file, 'utf8').matchAll(/^import[\s\S]*?from\s+'([^']+)';/gm)].map((m) => m[1]);
    assert.deepEqual(specifiers(path.join(moduleDir, 'bindings.js')), []);
    const allowed = new Set(['node:crypto', 'node:fs', 'node:path', 'node:url', '../brightnessProfiles.js', './bindings.js']);
    const imports = specifiers(path.join(moduleDir, 'sourceBrightness.js'));
    assert.ok(imports.includes('../brightnessProfiles.js') && imports.includes('./bindings.js'));
    for (const s of imports) assert.ok(allowed.has(s), `unexpected import ${s}`);
    const named = readFileSync(path.join(moduleDir, 'sourceBrightness.js'), 'utf8').match(/import\s*\{([^}]*)\}\s*from\s*'\.\.\/brightnessProfiles\.js'/)[1].split(',').map((x) => x.trim()).filter(Boolean).sort();
    assert.deepEqual(named, ['DEFAULT_PROFILE_DIR', 'approvalErrors', 'loadBrightnessProfiles', 'lookupBrightness', 'profileContentSha256', 'validateBrightnessProfile']);
    for (const f of ['bindings.js', 'sourceBrightness.js']) {
        const text = readFileSync(path.join(moduleDir, f), 'utf8');
        for (const word of ['starStatus', 'tuviRules', 'schoolProfile', 'chartFacts']) assert.ok(!text.includes(word), `${f} mentions ${word}`);
    }
    assert.equal(readdirSync(moduleDir).sort().join(','), 'bindings.js,sourceBrightness.js');
});

test('I3 chart output parity: every majorStars mark equals starStatus.json, read directly', () => {
    loadSourceProfiles(); // the module is loaded and exercised in this process
    const raw = readFileSync(path.join(src, 'data', 'starStatus.json'), 'utf8').replaceAll(String.fromCharCode(13), ''); // LF-normalised, as brightnessProfiles.test.mjs pins it
    assert.equal(createHash('sha256').update(raw).digest('hex'), '2e354de35dd18d3157ba197b0f2339bcc094247987ad3a0bef043f1276b8be3f');
    const table = JSON.parse(raw);
    const charts = Array.from({ length: 36 }, (_, i) => [i % 10, (i * 5) % 12 + 1, (i * 7) % 28 + 1, i % 12 + 1, (i * 5) % 12 + 1, i % 2 ? 1 : -1, i % 9 === 0]);
    let seen = 0;
    for (const a of charts) {
        const res = calculateTuVi(...a);
        for (let b = 1; b <= 12; b++) {
            for (const s of res.boxes[b].majorStars) {
                const m = s.match(/^(.*) \(([MVĐBH])\)$/);
                assert.ok(m, `${s} carries brightness`);
                assert.equal(m[2], table[m[1]][String(b)], `${a.join(',')} ${s} @${b}`);
                seen++;
            }
        }
    }
    assert.ok(seen >= 36 * 14);
});

test('I4 the V3 runtime still rejects a non-null brightness profile (string check only)', () => {
    const text = readFileSync(path.join(src, 'knowledge', 'semantics', 'interpretationV3', 'applicability.js'), 'utf8');
    assert.ok(text.includes('chartRef.brightnessProfile !== null'));
});
