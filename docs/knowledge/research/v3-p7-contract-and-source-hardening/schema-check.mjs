// Offline validator for the explicitly bounded JSON-Schema subset used by this research proposal.
// Not an application validator or replacement for an adopted V3 schema. Ajv replay is separate.
import assert from 'node:assert/strict';
const keys=new Set(['$schema','$id','$defs','$ref','title','description','type','properties','required','additionalProperties','items','minItems','enum','const','oneOf','pattern','minLength','minimum','maximum']);
export function inspectSchema(s){assert.ok(s&&typeof s==='object'&&!Array.isArray(s));for(const k of Object.keys(s))assert.ok(keys.has(k),'unsupported schema keyword '+k);if(s.$defs)Object.values(s.$defs).forEach(inspectSchema);if(s.properties)Object.values(s.properties).forEach(inspectSchema);if(s.items)inspectSchema(s.items);if(s.oneOf)s.oneOf.forEach(inspectSchema);}
export function schemaCheck(value,schema){inspectSchema(schema);const walk=(v,s,depth=0)=>{assert.ok(depth<80,'schema depth');if(s.$ref){assert.ok(s.$ref.startsWith('#/$defs/'));const d=schema.$defs[s.$ref.slice(8)];assert.ok(d,'schema reference');return walk(v,d,depth+1);}
 if(s.oneOf){let n=0;for(const child of s.oneOf){try{walk(v,child,depth+1);n++;}catch{}}assert.equal(n,1,'oneOf');}
 if(Object.hasOwn(s,'const'))assert.deepEqual(v,s.const);if(s.enum)assert.ok(s.enum.some(x=>JSON.stringify(x)===JSON.stringify(v)),'enum');
 if(s.type){const yes=s.type==='null'?v===null:s.type==='array'?Array.isArray(v):s.type==='object'?v!==null&&typeof v==='object'&&!Array.isArray(v):s.type==='integer'?Number.isInteger(v):typeof v===s.type;assert.ok(yes,'type '+s.type);}
 if(typeof v==='string'){if(s.minLength!==undefined)assert.ok(v.length>=s.minLength);if(s.pattern)assert.ok(new RegExp(s.pattern,'u').test(v));}
 if(typeof v==='number'){if(s.minimum!==undefined)assert.ok(v>=s.minimum);if(s.maximum!==undefined)assert.ok(v<=s.maximum);}
 if(Array.isArray(v)){if(s.minItems!==undefined)assert.ok(v.length>=s.minItems);if(s.items)v.forEach(x=>walk(x,s.items,depth+1));}
 if(v!==null&&typeof v==='object'&&!Array.isArray(v)){for(const k of s.required??[])assert.ok(Object.hasOwn(v,k),'required '+k);if(s.additionalProperties===false)for(const k of Object.keys(v))assert.ok(Object.hasOwn(s.properties??{},k),'extra '+k);for(const[k,sub]of Object.entries(s.properties??{}))if(Object.hasOwn(v,k))walk(v[k],sub,depth+1);}
 };walk(value,schema);return true;}
