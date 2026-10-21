// Runs only in opt-in mutation children; production bytes are never written.
let mutation;
export function initialize(data) { mutation = data; }
export async function load(url, context, nextLoad) {
    const result = await nextLoad(url, context);
    if (url !== mutation.url) return result;
    const source = Buffer.from(result.source).toString('utf8').replace(/\r\n/g, '\n');
    if (source.split(mutation.from).length !== 2) throw new Error('MUTATION_ANCHOR_MISMATCH');
    process.stderr.write(`B3_MUTATION_APPLIED:${mutation.id}\n`);
    return { ...result, source: source.replace(mutation.from, mutation.to) };
}
