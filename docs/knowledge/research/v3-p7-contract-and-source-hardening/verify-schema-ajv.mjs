// Optional standards-validator replay; no application/schema-validator files are changed.
import{createRequire}from'node:module';import{resolve}from'node:path';import assert from'node:assert/strict';import{local,json,sha}from'./common.mjs';import{build}from'./build.mjs';
const i=process.argv.indexOf('--dependency-root');if(i<0)throw Error('Explicit installed dependency root required');
const req=createRequire(resolve(process.argv[i+1],'package.json')),Ajv=req('ajv/dist/2020.js').default,pkg=req('ajv/package.json');
const ajv=new Ajv({strict:true,allErrors:true}),check=ajv.compile(local('temporal-proposal.schema.json'));const d=build();for(const r of d.proposals)assert.ok(check(r),JSON.stringify(check.errors));
const bad=structuredClone(d.proposals[1]);bad.publication.permission='RELEASED';assert.equal(check(bad),false);
const missing=structuredClone(d.proposals[0]);missing.period.yearBranch=null;missing.period.physicalBranch=null;assert.equal(check(missing),true);
const receipt={schemaSha256:sha(JSON.stringify(local('temporal-proposal.schema.json'))),proposalsSha256:sha(JSON.stringify(d.proposals)),validator:'Ajv2020',version:pkg.version,draft:'2020-12',validRecords:d.proposals.length,publicationMutationRejected:true,nullableUnknownContextAccepted:true,scope:'Proposal schema only; no owner adoption, execution, source authentication or publication',dependencyRootClass:'Explicit existing backend installation; application files untouched'};
process.stdout.write(json(receipt));
