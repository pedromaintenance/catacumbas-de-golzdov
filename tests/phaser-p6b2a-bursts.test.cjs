'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
test('P6B.2a: particle profiles, current visibility, cap and cell bounds',async()=>{
 const {BURST_PROFILES,PARTICLE_CAP,burstPlan,particlesEnabled}=await import('../phaser-src/src/preview-particles.js');
 assert.equal(Object.keys(BURST_PROFILES).length,6);
 const cues=[{kind:'enemy-hit',critical:true,x:1,y:1},{kind:'enemy-defeat',x:2,y:1},{kind:'hero-hit',x:0,y:0}];
 const snapshot=JSON.stringify(cues),vis=new Set([4,0]);
 assert.deepEqual(burstPlan(cues,vis,3,3,36).map(b=>b.key),['critical','hero-hit']);
 assert.equal(burstPlan(cues,vis,3,3,36,4)[0].count,4);
 assert.equal(burstPlan(Array(50).fill(cues[0]),vis,3,3,36).reduce((n,b)=>n+b.count,0),PARTICLE_CAP);
 for(const p of Object.values(BURST_PROFILES))assert.ok(p.life*p.speed/1000+Math.hypot(3,3)<18);
 assert.equal(JSON.stringify(cues),snapshot);
 assert.equal(particlesEnabled('?particles=0'),false);assert.equal(particlesEnabled('',true),false);
});
test('P6B.2a: dressing stable by seed, distinct floor palette and open wall edges',async()=>{
 const {terrainDetail,terrainEdges,dressedTerrainEnabled}=await import('../phaser-src/src/preview-terrain.js');
 const p=[];for(let y=0;y<35;y++)for(let x=0;x<35;x++)p.push(terrainDetail(x,y,1,77));
 assert.ok(p.filter(Boolean).length>150&&p.filter(Boolean).length<400);
 assert.deepEqual(p,Array.from({length:1225},(_,i)=>terrainDetail(i%35,Math.floor(i/35),1,77)));
 assert.notDeepEqual(p,Array.from({length:1225},(_,i)=>terrainDetail(i%35,Math.floor(i/35),1,78)));
 assert.deepEqual(terrainEdges([0,1,0,0,0,1,0,0,0],3,3,1,1),{north:true,south:false,west:false,east:true});
 assert.deepEqual(terrainEdges([0,1,0,0,0,1,0,0,0],3,3,1,1,[false,false,false,false,true,true,false,false,false]),{north:false,south:false,west:false,east:true});
 assert.equal(dressedTerrainEnabled('?terrain=classic'),false);
});
test('P6B.2a: decorated map never draws unseen cells or modifies gameplay',async()=>{
 const {drawClassicMap}=await import('../phaser-src/src/classic-art.js');
 const run={floor:1,seed:77,map:Array(1225).fill(1),seen:Array(1225).fill(false),items:[],enemies:[],hero:{x:10,y:10},rngState:42};
 run.seen[360]=true;
 const rects=[],c={clearRect(){},fillRect(...a){rects.push(a);},strokeRect(...a){rects.push(a);}};
 const before=JSON.stringify(run);drawClassicMap(c,run,new Set([360]),36,false,true);
 assert.equal(JSON.stringify(run),before);
 assert.ok(rects.length>1);for(const [x,y] of rects.slice(1)){assert.ok(x>=360&&x<396&&y>=360&&y<396);}
});
test('P6B.2a: particle reuse, bounded active count, clear and texture disposal',async()=>{
 const {createCombatParticles}=await import('../phaser-src/src/preview-particles.js');
 const calls=[],stage={dataset:{}};
 const scene={textures:{addCanvas(k){calls.push(['add',k]);},remove(k){calls.push(['remove',k]);}},add:{particles(){let count=0;return {setDepth(){},getAliveParticleCount(){return count;},explode(n){count=Math.min(24,count+n);},killAll(){count=0;},destroy(){calls.push(['destroy']);}};}}};
 const doc={createElement(){return {getContext(){return {fillRect(){}};}};}};
 const fx=createCombatParticles(scene,doc,stage,36,true);
 const cues=Array(20).fill({kind:'enemy-hit',x:1,y:1});
 assert.equal(stage.dataset.particles,'ready');assert.equal(fx.emit(cues,new Set([4]),3,3),24);
 fx.clear();assert.equal(stage.dataset.particleCount,'0');
 fx.destroy();assert.equal(calls.filter(c=>c[0]==='destroy').length,6);assert.equal(calls.filter(c=>c[0]==='remove').length,6);
});
