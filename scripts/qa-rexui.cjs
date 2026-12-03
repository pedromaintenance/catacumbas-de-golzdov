'use strict';
// Executar após build e servidor Vite preview na porta 4173.
// PLAYWRIGHT_MODULE pode apontar para instalação temporária fora do projeto.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
async function verifyFonts(page){
 const result=await page.evaluate(async()=>{
  const faces=[
   ['400 20px "Cinzel Decorative"','O osso ainda respira'],
   ['400 16px Alegreya','Ação, expedição, âmbar'],
   ['700 16px Alegreya','Vigia de Thargrid'],
   ['italic 400 16px Alegreya','Martelo Rúnico'],
   ['400 16px "Pixelify Sans"','0123456789'],
   ['400 16px "Noto Serif JP"','本光根夢']
  ];
  const counts=[];
  for(const [spec,chars] of faces){
   const loaded=await document.fonts.load(spec,chars);
   counts.push(loaded.filter(f=>f.status==='loaded').length);
  }
  await document.fonts.ready;
  const family=selector=>getComputedStyle(document.querySelector(selector)).fontFamily;
  return {counts,title:family('.masthead h1'),story:family('.note'),number:family('#run-floor'),tech:family('#skill0-button'),licenses:document.querySelectorAll('.font-credits a').length};
 });
 assert.deepEqual(result.counts,[1,1,1,1,1,4]);
 assert.match(result.title,/Cinzel Decorative/);
 assert.match(result.story,/Alegreya/);
 assert.match(result.number,/Pixelify Sans/);
 assert.match(result.tech,/Noto Serif JP/);
 assert.equal(result.licenses,4);
}
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const remote=[];page.on('request',req=>{if(!req.url().startsWith('http://127.0.0.1:4173/'))remote.push(req.url());});
  const url='http://127.0.0.1:4173/';
  await page.goto(url);
  await page.waitForSelector('#class-selection:not(.hidden)');
  await page.waitForSelector('#phaser-stage[data-lighting="webgl"]');
  assert.equal(await page.locator('.class-card strong .bone-icon').count(),3);
  assert.equal(await page.locator('[data-preview-action="attack"] .bone-icon').getAttribute('aria-hidden'),'true');
  assert.equal(await page.locator('[data-preview-action="attack"] .bone-icon path').count()>0,true);
  assert.equal(await page.getByRole('button',{name:'Atacar inimigo próximo',exact:true}).count(),1);
  assert.equal(await page.locator('.bone-credits').count(),1);
  await verifyFonts(page);
  await page.setViewportSize({width:320,height:568});
  assert.ok(await page.locator('[data-preview-class="vigia"]').isVisible());
  const fits=await page.locator('.class-card').evaluateAll(cards=>cards.every(c=>{const r=c.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1;}));
  assert.ok(fits,'cartas de classe ultrapassam a largura móvel');
  await page.setViewportSize({width:390,height:844});
  assert.equal(await page.locator('#phaser-stage').getAttribute('data-rexui'),null);
  await page.goto(url+'?rexui=1&seed=77');
  await page.waitForSelector('#phaser-stage[data-rexui="ready"]');
  await page.waitForSelector('#phaser-stage[data-lighting="webgl"]');
  await page.waitForSelector('#phaser-stage[data-rexui-visible="false"]');
  await page.locator('[data-preview-class="vigia"]').click();
  await page.waitForSelector('#phaser-stage[data-rexui-visible="true"]');
  assert.equal(await page.locator('#skill0-button .bone-icon').getAttribute('data-bone-glyph'),'hammer');
  assert.equal(await page.locator('#skill1-button .bone-icon').getAttribute('data-bone-glyph'),'shield');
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
  assert.equal(await page.locator('#skill0-button .bone-icon').getAttribute('data-bone-glyph'),'hammer');
  assert.equal(await page.locator('[data-preview-action="wait"] .bone-icon').count(),1);
  await verifyFonts(page);
  const license=await page.evaluate(async()=>{const r=await fetch('./font-licenses/noto-serif-jp.txt');return {ok:r.ok,text:await r.text()};});
  assert.ok(license.ok);assert.match(license.text,/SIL Open Font License/i);
  // Isolated contexts preserve the real save while exercising renderer fallback and opt-out.
  const fallback=await browser.newContext({viewport:{width:390,height:844}});
  const canvasPage=await fallback.newPage();
  canvasPage.on('pageerror',e=>errors.push(String(e)));
  await canvasPage.goto(url+'?renderer=canvas&seed=77');
  await canvasPage.waitForSelector('#phaser-stage[data-lighting="canvas"]');
  await canvasPage.locator('[data-preview-class="vigia"]').click();
  await canvasPage.locator('[data-preview-action="wait"]').click();
  await canvasPage.waitForFunction(()=>Number(document.getElementById('run-turn').textContent)===1);
  await canvasPage.goto(url+'?renderer=canvas&lighting=0&seed=77');
  await canvasPage.waitForSelector('#phaser-stage[data-lighting="off"]');
  assert.equal(Number(await canvasPage.locator('#run-turn').textContent()),1);
  await fallback.close();
  assert.deepEqual(remote,[]);
  assert.deepEqual(errors,[]);
  console.log('ATMOSPHERE_BROWSER_OK: filtro WebGL, Canvas, opt-out, turno e save.');
  console.log('TYPOGRAPHY_BROWSER_OK: 9 faces, kanji, 320px, licenças e offline.');
  console.log('BONE_ICONS_BROWSER_OK: SVG inline, classes, habilidades, acessibilidade e offline.');
  console.log('REXUI_BROWSER_OK: default sem piloto; classe e modal; ação e save; reload offline.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
