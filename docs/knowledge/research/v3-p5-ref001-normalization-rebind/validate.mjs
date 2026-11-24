import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { currentHash, rebind, serialize, text } from '../v3-p5-ref001-input-rebind-lh/build.mjs';

const predecessor = {
    path: 'docs/knowledge/research/v3-p5-ref001-input-rebind-lh/chart-synthesis.json',
    sha256: '676e868e7042233079f0547e08abe7e65c1bf6d7fa4968b55f9ecebc77c3fa7e'
};
const rebound = [{
    path: 'backend/src/engine/normalizeChart.js',
    previousSha256: '464bda45bc775357fcc13456a612603735767635c49abae847358f3107232a3b'
}];
const output = new URL('./chart-synthesis.json', import.meta.url);

export function build() {
    const successor = rebind(text(predecessor.path), { predecessor, rebound });
    for (const pin of successor.inputs) {
        if (currentHash(pin.path) !== pin.sha256) throw Error(`INPUT_PIN_MISMATCH ${pin.path}`);
    }
    return serialize(successor);
}

export function validate(committed = readFileSync(output, 'utf8')) {
    if (committed.replaceAll('\r\n', '\n') !== build()) throw Error('STALE_P5_SUCCESSOR');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes('--write')) writeFileSync(output, build());
    else validate();
}
