'use strict';
/* P5A.1 — pós-build determinístico: cache de TODOS os assets reais do Vite.
 * Nunca muda /index.html, /sw.js, /manifest.webmanifest ou saves clássicos.
 */
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {optimizeArt}=require('./optimize-phaser-art.cjs');
const ROOT=path.resolve(__dirname,'..');
const DIST=path.join(ROOT,'phaser-src/dist');
const TEMPLATE=path.join(ROOT,'phaser-src/sw-template.js');
const PREFIX='golzdov-phaser-offline-';
function bundleAssets(html){
 const assets=[...html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map(x=>x[1]);
 const unique=[...new Set(assets)].sort();
 assert.ok(unique.some(x=>x.endsWith('.js')),'JS ausente do bundle');
 assert.ok(unique.some(x=>x.endsWith('.css')),'CSS ausente do bundle');
 for(const file of unique){
  assert.match(file,/^\.\/assets\/[A-Za-z0-9_.-]+\.(?:js|css)$/);
 }
 return unique;
}
// Fontes referenciadas pelo CSS final, mais avisos de licença distribuídos.
function fontAssets(dist,files){
 const found=new Set();
 for(const css of files.filter(x=>x.endsWith('.css'))){
  const content=fs.readFileSync(path.join(dist,css),'utf8');
  for(const match of content.matchAll(/url\(\s*(['"]?)([^)'"]+\.woff2)\1\s*\)/gi)){
   const url=match[2].trim();
   assert.match(url,/^(?:\.\/)?[A-Za-z0-9_.-]+\.woff2$/,'URL de fonte não local: '+url);
   const local='./'+path.posix.join(path.posix.dirname(css),url).replace(/^\.\//,'');
   assert.ok(fs.existsSync(path.join(dist,local)),'Fonte ausente: '+local);
   found.add(local);
  }
 }
 const licenses=path.join(dist,'font-licenses');
 if(fs.existsSync(licenses)){
  for(const name of fs.readdirSync(licenses).sort()){
   assert.match(name,/^[a-z0-9-]+\.txt$/);
   assert.ok(fs.statSync(path.join(licenses,name)).isFile());
   found.add('./font-licenses/'+name);
  }
 }
 return [...found].sort();
}
function artAssets(dist){
 const dir=path.join(dist,'art');if(!fs.existsSync(dir))return [];
 const files=fs.readdirSync(dir).sort();
 for(const name of files){assert.match(name,/^[a-z0-9-]+\.(?:png|json)$/);assert.ok(fs.statSync(path.join(dir,name)).isFile());}
 return files.map(name=>'./art/'+name);
}
function renderPreviewWorker(template,version,precache){
 assert.match(version,/^[a-f0-9]{12}$/);
 assert.ok(precache.includes('./index.html'));
 assert.ok(precache.every(x=>x.startsWith('./')&&!x.includes('..')));
 return template.replace('__VERSION__',version)
  .replace('__ASSETS__',JSON.stringify(precache,null,2));
}
function generatePreviewPwa(dist=DIST){
 const html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
 const files=[...new Set([...bundleAssets(html),...fs.readdirSync(path.join(dist,'assets')).filter(n=>/^[A-Za-z0-9_.-]+\.(?:js|css)$/.test(n)).map(n=>'./assets/'+n)])].sort();
 const artReport=optimizeArt(dist);
 for(const file of files)assert.ok(fs.existsSync(path.join(dist,file)),file+' ausente');
 const iconDir=path.join(dist,'icons');
 fs.mkdirSync(iconDir,{recursive:true});
 for(const size of [192,512]){
  fs.copyFileSync(path.join(ROOT,'icons','icon-'+size+'.png'),path.join(iconDir,'icon-'+size+'.png'));
 }
 assert.ok(fs.existsSync(path.join(dist,'manifest.webmanifest')),'manifest ausente');
 const precache=['./','./index.html','./manifest.webmanifest',
  './icons/icon-192.png','./icons/icon-512.png',...files,...fontAssets(dist,files),...artAssets(dist),
  ...(fs.existsSync(path.join(dist,'inkjs-license.txt'))?['./inkjs-license.txt']:[])];
 const hash=createHash('sha256');
 for(const file of precache.filter(x=>x!=='./')){
  hash.update(file);
  hash.update(fs.readFileSync(path.join(dist,file)));
 }
 const source=/^[a-f0-9]{40}$/.test(process.env.GITHUB_SHA||'')?process.env.GITHUB_SHA:null;
 hash.update(JSON.stringify({release:'P6G.5.QA',source}));
 const version=hash.digest('hex').slice(0,12);
 fs.writeFileSync(path.join(dist,'build-info.json'),JSON.stringify({release:'P6G.5.QA',source,build:version,cache:PREFIX+version},null,2)+'\n');
 precache.push('./build-info.json');
 const worker=renderPreviewWorker(fs.readFileSync(TEMPLATE,'utf8'),version,precache);
 fs.writeFileSync(path.join(dist,'sw.js'),worker);
 return {version,precache,worker,cache:PREFIX+version,artReport};
}
if(require.main===module){
 const built=generatePreviewPwa();
 const total=k=>built.artReport.reduce((s,x)=>s+x[k],0);
 process.stdout.write('ART_COMPRESSION_OK: '+total('before')+' -> '+total('after')+' bytes; '+JSON.stringify(built.artReport)+'\n');
 process.stdout.write('P5A.1: '+built.cache+'; '+built.precache.length+' caminhos offline.\n');
}
module.exports={bundleAssets,fontAssets,artAssets,renderPreviewWorker,generatePreviewPwa,PREFIX};
