'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const {initialPreviewRun}=await import('../phaser-src/src/preview-engine.js');
 const {PREVIEW_SAVE_KEY}=await import('../phaser-src/src/preview-save.js');
 const results=[];
 try{
 for(const [width,height,touch] of [[1920,1080,false],[1366,768,false],[2560,1440,false],[1024,768,true],[844,390,true],[640,280,true],[568,260,true],[360,640,true]]){
  const ctx=await browser.newContext({viewport:{width,height},screen:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(String(e)));
  const run=initialPreviewRun(77,1,'vigia',{spoils:true});run.hero.relics=['fang','ash','heart','rune','mirror','moss'];run.hero.potions=2;run.hero.atk+=2;run.hero.crit+=15;run.hero.maxhp+=10;run.hero.hp+=10;run.hero.dodge+=12;
  await ctx.addInitScript(({k,v})=>{if(!localStorage.getItem(k))localStorage.setItem(k,v);},{k:PREVIEW_SAVE_KEY,v:JSON.stringify(run)});
  await p.goto('http://127.0.0.1:4173/?authored=18&ui=1&mobileLaunch=1&entry=skip&renderer=canvas');await p.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');
  const before=await p.evaluate(k=>localStorage.getItem(k),PREVIEW_SAVE_KEY);
  const bounds=async(sel)=>{for(const el of await p.locator(sel).all()){const b=await el.boundingBox();assert.ok(b&&b.x>=-1&&b.y>=-1&&b.x+b.width<=width+1&&b.y+b.height<=height+1,sel+' '+JSON.stringify(b)+' '+width+'x'+height);}};
  await bounds('#phaser-stage,#inventory-toggle,#settings-toggle');
  await p.locator('#inventory-toggle').click();await p.locator('[data-inventory-tab="equipment"]').click();
  await p.waitForSelector('#inventory-content[data-contextual="1"]');assert.equal(await p.locator('.pack-slot:visible').count(),8);await bounds('.pack-slot,#inventory-resume');
  assert.ok(await p.locator('.context-bag').evaluate(e=>[...e.querySelectorAll('.pack-slot')].every(n=>{const a=n.getBoundingClientRect(),b=e.getBoundingClientRect();return a.top>=b.top-1&&a.bottom<=b.bottom+1&&a.left>=b.left-1&&a.right<=b.right+1;})));
  const size=await p.locator('#settings-dialog').boundingBox();if(!touch)assert.ok(size.width>=Math.min(width*.9,1400),JSON.stringify(size));
  const screenshot=(name)=>process.env.QA_REPORT_DIR?p.screenshot({path:path.join(process.env.QA_REPORT_DIR,name+'-'+width+'x'+height+'.png')}):Promise.resolve();
  if(process.env.QA_REPORT_DIR)fs.mkdirSync(process.env.QA_REPORT_DIR,{recursive:true});await screenshot('zero-pack');
  await p.locator('[data-pack-index="0"]').click();assert.match(await p.locator('.context-inspector').textContent(),/Presa/);await bounds('.context-inspector:visible');
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),PREVIEW_SAVE_KEY),before);
  await p.locator('[data-inventory-tab="journal"]').click();await p.waitForSelector('#inventory-content.game-page-root');
  const next=p.locator('#inventory-content + .game-pager button').last();
  if(await next.isVisible()&&await next.isEnabled()){const a=await p.locator('#inventory-content > :not(.game-offpage)').allTextContents();await next.click();const b=await p.locator('#inventory-content > :not(.game-offpage)').allTextContents();assert.notDeepEqual(a,b);assert.equal(await p.locator('#inventory-content').evaluate(e=>e.scrollTop),0);}
  await p.locator('[data-inventory-tab="equipment"]').click();await p.waitForSelector('#inventory-content[data-contextual="1"]');assert.equal(await p.locator('.pack-slot:visible').count(),8);await p.waitForFunction(()=>!document.querySelector('#inventory-content + .game-pager'));
  await p.locator('#inventory-resume').click();
  const v=await p.evaluate(()=>({x:scrollX,y:scrollY,w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight}));
  assert.ok(v.x===0&&v.y===0&&v.sw<=v.w+1&&v.sh<=v.h+1,JSON.stringify(v));assert.deepEqual(errors,[]);
  results.push({width,height,slots:8,unchangedSave:true,documentScroll:0});console.log('ZERO_SCROLL_VIEWPORT_OK',width,height);await ctx.close();
 }
 console.log('ZERO_SCROLL_INVENTORY_OK',JSON.stringify(results));if(process.env.QA_REPORT_DIR)fs.writeFileSync(path.join(process.env.QA_REPORT_DIR,'zero-scroll.json'),JSON.stringify(results,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
