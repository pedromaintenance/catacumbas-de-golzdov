'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-spoil-loot.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js'),...await import('../phaser-src/src/preview-pack.js')});
test('P6G.3c loot is opt-in, deterministic, legal and preserves original items and RNG across 300 floors',async()=>{
 const m=await load();let placed=0;
 for(const cls of ['vigia','arcanista','errante'])for(let seed=1;seed<=20;seed++)for(let floor=1;floor<=5;floor++){
  const base=m.initialPreviewRun(seed,floor,cls,{spoils:true}),r=m.initialPreviewRun(seed,floor,cls,{spoils:true,spoilLoot:true}),again=m.initialPreviewRun(seed,floor,cls,{spoils:true,spoilLoot:true});
  assert.deepEqual(r,again);assert.ok(m.validatePreviewRun(r));const loot=r.items.filter(i=>i.kind==='spoil');assert.ok(loot.length<=1);
  for(const i of loot){placed++;assert.ok(Math.abs(i.x-r.hero.x)+Math.abs(i.y-r.hero.y)>=5);assert.ok(!r.enemies.some(e=>e.x===i.x&&e.y===i.y));}
  r.items=r.items.filter(i=>i.kind!=='spoil');delete r.spoilLootVersion;assert.deepEqual(r,base);
 }
 assert.ok(placed>0);assert.equal(m.spoilLootOptIn('?authored=18&spoilsLoot=1'),true);assert.equal(m.spoilLootOptIn('?authored=18'),false);
});
test('P6G.3c real interaction refuses full bag or duplicate, then collects once without extra turn or RNG; backup roundtrip',async()=>{
 const m=await load();let r,item;
 for(let seed=1;seed<=100;seed++){r=m.initialPreviewRun(seed,1,'vigia',{spoils:true,spoilLoot:true});item=r.items.find(i=>i.kind==='spoil');if(item)break;}
 assert.ok(item);r.enemies=[];r.hero.x=item.x;r.hero.y=item.y;r.hero.potions=8;
 const turn=r.turn,rng=r.rngState,treasure=r.treasure;
 m.previewAction(r,{type:'INTERACT'});assert.ok(r.items.includes(item));assert.equal(r.hero.spoils.carried.length,0);
 r.hero.potions=7;r.hero.spoils.carried.push(item.spoilId);m.previewAction(r,{type:'INTERACT'});assert.ok(r.items.includes(item));
 r.hero.spoils.carried=[];assert.equal(m.previewAction(r,{type:'INTERACT'}).status,'collected');assert.equal(m.packOccupied(r.hero),8);assert.equal(r.treasure,treasure+1);
 assert.ok(!r.items.includes(item));m.previewAction(r,{type:'INTERACT'});assert.equal(r.treasure,treasure+1);assert.equal(r.turn,turn);assert.equal(r.rngState,rng);
 assert.deepEqual(m.parseBackup(JSON.stringify({game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:null})).run,r);
 const bad=structuredClone(r);bad.items.push({...item,spoilId:'fake'});assert.equal(m.validatePreviewRun(bad),false);
});
test('P6G.3c descending generates at most one loot and preserves opt-in',async()=>{
 const m=await load(),r=m.initialPreviewRun(77,1,'vigia',{spoils:true,spoilLoot:true});r.enemies=[];r.hero.x=r.stairs.x;r.hero.y=r.stairs.y;r.pendingStairs=true;
 assert.equal(m.previewAction(r,{type:'STAIRS_DESCEND'}).status,'descended');assert.equal(r.floor,2);assert.equal(r.spoilLootVersion,1);assert.ok(m.validatePreviewRun(r));assert.ok(r.items.filter(i=>i.kind==='spoil').length<=1);
});
