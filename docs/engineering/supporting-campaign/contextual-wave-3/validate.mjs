#!/usr/bin/env node
// Read-only validator for contextual wave 3. Exit 1 on any error. Never writes.
import { buildAll, readOnDisk, validate, defaultRead } from './lib.mjs';

export function runValidation(readText = defaultRead) {
  const built = buildAll(readText);
  const { onDisk, freeze } = readOnDisk(readText);
  return { built, errors: validate(built, onDisk, freeze) };
}
if (process.argv[1] && process.argv[1].endsWith('validate.mjs')) {
  const { built, errors } = runValidation();
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log(`OK ${JSON.stringify(built.totals)}`);
}
