'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-mission-items.js'),...await import('../phaser-src/src/preview-contracts.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js'),...await import('../phaser-src/src/preview-pack.js'),...await import('../phaser-src/src/preview-inventory.js')});
const opts=id=>({spoils:true,spoilLoot:2,contractId:id,missionItems:true});
test('P6G.3c.4 physical evidence respects contracts and leaves prior generation intact across 250 maps',async()=>{
 const m=await load(),counts={};
 for(const c of m.CONTRACTS)for(let seed=1;seed<=10;seed++)for(let floor=1;floor<=5;floor++){
  const r=m.initialPreviewRun(seed,floor,'vigia',opts(c.id)),base=m.initialPreviewRun(seed,floor,'vigia',{...opts(c.id),missionItems:false});
  assert.deepEqual(r,m.initialPreviewRun(seed,floor,'vigia',opts(c.id)));assert.ok(m.validatePreviewRun(r));
  const items=r.items.filter(i=>i.kind==='mission');assert.ok(items.length<=1);
  for(const i of items){counts[c.id]=(counts[c.id]||0)+1;assert.equal(i.missionId,c.id);assert.ok(floor>=c.first&&floor<=c.last);assert.ok(!r.enemies.some(e=>e.x===i.x&&e.y===i.y));}
  delete r.missionItemVersion;delete r.missionItemFloor;r.items=r.items.filter(i=>i.kind!=='mission');assert.deepEqual(r,base);
 }
 for(const c of m.CONTRACTS)assert.ok(counts[c.id]>0,c.id+' had no opportunity in sample');
 const none=m.initialPreviewRun(77,1,'vigia',opts(null));assert.ok(m.validatePreviewRun(none));assert.equal(m.missionItemProjection(none),null);assert.ok(!none.items.some(i=>i.kind==='mission'));
 assert.equal(m.missionItemsOptIn('?authored=18&spoilsLoot=2&missionItems=1'),true);
 assert.equal(m.missionItemsOptIn('?authored=18&spoilsLoot=1&missionItems=1'),false);
});
test('P6G.3c.4 evidence is collected once even with full pack, not sold and does not complete contract',async()=>{
 const m=await load();let r,item;
 for(let seed=1;seed<=100;seed++){r=m.initialPreviewRun(seed,1,'vigia',opts('names'));item=r.items.find(i=>i.kind==='mission');if(item)break;}
 assert.ok(item);r.enemies=[];r.hero.x=item.x;r.hero.y=item.y;r.hero.potions=8;
 const before=m.contractProjection(r),rng=r.rngState,turn=r.turn,coins=r.hero.coins,treasure=r.treasure;
 const backup=()=>m.parseBackup(JSON.stringify({game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:null})).run;
 assert.deepEqual(backup(),r);
 assert.equal(m.previewAction(r,{type:'INTERACT'}).status,'collected');assert.equal(r.missionItemFloor,1);
 assert.equal(m.packOccupied(r.hero),8);assert.deepEqual(m.contractProjection(r),before);assert.equal(r.rngState,rng);assert.equal(r.turn,turn);assert.equal(r.hero.coins,coins);assert.equal(r.treasure,treasure);
 assert.ok(!r.items.includes(item));assert.equal(m.collectMissionItem(r,item),null);assert.equal(m.placeMissionItem(r),null);
 assert.equal(m.inventoryProjection(r,new Set()).journal.missionItem.acquired,true);assert.deepEqual(backup(),r);
 const bad=structuredClone(r);bad.items.push(item);assert.equal(m.validatePreviewRun(bad),false);
 r.pendingShop=true;assert.equal(m.previewAction(r,{type:'SHOP_SELL',id:'names'}).status,'invalid-shop-sale');assert.equal(r.missionItemFloor,1);assert.equal(r.hero.coins,coins);
 r.pendingShop=false;r.hero.x=r.stairs.x;r.hero.y=r.stairs.y;r.pendingStairs=true;
 assert.equal(m.previewAction(r,{type:'STAIRS_DESCEND'}).status,'descended');assert.equal(r.missionItemFloor,1);assert.ok(!r.items.some(i=>i.kind==='mission'));assert.ok(m.validatePreviewRun(r));
});
