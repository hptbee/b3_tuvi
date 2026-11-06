// Starts appHost.mjs in a child process and resolves its loopback URL. close() stops it and waits for exit.
import {fork} from 'node:child_process';
import {fileURLToPath, URL as NodeURL} from 'node:url';

export function startAppHost(deadlineMs = 30000) {
    const child = fork(fileURLToPath(new NodeURL('./appHost.mjs', import.meta.url)), [], {stdio: ['ignore', 'ignore', 'inherit', 'ipc']});
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {child.kill(); reject(Error('app host startup deadline'));}, deadlineMs);
        child.once('message', data => {
            clearTimeout(timer);
            resolve({
                url: data.url,
                close: async () => {
                    if (!child.connected) return;
                    const exited = new Promise(done => child.once('exit', done));
                    child.send('close');
                    await exited;
                }
            });
        });
        child.once('exit', code => {clearTimeout(timer); reject(Error(`app host exited ${code}`));});
    });
}
