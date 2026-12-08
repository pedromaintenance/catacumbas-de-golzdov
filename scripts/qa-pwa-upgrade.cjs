'use strict';
// Exercise the actual generated worker logic with two miniature versioned deployments.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {renderPreviewWorker}=require('./build-phaser-pwa.cjs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const template=fs.readFileSync(path.join(__dirname,'../phaser-src/sw-template.js'),'utf8');
let version=1;
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),base='/phaser/',asset='assets/version-'+version+'.js';
 const send=(type,body)=>{res.writeHead(200,{'content-type':type,'cache-control':'no-store'});res.end(body);};
 if(url.pathname==='/probe')return send('text/html','<!doctype html><html lang="pt"><title>Probe</title>');
 if(url.pathname===base+'sw.js')return send('text/javascript',renderPreviewWorker(template,String(version).padStart(12,'0'),['./','./index.html','./'+asset]));
 if(url.pathname===base||url.pathname===base+'index.html')return send('text/html','<!doctype html><html lang="pt"><title>Fixture '+version+'</title><script src="./'+asset+'"></script><script>navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"});</script>');
 if(url.pathname===base+asset)return send('text/javascript','window.fixtureVersion='+version+';');
 res.writeHead(404);res.end();
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({headless:true}),ctx=await browser.newContext();
 try{
  const p=await ctx.newPage();await p.goto(origin+'/phaser/');await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await p.evaluate(()=>localStorage.setItem('carcaca_golzdov_phaser_preview_run_v1','preserved-fixture'));
  const probe=await ctx.newPage();await probe.goto(origin+'/probe');
  version=2;
  await p.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;await reg.update();});
  await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting);
  // Active build remains coherent even though network no longer serves v1's asset.
  await p.reload();await p.waitForFunction(()=>window.fixtureVersion===1);
  await ctx.setOffline(true);await p.reload();await p.waitForFunction(()=>window.fixtureVersion===1);
  assert.equal(await p.evaluate(()=>localStorage.getItem('carcaca_golzdov_phaser_preview_run_v1')),'preserved-fixture');
  await p.close();
  await probe.waitForFunction(async()=>{const reg=await navigator.serviceWorker.getRegistration('/phaser/');const keys=await caches.keys();return reg?.active?.state==='activated'&&!reg.waiting&&keys.includes('golzdov-phaser-offline-000000000002')&&!keys.includes('golzdov-phaser-offline-000000000001');});
  const next=await ctx.newPage();await next.goto(origin+'/phaser/');await next.waitForFunction(()=>window.fixtureVersion===2);
  assert.equal(await next.evaluate(()=>localStorage.getItem('carcaca_golzdov_phaser_preview_run_v1')),'preserved-fixture');
  console.log('PWA_UPGRADE_BROWSER_OK: v1 online/offline, v2 waiting, activation after client close, v2 offline, save unchanged.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
