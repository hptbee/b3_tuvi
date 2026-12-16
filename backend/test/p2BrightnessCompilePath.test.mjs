// Compile-path invariant for P2 palace brightness leaves (MDC-P2BR/1 handoff, section 8). A P2 placement unit is schema
// b3.interpretation-v3/3: it is validated by the generated /3 validator plus compile equality (p2Encoding.validateAndCompileP2Placement
// via p2Preparation.prepareV3P2Unit), never by validate.js, whose INVALID_SCHOOL_PROFILE rule for brightness/tu_hoa leaves applies only to the
// reviewed /2 units. The /3 contract fixes binding.school = null and leaves node.schoolRef optional; brightness is decided later, by a
// domain-contract leaf hook (Menh: MDC-D1-D6/1#D1; palace: MDC-P2BR/1#P2-BR) that reads the W2 approval from the capability.
// Static and pure: no unit, record, pin or approval is created.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateInterpretationUnitV2, REVIEWED_SCHEMA_VERSION } from '../src/knowledge/semantics/interpretationV3/validate.js';

const read = (rel) => readFileSync(new URL(`../src/knowledge/semantics/interpretationV3/${rel}`, import.meta.url), 'utf8');

test('validate.js (school-profile rule) is the /2 entry only and refuses a /3 unit before any school check', () => {
    assert.equal(REVIEWED_SCHEMA_VERSION, 'b3.interpretation-v3/2');
    const r = validateInterpretationUnitV2({ schemaVersion: 'b3.interpretation-v3/3' }, {});
    assert.equal(r.valid, false);
    assert.deepEqual(r.errors.map((e) => [e.path, e.code]), [['/schemaVersion', 'SCHEMA_VIOLATION']]);
});

test('the P2 /3 contract fixes binding.school = null and keeps schoolRef optional on a brightness leaf', () => {
    const encoder = read('p2Encoding.js'), validator = read('p2UnitValidator.generated.js'), prep = read('p2Preparation.js');
    assert.match(encoder, /schemaVersion: 'b3\.interpretation-v3\/3'/);
    assert.match(encoder, /binding: \{ school: null, schoolBindingStatus: 'UNSPECIFIED_IN_PACKET'/);
    assert.ok(validator.includes('"school":{"type":"null"},"schoolBindingStatus":{"const":"UNSPECIFIED_IN_PACKET"}'), 'the /3 schema requires a null school');
    assert.ok(validator.includes('{"if":{"properties":{"op":{"const":"brightness"}},"required":["op"]},"then":{"required":["target","star","grades"]'),
        'a /3 brightness leaf requires target, star and grades, not schoolRef');
    // Preparation validates and compiles with the /3 encoder path, not with validate.js.
    assert.match(encoder, /export function validateAndCompileP2Placement\(input, context\)[\s\S]*?if \(!schema\(unit\)\) fail\('SCHEMA_VIOLATION'\)/);
    assert.match(prep, /validateAndCompileP2Placement\(input, context\)/);
    assert.doesNotMatch(prep, /validateInterpretationUnit/);
});
