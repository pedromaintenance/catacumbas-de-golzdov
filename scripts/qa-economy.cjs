'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const {initialPreviewRun}=await import('../phaser-src/src/preview-engine.js'),{PREVIEW_SAVE_KEY:key,validatePreviewRun}=await import('../phaser-src/src/preview-save.js');
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const report=[];
 try{
 for(const [width,height,touch] of [[1366,768,false],[640,280,true],[360,640,true]]){
  const r=initialPreviewRun(77,1,'vigia',{spoils:true,spoilLoot:2,missionItems:true,contractId:'names'});r.enemies=[];Object.assign(r.hero,r.stairs);r.hero.coins=100;r.hero.potions=7;r.hero.spoils.carried=['bone-blade'];r.pendingShop=true;assert.ok(validatePreviewRun(r));
  const c=await browser.newContext({viewport:{width,height},screen:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
  await c.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key,value:JSON.stringify(r)});
  await p.goto('http://127.0.0.1:4173/?authored=18&spoilsLoot=2&missionItems=1&ui=1&mobileLaunch=1&entry=skip&renderer=canvas');
  await p.waitForSelector('#item-selection:not(.hidden)');await p.waitForSelector('#item-options.game-page-root');
  const save=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const frame=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const seek=async(type,id)=>{
   const loc=p.locator('#item-options [data-interaction-type="'+type+'"]'+(id?'[data-interaction-id="'+id+'"]':''));
   assert.equal(await loc.count(),1);await frame();
   const prev=p.locator('#item-options + .game-pager button').first(),next=p.locator('#item-options + .game-pager button').last();
   for(let i=0;i<40&&await prev.isVisible()&&await prev.isEnabled();i++)await prev.click();
   for(let i=0;i<40;i++){
    if(await loc.isVisible()){const b=await loc.boundingBox();assert.ok(b&&b.x>=-1&&b.y>=-1&&b.x+b.width<=width+1&&b.y+b.height<=height+1,JSON.stringify(b));return loc;}
    if(!await next.isVisible()||!await next.isEnabled())break;await next.click();
   }
   throw Error('Unreachable '+type+'/'+id+' at '+width+'x'+height);
  };
  assert.equal(await (await seek('SHOP_BUY','bone-blade')).isEnabled(),false);
  assert.equal(await (await seek('SHOP_BUY','scroll-root')).isEnabled(),false);
  const sell=await seek('SHOP_SELL','bone-blade');assert.match(await sell.textContent(),/18/);await sell.click();
  await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).hero.coins===118,key);
  const sold=await save();assert.deepEqual(sold.hero.spoils.carried,[]);assert.equal(sold.turn,r.turn);assert.equal(sold.rngState,r.rngState);
  await p.evaluate(async()=>{await navigator.serviceWorker.ready;});await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await c.setOffline(true);await p.reload();await p.waitForSelector('#item-options.game-page-root');assert.deepEqual(await save(),sold);
  await (await seek('SHOP_BUY','bone-blade')).click();
  await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).hero.coins===82,key);
  const bought=await save();assert.deepEqual(bought.hero.spoils.carried,['bone-blade']);assert.equal(bought.turn,r.turn);assert.equal(bought.rngState,r.rngState);
  const v=await p.evaluate(()=>({x:scrollX,y:scrollY,w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight}));assert.ok(v.x===0&&v.y===0&&v.sw<=v.w+1&&v.sh<=v.h+1,JSON.stringify(v));assert.deepEqual(errors,[]);
  report.push({width,height,initial:100,sold:118,repurchased:82,offline:true,turnUnchanged:true});console.log('ECONOMY_BROWSER_OK',width,height);await c.close();
 }
 if(process.env.QA_REPORT_DIR){fs.mkdirSync(process.env.QA_REPORT_DIR,{recursive:true});fs.writeFileSync(path.join(process.env.QA_REPORT_DIR,'economy-browser.json'),JSON.stringify(report,null,2));}
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
