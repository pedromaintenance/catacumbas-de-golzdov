'use strict';
// Compiler is deliberately excluded from the browser import graph.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {Compiler}=require('inkjs/full');
const root=path.resolve(__dirname,'..');
const input=path.join(root,'narrative/erased-name.ink');
const output=path.join(root,'src/narrative/erased-name.generated.json');
const story=new Compiler(fs.readFileSync(input,'utf8')).Compile();
const data=JSON.parse(story.ToJson());
assert.ok(Number.isInteger(data.inkVersion)&&data.root);
fs.mkdirSync(path.dirname(output),{recursive:true});
fs.writeFileSync(output,JSON.stringify(data)+'\n');
const pkg=path.join(root,'node_modules/inkjs');
const license=['LICENSE.md','LICENSE','LICENSE.txt'].map(n=>path.join(pkg,n)).find(p=>fs.existsSync(p));
assert.ok(license,'InkJS license not found in installed package');
fs.mkdirSync(path.join(root,'public'),{recursive:true});
fs.copyFileSync(license,path.join(root,'public/inkjs-license.txt'));
console.log('INK_COMPILE_OK',fs.statSync(output).size,'bytes; compiler build-time only.');
