// This packet's source and hand-authored expectations are inputs, not generated
// snapshots. A build reports their digests and never rewrites or blesses them.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {here, hash} from './common.mjs';
export function build() {
  const names=['fixed-contract.authored.json','d7.authored.json','t01.authored.json','t05-source.authored.json','source-profile.authored.json','fixtures.authored.json','readiness.authored.json'];
  return Object.fromEntries(names.map(name=>[name,hash(readFileSync(resolve(here,name)))]));
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) console.log(JSON.stringify(build(),null,2));
