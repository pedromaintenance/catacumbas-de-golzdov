'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dist=path.resolve(__dirname,'../phaser-src/dist');
const htmlPath=path.join(dist,'index.html');
assert.ok(fs.existsSync(htmlPath),'HTML de build Phaser ausente');
const html=fs.readFileSync(htmlPath,'utf8');
const assets=[...html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map(x=>x[1]);
assert.ok(assets.some(p=>p.endsWith('.js')),'bundle JS ausente da página');
assert.ok(assets.some(p=>p.endsWith('.css')),'CSS bundle ausente da página');
for(const ref of assets)assert.ok(fs.existsSync(path.join(dist,ref)),'Asset ausente: '+ref);
assert.doesNotMatch(html,/(?:src|href)="\/assets\//);
assert.doesNotMatch(html,/<script[^>]+src="https?:\/\//);
assert.doesNotMatch(html,/serviceWorker\.register/);
assert.match(html,/rel="manifest" href="\.\/manifest\.webmanifest"/);
assert.match(html,/id="install-preview"/);
const sizes=assets.filter(x=>x.endsWith('.js')).map(x=>fs.statSync(path.join(dist,x)).size);
assert.ok(sizes.some(n=>n>100000),'Phaser 4 não está empacotado localmente');
console.log('P2A: bundle Vite/Phaser autocontido em URLs relativas; '+assets.length+' arquivos locais.');

const manifest=JSON.parse(fs.readFileSync(path.join(dist,'manifest.webmanifest'),'utf8'));
assert.equal(manifest.start_url,'./');
assert.equal(manifest.scope,'./');
assert.equal(manifest.display,'standalone');
assert.notEqual(manifest.id,'/catacumbas-de-golzdov/');
for(const icon of manifest.icons){
 assert.match(icon.src,/^\.\/icons\/icon-(?:192|512)\.png$/);
 assert.ok(fs.existsSync(path.join(dist,icon.src)),'Ícone PWA ausente: '+icon.src);
}
const worker=fs.readFileSync(path.join(dist,'sw.js'),'utf8');
assert.ok(fs.existsSync(path.join(dist,'inkjs-license.txt')),'Licença InkJS ausente');
assert.match(fs.readFileSync(path.join(dist,'inkjs-license.txt'),'utf8'),/MIT License/i);
assert.ok(worker.includes('./inkjs-license.txt'),'Licença InkJS ausente do cache');
const zlib=require('node:zlib');
const jsBytes=fs.readdirSync(path.join(dist,'assets')).filter(x=>x.endsWith('.js')).map(x=>fs.readFileSync(path.join(dist,'assets',x)));
console.log('INK_BUNDLE_BYTES',JSON.stringify({raw:jsBytes.reduce((s,b)=>s+b.length,0),gzip:jsBytes.reduce((s,b)=>s+zlib.gzipSync(b).length,0)}));
assert.match(worker,/golzdov-phaser-offline-/);
assert.doesNotMatch(worker,/__VERSION__|__ASSETS__/);
assert.doesNotMatch(worker,/golzdov-offline-v20/);
assert.match(worker,/url\.pathname\.startsWith\(scope\.pathname\)/);
for(const asset of assets)assert.ok(worker.includes(asset),'SW não precacheia '+asset);
for(const file of ['./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png'])
 assert.ok(worker.includes(file),'SW não precacheia '+file);
console.log('P5A.1: manifesto, ícones e Service Worker isolados; cache completo do bundle.');

// P6A.4: os nove binários e quatro licenças são locais e precacheados.
const {fontAssets}=require('./build-phaser-pwa.cjs');
const fontFiles=fontAssets(dist,assets);
assert.equal(fontFiles.filter(x=>x.endsWith('.woff2')).length,9);
assert.equal(fontFiles.filter(x=>x.endsWith('.txt')).length,4);
for(const file of fontFiles)assert.ok(worker.includes(file),'SW não precacheia '+file);
const fontBytes=fontFiles.filter(x=>x.endsWith('.woff2')).reduce((sum,x)=>sum+fs.statSync(path.join(dist,x)).size,0);
console.log('TYPOGRAPHY_DIST_OK: 9 WOFF2 / '+fontBytes+' bytes; 4 licenças locais; cache completo.');

const {artAssets}=require('./build-phaser-pwa.cjs');
const artwork=artAssets(dist);
for(const file of ['vigia','arcanista','errante'].flatMap(id=>['./art/'+id+'.png','./art/'+id+'.json'])){assert.ok(artwork.includes(file));assert.ok(worker.includes(file),'SW não precacheia '+file);}
const atlas=JSON.parse(fs.readFileSync(path.join(dist,'art/vigia.json'),'utf8'));
assert.equal(Object.keys(atlas.frames).length,28);
console.log('VIGIA_ATLAS_DIST_OK: '+fs.statSync(path.join(dist,'art/vigia.png')).size+' bytes PNG, 28 frames, cache completo.');

for(const id of ['arcanista','errante']){const a=JSON.parse(fs.readFileSync(path.join(dist,'art',id+'.json'),'utf8'));assert.equal(Object.keys(a.frames).length,28);}
console.log('HERO_ATLASES_DIST_OK: 3 atlas PNG/JSON, 84 frames; cache completo.');

for(const file of ['./art/bestiary.png','./art/bestiary.json']){assert.ok(artwork.includes(file));assert.ok(worker.includes(file));}
assert.equal(Object.keys(JSON.parse(fs.readFileSync(path.join(dist,'art/bestiary.json'),'utf8')).frames).length,140);
console.log('BESTIARY_DIST_OK: 140 frames; cache completo.');

for(const file of ['./art/scribe.png','./art/scribe.json']){assert.ok(artwork.includes(file));assert.ok(worker.includes(file));}
assert.equal(Object.keys(JSON.parse(fs.readFileSync(path.join(dist,'art/scribe.json'),'utf8')).frames).length,24);
console.log('SCRIBE_DIST_OK: 24 frames; cache completo.');

assert.ok(artwork.includes('./art/objects.png'));assert.ok(worker.includes('./art/objects.png'));
const objectPng=fs.readFileSync(path.join(dist,'art/objects.png'));assert.equal(objectPng.readUInt32BE(16),160);assert.equal(objectPng.readUInt32BE(20),64);
console.log('OBJECT_ART_DIST_OK: 10 frames, '+objectPng.length+' bytes; cache completo.');

assert.ok(artwork.includes('./art/architecture.png'));assert.ok(worker.includes('./art/architecture.png'));
const archPng=fs.readFileSync(path.join(dist,'art/architecture.png'));assert.equal(archPng.readUInt32BE(16),96);assert.equal(archPng.readUInt32BE(20),960);
console.log('ARCHITECTURE_DIST_OK: 10 continuous textures, '+archPng.length+' bytes; cache completo.');

assert.ok(artwork.includes('./art/heirlooms.png'));assert.ok(worker.includes('./art/heirlooms.png'));
const heirloomPng=fs.readFileSync(path.join(dist,'art/heirlooms.png'));assert.equal(heirloomPng.readUInt32BE(16),160);assert.equal(heirloomPng.readUInt32BE(20),128);
console.log('HEIRLOOMS_DIST_OK: 20 frames; cache completo.');

const {scanlines,chunks}=require('./optimize-phaser-art.cjs');
let originalBytes=0,compressedBytes=0;
for(const file of artwork.filter(x=>x.endsWith('.png'))){
 const original=fs.readFileSync(path.join(dist,'../public',file)),optimized=fs.readFileSync(path.join(dist,file));
 assert.ok(scanlines(original).equals(scanlines(optimized)),file+' scanlines');
 assert.deepEqual(chunks(original).filter(c=>c.type!=='IDAT').map(c=>c.raw),chunks(optimized).filter(c=>c.type!=='IDAT').map(c=>c.raw));
 originalBytes+=original.length;compressedBytes+=optimized.length;
}
assert.ok(compressedBytes<originalBytes);
const js=fs.readdirSync(path.join(dist,'assets')).filter(n=>n.endsWith('.js'));
assert.ok(js.some(n=>n.startsWith('RexHudScene-')),'RexUI lazy chunk absent');
for(const name of js)assert.ok(worker.includes('./assets/'+name),'chunk not precached: '+name);
console.log('PERFORMANCE_DIST_OK: '+originalBytes+' -> '+compressedBytes+' art bytes, '+js.length+' JS chunks; all cached.');

const info=JSON.parse(fs.readFileSync(path.join(dist,'build-info.json'),'utf8'));
assert.match(info.build,/^[a-f0-9]{12}$/);assert.equal(info.release,'P6G.5.QA');assert.equal(info.cache,'golzdov-phaser-offline-'+info.build);assert.ok(worker.includes(info.cache.replace('golzdov-phaser-offline-','')));assert.ok(worker.includes('./build-info.json'));if(process.env.GITHUB_SHA)assert.equal(info.source,process.env.GITHUB_SHA);
console.log('RELEASE_IDENTITY_OK',JSON.stringify(info));
