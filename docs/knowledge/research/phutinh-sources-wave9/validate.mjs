#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
execFileSync(process.execPath, [path.join(DIR, 'build.mjs'), '--check'], { stdio: 'inherit' });
