'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const {initialPreviewRun}=await import('../phaser-src/src/preview-engine.js'),{PREVIEW_SAVE_KEY:key}=await import('../phaser-src/src/preview-save.js');
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const report=[];
 try{
 for(const [width,height,touch] of [[1366,768,false],[640,280,true],[360,640,true]]){
  const c=await browser.newContext({viewport:{width,height},screen:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
  const r=initialPreviewRun(77,1,'vigia',{spoils:true});r.enemies=[];r.items=[];
  await c.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key,value:JSON.stringify(r)});
  await p.goto('http://127.0.0.1:4173/?authored=18&ui=1&mobileLaunch=1&entry=skip&renderer=canvas');await p.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');
  const before=await p.evaluate(k=>localStorage.getItem(k),key);
  const frame=async()=>{await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));};
  const inside=async loc=>{const b=await loc.boundingBox();assert.ok(b&&b.width>0&&b.height>0&&b.x>=-1&&b.y>=-1&&b.x+b.width<=width+1&&b.y+b.height<=height+1,JSON.stringify({box:b,width,height}));};
  const seek=async(root,target)=>{
   const loc=p.locator(target);await p.waitForSelector(root+'.game-page-root');await frame();
   const prev=p.locator(root+' + .game-pager button').first(),next=p.locator(root+' + .game-pager button').last();
   for(let i=0;i<100&&await prev.isVisible()&&await prev.isEnabled();i++)await prev.click();
   for(let i=0;i<100;i++){
    if(await loc.isVisible()){await inside(loc);return loc;}
    if(!await next.isVisible()||!await next.isEnabled())break;await next.click();
   }
   throw Error('Unreachable '+target+' in '+root+' at '+width+'x'+height);
  };
  const zero=async()=>{const v=await p.evaluate(()=>({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,x:scrollX,y:scrollY}));assert.ok(v.sw<=v.w+1&&v.sh<=v.h+1&&v.x===0&&v.y===0,JSON.stringify(v));};
  await p.locator('#settings-toggle').click();await p.waitForSelector('#settings-dialog[open]');
  for(const id of ['settings-resume','settings-fx','settings-audio-master','settings-audio-sfx','settings-audio-music','settings-audio-mute','settings-inventory','settings-main-menu','settings-panels','settings-help','settings-restart'])await seek('#settings-menu','#'+id);
  await (await seek('#settings-menu','#settings-panels')).click();
  await p.waitForSelector('#settings-secondary:not([hidden])');await inside(p.locator('#settings-secondary-back'));
  await (await seek('#settings-secondary-body','#chronicle-toggle')).click();await frame();
  assert.equal(await p.locator('#chronicle-toggle').getAttribute('aria-expanded'),'true');await zero();
  await p.locator('#settings-secondary-back').click();
  await (await seek('#settings-menu','#settings-help')).click();await p.waitForSelector('#settings-secondary:not([hidden])');
  await (await seek('#settings-secondary-body','#install-preview')).isEnabled();await inside(p.locator('#settings-secondary-back'));await zero();
  await p.locator('#settings-secondary-back').click();
  await (await seek('#settings-menu','#settings-main-menu')).click();await p.waitForSelector('#entry-dialog[open]');
  await (await seek('#entry-menu','#entry-backups')).click();await p.waitForSelector('#entry-page:not([hidden])');
  for(const id of ['backup-export','backup-pick','backup-recovery','backup-checkpoint','backup-confirm','backup-cancel'])await seek('#entry-page-body','#'+id);
  await inside(p.locator('#entry-back'));await zero();await p.locator('#entry-back').click();
  await (await seek('#entry-menu','#entry-continue')).click();await p.waitForSelector('#entry-dialog:not([open])',{state:'attached'});
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),before);assert.deepEqual(errors,[]);
  report.push({width,height,settings:11,backupControls:6,chronicles:true,help:true,saveUnchanged:true});console.log('INTERFACE_QA_OK',width,height);await c.close();
 }
 if(process.env.QA_REPORT_DIR){fs.mkdirSync(process.env.QA_REPORT_DIR,{recursive:true});fs.writeFileSync(path.join(process.env.QA_REPORT_DIR,'interface-qa.json'),JSON.stringify(report,null,2));}
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
