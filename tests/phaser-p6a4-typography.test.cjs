'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const ROOT=path.resolve(__dirname,'..');
const {fontAssets,generatePreviewPwa}=require('../scripts/build-phaser-pwa.cjs');
const files=[["cinzel-decorative-latin-400-normal.woff2","3e410d7d165a21335f27b412b640c43cfc7a1cb7"],["alegreya-latin-400-normal.woff2","b010ac524f5f17230e420d5fb7d91e1eeb0e392e"],["alegreya-latin-700-normal.woff2","9e564e58a799413957a279dfbdfdeb1d692f2665"],["alegreya-latin-400-italic.woff2","1e096a7ecf193aa0c42a9fc5f2d03b16caf0d6a5"],["pixelify-sans-latin-400-normal.woff2","1ca23ecbf6fc614ca47ffc1a4f3153351f1740e1"],["noto-serif-jp-102-400-normal.woff2","70afe7bc061fca4a84f2d1262d9172290c7b4c08"],["noto-serif-jp-107-400-normal.woff2","0d66984159785a8fb8c230242550d27cdeaf732d"],["noto-serif-jp-111-400-normal.woff2","29374a1e48d2cebc34a9210702bb77d50b789bb6"],["noto-serif-jp-117-400-normal.woff2","3aea1897bbdc66f6585e37198070f1c1c9f16315"]];
test('P6A.4: WOFF2 originais, hashes upstream e quatro licenças OFL',()=>{
 for(const [file,expected] of files){
  const data=fs.readFileSync(path.join(ROOT,'phaser-src/src/fonts',file));
  assert.equal(data.subarray(0,4).toString(),'wOF2');
  const sha=crypto.createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex');
  assert.equal(sha,expected,file);
 }
 for(const name of ['cinzel-decorative','alegreya','pixelify-sans','noto-serif-jp']){
  const text=fs.readFileSync(path.join(ROOT,'phaser-src/public/font-licenses',name+'.txt'),'utf8');
  assert.match(text,/SIL Open Font License/i);
 }
});
test('P6A.4: CSS com quatro famílias, quatro kanji, fallback e sem import externo',()=>{
 const css=fs.readFileSync(path.join(ROOT,'phaser-src/src/typography.css'),'utf8');
 assert.equal((css.match(/@font-face/g)||[]).length,9);
 for(const c of ['5922','6839','5149','672C'])assert.ok(css.includes('U+'+c));
 assert.doesNotMatch(css,/@import|https?:\/\//);
 assert.equal((css.match(/font-display:swap/g)||[]).length,9);
 const html=fs.readFileSync(path.join(ROOT,'phaser-src/index.html'),'utf8');
 assert.equal((html.match(/href="\.\/font-licenses\/[^"]+"/g)||[]).length,4);
});
test('P6A.4: cache inclui fonte e licença, invalida com mudança e recusa fonte ausente ou externa',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'golzdov-fonts-'));
 try{
  fs.mkdirSync(path.join(dir,'assets'));fs.mkdirSync(path.join(dir,'font-licenses'));
  fs.writeFileSync(path.join(dir,'index.html'),'<script src="./assets/main.js"></script><link href="./assets/main.css">');
  fs.writeFileSync(path.join(dir,'manifest.webmanifest'),'{}');
  fs.writeFileSync(path.join(dir,'assets/main.js'),'// bundle');
  const css=path.join(dir,'assets/main.css'),font=path.join(dir,'assets/face.woff2');
  fs.writeFileSync(css,'@font-face{src:url(./face.woff2)}');fs.writeFileSync(font,'first');
  fs.writeFileSync(path.join(dir,'font-licenses','face.txt'),'OFL');
  assert.deepEqual(fontAssets(dir,['./assets/main.css']),['./assets/face.woff2','./font-licenses/face.txt']);
  const one=generatePreviewPwa(dir);
  assert.ok(one.worker.includes('./assets/face.woff2'));assert.ok(one.worker.includes('./font-licenses/face.txt'));
  fs.writeFileSync(font,'second');assert.notEqual(generatePreviewPwa(dir).version,one.version);
  fs.unlinkSync(font);assert.throws(()=>generatePreviewPwa(dir),/Fonte ausente/);
  fs.writeFileSync(css,'@font-face{src:url(https://example.org/face.woff2)}');
  assert.throws(()=>generatePreviewPwa(dir),/não local/);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
