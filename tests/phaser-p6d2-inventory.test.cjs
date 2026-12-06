'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
test('P6D.2 inventory projection uses canonical catalog, counts repeats, and never mutates the run',async()=>{
 const {initialPreviewRun}=await import('../phaser-src/src/preview-engine.js');
 const {inventoryProjection}=await import('../phaser-src/src/preview-inventory.js');
 for(const id of ['vigia','arcanista','errante']){
  const r=initialPreviewRun(77,1,id);r.hero.upgrades=['u_vida','u_vida'];r.hero.relics=['fang','ash'];r.hero.buff=2;r.hero.oathWeakened=true;
  const before=JSON.stringify(r),p=inventoryProjection(r,new Set());
  assert.equal(p.skills.length,2);assert.equal(p.talents[0].count,2);assert.equal(p.equipment.slots,'2 / 4');assert.equal(p.equipment.synergies[0].id,'presa-das-cinzas');assert.equal(p.conditions.length,2);
  assert.equal(p.stats.find(x=>x[0]==='Defesa efetiva')[1],r.hero.def-1);assert.equal(JSON.stringify(r),before);
 }
});
test('P6D.2 minimap does not reveal unseen terrain, enemies or objects',async()=>{
 const {exploredMap}=await import('../phaser-src/src/preview-inventory.js');
 const r={hero:{x:1,y:1},map:Array(1225).fill(1),seen:Array(1225).fill(false),enemies:[{x:2,y:2}],items:[{x:3,y:3}]};
 r.seen[36]=true;r.seen[37]=true;r.map[37]=0;r.seen[38]=true;
 const p=exploredMap(r,new Set([36,72]));assert.equal(p.hero,36);assert.equal(p.cells[36],3);assert.equal(p.cells[37],1);assert.equal(p.cells[38],2);assert.equal(p.cells[72],0);
 assert.equal(p.explored,3);const before=JSON.stringify(p);r.map[72]=0;r.enemies=[];r.items=[];assert.equal(JSON.stringify(exploredMap(r,new Set([36,72]))),before);
});
test('P6D.2 skills report actual costs and targeting from class definitions',async()=>{
 const {initialPreviewRun}=await import('../phaser-src/src/preview-engine.js');
 const {inventoryProjection}=await import('../phaser-src/src/preview-inventory.js');
 const r=initialPreviewRun(77,1,'errante');r.hero.mana=3;
 const [q,e]=inventoryProjection(r,new Set()).skills;assert.equal(q.cost,3);assert.equal(q.range,6);assert.equal(q.affordable,true);assert.equal(e.cost,4);assert.equal(e.range,2);assert.equal(e.affordable,false);
});
