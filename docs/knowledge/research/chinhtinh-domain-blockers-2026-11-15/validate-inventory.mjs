#!/usr/bin/env node
// Research CI validator: the committed inventory.generated.json must equal a fresh build-inventory.mjs run (RESEARCH_ONLY packet).
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const builder = fileURLToPath(new URL('./build-inventory.mjs', import.meta.url));
const r = spawnSync(process.execPath, [builder, '--check'], { encoding: 'utf8' });
if (r.status !== 0) { process.stderr.write(r.stderr || r.stdout || 'build-inventory --check failed\n'); process.exit(1); }
console.log('chinhtinh-domain-blockers-2026-11-15: OK');
