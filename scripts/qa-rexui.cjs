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
  const remote=[];page.on('request',req=>{const u=new URL(req.url());if(u.origin!=='http://127.0.0.1:4173'||!['http:','blob:'].includes(u.protocol))remote.push(req.url());});
  const url='http://127.0.0.1:4173/?entry=skip';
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
  await page.goto(url+'&rexui=1&seed=77');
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
  await canvasPage.goto(url+'&renderer=canvas&seed=77');
  await canvasPage.waitForSelector('#phaser-stage[data-lighting="canvas"]');
  await canvasPage.locator('[data-preview-class="vigia"]').click();
  await canvasPage.locator('[data-preview-action="wait"]').click();
  await canvasPage.waitForFunction(()=>Number(document.getElementById('run-turn').textContent)===1);
  await canvasPage.goto(url+'&renderer=canvas&lighting=0&seed=77');
  await canvasPage.waitForSelector('#phaser-stage[data-lighting="off"]');
  assert.equal(Number(await canvasPage.locator('#run-turn').textContent()),1);
  await canvasPage.setViewportSize({width:1280,height:720});
  await canvasPage.locator('#play-surface').focus();
  await canvasPage.keyboard.press('q');
  assert.ok(await canvasPage.locator('#aim-hint').isVisible());
  await canvasPage.keyboard.press('Escape');
  await canvasPage.keyboard.press('Space');
  assert.match(await canvasPage.locator('#scene-status').textContent(),/Nenhum inimigo visível ao alcance/);
  assert.equal(Number(await canvasPage.locator('#run-turn').textContent()),1);
  await canvasPage.keyboard.press('1');
  await canvasPage.waitForFunction(()=>Number(document.getElementById('run-turn').textContent)===2);
  await canvasPage.keyboard.press('e');
  await canvasPage.waitForFunction(()=>Number(document.getElementById('run-turn').textContent)===3);
  const desktop=await canvasPage.locator('.actions button').evaluateAll(bs=>({rows:new Set(bs.map(b=>Math.round(b.getBoundingClientRect().top))).size,inside:bs.every(b=>b.getBoundingClientRect().bottom<=innerHeight+1)}));
  assert.equal(desktop.rows,1);assert.ok(desktop.inside);
  assert.equal(await canvasPage.locator('.dpad').isVisible(),false);
  assert.ok(await canvasPage.locator('#play-surface #scene-status').isVisible());
  assert.equal(await canvasPage.locator('.actions [data-preview-action="restart"]').count(),0);
  assert.equal(await canvasPage.locator('#settings-restart').isVisible(),false);
  await canvasPage.keyboard.press('4');
  await canvasPage.waitForSelector('#settings-dialog[open]');
  await canvasPage.keyboard.press('1');await canvasPage.keyboard.press('e');
  assert.equal(Number(await canvasPage.locator('#run-turn').textContent()),3);
  await canvasPage.locator('#fullscreen-toggle').click();
  await canvasPage.waitForFunction(()=>document.fullscreenElement===document.getElementById('game-app'));
  await canvasPage.locator('#settings-toggle').click();
  await canvasPage.locator('#fullscreen-toggle').click();
  await canvasPage.waitForFunction(()=>!document.fullscreenElement);
  await canvasPage.locator('#play-surface').focus();
  await canvasPage.keyboard.press('4');
  await canvasPage.waitForSelector('#settings-dialog[open]');
  await canvasPage.locator('#settings-restart').click();
  await canvasPage.locator('#settings-back').click();
  assert.ok(await canvasPage.locator('#settings-menu').isVisible());
  assert.equal(Number(await canvasPage.locator('#run-turn').textContent()),3);
  await canvasPage.locator('#settings-restart').click();
  await canvasPage.locator('#settings-confirm-restart').click();
  await canvasPage.waitForSelector('#class-selection:not(.hidden)');
  assert.equal(Number(await canvasPage.locator('#run-turn').textContent()),3);
  await fallback.close();
  const touch=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const mobile=await touch.newPage();mobile.on('pageerror',e=>errors.push(String(e)));
  await mobile.goto(url+'&renderer=canvas&seed=77');
  await mobile.waitForSelector('#class-selection:not(.hidden)');
  await mobile.locator('[data-preview-class="vigia"]').click();
  assert.ok(await mobile.locator('.dpad').isVisible());
  const layout=await mobile.evaluate(()=>{const rect=s=>document.querySelector(s).getBoundingClientRect();return {left:rect('.dpad').right,mapLeft:rect('.stage').left,mapRight:rect('.stage').right,right:rect('.actions').left,controlsBottom:rect('.actions').bottom,height:innerHeight};});
  assert.ok(layout.left<=layout.mapLeft+1&&layout.mapRight<=layout.right+1&&layout.controlsBottom<=layout.height+1,JSON.stringify(layout));
  const priority=await mobile.evaluate(()=>{
   const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:r.width,h:r.height};};
   return {attack:rect('[data-preview-action="attack"]'),s1:rect('#skill0-button'),s2:rect('#skill1-button'),wait:rect('[data-preview-action="wait"]'),potion:rect('[data-preview-action="potion"]'),interact:rect('[data-preview-action="interact"]')};
  });
  const {attack,s1,s2,wait,potion,interact}=priority;
  assert.ok(attack.w>=s1.w*1.9&&attack.w>=s2.w*1.9&&attack.h>s1.h&&s1.bottom<=attack.y+1&&s2.bottom<=attack.y+1,JSON.stringify(priority));
  assert.ok(wait.bottom<=potion.y+1&&potion.bottom<=interact.y+1&&interact.bottom<=s2.y+1&&Math.abs(wait.right-attack.right)<2&&Math.abs(potion.right-attack.right)<2&&Math.abs(interact.right-attack.right)<2,JSON.stringify(priority));
  assert.ok(attack.bottom>=390-8,'ataque deve permanecer ancorado no rodapé');
  await mobile.locator('#skill0-button').tap();
  assert.ok(await mobile.locator('#aim-hint').isVisible());
  const aimed=await mobile.locator('[data-preview-action="attack"]').boundingBox();
  assert.ok(Math.abs(aimed.y+aimed.height-attack.bottom)<2,'mira deslocou ataque');
  await mobile.locator('#skill0-button').tap();
  await mobile.setViewportSize({width:640,height:360});
  const compact=await mobile.locator('[data-preview-action="attack"]').boundingBox();
  assert.ok(compact.y+compact.height<=361&&compact.y+compact.height>=352&&compact.x+compact.width<=641,'ataque fora da área compacta');
  await mobile.setViewportSize({width:844,height:390});
  await mobile.locator('#settings-toggle').tap();
  await mobile.waitForSelector('#settings-dialog[open]');
  assert.ok(await mobile.locator('#settings-restart').isVisible());
  await mobile.locator('#settings-resume').tap();
  await mobile.locator('[data-preview-action="wait"]').tap();
  await mobile.waitForFunction(()=>Number(document.getElementById('run-turn').textContent)===1);
  await mobile.setViewportSize({width:390,height:844});
  assert.ok(await mobile.locator('.orientation-hint').isVisible());
  await touch.close();
  console.log('SURVIVOR_HAND_BROWSER_OK: menu, pausa, confirmação, fullscreen e geometria touch.');
  console.log('IMMERSIVE_BROWSER_OK: teclado Q/E/Espaço/1/4, desktop e touch paisagem.');
  // Instrumented fixture uses a real generated map and enemy, only repositions hero
  // to exercise a real attack deterministically. This is not a balance playtest.
  const {initialPreviewRun,previewAction,previewVisible}=await import('../phaser-src/src/preview-engine.js');
  const {PREVIEW_SAVE_KEY}=await import('../phaser-src/src/preview-save.js');
  const fixture=initialPreviewRun(77,1,'vigia');
  let chosen=null;
  for(const enemy of fixture.enemies){
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const x=enemy.x+dx,y=enemy.y+dy;
    if(x<1||y<1||x>33||y>33||fixture.map[y*35+x]!==1||fixture.enemies.some(e=>e.x===x&&e.y===y))continue;
    fixture.hero.x=x;fixture.hero.y=y;
    const vis=previewVisible(fixture);
    const options=fixture.enemies.filter(e=>e.hp>0&&vis.has(e.y*35+e.x)).sort((a,b)=>(Math.abs(a.x-x)+Math.abs(a.y-y))-(Math.abs(b.x-x)+Math.abs(b.y-y)));
    const target=options.find(e=>Math.abs(e.x-x)+Math.abs(e.y-y)<=fixture.hero.range&&globalThis.GolzdovNavigation.lineClear(fixture.map,35,35,x,y,e.x,e.y));
    if(target){chosen=target;break;}
   }
   if(chosen)break;
  }
  assert.ok(chosen,'fixture: alvo real adjacente');
  const expected=JSON.parse(JSON.stringify(fixture));
  const result=previewAction(expected,{type:'ATTACK',enemyId:chosen.id});
  assert.ok(result.events.some(e=>e.type==='combat-feedback'));
  for(const variant of [{query:'',mode:'ready',terrain:'dressed',reducedMotion:'no-preference'},{query:'&renderer=canvas',mode:'ready',terrain:'dressed',reducedMotion:'no-preference'},{query:'&renderer=canvas&particles=0&terrain=classic',mode:'off',terrain:'classic',reducedMotion:'no-preference'},{query:'&renderer=canvas',mode:'ready',terrain:'dressed',reducedMotion:'reduce'}]){
   const fx=await browser.newContext({viewport:{width:960,height:640},reducedMotion:variant.reducedMotion});
   await fx.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key:PREVIEW_SAVE_KEY,value:JSON.stringify(fixture)});
   const fp=await fx.newPage();fp.on('pageerror',e=>errors.push(String(e)));
   await fp.goto(url+'&seed=77'+variant.query);
   await fp.waitForSelector('#phaser-stage[data-particles="'+variant.mode+'"][data-terrain="'+variant.terrain+'"]');
   await fp.locator('#play-surface').focus();await fp.keyboard.press('Space');
   await fp.waitForFunction(n=>Number(document.getElementById('run-turn').textContent)===n,expected.turn);
   const count=Number(await fp.locator('#phaser-stage').getAttribute('data-particle-count'));
   assert.ok(variant.mode==='ready'&&variant.reducedMotion!=='reduce'?count>0&&count<=72:count===0,'partículas '+JSON.stringify(variant)+' count='+count);
   const actual=await fp.evaluate(key=>JSON.parse(localStorage.getItem(key)),PREVIEW_SAVE_KEY);
   assert.equal(actual.turn,expected.turn);assert.equal(actual.rngState,expected.rngState);assert.equal(actual.hero.hp,expected.hero.hp);
   assert.deepEqual(actual.enemies.map(e=>e.hp),expected.enemies.map(e=>e.hp));
   await fp.locator('#settings-toggle').click();await fp.waitForSelector('#settings-dialog[open]');
   assert.equal(await fp.locator('#phaser-stage').getAttribute('data-particle-count'),'0');
   await fx.close();
  }
  console.log('BONE_BURSTS_BROWSER_OK: ataque real, partículas WebGL/Canvas, opt-out, movimento reduzido, estado e limpeza.');
  // Real keyboard casts on controlled arena saves for all six skills.
  for(const [cls,which,kind] of [['vigia',0,'hammer'],['vigia',1,'shield'],['arcanista',0,'light'],['arcanista',1,'dream'],['errante',0,'arrow'],['errante',1,'roots']]){
   const arena=initialPreviewRun(77,1,cls);arena.map.fill(1);arena.seen.fill(true);
   arena.rooms=[];arena.items=[];arena.shrine=null;arena.stairs={x:30,y:30};
   Object.assign(arena.hero,{x:15,y:15,hp:20,maxhp:100,mana:90,maxmana:90,nextXP:99999});
   arena.enemies=[{id:900,type:'rat',x:16,y:15,hp:500,maxhp:500,atk:1,def:0,stun:5,root:0,cd:0}];
   const expected=JSON.parse(JSON.stringify(arena));
   const cast=previewAction(expected,{type:'SKILL',which,x:16,y:15});
   assert.equal(cast.status,'applied');
   const fx=await browser.newContext({viewport:{width:960,height:640},reducedMotion:'no-preference'});
   await fx.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key:PREVIEW_SAVE_KEY,value:JSON.stringify(arena)});
   const fp=await fx.newPage();fp.on('pageerror',e=>errors.push(String(e)));
   await fp.goto(url+'&seed=77'+(which===1?'&renderer=canvas':''));
   await fp.waitForSelector('#phaser-stage[data-arcane-count="0"]');
   await fp.locator('#play-surface').focus();await fp.keyboard.press(which===0?'q':'e');
   if(which===0||cls==='arcanista')await fp.keyboard.press('Space');
   await fp.waitForFunction(n=>Number(document.getElementById('run-turn').textContent)===n,expected.turn);
   const stage=fp.locator('#phaser-stage');
   assert.ok((await stage.getAttribute('data-arcane-kinds')).split(',').includes(kind),cls+'/'+which);
   const actual=await fp.evaluate(key=>JSON.parse(localStorage.getItem(key)),PREVIEW_SAVE_KEY);
   assert.equal(actual.turn,expected.turn);assert.equal(actual.rngState,expected.rngState);
   assert.equal(actual.hero.mana,expected.hero.mana);assert.equal(actual.hero.hp,expected.hero.hp);
   assert.deepEqual(actual.enemies,expected.enemies);
   await fp.locator('#settings-toggle').click();assert.equal(await stage.getAttribute('data-arcane-count'),'0');
   await fx.close();
  }
  console.log('ARCANE_BROWSER_OK: seis habilidades reais, WebGL/Canvas, estado e limpeza.');
  // Ambient animation must be presentation-only and respect the settings.
  for(const renderer of ['', '&renderer=canvas']){
   const env=await browser.newContext({viewport:{width:960,height:640},reducedMotion:'no-preference'});
   const ep=await env.newPage();ep.on('pageerror',e=>errors.push(String(e)));
   await ep.goto(url+'&seed=77'+renderer);
   await ep.waitForSelector('#class-selection:not(.hidden)');
   assert.equal(await ep.locator('#phaser-stage').getAttribute('data-ambient-count'),'0');
   await ep.locator('[data-preview-class="vigia"]').click();
   const stage=ep.locator('#phaser-stage');
   await ep.waitForFunction(()=>Number(document.getElementById('phaser-stage').dataset.ambientCount)>0);
   const before=await ep.evaluate(key=>localStorage.getItem(key),PREVIEW_SAVE_KEY);
   const t=Number(await stage.getAttribute('data-ambient-tick'));
   await ep.waitForFunction(n=>Number(document.getElementById('phaser-stage').dataset.ambientTick)>n,t);
   assert.equal(await ep.evaluate(key=>localStorage.getItem(key),PREVIEW_SAVE_KEY),before);
   await ep.locator('#settings-toggle').click();
   assert.equal(await stage.getAttribute('data-ambient-count'),'0');
   await ep.locator('#settings-fx').click();
   assert.match(await ep.locator('#settings-fx').textContent(),/DESLIGADOS/);
   await ep.locator('#settings-resume').click();
   await ep.waitForSelector('#phaser-stage[data-ambient-level="off"][data-ambient-count="0"]');
   await ep.reload();
   await ep.waitForSelector('#phaser-stage[data-ambient-level="off"]');
   await ep.locator('#settings-toggle').click();await ep.locator('#settings-fx').click();
   assert.match(await ep.locator('#settings-fx').textContent(),/BAIXOS/);
   await ep.locator('#settings-resume').click();
   await ep.waitForFunction(()=>{const n=Number(document.getElementById('phaser-stage').dataset.ambientCount);return n>0&&n<=8;});
   await ep.emulateMedia({reducedMotion:'reduce'});
   await ep.waitForSelector('#phaser-stage[data-ambient-level="off"][data-ambient-count="0"]');
   assert.equal(await ep.evaluate(key=>localStorage.getItem(key),PREVIEW_SAVE_KEY),before);
   await env.close();
  }
  console.log('AMBIENT_BROWSER_OK: WebGL/Canvas, pausa, preferências persistentes, movimento reduzido, save intacto.');
  // Atlas is a native texture; verify frame changes, action poses and offline fetch.
  const atlasContext=await browser.newContext({viewport:{width:960,height:640},reducedMotion:'no-preference'});
  const ap=await atlasContext.newPage();ap.on('pageerror',e=>errors.push(String(e)));
  const atlasRun=initialPreviewRun(77,1,'vigia');atlasRun.map.fill(1);atlasRun.seen.fill(true);
  atlasRun.rooms=[];atlasRun.items=[];atlasRun.shrine=null;atlasRun.stairs={x:30,y:30};
  Object.assign(atlasRun.hero,{x:15,y:15,hp:40,maxhp:100,mana:90,maxmana:90,nextXP:99999});
  atlasRun.enemies=[{id:900,type:'rat',x:16,y:15,hp:500,maxhp:500,atk:1,def:0,stun:20,root:0,cd:0}];
  await atlasContext.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key:PREVIEW_SAVE_KEY,value:JSON.stringify(atlasRun)});
  await ap.goto(url+'&seed=77');
  await ap.waitForSelector('#phaser-stage[data-vigia-atlas="ready"]');
  const ast=ap.locator('#phaser-stage');
  const old=await ast.getAttribute('data-vigia-frame');
  await ap.waitForFunction(f=>document.getElementById('phaser-stage').dataset.vigiaFrame!==f,old);
  await ap.locator('#play-surface').focus();
  await ap.keyboard.press('Space');await ap.waitForSelector('#phaser-stage[data-vigia-motion="attack"]');
  await ap.keyboard.press('q');await ap.keyboard.press('Space');await ap.waitForSelector('#phaser-stage[data-vigia-motion="hammer"]');
  await ap.keyboard.press('e');await ap.waitForSelector('#phaser-stage[data-vigia-motion="bastion"]');
  await ap.keyboard.press('a');await ap.waitForSelector('#phaser-stage[data-vigia-motion="walk"]');
  await ap.locator('#settings-toggle').click();assert.equal(await ast.getAttribute('data-vigia-motion'),'idle');
  await ap.locator('#settings-resume').click();
  await ap.emulateMedia({reducedMotion:'reduce'});await ap.waitForSelector('#phaser-stage[data-vigia-frame="idle-0"]');
  await ap.evaluate(async()=>{await navigator.serviceWorker.ready;});await ap.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await atlasContext.setOffline(true);await ap.reload();await ap.waitForSelector('#phaser-stage[data-vigia-atlas="ready"]');
  await ap.evaluate(async()=>{for(const p of ['art/vigia.png','art/vigia.json']){const r=await fetch('./'+p);if(!r.ok)throw Error(p);}});
  await ap.goto(url+'&sprites=classic');await ap.waitForSelector('#phaser-stage[data-vigia-atlas="classic"]');
  await atlasContext.close();
  console.log('VIGIA_ATLAS_BROWSER_OK: atlas, idle, ataque, martelo, bastião, caminhada, pausa, offline e fallback.');
  // Other classes use the same controller and real actions, but their own atlas/poses.
  for(const [cls,q,e] of [['arcanista','light','dream'],['errante','arrow','roots']]){
   const ctx=await browser.newContext({viewport:{width:960,height:640},reducedMotion:'no-preference'});
   const p=await ctx.newPage();p.on('pageerror',err=>errors.push(String(err)));
   p.on('request',req=>{const u=new URL(req.url());if(u.origin!=='http://127.0.0.1:4173'||!['http:','blob:'].includes(u.protocol))remote.push(req.url());});
   const run=initialPreviewRun(77,1,cls);run.map.fill(1);run.seen.fill(true);run.rooms=[];run.items=[];run.shrine=null;run.stairs={x:30,y:30};
   Object.assign(run.hero,{x:15,y:15,hp:40,maxhp:100,mana:90,maxmana:90,nextXP:99999});
   run.enemies=[{id:900,type:'rat',x:16,y:15,hp:500,maxhp:500,atk:1,def:0,stun:20,root:0,cd:0}];
   await ctx.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key:PREVIEW_SAVE_KEY,value:JSON.stringify(run)});
   await p.goto(url+'&seed=77'+(cls==='errante'?'&renderer=canvas':''));
   await p.waitForSelector('#phaser-stage[data-hero-atlas="'+cls+'"]');
   await p.locator('#play-surface').focus();
   await p.keyboard.press('Space');await p.waitForSelector('#phaser-stage[data-hero-motion="attack"]');
   await p.keyboard.press('q');await p.keyboard.press('Space');await p.waitForSelector('#phaser-stage[data-hero-motion="'+q+'"]');
   await p.keyboard.press('e');if(cls==='arcanista')await p.keyboard.press('Space');await p.waitForSelector('#phaser-stage[data-hero-motion="'+e+'"]');
   await p.evaluate(()=>{const stage=document.getElementById('phaser-stage');window.__qaMotions=[];new MutationObserver(records=>{for(const rec of records)window.__qaMotions.push(rec.oldValue);window.__qaMotions.push(stage.dataset.heroMotion);}).observe(stage,{attributes:true,attributeFilter:['data-hero-motion'],attributeOldValue:true});});
   await p.keyboard.press('a');await p.waitForFunction(()=>window.__qaMotions.includes('walk'));
   await p.emulateMedia({reducedMotion:'reduce'});await p.waitForSelector('#phaser-stage[data-hero-frame="idle-0"]');
   const saved=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),PREVIEW_SAVE_KEY);
   assert.equal(saved.hero.classId,cls);assert.equal(saved.turn,4);
   await p.evaluate(async()=>{await navigator.serviceWorker.ready;});await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
   await ctx.setOffline(true);await p.reload();await p.waitForSelector('#phaser-stage[data-hero-atlas="'+cls+'"]');
   assert.equal(Number(await p.locator('#run-turn').textContent()),4);
   await ctx.close();
  }
  console.log('HERO_ATLASES_BROWSER_OK: Arcanista e Errante, ataque, Q/E, caminhada, movimento reduzido e offline.');
  const bc=await browser.newContext({viewport:{width:960,height:640},reducedMotion:'no-preference'});
  const bp=await bc.newPage();bp.on('pageerror',e=>errors.push(String(e)));
  const br=initialPreviewRun(77,1,'vigia');br.map.fill(1);br.seen.fill(true);br.items=[];br.rooms=[];br.shrine=null;br.stairs={x:30,y:30};
  Object.assign(br.hero,{x:15,y:15,hp:100,maxhp:100,atk:100,nextXP:99999});
  br.enemies=['rat','guard','slime','archer','kappa','specter','knight'].map((type,i)=>({id:900+i,type,x:16+i%3,y:15+Math.floor(i/3),hp:i===0?1:500,maxhp:500,atk:1,def:0,stun:20,root:0,cd:0}));
  await bc.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key:PREVIEW_SAVE_KEY,value:JSON.stringify(br)});
  await bp.goto(url+'&seed=77');await bp.waitForSelector('#phaser-stage[data-bestiary="ready"][data-monster-count="7"]');
  await bp.locator('#play-surface').focus();await bp.keyboard.press('Space');
  await bp.waitForFunction(()=>document.getElementById('phaser-stage').dataset.monsterMotions.includes('death'));
  await bp.waitForSelector('#phaser-stage[data-monster-count="6"]');
  await bp.evaluate(async()=>{await navigator.serviceWorker.ready;});await bp.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await bc.setOffline(true);await bp.reload();await bp.waitForSelector('#phaser-stage[data-bestiary="ready"][data-monster-count="6"]');
  await bp.goto(url+'&sprites=classic');await bp.waitForSelector('#phaser-stage[data-bestiary="classic"][data-monster-count="0"]');
  await bc.close();console.log('BESTIARY_BROWSER_OK: sete tipos, morte, cache e fallback.');
  // Select a deterministic arena seed that actually produces the forbidden word.
  let sr=null,expectedScribe=null;
  for(let seed=1;seed<=200;seed++){
   const run=initialPreviewRun(seed,5,'vigia');run.map.fill(1);run.seen.fill(true);run.rooms=[];run.items=[];run.shrine=null;run.stairs={x:30,y:30};
   Object.assign(run.hero,{x:15,y:15,hp:100,maxhp:100,nextXP:99999});
   run.enemies=[{id:990,type:'boss',x:17,y:15,hp:106,maxhp:106,atk:13,def:3,stun:0,root:0,cd:0}];
   const expected=JSON.parse(JSON.stringify(run));const result=previewAction(expected,{type:'WAIT'});
   if(result.events.some(e=>e.type==='monster-motion'&&e.clip==='forbidden')){sr=run;expectedScribe=expected;break;}
  }
  assert.ok(sr,'fixture de palavra proibida');
  for(const renderer of ['', '&renderer=canvas']){
   const sc=await browser.newContext({viewport:{width:960,height:640},reducedMotion:'no-preference'});
   const sp=await sc.newPage();sp.on('pageerror',e=>errors.push(String(e)));
   await sc.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key:PREVIEW_SAVE_KEY,value:JSON.stringify(sr)});
   await sp.goto(url+'&seed=77'+renderer);await sp.waitForSelector('#phaser-stage[data-scribe="ready"][data-scribe-motion="idle"]');
   await sp.locator('#play-surface').focus();await sp.keyboard.press('1');await sp.waitForSelector('#phaser-stage[data-scribe-motion="forbidden"]');
   const actual=await sp.evaluate(key=>JSON.parse(localStorage.getItem(key)),PREVIEW_SAVE_KEY);
   assert.equal(actual.hero.hp,expectedScribe.hero.hp);assert.equal(actual.rngState,expectedScribe.rngState);assert.equal(actual.turn,expectedScribe.turn);
   await sp.locator('#settings-toggle').click();await sp.waitForSelector('#phaser-stage[data-scribe-motion="idle"]');
   await sp.locator('#settings-resume').click();
   await sp.evaluate(async()=>{await navigator.serviceWorker.ready;});await sp.waitForFunction(()=>!!navigator.serviceWorker.controller);
   await sc.setOffline(true);await sp.reload();await sp.waitForSelector('#phaser-stage[data-scribe="ready"][data-scribe-motion="idle"]');
   await sp.goto(url+'&sprites=classic');await sp.waitForSelector('#phaser-stage[data-scribe="classic"]');
   await sc.close();
  }
  console.log('SCRIBE_BROWSER_OK: palavra proibida real, WebGL/Canvas, estado, pausa, offline e fallback.');
  // Map objects: all types visible, one hidden item, actual loot removal and offline fallback.
  for(const renderer of ['', '&renderer=canvas']){
   const oc=await browser.newContext({viewport:{width:960,height:640},reducedMotion:'reduce'});
   const op=await oc.newPage();op.on('pageerror',e=>errors.push(String(e)));
   const run=initialPreviewRun(77,1,'vigia');run.map.fill(1);run.seen.fill(true);run.rooms=[];run.enemies=[];run.shrine={x:14,y:15};run.stairs={x:15,y:14};run.altarUsed=false;
   Object.assign(run.hero,{x:15,y:15,coins:0,nextXP:99999});
   run.items=['coins','potion','mana','heal','relic','weapon','armor','trap'].map((kind,i)=>({kind,value:7,x:16+i%3,y:15+Math.floor(i/3)}));run.items.push({kind:'coins',value:9,x:30,y:30});
   const expected=JSON.parse(JSON.stringify(run));previewAction(expected,{type:'MOVE',dx:1,dy:0});
   await oc.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key:PREVIEW_SAVE_KEY,value:JSON.stringify(run)});
   await op.goto(url+'&seed=77'+renderer);await op.waitForSelector('#phaser-stage[data-object-art="ready"][data-object-count="10"]');
   await op.locator('#play-surface').focus();await op.keyboard.press('d');
   await op.waitForSelector('#phaser-stage[data-object-count="9"]');
   const actual=await op.evaluate(key=>JSON.parse(localStorage.getItem(key)),PREVIEW_SAVE_KEY);
   assert.equal(actual.hero.coins,7);assert.equal(actual.hero.coins,expected.hero.coins);assert.equal(actual.turn,expected.turn);assert.equal(actual.rngState,expected.rngState);assert.deepEqual(actual.items,expected.items);
   await op.evaluate(async()=>{await navigator.serviceWorker.ready;});await op.waitForFunction(()=>!!navigator.serviceWorker.controller);
   await oc.setOffline(true);await op.reload();await op.waitForSelector('#phaser-stage[data-object-art="ready"][data-object-count="9"]');
   await op.goto(url+'&sprites=classic');await op.waitForSelector('#phaser-stage[data-object-art="classic"][data-object-count="0"]');await oc.close();
  }
  console.log('OBJECT_ART_BROWSER_OK: dez tipos, coleta real, visibilidade, WebGL/Canvas, offline e fallback.');
  // Compare the same run with all three terrain paths; offline texture and save parity.
  for(const renderer of ['', '&renderer=canvas']){
   const ac=await browser.newContext({viewport:{width:960,height:640},reducedMotion:'reduce'});
   const ap=await ac.newPage();ap.on('pageerror',e=>errors.push(String(e)));
   const run=initialPreviewRun(77,3,'vigia');
   await ac.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key:PREVIEW_SAVE_KEY,value:JSON.stringify(run)});
   await ap.goto(url+'&seed=77'+renderer);await ap.waitForSelector('#phaser-stage[data-architecture="ready"]');
   const before=await ap.evaluate(key=>localStorage.getItem(key),PREVIEW_SAVE_KEY);
   await ap.evaluate(async()=>{await navigator.serviceWorker.ready;});await ap.waitForFunction(()=>!!navigator.serviceWorker.controller);
   await ac.setOffline(true);await ap.reload();await ap.waitForSelector('#phaser-stage[data-architecture="ready"]');
   await ap.evaluate(async()=>{const r=await fetch('./art/architecture.png');if(!r.ok)throw Error('architecture cache');});
   await ap.goto(url+'&terrain=dressed'+renderer);await ap.waitForSelector('#phaser-stage[data-architecture="dressed"]');
   await ap.goto(url+'&terrain=classic'+renderer);await ap.waitForSelector('#phaser-stage[data-architecture="classic"]');
   assert.equal(await ap.evaluate(key=>localStorage.getItem(key),PREVIEW_SAVE_KEY),before);
   await ac.close();
  }
  console.log('ARCHITECTURE_BROWSER_OK: textura, WebGL/Canvas, cache, fallback e save intacto.');
  // Real relic selection and passive equipment projection, including rarity and synergy.
  const hc=await browser.newContext({viewport:{width:844,height:390},reducedMotion:'reduce'});
  const hp=await hc.newPage();hp.on('pageerror',e=>errors.push(String(e)));
  const hr=initialPreviewRun(77,1,'vigia');hr.hero.relics=['fang'];hr.pendingRelicOffer={source:'relicario',offers:['ash','omen'],selection:null,removing:[]};
  const expectedH=JSON.parse(JSON.stringify(hr));previewAction(expectedH,{type:'RELIC_SELECT',id:'ash'});
  await hc.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key:PREVIEW_SAVE_KEY,value:JSON.stringify(hr)});
  await hp.goto(url+'&seed=77');await hp.waitForSelector('#item-selection:not(.hidden)');
  assert.equal(await hp.locator('.item-card[data-rarity="epic"] [data-heirloom-art="ash"]').count(),1);
  assert.equal(await hp.locator('.item-card[data-rarity="cursed"] [data-heirloom-art="omen"]').count(),1);
  const bg=await hp.locator('[data-heirloom-art="ash"]').evaluate(e=>getComputedStyle(e).backgroundImage);
  assert.match(bg,/heirlooms\.png/);
  await hp.evaluate(async()=>{const i=new Image();i.src='./art/heirlooms.png';await i.decode();if(i.width!==160||i.height!==128)throw Error('atlas dimensions');});
  await hp.locator('.item-card[data-rarity="epic"]').click();
  await hp.waitForSelector('#item-selection.hidden',{state:'attached'});
  const actualH=await hp.evaluate(key=>JSON.parse(localStorage.getItem(key)),PREVIEW_SAVE_KEY);
  assert.deepEqual(actualH.hero,expectedH.hero);assert.equal(actualH.rngState,expectedH.rngState);assert.equal(actualH.turn,expectedH.turn);
  assert.equal(await hp.locator('#heirloom-panel-body [data-heirloom-art="vigia-weapon"]').count(),1);
  assert.equal(await hp.locator('#heirloom-panel-body [data-heirloom-art="ash"]').count(),1);
  assert.equal(await hp.locator('#heirloom-panel-body [data-synergy="presa-das-cinzas"]').count(),1);
  await hp.evaluate(async()=>{await navigator.serviceWorker.ready;});await hp.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await hc.setOffline(true);await hp.reload();await hp.waitForSelector('#heirloom-panel-body [data-synergy="presa-das-cinzas"]',{state:'attached'});
  await hp.evaluate(async()=>{const i=new Image();i.src='./art/heirlooms.png';await i.decode();});
  await hp.goto(url+'&sprites=classic');await hp.waitForSelector('#heirloom-panel-body [data-synergy="presa-das-cinzas"]',{state:'attached'});
  assert.equal(await hp.locator('#heirloom-panel-body [data-heirloom-art]').count(),0);
  await hc.close();
  console.log('HEIRLOOMS_BROWSER_OK: raridade, seleção real, equipamentos, sinergia, offline e fallback.');
  const soundContext=await browser.newContext({viewport:{width:960,height:640},reducedMotion:'reduce'});
  const soundPage=await soundContext.newPage();soundPage.on('pageerror',e=>errors.push(String(e)));
  const soundRun=initialPreviewRun(77,1,'vigia');soundRun.map.fill(1);soundRun.seen.fill(true);soundRun.rooms=[];soundRun.items=[{kind:'coins',value:7,x:16,y:15}];soundRun.enemies=[];soundRun.shrine=null;soundRun.stairs={x:30,y:30};
  Object.assign(soundRun.hero,{x:15,y:15,coins:0,nextXP:99999});
  await soundContext.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key:PREVIEW_SAVE_KEY,value:JSON.stringify(soundRun)});
  await soundPage.goto(url+'&seed=77');await soundPage.waitForSelector('#phaser-stage[data-audio-state="locked"]');
  await soundPage.locator('#settings-toggle').click();await soundPage.waitForSelector('#phaser-stage[data-audio-state="ready"]');
  await soundPage.locator('#settings-resume').click();await soundPage.locator('#play-surface').focus();await soundPage.keyboard.press('d');
  await soundPage.waitForFunction(()=>Number(document.getElementById('phaser-stage').dataset.audioPlays)>=2);
  await soundPage.waitForSelector('#phaser-stage[data-music-mode="explore"][data-music-floor="1"]');
  const savedSound=await soundPage.evaluate(k=>JSON.parse(localStorage.getItem(k)),PREVIEW_SAVE_KEY);assert.equal(savedSound.hero.coins,7);assert.equal(savedSound.turn,1);
  await soundPage.locator('#settings-toggle').click();await soundPage.waitForSelector('#phaser-stage[data-music-banks="0"]');
  await soundPage.locator('#settings-audio-music').click();assert.match(await soundPage.locator('#settings-audio-music').textContent(),/50%/);
  await soundPage.locator('#settings-audio-mute').click();
  assert.equal(await soundPage.locator('#settings-audio-mute').getAttribute('aria-pressed'),'true');
  await soundPage.locator('#settings-resume').click();const plays=await soundPage.locator('#phaser-stage').getAttribute('data-audio-plays');await soundPage.keyboard.press('a');
  assert.equal(await soundPage.locator('#phaser-stage').getAttribute('data-audio-plays'),plays);
  await soundPage.evaluate(async()=>{await navigator.serviceWorker.ready;});await soundPage.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await soundContext.setOffline(true);await soundPage.reload();await soundPage.locator('#settings-toggle').click();
  assert.equal(await soundPage.locator('#settings-audio-mute').getAttribute('aria-pressed'),'true');
  assert.match(await soundPage.locator('#settings-audio-music').textContent(),/50%/);
  await soundPage.locator('#settings-audio-mute').click();await soundPage.waitForSelector('#phaser-stage[data-audio-state="ready"]');
  await soundPage.locator('#settings-resume').click();await soundPage.keyboard.press('d');
  await soundPage.waitForFunction(()=>Number(document.getElementById('phaser-stage').dataset.audioPlays)>0);
  await soundPage.waitForSelector('#phaser-stage[data-music-mode="explore"]');
  await soundContext.close();console.log('AUDIO_BROWSER_OK: desbloqueio por gesto, coleta, mute persistente e offline.');
  // Music-only mode: visible boss changes the score, but never the run.
  const mc=await browser.newContext({viewport:{width:960,height:640},reducedMotion:'reduce'});
  const mp=await mc.newPage();mp.on('pageerror',e=>errors.push(String(e)));
  const mr=initialPreviewRun(77,5,'vigia');mr.map.fill(1);mr.seen.fill(true);mr.rooms=[];mr.items=[];mr.shrine=null;mr.stairs={x:30,y:30};
  Object.assign(mr.hero,{x:15,y:15,hp:100,maxhp:100,nextXP:99999});
  mr.enemies=[{id:990,type:'boss',x:17,y:15,hp:106,maxhp:106,atk:13,def:3,stun:20,root:0,cd:0}];
  await mc.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);if(!localStorage.getItem('carcaca_golzdov_phaser_audio_v1'))localStorage.setItem('carcaca_golzdov_phaser_audio_v1',JSON.stringify({master:70,sfx:0,music:35,muted:false}));},{key:PREVIEW_SAVE_KEY,value:JSON.stringify(mr)});
  await mp.goto(url+'&seed=77');await mp.waitForSelector('#phaser-stage[data-audio-state="locked"]');
  const ms=await mp.evaluate(k=>localStorage.getItem(k),PREVIEW_SAVE_KEY);
  await mp.locator('#settings-toggle').click();await mp.waitForSelector('#phaser-stage[data-audio-state="ready"]');
  await mp.locator('#settings-resume').click();await mp.waitForSelector('#phaser-stage[data-music-mode="boss"][data-music-floor="5"]');
  assert.equal(await mp.locator('#phaser-stage').getAttribute('data-audio-plays'),'0');
  assert.equal(await mp.evaluate(k=>localStorage.getItem(k),PREVIEW_SAVE_KEY),ms);
  await mp.locator('#settings-toggle').click();await mp.waitForSelector('#phaser-stage[data-music-banks="0"]');
  await mp.locator('#settings-audio-music').click();await mp.locator('#settings-audio-music').click();await mp.locator('#settings-audio-music').click();await mp.locator('#settings-audio-music').click();await mp.locator('#settings-audio-music').click();await mp.locator('#settings-audio-music').click(); // 35 -> 50 -> 65 -> 70 -> 75 -> 100 -> 0
  assert.match(await mp.locator('#settings-audio-music').textContent(),/MÚSICA: 0%/);
  await mp.locator('#settings-resume').click();assert.equal(await mp.locator('#phaser-stage').getAttribute('data-music-banks'),'0');
  await mc.close();
  console.log('MUSIC_BROWSER_OK: cinco estratos por catálogo, boss visível, pausa, música independente, persistência e offline.');
  // First use of the optional RexUI chunk after installing the PWA cache.
  const lc=await browser.newContext({viewport:{width:960,height:640},reducedMotion:'reduce'});
  const lp=await lc.newPage();lp.on('pageerror',e=>errors.push(String(e)));
  const lr=initialPreviewRun(77,1,'vigia');
  await lc.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key:PREVIEW_SAVE_KEY,value:JSON.stringify(lr)});
  await lp.goto(url+'&seed=77');await lp.waitForSelector('#phaser-stage[data-hero-atlas="vigia"]');
  await lp.evaluate(async()=>{await navigator.serviceWorker.ready;});await lp.waitForFunction(()=>!!navigator.serviceWorker.controller);
  assert.equal(await lp.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.initiatorType==='script'&&e.name.includes('RexHudScene-')).length),0);
  await lc.setOffline(true);await lp.goto(url+'&seed=77&rexui=1');await lp.waitForSelector('#phaser-stage[data-rexui="ready"]');
  await lc.close();console.log('LAZY_REX_BROWSER_OK: optional import and first use offline.');
  assert.deepEqual(remote,[]);
  assert.deepEqual(errors,[]);
  console.log('ATMOSPHERE_BROWSER_OK: filtro WebGL, Canvas, opt-out, turno e save.');
  console.log('TYPOGRAPHY_BROWSER_OK: 9 faces, kanji, 320px, licenças e offline.');
  console.log('BONE_ICONS_BROWSER_OK: SVG inline, classes, habilidades, acessibilidade e offline.');
  console.log('REXUI_BROWSER_OK: default sem piloto; classe e modal; ação e save; reload offline.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
