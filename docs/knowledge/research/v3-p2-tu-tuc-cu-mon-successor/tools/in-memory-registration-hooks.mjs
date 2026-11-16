// ESM load hooks for tools/dry-run-in-memory.mjs (research tooling). They apply the proposed registration (PROPOSED_PATCHES.md patches
// 1-2) to the module SOURCE TEXT in memory only; no file on disk is read differently or written:
//  - p2Encoding.js / p2Palaces.js: the palace-registry-pins.v1.json read is replaced by globalThis.__CM2_PINS__ (the committed pins plus the
//    proposed family, computed by the dry-run exactly as backend/scripts/registerPalaceUnits.mjs computes a family);
//  - v3Inputs.js: the proposed PREPARED_PALACE_SOURCES entry text is inserted after the opening of the frozen object.
// Each replacement must match exactly once, or the load fails (so a source drift cannot silently skip the patch).
const PINS_RE = /JSON\.parse\(readFileSync\(new URL\('\.\/palace-registry-pins\.v1\.json', ?import\.meta\.url\), ?'utf8'\)\)/g;
const COHORT_OPEN = 'const PREPARED_PALACE_SOURCES=Object.freeze({';
let entry = null;
export async function initialize(data) { entry = data.entry; }
export async function load(url, context, nextLoad) {
    const out = await nextLoad(url, context);
    const name = url.split('/').at(-1);
    if (!['p2Encoding.js', 'p2Palaces.js', 'v3Inputs.js'].includes(name) || !url.includes('/backend/src/knowledge/')) return out;
    let src = String(out.source ?? '');
    if (name === 'v3Inputs.js') {
        if (src.split(COHORT_OPEN).length !== 2) throw Error('CM2_HOOK_COHORT_ANCHOR');
        src = src.replace(COHORT_OPEN, COHORT_OPEN + '\n' + entry);
    } else {
        const n = (src.match(PINS_RE) ?? []).length;
        if (n !== 1) throw Error('CM2_HOOK_PINS_ANCHOR ' + name);
        src = src.replace(PINS_RE, 'JSON.parse(JSON.stringify(globalThis.__CM2_PINS__))');
    }
    return { ...out, source: src, shortCircuit: true };
}
