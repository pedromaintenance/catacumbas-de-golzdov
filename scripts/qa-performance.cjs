'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const {initialPreviewRun}=await import('../phaser-src/src/preview-engine.js'),{PREVIEW_SAVE_KEY}=await import('../phaser-src/src/preview-save.js');
 const dir=process.env.QA_REPORT_DIR||'qa-report';fs.mkdirSync(dir,{recursive:true});
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const rows=[];
 try{
 for(const [width,height,renderer,quality] of [[1280,720,'webgl','high'],[640,360,'canvas','low']]){
  for(const mode of ['baseline','1']){
   const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'no-preference'}),p=await ctx.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(String(e)));
   const run=initialPreviewRun(77,1,'vigia');run.map.fill(1);run.seen.fill(true);run.items=[];run.rooms=[];run.shrine=null;run.stairs={x:30,y:30};Object.assign(run.hero,{x:15,y:15,hp:100,maxhp:100});
   run.enemies=['rat','guard','slime','archer','kappa','specter','knight'].map((type,i)=>({id:900+i,type,x:16+i%3,y:15+Math.floor(i/3),hp:500,maxhp:500,atk:1,def:0,stun:20,root:0,cd:0}));
   await ctx.addInitScript(({key,value,quality})=>{localStorage.setItem(key,value);localStorage.setItem('carcaca_golzdov_phaser_graphics_v1',quality);},{key:PREVIEW_SAVE_KEY,value:JSON.stringify(run),quality});
   await p.goto('http://127.0.0.1:4173/?entry=skip&seed=77&perf='+mode+(renderer==='canvas'?'&renderer=canvas':''));
   await p.waitForSelector('#phaser-stage[data-monster-count="7"]');await p.waitForFunction(()=>JSON.parse(document.getElementById('phaser-stage').dataset.performance||'{}').frames>=15);
   const start=await p.evaluate(k=>localStorage.getItem(k),PREVIEW_SAVE_KEY);
   assert.equal(await p.locator('#phaser-stage').getAttribute('data-lighting'),renderer==='canvas'?'canvas':'webgl');
   const result=await p.evaluate(()=>new Promise(resolve=>{
    const stage=document.getElementById('phaser-stage'),keys=new Set(['data-bestiary','data-monster-count','data-monster-motions','data-scribe','data-scribe-motion']);
    let mutations=0;const observer=new MutationObserver(rs=>{mutations+=rs.filter(r=>keys.has(r.attributeName)).length;});observer.observe(stage,{attributes:true});
    const times=[];let prev=null;const begin=performance.now();function tick(t){if(prev!==null)times.push(t-prev);prev=t;if(t-begin<3000){requestAnimationFrame(tick);return;}mutations+=observer.takeRecords().filter(r=>keys.has(r.attributeName)).length;observer.disconnect();const sorted=times.sort((a,b)=>a-b);resolve({mutations,frames:times.length,p95:sorted[Math.ceil(sorted.length*.95)-1],fps:1000*times.length/times.reduce((a,b)=>a+b,0),probe:JSON.parse(stage.dataset.performance)});}requestAnimationFrame(tick);
   }));
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),PREVIEW_SAVE_KEY),start);assert.deepEqual(errors,[]);
   rows.push({width,height,renderer,quality,mode,...result});fs.writeFileSync(path.join(dir,'performance.json'),JSON.stringify(rows,null,2));await ctx.close();
  }
 }
 for(let i=0;i<rows.length;i+=2){assert.ok(rows[i].mutations>0);assert.equal(rows[i+1].mutations,0);}
 console.log('PERFORMANCE_BROWSER_OK: '+JSON.stringify(rows));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
