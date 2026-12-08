'use strict';
// Actual candidate browser bundle, controlled encounter fixture, no production hooks.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=process.env.QA_REPORT_DIR||'qa-report';fs.mkdirSync(dir,{recursive:true});
const report={cases:[],errors:[],remote:[]},write=()=>fs.writeFileSync(path.join(dir,'p6f1-browser.json'),JSON.stringify(report,null,2));
const url='http://127.0.0.1:4173/?seed=77&authored=8&renderer=canvas&entry=skip';
(async()=>{
 const {initialPreviewRun,previewAction}=await import('../phaser-src/src/preview-engine.js');
 const {PREVIEW_SAVE_KEY:key,validatePreviewRun}=await import('../phaser-src/src/preview-save.js');
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const monitor=p=>{p.on('pageerror',e=>report.errors.push(String(e)));p.on('request',req=>{const u=new URL(req.url());if(u.origin==='http://127.0.0.1:4173'||['blob:','data:'].includes(u.protocol))return;report.remote.push(req.url());});};
 const options={viewport:{width:1280,height:720},reducedMotion:'reduce'};
 const saved=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 try{
  const nc=await browser.newContext(options),np=await nc.newPage();monitor(np);
  await np.goto(url);await np.waitForSelector('#class-selection:not(.hidden)');
  await np.locator('[data-preview-class="vigia"]').click();
  await np.waitForFunction(k=>JSON.parse(localStorage.getItem(k)||'null')?.narrativeVersion===1,key);
  assert.deepEqual((await saved(np)).inkState,{pending:null,history:[]});
  report.cases.push('new-ink-opt-in');write();await nc.close();
  let run;
  for(let seed=1;seed<=250;seed++){
   const c=initialPreviewRun(seed,2,'vigia',{narrative:true}),room=c.rooms.find(r=>r.authored==='funerary-archive');if(!room)continue;
   c.enemies=[];c.items=[];c.hero.x=room.cx;c.hero.y=room.cy;
   if(c.map[room.cy*35+room.cx]!==1)continue;
   c.hero.coins=50;c.hero.maxmana=Math.max(20,c.hero.maxmana);c.hero.mana=10;
   if(previewAction(c,{type:'INTERACT'}).status==='room-event-opened'){run=c;break;}
  }
  assert.ok(run&&validatePreviewRun(run));
  const ctx=await browser.newContext(options);
  await ctx.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key,value:JSON.stringify(run)});
  const p=await ctx.newPage();monitor(p);
  await p.goto(url);await p.waitForSelector('#item-selection:not(.hidden)');
  assert.match(await p.locator('#item-desc').textContent(),/nomes riscados/i);
  assert.match(await p.locator('[data-preview-interaction="1"]').textContent(),/Investigar/);
  await p.keyboard.press('2');
  await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.inkState?.pending?.[0]==='investigate',key);
  assert.match(await p.locator('#item-desc').textContent(),/dois traços/);
  const pending=await saved(p);
  await p.evaluate(async()=>{await navigator.serviceWorker.ready;});await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await ctx.setOffline(true);await p.reload();await p.waitForSelector('#item-selection:not(.hidden)');
  assert.deepEqual(await saved(p),pending);
  assert.match(await p.locator('[data-preview-interaction="1"]').textContent(),/Registrar/);
  await p.screenshot({path:path.join(dir,'p6f1-ink-investigation.png')});
  await p.locator('[data-preview-interaction="1"]').click();
  await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.inkState?.history?.some(h=>h.path.at(-1)==='record'),key);
  const result=await saved(p);
  assert.equal(result.hero.mana,pending.hero.mana-2);assert.equal(result.hero.coins,pending.hero.coins+6);
  assert.equal(result.turn,pending.turn);assert.equal(result.rngState,pending.rngState);assert.equal(result.pendingRoomEvent,null);
  await p.reload();await p.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');
  assert.deepEqual(await saved(p),result);
  report.cases.push('offline-branch-and-terminal');write();await ctx.close();
  // P6F.2a: opt-in journal shows only discoveries, even after seven logs expire.
  let memory;
  for(let seed=1;seed<=250;seed++){
   const c=initialPreviewRun(seed,2,'vigia',{memory:true}),room=c.rooms.find(q=>q.authored==='funerary-archive');if(!room)continue;
   c.enemies=[];c.items=[];c.hero.x=room.cx;c.hero.y=room.cy;
   if(c.map[room.cy*35+room.cx]!==1)continue;
   c.hero.coins=50;c.hero.maxmana=Math.max(20,c.hero.maxmana);c.hero.mana=10;
   if(previewAction(c,{type:'INTERACT'}).status!=='room-event-opened')continue;
   previewAction(c,{type:'ROOM_EVENT_CHOOSE',id:'investigate'});
   previewAction(c,{type:'ROOM_EVENT_CHOOSE',id:'record'});
   c.previewLog=Array.from({length:7},(_,i)=>'Registro recente '+i);
   memory=c;break;
  }
  assert.ok(memory&&validatePreviewRun(memory));
  const mc=await browser.newContext(options),mp=await mc.newPage();monitor(mp);
  await mc.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key,value:JSON.stringify(memory)});
  await mp.goto(url.replace('authored=8','authored=9'));await mp.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');
  const prior=await saved(mp);
  async function journal(){
   await mp.locator('#settings-toggle').click();await mp.locator('#settings-inventory').click();
   await mp.locator('[data-inventory-tab="journal"]').click();await mp.waitForSelector('#inventory-content[data-inventory-tab="journal"]');
   const text=await mp.locator('#inventory-content').textContent();
   assert.match(text,/Memória dos Ossos/);assert.match(text,/Biblioteca dos Nomes Riscados/);assert.match(text,/Registrou o testemunho/);
   assert.doesNotMatch(text,/Custódio dos Juramentos Mortos|Cárcere das Costelas/);
   assert.deepEqual(await saved(mp),prior);
  }
  await journal();await mp.screenshot({path:path.join(dir,'p6f2a-memory-journal.png')});
  await mp.evaluate(async()=>{await navigator.serviceWorker.ready;});await mp.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await mc.setOffline(true);await mp.reload();await mp.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');await journal();
  report.cases.push('memory-journal-offline');write();await mc.close();
  // P6F.2b: follow a new branch in the real offline browser bundle.
  let voice;
  for(let seed=1;seed<=300;seed++){
   const c=initialPreviewRun(seed,3,'vigia',{voices:true}),room=c.rooms.find(r=>r.authored==='root-sanctuary');if(!room)continue;
   c.enemies=[];c.items=[];c.hero.x=room.cx;c.hero.y=room.cy;
   if(c.map[room.cy*35+room.cx]!==1)continue;
   Object.assign(c.hero,{coins:50,potions:3,maxhp:40,hp:20,maxmana:30,mana:15});
   if(previewAction(c,{type:'INTERACT'}).status==='room-event-opened'){voice=c;break;}
  }
  assert.ok(voice&&validatePreviewRun(voice));
  const vc=await browser.newContext(options),vp=await vc.newPage();monitor(vp);
  await vc.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key,value:JSON.stringify(voice)});
  await vp.goto(url.replace('authored=8','authored=10'));await vp.waitForSelector('#item-selection:not(.hidden)');
  assert.match(await vp.locator('#item-title').textContent(),/Oferenda da Raiz/i);
  await vp.locator('[data-preview-interaction="1"]').click();
  await vp.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.voiceState?.pending?.[0]==='inspect',key);
  const beforeVoice=await saved(vp);
  await vp.evaluate(async()=>{await navigator.serviceWorker.ready;});await vp.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await vc.setOffline(true);await vp.reload();await vp.waitForSelector('#item-selection:not(.hidden)');
  assert.deepEqual(await saved(vp),beforeVoice);assert.match(await vp.locator('[data-preview-interaction="1"]').textContent(),/Honrar o fundamento/);
  await vp.screenshot({path:path.join(dir,'p6f2b-root-inquiry.png')});
  await vp.keyboard.press('2');await vp.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.voiceState?.history?.some(h=>h.path.at(-1)==='remember'),key);
  const afterVoice=await saved(vp);
  assert.equal(afterVoice.hero.coins,beforeVoice.hero.coins-4);assert.equal(afterVoice.hero.hp,beforeVoice.hero.hp+4);assert.equal(afterVoice.hero.mana,beforeVoice.hero.mana+3);
  assert.equal(afterVoice.turn,beforeVoice.turn);assert.equal(afterVoice.rngState,beforeVoice.rngState);
  await vp.locator('#settings-toggle').click();await vp.locator('#settings-inventory').click();await vp.locator('[data-inventory-tab="journal"]').click();
  assert.match(await vp.locator('#inventory-content').textContent(),/Honrou o fundamento/);assert.deepEqual(await saved(vp),afterVoice);
  report.cases.push('voices-root-offline-journal');write();await vc.close();
  // P6F.2c: a real altar choice in the offline bundle, not a production debug hook.
  let debtRun;
  for(let seed=1;seed<=300;seed++){
   const c=initialPreviewRun(seed,2,'vigia',{politics:true}),room=c.rooms.find(r=>r.authored==='funerary-archive');if(!room||!c.shrine)continue;
   c.enemies=[];c.items=[];c.hero.x=room.cx;c.hero.y=room.cy;
   if(c.map[room.cy*35+room.cx]!==1)continue;
   Object.assign(c.hero,{coins:50,potions:3,maxhp:40,hp:20,maxmana:30,mana:15});
   if(previewAction(c,{type:'INTERACT'}).status!=='room-event-opened')continue;
   if(previewAction(c,{type:'ROOM_EVENT_CHOOSE',id:'erase'}).status!=='room-event-resolved')continue;
   Object.assign(c.hero,c.shrine);c.altarUsed=false;
   if(previewAction(c,{type:'INTERACT'}).status==='shrine-opened'){debtRun=c;break;}
  }
  assert.ok(debtRun&&validatePreviewRun(debtRun));
  const dc=await browser.newContext(options),dp=await dc.newPage();monitor(dp);
  await dc.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key,value:JSON.stringify(debtRun)});
  await dp.goto(url.replace('authored=8','authored=11'));await dp.waitForSelector('#item-selection:not(.hidden)');
  assert.match(await dp.locator('[data-preview-interaction="3"]').textContent(),/PURIFICAR O NOME/i);
  const pre=await saved(dp);await dp.evaluate(async()=>{await navigator.serviceWorker.ready;});await dp.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await dc.setOffline(true);await dp.reload();await dp.waitForSelector('#item-selection:not(.hidden)');assert.deepEqual(await saved(dp),pre);
  await dp.screenshot({path:path.join(dir,'p6f2c-altar-purification.png')});
  await dp.locator('[data-preview-interaction="3"]').click();
  await dp.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.purifications?.length===1,key);
  const post=await saved(dp);assert.equal(post.hero.coins,pre.hero.coins-12);assert.equal(post.turn,pre.turn);assert.equal(post.rngState,pre.rngState);assert.equal(post.pendingShrineChoice,false);
  await dp.locator('#settings-toggle').click();await dp.locator('#settings-inventory').click();await dp.locator('[data-inventory-tab="journal"]').click();
  const debtText=await dp.locator('#inventory-content').textContent();assert.match(debtText,/Dívida do Nome · 0\/6/);assert.match(debtText,/Purificação no altar/);assert.match(debtText,/Corte das Sombras/);assert.deepEqual(await saved(dp),post);
  await dp.screenshot({path:path.join(dir,'p6f2c-politics-journal.png')});
  report.cases.push('name-debt-offline-purification');write();await dc.close();
  // P6F.2d: generated final-floor geometry, isolated boss, actual browser actions offline.
  let scribeRun,escape;
  const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  for(let seed=1;seed<=100&&!scribeRun;seed++){
   const c=initialPreviewRun(seed,5,'vigia',{scribe:true}),boss=c.enemies.find(e=>e.type==='boss');if(!boss)continue;
   c.enemies=[boss];c.items=[];boss.hp=Math.floor(boss.maxhp/2);
   Object.assign(c.hero,{hp:100,maxhp:100,def:0,dodge:0,buff:0,nextXP:99999,relics:[]});
   for(let y=Math.max(1,boss.y-3);y<=Math.min(33,boss.y+3)&&!scribeRun;y++)for(let x=Math.max(1,boss.x-3);x<=Math.min(33,boss.x+3)&&!scribeRun;x++){
    const q={x,y};if(distance(q,boss)<2||distance(q,boss)>3||c.map[y*35+x]!==1||[c.shrine,c.stairs].some(p=>p&&distance(p,q)===0))continue;
    Object.assign(c.hero,q);const trial=structuredClone(c);
    previewAction(trial,{type:'WAIT'});const w=trial.scribeState?.warning;if(!w||w.phase!==2||!validatePreviewRun(trial))continue;
    for(const [dx,dy,keyName] of [[0,-1,'ArrowUp'],[1,0,'ArrowRight'],[0,1,'ArrowDown'],[-1,0,'ArrowLeft']]){
     const dest={x:x+dx,y:y+dy};if(c.map[dest.y*35+dest.x]!==1||distance(dest,boss)===0||w.cells.some(p=>distance(p,dest)===0)||[c.shrine,c.stairs].some(p=>p&&distance(p,dest)===0))continue;
     const next=structuredClone(trial);previewAction(next,{type:'MOVE',dx,dy});
     if(next.hero.hp!==trial.hero.hp||next.scribeState?.warning!==null||distance(next.hero,dest)!==0)continue;
     scribeRun=structuredClone(c);escape={keyName,dest};break;
    }
   }
  }
  assert.ok(scribeRun&&escape&&validatePreviewRun(scribeRun));
  const sc=await browser.newContext(options),sp=await sc.newPage();monitor(sp);
  await sc.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key,value:JSON.stringify(scribeRun)});
  await sp.goto(url.replace('authored=8','authored=12'));await sp.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');
  await sp.locator('[data-preview-action="wait"]').click();
  await sp.waitForFunction(k=>!!JSON.parse(localStorage.getItem(k))?.scribeState?.warning,key);
  const announced=await saved(sp);
  assert.equal(announced.scribeState.warning.phase,2);assert.equal(announced.hero.hp,scribeRun.hero.hp);
  if(await sp.locator('#threat-list').evaluate(el=>el.classList.contains('hidden')))await sp.locator('#threat-toggle').click();
  assert.match(await sp.locator('#threat-list').textContent(),/ATAQUE ANUNCIADO: Luz Fraturada/);
  await sp.evaluate(async()=>{await navigator.serviceWorker.ready;});await sp.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await sc.setOffline(true);await sp.reload();await sp.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');
  assert.deepEqual(await saved(sp),announced);
  if(await sp.locator('#threat-list').evaluate(el=>el.classList.contains('hidden')))await sp.locator('#threat-toggle').click();
  assert.match(await sp.locator('#threat-list').textContent(),/ATAQUE ANUNCIADO: Luz Fraturada/);
  await sp.screenshot({path:path.join(dir,'p6f2d-scribe-warning.png')});
  // The threat panel intentionally consumes its own keyboard navigation.
  await sp.evaluate(()=>document.activeElement?.blur());
  await sp.keyboard.press(escape.keyName);
  await sp.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.scribeState?.warning===null,key);
  const evaded=await saved(sp);assert.equal(evaded.hero.hp,announced.hero.hp);assert.equal(evaded.hero.x,escape.dest.x);assert.equal(evaded.hero.y,escape.dest.y);assert.equal(evaded.turn,announced.turn+1);
  report.cases.push('scribe-telegraph-offline-evasion');write();await sc.close();
  // P6F.2e: conditional menu, locked choice, offline selection and chronicle idempotence.
  const {PREVIEW_HISTORY_KEY:historyKey}=await import('../phaser-src/src/preview-history.js');
  const finalRun=initialPreviewRun(77,5,'vigia',{endings:true}),finalBoss=finalRun.enemies.find(e=>e.type==='boss');
  assert.ok(finalBoss);finalRun.enemies=[finalBoss];finalRun.items=[];finalRun.map.fill(1);finalRun.seen.fill(true);
  Object.assign(finalRun.hero,{x:15,y:15,atk:100,nextXP:99999,relics:['omen']});
  finalBoss.x=16;finalBoss.y=15;finalBoss.hp=1;finalRun.previewSessionId='qa-conditional-ending';
  for(let n=0;n<30&&!finalRun.bossDown;n++)previewAction(finalRun,{type:'ATTACK',enemyId:finalBoss.id});
  assert.ok(finalRun.pendingFinalChoice&&validatePreviewRun(finalRun));
  const fc=await browser.newContext({...options,viewport:{width:844,height:390},hasTouch:true,isMobile:true}),fp=await fc.newPage();monitor(fp);
  await fc.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key,value:JSON.stringify(finalRun)});
  await fp.goto(url.replace('authored=8','authored=13'));await fp.waitForSelector('#run-ending:not(.hidden)');
  assert.equal(await fp.locator('#ending-choices [data-preview-ending]').count(),5);
  assert.equal(await fp.locator('[data-preview-ending="sonho"]').isDisabled(),true);
  assert.equal(await fp.locator('[data-preview-ending="decreto"]').isDisabled(),true);
  assert.equal(await fp.locator('[data-preview-ending="destruido"]').isEnabled(),true);
  const finalPending=await saved(fp);assert.equal(await fp.evaluate(k=>localStorage.getItem(k),historyKey),null);
  await fp.keyboard.press('3');assert.deepEqual(await saved(fp),finalPending);
  await fp.evaluate(async()=>{await navigator.serviceWorker.ready;});await fp.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await fc.setOffline(true);await fp.reload();await fp.waitForSelector('#run-ending:not(.hidden)');
  assert.deepEqual(await saved(fp),finalPending);
  await fp.screenshot({path:path.join(dir,'p6f2e-ending-choices.png')});
  await fp.locator('[data-preview-ending="destruido"]').tap();
  await fp.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.previewOutcome==='destruido',key);
  await fp.waitForFunction(k=>JSON.parse(localStorage.getItem(k)||'null')?.destruido===1,historyKey);
  const finalSaved=await saved(fp),chronicle=await fp.evaluate(k=>JSON.parse(localStorage.getItem(k)),historyKey);
  assert.equal(finalSaved.turn,finalPending.turn);assert.equal(finalSaved.rngState,finalPending.rngState);assert.equal(chronicle.wins,1);assert.equal(chronicle.runs,1);
  assert.match(await fp.locator('#ending-title').textContent(),/O osso perde a palavra/);
  await fp.screenshot({path:path.join(dir,'p6f2e-ending-destroyed.png')});
  await fp.reload();await fp.waitForSelector('#run-ending:not(.hidden)');
  assert.deepEqual(await saved(fp),finalSaved);assert.deepEqual(await fp.evaluate(k=>JSON.parse(localStorage.getItem(k)),historyKey),chronicle);
  report.cases.push('conditional-ending-offline-chronicle');write();await fc.close();
  // P6G.1: archive an actual narrative choice on death, reopen the dossier offline.
  let legacyRun;
  for(let seed=1;seed<=300;seed++){
   const c=initialPreviewRun(seed,1,'vigia',{legacy:true}),room=c.rooms.find(r=>r.authored==='funerary-archive');if(!room)continue;
   c.enemies=[];c.items=[];Object.assign(c.hero,{x:room.cx,y:room.cy,mana:c.hero.maxmana});
   if(c.map[c.hero.y*35+c.hero.x]!==1)continue;
   if(previewAction(c,{type:'INTERACT'}).status!=='room-event-opened')continue;
   if(previewAction(c,{type:'ROOM_EVENT_CHOOSE',id:'restore'}).status!=='room-event-resolved')continue;
   c.hero.hp=0;c.over=true;c.previewOutcome='death';c.previewSessionId='qa-legacy-witness';legacyRun=c;break;
  }
  assert.ok(legacyRun&&validatePreviewRun(legacyRun));
  const lc=await browser.newContext(options),lp=await lc.newPage();monitor(lp);
  await lc.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key,value:JSON.stringify(legacyRun)});
  await lp.goto(url.replace('authored=8','authored=14'));await lp.waitForSelector('#run-ending:not(.hidden)');
  await lp.waitForFunction(k=>JSON.parse(localStorage.getItem(k)||'null')?.legacy?.testimony===true,historyKey);
  const legacyMeta=await lp.evaluate(k=>JSON.parse(localStorage.getItem(k)),historyKey);
  assert.equal(legacyMeta.runs,1);assert.equal(legacyMeta.wins,0);
  // A fresh expedition uses the same history without inherited attributes.
  const fresh=initialPreviewRun(77,1,'vigia',{legacy:true});fresh.previewSessionId='qa-legacy-next';
  await lp.evaluate(({key,value})=>localStorage.setItem(key,value),{key,value:JSON.stringify(fresh)});
  await lp.reload();await lp.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');
  assert.deepEqual(await saved(lp),fresh);
  async function openLegacy(){
   if(await lp.locator('#chronicle-body').evaluate(el=>el.classList.contains('hidden')))await lp.locator('#chronicle-toggle').click();
   await lp.waitForSelector('#chronicle-legacy');
   const witness=lp.locator('[data-legacy-dossier="witness"]');
   assert.equal(await witness.getAttribute('data-unlocked'),'true');
   assert.equal(await lp.locator('[data-legacy-dossier="first-name"]').getAttribute('data-unlocked'),'false');
   await witness.locator('summary').click();assert.match(await witness.locator('p').textContent(),/raspado/);
   assert.deepEqual(await lp.evaluate(k=>JSON.parse(localStorage.getItem(k)),historyKey),legacyMeta);
   assert.deepEqual(await saved(lp),fresh);
  }
  await openLegacy();await lp.screenshot({path:path.join(dir,'p6g1-legacy-dossiers.png')});
  await lp.evaluate(async()=>{await navigator.serviceWorker.ready;});await lp.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await lc.setOffline(true);await lp.reload();await lp.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');await openLegacy();
  report.cases.push('legacy-offline-cross-expedition');write();await lc.close();
  // P6G.2: actual initial picker with one earned alternative, offline resume.
  const wc=await browser.newContext(options),wp=await wc.newPage();monitor(wp);
  const weaponMeta={schemaVersion:1,best:1,runs:1,wins:0,kills:0,luz:0,raiz:0,deaths:1,records:[],legacy:{version:1,rooms:['funerary-archive'],events:['erased-name'],classes:[],finals:[],guardian:false,purified:false,testimony:true}};
  await wc.addInitScript(({k,v})=>{if(!localStorage.getItem(k))localStorage.setItem(k,v);},{k:historyKey,v:JSON.stringify(weaponMeta)});
  await wp.goto(url.replace('authored=8','authored=15'));await wp.waitForSelector('#class-selection:not(.hidden)');
  assert.equal(await wp.locator('[data-preview-class]').count(),9);
  assert.equal(await wp.locator('[data-preview-class]:enabled').count(),4);
  assert.equal(await wp.locator('[data-loadout="warhammer"]').isDisabled(),true);
  await wp.keyboard.press('5');assert.equal(await saved(wp),null);
  assert.equal(await wp.locator('[data-loadout="dream-reader"]').isEnabled(),true);
  await wp.screenshot({path:path.join(dir,'p6g2-loadout-picker.png')});
  await wp.keyboard.press('6');
  await wp.waitForFunction(k=>JSON.parse(localStorage.getItem(k)||'null')?.hero?.startingLoadout==='dream-reader',key);
  const chosen=await saved(wp);assert.equal(chosen.hero.classId,'arcanista');assert.equal(chosen.hero.maxhp,22);assert.equal(chosen.hero.maxmana,24);assert.equal(chosen.hero.dodge,7);assert.equal(chosen.turn,0);
  await wp.evaluate(async()=>{await navigator.serviceWorker.ready;});await wp.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await wc.setOffline(true);await wp.reload();await wp.waitForSelector('#phaser-stage[data-hero-atlas="arcanista"]');
  assert.deepEqual(await saved(wp),chosen);assert.deepEqual(await wp.evaluate(k=>JSON.parse(localStorage.getItem(k)),historyKey),weaponMeta);
  report.cases.push('loadouts-locked-selection-offline');write();await wc.close();
  // P6G.3: select a contract via real picker and verify offline journal.
  const cc=await browser.newContext(options),cp=await cc.newPage();monitor(cp);
  await cp.goto(url.replace('authored=8','authored=16'));await cp.waitForSelector('#class-selection:not(.hidden)');
  assert.match(await cp.locator('#contract-picker').textContent(),/SEM CONTRATO/);
  await cp.locator('#contract-picker').click();await cp.keyboard.press('c');
  assert.match(await cp.locator('#contract-picker').textContent(),/Romper as Correntes/);
  await cp.screenshot({path:path.join(dir,'p6g3-contract-picker.png')});
  await cp.keyboard.press('1');await cp.waitForFunction(k=>JSON.parse(localStorage.getItem(k)||'null')?.contractId==='chains',key);
  const accepted=await saved(cp);assert.equal(accepted.turn,0);assert.equal(accepted.loadoutVersion,1);
  await cp.evaluate(async()=>{await navigator.serviceWorker.ready;});await cp.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await cc.setOffline(true);await cp.reload();await cp.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');
  assert.deepEqual(await saved(cp),accepted);
  await cp.locator('#settings-toggle').click();await cp.locator('#settings-inventory').click();await cp.locator('[data-inventory-tab="journal"]').click();
  const contractJournal=await cp.locator('#inventory-content').textContent();
  assert.match(contractJournal,/Contrato da Resistência/);assert.match(contractJournal,/Romper as Correntes/);assert.match(contractJournal,/Em andamento/);
  assert.deepEqual(await saved(cp),accepted);
  report.cases.push('resistance-contract-picker-offline');write();await cc.close();
  // Shared pack: real UI comparison, inspection during choice, atomic swap and offline persistence.
  {
   const c=initialPreviewRun(77,1,'vigia',{pack:true});c.enemies=[];c.items=[];c.hero.relics=['fang','ash'];c.hero.atk+=2;c.hero.crit+=15;c.hero.potions=6;
   c.pendingRelicOffer={source:'relicario',offers:['chain','heart'],selection:null,removing:[],removingPotions:0};
   assert.ok(validatePreviewRun(c));
   const bc=await browser.newContext(options),bp=await bc.newPage();monitor(bp);
   await bc.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key,value:JSON.stringify(c)});
   await bp.goto(url.replace('authored=8','authored=17'));await bp.waitForSelector('#item-selection:not(.hidden)');
   await bp.locator('[data-preview-interaction="0"]').click();
   await bp.waitForSelector('#relic-comparison:not([hidden])');
   assert.match(await bp.locator('#relic-comparison').textContent(),/Grilhões Partidos/);
   assert.match(await bp.locator('#item-options').textContent(),/enraizados/);
   assert.match(await bp.locator('#relic-comparison').textContent(),/8\/8 → 10\/8/);
   const pending=await saved(bp);
   await bp.locator('#item-inventory-toggle').click();await bp.waitForSelector('#inventory-content[data-inventory-tab="equipment"]');
   assert.equal(await bp.locator('.pack-slot').count(),8);assert.equal(await bp.locator('[data-pack-kind="potion"]').count(),6);
   assert.deepEqual(await saved(bp),pending);await bp.screenshot({path:path.join(dir,'playtest-pack-inspection.png')});
   await bp.locator('#inventory-resume').click();await bp.waitForSelector('#item-selection:not(.hidden)');
   const remove=bp.locator('#item-options button').filter({hasText:'MARCAR UMA POÇÃO'});
   await remove.click();await remove.click();
   assert.match(await bp.locator('#relic-comparison').textContent(),/8\/8 → 8\/8/);
   assert.equal((await saved(bp)).hero.potions,6);
   await bp.screenshot({path:path.join(dir,'playtest-relic-compare.png')});
   await bp.evaluate(async()=>{await navigator.serviceWorker.ready;});await bp.waitForFunction(()=>!!navigator.serviceWorker.controller);
   await bc.setOffline(true);await bp.reload();await bp.waitForSelector('#relic-comparison:not([hidden])');
   assert.equal((await saved(bp)).pendingRelicOffer.removingPotions,2);
   await bp.locator('#item-options button').filter({hasText:'CONFIRMAR EQUIPAMENTO'}).click();
   await bp.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.hero?.relics.includes('chain'),key);
   const after=await saved(bp);assert.equal(after.hero.potions,4);assert.equal(after.turn,0);
   await bp.keyboard.press('m');await bp.waitForSelector('#inventory-content[data-inventory-tab="map"]');
   assert.equal(await bp.locator('canvas.inventory-map').count(),1);assert.deepEqual(await saved(bp),after);
   await bp.locator('#inventory-resume').click();await bp.locator('#inventory-toggle').click();
   await bp.waitForSelector('#inventory-content[data-inventory-tab="character"]');await bp.locator('[data-inventory-tab="equipment"]').click();
   const drop=bp.locator('[data-pack-discard="potion"]');await drop.click();assert.equal((await saved(bp)).hero.potions,4);
   await drop.click();await bp.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.hero?.potions===3,key);
   assert.equal((await saved(bp)).turn,0);report.cases.push('shared-pack-offline-comparison');write();await bc.close();
  }
  // P6G.3b: purchase on actual shop screen, equip via inventory, consume a scroll offline.
  {
   const c=initialPreviewRun(77,1,'vigia',{spoils:true});c.enemies=[];c.items=[];Object.assign(c.hero,c.stairs);c.hero.coins=200;c.hero.hp-=15;c.pendingShop=true;
   assert.ok(validatePreviewRun(c));
   const sc=await browser.newContext(options),sp=await sc.newPage();monitor(sp);
   await sc.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key,value:JSON.stringify(c)});
   await sp.goto(url.replace('authored=8','authored=18'));await sp.waitForSelector('#item-selection:not(.hidden)');
   await sp.locator('#item-options button').filter({hasText:'Lâmina de Medula'}).click();
   await sp.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.hero?.spoils?.carried.includes('bone-blade'),key);
   await sp.locator('#item-options button').filter({hasText:'Pergaminho da Raiz'}).click();
   await sp.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.hero?.spoils?.carried.includes('scroll-root'),key);
   await sp.locator('#item-options button').filter({hasText:'VOLTAR À ESCADA'}).click();
   await sp.locator('#item-options button').filter({hasText:'CONTINUAR EXPLORANDO'}).click();
   await sp.locator('#inventory-toggle').click();await sp.locator('[data-inventory-tab="equipment"]').click();
   assert.equal(await sp.locator('[data-pack-kind="cargo"]').count(),2);
   await sp.screenshot({path:path.join(dir,'p6g3b-spoils.png')});
   await sp.locator('[data-spoil-id="bone-blade"]').click();
   await sp.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.hero?.spoils?.equipped.weapon==='bone-blade',key);
   const equipped=await saved(sp);assert.equal(equipped.hero.atk,c.hero.atk+2);assert.equal(equipped.turn,1);
   await sp.evaluate(async()=>{await navigator.serviceWorker.ready;});await sp.waitForFunction(()=>!!navigator.serviceWorker.controller);
   await sc.setOffline(true);await sp.reload();await sp.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');assert.deepEqual(await saved(sp),equipped);
   await sp.locator('#inventory-toggle').click();await sp.locator('[data-inventory-tab="equipment"]').click();
   await sp.locator('[data-spoil-id="scroll-root"]').click();
   await sp.waitForFunction(k=>!JSON.parse(localStorage.getItem(k))?.hero?.spoils?.carried.includes('scroll-root'),key);
   const used=await saved(sp);assert.equal(used.turn,2);assert.equal(used.hero.hp,equipped.hero.hp+12);assert.equal(used.hero.spoils.equipped.weapon,'bone-blade');
   report.cases.push('spoils-merchant-equipment-scroll-offline');write();await sc.close();
  }
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.remote,[]);
  console.log('INK_PILOT_BROWSER_OK',report.cases);
 }finally{write();await browser.close();}
})().catch(e=>{report.failure=String(e.stack||e);write();console.error(e);process.exitCode=1;});
