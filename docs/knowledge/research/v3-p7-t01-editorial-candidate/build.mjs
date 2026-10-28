import {readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {sha} from './validate.mjs';
const here=dirname(fileURLToPath(import.meta.url));
// Input inventory only: this does not approve, create an identity, or bless a release.
for(const name of ['controls.authored.json','editorial.authored.json','source-binding.authored.json','semantic-attestation.authored.json']) console.log(`${name} research-input-sha256 ${sha(readFileSync(resolve(here,name)))}`);
