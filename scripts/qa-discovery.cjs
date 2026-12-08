'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const {initialPreviewRun,previewVisible}=await import('../phaser-src/src/preview-engine.js'),{PREVIEW_SAVE_KEY:key,validatePreviewRun}=await import('../phaser-src/src/preview-save.js');
 const {spoilsById}=await import('../phaser-src/src/preview-spoils.js'),{packOccupied}=await import('../phaser-src/src/preview-pack.js');
 const {contractProjection}=await import('../phaser-src/src/preview-contracts.js');
 const url='http://127.0.0.1:4173/?authored=18&spoilsLoot=2&missionItems=1&ui=1&mobileLaunch=1&entry=skip&renderer=canvas';
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const report=[];
 function fixture(kind){
  for(let seed=1;seed<=200;seed++){
   const r=initialPreviewRun(seed,1,'vigia',{spoils:true,spoilLoot:2,missionItems:true,contractId:'names'}),item=r.items.find(i=>i.kind===kind);
   if(!item)continue;
   r.enemies=[];Object.assign(r.hero,{x:item.x,y:item.y,potions:8,hp:r.hero.maxhp-12});previewVisible(r);
   assert.ok(validatePreviewRun(r));return {r,item};
  }
  throw Error('No generated '+kind+' fixture');
 }
 try{
 for(const [width,height,touch] of [[1366,768,false],[640,280,true],[360,640,true]])for(const kind of ['spoil','mission']){
  const {r,item}=fixture(kind),c=await browser.newContext({viewport:{width,height},screen:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
  await c.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key,value:JSON.stringify(r)});
  const save=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const frame=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const command=async(name,k)=>{if(touch)await p.locator('[data-preview-action="'+name+'"]').tap();else await p.keyboard.press(k);};
  await p.goto(url);await p.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');
  await p.evaluate(async()=>{await navigator.serviceWorker.ready;});await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await c.setOffline(true);await p.reload();await p.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');
  const before=await save();assert.equal(packOccupied(before.hero),8);
  await command('interact','3');
  if(kind==='spoil'){
   await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).previewLog.some(x=>x.includes('Mochila cheia')),key);
   const refused=await save();assert.ok(refused.items.some(i=>i.kind==='spoil'));assert.equal(packOccupied(refused.hero),8);assert.equal(refused.turn,before.turn);assert.equal(refused.rngState,before.rngState);
   await command('potion','2');await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).hero.potions===7,key);
   const freed=await save();assert.equal(freed.turn,before.turn+1);
   await command('interact','3');await p.waitForFunction(({k,id})=>JSON.parse(localStorage.getItem(k)).hero.spoils.carried.includes(id),{k:key,id:item.spoilId});
   const after=await save();assert.equal(packOccupied(after.hero),8);assert.equal(after.turn,freed.turn);assert.equal(after.rngState,freed.rngState);assert.equal(after.treasure,before.treasure+1);assert.equal(after.hero.coins,before.hero.coins);
   assert.ok(!after.items.some(i=>i.kind==='spoil'));assert.ok(after.previewLog.some(x=>x.includes(spoilsById(item.spoilId).name)));
  }else{
   await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).missionItemFloor===1,key);
   const after=await save();assert.equal(packOccupied(after.hero),8);assert.equal(after.turn,before.turn);assert.equal(after.rngState,before.rngState);assert.equal(after.hero.coins,before.hero.coins);assert.equal(after.treasure,before.treasure);
   assert.deepEqual(contractProjection(after),contractProjection(before));assert.ok(!after.items.some(i=>i.kind==='mission'));
  }
  const collected=await save();assert.ok(validatePreviewRun(collected));
  await p.reload();await p.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');assert.deepEqual(await save(),collected);
  if(kind==='mission'){
   if(touch)await p.locator('#mobile-journal').tap();else{await p.locator('#inventory-toggle').click();await p.locator('[data-inventory-tab="journal"]').click();}
   await p.waitForSelector('#inventory-content[data-inventory-tab="journal"].game-page-root');await frame();
   const card=p.locator('#inventory-content .inventory-entry').filter({hasText:'Tábua dos Nomes Riscados'});
   assert.equal(await card.count(),1);
   const next=p.locator('#inventory-content + .game-pager button').last();
   for(let i=0;i<50&&!await card.isVisible()&&await next.isVisible()&&await next.isEnabled();i++)await next.click();
   assert.ok(await card.isVisible());assert.match(await card.textContent(),/Recuperado no estrato 1/);
   const b=await card.boundingBox();assert.ok(b&&b.x>=-1&&b.y>=-1&&b.x+b.width<=width+1&&b.y+b.height<=height+1,JSON.stringify(b));
   assert.deepEqual(await save(),collected);
  }
  const v=await p.evaluate(()=>({x:scrollX,y:scrollY,w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight}));
  assert.ok(v.x===0&&v.y===0&&v.sw<=v.w+1&&v.sh<=v.h+1,JSON.stringify(v));assert.deepEqual(errors,[]);
  report.push({width,height,kind,offline:true,capacity:8,persisted:true});console.log('DISCOVERY_BROWSER_OK',width,height,kind);await c.close();
 }
 if(process.env.QA_REPORT_DIR){fs.mkdirSync(process.env.QA_REPORT_DIR,{recursive:true});fs.writeFileSync(path.join(process.env.QA_REPORT_DIR,'discovery-browser.json'),JSON.stringify(report,null,2));}
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
