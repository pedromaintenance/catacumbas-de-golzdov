'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const {initialPreviewRun}=await import('../phaser-src/src/preview-engine.js'),{PREVIEW_SAVE_KEY:key}=await import('../phaser-src/src/preview-save.js');
 const {encodeSeal,sealFromRun}=await import('../phaser-src/src/preview-seals.js');
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swshader']});
 const report=[];
 try{
 for(const [width,height,touch] of [[1366,768,false],[640,280,true],[360,640,true]]){
  const old=initialPreviewRun(77,1,'vigia',{spoils:true,spoilLoot:2,missionItems:true});
  const config={profile:'GZ1',seed:123,classId:'errante',loadout:'standard',contractId:'chains',curseId:'bone-pilgrimage'};
  const c=await browser.newContext({viewport:{width,height},screen:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
  await c.addInitScript(({key,run})=>{if(!localStorage.getItem(key))localStorage.setItem(key,run);},{key,run:JSON.stringify(old)});
  await p.goto('http://127.0.0.1:4173/?authored=18&ui=1&cycles=1&spoilsLoot=2&missionItems=1&mobileLaunch=1&renderer=canvas');
  await p.waitForSelector('#entry-dialog[open]');
  const saved=()=>p.evaluate(k=>localStorage.getItem(k),key),before=await saved();
  const frame=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const seek=async(root,target)=>{
   const loc=p.locator(target);assert.equal(await loc.count(),1,'Missing '+target);await p.waitForSelector(root+'.game-page-root');await frame();
   const prev=p.locator(root+' + .game-pager button').first(),next=p.locator(root+' + .game-pager button').last();
   for(let i=0;i<60&&await prev.isVisible()&&await prev.isEnabled();i++){await prev.click();await frame();}
   for(let i=0;i<60;i++){if(await loc.isVisible())return loc;if(!await next.isVisible()||!await next.isEnabled())break;await next.click();await frame();}
   throw Error('Unreachable '+target+' at '+width+'x'+height);
  };
  await (await seek('#entry-menu','#entry-seals')).click();
  await p.waitForSelector('#entry-page:not([hidden])');
  const root='#entry-page-body';
  assert.equal(await (await seek(root,'#seal-export')).inputValue(),encodeSeal(sealFromRun(old)));
  const fill=async v=>{await (await seek(root,'#seal-input')).fill(v);await (await seek(root,'#seal-validate')).click();await frame();};
  await fill('invalid');assert.match(await p.locator('#seal-status').textContent(),/inválido/);assert.equal(await p.locator('#seal-prepare').isEnabled(),false);assert.equal(await saved(),before);
  await fill(encodeSeal({...config,loadout:'precision'}));assert.match(await p.locator('#seal-status').textContent(),/bloqueado/);assert.equal(await p.locator('#seal-prepare').isEnabled(),false);assert.equal(await saved(),before);
  await fill(encodeSeal(config));assert.match(await p.locator('#seal-status').textContent(),/Peregrinação dos Ossos/);
  await (await seek(root,'#seal-prepare')).click();await p.waitForSelector('#class-selection:not(.hidden)');
  assert.equal(await p.locator('#seed-input').inputValue(),'0x0000007B');assert.equal(await p.locator('#curse-picker').getAttribute('data-curse-id'),'bone-pilgrimage');assert.match(await p.locator('#contract-picker').textContent(),/Romper as Correntes/);
  const target='[data-preview-class="errante"]:not([data-loadout])';assert.equal(await p.locator(target).getAttribute('aria-current'),'true');assert.equal(await saved(),before);
  await (await seek('.class-cards',target)).click();
  await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).seed===123,key);
  const fresh=JSON.parse(await saved());assert.deepEqual(sealFromRun(fresh),config);assert.equal(fresh.turn,0);
  await p.evaluate(async()=>{await navigator.serviceWorker.ready;});await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await c.setOffline(true);await p.reload();await p.waitForSelector('#entry-dialog[open]');assert.deepEqual(JSON.parse(await saved()),fresh);assert.deepEqual(errors,[]);
  report.push({width,height,seed:fresh.seed,invalidRejected:true,lockedRejected:true,offline:true});console.log('EXPEDITION_SEAL_OK',width,height);await c.close();
 }
 if(process.env.QA_REPORT_DIR){fs.mkdirSync(process.env.QA_REPORT_DIR,{recursive:true});fs.writeFileSync(path.join(process.env.QA_REPORT_DIR,'expedition-seals.json'),JSON.stringify(report,null,2));}
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
