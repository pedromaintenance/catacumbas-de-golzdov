'use strict';
// Build-only isolation for the frozen playtest, not gameplay source changes.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),src=path.join(root,'phaser-src/src');
let count=0;
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else if(e.name.endsWith('.js')){let s=fs.readFileSync(p,'utf8'),n=s.replaceAll('carcaca_golzdov_phaser_','carcaca_golzdov_playtest_ui1_');if(n!==s){fs.writeFileSync(p,n);count++;}}}}
walk(src);assert.ok(count>=3,'save/history/recovery namespace missing');
const contract=path.join(src,'preview-spoils.js');let c=fs.readFileSync(contract,'utf8');const a="new URLSearchParams(search).get('authored')==='18'";assert.ok(c.includes(a));fs.writeFileSync(contract,c.replace(a,"(new URLSearchParams(search).get('authored')||'18')==='18'"));
for(const file of ['phaser-src/sw-template.js','scripts/build-phaser-pwa.cjs','scripts/verify-phaser-dist.cjs']){const p=path.join(root,file),s=fs.readFileSync(p,'utf8');assert.ok(s.includes('golzdov-phaser-offline-'));fs.writeFileSync(p,s.replaceAll('golzdov-phaser-offline-','golzdov-playtest-ui1-offline-'));}
const manifest=path.join(root,'phaser-src/public/manifest.webmanifest'),m=JSON.parse(fs.readFileSync(manifest,'utf8'));Object.assign(m,{id:'./playtest-ui1',name:'Catacumbas de Golzdov — Playtest Zero Scroll UI',short_name:'Golzdov UI',start_url:'./',display:'fullscreen',display_override:['fullscreen','standalone'],orientation:'landscape'});fs.writeFileSync(manifest,JSON.stringify(m,null,2)+'\n');
const html=path.join(root,'phaser-src/index.html');let h=fs.readFileSync(html,'utf8');h=h.replace(/<html(?=\s|>)/,'<html data-mobile-launch="1" data-zero-scroll-default="1"');h=h.replace(/<title>[^<]*<\/title>/,'<title>Golzdov — Playtest Zero Scroll UI</title>');fs.writeFileSync(html,h);
const verify=path.join(root,'scripts/verify-phaser-dist.cjs');let v=fs.readFileSync(verify,'utf8');assert.ok(v.includes("assert.equal(manifest.display,'standalone')"));fs.writeFileSync(verify,v.replace("assert.equal(manifest.display,'standalone')","assert.equal(manifest.display,'fullscreen')"));
console.log('PLAYTEST_ISOLATION_OK',count);
