// Regression-only module hook: replaces the backend software fingerprint with a constant so that outputs computed on two
// different source trees (main vs. this branch) can be compared byte for byte. Never imported by the evaluator.
const FIXED = "export function fingerprintM6Software(){if(arguments.length)throw Error('M6_OVERRIDES_FORBIDDEN');"
    + "return Object.freeze({scope:'BACKEND_SOURCE_DATA_AND_P4_P5_HELPERS_LF_V1',fileCount:1,lfSha256:'0'.repeat(64)});}";
export async function load(url, context, next) {
    if (url.replaceAll('\\', '/').endsWith('/src/knowledge/semantics/m6Evidence/fingerprint.js'))
        return {format: 'module', source: FIXED, shortCircuit: true};
    return next(url, context);
}
