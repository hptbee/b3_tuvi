#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
execFileSync(process.execPath, [path.join(DIR, 'build.mjs'), '--check'], { stdio: 'inherit' });
const pyCmd = process.platform === 'win32' ? 'python' : 'python3';
execFileSync(pyCmd, [path.join(DIR, 'verify-from-pdf.py'), '--metadata-check'], { stdio: 'inherit' });
