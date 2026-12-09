'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const {initialPreviewRun}=await import('../phaser-src/src/preview-engine.js'),{PREVIEW_SAVE_KEY:key}=await import('../phaser-src/src/preview-save.js');
 const {PREVIEW_HISTORY_KEY:historyKey,archivePreviewRun,readPreviewHistory}=await import('../phaser-src/src/preview-history.js');
 const {formatExpeditionSeed}=await import('../phaser-src/src/preview-cycles.js');
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const report=[];
 try{
 for(const [width,height,touch] of [[1366,768,false],[640,280,true],[360,640,true]]){
  const old=initialPreviewRun(77,1,'vigia',{spoils:true,spoilLoot:2,missionItems:true});
  const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
  const prior=initialPreviewRun(123,1,'vigia',{spoils:true});prior.over=true;prior.previewOutcome='death';prior.hero.hp=0;prior.previewSessionId='cycle-fixture';
  assert.equal(archivePreviewRun(storage,prior).status,'archived');assert.equal(readPreviewHistory(storage).records[0].seed,123);
  const c=await browser.newContext({viewport:{width,height},screen:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
  await c.addInitScript(({key,run,historyKey,history})=>{if(!localStorage.getItem(key))localStorage.setItem(key,run);if(!localStorage.getItem(historyKey))localStorage.setItem(historyKey,history);},{key,run:JSON.stringify(old),historyKey,history:map.get(historyKey)});
  await p.goto('http://127.0.0.1:4173/?authored=18&ui=1&cycles=1&spoilsLoot=2&missionItems=1&mobileLaunch=1&renderer=canvas');
  await p.waitForSelector('#entry-dialog[open]');const saved=()=>p.evaluate(k=>localStorage.getItem(k),key),before=await saved();
  const seek=async(root,target)=>{
   const loc=p.locator(target);assert.equal(await loc.count(),1,'Missing or ambiguous control: '+target);await p.waitForSelector(root+'.game-page-root');
   const prev=p.locator(root+' + .game-pager button').first(),next=p.locator(root+' + .game-pager button').last();
   for(let i=0;i<60&&await prev.isVisible()&&await prev.isEnabled();i++)await prev.click();
   for(let i=0;i<60;i++){if(await loc.isVisible())return loc;if(!await next.isVisible()||!await next.isEnabled())break;await next.click();}
   throw Error('Unreachable '+target+' at '+width+'x'+height);
  };
  await (await seek('#entry-menu','#entry-chronicles')).click();await p.waitForSelector('#entry-page:not([hidden])');
  await (await seek('#entry-page-body','[data-replay-seed="123"]')).click();
  await p.waitForSelector('#class-selection:not(.hidden)');const field=p.locator('#seed-input');
  assert.equal(await field.inputValue(),formatExpeditionSeed(123));assert.equal(await saved(),before);
  const b=await field.boundingBox();assert.ok(b&&b.x>=-1&&b.y>=-1&&b.x+b.width<=width+1&&b.y+b.height<=height+1,JSON.stringify(b));
  const card=await seek('.class-cards','[data-preview-class="vigia"]:not([data-loadout])');
  await field.fill('0');await card.click();assert.equal(await field.getAttribute('aria-invalid'),'true');assert.equal(await saved(),before);
  await p.locator('#seed-repeat').click();assert.equal(await field.inputValue(),formatExpeditionSeed(123));
  await field.fill('4294967295');assert.equal(await field.getAttribute('aria-invalid'),'false');
  await card.click();await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).seed===4294967295,key);
  const fresh=JSON.parse(await saved());assert.equal(fresh.turn,0);assert.equal(fresh.floor,1);
  await p.evaluate(async()=>{await navigator.serviceWorker.ready;});await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await c.setOffline(true);await p.reload();await p.waitForSelector('#entry-dialog[open]');
  assert.deepEqual(JSON.parse(await saved()),fresh);assert.deepEqual(errors,[]);
  report.push({width,height,seed:fresh.seed,replay:123,invalidPreserved:true,offline:true});console.log('EXPEDITION_CYCLES_OK',width,height);await c.close();
 }
 if(process.env.QA_REPORT_DIR){fs.mkdirSync(process.env.QA_REPORT_DIR,{recursive:true});fs.writeFileSync(path.join(process.env.QA_REPORT_DIR,'expedition-cycles.json'),JSON.stringify(report,null,2));}
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
