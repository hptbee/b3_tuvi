// Conservative software identity, not a code-signing or installed-package attestation.
// Hash all backend source/data so an omitted transitive module cannot retain the old context.
import {readdirSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root=new URL('../../../../../',import.meta.url);
const extras=['backend/package.json','backend/package-lock.json',
    'docs/knowledge/research/v3-p4-ref001-palace-dossiers/compact.mjs',
    'docs/knowledge/research/v3-p5-ref001-whole-chart/build.mjs'];
export function fingerprintM6Software(){
    if(arguments.length)throw Error('M6_OVERRIDES_FORBIDDEN');
    const files=[],walk=(path,depth)=>{
        if(depth>16)throw Error('M6_SOFTWARE_LIMIT');
        const entries=readdirSync(new URL(path,root),{withFileTypes:true});
        if(entries.length>1024)throw Error('M6_SOFTWARE_LIMIT');
        for(const entry of entries){
            if(entry.isSymbolicLink())throw Error('M6_SOFTWARE_SYMLINK');
            const next=`${path}${entry.name}`;
            if(entry.isDirectory())walk(next+'/',depth+1);
            else if(entry.isFile()&&/\.(js|mjs|json)$/.test(next)){files.push(next);if(files.length>1024)throw Error('M6_SOFTWARE_LIMIT');}
        }
    };
    walk('backend/src/',0);files.push(...extras);files.sort();
    let totalBytes=0;const hash=createHash('sha256');
    for(const path of files){
        const bytes=readFileSync(new URL(path,root));totalBytes+=bytes.length;
        if(bytes.length>16*1024*1024||totalBytes>64*1024*1024)throw Error('M6_SOFTWARE_LIMIT');
        const fileHash=createHash('sha256').update(bytes.toString('utf8').replaceAll('\r\n','\n')).digest('hex');
        hash.update(`${path}\0${fileHash}\n`);
    }
    return Object.freeze({scope:'BACKEND_SOURCE_DATA_AND_P4_P5_HELPERS_LF_V1',fileCount:files.length,lfSha256:hash.digest('hex')});
}
