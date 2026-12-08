'use strict';
// Independent evidence suite: no new runtime deps, no external assets.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const axePath=require.resolve(process.env.AXE_MODULE||'axe-core');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const dir=process.env.QA_REPORT_DIR||path.join(process.cwd(),'qa-report');
fs.mkdirSync(dir,{recursive:true});
const url='http://127.0.0.1:4173/?seed=77&renderer=canvas&entry=skip';
const report={viewportCases:[],screenshots:[],audits:[],errors:[],remote:[]};
const write=()=>fs.writeFileSync(path.join(dir,'browser-report.json'),JSON.stringify(report,null,2));
const blockingRules=new Set(['button-name','aria-dialog-name','html-has-lang']);
async function snapshot(page,name,selector=null){
 await page.evaluate(()=>document.fonts.ready);
 const target=selector?page.locator(selector):page;
 const bytes=await target.screenshot({path:path.join(dir,name+'.png'),animations:'disabled',caret:'hide'});
 report.screenshots.push({name,sha256:crypto.createHash('sha256').update(bytes).digest('hex')});write();return bytes;
}
async function audit(page,name){
 await page.addScriptTag({path:axePath});
 const result=await page.evaluate(async()=>window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}));
 const violations=result.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}));
 report.audits.push({name,violations,passes:result.passes.length,incomplete:result.incomplete.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))});write();
 assert.deepEqual(violations.filter(v=>blockingRules.has(v.id)),[],name+': regras bloqueantes de nomes e idioma');
}
function monitor(p){p.on('pageerror',e=>report.errors.push(String(e)));p.on('request',req=>{const u=new URL(req.url());if(u.origin!=='http://127.0.0.1:4173'||!['http:','blob:'].includes(u.protocol))report.remote.push(req.url());});}
(async()=>{
 const {initialPreviewRun}=await import('../phaser-src/src/preview-engine.js');
 const {PREVIEW_SAVE_KEY}=await import('../phaser-src/src/preview-save.js');
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  for(const [width,height,touch] of [[1280,720,false],[844,390,true],[640,360,true]]){
   const name=width+'x'+height,ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1,reducedMotion:'reduce'});
   const p=await ctx.newPage();monitor(p);
   await p.goto(url);await p.waitForSelector('#class-selection:not(.hidden)');
   await snapshot(p,name+'-classes');await audit(p,name+'-classes');
   await p.locator('[data-preview-class="vigia"]')[touch?'tap':'click']();
   await p.waitForSelector('#class-selection.hidden',{state:'attached'});
   await p.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');
   await snapshot(p,name+'-mapa');await audit(p,name+'-mapa');
   const attack=await p.locator('[data-preview-action="attack"]').boundingBox();
   assert.ok(attack&&attack.x>=-1&&attack.y>=-1&&attack.x+attack.width<=width+1&&attack.y+attack.height<=height+1,name+' ataque fora da tela');
   const before=Number(await p.locator('#run-turn').textContent());
   if(touch)await p.locator('[data-preview-action="wait"]').tap();
   else{await p.locator('#play-surface').focus();await p.keyboard.press('1');}
   await p.waitForFunction(n=>Number(document.getElementById('run-turn').textContent)===n+1,before);
   await p.locator('#settings-toggle')[touch?'tap':'click']();await p.waitForSelector('#settings-dialog[open]');
   await snapshot(p,name+'-configuracoes');await audit(p,name+'-configuracoes');
   const focused=await p.evaluate(()=>document.activeElement?.id);assert.equal(focused,'settings-resume');
   if(!touch){await p.keyboard.press('Tab');assert.ok(await p.evaluate(()=>document.getElementById('settings-dialog').contains(document.activeElement)));}
   await p.locator('#settings-resume')[touch?'tap':'click']();
   await p.waitForFunction(()=>document.activeElement?.id==='play-surface');
   const inventorySave=await p.evaluate(k=>localStorage.getItem(k),PREVIEW_SAVE_KEY);
   await p.locator('#settings-toggle')[touch?'tap':'click']();await p.locator('#settings-inventory')[touch?'tap':'click']();
   await p.waitForSelector('#inventory-content[data-inventory-tab="character"]');
   await snapshot(p,name+'-ficha');await audit(p,name+'-ficha');
   for(const tab of ['equipment','skills','journal','map']){
    await p.locator('[data-inventory-tab="'+tab+'"]')[touch?'tap':'click']();
    await p.waitForSelector('#inventory-content[data-inventory-tab="'+tab+'"]');
    if(tab==='map'){assert.equal(await p.locator('canvas.inventory-map').count(),1);await snapshot(p,name+'-minimapa');}
   }
   await p.locator('#inventory-resume')[touch?'tap':'click']();await p.waitForFunction(()=>document.activeElement?.id==='play-surface');
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),PREVIEW_SAVE_KEY),inventorySave);
   if(!touch){
    await p.locator('#settings-toggle').click();await p.locator('#settings-panels').click();
    await p.locator('#heirloom-panel').evaluate(e=>{e.open=true;});await p.locator('#heirloom-panel').scrollIntoViewIfNeeded();
    await snapshot(p,name+'-equipamento','#heirloom-panel');await audit(p,name+'-equipamento');
   }
   const saved=await p.evaluate(k=>localStorage.getItem(k),PREVIEW_SAVE_KEY);
   await p.evaluate(async()=>{await navigator.serviceWorker.ready;});await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
   await ctx.setOffline(true);await p.reload();await p.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),PREVIEW_SAVE_KEY),saved);
   report.viewportCases.push({name,touch,oneTurn:true,focusRestored:true,offlineSave:true});write();await ctx.close();
  }
  // Real default entry, new run, cancel replacement, exact continuation, offline title.
  const ec=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const ep=await ec.newPage();monitor(ep);const entryUrl=url.replace('&entry=skip','');
  await ep.goto(entryUrl);await ep.waitForSelector('#entry-dialog[open]');
  assert.equal(await ep.locator('#entry-continue').isDisabled(),true);
  await snapshot(ep,'844x390-titulo');await audit(ep,'titulo');
  await ep.locator('#entry-new').tap();await ep.waitForSelector('#class-selection:not(.hidden)');
  assert.equal(await ep.locator('.class-portrait').count(),3);
  await ep.locator('[data-preview-class="vigia"]').tap();await ep.waitForSelector('#class-selection.hidden',{state:'attached'});
  await ep.waitForSelector('#context-tutorial:not([hidden])');
  const firstSave=await ep.evaluate(k=>localStorage.getItem(k),PREVIEW_SAVE_KEY);assert.ok(firstSave);
  await ep.locator('#settings-toggle').tap();await ep.locator('#settings-main-menu').tap();await ep.waitForSelector('#entry-dialog[open]');
  await ep.locator('#entry-new').tap();await ep.locator('#class-back').tap();await ep.waitForSelector('#entry-dialog[open]');
  assert.equal(await ep.evaluate(k=>localStorage.getItem(k),PREVIEW_SAVE_KEY),firstSave);
  await ep.locator('#entry-chronicles').tap();await ep.waitForSelector('#entry-page:not([hidden])');await ep.locator('#entry-back').tap();
  await ep.locator('#entry-credits').tap();await ep.waitForSelector('#entry-page:not([hidden])');await ep.locator('#entry-back').tap();
  await ep.locator('#entry-settings').tap();await ep.waitForSelector('#settings-dialog[open]');await ep.locator('#settings-resume').tap();
  await ep.waitForFunction(()=>document.activeElement?.id==='entry-continue');
  await ep.locator('#entry-continue').tap();await ep.waitForSelector('#entry-dialog:not([open])',{state:'attached'});
  assert.equal(await ep.evaluate(k=>localStorage.getItem(k),PREVIEW_SAVE_KEY),firstSave);
  await ep.evaluate(async()=>{await navigator.serviceWorker.ready;});await ep.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await ec.setOffline(true);await ep.reload();await ep.waitForSelector('#entry-dialog[open]');await ep.locator('#entry-continue').tap();
  assert.equal(await ep.evaluate(k=>localStorage.getItem(k),PREVIEW_SAVE_KEY),firstSave);
  await ec.close();
  // Continue a saved pending choice on desktop, without automatically resolving it.
  const pc=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'});
  const pending=initialPreviewRun(88,2,'arcanista');pending.pendingRelicOffer={source:'relicario',offers:['ash','omen'],selection:null,removing:[]};
  await pc.addInitScript(({k,v})=>{if(!localStorage.getItem(k))localStorage.setItem(k,v);},{k:PREVIEW_SAVE_KEY,v:JSON.stringify(pending)});
  const pp=await pc.newPage();monitor(pp);await pp.goto(entryUrl);await pp.waitForSelector('#entry-dialog[open]');
  const beforePending=await pp.evaluate(k=>localStorage.getItem(k),PREVIEW_SAVE_KEY);
  await pp.locator('#entry-continue').focus();await pp.keyboard.press('Enter');await pp.waitForSelector('#item-selection:not(.hidden)');
  assert.equal(await pp.evaluate(k=>localStorage.getItem(k),PREVIEW_SAVE_KEY),beforePending);await pc.close();
  console.log('FIRST_NAME_BROWSER_OK: título, nova expedição, cancelamento, crônicas, créditos, configurações, tutorial, continuar e offline.');
  // Backup round-trip, rejection and explicit confirmation through title.
  const bc=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce',acceptDownloads:true});
  const bp=await bc.newPage();monitor(bp);
  const br=initialPreviewRun(77,1,'vigia'),other=initialPreviewRun(88,3,'arcanista');
  await bc.addInitScript(({k,v})=>{if(!localStorage.getItem(k))localStorage.setItem(k,v);},{k:PREVIEW_SAVE_KEY,v:JSON.stringify(br)});
  await bp.goto(entryUrl);await bp.waitForSelector('#entry-dialog[open]');const beforeBackup=await bp.evaluate(k=>localStorage.getItem(k),PREVIEW_SAVE_KEY);
  await bp.locator('#entry-backups').click();await bp.waitForSelector('#backup-export');
  const dl=bp.waitForEvent('download');await bp.locator('#backup-export').click();const downloaded=await dl;assert.equal(downloaded.suggestedFilename(),'golzdov-phaser-backup.json');
  const contents=JSON.parse(fs.readFileSync(await downloaded.path(),'utf8'));assert.equal(contents.game,'CATACUMBAS_DE_GOLZDOV_PHASER');assert.deepEqual(contents.run,JSON.parse(beforeBackup));
  await bp.locator('#backup-file').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"version":999}')});
  await bp.waitForFunction(()=>document.getElementById('backup-message').textContent.includes('rejeitado'));assert.equal(await bp.locator('#backup-confirm').isDisabled(),true);
  const replacement=JSON.stringify({...contents,run:other});
  await bp.locator('#backup-file').setInputFiles({name:'valid.json',mimeType:'application/json',buffer:Buffer.from(replacement)});
  await bp.waitForFunction(()=>!document.getElementById('backup-confirm').disabled);assert.equal(await bp.evaluate(k=>localStorage.getItem(k),PREVIEW_SAVE_KEY),beforeBackup);
  await bp.locator('#backup-cancel').click();assert.equal(await bp.evaluate(k=>localStorage.getItem(k),PREVIEW_SAVE_KEY),beforeBackup);
  await bp.locator('#backup-file').setInputFiles({name:'valid.json',mimeType:'application/json',buffer:Buffer.from(replacement)});
  await bp.waitForFunction(()=>!document.getElementById('backup-confirm').disabled);
  await Promise.all([bp.waitForNavigation(),bp.locator('#backup-confirm').click()]);await bp.waitForSelector('#entry-dialog[open]');
  assert.equal(await bp.evaluate(k=>JSON.parse(localStorage.getItem(k)).hero.classId,PREVIEW_SAVE_KEY),'arcanista');
  await bp.locator('#entry-backups').click();await bp.locator('#backup-recovery').click();await bp.waitForFunction(()=>!document.getElementById('backup-confirm').disabled);
  await Promise.all([bp.waitForNavigation(),bp.locator('#backup-confirm').click()]);await bp.waitForSelector('#entry-dialog[open]');
  assert.equal(await bp.evaluate(k=>JSON.parse(localStorage.getItem(k)).hero.classId,PREVIEW_SAVE_KEY),'vigia');
  await bc.close();console.log('PRESERVED_NAME_BROWSER_OK: download, rejeição, cancelamento, confirmação, recuperação.');
  for(const state of ['relic','death','decision']){
   const run=initialPreviewRun(77,state==='decision'?5:1,'vigia');
   if(state==='relic')run.pendingRelicOffer={source:'relicario',offers:['ash','omen'],selection:null,removing:[]};
   if(state==='death'){run.hero.hp=0;run.over=true;run.previewOutcome='death';}
   if(state==='decision'){run.bossDown=true;run.over=true;run.pendingFinalChoice=true;run.previewOutcome='decision';}
   const ctx=await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1,reducedMotion:'reduce'});
   await ctx.addInitScript(({k,v})=>{if(!localStorage.getItem(k))localStorage.setItem(k,v);},{k:PREVIEW_SAVE_KEY,v:JSON.stringify(run)});
   const p=await ctx.newPage();monitor(p);await p.goto(url);
   await p.waitForSelector(state==='relic'?'#item-selection:not(.hidden)':'#run-ending:not(.hidden)');
   await snapshot(p,'1280x720-'+state);await audit(p,state);
   if(state==='decision'){
    await p.locator('[data-preview-ending="luz"]').click();
    await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.previewOutcome==='luz',PREVIEW_SAVE_KEY);
    await snapshot(p,'1280x720-vitoria');
   }
   await ctx.close();
  }
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.remote,[]);
  console.log('BONE_CRUCIBLE_BROWSER_OK: '+report.screenshots.length+' screenshots, '+report.audits.length+' scans, 3 viewports, save offline.');
 }finally{write();await browser.close();}
})().catch(e=>{report.failure=String(e.stack||e);write();console.error(e);process.exitCode=1;});
