'use strict';
// Executar após build e servidor Vite preview na porta 4173.
// PLAYWRIGHT_MODULE pode apontar para instalação temporária fora do projeto.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const url='http://127.0.0.1:4173/';
  await page.goto(url);
  await page.waitForSelector('#class-selection:not(.hidden)');
  assert.equal(await page.locator('#phaser-stage').getAttribute('data-rexui'),null);
  await page.goto(url+'?rexui=1&seed=77');
  await page.waitForSelector('#phaser-stage[data-rexui="ready"]');
  await page.waitForSelector('#phaser-stage[data-rexui-visible="false"]');
  await page.locator('[data-preview-class="vigia"]').click();
  await page.waitForSelector('#phaser-stage[data-rexui-visible="true"]');
  const before=Number(await page.locator('#run-turn').textContent());
  await page.locator('[data-preview-action="wait"]').click();
  await page.waitForFunction(n=>Number(document.getElementById('run-turn').textContent)===n+1,before);
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForSelector('#phaser-stage[data-rexui="ready"]');
  await page.waitForSelector('#phaser-stage[data-rexui-visible="true"]');
  assert.equal(Number(await page.locator('#run-turn').textContent()),before+1);
  assert.deepEqual(errors,[]);
  console.log('REXUI_BROWSER_OK: default sem piloto; classe e modal; ação e save; reload offline.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
