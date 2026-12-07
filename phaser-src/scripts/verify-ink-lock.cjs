'use strict';
// Only provisional candidate locks may lack the checksum. Resolve official
// registry metadata, never invent it. CI emits checksum for committing back.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const file=path.resolve(__dirname,'../package-lock.json'),lock=JSON.parse(fs.readFileSync(file,'utf8'));
const entry=lock.packages['node_modules/inkjs'];assert.equal(entry.version,'2.4.0');
if(!entry.integrity){
 const info=JSON.parse(execFileSync('npm',['view','inkjs@2.4.0','dist','--json','--registry=https://registry.npmjs.org'],{encoding:'utf8'}));
 assert.equal(info.tarball,entry.resolved);assert.match(info.integrity,/^sha512-[A-Za-z0-9+/=]+$/);
 entry.integrity=info.integrity;fs.writeFileSync(file,JSON.stringify(lock,null,2)+'\n');
}
console.log('INKJS_LOCK_INTEGRITY '+entry.integrity);
