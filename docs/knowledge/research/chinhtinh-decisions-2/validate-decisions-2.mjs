#!/usr/bin/env node
// Validates the chinhtinh-decisions-2 packet: generated files are current, every packet is AWAITING OWNER,
// and every J2 line quoted in a packet table contains the quoted window's first CJK run.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
execFileSync(process.execPath, [path.join(HERE, 'build.mjs'), '--check'], { stdio: 'pipe' });
const J2 = fs.readFileSync(path.join(HERE, '../juan2-palace/foundational-family-packet/derived-juan2.txt'), 'utf8').split(/\r?\n/);
const problems = [];
const packets = fs.readdirSync(HERE).filter((f) => f.endsWith('.md') && f !== 'REVIEW.md');
for (const f of packets) {
    const s = fs.readFileSync(path.join(HERE, f), 'utf8');
    if (!/AWAITING OWNER|RECOMMENDED, NOT ACTIVATED/.test(s)) problems.push(`${f}: missing AWAITING OWNER`);
    for (const m of s.matchAll(/^\| (\d{2,3})(?: \(x\d\))? \|(.*)$/gm)) {
        const n = Number(m[1]);
        const runs = (m[2].match(/[一-鿿]{3,}/g) ?? []);
        if (!runs.length) continue;
        if (!J2[n - 1]?.includes(runs[0])) problems.push(`${f}: J2:${n} does not contain ${runs[0]}`);
    }
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`decisions-2 PASS (${packets.length} packets)`);
