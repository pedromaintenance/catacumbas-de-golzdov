'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-pack.js'),...await import('../phaser-src/src/preview-relics.js'),...await import('../phaser-src/src/preview-shop.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js'),...await import('../phaser-src/src/preview-inventory.js'),...await import('../phaser-src/src/preview-room-events.js')});
test('shared pack: opt-in, 8 slots, old mode unchanged, up to 8 single-slot relics',async()=>{
 const m=await load();
 for(const cls of ['vigia','arcanista','errante']){
  const r=m.initialPreviewRun(77,1,cls,{pack:true}),old=m.initialPreviewRun(77,1,cls,{contracts:true});
  assert.equal(m.packOccupied(r.hero),2);assert.equal(m.packCapacity(r.hero),8);assert.equal(m.packSlots(r.hero).slots.length,8);
  assert.ok(m.validatePreviewRun(r));delete r.hero.packVersion;assert.deepEqual(r,old);
  assert.equal(m.packSlots(old.hero),null);
 }
 const r=m.initialPreviewRun(77,1,'vigia',{pack:true});r.hero.potions=0;r.hero.relics=['heart','chalice','moss','crown','fang','rune','mirror','eye'];assert.ok(m.validatePreviewRun(r));assert.equal(m.packOccupied(r.hero),8);
 r.hero.potions=1;assert.equal(m.validatePreviewRun(r),false);
});
test('shared pack: full pickup remains, discard permanent, purchase and potion turn',async()=>{
 const m=await load(),r=m.initialPreviewRun(77,1,'vigia',{pack:true});r.enemies=[];r.items=[{kind:'potion',value:0,x:r.hero.x,y:r.hero.y}];r.hero.potions=8;
 const turn=r.turn,rng=r.rngState;m.previewAction(r,{type:'INTERACT'});assert.equal(r.items.length,1);assert.equal(r.hero.potions,8);
 assert.equal(m.previewAction(r,{type:'PACK_DISCARD',id:'potion'}).status,'pack-discarded');assert.equal(r.hero.potions,7);
 assert.equal(m.previewAction(r,{type:'INTERACT'}).status,'collected');assert.equal(r.hero.potions,8);assert.equal(r.items.length,0);assert.equal(r.turn,turn);assert.equal(r.rngState,rng);
 r.pendingShop=true;r.hero.coins=99;assert.equal(m.previewAction(r,{type:'SHOP_BUY',id:'potion'}).status,'pack-full');assert.equal(r.hero.coins,99);r.pendingShop=false;
 r.hero.hp-=3;assert.equal(m.previewAction(r,{type:'POTION'}).consumesTurn,true);assert.equal(r.hero.potions,7);
 r.pendingShop=true;assert.equal(m.previewAction(r,{type:'SHOP_BUY',id:'potion'}).status,'shop-bought');assert.equal(r.hero.potions,8);assert.equal(r.hero.coins,79);
});
test('shared pack: actual relic exchange with potion discard is atomic and survives backup',async()=>{
 const m=await load(),r=m.initialPreviewRun(77,1,'vigia',{pack:true});r.hero.potions=6;r.hero.relics=['fang','ash'];r.hero.atk+=2;r.hero.crit+=15;
 r.pendingRelicOffer={source:'relicario',offers:['chain','heart'],selection:null,removing:[],removingPotions:0};
 assert.equal(m.previewAction(r,{type:'RELIC_SELECT',id:'chain'}).status,'relic-swap-required');
 const before=structuredClone(r);assert.equal(m.previewAction(r,{type:'RELIC_CONFIRM'}).status,'relic-swap-required');assert.deepEqual(r,before);
 for(let i=0;i<2;i++)assert.equal(m.previewAction(r,{type:'RELIC_POTION_REMOVE'}).status,'relic-swap-pending');
 assert.equal(r.hero.potions,6);assert.equal(m.relicComparison(r).projected,8);assert.equal(m.relicComparison(r).fits,true);
 const payload={game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:null};assert.deepEqual(m.parseBackup(JSON.stringify(payload)).run,r);
 const bad=structuredClone(r);bad.pendingRelicOffer.removingPotions=7;assert.equal(m.validatePreviewRun(bad),false);
 assert.equal(m.previewAction(r,{type:'RELIC_BACK'}).status,'relic-back');assert.equal(r.hero.potions,6);assert.equal(r.pendingRelicOffer.removingPotions,0);
 m.previewAction(r,{type:'RELIC_SELECT',id:'chain'});m.previewAction(r,{type:'RELIC_POTION_REMOVE'});m.previewAction(r,{type:'RELIC_POTION_REMOVE'});
 assert.equal(m.previewAction(r,{type:'RELIC_CONFIRM'}).status,'relic-equipped');assert.equal(r.hero.potions,4);assert.equal(m.packOccupied(r.hero),8);assert.equal(r.turn,0);assert.ok(m.validatePreviewRun(r));
 assert.equal(m.previewAction(r,{type:'PACK_DISCARD',id:'fang'}).status,'pack-discarded');assert.equal(r.hero.atk,before.hero.atk-2);assert.equal(m.packOccupied(r.hero),7);assert.equal(m.inventoryProjection(r,new Set()).pack.slots.length,8);
});
test('shared pack: potion-giving encounter is blocked without charging resources',async()=>{
 const m=await load();let r;
 for(let seed=1;seed<=200;seed++){
  const c=m.initialPreviewRun(seed,1,'vigia',{pack:true,contractId:'chains'}),room=c.rooms.find(x=>x.authored==='sealed-prison');if(!room)continue;
  c.enemies=[];c.items=[];Object.assign(c.hero,{x:room.cx,y:room.cy,potions:8,coins:50});
  if(c.map[c.hero.y*35+c.hero.x]!==1)continue;if(m.previewAction(c,{type:'INTERACT'}).status==='room-event-opened'){r=c;break;}
 }
 assert.ok(r);assert.equal(m.roomEventChoices(r).find(c=>c.id==='release').available,false);
 const before=structuredClone(r);assert.equal(m.previewAction(r,{type:'ROOM_EVENT_CHOOSE',id:'release'}).status,'room-event-full');assert.deepEqual(r,before);
});
