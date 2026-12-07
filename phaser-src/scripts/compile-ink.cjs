'use strict';
// Compiler is deliberately excluded from the browser import graph.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {Compiler}=require('inkjs/full');
const root=path.resolve(__dirname,'..');
let total=0;
for(const id of ['erased-name','shadowless-prisoner','root-offering','broken-oath','marrow-memory']){
const input=path.join(root,'narrative',id+'.ink');
const output=path.join(root,'src/narrative',id+'.generated.json');
const story=new Compiler(fs.readFileSync(input,'utf8')).Compile();
const data=JSON.parse(story.ToJson());
assert.ok(Number.isInteger(data.inkVersion)&&data.root);
fs.mkdirSync(path.dirname(output),{recursive:true});
fs.writeFileSync(output,JSON.stringify(data)+'\n');
total+=fs.statSync(output).size;
}
const pkg=path.join(root,'node_modules/inkjs');
const license=['LICENSE.md','LICENSE','LICENSE.txt'].map(n=>path.join(pkg,n)).find(p=>fs.existsSync(p));
assert.ok(license,'InkJS license not found in installed package');
fs.mkdirSync(path.join(root,'public'),{recursive:true});
fs.copyFileSync(license,path.join(root,'public/inkjs-license.txt'));
console.log('INK_COMPILE_OK',total,'bytes across five stories; compiler build-time only.');
