'use strict';
// Controlled fixtures on the actual browser bundle, no debug hooks in production.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=process.env.QA_REPORT_DIR||'qa-report';fs.mkdirSync(dir,{recursive:true});
const report={cases:[],errors:[],remote:[]};
const write=()=>fs.writeFileSync(path.join(dir,'p6e-browser.json'),JSON.stringify(report,null,2));
const url='http://127.0.0.1:4173/?seed=77&authored=7&renderer=canvas&entry=skip';
(async()=>{
 const {initialPreviewRun,previewAction}=await import('../phaser-src/src/preview-engine.js');
 const {guardianSpawn}=await import('../phaser-src/src/preview-guardian.js');
 const {validatePreviewRun,PREVIEW_SAVE_KEY:key}=await import('../phaser-src/src/preview-save.js');
 const {roomEventChoices}=await import('../phaser-src/src/preview-room-events.js');
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const options={viewport:{width:1280,height:720},reducedMotion:'reduce'};
 const monitor=p=>{p.on('pageerror',e=>report.errors.push(String(e)));p.on('request',req=>{const u=new URL(req.url());if(u.protocol==='http:'&&u.origin==='http://127.0.0.1:4173')return;if(['data:','blob:'].includes(u.protocol))return;report.remote.push(req.url());});};
 const saved=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 try{
  // Real new expedition with cumulative opt-in.
  const nc=await browser.newContext(options),np=await nc.newPage();monitor(np);
  await np.goto(url);await np.waitForSelector('#class-selection:not(.hidden)');
  await np.locator('[data-preview-class="vigia"]').click();await np.waitForSelector('#class-selection.hidden',{state:'attached'});
  await np.waitForFunction(k=>JSON.parse(localStorage.getItem(k)||'null')?.directorVersion===1,key);
  assert.equal((await saved(np)).directorHistory.length,1);report.cases.push('new-directed-run');write();await nc.close();
  // Real generated arena geometry; clear enemies/items for controlled test, no claim of a natural playthrough.
  let run;
  for(let seed=1;seed<=200;seed++){
   const candidate=initialPreviewRun(seed,2,'vigia',{director:true}),room=candidate.rooms.find(r=>r.authored==='bone-arena');
   if(!room)continue;
   candidate.enemies=[];candidate.items=[];candidate.hero.x=room.cx;candidate.hero.y=room.cy;
   if(candidate.map[room.cy*35+room.cx]!==1||!guardianSpawn(candidate))continue;
   candidate.hero.hp=5;candidate.hero.mana=0;
   if(previewAction(candidate,{type:'INTERACT'}).status==='room-event-opened'){run=candidate;break;}
  }
  assert.ok(run&&validatePreviewRun(run));const choices=roomEventChoices(run);
  assert.equal(choices[0].available,false);assert.equal(choices[1].available,false);assert.equal(choices[2].id,'challenge');assert.equal(choices[2].available,true);
  for(const mode of ['keyboard','touch']){
   const ctx=await browser.newContext(mode==='touch'?{viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'}:options);
   await ctx.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key,value:JSON.stringify(run)});
   const p=await ctx.newPage();monitor(p);await p.goto(url);await p.waitForSelector('#item-selection:not(.hidden)');
   assert.equal(await p.locator('[data-preview-interaction="0"]').isDisabled(),true);
   assert.equal(await p.locator('[data-preview-interaction="1"]').isDisabled(),true);
   assert.equal(await p.evaluate(()=>document.activeElement?.dataset.previewInteraction),'2');
   const pending=await saved(p);assert.equal(pending.pendingRoomEvent,'broken-oath');
   await p.evaluate(async()=>{await navigator.serviceWorker.ready;});await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
   await ctx.setOffline(true);await p.reload();await p.waitForSelector('#item-selection:not(.hidden)');
   assert.deepEqual(await saved(p),pending);
   await p.screenshot({path:path.join(dir,'p6e-'+mode+'-room-choice.png')});
   if(mode==='keyboard'){
    // Tab to refusal; global keyboard handler must use actual focused choice.
    await p.locator('[data-preview-interaction="3"]').focus();await p.keyboard.press('Enter');
    await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.roomEventHistory?.some(h=>h.choice==='skip'),key);
    const refused=await saved(p);assert.equal(refused.guardianOutcome,null);assert.equal(refused.pendingRoomEvent,null);assert.equal(refused.turn,pending.turn);
   }else{
    await p.locator('[data-preview-interaction="2"]').tap();
    await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.guardianOutcome?.status==='active',key);
    const active=await saved(p);assert.equal(active.turn,pending.turn);assert.equal(active.enemies.filter(e=>e.guardian).length,1);
    await p.locator('[data-preview-action="wait"]').tap();
    await p.waitForFunction(k=>!!JSON.parse(localStorage.getItem(k))?.enemies?.find(e=>e.guardian)?.guardianWarning,key);
    const warning=await saved(p);await p.screenshot({path:path.join(dir,'p6e-guardian-warning.png')});
    await p.reload();await p.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');assert.deepEqual(await saved(p),warning);
   }
   report.cases.push(mode+'-offline-choice');write();await ctx.close();
  }
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.remote,[]);console.log('CATACUMBAS_VIVAS_BROWSER_OK',report.cases);
 }finally{write();await browser.close();}
})().catch(e=>{report.failure=String(e.stack||e);write();console.error(e);process.exitCode=1;});
