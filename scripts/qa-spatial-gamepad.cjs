'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
(async()=>{
 const m=await import('../phaser-src/src/preview-engine.js'),{PREVIEW_SAVE_KEY:key,validatePreviewRun}=await import('../phaser-src/src/preview-save.js');
 let run;
 for(let seed=1;seed<=200;seed++){
  const r=m.initialPreviewRun(seed,1,'vigia',{spoils:true,contractId:'names'}),room=r.rooms.find(x=>x.authored==='funerary-archive');if(!room)continue;
  r.enemies=[];r.items=[];Object.assign(r.hero,{x:room.cx,y:room.cy,mana:r.hero.maxmana,coins:50});
  if(m.previewAction(structuredClone(r),{type:'INTERACT'}).status==='room-event-opened'&&validatePreviewRun(r)){run=r;break;}
 }
 assert.ok(run);
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const ctx=await browser.newContext({viewport:{width:1366,height:768},reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await ctx.addInitScript(({key,value})=>{
  if(!localStorage.getItem(key))localStorage.setItem(key,value);
  const pad={connected:true,id:'QA Xbox',index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
  window.__qaSamples=0;Object.defineProperty(navigator,'getGamepads',{value:()=>{window.__qaSamples++;return [pad];}});window.__qaPad=pad;
 },{key,value:JSON.stringify(run)});
 await p.goto('http://127.0.0.1:4173/?authored=18&ui=1&entry=skip&renderer=canvas');
 await p.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');
 const press=async(i,expected)=>{
  const before=await p.evaluate(i=>{const n=window.__qaSamples;window.__qaPad.buttons[i]={pressed:true,value:1};return n;},i);
  await p.waitForFunction(n=>window.__qaSamples>n,before);
  if(expected)await expected();
  const released=await p.evaluate(i=>{const n=window.__qaSamples;window.__qaPad.buttons[i]={pressed:false,value:0};return n;},i);
  await p.waitForFunction(n=>window.__qaSamples>n,released);
 };
 const saved=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 await press(4,()=>p.waitForSelector('#item-selection:not(.hidden)'));assert.equal((await saved()).pendingRoomEvent,'erased-name');
 const card=i=>p.locator('[data-preview-interaction="'+i+'"]');
 await p.waitForFunction(()=>document.querySelectorAll('#item-options button').length>=4);
 const sel=async i=>{try{await p.waitForFunction(i=>document.querySelector('[data-preview-interaction="'+i+'"]')?.classList.contains('pad-selected'),i,{timeout:8000});}catch(e){console.error('MENU_GEOMETRY',await p.locator('#item-options button').evaluateAll(bs=>bs.map(b=>({i:b.dataset.previewInteraction,selected:b.classList.contains('pad-selected'),disabled:b.disabled,box:b.getBoundingClientRect().toJSON()}))));throw e;}};
 await sel(0);await press(13,()=>sel(3));await press(12,()=>sel(0));
 // Mouse remains over the first card while the controller selects the second.
 await card(0).hover();await press(15,()=>sel(1));
 const highlights=await p.locator('#item-options button').evaluateAll(bs=>bs.map(b=>({selected:b.classList.contains('pad-selected'),current:b.getAttribute('aria-current'),hover:b.matches(':hover'),bg:getComputedStyle(b).backgroundColor,outline:getComputedStyle(b).outlineStyle})));
 assert.equal(highlights.filter(b=>b.selected).length,1);
 assert.equal(highlights.filter(b=>b.current==='true').length,1);
 assert.ok(highlights[0].hover);assert.equal(highlights[0].selected,false);
 assert.notEqual(highlights[0].bg,highlights[1].bg);assert.equal(highlights[0].outline,'none');
 await press(14,()=>sel(0));
 // No simulation action occurred when inspecting directional neighbors.
 assert.equal((await saved()).turn,run.turn);assert.equal((await saved()).rngState,run.rngState);
 await p.evaluate(()=>{window.__qaPad.buttons[0]={pressed:true,value:1};});
 await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.roomEventHistory?.some(x=>x.id==='erased-name'&&x.choice==='restore'),key);
 await p.waitForTimeout(450);assert.equal((await saved()).turn,run.turn);assert.equal((await saved()).roomEventHistory.length,1);
 await p.evaluate(()=>{window.__qaPad.buttons[0]={pressed:false,value:0};});await p.waitForTimeout(200);
 await press(8,()=>p.waitForSelector('#settings-dialog[open]'));await p.locator('[data-inventory-tab="equipment"]').click();
 await p.locator('[data-pack-index="0"]').focus();await press(15,()=>p.waitForFunction(()=>document.activeElement?.dataset.packIndex==='1'));
 assert.equal(await p.evaluate(()=>document.activeElement?.dataset.packIndex),'1');
 await press(13,()=>p.waitForFunction(()=>document.activeElement?.dataset.packIndex==='5'));assert.equal(await p.evaluate(()=>document.activeElement?.dataset.packIndex),'5');
 assert.equal((await saved()).turn,run.turn);assert.deepEqual(errors,[]);
 console.log('SPATIAL_GAMEPAD_OK: LB real archive interaction, 4 directions, held A, inventory 4x2');
 await ctx.close();
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
