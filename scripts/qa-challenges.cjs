'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const {initialPreviewRun}=await import('../phaser-src/src/preview-engine.js'),{PREVIEW_SAVE_KEY:key}=await import('../phaser-src/src/preview-save.js');
 const {CHALLENGES}=await import('../phaser-src/src/preview-challenges.js'),{sealFromRun}=await import('../phaser-src/src/preview-seals.js');
 const {PREVIEW_HISTORY_KEY:historyKey,archivePreviewRun}=await import('../phaser-src/src/preview-history.js');
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const report=[];
 try{
 for(const [width,height,touch] of [[1366,768,false],[640,280,true],[360,640,true]]){
  const old=initialPreviewRun(77,1,'vigia',{spoils:true,spoilLoot:2,missionItems:true});
  const completed=CHALLENGES[0],s=completed.seal,prior=initialPreviewRun(s.seed,1,s.classId,{spoils:true,spoilLoot:2,missionItems:true,contractId:s.contractId,curseId:s.curseId});
  Object.assign(prior,{floor:5,over:true,bossDown:true,previewOutcome:'luz',turn:251,previewSessionId:'challenge-fixture'});
  const map=new Map(),store={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
  assert.equal(archivePreviewRun(store,prior).status,'archived');
  assert.deepEqual(JSON.parse(map.get(historyKey)).challenges,[completed.id]);
  const c=await browser.newContext({viewport:{width,height},screen:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
  await c.addInitScript(({key,run,historyKey,history})=>{if(!localStorage.getItem(key))localStorage.setItem(key,run);if(!localStorage.getItem(historyKey))localStorage.setItem(historyKey,history);},{key,run:JSON.stringify(old),historyKey,history:map.get(historyKey)});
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
  await (await seek('#entry-menu','#entry-challenges')).click();await p.waitForSelector('#entry-page:not([hidden])');
  assert.equal(await p.locator('[data-challenge-id]').count(),5);assert.match(await p.locator('#entry-page-body').textContent(),/1\/5 concluídos/);
  const challenge=CHALLENGES[3];
  await (await seek('#entry-page-body','[data-challenge-id="'+challenge.id+'"]')).click();await p.waitForSelector('#class-selection:not(.hidden)');
  assert.equal(await saved(),before);assert.equal(await p.locator('#curse-picker').getAttribute('data-curse-id'),challenge.seal.curseId);
  const target='[data-preview-class="'+challenge.seal.classId+'"]:not([data-loadout])';assert.equal(await p.locator(target).getAttribute('aria-current'),'true');
  await (await seek('.class-cards',target)).click();await p.waitForFunction(({key,seed})=>JSON.parse(localStorage.getItem(key)).seed===seed,{key,seed:challenge.seal.seed});
  const fresh=JSON.parse(await saved());assert.deepEqual(sealFromRun(fresh),challenge.seal);assert.equal(fresh.turn,0);
  await p.evaluate(async()=>{await navigator.serviceWorker.ready;});await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await c.setOffline(true);await p.reload();await p.waitForSelector('#entry-dialog[open]');assert.deepEqual(JSON.parse(await saved()),fresh);
  await (await seek('#entry-menu','#entry-challenges')).click();assert.match(await p.locator('#entry-page-body').textContent(),/1\/5 concluídos/);assert.deepEqual(errors,[]);
  report.push({width,height,challenge:challenge.id,offline:true});console.log('CARCACA_CHALLENGES_OK',width,height);await c.close();
 }
 if(process.env.QA_REPORT_DIR){fs.mkdirSync(process.env.QA_REPORT_DIR,{recursive:true});fs.writeFileSync(path.join(process.env.QA_REPORT_DIR,'carcaca-challenges.json'),JSON.stringify(report,null,2));}
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
