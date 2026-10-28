// Deterministic read-only research baseline; --write updates only the research snapshot.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { V3_LIBRARY, readV3Inputs } from '../../../../backend/scripts/buildV3Release.mjs';
const here = new URL('./',import.meta.url);
const json = name => JSON.parse(fs.readFileSync(new URL(name,here),'utf8'));
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
export function build() {
  const pins=json('source-pins.json');
  for(const [path,expected] of Object.entries(pins.files)) {
    if(hash(fs.readFileSync(path))!==expected) throw Error(`SOURCE_PIN_MISMATCH: ${path}`);
  }
  const inputs=readV3Inputs();
  if(inputs.revisionProblem) throw Error(inputs.revisionProblem);
  const result=V3_LIBRARY.evaluator.evaluate({...inputs,now:Date.parse('2026-10-28T23:59:59Z')});
  if(result.fileReasons.length) throw Error(result.fileReasons.join(', '));
  return {schema:'b3-reviewer-governance-baseline/1',baselineCommit:pins.baselineCommit,
    sourcePinsSha256:hash(fs.readFileSync(new URL('source-pins.json',here))),
    adversarialCasesSha256:hash(fs.readFileSync(new URL('adversarial-cases.json',here))),
    records:result.records.map(r=>({recordId:`${V3_LIBRARY.libraryId}.${r.starId}`,contentDigest:r.contentDigest,
      publication:r.eligible?'RELEASED':'WITHHELD',reasons:r.reasons}))};
}
if(process.argv[1] && fileURLToPath(import.meta.url)===process.argv[1]) {
  if(process.argv.length>3 || (process.argv[2] && process.argv[2]!=='--write')) throw Error('Use --write or no argument');
  const output=JSON.stringify(build(),null,2)+'\n';
  if(process.argv[2]==='--write') fs.writeFileSync(new URL('baseline.json',here),output);
  process.stdout.write(output);
}
