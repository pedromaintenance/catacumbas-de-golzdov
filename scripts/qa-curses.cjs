'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const {PREVIEW_SAVE_KEY:key}=await import('../phaser-src/src/preview-save.js');
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const report=[];
 try{
 for(const [width,height,touch] of [[1366,768,false],[640,280,true],[360,640,true]]){
  const c=await browser.newContext({viewport:{width,height},screen:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
  await p.goto('http://127.0.0.1:4173/?authored=18&ui=1&mobileLaunch=1&entry=skip&renderer=canvas');await p.waitForSelector('#class-selection:not(.hidden)');
  const picker=p.locator('#curse-picker'),saved=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),key);
  assert.equal(await picker.getAttribute('data-curse-id'),'none');
  const cycle=()=>touch?picker.tap():p.keyboard.press('v');
  await cycle();assert.equal(await picker.getAttribute('data-curse-id'),'marrow-fast');
  await cycle();assert.equal(await picker.getAttribute('data-curse-id'),'silent-light');
  if(!touch){await p.keyboard.press('Shift+V');assert.equal(await picker.getAttribute('data-curse-id'),'marrow-fast');await cycle();}
  assert.equal(await picker.getAttribute('data-curse-id'),'silent-light');assert.equal(await saved(),null);
  const b=await picker.boundingBox();assert.ok(b&&b.x>=-1&&b.y>=-1&&b.x+b.width<=width+1&&b.y+b.height<=height+1,JSON.stringify(b));
  if(touch)await p.locator('[data-preview-class="vigia"]').first().tap();else await p.keyboard.press('1');
  await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)||'null')?.curseId==='silent-light',key);
  const before=await saved();assert.equal(before.turn,0);
  await p.evaluate(async()=>{await navigator.serviceWorker.ready;});await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await c.setOffline(true);await p.reload();await p.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');
  assert.deepEqual(await saved(),before);assert.deepEqual(errors,[]);
  report.push({width,height,curse:before.curseId,offline:true});console.log('CURSE_PICKER_OK',width,height);await c.close();
 }
 if(process.env.QA_REPORT_DIR){fs.mkdirSync(process.env.QA_REPORT_DIR,{recursive:true});fs.writeFileSync(path.join(process.env.QA_REPORT_DIR,'curse-picker.json'),JSON.stringify(report,null,2));}
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
