'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-spoil-loot.js'),...await import('../phaser-src/src/preview-spoils.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js'),...await import('../phaser-src/src/preview-shop.js')});
test('P6G.3c.3 exact tier weights for each floor and fallback to available tiers',async()=>{
 const m=await load(),tiers=['common','uncommon','rare'];
 assert.deepEqual(m.SPOIL_TIER_WEIGHTS,[[70,25,5],[55,35,10],[40,40,20],[25,45,30],[15,40,45]]);
 for(let floor=1;floor<=5;floor++){
  const counts=[0,0,0];
  for(let roll=0;roll<100;roll++)counts[tiers.indexOf(m.chooseWeightedSpoil(m.SPOILS,floor,roll,roll).rarity)]++;
  assert.deepEqual(counts,m.SPOIL_TIER_WEIGHTS[floor-1]);
  const available=m.SPOILS.filter(d=>d.rarity==='rare');
  for(let roll=0;roll<100;roll++)assert.ok(available.includes(m.chooseWeightedSpoil(available,floor,roll,roll)));
 }
 assert.equal(m.chooseWeightedSpoil([],1,0,0),null);
 assert.equal(m.spoilLootMode('?authored=18&spoilsLoot=2'),2);
 assert.equal(m.spoilLootMode('?authored=18&spoilsLoot=1'),1);
 assert.equal(m.spoilLootMode('?authored=17&spoilsLoot=2'),0);
 assert.equal(m.spoilLootMode('?authored=18'),0);
});
test('P6G.3c.3 weighted mode deterministic across 300 floors, no other changes, backup with uncollected loot',async()=>{
 const m=await load();let placed=0;
 for(const cls of ['vigia','arcanista','errante'])for(let seed=1;seed<=20;seed++)for(let floor=1;floor<=5;floor++){
  const base=m.initialPreviewRun(seed,floor,cls,{spoils:true}),r=m.initialPreviewRun(seed,floor,cls,{spoils:true,spoilLoot:2}),again=m.initialPreviewRun(seed,floor,cls,{spoils:true,spoilLoot:2});
  assert.deepEqual(r,again);assert.ok(m.validatePreviewRun(r));assert.equal(r.spoilLootVersion,2);
  const loot=r.items.filter(i=>i.kind==='spoil');assert.ok(loot.length<=1);
  if(loot.length){placed++;assert.ok(m.SPOIL_RARITIES[m.spoilsById(loot[0].spoilId).rarity]);if(placed===1)assert.deepEqual(m.parseBackup(JSON.stringify({game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:null})).run,r);}
  r.items=r.items.filter(i=>i.kind!=='spoil');delete r.spoilLootVersion;assert.deepEqual(r,base);
 }
 assert.ok(placed>0);
});
test('P6G.3c.3 prior loot mode remains valid and rarity does not change the resale contract',async()=>{
 const m=await load(),r=m.initialPreviewRun(77,1,'vigia',{spoils:true,spoilLoot:true});
 assert.equal(r.spoilLootVersion,1);assert.ok(m.validatePreviewRun(r));
 assert.deepEqual(m.parseBackup(JSON.stringify({game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:null})).run,r);
 for(const d of m.SPOILS)assert.equal(m.spoilSalePrice(d.id),Math.floor(d.cost/2));
 r.spoilLootVersion=3;assert.equal(m.validatePreviewRun(r),false);
});
