import {fork} from 'node:child_process';
import {fileURLToPath, URL as NodeURL} from 'node:url';

// Keep Node's async ESM backend outside Vitest's synchronous require graph.
export function startSupportingHost() {
    const child = fork(fileURLToPath(new NodeURL('./supportingPublicHost.mjs', import.meta.url)), [], {
        stdio: ['ignore', 'ignore', 'pipe', 'ipc'], execArgv: []
    });
    let errors = '';
    child.stderr.on('data', chunk => {errors = (errors + chunk).slice(-4000);});
    const ready = new Promise((resolve, reject) => {
        child.once('error', reject);
        child.once('exit', code => reject(Error(`Supporting host exited ${code}: ${errors}`)));
        child.once('message', resolve);
    });
    // The existing Vitest beforeAll deadline bounds startup. Return cleanup before awaiting readiness,
    // so afterAll can kill/close the host even if that existing hook times out.
    return {ready, close: async () => {
        if (child.exitCode !== null || child.signalCode !== null) return;
        const exited = new Promise(resolve => child.once('exit', resolve));
        const timer = setTimeout(() => child.kill(), 5000);
        if (child.connected) child.send('close'); else child.kill();
        await exited;
        clearTimeout(timer);
    }};
}
