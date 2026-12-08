'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const {initialPreviewRun,previewAction}=await import('../phaser-src/src/preview-engine.js'),{PREVIEW_SAVE_KEY:key,validatePreviewRun}=await import('../phaser-src/src/preview-save.js');
 let fixture;
 for(let seed=1;seed<=200;seed++){
  const r=initialPreviewRun(seed,1,'vigia',{spoils:true,contractId:'names'}),room=r.rooms.find(x=>x.authored==='funerary-archive');if(!room)continue;
  r.enemies=[];r.items=[];Object.assign(r.hero,{x:room.cx,y:room.cy,mana:r.hero.maxmana,coins:50});
  if(previewAction(r,{type:'INTERACT'}).status==='room-event-opened'&&validatePreviewRun(r)){fixture=r;break;}
 }
 assert.ok(fixture);
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const results=[];
 try{
 for(const [width,height,touch] of [[1366,768,false],[568,260,true],[360,640,true]]){
  const c=await browser.newContext({viewport:{width,height},screen:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
  await c.addInitScript(({key,value})=>{
   if(!localStorage.getItem(key))localStorage.setItem(key,value);
   const pad={connected:true,id:'QA Xbox',index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
   window.__qaSamples=0;Object.defineProperty(navigator,'getGamepads',{value:()=>{window.__qaSamples++;return [pad];}});window.__qaPad=pad;
  },{key,value:JSON.stringify(fixture)});
  await p.goto('http://127.0.0.1:4173/?authored=18&ui=1&mobileLaunch=1&entry=skip&renderer=canvas');
  await p.waitForSelector('#item-selection:not(.hidden)');await p.waitForSelector('#item-options button.pad-selected');
  const save=()=>p.evaluate(k=>localStorage.getItem(k),key),before=await save();
  const source=await p.evaluate(()=>{const n=document.querySelector('#item-options .pad-selected');return [document.getElementById('item-desc').textContent,n?'OPÇÃO SELECIONADA\n'+[...n.children].map(x=>x.textContent).join('\n'):''].filter(Boolean).join('\n\n');});
  await p.locator('#read-scene').click();await p.waitForSelector('#reader-dialog[open]');
  const readPages=async expected=>{
   let text='',count=0;
   for(let i=0;i<100;i++){
    const bounds=await p.locator('#reader-body').evaluate(n=>({h:n.clientHeight,sh:n.scrollHeight,w:n.clientWidth,sw:n.scrollWidth,top:n.getBoundingClientRect().top,bottom:n.getBoundingClientRect().bottom}));
    assert.ok(bounds.h>0&&bounds.sh<=bounds.h+1&&bounds.sw<=bounds.w+1&&bounds.top>=0&&bounds.bottom<=height+1,JSON.stringify(bounds));
    text+=await p.locator('#reader-body').textContent();count++;
    const next=p.locator('#reader-next');if(!await next.isEnabled())break;await next.focus();await next.click();
    if(!await next.isEnabled())assert.equal(await p.evaluate(()=>document.activeElement?.id),'reader-prev');
   }
   assert.equal(text,expected);return count;
  };
  await readPages(source);await p.locator('#reader-close').click();await p.waitForSelector('#reader-dialog:not([open])',{state:'attached'});
  assert.equal(await p.evaluate(()=>document.activeElement?.id),'read-scene');
  assert.equal(await save(),before);
  // Stress the reader with long UI-only text; no fixture save is modified.
  const long=('O Nome permanece. 光 根 夢 本. A verdade não pertence à Corte.\n\n').repeat(45);
  await p.evaluate(text=>document.getElementById('item-desc').textContent=text,long);
  const expected=await p.evaluate(()=>{const n=document.querySelector('#item-options .pad-selected');return [document.getElementById('item-desc').textContent,n?'OPÇÃO SELECIONADA\n'+[...n.children].map(x=>x.textContent).join('\n'):''].filter(Boolean).join('\n\n');});
  const press=async(i,expected)=>{
  const before=await p.evaluate(i=>{const n=window.__qaSamples;window.__qaPad.buttons[i]={pressed:true,value:1};return n;},i);
  await p.waitForFunction(n=>window.__qaSamples>n,before);
  if(expected)await expected();
  const released=await p.evaluate(i=>{const n=window.__qaSamples;window.__qaPad.buttons[i]={pressed:false,value:0};return n;},i);
  await p.waitForFunction(n=>window.__qaSamples>n,released);
 };
  await press(3,()=>p.waitForSelector('#reader-dialog[open]'));
  const count=await readPages(expected);assert.ok(count>1);
  await press(1,()=>p.waitForSelector('#reader-dialog:not([open])',{state:'attached'}));
  assert.equal(await save(),before);assert.equal(await p.locator('#item-options .pad-selected').count(),1);
  assert.deepEqual(errors,[]);results.push({width,height,pages:count,saveUnchanged:true});console.log('READER_VIEWPORT_OK',width,height,count);
  await c.close();
 }
 // Real relic comparison, including a cargo sacrifice and attribute projection.
 const r=initialPreviewRun(77,1,'vigia',{spoils:true});r.enemies=[];r.items=[];r.hero.relics=['fang','ash'];r.hero.atk+=2;r.hero.crit+=15;r.hero.potions=6;r.pendingRelicOffer={source:'relicario',offers:['chain','heart'],selection:'chain',removing:[],removingPotions:2,removingCargo:[]};assert.ok(validatePreviewRun(r));
 const c=await browser.newContext({viewport:{width:640,height:280},screen:{width:640,height:280},isMobile:true,hasTouch:true}),p=await c.newPage();
 await c.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key,value:JSON.stringify(r)});
 await p.goto('http://127.0.0.1:4173/?authored=18&ui=1&mobileLaunch=1&entry=skip&renderer=canvas');await p.waitForSelector('#read-comparison:not([hidden])');
 const before=await p.evaluate(k=>localStorage.getItem(k),key);
 await p.locator('#read-comparison').click();await p.waitForSelector('#reader-dialog[open]');let all='';
 for(let i=0;i<100;i++){all+=await p.locator('#reader-body').textContent();const next=p.locator('#reader-next');if(!await next.isEnabled())break;await next.click();}
 assert.match(all,/Grilhões Partidos/);assert.match(all,/Poções marcadas para descarte: 2/);assert.match(all,/8\/8 → 8\/8/);
 await p.locator('#reader-close').click();assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),before);
 await c.close();console.log('READER_OK',JSON.stringify(results));
 if(process.env.QA_REPORT_DIR){fs.mkdirSync(process.env.QA_REPORT_DIR,{recursive:true});fs.writeFileSync(path.join(process.env.QA_REPORT_DIR,'reader.json'),JSON.stringify(results,null,2));}
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
