'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  for(const [width,height] of [[806,360],[640,280],[360,640],[568,260],[390,560]]){
   const c=await b.newContext({viewport:{width,height},screen:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
   const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
   await p.goto('http://127.0.0.1:4174/?authored=18&seed=77&entry=skip&renderer=canvas&mobileLaunch=1');
   await p.waitForSelector('#class-selection:not(.hidden)');
   await p.locator('[data-preview-class="vigia"]:not([data-loadout])').tap();await p.waitForSelector('#class-selection.hidden',{state:'attached'});
   const fixed=await p.evaluate(()=>{
    const selectors=['#phaser-stage','#inventory-toggle','#mobile-map','#mobile-journal','#settings-toggle',...['up','down','left','right','attack','skill0','skill1','wait','potion','interact'].map(x=>'button[data-preview-action="'+x+'"]')];
    return {height:innerHeight,scroll:document.scrollingElement.scrollHeight,rects:selectors.map(s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return {s,x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:r.width,h:r.height};})};
   });
   assert.ok(fixed.scroll<=height+1,JSON.stringify(fixed));for(const q of fixed.rects){assert.ok(q.x>=-1&&q.y>=-1&&q.right<=width+1&&q.bottom<=height+1&&q.w>=30&&q.h>=30,JSON.stringify(q));}
   await p.locator('#mobile-map').tap();await p.waitForSelector('#inventory-content[data-inventory-tab="map"]');await p.locator('#inventory-resume').tap();
   await p.locator('#mobile-journal').tap();await p.waitForSelector('#inventory-content[data-inventory-tab="journal"]');await p.locator('#inventory-resume').tap();
   await p.locator('#settings-toggle').tap();
   const next=p.locator('#settings-dialog .mobile-pager button').last();
   if(await next.isEnabled()){await next.tap();assert.ok(await p.locator('#settings-menu').evaluate(e=>e.scrollTop>0));}
   // Reach the panel using explicit page buttons; Playwright must not scroll it into view for us.
   const panel=p.locator('#settings-panels');
   for(let i=0;i<30;i++){
    const fits=await panel.evaluate(e=>{const r=e.getBoundingClientRect(),m=e.parentElement.getBoundingClientRect();return r.top>=m.top-1&&r.bottom<=m.bottom+1;});
    if(fits)break;
    assert.ok(await next.isEnabled(),'Settings panel not reachable by page controls');await next.tap();
   }
   assert.ok(await panel.evaluate(e=>{const r=e.getBoundingClientRect(),m=e.parentElement.getBoundingClientRect();return r.top>=m.top-1&&r.bottom<=m.bottom+1;}));
   await panel.tap();await p.waitForSelector('#settings-secondary:not([hidden])');assert.ok(await p.locator('#settings-secondary-body #expedition-details').isVisible());
   await p.locator('#settings-secondary-back').tap();
   const prev=p.locator('#settings-dialog .mobile-pager button').first();for(let i=0;i<30&&await prev.isEnabled();i++)await prev.tap();await p.locator('#settings-resume').tap();
   assert.equal(await p.evaluate(()=>scrollY),0);assert.deepEqual(errors,[]);
   console.log('MOBILE_HUD_OK',width,height,JSON.stringify(fixed.rects));
   if(process.env.QA_REPORT_DIR){const fs=require('node:fs'),path=require('node:path');fs.mkdirSync(process.env.QA_REPORT_DIR,{recursive:true});await p.screenshot({path:path.join(process.env.QA_REPORT_DIR,'mobile-hud-'+width+'x'+height+'.png')});}
   await c.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
