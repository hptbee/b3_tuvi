import { execFileSync } from 'node:child_process';
import process from 'node:process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, it } from 'vitest';
import { CONTEXT_STAR_NAMES } from './publicStarIdentities';

it('matches public identity metadata of the canonical engine catalog without importing seed meanings into the bundle', () => {
  const url = pathToFileURL(resolve(process.cwd(), '../backend/src/engine/starCatalog.js'));
  const script = `import { listCatalogStars } from ${JSON.stringify(url.href)}; process.stdout.write(JSON.stringify(Object.fromEntries(listCatalogStars().map(s => [s.starId, s.displayName]))));`;
  const actual = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', script], { encoding: 'utf8' }));
  expect(CONTEXT_STAR_NAMES).toEqual(actual);
});
