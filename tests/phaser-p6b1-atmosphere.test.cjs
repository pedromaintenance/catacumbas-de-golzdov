'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const load=()=>import('../phaser-src/src/preview-atmosphere.js');
const fixture=()=>({floor:3,seen:[true,true,false,true,true,true,false,true,true],hero:{x:0,y:0,classId:'arcanista'},stairs:{x:1,y:0},shrine:{x:1,y:1},altarUsed:false,items:[{kind:'relic',x:2,y:0},{kind:'mana',x:0,y:1},{kind:'coins',x:1,y:1}],enemies:[{x:2,y:1,hp:5}],rngState:42,turn:7});
test('P6B.1: recorte exato da visibilidade, fontes ocultas e estado imutável',async()=>{
 const {lightPlan}=await load();const run=fixture(),visible=new Set([0,1,2,3,4,6,100]),before=JSON.stringify(run),vis=[...visible];
 const p=lightPlan(run,visible,3,3);
 assert.deepEqual(p.cells,[0,1,3,4]);
 assert.deepEqual(p.sources.map(x=>x.kind),['hero','shrine','stairs','mana']);
 assert.equal(p.sources[0].color,'#8dd6de');
 assert.equal(JSON.stringify(run),before);assert.deepEqual([...visible],vis);
 assert.deepEqual(lightPlan(run,visible,3,3),p);
 run.altarUsed=true;assert.ok(!lightPlan(run,visible,3,3).sources.some(x=>x.kind==='shrine'));
});
test('P6B.1: cinco atmosferas, classes e limite de fontes',async()=>{
 const {STRATUM_LIGHT,lightPlan,lightingEnabled}=await load();
 assert.equal(new Set(STRATUM_LIGHT.map(x=>x.tint)).size,5);
 const run=fixture();run.items=Array.from({length:30},()=>({kind:'relic',x:1,y:1}));
 const vis=new Set([0,1,3,4]);
 assert.equal(lightPlan(run,vis,3,3).sources.length,11);
 assert.equal(lightingEnabled(''),true);assert.equal(lightingEnabled('?lighting=0'),false);
 run.hero.classId='errante';assert.equal(lightPlan(run,vis,3,3).sources[0].color,'#c2d89a');
});
test('P6B.1: canvas recorta antes de iluminar e restaura contexto',async()=>{
 const {paintAtmosphere,lightPlan}=await load();
 const calls=[],ctx={save(){calls.push('save');},beginPath(){calls.push('begin');},rect(...a){calls.push(a);},clip(){calls.push('clip');},fillRect(){calls.push('fill');},createRadialGradient(){return {addColorStop(){}};},restore(){calls.push('restore');}};
 const p=lightPlan(fixture(),new Set([0,1,2,3]),3,3);
 paintAtmosphere(ctx,p,3,3,36);
 assert.deepEqual(calls.slice(0,6),['save','begin',[0,0,36,36],[36,0,36,36],[0,36,36,36],'clip']);
 assert.equal(calls.at(-1),'restore');
 assert.ok(calls.indexOf('clip')<calls.indexOf('fill'));
 assert.equal(ctx.globalCompositeOperation,'screen');
});
test('P6B.1: vinheta nativa somente WebGL, fallback Canvas e opt-out',async()=>{
 const {installAtmosphereFilter}=await load();const args=[];
 const camera={filters:{internal:{addVignette(...a){args.push(a);return {active:true};}}}};
 assert.equal(installAtmosphereFilter(camera,true,true).mode,'webgl');
 assert.deepEqual(args,[[.5,.5,1,.12,0x000000]]);
 assert.equal(installAtmosphereFilter(camera,false,true).mode,'canvas');
 assert.equal(installAtmosphereFilter(camera,true,false).mode,'off');
 assert.equal(installAtmosphereFilter({},true,true).mode,'canvas');
 const source=fs.readFileSync(path.join(__dirname,'../phaser-src/src/classic-art.js'),'utf8');
 assert.ok(source.indexOf('if(lighting)paintAtmosphere')<source.indexOf('const pin=(point'));
});
